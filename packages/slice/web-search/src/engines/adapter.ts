// What every engine's adapter is, and what they share: taking results from an answer only in
// the form documented.
import type { ConnectionName } from "@civicsmith/fleet-keyholder";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { SearchEngine, SearchWords, WebResult, WebSearchReach } from "../../contract.ts";

/** The most results asked for, which is the most the hosting platform's search gives. */
export const RESULTS_MOST = 10;

/** How a search came out. `askAgain` is in milliseconds since the epoch. Where the engine is not
 *  ready, `because` says why: this copy has not what reaches it (`absent`); what reaches it, or the engine, said that it
 *  is not set up as it must be (`set_up`); or the engine no longer honors the key, or the keyholder can no longer open
 *  it (`key`). */
export type Came =
  | { readonly came: "results"; readonly results: readonly WebResult[] }
  | { readonly came: "no_credit" }
  | { readonly came: "unready"; readonly because: "absent" | "set_up" | "key" }
  | { readonly came: "refused"; readonly askAgain: number | null }
  | { readonly came: "unreached" };

export const UNREACHED: Came = Object.freeze({ came: "unreached" });
export const NO_CREDIT: Came = Object.freeze({ came: "no_credit" });
export const ABSENT: Came = Object.freeze({ came: "unready", because: "absent" });
export const SET_UP_REFUSED: Came = Object.freeze({ came: "unready", because: "set_up" });
export const KEY_REFUSED: Came = Object.freeze({ came: "unready", because: "key" });

/** One engine: its row; the provider the keyholder knows it by, `null` for one that takes no key; and the search, given
 *  what reaches outside, the key's connection, the present, and whether nobody waits for it any more, after which it
 *  asks for nothing more. It may throw where the way there breaks. */
export type EngineAdapter = {
  readonly row: SearchEngine;
  readonly keyProvider: string | null;
  readonly search: (
    reach: WebSearchReach,
    words: SearchWords,
    connection: ConnectionName | null,
    now: number,
    isOver: () => boolean,
  ) => Promise<Came>;
};

type Loose = { readonly [key: string]: unknown };
const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The value at a path of names in what an engine answered, `undefined` where there is none. */
export function under(value: unknown, ...names: readonly string[]): unknown {
  let at = value;
  for (const name of names) at = isObject(at) && Object.hasOwn(at, name) ? at[name] : undefined;
  return at;
}

/** An answer's JSON, `undefined` where it is none. */
export function jsonOf(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The results of a list, or no answer at all where it is not the list documented. One whose address is not public is
 *  left out, since a result counts as found and may be captured. An address is taken as it stands and never mended,
 *  since it counts as found only word for word. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export function resultsOf(items: unknown): Came {
  if (!Array.isArray(items)) return UNREACHED;
  const text = (value: unknown): string => (typeof value === "string" ? value : "");
  const results = items.flatMap((item): readonly WebResult[] => {
    const address = text(under(item, "url"));
    if (/\s/u.test(address) || !readPublicAddress(address).ok) return [];
    return [{ address, title: text(under(item, "title")), says: text(under(item, "description")) }];
  });
  return { came: "results", results: results.slice(0, RESULTS_MOST) };
}

/** The last moment that can be written as an instant. */
const LAST = Date.UTC(9999, 11, 31, 23, 59, 59, 999);

/** When a service asked for by `Retry-After` may be asked again, by its seconds or its date, or `null`
 *  where it says none that is to come and can be written. */
export function retryAfter(header: string | null | undefined, now: number): number | null {
  const said = header?.trim() ?? "";
  if (/^\d{1,9}$/u.test(said)) return now + Number(said) * 1000;
  const date = said === "" ? Number.NaN : Date.parse(said);
  return Number.isNaN(date) || date <= now || date > LAST ? null : date;
}
