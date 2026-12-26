// What every read here does alike: whether a call may be given a document's text, the place it names, and the page it is
// answered.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parsePackageName, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS } from "./declare.ts";
import { outOfUse } from "./gate.ts";
import { accountOf } from "./held.ts";
import { along, type Line, lineOf, sameAs } from "./line.ts";
import { byKey, type Key } from "./missing.ts";
import { type Body, State } from "./state.ts";
import { KEPT_COPY, KEPT_COPY_OF } from "./tables.ts";
import { accept, bytesOf, must, refuse } from "./values.ts";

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

/** Whether a call is given a text that is kept inside the team: a member's own session, a member who is away, and the
 *  scheduler's own call, which answers nobody. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);
/** The held copies of expunged documents whose text was kept inside the team, each with the ids of those documents; none
 *  where they are untold, and the copy is kept whole. */
export function keptCopies(state: State): ReadonlyMap<string, readonly string[]> {
  const copies = new Map<string, string[]>();
  for (const { document, gone } of state.rows(
    sql`SELECT c.document, o.gone FROM ${KEPT_COPY} c LEFT JOIN ${KEPT_COPY_OF} o ON o.document = c.document ORDER BY c.document, o.gone`,
  )) {
    const of = copies.get(String(document)) ?? [];
    copies.set(String(document), gone === null ? of : [...of, String(gone)]);
  }
  return copies;
}
type Kept = ReturnType<ReturnType<typeof C.keptFrom>>;
const WHOLE = (): boolean => true;
/** What tells which words of a document are kept inside the team, with what each document rests on read once; or `null`
 *  where no text at all is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptBy(state: State, line: Line): ((document: string) => Kept) | null {
  // Until the slot is filled nothing says which texts are kept, so all are.
  if (state.kept === null) return () => WHOLE;
  const read = state.kept();
  const copies = keptCopies(state);
  if (read === null && copies.size === 0) return null;
  /** The tests of what is kept of one document by its own id, or by those since expunged that it has the bytes of. One
   *  whose line is written down is followed there. */
  const testsOf = (document: string): readonly ((place: Extent) => boolean)[] => {
    const gone = copies.get(document) ?? [];
    if (copies.has(document) && gone.length === 0) return [WHOLE];
    return [document, ...gone.filter((id) => !line(id).left)].flatMap((id) => read?.(id) ?? []);
  };
  return (document) => {
    const same = sameAs(line, document);
    const tests = [...same].flatMap(testsOf);
    if (tests.includes(WHOLE)) return WHOLE;
    // No place in one document of a line is told to be the same place in another, unless they have the same bytes.
    for (const one of along(line, document))
      if (one === null || (!same.has(one) && testsOf(one).length > 0)) return WHOLE;
    return tests.length === 0 ? null : (place) => tests.some((holds) => holds(place));
  };
}
/** How much of a document is kept: nothing, by the place, or all. */
export const extentKept = (kept: Kept): number => (kept === null ? 0 : kept === WHOLE ? 2 : 1);

/** What of each document's text is kept from a call, or from anyone who reads what it writes, as `keptFrom` says. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptFor(state: State, ctx: CallContext, readBy?: "anyone"): ReturnType<typeof C.keptFrom> {
  if (readBy === undefined && isGivenAll(ctx)) return () => null;
  let asked: ReturnType<typeof keptBy> | undefined;
  const known = new Map<string, Kept>();
  return (document) => {
    if (asked === undefined) asked = keptBy(state, lineOf(state, ctx));
    if (asked === null) return null;
    const before = known.get(document);
    if (before !== undefined) return before;
    const found = asked(document);
    known.set(document, found);
    return found;
  };
}
export const keptFrom: typeof C.keptFrom = (text, ctx, readBy) => keptFor(State.of(text), ctx, readBy);

/** The items of a list that a call is given, where some may lie in a text kept from it, and whether any was left out. */
export function given<T>(
  isKept: (item: T) => boolean,
  items: Iterable<Listed<T>>,
): { readonly items: Iterable<Listed<T>>; readonly leftOut: { any: boolean } } {
  const leftOut = { any: false };
  const kept = function* (): Generator<Listed<T>> {
    for (const one of items)
      if (isKept(one.item)) leftOut.any = true;
      else yield one;
  };
  return { items: kept(), leftOut };
}
/** A page, saying that something of it was left out as kept inside the team; or refused where that left nothing. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function orKept<T, P extends C.AcquisitionPage<T>>(
  page: P,
  leftOut: { readonly any: boolean },
): Outcome<P & { readonly membersOnly?: true }, NotASession, OffendingItems> {
  if (!leftOut.any) return accept(page);
  return page.items.length === 0 ? refuse("not_a_session") : accept({ ...page, membersOnly: true });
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

/** One item of a list, with where it stands in it, and what it holds of what the document says. */
export type Listed<T> = { readonly key: Key; readonly item: T; readonly says?: string };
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

/** How much of what the document says one answer holds, past which it ends, one item at least. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
const roomOf = (ctx: CallContext): { readonly most: number; readonly sizeOf: (said: string) => number } =>
  ctx.class === "assistant"
    ? { most: ASSISTANT_READS.characters, sizeOf: (said) => said.length }
    : { most: ANSWER_BYTES, sizeOf: bytesOf };
/** The most of a text one answer to a member carries, in bytes of UTF-8. */
export const ANSWER_BYTES = boundOf("reading", "answer_bytes");

/** The items of a list that one page answers, read no further than it takes; the list may begin before the position. The
 *  assistant is answered fewer: so many items (`assistants`), and none from where `isOver` says that it has had enough. */
export function pageOf<T>(
  ctx: CallContext,
  list: string,
  after: Key | null,
  limit: number,
  items: Iterable<Listed<T>>,
  assistants: { readonly items: number; readonly isOver: (item: T) => boolean } = {
    items: ASSISTANT_READS.items,
    isOver: () => false,
  },
): C.AcquisitionPage<T> {
  const asked = Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, ACQUISITION_PAGE_MAX) : 1;
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? Math.min(asked, assistants.items) : asked;
  const room = roomOf(ctx);
  const page: T[] = [];
  let [last, size]: [Key | null, number] = [null, 0];
  for (const one of items) {
    if (after !== null && byKey(one.key, after) <= 0) continue;
    size += room.sizeOf(one.says ?? "");
    const isFull = page.length === most || size > room.most || (isAssistant && assistants.isOver(one.item));
    if (last !== null && isFull) return { items: page, next: positionAt(list, last) };
    page.push(one.item);
    last = one.key;
  }
  return { items: page, next: null };
}
