// CourtListener of the Free Law Project, as this package speaks to it: which addresses it is asked at, the team's key as
// it takes it, and what its answers say. What it says is its own word, so nothing here is kept as evidence.
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import { must, orNothing, textIn } from "./values.ts";

export const HOST = "www.courtlistener.com";
/** What a free key may ask in a day, as its operator said it in October 2026, which is one request for each alert; and
 *  in a minute. */
export const REQUESTS_A_DAY = 125;
export const REQUESTS_A_MINUTE = 5;
/** The entries of a docket that the service has, the last it took in first, twenty to a page. */
export const entriesAt = (docket: string): PublicAddress =>
  must(
    readPublicAddress(
      `https://${HOST}/api/rest/v4/docket-entries/?docket=${docket}&order_by=-id&fields=id,date_created`,
    ),
    "the address of a docket's entries",
  );
export const headersFor = (key: string) => [
  { name: "accept", value: "application/json" },
  { name: "authorization", value: `Token ${key}` },
];
/** The docket's number in the service, in its one form: digits without leading zeros; `null` for anything else. */
export const docketOf = (value: string): string | null => {
  const digits = value.trim();
  const number = digits.replace(/^0+/, "");
  return /^\d+$/.test(digits) && number !== "" ? number : null;
};

export type Entry = { readonly id: number; readonly at: string | null };
export type EntriesPage = { readonly entries: readonly Entry[]; readonly next: PublicAddress | null };
/** A page of entries, `null` where what came is none. */
export function entriesIn(bytes: Uint8Array): EntriesPage | null {
  let read: unknown;
  try {
    read = orNothing(textIn(bytes));
  } catch {
    return null;
  }
  const { results, next } = (read ?? {}) as { readonly results?: unknown; readonly next?: unknown };
  if (!Array.isArray(results)) return null;
  const entries: Entry[] = [];
  for (const one of results as readonly { readonly id?: unknown; readonly date_created?: unknown }[]) {
    if (!Number.isSafeInteger(one?.id)) return null;
    const at = typeof one.date_created === "string" ? Date.parse(one.date_created) : Number.NaN;
    entries.push({ id: one.id as number, at: Number.isNaN(at) ? null : new Date(at).toISOString() });
  }
  if (next === null || next === undefined) return { entries, next: null };
  // One that leads elsewhere is asked for never, and how many entries follow it can't be told.
  const following = typeof next === "string" && next.startsWith(`https://${HOST}/`) ? readPublicAddress(next) : null;
  return following?.ok === true ? { entries, next: following.value } : null;
}
/** What the service itself says is wrong with a request, in its own form: the key, of which it says why under `detail`;
 *  or the docket, none of its own; `null` for anything else, as an answer of whatever stands before it. */
export function faultIn(bytes: Uint8Array): "key" | "docket" | null {
  try {
    const said = orNothing<{ readonly detail?: unknown; readonly docket?: unknown }>(textIn(bytes));
    return Array.isArray(said?.docket) ? "docket" : typeof said?.detail === "string" ? "key" : null;
  } catch {
    return null;
  }
}
