// The index of documents' text: what `intake/text` gives it in the transaction that lands a reading, and what the
// consumer asks it for again where the index holds less than that package does.
import {
  type ReadingId,
  type TextIndex,
  type UnitIndexed,
  type UnitNumber,
  type UnitsPosition,
  unitsHeld,
} from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { projectedBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { dropUnits } from "./projecting.ts";
import { type FindState, runIn } from "./state.ts";
import { DOCUMENT, UNIT, UNIT_WORDS } from "./tables.ts";
import { indexed, wordsOf } from "./tokens.ts";
import { bit, idOf, inGroups, textOrNull, written, writtenOrNull } from "./values.ts";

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

/** A unit as the index holds it beside its words. */
export const unitKept = (unit: UnitIndexed) => ({
  kind: unit.kind,
  envelope: bit(unit.says === "envelope"),
  hidden: bit(unit.hidden),
  machine: bit(unit.machineRead),
});

function writeUnits(tx: Transaction, document: Id<string>, reading: ReadingId, units: readonly UnitIndexed[]): void {
  dropNumbers(
    tx,
    document,
    units.map(({ unit }) => unit),
  );
  for (const unit of units) {
    const { words, lead } = unitWords(unit);
    const { kind, envelope, hidden, machine } = unitKept(unit);
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${UNIT} (document, unit, reading, kind, envelope, hidden, machine, lead, pass) VALUES (${document}, ${unit.unit}, ${reading}, ${kind}, ${envelope}, ${hidden}, ${machine}, ${lead}, COALESCE((SELECT pass FROM ${DOCUMENT} WHERE document = ${document}), 0)) RETURNING unit_no`,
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
    // Where pages alone were read again the units of the others stand, now of the new reading: what went is dropped by
    // name (`drop`), before this or after.
    if (reading !== null)
      runIn(
        tx,
        sql`UPDATE ${UNIT} SET reading = ${reading} WHERE document = ${document} AND reading = (SELECT reading FROM ${DOCUMENT} WHERE document = ${document})`,
      );
    dropUnits(tx, document, reading);
    // Whether all of it was given is asked once this is done, since its units may still be moving. One being taken anew
    // is taken so from the start, since units that stood are kept.
    runIn(
      tx,
      sql`UPDATE ${DOCUMENT} SET reading = ${reading}, owes = ${bit(reading !== null)} * MAX(owes, 1), brought = NULL WHERE document = ${document}`,
    );
  },
});

/** How many units of a reading the index holds of a document. */
const countHeld = (state: FindState, document: Id<string>, reading: string): number =>
  Number(
    state.row(sql`SELECT COUNT(*) AS n FROM ${UNIT} WHERE document = ${document} AND reading = ${reading}`)?.n ?? 0,
  );

/** Whether the index holds fewer units of a document's text than `intake/text` does, by how many it holds of a reading:
 *  it is being made again. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export function isShort(state: FindState, document: Id<string>, held: (reading: string) => number): boolean {
  const asked = unitsHeld(state.given.text, document, null, 1);
  return asked.ok && held(asked.value.reading) < asked.value.held;
}

type Owing = { readonly document: Id<string>; readonly isAnew: boolean; readonly brought: UnitsPosition | null };

/** Brings one batch of a document's text up to what `intake/text` holds: held against it where that is not begun, and
 *  taken in the document's order from where the batch before ended. That place is kept in the transaction of the batch,
 *  so a run cut short goes on from it; what no batch of the going through wrote is gone at its end. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function bringBatch(state: FindState, { document, isAnew, brought }: Owing): void {
  const settled = (tx: Transaction, reading: string | null): void => {
    runIn(tx, sql`UPDATE ${DOCUMENT} SET owes = 0, brought = NULL, reading = ${reading} WHERE document = ${document}`);
    dropUnits(tx, document, reading);
  };
  const read = unitsHeld(state.given.text, document, brought, UNITS_AT_ONCE);
  if (!read.ok)
    return state.write(null, (tx) => {
      // Its reading was replaced meanwhile: it is taken from the start.
      if (read.code === "reading_replaced")
        runIn(tx, sql`UPDATE ${DOCUMENT} SET brought = NULL WHERE document = ${document}`);
      // Nothing is held of one that waits, was refused or is out of use: `intake/text` tells of it when there is.
      else settled(tx, null);
    });
  const { reading, held, units, next } = read.value;
  if (brought === null && !isAnew && countHeld(state, document, reading) >= held)
    return state.write(null, (tx) => settled(tx, reading));
  state.write(null, (tx) => {
    if (brought === null) runIn(tx, sql`UPDATE ${DOCUMENT} SET pass = pass + 1 WHERE document = ${document}`);
    writeUnits(tx, document, reading, units);
    if (next !== null) {
      runIn(tx, sql`UPDATE ${DOCUMENT} SET brought = ${next} WHERE document = ${document}`);
      return;
    }
    const left = runIn(
      tx,
      sql`SELECT unit FROM ${UNIT} WHERE document = ${document} AND pass <> (SELECT pass FROM ${DOCUMENT} WHERE document = ${document})`,
    );
    for (const group of inGroups(left, UNITS_AT_ONCE))
      dropNumbers(
        tx,
        document,
        group.map(({ unit }) => Number(unit) as UnitNumber),
      );
    settled(tx, reading);
  });
}

/** Brings documents' text up to what `intake/text` holds, a batch after another while there is time, answering whether
 *  any was. */
export function bringTexts(state: FindState, isTime: () => boolean): boolean {
  let did = false;
  while (isTime()) {
    const row = state.row(
      sql`SELECT document, owes, brought FROM ${DOCUMENT} WHERE owes > 0 ORDER BY owes, document_no LIMIT 1`,
    );
    if (row === null) break;
    bringBatch(state, {
      document: idOf(row.document),
      isAnew: Number(row.owes) === 2,
      brought: textOrNull<UnitsPosition>(row.brought),
    });
    did = true;
  }
  return did;
}
export const owesText = (state: FindState): boolean =>
  state.row(sql`SELECT 1 AS owes FROM ${DOCUMENT} WHERE owes > 0 LIMIT 1`) !== null;
