// What every read here does alike: whether a call may be given a document's text, the place it names, and the page it is
// answered.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS } from "./declare.ts";
import { outOfUse } from "./gate.ts";
import { accountOf } from "./held.ts";
import { byKey, type Key } from "./missing.ts";
import type { Body, State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

/** The text of a document as it may be given to a call: the one read, or what has landed of a first. */
export function textFor(
  state: State,
  ctx: CallContext,
  document: string,
): Outcome<Body, "document_unknown" | "document_not_in_use" | C.NoText, OffendingItems> {
  const id = document as Id<string>;
  const refused = outOfUse(state, ctx, id);
  if (refused !== null) return refused;
  if (state.isRegisterFile(id)) return refuse("text_not_read");
  const body = state.told(id);
  if (body === null) return refuse("text_waiting");
  return body.side === "held" && accountOf(state, body).why !== null ? refuse("text_not_read") : accept(body);
}

const PASSAGES = must(parsePackageName("@civicsmith/found-passages"), "the name of the package that reads a place");
/** A place as a caller gives it. */
export function placeGiven(value: JsonValue): Outcome<Extent, C.PlaceMalformed, OffendingItems> {
  const read = readExtent(value);
  if (read.ok) return accept(read.extent);
  const field = "field" in read ? [{ name: "field", value: read.field }] : [];
  const reason = { name: "reason", code: "fault" in read ? read.fault : read.code, owner: PASSAGES };
  return refuse("place_malformed", { facts: [...field, reason] });
}

// ---- pages of an answer ----

/** One item of a list, with where it stands in it, and how many characters of what the document says it holds. */
export type Listed<T> = { readonly key: Key; readonly item: T; readonly characters?: number };
export type PageAsked = { readonly document: string; readonly after: string | null; readonly limit: number };

/** A position tells the order of the last thing answered, in a list of one document that the caller may read whole; the
 *  mark tells it from a position of any other list. */
const markOf = (list: string, key: string): string => sha256(`${list}\n${key}`).slice(0, 16);
const positionAt = (list: string, key: Key): string => `${markOf(list, key.join("."))}.${key.join(".")}`;
/** The order a position stands for, `null` for the start. */
export function keyAfter(list: string, position: string | null): Outcome<Key | null, "position_malformed"> {
  if (position === null) return accept(null);
  const [, mark, key] = /^([0-9a-f]{16})\.(-?\d{1,16}(?:\.-?\d{1,16})*)$/.exec(position) ?? [];
  if (key === undefined || mark !== markOf(list, key)) return refuse("position_malformed");
  return accept(key.split(".").map(Number));
}

/** The items of a list that one page answers, read no further than it takes; the list may begin before the position. */
export function pageOf<T>(
  ctx: CallContext,
  list: string,
  after: Key | null,
  limit: number,
  items: Iterable<Listed<T>>,
): C.AcquisitionPage<T> {
  const asked = Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, ACQUISITION_PAGE_MAX) : 1;
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? Math.min(asked, ASSISTANT_READS.items) : asked;
  const page: T[] = [];
  let [last, characters]: [Key | null, number] = [null, 0];
  for (const one of items) {
    if (after !== null && byKey(one.key, after) <= 0) continue;
    characters += one.characters ?? 0;
    const isFull = page.length === most || (isAssistant && characters > ASSISTANT_READS.characters);
    if (last !== null && isFull) return { items: page, next: positionAt(list, last) };
    page.push(one.item);
    last = one.key;
  }
  return { items: page, next: null };
}
