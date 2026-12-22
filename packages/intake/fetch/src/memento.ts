// The web archive asked, and the web's own standard for past copies (Memento), which its copies are read by. Pure: the
// addresses to ask, and what an answer says.

import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { Header, PublicAddress } from "../contract.ts";
import { headerOf } from "./headers.ts";
import { parseAddress } from "./platform.ts";

/** An archive's timestamp: fourteen digits, UTC, to the second. */
export type Stamp = string;

export const stampOf = (at: Instant | number): Stamp =>
  new Date(typeof at === "number" ? at : Date.parse(at)).toISOString().slice(0, 19).replace(/[-:T]/g, "");

/** The instant a timestamp states, or `null` for one that is no real moment. */
export function stampInstant(stamp: string): Instant | null {
  const parts = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(stamp);
  if (parts === null) return null;
  const [, year, month, day, hour, minute, second] = parts;
  const text = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`;
  const ms = Date.parse(text);
  return Number.isNaN(ms) || new Date(ms).toISOString() !== text ? null : instantAt(ms, "second");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const HTTP_DATE = new RegExp(
  `^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\\d\\d) (${MONTHS.join("|")}) (\\d{4}) (\\d\\d):(\\d\\d):(\\d\\d) GMT$`,
);

/** The instant an HTTP date states, or `null` for one that is none, its day of the week wrong among them. */
export function httpDate(text: string): Instant | null {
  const parts = HTTP_DATE.exec(text.trim());
  if (parts === null) return null;
  const [, day, month = "", year, hour, minute, second] = parts;
  const at = stampInstant(
    `${year}${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}${day}${hour}${minute}${second}`,
  );
  return at !== null && new Date(at).toUTCString() === text.trim() ? at : null;
}

/** The address a `Link` header gives for a relation, or `null`. */
function linked(value: string, relation: string): string | null {
  const entry = /<([^>]*)>((?:\s*;\s*[^\s=;,]+(?:\s*=\s*(?:"(?:[^"\\]|\\.)*"|[^\s;,"]*))?)*)/g;
  for (const [, address = "", parameters = ""] of value.matchAll(entry)) {
    const rel = /;\s*rel\s*=\s*(?:"([^"]*)"|([^\s;,"]*))/i.exec(parameters);
    if ((rel?.[1] ?? rel?.[2] ?? "").toLowerCase().split(/\s+/).includes(relation)) return address.trim();
  }
  return null;
}

/** The archive asked: the Internet Archive's Wayback Machine. */
// canon:cwk1n8 — The governor names no host
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const ARCHIVE = { name: "web.archive.org", perMinute: 24 } as const;

const WEB = `https://${ARCHIVE.name}/web/`;
const COPY = /^https?:\/\/web\.archive\.org\/web\/(\d{1,14})(?:[a-z]{2}_)?\/(.+)$/s;

/** A copy as its address names it: when, as far as it says, and of what. */
export type Copy = { readonly stamp: Stamp; readonly original: string };

/** What an archived copy's own address says, or `null` for any other address. */
export function copyAt(address: string): Copy | null {
  const parts = COPY.exec(address);
  return parts === null ? null : { stamp: String(parts[1]), original: String(parts[2]) };
}

/** The address of a copy as the archive took it in, without what it adds to show one. The archive answers the copy
 *  nearest the instant, by a redirect where it holds none of that very second. */
export const rawCopy = ({ stamp, original }: Copy): PublicAddress => `${WEB}${stamp}id_/${original}` as PublicAddress;

/** The archive's gate, which leads to the copy nearest the instant an `accept-datetime` header names. */
// canon:6d4f1e — Archive interchange and per-document checking, the direction for the future
export const gateOf = (address: string): PublicAddress => `${WEB}${address}` as PublicAddress;

export const acceptDatetime = (ms: number): Header => ({
  name: "accept-datetime",
  value: new Date(ms).toUTCString(),
});

/** Whether an answer is the archive's copy of what a source once said, its status the source's and no word of the
 *  archive's own. Any other host's header of that name is its own word, and excuses it nothing. */
// canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
export const replayed = (host: string, headers: readonly Header[]): boolean =>
  host === ARCHIVE.name && headerOf(headers, "memento-datetime") !== null;

/** What an archive's answer says it is a copy of, and when it was made; `null` for an answer that is no copy. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export function mementoOf(
  headers: readonly Header[],
  servedFrom: string,
): { readonly original: string; readonly archivedAt: Instant } | null {
  const archivedAt = httpDate(headerOf(headers, "memento-datetime") ?? "");
  const original = linked(headerOf(headers, "link") ?? "", "original") ?? copyAt(servedFrom)?.original;
  return archivedAt === null || !original ? null : { original, archivedAt };
}

/** An original address as its https one, by which alone the act that directs a fetch can name it. */
export function httpsForm(original: string): string {
  const url = parseAddress(original);
  if (url === null || url.protocol !== "http:") return original;
  return `https://${url.hostname}${url.port === "" ? "" : `:${url.port}`}${url.pathname}${url.search}`;
}

/** An address in the form its index files copies under, or near it: one spelled with or without `www.`, its own port
 *  or a slash at its end, in capitals or in small letters, over http or https, with its query in another order, is one
 *  address to the archive. */
export function filedAs(address: string): string {
  const key = normalizeAddress(httpsForm(address));
  let plain = key;
  try {
    plain = decodeURIComponent(key.replace(/\+/g, " "));
  } catch {}
  return plain
    .toLowerCase()
    .replace(/^https?:\/\/(?:www\d*\.)?([^/:?]*)(?::(?:80|443)(?=[/?]|$))?/, "$1")
    .replace(/\/?\??$/, "");
}

// ---- the archive's index ----

/** One row of the index, as the archive states it. */
export type IndexRow = {
  readonly stamp: Stamp;
  readonly original: string;
  readonly status: number | null;
  readonly mediaType: string | null;
  readonly digest: string;
  readonly revisit: boolean;
};

const FIELDS = ["timestamp", "original", "mimetype", "statuscode", "digest"] as const;

/** The address the index is asked at: for one address, its newest rows; for a folder, the first row of each address
 *  under it. Both within the times given, which the archive reads as included. */
export function indexAddress(
  asked: { readonly of: "address" | "folder"; readonly address: string },
  from: Stamp | null,
  until: Stamp,
  most: number,
): PublicAddress {
  const given = {
    url: asked.address.replace(/^https?:\/\//, ""),
    output: "json",
    fl: FIELDS.join(","),
    ...(from === null ? {} : { from }),
    to: until,
    limit: String(asked.of === "address" ? -most : most),
    ...(asked.of === "address" ? { matchType: "exact" } : { matchType: "prefix", collapse: "urlkey" }),
  };
  const query = Object.entries(given).map(([name, value]) => `${name}=${encodeURIComponent(value)}`);
  return `https://${ARCHIVE.name}/cdx/search/cdx?${query.join("&")}` as PublicAddress;
}

const stated = (value: unknown): string | null =>
  typeof value === "string" && value !== "" && value !== "-" && value !== "unk" ? value : null;

/** The rows an index answered, by the header its first row is, and how many it answered in all; `null` for an answer
 *  that is no index. A row without its instant or its address says nothing and is left out of the rows. */
export function readIndex(text: string): { readonly rows: readonly IndexRow[]; readonly answered: number } | null {
  let table: unknown;
  try {
    table = JSON.parse(text.trim() === "" ? "[]" : text);
  } catch {
    return null;
  }
  if (!Array.isArray(table)) return null;
  const [header, ...rows] = table as readonly unknown[];
  if (header === undefined) return { rows: [], answered: 0 };
  if (!Array.isArray(header) || !header.includes("timestamp") || !header.includes("original")) return null;
  const read = rows.flatMap((row): readonly IndexRow[] => {
    if (!Array.isArray(row)) return [];
    const field = (name: (typeof FIELDS)[number]) => stated(row[header.indexOf(name)]);
    const [stamp, original, media, status] = [
      field("timestamp"),
      field("original"),
      field("mimetype"),
      field("statuscode"),
    ];
    if (stamp === null || original === null || stampInstant(stamp) === null) return [];
    const revisit = media === "warc/revisit";
    return [
      {
        stamp,
        original,
        status: status !== null && /^\d{3}$/.test(status) ? Number(status) : null,
        mediaType: revisit ? null : media,
        digest: field("digest") ?? "",
        revisit,
      },
    ];
  });
  return { rows: read, answered: rows.length };
}

/** The digest the archive states of a body that held nothing. */
const EMPTY_BODY = "3I42H3S6NNFQ2MSVX7XZKYAYSCX5QBYJ";

/** Whether a row says that the source answered with a document: a successful answer with a body. */
// canon:cevn43 — An archive index row is used only when it records a successful response with a non-empty body
export const usable = ({ status, digest, revisit }: Pick<IndexRow, "status" | "digest" | "revisit">): boolean =>
  status === 200 && !revisit && digest !== "" && digest !== EMPTY_BODY;
