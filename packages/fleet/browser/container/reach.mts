// The only way from the container to the internet: a name is resolved here, every address it gives is judged, and the
// connection is made to the very address that was judged.

import { lookup } from "node:dns/promises";
import { BlockList, connect, isIP, isIPv6, type Socket } from "node:net";
import type { Given } from "./given.mts";

/** The network, as the container has it. Tests hand in another, behind the same judging. */
export type Network = {
  /** Every address of a name; empty where it has none. */
  readonly resolve: (host: string) => Promise<readonly string[]>;
  readonly dial: (address: string, port: number) => Socket;
};

export const internet: Network = {
  resolve: async (host) => {
    try {
      return (await lookup(host, { all: true, verbatim: true })).map(({ address }) => address);
    } catch {
      return [];
    }
  },
  dial: (address, port) => connect({ host: address, port }),
};

const notPublic = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const)
  notPublic.addSubnet(net, prefix, "ipv4");
// Of the newer addresses only the global unicast block is public, and these parts of it are not: what carries an older
// address inside it, which would have to be judged again, among them.
for (const [net, prefix] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
] as const)
  notPublic.addSubnet(net, prefix, "ipv6");
const global = new BlockList();
global.addSubnet("2000::", 3, "ipv6");

/** Whether an address is on the public internet. */
export function isPublic(address: string): boolean {
  if (isIPv6(address)) return global.check(address, "ipv6") && !notPublic.check(address, "ipv6");
  return isIP(address) === 4 && !notPublic.check(address, "ipv4");
}

/** How long one address may take to be connected to before the next is tried. */
const CONNECT_MS = 5000;

const connected = (given: Given, socket: Socket): Promise<boolean> =>
  new Promise((resolve) => {
    const inTime = given.after(CONNECT_MS, () => done(false));
    const done = (is: boolean) => {
      inTime();
      socket.off("connect", yes).off("error", no);
      if (!is) socket.on("error", () => {}).destroy();
      resolve(is);
    };
    const yes = () => done(true);
    const no = () => done(false);
    socket.once("connect", yes).once("error", no);
  });

/** Connects to a host by name, or by an address written as one, with brackets or without. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export async function reach(
  network: Network,
  given: Given,
  host: string,
  port: number,
): Promise<Socket | "private-address" | "unreachable"> {
  const bare = host.replace(/^\[|\]$/g, "");
  const addresses = isIP(bare) ? [bare] : await network.resolve(bare);
  if (!addresses.every(isPublic)) return "private-address";
  for (const address of addresses) {
    const socket = network.dial(address, port);
    if (await connected(given, socket)) return socket;
  }
  return "unreachable";
}
