// Positions in this package's lists: which list, told by a digest of what was asked, then where the item stands in it.
import { canonicalJson, type Id, type JsonValue, type Outcome, parseSha256, sha256 } from "@civicsmith/kernel-grammar";
import type { EntryRef, PositionUnknown, PublishedPosition } from "@civicsmith/slice-public-docket";
import type { PublishedList } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The most items a page holds. */
const PAGE_MOST = 200;

const tagOf = (list: PublishedList): string => sha256(canonicalJson(list as unknown as JsonValue)).slice(0, 16);

/** An entry of the docket stands by its case and number. */
export type EntryPlace = EntryRef;
/** A document the findings rest on stands by its capture and its id; every other item, by a number. */
export type Place = number | { readonly capture: string; readonly document: string } | EntryPlace;

function written(place: Place): string {
  if (typeof place === "number") return String(place);
  return "entry" in place ? `${place.case}.${place.entry}` : `${place.capture}.${place.document}`;
}

const countOf = (text: string): number | null => {
  const count = Number(text);
  return Number.isSafeInteger(count) && count > 0 && String(count) === text ? count : null;
};

export const positionAt = (list: PublishedList, place: Place): PublishedPosition =>
  `${tagOf(list)}.${written(place)}` as PublishedPosition;

function placeIn(list: PublishedList, position: string): Place | null {
  const [tag, first, second, ...more] = position.split(".");
  if (tag !== tagOf(list) || first === undefined || more.length > 0) return null;
  if (list.of === "restingDocuments")
    return parseSha256(first).ok && second !== undefined && /^[A-Z]{2,}(?:-[a-z0-9]+){2,}$/.test(second)
      ? { capture: first, document: second }
      : null;
  if (list.of === "whereStands" && second !== undefined) {
    const entry = countOf(second);
    return entry !== null && /^CASE(?:-[a-z0-9]+){2,}$/.test(first) ? { case: first as Id<"CASE">, entry } : null;
  }
  return second === undefined ? countOf(first) : null;
}

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const readPosition = (list: PublishedList, text: string): Outcome<PublishedPosition, PositionUnknown> =>
  typeof text === "string" && placeIn(list, text) !== null
    ? accept(text as PublishedPosition)
    : refuse("position_unknown");

/** Reads one page: `ask` gives the items after a place, `null` for the start, at most so many, each with its own. */
export function page<T>(
  list: PublishedList,
  after: PublishedPosition | null,
  limit: number,
  ask: (after: Place | null, limit: number) => readonly { readonly place: Place; readonly item: T }[],
): { readonly items: readonly T[]; readonly next: PublishedPosition | null; readonly last: PublishedPosition | null } {
  const from = after === null ? null : placeIn(list, after);
  if (after !== null && from === null) throw new TypeError("a position of another list");
  if (!Number.isSafeInteger(limit) || limit <= 0) return { items: [], next: after, last: after };
  const most = Math.min(limit, PAGE_MOST);
  const found = ask(from, most + 1);
  const shown = found.slice(0, most);
  const end = shown.at(-1);
  const last = end === undefined ? after : positionAt(list, end.place);
  return { items: shown.map(({ item }) => item), next: found.length > most ? last : null, last };
}
