// The units of one piece of a reading, as a batch of them lands, whichever text they land in.
import type { Extent } from "@civicsmith/found-passages";
import type { PageProducer, PageRecord, ReadingPiece } from "@civicsmith/found-reading";
import { MACHINE_BEGINS, MACHINE_ENDS } from "@civicsmith/intake-withholding";
import { originalsOf } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { PieceGiven } from "../contract.ts";
import { dropUnits } from "./clearing.ts";
import { keptLines, type Missed, type PageStated, say, says, type UnitKept, writePage, writeUnits } from "./held.ts";
import type { Body, Writing } from "./state.ts";
import { NUMBERED, UNIT } from "./tables.ts";
import { packed, promised } from "./values.ts";

/** The page a unit is of, `null` in a document without pages. */
const pageOfUnit = (place: Extent): number | null => (place.kind === "pdf-page" ? place.page : null);

/** Where among a piece's units each page's own stand, by the first and the last. */
type Spans = ReadonlyMap<number, { readonly first: number; readonly last: number }>;
/** The pages a batch of a piece has words of. */
export function pagesOf(piece: ReadingPiece, from: number, to: number): Spans {
  const spans = new Map<number, { readonly first: number; last: number }>();
  piece.units.forEach(({ place }, i) => {
    const page = pageOfUnit(place);
    if (page === null) return;
    const span = spans.get(page);
    if (span === undefined) spans.set(page, { first: i, last: i });
    else span.last = i;
  });
  return new Map([...spans].filter(([, { first, last }]) => first < to && last >= from));
}

/** Which units of a batch a machine had read in the file that a copy stands in the place of: those between the copy's own
 *  notes, each a paragraph by itself. In any other file those sentences are its own. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function machinesIn(w: Writing, body: Body, batch: ReadingPiece["units"]): readonly boolean[] {
  if (batch.length === 0 || originalsOf(w.state.given.record, w.document).gone.length === 0) return [];
  const [last] = w.run(
    sql`SELECT text FROM ${UNIT[body.side]} WHERE body = ${body.body} AND trim(text) IN (${MACHINE_BEGINS}, ${MACHINE_ENDS}) ORDER BY seq DESC, n DESC LIMIT 1`,
  );
  let isWithin = last !== undefined && String(last.text).trim() === MACHINE_BEGINS;
  return batch.map(({ text }) => {
    const said = text.trim();
    if (said !== MACHINE_BEGINS && said !== MACHINE_ENDS) return isWithin;
    isWithin = said === MACHINE_BEGINS;
    return false;
  });
}

/** Lands the units from one to another of a piece, and says of each page they are of how it then stands. */
export function landUnits(
  w: Writing,
  body: Body,
  piece: ReadingPiece,
  from: number,
  to: number,
  digestChecked: boolean,
): readonly UnitKept[] {
  const here = pagesOf(piece, from, to);
  // canon:bjba2f — The index holds the text of the capture's current chain only
  for (const [page, { first }] of here) if (first >= from) dropUnits(w, body, page);

  const batch = piece.units.slice(from, to);
  const number = batch.length === 0 ? 0 : numbersFor(w, batch.length);
  const isMachines = machinesIn(w, body, batch);
  const units = batch.map((unit, i): UnitKept => {
    const { seq, kind, place, text, lead, hidden, level, cell, anchor, lineRows, words } = unit;
    const more = { hidden, level, cell, anchor, lineRows, words, numbers: unit.numbers ?? null, tried: null };
    return {
      n: number + i,
      seq,
      atSeq: 0,
      page: pageOfUnit(place),
      kind,
      place,
      text,
      lead,
      machine: isMachines[i] === true,
      ...more,
    };
  });
  writeUnits(w, body, units);

  for (const [page, { first, last }] of here) {
    const record = recordOf(piece, page);
    if (last < to) {
      const { kept, lines } = statedOf(piece, record, digestChecked);
      writePage(w, body, kept, lines);
    } else {
      const landed = piece.units
        .slice(first, to)
        .map(({ text }) => text)
        .join("");
      const checked = heldToDigest(record, digestChecked);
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
const heldToDigest = (record: PageRecord, digestChecked: boolean): boolean | null =>
  record.producers.some(({ program }) => program === "ocr-worker") ? digestChecked : null;
const statedOf = (piece: ReadingPiece, record: PageRecord, digestChecked: boolean): PageStated => ({
  kept: { record, half: false, digestChecked: heldToDigest(record, digestChecked) },
  lines: keptLines(
    record,
    piece.units.filter(({ place }) => pageOfUnit(place) === record.page),
    piece.lines.filter(({ source }) => source.page === record.page),
  ),
});
/** The accounts of the pages a piece speaks of without a word of them. */
export function pagesWithout({ piece, digestChecked }: PieceGiven): readonly PageStated[] {
  const withWords = pagesOf(piece, 0, piece.units.length);
  return piece.pages.filter(({ page }) => !withWords.has(page)).map((one) => statedOf(piece, one, digestChecked));
}
/** Writes that a text has no word of the pages a piece gives none of. */
export function landWithout(w: Writing, body: Body, given: PieceGiven): void {
  for (const { kept, lines } of pagesWithout(given)) {
    dropUnits(w, body, kept.record.page);
    writePage(w, body, kept, lines);
  }
}
/** Keeps who a reading asked for the pages a piece speaks of, those asked for in vain among them. A page kept says who
 *  an earlier one asked. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export function sayTried(w: Writing, body: Body, { pages, kept, stood }: ReadingPiece): void {
  if (pages.length + kept.length + stood.length === 0) return;
  const said = says(w.state, body, "tried");
  const tried = new Map<string, PageProducer>((said ?? []).map((one) => [packed(one), one]));
  for (const { triedBy } of [...pages, ...stood]) for (const one of triedBy ?? []) tried.set(packed(one), one);
  if (said === null || tried.size > said.length) say(w, body, "tried", [...tried.values()]);
}
/** What a piece's readers stated of the document's text. */
export const statedBy = (piece: ReadingPiece): readonly Missed[] => [
  ...piece.unread.map((said): Missed => ({ of: "part", said })),
  ...[...(piece.first?.notes ?? []), ...piece.notes].map((said): Missed => ({ of: "note", said })),
];
/** The account of a page of which only some words have landed: who read it, and what stands there now. That a PDF
 *  worker would have been asked for it is no reason of its own while the words that were read aren't there. */
const halfOf = ({ noPdfWorker: _, ...record }: PageRecord, landed: string): PageRecord => ({
  ...record,
  chars: landed.length,
  glyphs: landed.replace(/\s/gu, "").length,
  textSha256: null,
  unread: "reader-ended",
  refusal: null,
});
/** The first of so many numbers never given to a unit of the document. */
export function numbersFor(w: Writing, count: number): number {
  const [row] = w.run(
    sql`INSERT INTO ${NUMBERED} (document, last) VALUES (${w.document}, ${count}) ON CONFLICT (document) DO UPDATE SET last = last + ${count} RETURNING last`,
  );
  return Number(row?.last) - count + 1;
}
