// Which addresses may be fetched, judged by their text, and the names a public host may have.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { AddressCode, PublicAddress } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { parseAddress } from "./platform.ts";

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

/** The name of the host an address is on. */
export const hostOf = (address: PublicAddress): string => undotted(parseAddress(address)?.hostname ?? "");
