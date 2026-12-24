// Whether text is missing at a place of a document: how much of it was read, how much of it the reader of the document's
// kind was given, and where the gaps are. It is the one function that says so, of the document whole or of any place in it;
// every answer that rests on it asks here, and none works it out from what was read or from what is listed as unread.
//
// It never says `whole` of a place on a page nobody opened, that was lost, that is over a limit or legible in part; it
// counts nothing that loses no text; and it says of no place what is true of the document alone. Where nobody knows where
// a loss stands, it may be at any place.
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
import { type Extent, extentRelation, type Rect } from "@civicsmith/found-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { halfLanded, type Missing, missingOf, missingRows, PARTS, pageRow, tellsOf, type UnreadRow } from "./body.ts";
import { documentRow, writeComplete } from "./documents.ts";
import { contentRow } from "./names.ts";
import { pictureAt, picturesOn } from "./pictures.ts";
import { unitsAt, WHOLE } from "./places.ts";
import { compareOrders } from "./positions.ts";
import { blockOf, covers, shared } from "./regions.ts";
import { firstEnded } from "./standing.ts";
import type { State } from "./state.ts";
import { UNIT } from "./tables.ts";
import { type BodyOf, LAST_SEQ, pageOf, seqOf, type UnitRow } from "./units.ts";

/** A stretch of the document in which text is missing, by the order its units stand in (`UnitOrder`): from after one place
 *  in that order to before another, neither of which need be a unit's. */
export type Gap = { readonly from: Position; readonly to: Position };
export type Position = readonly [seq: number, beside: number, at: number];
/** `read` is of all the text at the place, what stands in pictures shown there included; `missing` says what of it is
 *  missing. `given` is of what the reader of the document's kind got when it ran, which is never the words of a picture;
 *  nothing there to read counts as given whole. `gaps` are where the document's own text is missing of what that reader got,
 *  in the document's order; `anywhere` where that isn't known. */
export type Coverage = {
  readonly read: C.PassageText["read"];
  readonly missing: Missing;
  readonly given: () => "whole" | "in_part" | "none";
  readonly gaps: () => "anywhere" | readonly Gap[];
};

/** What is missing at a place of a body. While the document is read for the first time, or a page there is half landed, what
 *  has not landed may stand anywhere in it; `hasLanded` is said by who knows that all of the body has. */
export function coverageAt(
  state: State,
  of: BodyOf,
  place: Extent,
  hasLanded: boolean = allLanded(state, of, place),
): Coverage {
  if (place.kind === "image") return ofPicture(state, of, place);
  const isWhole = place.kind === "document";
  const page = pageOf(place);
  const at = spanOf(state, of, place);
  const rows = (): readonly UnreadRow[] =>
    isWhole
      ? missingRows(state, of, "all")
      : missingRows(state, of, { page })
          .filter((row) => isTouched(state, of, at, row))
          .flatMap((row) => within(state, of, place, row) ?? []);
  let missing = NOTHING;
  if (!hasLanded) missing = { ...NOTHING, others: true, unopened: true };
  else if (isWhole) missing = missingOf(state, of);
  else for (const row of rows()) missing = withRow(missing, row);
  const isLacking = missing.pictures || missing.others;
  const content = contentRow(state, of)?.content ?? null;
  const told = content?.through ?? null;
  const through = told === "unknown" ? null : told;
  // A page read again since the reader ran is no part of what it got, whatever is missing there now.
  const readSince = content?.readSince ?? [];
  const isUntold = told === "unknown" || (isWhole ? readSince.length > 0 : page !== null && readSince.includes(page));
  return {
    read: !isLacking ? "whole" : at.hasText() ? "in_part" : "not_read",
    missing,
    given: () => {
      if (content !== null && !content.ofPart && !isUntold) return "whole";
      if (isUntold) return at.hasText() ? "in_part" : missing.others ? "none" : "whole";
      const [first, last] = through === null ? [null, null] : isWhole ? [null, LAST] : at.ends();
      const isPast = (one: Position | null) => one !== null && through !== null && compareOrders(one, through) > 0;
      if (!missing.others && !isPast(last)) return "whole";
      return at.hasText() && !isPast(first) ? "in_part" : "none";
    },
    gaps: () => {
      if (!hasLanded || told === "unknown") return "anywhere";
      const gaps: Gap[] = readSince.map((one) => ({ from: before(one), to: after(one) }));
      for (const row of rows()) {
        const gap = tellsOf(row.item).others ? gapOf(state, of, row) : null;
        if (gap === "anywhere") return gap;
        if (gap !== null) gaps.push(...gap);
      }
      if (through !== null) gaps.push({ from: [through[0], through[1], through[2] + 0.5], to: LAST });
      return gaps.sort((a, b) => compareOrders(a.from, b.from));
    },
  };
}
const NOTHING: Missing = { pictures: false, others: false, unopened: false, overLimit: false };
const withRow = (before: Missing, { item, overLimit }: UnreadRow): Missing => {
  const { pictures, others, unopened } = tellsOf(item);
  return {
    pictures: before.pictures || pictures,
    others: before.others || others,
    unopened: before.unopened || unopened,
    overLimit: before.overLimit || overLimit,
  };
};
/** Whether all has landed that may bear on a place: the document's first reading has ended, and no page there is half
 *  landed. */
const allLanded = (state: State, of: BodyOf, place: Extent): boolean =>
  firstEnded(state, of.document) && halfLanded(state, of, pageOf(place)).length === 0;
/** The words of a picture beside the text, which are at its own place alone and are given to no reader. */
function ofPicture(state: State, of: BodyOf, place: Extent): Coverage {
  const words = pictureAt(state, of, place)?.words ?? null;
  const missing = { ...NOTHING, pictures: words === null, others: words?.partlyLegible === true };
  const read = words === null ? "not_read" : missing.others ? "in_part" : "whole";
  return { read, missing, given: () => "none", gaps: () => [] };
}

// ---- where a place stands ----

const FIRST_OF = -1;
const AFTER = 2;
const LAST: Position = [Number.POSITIVE_INFINITY, 0, 0];
/** Before the units of an element, and after them and the pictures that hang on it. */
const before = (seq: number): Position => [seq, FIRST_OF, 0];
const after = (seq: number): Position => [seq, AFTER, 0];

/** What is known of the text at a place, each asked once and only where it is needed. */
type Span = {
  readonly place: Extent;
  readonly hasText: () => boolean;
  /** The first and the last unit there, `null` where there is none. */
  readonly ends: () => readonly [Position, Position] | readonly [null, null];
  readonly units: () => readonly Pick<UnitRow, "place" | "cell" | "order">[];
};
function spanOf(state: State, of: BodyOf, place: Extent): Span {
  let any: boolean | null = null;
  let all: ReturnType<Span["units"]> | null = null;
  const units = () => {
    // Of each its place is kept, and not its text.
    all ??= [...mapped(unitsAt(state, of, place))];
    return all;
  };
  const hasText = () => {
    any ??= all === null ? unitsAt(state, of, place).next().done !== true : all.length > 0;
    return any;
  };
  const ends = () => {
    const [first] = units();
    const last = units().at(-1);
    return first === undefined || last === undefined ? ([null, null] as const) : ([first.order, last.order] as const);
  };
  return { place, hasText, ends, units };
}
function* mapped(units: Iterable<UnitRow>): Generator<ReturnType<Span["units"]>[number]> {
  for (const { place, cell, order } of units) yield { place, cell, order };
}

/** Whether what an item says is missing is, or may be, missing at a place narrower than the document. */
function isTouched(state: State, of: BodyOf, at: Span, { item, seq, isAnywhere }: UnreadRow): boolean {
  if (item.of === "page" || item.of === "page_in_part") return pageOf(at.place) === item.page;
  if (item.of === "rest") return isAnywhere || isAfterAll(state, of, at);
  if (item.at !== null) return isMet(state, of, at, item.at as Extent, seq);
  const isPicture = item.code === "picture-unread";
  const own = at.place.kind === "doc-part" || at.place.kind === "envelope" ? at.place.part : null;
  if (item.part !== null && own !== null) return item.part === own;
  // Of a part that nobody read there is no text, and a picture that the file ties to no place is at none that has any. Where
  // no text stands, nothing tells that it isn't for want of these.
  if (!at.hasText()) return true;
  return !isPicture && (item.part === null || !PARTS[item.code].isApart);
}
/** An item as it tells of a place: of a rectangle, where the item is of its page, with the pictures alone that the
 *  rectangle meets, since of these it is known where they are; `null` where it then tells of nothing. */
function within(state: State, of: BodyOf, place: Extent, row: UnreadRow): UnreadRow | null {
  const { item } = row;
  if (item.of !== "page_in_part" || place.kind !== "pdf-page" || place.rect === undefined) return row;
  const { rect } = place;
  const pictures = picturesOn(state, of, item.page).filter(({ words }) => words === null);
  if (pictures.length === 0) return row;
  const met = pictures.filter(
    ({ place: at }) => at.kind !== "image" || at.rect === undefined || overlap(at.rect, rect),
  );
  const left = { ...item, unreadPictures: met.length };
  const { pictures: hasPictures, others } = tellsOf(left);
  return hasPictures || others ? { ...row, item: left } : null;
}
/** Whether two rectangles meet, their edges too, whichever corners each is written by. */
const overlap = (one: Rect, other: Rect): boolean =>
  ([0, 1] as const).every(
    (i) =>
      Math.min(one[i], one[i + 2] as number) <= Math.max(other[i], other[i + 2] as number) &&
      Math.min(other[i], other[i + 2] as number) <= Math.max(one[i], one[i + 2] as number),
  );
/** Whether a place stands, or goes on, after the last text that landed of a document whose rest was not read. */
function isAfterAll(state: State, of: BodyOf, at: Span): boolean {
  const page = pageOf(at.place);
  if (page !== null) return pageRow(state, of, page) === null;
  const last = lastSeq(state, of);
  const [, end] = at.ends();
  return last === null || (end?.[0] ?? seqOf(state, of, at.place)) >= last;
}
function lastSeq(state: State, { document, body }: BodyOf): number | null {
  const row = state.row(
    sql`SELECT max(seq) AS seq FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0`,
  );
  return row?.seq == null ? null : Number(row.seq);
}
/** Whether two places of a document have anything in common; `null` where the grammar relates no two of their kinds. */
function meets(one: Extent, other: Extent): boolean | null {
  const [mine, theirs] = [blockAt(one), blockAt(other)];
  if (mine !== null && theirs !== null) return mine.sheet === theirs.sheet && shared(mine.block, theirs.block) !== null;
  if (covers(one, other) || covers(other, one)) return true;
  if (one.kind !== other.kind) return null;
  return extentRelation(one, other) === "unreadable" ? null : false;
}
const blockAt = (place: Extent) =>
  place.kind === "sheet-cell"
    ? { sheet: place.sheet, block: blockOf(place.cell) }
    : place.kind === "sheet-range"
      ? { sheet: place.sheet, block: blockOf(place.range) }
      : null;
/** Whether a place that says where something is missing meets the one asked about: by the grammar; or, of a table and a
 *  paragraph, which it doesn't relate, by the units they share, and where the loss left none, by where that stands. */
function isMet(state: State, of: BodyOf, at: Span, lost: Extent, seq: number): boolean {
  const met = meets(at.place, lost);
  if (met !== null) return met;
  const kinds = [at.place.kind, lost.kind];
  if (!kinds.includes("doc-table") || !kinds.includes("doc-para")) return at.place.kind === lost.kind;
  if (!at.hasText()) return true;
  const isShared = at
    .units()
    .some((unit) => meets(lost, unit.place) === true || (unit.cell !== null && meets(lost, unit.cell) === true));
  if (isShared) return true;
  if (spanOf(state, of, lost).hasText()) return false;
  const [first, last] = at.ends();
  return first !== null && seq >= first[0] && seq <= last[0];
}
/** Where an item leaves the document's order broken; none for a part that is of no place in it, as a chart that wasn't
 *  opened. */
function gapOf(state: State, of: BodyOf, { item, seq, isAnywhere }: UnreadRow): "anywhere" | readonly Gap[] {
  if (isAnywhere) return "anywhere";
  if (item.of === "rest") return [{ from: after(lastSeq(state, of) ?? FIRST_OF), to: LAST }];
  if (item.of !== "part") return [{ from: before(seq), to: after(seq) }];
  if (item.at === null) return item.part !== null && PARTS[item.code].isApart ? [] : "anywhere";
  const units = spanOf(state, of, item.at as Extent).units();
  if (units.length > 0) return units.map(({ order: [one] }) => ({ from: before(one), to: after(one) }));
  // It stands between the text before it and the next.
  return seq === LAST_SEQ ? [] : [{ from: after(seq), to: after(seq) }];
}

// ---- the document whole ----

/** Works out anew how whole a document's text is, from what is missing of the body that stands and from nothing else, and
 *  says so on its row. It is called in every commit that changes what is unread there: one that ends a reading, lands a
 *  page read again or gives a picture's words; and before anybody is told that a reading ended. */
export function judgeComplete(state: State, tx: Transaction, document: string): void {
  const row = documentRow(state, document);
  if (row === null || row.body === null) return;
  const of: BodyOf = { document: row.document, body: row.body };
  const { read, missing } = coverageAt(state, of, WHOLE, halfLanded(state, of, null).length === 0);
  const { pictures, others, overLimit } = missing;
  const hasUnits = state.row(sql`SELECT 1 FROM ${UNIT} WHERE document = ${document} AND body = ${row.body} LIMIT 1`);
  writeComplete(tx, document, {
    complete: read !== "whole" ? "partial" : hasUnits === null ? "none" : "whole",
    picturesUnread: pictures,
    onlyPictures: pictures && !others,
    overLimit,
  });
}
