// Positions in a case's docket: which docket, told by a digest of the case, then the number of the entry it stands at.
import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import type * as Contract from "../contract.ts";
import type { PublishedPage, PublishedPosition } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The most items a page holds. */
const PAGE_MOST = 200;

const tagOf = (of: Id<"CASE">): string => sha256(canonicalJson({ of: "docketOf", case: of })).slice(0, 16);

function entryAt(of: Id<"CASE">, position: string): number | null {
  const [tag, entry = "", ...more] = position.split(".");
  const place = Number(entry);
  return tag === tagOf(of) && more.length === 0 && Number.isSafeInteger(place) && place > 0 && String(place) === entry
    ? place
    : null;
}

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const readDocketPosition: typeof Contract.readDocketPosition = (of, text) =>
  typeof text === "string" && entryAt(of, text) !== null
    ? accept(text as PublishedPosition)
    : refuse("position_unknown");

/** Reads one page of a case's docket: `ask` gives the entries after a number, at most so many, each with its own. */
export function page<T>(
  of: Id<"CASE">,
  after: PublishedPosition | null,
  limit: number,
  ask: (after: number, limit: number) => readonly { readonly entry: number; readonly item: T }[],
): PublishedPage<T> {
  const from = after === null ? 0 : entryAt(of, after);
  if (from === null) throw new TypeError("a position of another list");
  if (!Number.isSafeInteger(limit) || limit <= 0) return { items: [], next: after };
  const most = Math.min(limit, PAGE_MOST);
  const found = ask(from, most + 1);
  const shown = found.slice(0, most);
  const last = shown.at(-1);
  return {
    items: shown.map(({ item }) => item),
    next: found.length > most && last !== undefined ? (`${tagOf(of)}.${last.entry}` as PublishedPosition) : null,
  };
}
