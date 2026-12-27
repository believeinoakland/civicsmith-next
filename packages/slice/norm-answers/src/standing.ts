// What members laid before the questions of a norm and left out of them, as it is kept, and which of it stands. Whether a
// document of it counts is asked of `counts.ts` by whoever reads it.
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Slot, slotsHeld } from "./laid.ts";
import { type Pair, spellingsOf } from "./spelling.ts";
import type { State } from "./state.ts";
import { LAID, LEFT_OUT, REMOVED, SUM } from "./tables.ts";
import { orNullText } from "./values.ts";

export type LaidRow = {
  readonly laid: string;
  readonly question: string;
  readonly act: string;
  readonly lays: C.LaidAsked["lays"];
  readonly gaveWay: string | null;
  readonly slots: readonly Slot[];
};
export type LeftOutRow = {
  readonly question: string;
  readonly act: string;
  readonly laid: string | null;
  readonly document: string | null;
  readonly why: C.LeftOutWhy;
  readonly checked: boolean;
};
/** A removal noted: `for_good`, or while the document is out of use or counts here no more; and whether it `holds`. */
export type RemovedRow = {
  readonly n: number;
  readonly key: string;
  readonly document: string;
  readonly at: string;
  readonly place: number;
  readonly holds: boolean;
};
/** What was said of a sum in a document, before a question; `sum` is empty once the document is gone. */
export type SumRow = {
  readonly question: string;
  readonly act: string;
  readonly document: string;
  readonly sum: string;
};
export type Rows = {
  readonly laid: readonly LaidRow[];
  readonly leftOut: readonly LeftOutRow[];
  readonly removed: readonly RemovedRow[];
  readonly sums: readonly SumRow[];
};

const laidIn =
  (state: State) =>
  (row: Row): LaidRow => ({
    laid: String(row.laid),
    question: String(row.question),
    act: String(row.act),
    lays: String(row.lays) as LaidRow["lays"],
    gaveWay: orNullText(row.gave_way),
    slots: slotsHeld(state, String(row.laid)),
  });
const leftOutIn = (row: Row): LeftOutRow => ({
  question: String(row.question),
  act: String(row.act),
  laid: orNullText(row.laid),
  document: orNullText(row.document),
  why: String(row.why) as C.LeftOutWhy,
  checked: row.checked === 1,
});
const removedIn = (row: Row): RemovedRow => ({
  n: Number(row.n),
  key: String(row.question),
  document: String(row.document),
  at: String(row.at),
  place: Number(row.place ?? 0),
  holds: row.holds === 1,
});
const sumIn = (row: Row): SumRow => ({
  question: String(row.question),
  act: String(row.act),
  document: String(row.document),
  sum: String(row.sum),
});
/** All that is held for an act and a norm, under each spelling of it, in the order it was written. */
export function rowsOf(state: State, pair: Pair): Rows {
  const each = spellingsOf(state, pair);
  const of = <T>(table: typeof LAID, read: (row: Row) => T): readonly T[] =>
    each
      .flatMap((one) => state.rows(sql`SELECT * FROM ${table} WHERE pair = ${one}`))
      .sort((one, other) => Number(one.n) - Number(other.n))
      .map(read);
  return {
    laid: of(LAID, laidIn(state)),
    leftOut: of(LEFT_OUT, leftOutIn),
    removed: of(REMOVED, removedIn),
    sums: of(SUM, sumIn),
  };
}

/** What was laid before a question, was neither left out nor gave way, whether or not its documents still count. */
export const laidStill = ({ laid, leftOut }: Rows, question: string): readonly LaidRow[] => {
  const out = new Set(leftOut.map((one) => one.laid));
  return laid.filter((one) => one.question === question && one.gaveWay === null && !out.has(one.laid));
};
/** The documents that were left out of a question though nobody laid them, and are not laid there now. */
export const leftOutUnlaid = (rows: Rows, question: string): ReadonlySet<string> =>
  new Set(rows.leftOut.flatMap((one) => (one.question === question && one.document !== null ? [one.document] : [])));
/** The documents of what was laid, but for those of the act that only give the terms a record is searched by. */
export const documentsLaid = (laid: readonly LaidRow[]): readonly string[] => [
  ...new Set(laid.flatMap(({ slots }) => slots.filter((one) => !isTerm(one)).map(({ document }) => document))),
];
export const isTerm = ({ slot }: Slot): boolean => slot.startsWith("term:");
