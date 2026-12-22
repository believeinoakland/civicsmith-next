// What the engine reaches every host through: a proxy inside the container, which opens a connection to a host only
// once a request to it has been let go. The engine asks for things of its own accord that no page asked for, and those
// find no way out here.

import { createServer, type Server } from "node:http";
import type { AddressInfo, Socket } from "node:net";
import type { Duplex } from "node:stream";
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

const hostAndPort = (address: string): string => {
  const { hostname, port } = new URL(address);
  return `${hostname}:${port === "" ? 443 : port}`;
};

export async function startForwarder(network: Network): Promise<Forwarder> {
  const admitted = new Set<string>();
  const failed = new Map<string, "private-address" | "unreachable">();
  const open = new Set<Duplex>();
  const latest = new Map<string, Passing>();
  // A request that is no `CONNECT` is one to an address that is not https, and gets no further.
  const server: Server = createServer((_, response) => void response.writeHead(403).end());
  server.on("connect", (request, client: Duplex) => {
    const target = request.url ?? "";
    client.on("error", () => client.destroy());
    open.add(client);
    client.once("close", () => open.delete(client));
    const refuse = () => void client.end("HTTP/1.1 403 Forbidden\r\ncontent-length: 0\r\n\r\n");
    if (!admitted.has(target)) return refuse();
    const colon = target.lastIndexOf(":");
    void reach(network, target.slice(0, colon), Number(target.slice(colon + 1))).then((socket: Socket | string) => {
      if (typeof socket === "string") {
        failed.set(target, socket as "private-address" | "unreachable");
        return refuse();
      }
      failed.delete(target);
      if (client.destroyed) return void socket.destroy();
      let ended = false;
      const passing: Passing = { ended: () => ended };
      for (const kind of ["end", "close"]) socket.once(kind, () => (ended = true));
      socket.on("data", (bytes) => {
        if (bytes.length > FAREWELL) latest.set(target, passing);
      });
      socket.on("error", () => client.destroy());
      socket.once("close", () => client.destroy());
      client.once("close", () => socket.destroy());
      client.write("HTTP/1.1 200 Connection established\r\n\r\n");
      socket.pipe(client).pipe(socket);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    port: (server.address() as AddressInfo).port,
    admit: (address) => void admitted.add(hostAndPort(address)),
    passing: (address) => latest.get(hostAndPort(address)) ?? null,
    why: (address) => failed.get(hostAndPort(address)) ?? null,
    close() {
      server.close();
      for (const client of open) client.destroy();
    },
  };
}
