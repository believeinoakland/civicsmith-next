// Which addresses may be fetched, judged by their text; the names a host may have; which hosts are the team's own; and
// how an address is shown without a login in it.
import type { Fence } from "@civicsmith/found-html-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { AddressCode, Fetching, OwnHostsReader, PublicAddress } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { parseAddress } from "./platform.ts";
import { FetchState } from "./state.ts";

/** The names kept for private or special use: none of them, nor any name under one, is a public host's. */
const RESERVED = [
  "localhost",
  "local",
  "internal",
  "intranet",
  "private",
  "lan",
  "home",
  "home.arpa",
  "corp",
  "test",
  "invalid",
  "onion",
];

const LABEL = "[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?";
const HOST = new RegExp(`^(?=.{1,253}$)${LABEL}(?:\\.${LABEL})+$`);

const undotted = (host: string): string => (host.endsWith(".") ? host.slice(0, -1) : host);

// The parser has already turned any spelling of a number (`0x7f.1`, `2130706433`) into four decimal parts, so a last
// label that is a number is an address and no name.
function publicHost(host: string): boolean {
  if (!HOST.test(host) || /(?:^|\.)\d+$/.test(host)) return false;
  return !RESERVED.some((kept) => host === kept || host.endsWith(`.${kept}`));
}

/** Whether a path goes back or stays by a segment of one dot or two, however the dots are spelled. */
const goesBack = (path: string): boolean => /\/(?:\.|%2e){1,2}(?=\/|$)/i.test(path);

// The parts are the parser's, the rest the text's own: where the text could be read two ways (a backslash or a
// character the parser drops), it is no address, and a path that goes back is the parser's too, so what is judged is
// what is fetched.
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function readPublicAddress(value: unknown): Outcome<PublicAddress, AddressCode> {
  if (typeof value !== "string") return refuse("address_malformed");
  const text = value.trim();
  const url = parseAddress(text);
  if (url === null || /[\p{Cc}\\]/u.test(text)) return refuse("address_malformed");
  if (url.protocol !== "https:" && url.protocol !== "http:") return refuse("address_not_https");
  const written = /^https?:\/\/([^/?#]+)([^#]*)/i.exec(text);
  if (written === null) return refuse("address_malformed");
  if (String(written[1]).includes("@")) return refuse("address_not_public");
  const host = undotted(url.hostname);
  if (!publicHost(host)) return refuse("address_not_public");
  const port = url.port === "" ? "" : `:${url.port}`;
  const [path = "", query = ""] = (written[2] ?? "").split(/(?=\?)(.*)/s);
  return accept(`${url.protocol}//${host}${port}${goesBack(path) ? url.pathname : path}${query}` as PublicAddress);
}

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
