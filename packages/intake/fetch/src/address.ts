// What is read of an address already judged: its host, its site and its schemes; the names a host may have; which hosts
// are the team's own; and how an address is shown without a login in it.
import type { Fence } from "@civicsmith/found-html-capture";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import type { Fetching, OwnHostsReader, PublicAddress } from "../contract.ts";
import { parseAddress } from "./platform.ts";
import { FetchState } from "./state.ts";

const undotted = (host: string): string => (host.endsWith(".") ? host.slice(0, -1) : host);

/** Whether an address is asked over a connection that is not protected. */
export const isUnprotected = (address: string): boolean => /^http:/i.test(address);

/** An address over https, whichever way it is given. */
export const overHttps = (address: PublicAddress): PublicAddress =>
  address.replace(/^http:/, "https:") as PublicAddress;

/** An address over http, whichever way it is given. */
export const overHttp = (address: PublicAddress): PublicAddress => address.replace(/^https:/, "http:") as PublicAddress;

/** An address in both its schemes, as given first. */
export const inBothSchemes = (address: PublicAddress): readonly PublicAddress[] => [
  address,
  address.replace(/^http(s?):/, (_whole, secure: string) => (secure === "" ? "https:" : "http:")) as PublicAddress,
];

/** The name of the host an address is on. */
export const hostOf = (address: string): string => undotted(parseAddress(address)?.hostname ?? "");

/** The site an address is of, the same in either scheme: its host, with the port where one is named. */
export function siteOf(address: PublicAddress): string {
  const url = parseAddress(overHttps(address));
  return url === null ? "" : `${undotted(url.hostname)}:${url.port}`;
}

/** Whether an address is of the same site as one of those given. */
export const isOfSite = (address: PublicAddress, addresses: readonly PublicAddress[]): boolean =>
  addresses.some((one) => siteOf(one) === siteOf(address));

/** A value from outside as a public host's name, in the one form hosts have here; `null` for anything else. */
export function hostName(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() !== value || /[/:@?#\\]/.test(value)) return null;
  const read = readPublicAddress(`https://${value}/`);
  return read.ok ? hostOf(read.value) : null;
}

/** Whether the host is one of the team's own, or `null` where the reader cannot tell. */
export function ownHost(reader: OwnHostsReader, host: string): boolean | null {
  let hosts: readonly string[] | null;
  try {
    hosts = reader();
  } catch {
    return null;
  }
  if (hosts === null) return null;
  return hosts.some((entry) => {
    const own = undotted(entry.trim().toLowerCase().replace(/:\d+$/, ""));
    return own.startsWith(".") ? own.length > 1 && host.endsWith(own) : host === own;
  });
}

/** Whether nothing may be sent to the host as an outside party's: it is the team's own, or that cannot be told. */
export const heldOwn = (state: FetchState, host: string): boolean => ownHost(state.ownHosts, host) !== false;

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function fenceOf(fetching: Fetching): Fence {
  const state = FetchState.of(fetching);
  return (url) => {
    const read = readPublicAddress(url);
    return read.ok && !heldOwn(state, hostOf(read.value));
  };
}

/** Text with the user name and password of every address in it taken out, an address held within another included. */
export const withoutLogins = (text: string): string =>
  text.replace(/(:[\\/]+)[^\\/?#&@\s]*(?:@[^\\/?#&@\s]*)*@/g, "$1");

/** An address as it is shown and kept: no login in it, no fragment, and, where the fetch that was led there was signed
 *  in, no query either, since a source may put the session's own key there. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export function shownAddress(address: string, signedInHop: boolean): string {
  const bare = withoutLogins(address).replace(/#.*$/s, "");
  return signedInHop ? bare.replace(/\?.*$/s, "") : bare;
}
