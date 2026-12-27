// A reading as it lands: begun, asked after, and stored a batch at a time. What moves a text or a page from one state to
// the next is said by the two tables at the head of the contract's landing. How a landing ends is in `ending.ts`.
import { type HeldReading, type PageRecord, type PageUnread, picturePages } from "@civicsmith/found-reading";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keepPages } from "./carrying.ts";
import { clearLeftOver, dropText, textAt } from "./clearing.ts";
import { landingOf, mayLandNow, needsBoth, useRefused } from "./gate.ts";
import {
  accountOf,
  BATCH,
  holdsUnits,
  indexed,
  type Missed,
  pageAt,
  pagesIn,
  provenanceOf,
  say,
  writeBeside,
  writeMissed,
} from "./held.ts";
import { beginInPlace, landInPlace, recounted, type Stands, stands } from "./in-place.ts";
import { missingOfPage, whyUnread } from "./missing.ts";
import { landUnits, landWithout, pagesOf, sayTried, statedBy } from "./pieces.ts";
import { type Body, LandingHold, type State, Writing } from "./state.ts";
import { BODY, LANDING, PAGE, READING, UNIT } from "./tables.ts";
import { accept, packed, promised, refuse } from "./values.ts";

export { landingReady, mayLand } from "./gate.ts";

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
  promised(
    under === null || (under.reads === "pages") === (begun.reads === "pages"),
    "a landing is read anew as what it was",
  );
  promised(
    begun.reads !== "first" || told === null || told.side === "waiting" || why !== null,
    "a text is held already",
  );

  const w = new Writing(state, tx, document);
  if (begun.reads === "pages" && told !== null) {
    // One begun again keeps its id, and the words it landed stand until each page has others.
    const reading = under?.reading ?? newReading(state);
    beginInPlace(w, reading, begun);
    w.run(
      sql`INSERT INTO ${LANDING} (document, reading, body, reads, begun, piece, given) VALUES (${document}, ${reading}, ${told.body}, 'pages', ${w.at}, 0, 0) ON CONFLICT (document) DO UPDATE SET reading = excluded.reading, body = excluded.body, reads = excluded.reads, begun = excluded.begun, piece = 0, given = 0`,
    );
    return accept(reading);
  }
  // A refusal has no unit, so the index knows nothing of it: its account alone stays.
  if (why !== null && told !== null) dropText(w, told);
  const reading = newReading(state);
  const body = w.next("body");
  w.run(
    sql`INSERT INTO ${BODY.waiting} (body, document, told, reading, begun, title, pages, read, reach) VALUES (${body}, ${document}, 0, ${reading}, ${w.at}, NULL, NULL, 0, 0)`,
  );
  w.run(
    sql`INSERT INTO ${READING.waiting} (reading, document, capture, at, build, asked, counts) VALUES (${reading}, ${document}, ${begun.capture}, ${w.at}, ${begun.build}, ${begun.asked === null ? null : packed(begun.asked)}, ${packed({ written: 0, skipped: 0, owed: 0, failed: 0 })})`,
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
  const w = new Writing(state, tx, document);
  clearLeftOver(w, at.body);

  const from = at.given;
  const to = Math.min(piece.units.length, from + BATCH);
  const whole = to === piece.units.length;
  if (at.reads === "pages") landInPlace(w, at, given, from, to);
  else landBatch(w, at.body, given, from, to);
  w.run(
    sql`UPDATE ${LANDING} SET piece = ${whole ? piece.n + 1 : piece.n}, given = ${whole ? 0 : to} WHERE document = ${document}`,
  );
  return accept({ whole });
};
/** Lands a batch of a text that isn't the one held, which is told once it may be. */
function landBatch(w: Writing, body: Body, given: C.PieceGiven, from: number, to: number): void {
  const { piece } = given;
  const whole = to === piece.units.length;
  if (from === 0) {
    beginPiece(w, body, given);
    sayTried(w, body, piece);
  }
  // The piece counts itself with its last batch, and until then the pages of each batch are counted here.
  const pages = whole ? [] : [...pagesOf(piece, from, to).keys()];
  const stood = pages.map((page) => stands(w.state, body, page));
  const units = landUnits(w, body, piece, from, to, given.digestChecked);
  if (units.length > 0) {
    const listed = units.map((unit) => indexed(unit, piece.chain));
    w.index.take(w.theirs, w.document, body.reading, listed);
  }
  if (whole) endPiece(w, body, given);
  else if (pages.length > 0) {
    const now = pages.map((page, i) => [stood[i] as Stands, stands(w.state, body, page)] as const);
    const counts = recounted(accountOf(w.state, body).counts, now);
    w.run(sql`UPDATE ${READING.waiting} SET counts = ${packed(counts)} WHERE reading = ${body.reading}`);
  }
  w.run(sql`UPDATE ${READING.waiting} SET at = ${w.at} WHERE reading = ${body.reading}`);
  if (whole || w.state.told(w.document) === null) tellIt(w, body);
}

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

/** What is said with the last of a piece's units: the pages it gives no word of, those kept, what could not be read,
 *  what stands beside the text, and the counts. */
function endPiece(w: Writing, body: Body, given: C.PieceGiven): void {
  const { piece } = given;
  landWithout(w, body, given);
  const held = w.state.told(w.document);
  if (piece.kept.length > 0) {
    promised(held !== null && held.body !== body.body, "pages were kept of a text that isn't there");
    keepPages(w, held, body, piece.kept);
  }

  const stated: Missed[] = [...statedBy(piece)];
  const { structure } = piece;
  if (structure !== null && !("lists" in structure)) say(w, body, "structureRefused", structure);
  else if (structure !== null) {
    const { unread, ...lists } = structure.lists;
    stated.push(...unread.map((said): Missed => ({ of: "part", said })));
    writeBeside(w, body, lists);
    if (structure.end !== null) say(w, body, "structureEnd", { ...structure.end, tellsHidden: true, tellsFiles: true });
  }
  writeMissed(w, body, stated);

  w.run(sql`UPDATE ${BODY.waiting} SET read = ${piece.progress.read} WHERE body = ${body.body}`);
  w.run(sql`UPDATE ${READING.waiting} SET counts = ${packed(piece.counters)} WHERE reading = ${body.reading}`);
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
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function comesAsFar(state: State, told: Body, beside: Body): boolean {
  if (!holdsUnits(state, told)) return true;
  return hasPages(state, told) ? pageWithWordsLeft(state, told, beside) === null : beside.read >= told.reach;
}
export const hasPages = (state: State, body: Body): boolean =>
  body.pages !== null || state.rows(sql`SELECT 1 FROM ${PAGE[body.side]} WHERE body = ${body.body} LIMIT 1`).length > 0;
/** The first page that one text has words on and another has none of, or is unread in with fewer, as with its own number
 *  alone; `null` for none. */
export function pageWithWordsLeft(state: State, one: Body, other: Body): number | null {
  const [row] = state.rows(
    sql`SELECT a.page FROM ${UNIT[one.side]} a WHERE a.body = ${one.body} AND a.page IS NOT NULL AND a.at_seq = 0 AND NOT EXISTS (SELECT 1 FROM ${UNIT[other.side]} b WHERE b.body = ${other.body} AND b.seq = a.seq AND b.at_seq = 0 AND b.page = a.page) ORDER BY a.seq LIMIT 1`,
  );
  const without = row === undefined ? Number.POSITIVE_INFINITY : Number(row.page);
  for (const { record } of pagesIn(state, other)) {
    if (record.page >= without) break;
    if (whyUnread(record) !== null && record.glyphs < (pageAt(state, one, record.page)?.record.glyphs ?? 0))
      return record.page;
  }
  return row === undefined ? null : without;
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

// ---- how each page stands ----

/** Why a page of a picture is unread: each is said of no other page. */
const OF_PICTURE: readonly (PageUnread | "no-pdf-worker")[] = [
  "no-ocr-worker",
  "not-reached",
  "worker-failed",
  "refused",
  "engine-differs",
  "not-legible",
  "nothing-read",
  "below-floor",
];
const readFromPicture = ({ producers }: PageRecord): boolean =>
  producers.some(({ program }) => program === "ocr-worker" || program === "transcriber");
/** Whether a page is a picture an engine can be asked for, read or not. */
function isPicture(state: State, body: Body, record: PageRecord): boolean {
  const why = whyUnread(record);
  if (readFromPicture(record) || (why !== null && OF_PICTURE.includes(why))) return true;
  if (record.marks.length === 0) return false;
  return record.glyphs > 0
    ? ownNumber(state, body, record) !== null
    : picturePages([{ page: record.page, text: "", undetermined: record.marks }]).length > 0;
}

export const pagesStand: typeof C.pagesStand = function* (landing, document) {
  const state = LandingHold.of(landing);
  const body = state.told(document);
  if (body?.side !== "held") return;
  let come = 0;
  for (const { record, half } of pagesIn(state, body)) {
    const { page, producers } = record;
    // A page that was never come to is of the rest, which only a reading of the whole document reads.
    // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
    for (; come < page; come += 1) yield notComeTo(come);
    come += 1;
    const pictured = isPicture(state, body, record);
    const lacks = [...missingOfPage(record, half)];
    const unread = lacks.flatMap(({ item }) => (item.of === "page" ? [item] : []))[0];
    const byPicture = half
      ? readFromPicture(record)
      : pictured && !(unread !== undefined && OWN_TEXT.includes(unread.why));
    yield {
      page,
      words: half ? "half" : record.glyphs === 0 ? "none" : lacks.some(({ text }) => text) ? "some" : "all",
      lacks: unread?.owed ? (byPicture ? "picture" : "whole") : null,
      isPicture: pictured,
      producers,
      why: unread?.why ?? null,
    };
  }
  if (accountOf(state, body).why === null)
    for (; body.pages !== null && come < body.pages; come += 1) yield notComeTo(come);
};
/** What a page is unread by where a reader of the file's own text was needed for it. */
const OWN_TEXT: readonly string[] = ["pdf-worker-failed", "no-pdf-worker"];
const notComeTo = (page: number): C.PageStands => ({
  page,
  words: "none",
  lacks: "whole",
  isPicture: false,
  producers: [],
  why: "reader-ended",
});

// ---- what a search answers from ----

export const tellIndex: typeof C.tellIndex = (landing, tx, ctx, document) => {
  const state = LandingHold.of(landing);
  const w = new Writing(state, tx, document);
  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  const told = useRefused(state, ctx, document) === null ? state.told(document) : null;
  w.index.current(tx, document, told !== null && holdsUnits(state, told) ? told.reading : null);
};
