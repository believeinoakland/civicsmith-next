// The index of documents' text: what `intake/acquisition` gives it in the transaction that lands a reading, and what
// the consumer asks it for again where the index holds less than acquisition does.
import {
  type ReadingId,
  type TextIndex,
  type UnitIndexed,
  type UnitNumber,
  type UnitsPosition,
  unitsHeld,
} from "@civicsmith/intake-acquisition";
import type { Id } from "@civicsmith/kernel-grammar";
import { projectedBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { dropUnits } from "./projecting.ts";
import { type FindState, runIn } from "./state.ts";
import { DOCUMENT, UNIT, UNIT_WORDS } from "./tables.ts";
import { indexed, wordsOf } from "./tokens.ts";
import { bit, idOf, written, writtenOrNull } from "./values.ts";

/** How many units of a document are asked for at once. */
const UNITS_AT_ONCE = 256;

/** Whether what stands before a unit's text is the document's own there: the number a list gives a paragraph is; the
 *  last words before a seam, and the first row of a sheet over a later block of it, are another unit's. */
const isItsOwnLead = ({ kind, place }: Pick<UnitIndexed, "kind" | "place">): boolean =>
  kind !== "sheet-rows" && (!("run" in place) || place.run === undefined || place.run === 0);

/** A unit's text with the numbers its lists show its paragraphs by, each where its paragraph begins. */
export function numbered({ text, numbers = [] }: Pick<UnitIndexed, "text" | "numbers">): string {
  let made = "";
  let from = 0;
  for (const { at, number } of numbers) {
    made += `${text.slice(from, at)} ${number} `;
    from = at;
  }
  return made + text.slice(from);
}

/** A unit's words as the index keeps them, and how many of them stand before its text and are not its own. */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
export function unitWords(unit: UnitIndexed): { readonly words: string; readonly lead: number } {
  const lead = indexed(unit.lead);
  const words = [lead, indexed(numbered(unit))].filter((one) => one !== "").join(" ");
  return { words, lead: isItsOwnLead(unit) ? 0 : wordsOf(unit.lead).length };
}

function writeUnits(tx: Transaction, document: Id<string>, reading: ReadingId, units: readonly UnitIndexed[]): void {
  dropNumbers(
    tx,
    document,
    units.map(({ unit }) => unit),
  );
  for (const unit of units) {
    const { words, lead } = unitWords(unit);
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${UNIT} (document, unit, reading, kind, envelope, hidden, machine, lead) VALUES (${document}, ${unit.unit}, ${reading}, ${unit.kind}, ${bit(unit.says === "envelope")}, ${bit(unit.hidden)}, ${bit(unit.machineRead)}, ${lead}) RETURNING unit_no`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${UNIT_WORDS} (rowid, words, document, unit) VALUES (${Number(row?.unit_no)}, ${words}, ${document}, ${unit.unit})`,
    );
  }
}

function dropNumbers(tx: Transaction, document: Id<string>, units: readonly UnitNumber[]): void {
  const named = written(units);
  runIn(
    tx,
    sql`DELETE FROM ${UNIT_WORDS} WHERE rowid IN (SELECT unit_no FROM ${UNIT} WHERE document = ${document} AND unit IN (SELECT value FROM json_each(${named})))`,
  );
  runIn(tx, sql`DELETE FROM ${UNIT} WHERE document = ${document} AND unit IN (SELECT value FROM json_each(${named}))`);
}

/** Notes who may see a document, as the record holds it now, before any of its text is kept: where that can't be read,
 *  nobody finds it. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
function judge(state: FindState, tx: Transaction, document: Id<string>): void {
  const read = projectedBundle(state.given.projector, { scope: "corpus" }, document);
  const [judged, limited] = read.ok ? [1, writtenOrNull(read.value.restrictedTo)] : [0, "[]"];
  runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT} (document, judged, limited) VALUES (${document}, ${judged}, ${limited}) ON CONFLICT (document) DO UPDATE SET judged = excluded.judged, limited = excluded.limited`,
  );
}

// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const textIndex = (state: FindState): TextIndex => ({
  take: (open, document, reading, units) => {
    const tx = state.join(open);
    judge(state, tx, document);
    writeUnits(tx, document, reading, units);
  },
  drop: (open, document, units) => dropNumbers(state.join(open), document, units),
  current: (open, document, reading) => {
    const tx = state.join(open);
    judge(state, tx, document);
    dropUnits(tx, document, reading);
    // Whether all of it was given is asked once this is done, since acquisition may still be moving its units.
    runIn(
      tx,
      sql`UPDATE ${DOCUMENT} SET reading = ${reading}, owes = ${bit(reading !== null)} WHERE document = ${document}`,
    );
  },
});

/** How many units of its current reading the index holds of a document. */
const countHeld = (state: FindState, document: Id<string>, reading: string): number =>
  Number(
    state.row(sql`SELECT COUNT(*) AS n FROM ${UNIT} WHERE document = ${document} AND reading = ${reading}`)?.n ?? 0,
  );

/** Whether the index holds fewer units of a document's text than acquisition does: it is being made again. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export function isShort(state: FindState, document: Id<string>): boolean {
  const asked = unitsHeld(state.given.acquiring, document, null, 1);
  if (!asked.ok) return false;
  return countHeld(state, document, asked.value.reading) < asked.value.held;
}

/** Holds one document's text against what acquisition holds, and takes what is lacking, or all of it anew. */
function bringText(state: FindState, document: Id<string>, isAnew: boolean): void {
  const settled = (reading: string | null): void =>
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${DOCUMENT} SET owes = 0, reading = ${reading} WHERE document = ${document}`);
      dropUnits(tx, document, reading);
    });
  for (;;) {
    const first = unitsHeld(state.given.acquiring, document, null, UNITS_AT_ONCE);
    // Nothing is held of one that waits, was refused or is out of use: acquisition tells of it when there is.
    if (!first.ok) return settled(null);
    const { reading, held } = first.value;
    if (!isAnew && countHeld(state, document, reading) >= held) return settled(reading);
    const numbers = new Set<number>();
    let batch = first.value;
    let after: UnitsPosition | null = null;
    for (;;) {
      const { units } = batch;
      for (const { unit } of units) numbers.add(unit);
      state.write(null, (tx) => writeUnits(tx, document, reading, units));
      after = batch.next;
      if (after === null) break;
      const more = unitsHeld(state.given.acquiring, document, after, UNITS_AT_ONCE);
      if (!more.ok) break;
      batch = more.value;
    }
    // Its reading was replaced meanwhile: it is taken from the start.
    if (after !== null) continue;
    state.write(null, (tx) => {
      const kept = written([...numbers]);
      const extra = runIn(
        tx,
        sql`SELECT unit FROM ${UNIT} WHERE document = ${document} AND unit NOT IN (SELECT value FROM json_each(${kept}))`,
      );
      dropNumbers(
        tx,
        document,
        extra.map(({ unit }) => Number(unit) as UnitNumber),
      );
    });
    return settled(reading);
  }
}

/** Brings documents' text up to what acquisition holds, one document after another while there is time, answering
 *  whether any was. */
export function bringTexts(state: FindState, isTime: () => boolean): boolean {
  let did = false;
  while (isTime()) {
    const row = state.row(
      sql`SELECT document, owes FROM ${DOCUMENT} WHERE owes > 0 ORDER BY owes, document_no LIMIT 1`,
    );
    if (row === null) break;
    bringText(state, idOf(row.document), Number(row.owes) === 2);
    did = true;
  }
  return did;
}
export const owesText = (state: FindState): boolean =>
  state.row(sql`SELECT 1 AS owes FROM ${DOCUMENT} WHERE owes > 0 LIMIT 1`) !== null;
