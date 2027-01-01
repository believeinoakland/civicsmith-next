// What members laid before the questions of a norm and left out of them, as it is kept, and which of it stands. Whether a
// document of it counts is asked of `counts.ts` by whoever reads it.
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Slot, slotsHeld } from "./laid.ts";
import { type Pair, spellingsOf } from "./spelling.ts";
import type { State } from "./state.ts";
import { HANDED, LAID, LEFT_OUT, REMOVED, SUM } from "./tables.ts";
import { orNullText, readAs } from "./values.ts";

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
/** A removal noted: `for_good`, or while the document is out of use or counts here no more; whether it `holds`, or changed
 *  nothing; and of one that holds, the documents laid since that ended it, `null` while none did. */
export type RemovedRow = {
  readonly n: number;
  readonly key: string;
  readonly document: string;
  readonly at: string;
  readonly place: number;
  readonly holds: boolean;
  readonly endedBy: readonly string[] | null;
};
/** What was said of a sum in a document, before a question; `sum` is empty once the document is gone. */
export type SumRow = {
  readonly question: string;
  readonly act: string;
  readonly document: string;
  readonly sum: string;
};
/** One member's word on how a paper reached the team (`handed.ts`), standing or not (`over`). */
export type HandedRow = {
  readonly act: string;
  readonly document: string;
  readonly digest: string | null;
  readonly on: string | null;
  readonly agreesTo: string | null;
  readonly over: string | null;
};
export type Rows = {
  readonly laid: readonly LaidRow[];
  readonly leftOut: readonly LeftOutRow[];
  readonly removed: readonly RemovedRow[];
  readonly sums: readonly SumRow[];
  readonly handed: readonly HandedRow[];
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
  endedBy: row.ended_by === null ? null : readAs<readonly string[]>(row.ended_by),
});
const sumIn = (row: Row): SumRow => ({
  question: String(row.question),
  act: String(row.act),
  document: String(row.document),
  sum: String(row.sum),
});
const handedIn = (row: Row): HandedRow => ({
  act: String(row.act),
  document: String(row.document),
  digest: orNullText(row.digest),
  on: orNullText(row.on_day),
  agreesTo: orNullText(row.agrees_to),
  over: orNullText(row.over),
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
    handed: of(HANDED, handedIn),
  };
}

/** What was laid before a question, was neither left out nor gave way, whether or not its documents still count. */
export const laidStill = ({ laid, leftOut }: Rows, question: string): readonly LaidRow[] => {
  const out = new Set(leftOut.map((one) => one.laid));
  return laid.filter((one) => one.question === question && one.gaveWay === null && !out.has(one.laid));
};
/** The documents of what was laid, but for those of the act that only give the terms a record is searched by. */
export const documentsLaid = (laid: readonly Pick<LaidRow, "slots">[]): readonly string[] => [
  ...new Set(laid.flatMap(({ slots }) => slots.filter((one) => !isTerm(one)).map(({ document }) => document))),
];
/** The documents of one thing left out: what was laid, or the one that nobody laid. */
export const documentsLeft = ({ laid }: Rows, one: LeftOutRow): readonly string[] =>
  one.document === null ? documentsLaid(laid.filter((row) => row.laid === one.laid)) : [one.document];
export const isTerm = ({ slot }: Slot): boolean => slot.startsWith("term:");
