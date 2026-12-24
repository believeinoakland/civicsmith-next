// The units of a body: landed and dropped with the text index told in the same commit, and read in the document's order.
// canon:88715r — The index is maintained in the same write that changes what it indexes
import { type ListNumber, unitKinds } from "@civicsmith/found-formats";
import type { DocTableExtent, Extent } from "@civicsmith/found-passages";
import type { PageProducer } from "@civicsmith/found-reading";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Block, blockOf, regionOf } from "./regions.ts";
import type { HeldText } from "./standing.ts";
import {
  asFlag,
  asJson,
  dropLong,
  flagIn,
  jsonIn,
  longOf,
  numberIn,
  orNull,
  putLong,
  runIn,
  type State,
  textIn,
} from "./state.ts";
import { DOCUMENT, LONG, UNIT } from "./tables.ts";
import { BATCH_UNITS, UNIT_CHARACTERS } from "./values.ts";

/** Where a unit stands among its body's: its element's place in the document (a page's index, for a document with
 *  pages); after the element's own runs, the pictures that hang on it; and among those of one kind, in the order they
 *  came. Two units of a body have never the same. */
export type UnitOrder = readonly [seq: number, beside: 0 | 1, at: number];
/** The body units are read of: what `textInUse` answers is one. */
export type BodyOf = Pick<HeldText, "document" | "body">;

/** A unit as it is held. `beside` says that it is the words of a picture beside the text. */
export type UnitRow = {
  readonly unit: C.UnitNumber;
  readonly order: UnitOrder;
  readonly kind: C.ReadKind;
  readonly says: "document" | "envelope";
  readonly place: Extent;
  readonly text: string;
  readonly lead: string;
  readonly numbers?: readonly ListNumber[];
  readonly words: number;
  readonly hidden: boolean;
  readonly level: number | null;
  readonly cell: DocTableExtent | null;
  readonly anchor: Extent | null;
  readonly lineRows: readonly number[] | null;
  readonly producers: readonly AsData<PageProducer>[];
  readonly machineRead: boolean;
};
export type NewUnit = Omit<UnitRow, "unit" | "says">;

/** Whose words a kind of unit is. A picture's are the document's. */
export const saysOf = (kind: C.ReadKind): "document" | "envelope" =>
  kind === "picture-words" ? "document" : unitKinds[kind].says;
/** The page a place is on, `null` for one on none. */
export const pageOf = (place: Extent): number | null =>
  place.kind === "pdf-page" || (place.kind === "image" && place.page !== undefined) ? (place.page ?? null) : null;

/** The row numbers of a sheet's lines as runs of consecutive ones, `[first, how many]`: a number a line may be long. */
function runsOf(rows: readonly number[]): readonly (readonly [number, number])[] {
  const runs: [number, number][] = [];
  for (const row of rows) {
    const last = runs.at(-1);
    if (last !== undefined && row === last[0] + last[1]) last[1] += 1;
    else runs.push([row, 1]);
  }
  return runs;
}
const rowsOf = (runs: readonly (readonly [number, number])[]): readonly number[] =>
  runs.flatMap(([first, many]) => Array.from({ length: many }, (_, i) => first + i));

function unitIn(state: State, row: Row): UnitRow {
  const numbers = jsonIn<readonly ListNumber[]>(row.numbers);
  const document = String(row.document);
  return {
    unit: Number(row.unit) as C.UnitNumber,
    order: [Number(row.seq), flagIn(row.beside) ? 1 : 0, Number(row.at)],
    kind: String(row.kind) as C.ReadKind,
    says: String(row.says) as UnitRow["says"],
    place: JSON.parse(String(row.place)) as Extent,
    text: textIn(row.text) ?? longOf(state, LONG, document, `unit:${row.unit}`, "text") ?? "",
    lead: String(row.lead),
    ...(numbers === null ? {} : { numbers }),
    words: Number(row.words),
    hidden: flagIn(row.hidden),
    level: numberIn(row.level),
    cell: jsonIn<DocTableExtent>(row.cell),
    anchor: jsonIn<Extent>(row.anchor),
    lineRows: orNull(row.line_rows, (runs) => rowsOf(JSON.parse(String(runs)))),
    producers: jsonIn<UnitRow["producers"]>(row.producers) ?? [],
    machineRead: flagIn(row.machine_read),
  };
}
/** A unit as a member or the assistant reads it. */
export const unitShown = (one: UnitRow): C.UnitShown => {
  const { order: _, words: __, ...shown } = one;
  return shown as C.UnitShown;
};
/** A unit as the text index is given it. */
export const unitIndexed = (one: UnitRow): C.UnitIndexed => ({
  unit: one.unit,
  kind: one.kind,
  says: one.says,
  place: one.place,
  text: one.text,
  lead: one.lead,
  ...(one.numbers === undefined ? {} : { numbers: one.numbers }),
  hidden: one.hidden,
  machineRead: one.machineRead,
});

// ---- landing ----

/** The text index; no consumer runs without one. */
export function indexOf(state: State): C.TextIndex {
  if (state.index === null) throw new TypeError("acquisition: text was to land with no text index registered");
  return state.index;
}
/** Lands units in a body, under the reading they are of, and gives them to the index in the same commit. The caller
 *  keeps a transaction to `BATCH_UNITS` units and `BATCH_BYTES`. Answers their numbers, in the order given. */
export function landUnits(
  state: State,
  tx: Transaction,
  into: { readonly document: Id<string>; readonly body: number; readonly reading: C.ReadingId },
  units: readonly NewUnit[],
): readonly C.UnitNumber[] {
  if (units.length === 0) return [];
  const { document, body } = into;
  const [row] = runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET unit_next = unit_next + ${units.length} WHERE document = ${document} RETURNING unit_next - ${units.length} AS first`,
  );
  if (row === undefined) throw new TypeError("acquisition: units were to land of a document not taken up");
  const landed = units.map(
    (one, i): UnitRow => ({
      ...one,
      unit: (Number(row.first) + i) as C.UnitNumber,
      says: saysOf(one.kind),
    }),
  );
  for (const one of landed) {
    const isLong = one.text.length > UNIT_CHARACTERS;
    const [seq, beside, at] = one.order;
    const numbers = one.numbers === undefined ? null : asJson(one.numbers);
    const cell = one.cell === null ? null : asJson(one.cell);
    const anchor = one.anchor === null ? null : asJson(one.anchor);
    const lineRows = one.lineRows === null ? null : asJson(runsOf(one.lineRows));
    const rows = one.place.kind === "sheet-range" ? blockOf(one.place.range) : null;
    const cellRegion = one.cell === null ? null : regionOf(one.cell);
    runIn(
      tx,
      sql`INSERT INTO ${UNIT} (document, unit, body, seq, beside, at, kind, says, place, region, cell_region, page, first_row, last_row, text, lead, numbers, words, hidden, level, cell, anchor, line_rows, producers, machine_read) VALUES (${document}, ${one.unit}, ${body}, ${seq}, ${beside}, ${at}, ${one.kind}, ${one.says}, ${asJson(one.place)}, ${regionOf(one.place)}, ${cellRegion}, ${pageOf(one.place)}, ${rows?.top ?? null}, ${rows?.bottom ?? null}, ${isLong ? null : one.text}, ${one.lead}, ${numbers}, ${one.words}, ${asFlag(one.hidden)}, ${one.level}, ${cell}, ${anchor}, ${lineRows}, ${asJson(one.producers)}, ${asFlag(one.machineRead)})`,
    );
    if (isLong) putLong(state, tx, LONG, { document, body, owner: `unit:${one.unit}` }, "text", one.text);
  }
  for (let from = 0; from < landed.length; from += BATCH_UNITS)
    indexOf(state).take(tx, document, into.reading, landed.slice(from, from + BATCH_UNITS).map(unitIndexed));
  return landed.map((one) => one.unit);
}
/** Removes units by their numbers, from the body and from the index, in one commit. */
export function dropUnits(state: State, tx: Transaction, document: Id<string>, units: readonly C.UnitNumber[]): void {
  if (units.length === 0) return;
  for (const unit of units) {
    runIn(tx, sql`DELETE FROM ${UNIT} WHERE document = ${document} AND unit = ${unit}`);
    dropLong(tx, LONG, document, `unit:${unit}`);
  }
  for (let from = 0; from < units.length; from += BATCH_UNITS)
    indexOf(state).drop(tx, document, units.slice(from, from + BATCH_UNITS));
}
/** Tells the index which reading a search answers from this commit on, `null` for none. */
export const searched = (state: State, tx: Transaction, document: Id<string>, reading: C.ReadingId | null): void =>
  indexOf(state).current(tx, document, reading);

// ---- reading ----

/** Units a statement answers, in the document's order. */
const unitsFrom = (state: State, statement: Statement): readonly UnitRow[] =>
  state.rows(statement).map((row) => unitIn(state, row));
/** A document's units after a place in its order (`null` for the start), those of pictures among them. */
export const unitsAfter = (
  state: State,
  { document, body }: BodyOf,
  after: UnitOrder | null,
  most: number,
): readonly UnitRow[] => {
  const [seq, beside, at] = after ?? [-1, 0, 0];
  return unitsFrom(
    state,
    sql`SELECT * FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND (seq, beside, at) > (${seq}, ${beside}, ${at}) ORDER BY seq, beside, at LIMIT ${most}`,
  );
};
/** Few, since one may hold hundreds of kilobytes. */
const WALKED_AT_ONCE = 8;
/** What a statement answers after each place in the order, a few units read at a time. It is walked at once, with nothing
 *  awaited meanwhile. */
function* walked(some: (after: UnitOrder) => readonly UnitRow[], from: UnitOrder): Generator<UnitRow> {
  for (let after = from; ; ) {
    const units = some(after);
    yield* units;
    const last = units.at(-1);
    if (last === undefined || units.length < WALKED_AT_ONCE) return;
    after = last.order;
  }
}
const START: UnitOrder = [-1, 0, 0];
/** Every unit in the document's order, those of pictures among them. */
export const unitsWalked = (state: State, of: BodyOf, after: UnitOrder | null = null): Generator<UnitRow> =>
  walked((from) => unitsAfter(state, of, from, WALKED_AT_ONCE), after ?? START);
/** The units of the document's own text whose place, or whose table cell, lies in a region, of a sheet those that hold any
 *  of the rows given: none of a picture's words. */
export const unitsInRegion = (
  state: State,
  { document, body }: BodyOf,
  region: string,
  rows: Pick<Block, "top" | "bottom"> | null = null,
): Generator<UnitRow> =>
  walked(
    ([seq, , at]) =>
      unitsFrom(
        state,
        rows === null
          ? sql`SELECT * FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0 AND (region = ${region} OR cell_region = ${region}) AND (seq, at) > (${seq}, ${at}) ORDER BY seq, at LIMIT ${WALKED_AT_ONCE}`
          : sql`SELECT * FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0 AND region = ${region} AND first_row <= ${rows.bottom} AND last_row >= ${rows.top} AND (seq, at) > (${seq}, ${at}) ORDER BY seq, at LIMIT ${WALKED_AT_ONCE}`,
      ),
    START,
  );
/** A unit by its number; `null` for one of no body that stands, as after its document was read again. */
export function unitHeld(state: State, { document, body }: BodyOf, unit: number): UnitRow | null {
  const [one] = unitsFrom(
    state,
    sql`SELECT * FROM ${UNIT} WHERE document = ${document} AND unit = ${unit} AND body = ${body}`,
  );
  return one ?? null;
}
export const unitsHeldIn = (state: State, { document, body }: BodyOf): number =>
  Number(
    state.row(sql`SELECT count(*) AS units FROM ${UNIT} WHERE document = ${document} AND body = ${body}`)?.units ?? 0,
  );
/** Whether a machine read any of what the body holds from a picture, words beside the text among it. */
export const hasMachineRead = (state: State, { document, body }: BodyOf): boolean =>
  state.row(sql`SELECT 1 FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND machine_read = 1 LIMIT 1`) !==
  null;
/** Where the element that holds a place stands in the document, for what hangs on it; the end, where none does. */
export function seqOf(state: State, of: BodyOf, place: Extent | null): number {
  if (place === null) return Number.MAX_SAFE_INTEGER;
  const page = pageOf(place);
  if (page !== null) return page;
  const region = regionOf(place);
  const found = state.row(
    sql`SELECT max(seq) AS seq FROM ${UNIT} WHERE document = ${of.document} AND body = ${of.body} AND beside = 0 AND (region = ${region} OR cell_region = ${region})`,
  );
  return numberIn(found?.seq) ?? Number.MAX_SAFE_INTEGER;
}
