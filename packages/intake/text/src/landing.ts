// A reading as it lands: begun, asked after, and stored a batch at a time. What moves a text or a page from one state to
// the next is said by the two tables at the head of the contract's landing. How a landing ends is in `ending.ts`.
import type { Extent } from "@civicsmith/found-passages";
import { type HeldReading, type PageRecord, picturePages, type ReadingPiece } from "@civicsmith/found-reading";
import { useOf } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearLeftOver, dropText, dropUnits, textAt } from "./clearing.ts";
import {
  accountOf,
  BATCH,
  holdsUnits,
  indexed,
  type Missed,
  pageSpot,
  pagesIn,
  provenanceOf,
  say,
  type UnitKept,
  writeBeside,
  writeMissed,
  writePage,
  writeUnits,
} from "./held.ts";
import { type Body, LandingHold, type State, Writing } from "./state.ts";
import { BODY, LANDING, LINES, NUMBERED, PAGE, READING, UNIT } from "./tables.ts";
import { accept, packed, promised, refuse } from "./values.ts";

// ---- what may land ----

export const nothingReads = (state: State): true | C.NothingReads =>
  state.index === null ? "text_index_absent" : state.listener === null ? "reading_listener_absent" : true;
export const landingReady: typeof C.landingReady = (landing) => nothingReads(LandingHold.of(landing));
/** Whatever tells the index or the listener needs both, before it writes anything. */
export function needsBoth(state: State): void {
  const ready = nothingReads(state);
  if (ready !== true) throw new Error(`text: nothing can be landed in this copy (${ready})`);
}

/** The landing's row, with the text it lands in. */
export type Landing = {
  readonly reading: C.ReadingId;
  readonly reads: C.BodyBegun["reads"];
  readonly begun: Instant;
  readonly piece: number;
  readonly given: number;
  readonly body: Body;
};
/** The landing a document has, `null` where it has none that goes on: whoever landed it is told so by `landing_over`. */
export function landingOf(state: State, document: Id<string>): Landing | null {
  const [row] = state.rows(sql`SELECT * FROM ${LANDING} WHERE document = ${document}`);
  if (row === undefined) return null;
  const { reading, reads, begun, piece, given } = row as unknown as Landing;
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  if (!state.isHeld(document) || state.isRegisterFile(document) || state.isUnsound(document, begun)) return null;
  const body = state.bodiesOf(document).find((one) => one.body === row.body);
  if (body === undefined) throw new Error("text: a landing has no text to land in");
  return { reading, reads, begun, piece, given, body };
}

/** Why the call may not land anything of a document now, `null` where it may. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
function useRefused(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): "document_unknown" | "document_not_in_use" | "nothing_captured" | null {
  promised(!ctx.away, "nothing lands in a call made for a member who is away");
  if (!heldAndVisible(state.given.record, ctx, document).ok) return "document_unknown";
  const use = useOf(state.given.safety, ctx, document, null);
  if (!use.ok) return use.code === "file_unknown" ? "nothing_captured" : use.code;
  return use.value.use === "held" ? "document_not_in_use" : null;
}

type MayNot = C.LandingOver | "document_unknown" | "document_not_in_use";
/** The landing named, where it may land now. */
export function mayLandNow(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  reading: C.ReadingId,
): Outcome<Landing, MayNot> {
  const landing = landingOf(state, document);
  if (landing === null || landing.reading !== reading) return refuse("landing_over");
  const refused = useRefused(state, ctx, document);
  // A document that is held and names no file has had none read, so no landing of it goes on.
  if (refused !== null) return refuse(refused === "nothing_captured" ? "landing_over" : refused);
  return accept(landing);
}
export const mayLand: typeof C.mayLand = (landing, ctx, document, reading) => {
  const may = mayLandNow(LandingHold.of(landing), ctx, document, reading);
  return may.ok ? accept(true) : may;
};

// ---- a reading begins ----

export const beginBody: typeof C.beginBody = (landing, tx, ctx, document, begun) => {
  const state = LandingHold.of(landing);
  const refused = useRefused(state, ctx, document);
  if (refused !== null) return refuse(refused);
  if (state.isRegisterFile(document)) return refuse("text_not_read");
  const under = landingOf(state, document);
  if (under !== null && under.reading !== begun.again) return refuse("reading_under_way");
  const told = state.told(document);
  const why = told === null || told.side === "waiting" ? null : accountOf(state, told).why;
  if (begun.reads !== "first") {
    if (told === null || told.side === "waiting") return refuse("text_waiting");
    if (why !== null) return refuse("text_not_read");
  }
  if (begun.reads === "pages") throw new Error("text: reading pages again in place isn't written yet");
  promised(
    begun.reads === "whole" || told === null || told.side === "waiting" || why !== null,
    "a text is held already",
  );

  const w = new Writing(state, tx, document);
  // A refusal has no unit, so the index knows nothing of it: its account alone stays.
  if (why !== null && told !== null) dropText(w, told);
  const reading = newReading(state);
  const body = w.next("body");
  w.run(
    sql`INSERT INTO ${BODY.waiting} (body, document, told, reading, capture, begun, title, pages, read, reach) VALUES (${body}, ${document}, 0, ${reading}, ${begun.capture}, ${w.at}, NULL, NULL, 0, 0)`,
  );
  w.run(
    sql`INSERT INTO ${READING.waiting} (reading, document, at, build, asked, counts) VALUES (${reading}, ${document}, ${w.at}, ${begun.build}, ${begun.asked === null ? null : packed(begun.asked)}, ${packed({ written: 0, skipped: 0, owed: 0, failed: 0 })})`,
  );
  // The text of a landing that this one takes the place of is nobody's from here, unless it is told; the next call
  // that may tell the index takes it away.
  w.run(
    sql`INSERT OR REPLACE INTO ${LANDING} (document, reading, body, reads, begun, piece, given) VALUES (${document}, ${reading}, ${body}, ${begun.reads}, ${w.at}, 0, 0)`,
  );
  return accept(reading);
};
/** A reading's id says nothing, not even which came first. */
function newReading(state: State): C.ReadingId {
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  return sha256(bytes).slice(0, 32) as string as C.ReadingId;
}

// ---- a batch lands ----

export const landPiece: typeof C.landPiece = (landing, tx, ctx, document, reading, given) => {
  const state = LandingHold.of(landing);
  const may = mayLandNow(state, ctx, document, reading);
  if (!may.ok) return may;
  needsBoth(state);
  const { piece } = given;
  const { value: at } = may;
  if (piece.n < at.piece) return accept({ whole: true });
  promised(piece.n === at.piece, `piece ${piece.n} was given where ${at.piece} is next`);
  if (at.reads === "pages") throw new Error("text: reading pages again in place isn't written yet");
  const w = new Writing(state, tx, document);
  clearLeftOver(w, at.body);

  const from = at.given;
  const to = Math.min(piece.units.length, from + BATCH);
  if (from === 0) beginPiece(w, at.body, given);
  const units = landUnits(w, at.body, piece, from, to, given.digestChecked);
  if (units.length > 0) {
    const listed = units.map((unit) => indexed(unit, piece.chain));
    w.index.take(tx, document, reading, listed);
  }
  const whole = to === piece.units.length;
  if (whole) endPiece(w, at.body, given);
  w.run(sql`UPDATE ${READING.waiting} SET at = ${w.at} WHERE reading = ${reading}`);
  w.run(
    sql`UPDATE ${LANDING} SET piece = ${whole ? piece.n + 1 : piece.n}, given = ${whole ? 0 : to} WHERE document = ${document}`,
  );
  if (whole || state.told(document) === null) tellIt(w, at.body);
  return accept({ whole });
};

/** What a piece says that its first words need: what the document is, and the chain they were read by. The chain is
 *  written before the piece has landed whole, since a word given under an earlier one would claim what its reading
 *  can't. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
function beginPiece(w: Writing, body: Body, { piece, profile }: C.PieceGiven): void {
  promised(piece.n > 0 || profile !== null, "a first piece says what the document is");
  say(w, body, "profile", profile);
  if (piece.first !== null) {
    say(w, body, "encoding", piece.first.head?.encoding);
    say(w, body, "dialect", piece.first.head?.dialect);
    w.run(
      sql`UPDATE ${BODY.waiting} SET title = ${piece.first.title}, pages = ${piece.first.pageCount} WHERE body = ${body.body}`,
    );
  }
  w.run(sql`UPDATE ${BODY.waiting} SET reach = ${piece.progress.read} WHERE body = ${body.body}`);
  w.run(
    sql`UPDATE ${READING.waiting} SET chain = ${piece.chain === null ? null : packed(piece.chain)} WHERE reading = ${body.reading}`,
  );
}

const pageOfUnit = (place: Extent): number | null => (place.kind === "pdf-page" ? place.page : null);

/** Lands the units from one to another of a piece, and says of each page they are of how it then stands. */
function landUnits(
  w: Writing,
  body: Body,
  piece: ReadingPiece,
  from: number,
  to: number,
  digestChecked: boolean,
): readonly UnitKept[] {
  const spans = new Map<number, { readonly first: number; last: number }>();
  piece.units.forEach(({ place }, i) => {
    const page = pageOfUnit(place);
    if (page === null) return;
    const span = spans.get(page);
    if (span === undefined) spans.set(page, { first: i, last: i });
    else span.last = i;
  });
  const here = [...spans].filter(([, { first, last }]) => first < to && last >= from);
  // canon:bjba2f — The index holds the text of the capture's current chain only
  for (const [page, { first }] of here) if (first >= from) dropUnits(w, body, page);

  const batch = piece.units.slice(from, to);
  const number = batch.length === 0 ? 0 : numbersFor(w, batch.length);
  const units = batch.map((unit, i): UnitKept => {
    const { seq, kind, place, text, lead, hidden, level, cell, anchor, lineRows, words } = unit;
    const more = { hidden, level, cell, anchor, lineRows, words, numbers: unit.numbers ?? null };
    return { n: number + i, seq, atSeq: 0, page: pageOfUnit(place), kind, place, text, lead, ...more };
  });
  writeUnits(w, body, units);

  for (const [page, { first, last }] of here) {
    const record = recordOf(piece, page);
    const checked = record.producers.some(({ program }) => program === "ocr-worker") ? digestChecked : null;
    if (last < to) writePage(w, body, { record, half: false, digestChecked: checked }, linesOn(piece, page));
    else {
      const landed = piece.units
        .slice(first, to)
        .map(({ text }) => text)
        .join("");
      writePage(w, body, { record: halfOf(record, landed), half: true, digestChecked: checked }, []);
    }
  }
  return units;
}
const recordOf = (piece: ReadingPiece, page: number): PageRecord => {
  const record = piece.pages.find((one) => one.page === page);
  promised(record !== undefined, `a piece has words of page ${page} and no account of it`);
  return record;
};
const linesOn = (piece: ReadingPiece, page: number) => piece.lines.filter(({ source }) => source.page === page);
/** The account of a page of which only some words have landed: who read it, and what stands there now. */
const halfOf = (record: PageRecord, landed: string): PageRecord => ({
  ...record,
  chars: landed.length,
  glyphs: landed.replace(/\s/gu, "").length,
  textSha256: null,
  unread: "reader-ended",
  refusal: null,
});
/** The first of so many numbers never given to a unit of the document. */
function numbersFor(w: Writing, count: number): number {
  const [row] = w.run(
    sql`INSERT INTO ${NUMBERED} (document, last) VALUES (${w.document}, ${count}) ON CONFLICT (document) DO UPDATE SET last = last + ${count} RETURNING last`,
  );
  return Number(row?.last) - count + 1;
}

/** What is said with the last of a piece's units: the pages it gives no word of, those kept, what could not be read,
 *  what stands beside the text, and the counts. */
function endPiece(w: Writing, body: Body, { piece, digestChecked }: C.PieceGiven): void {
  const withWords = new Set(piece.units.map(({ place }) => pageOfUnit(place)));
  for (const record of piece.pages) {
    if (withWords.has(record.page)) continue;
    dropUnits(w, body, record.page);
    const checked = record.producers.some(({ program }) => program === "ocr-worker") ? digestChecked : null;
    writePage(w, body, { record, half: false, digestChecked: checked }, linesOn(piece, record.page));
  }
  if (piece.kept.length > 0) keepPages(w, body, piece.kept);

  const notes = [...(piece.first?.notes ?? []), ...piece.notes].map((said): Missed => ({ of: "note", said }));
  const parts = piece.unread.map((said): Missed => ({ of: "part", said }));
  const { structure } = piece;
  if (structure !== null && !("lists" in structure)) say(w, body, "structureRefused", structure);
  else if (structure !== null) {
    const { unread, ...lists } = structure.lists;
    parts.push(...unread.map((said): Missed => ({ of: "part", said })));
    writeBeside(w, body, lists);
    say(w, body, "structureEnd", structure.end);
  }
  writeMissed(w, body, [...parts, ...notes]);

  w.run(sql`UPDATE ${BODY.waiting} SET read = ${piece.progress.read} WHERE body = ${body.body}`);
  w.run(sql`UPDATE ${READING.waiting} SET counts = ${packed(piece.counters)} WHERE reading = ${body.reading}`);
}

/** Gives a text beside the one told the pages of that one that the ladder kept: their words, under the numbers they
 *  have, so that the index holds each once; their accounts; and their lines. */
function keepPages(w: Writing, body: Body, pages: readonly number[]): void {
  const held = w.state.told(w.document);
  promised(held !== null && held.body !== body.body, "pages were kept of a text that isn't there");
  const kept = JSON.stringify(pages);
  const spots = JSON.stringify(pages.map(pageSpot));
  for (const page of pages) dropUnits(w, body, page);
  w.run(
    sql`INSERT INTO ${UNIT[body.side]} SELECT ${body.body}, n, document, seq, at_seq, page, kind, spot, place, text, lead, numbers, hidden, level, cell, anchor, line_rows, words, try FROM ${UNIT[held.side]} WHERE body = ${held.body} AND at_seq = 0 AND page IN (SELECT value FROM json_each(${kept}))`,
  );
  w.run(
    sql`INSERT OR REPLACE INTO ${PAGE[body.side]} SELECT ${body.body}, page, document, half, record, digest_checked FROM ${PAGE[held.side]} WHERE body = ${held.body} AND page IN (SELECT value FROM json_each(${kept}))`,
  );
  w.run(
    sql`INSERT OR REPLACE INTO ${LINES[body.side]} SELECT ${body.body}, spot, first, document, lines FROM ${LINES[held.side]} WHERE body = ${held.body} AND spot IN (SELECT value FROM json_each(${spots}))`,
  );
  // The words kept were read since the earlier reading began, and are no sounder than it.
  w.run(sql`UPDATE ${BODY[body.side]} SET begun = min(begun, ${held.begun}) WHERE body = ${body.body}`);
}

/** Tells a text still landing, where none is told, or it has come as far as an earlier landing of a first reading that
 *  nobody goes on with: that one then goes. */
function tellIt(w: Writing, body: Body): void {
  const told = w.state.told(w.document);
  if (told !== null) {
    if (told.body === body.body || told.side === "held") return;
    if (!comesAsFar(w.state, told, textAt(w.state, body))) return;
    dropText(w, told, body);
  }
  w.run(sql`UPDATE ${BODY.waiting} SET told = 1 WHERE body = ${body.body}`);
  w.index.current(w.theirs, w.document, body.reading);
}
/** Whether a text has words wherever another has: on each page, or, without pages, as far into its bytes. */
function comesAsFar(state: State, told: Body, beside: Body): boolean {
  if (!holdsUnits(state, told)) return true;
  return hasPages(state, told) ? pageWithWordsLeft(state, told, beside) === null : beside.read >= told.reach;
}
export const hasPages = (state: State, body: Body): boolean =>
  body.pages !== null || state.rows(sql`SELECT 1 FROM ${PAGE[body.side]} WHERE body = ${body.body} LIMIT 1`).length > 0;
/** The first page that one text has words on and another has none of, `null` for none. */
export function pageWithWordsLeft(state: State, one: Body, other: Body): number | null {
  const [row] = state.rows(
    sql`SELECT a.page FROM ${UNIT[one.side]} a WHERE a.body = ${one.body} AND a.page IS NOT NULL AND a.at_seq = 0 AND NOT EXISTS (SELECT 1 FROM ${UNIT[other.side]} b WHERE b.body = ${other.body} AND b.seq = a.seq AND b.at_seq = 0 AND b.page = a.page) ORDER BY a.seq LIMIT 1`,
  );
  return row === undefined ? null : Number(row.page);
}

// ---- what a reading again begins from ----

export const heldForReading: typeof C.heldForReading = (landing, document, pages): HeldReading | null => {
  const state = LandingHold.of(landing);
  const body = state.told(document);
  if (body === null) return null;
  const { chain, why } = accountOf(state, body);
  if (why !== null) return null;
  const counted = new Map(
    state
      .rows(
        sql`SELECT page, count(*) AS units, sum(words) AS words FROM ${UNIT[body.side]} WHERE body = ${body.body} AND page IS NOT NULL AND at_seq = 0 GROUP BY page`,
      )
      .map(({ page, units, words }) => [Number(page), { units: Number(units), words: Number(words) }]),
  );
  const asked = new Set(pages);
  const texts: { page: number; text: string }[] = [];
  const held = [...pagesIn(state, body)].map(({ record, half }) => {
    if (asked.has(record.page) && !half) {
      const text = ownNumber(state, body, record);
      if (text !== null) texts.push({ page: record.page, text });
    }
    return { ...record, ...(counted.get(record.page) ?? { units: 0, words: 0 }) };
  });
  return { pages: held, chain, texts, provenance: provenanceOf(state, body) };
};
/** The number a page has of its own where it has no other text of its own: all its text, where it is a picture still
 *  unread; or the first line, where what was read from its picture was added after it. */
function ownNumber(state: State, body: Body, record: PageRecord): string | null {
  if (record.glyphs === 0) return null;
  const text = state
    .rows(
      sql`SELECT text FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${record.page} AND at_seq = 0 AND page = ${record.page} ORDER BY n`,
    )
    .map((row) => String(row.text))
    .join("");
  if (record.producers.length > 1) return text.split("\n", 1)[0] ?? null;
  const pictured = picturePages([{ page: record.page, text, undetermined: record.marks }]);
  return pictured.length > 0 ? text : null;
}

export const openLandings: typeof C.openLandings = function* (landing) {
  const state = LandingHold.of(landing);
  // One of any other kind was no part of the copy, whose rebuilding took its row away.
  for (const row of state.rows(sql`SELECT document, reading FROM ${LANDING} WHERE reads = 'pages' ORDER BY document`))
    yield row as unknown as { readonly document: Id<string>; readonly reading: C.ReadingId };
};
