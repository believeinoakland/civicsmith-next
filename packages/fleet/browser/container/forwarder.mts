// What the pages of one context reach every host through: a proxy inside the container, which opens a connection to a
// host only once a request of theirs to it has been let go. The engine asks for things of its own accord that no page asked for, and those
// find no way out here. It speaks SOCKS, version 5, by which the engine gives a host's name and then has the plain
// connection to itself, whether what goes over it is https or http: nothing of a request is seen or changed here.

import type { AddressInfo } from "node:net";
import { createServer, isIPv6, type Socket } from "node:net";
import type { Given } from "./given.mts";
import { type Network, reach } from "./reach.mts";

/** A connection the engine has to a host, and whether the host's side of it has ended. */
export type Passing = { readonly ended: () => boolean };

export type Forwarder = {
  readonly port: number;
  /** Lets connections to the host of an address be opened. */
  readonly admit: (address: string) => void;
  /** Why the last connection to the host of an address was not made, or `null` where it was. */
  readonly why: (address: string) => "private-address" | "unreachable" | null;
  /** The connection that last brought anything from the host of an address. */
  readonly passing: (address: string) => Passing | null;
  readonly close: () => void;
};

/** What a secure connection says as it closes is no longer than this, and is not taken for an answer. */
const FAREWELL = 64;

const targetOf = (address: string): string => {
  const { hostname, port, protocol } = new URL(address);
  return `${hostname}:${port === "" ? (protocol === "https:" ? 443 : 80) : port}`;
};

/** The host and port a request to connect names, and how many bytes it was; `null` until it is all there. */
function askedIn(bytes: Buffer): { readonly host: string; readonly port: number; readonly length: number } | null {
  if (bytes.length < 5) return null;
  const kind = bytes[3];
  const [from, size] = kind === 3 ? [5, bytes[4] ?? 0] : [4, kind === 4 ? 16 : 4];
  if (bytes.length < from + size + 2) return null;
  const name = bytes.subarray(from, from + size);
  const host =
    kind === 3
      ? name.toString("latin1")
      : kind === 4
        ? `[${new URL(`http://[${name.toString("hex").replace(/(.{4})(?=.)/g, "$1:")}]/`).hostname.slice(1, -1)}]`
        : name.join(".");
  // An address of the newer kind may come as a name, without its brackets.
  return { host: isIPv6(host) ? `[${host}]` : host, port: bytes.readUInt16BE(from + size), length: from + size + 2 };
}

/** Reads what the engine sends until `takes` has all it needs of it, and answers that and what came after. */
function reading<T extends { readonly length: number }>(
  client: Socket,
  takes: (bytes: Buffer) => T | null,
): Promise<T> {
  let held = Buffer.alloc(0);
  return new Promise((resolve) => {
    const more = (piece: Buffer): void => {
      held = Buffer.concat([held, piece]);
      const taken = takes(held);
      if (taken === null) return;
      client.off("data", more).pause();
      if (held.length > taken.length) client.unshift(held.subarray(taken.length));
      resolve(taken);
    };
    client.on("data", more).resume();
  });
}

const said = (code: number): Buffer => Buffer.from([5, code, 0, 1, 0, 0, 0, 0, 0, 0]);

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export async function startForwarder(network: Network, given: Given): Promise<Forwarder> {
  const admitted = new Set<string>();
  const failed = new Map<string, "private-address" | "unreachable">();
  const open = new Set<Socket>();
  const latest = new Map<string, Passing>();
  const serve = async (client: Socket): Promise<void> => {
    await reading(client, (bytes) =>
      bytes.length >= 2 && bytes.length >= 2 + (bytes[1] ?? 0) ? { length: 2 + (bytes[1] ?? 0) } : null,
    );
    client.write(Buffer.from([5, 0]));
    const { host, port } = await reading(client, askedIn);
    const target = `${host}:${port}`;
    if (!admitted.has(target)) return void client.end(said(2));
    const socket = await reach(network, given, host, port);
    if (typeof socket === "string") {
      failed.set(target, socket);
      return void client.end(said(4));
    }
    failed.delete(target);
    if (client.destroyed) return void socket.destroy();
    let ended = false;
    const passing: Passing = { ended: () => ended };
    // The host's own ending of it alone: the engine closes one it has no more use for.
    for (const kind of ["end", "error"]) socket.once(kind, () => (ended = true));
    socket.on("data", (bytes) => {
      if (bytes.length > FAREWELL) latest.set(target, passing);
    });
    socket.on("error", () => client.destroy());
    socket.once("close", () => client.destroy());
    client.once("close", () => socket.destroy());
    client.write(said(0));
    socket.pipe(client).pipe(socket);
  };
  const server = createServer((client) => {
    client.on("error", () => client.destroy());
    open.add(client);
    client.once("close", () => open.delete(client));
    void serve(client);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    port: (server.address() as AddressInfo).port,
    admit: (address) => void admitted.add(targetOf(address)),
    passing: (address) => latest.get(targetOf(address)) ?? null,
    why: (address) => failed.get(targetOf(address)) ?? null,
    close() {
      server.close();
      for (const client of open) client.destroy();
    },
  };
}
