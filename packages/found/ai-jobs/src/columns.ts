// What an AI is told of a table's columns: by their form alone what their cells are, how many are empty and how many differ, from
// where to where they go, and some of them. Every word is one that was tried (`ai-table-words.md`, part c), but for two that were
// never sent: a column without a filled cell, and how many cells are empty in one of numbers or identifiers. Lines that only add
// up others count for nothing in it.

import { compareDecimals, type Decimal } from "@civicsmith/found-calc";
import type { Cell, Table } from "./table.ts";

/** What all the filled cells of a column are, as an AI is told it. */
export type ColumnKind = "nothing" | "days" | "numbers" | "identifiers, each different" | "words";
export type ColumnFacts = {
  readonly letter: string;
  readonly kind: ColumnKind;
  /** Its filled cells, of the rows that count, in the table's order. */
  readonly filled: readonly Cell[];
  /** One of each text among them: numbers by size, days from the earliest, all others by their signs' code. */
  readonly different: readonly Cell[];
  /** Whether its line shows every one of these, so that an AI could see which words there are. */
  readonly isAllShown: boolean;
  /** What is told of it, on one line. */
  readonly line: string;
};

/** A column with more different cells than this shows only some of them. */
const ALL_SHOWN = 40;
const SOME_WORDS = 12;
const SOME_OTHERS = 6;
/** Numbers as long as this that all differ may only name things. */
const SHORTEST_NUMBER_NAMED = 4;

function kindOf(filled: readonly Cell[], different: number): ColumnKind {
  const [first] = filled;
  if (first === undefined) return "nothing";
  if (filled.every(({ day }) => day !== null)) return "days";
  const eachDiffers = filled.length > 1 && different === filled.length;
  const long = first.text.length;
  if (filled.every(({ amount }) => amount !== null))
    return eachDiffers &&
      long >= SHORTEST_NUMBER_NAMED &&
      filled.every(({ text }) => text.length === long && !/[,$]/.test(text))
      ? "identifiers, each different"
      : "numbers";
  return eachDiffers && filled.every(({ text }) => /\p{Nd}/u.test(text) && !/\s/.test(text))
    ? "identifiers, each different"
    : "words";
}
const byCode = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0);
const bySize = (one: Decimal | null, other: Decimal | null): number =>
  one === null || other === null ? 0 : compareDecimals(one, other);
function inOrder(cells: readonly Cell[], kind: ColumnKind): readonly Cell[] {
  const compared = (one: Cell, other: Cell): number =>
    kind === "numbers"
      ? bySize(one.amount, other.amount)
      : kind === "days"
        ? byCode(one.day ?? "", other.day ?? "")
        : 0;
  return [...cells].sort((one, other) => compared(one, other) || byCode(one.text, other.text));
}
/** So many of these, spread evenly: always the same ones, and never the first of many. */
const spread = <One>(all: readonly One[], many: number): readonly One[] =>
  Array.from({ length: many }, (_, n) => Math.floor(((n + 0.5) * all.length) / many)).flatMap((at) => all[at] ?? []);

/** The facts of every column. `sums`: the rows that only add up others. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function columnsOf({ columns, rows }: Table, sums: ReadonlySet<string>): readonly ColumnFacts[] {
  const counted = rows.filter(({ id }) => !sums.has(id));
  return columns.map(({ letter, heading }, at) => {
    const filled = counted.flatMap(({ cells }) => cells[at] ?? []).filter(({ text }) => text !== "");
    const unlike = [...new Map(filled.map((cell) => [cell.text, cell] as const)).values()];
    const kind = kindOf(filled, unlike.length);
    const different = inOrder(unlike, kind);
    const isAllShown = different.length <= ALL_SHOWN;
    const shown = isAllShown ? different : spread(different, kind === "words" ? SOME_WORDS : SOME_OTHERS);
    const empty = counted.length - filled.length;
    const [least, most] = [different[0], different.at(-1)];
    const line = [
      `${letter}, headed "${heading}": ${kind}`,
      empty === 0 ? "no cell empty" : `${empty} of ${counted.length} cells empty`,
      `${different.length} different`,
      ...(kind === "days" || kind === "numbers" ? [`from ${least?.text} to ${most?.text}`] : []),
      ...(kind === "nothing"
        ? []
        : [
            `${isAllShown ? "all its values" : "some of its cells"}: ${shown.map(({ text }) => `'${text}'`).join(", ")}`,
          ]),
    ].join("; ");
    return { letter, kind, filled, different, isAllShown, line };
  });
}

/** What stands below the table's title: a line for each column, and one on the rows that only add up others. */
export const columnsSaid = (columns: readonly ColumnFacts[], sums: number): string =>
  [
    "The columns, each by its letter and its heading, with what the program found in its cells. A heading may not fit the cells below it:",
    ...columns.map(({ line }) => line),
    ...(sums === 0
      ? []
      : sums === 1
        ? [
            "1 more row in the table only adds up others. The program leaves it out by itself, and nothing above counts it.",
          ]
        : [
            `${sums} more rows in the table only add up others. The program leaves them out by itself, and nothing above counts them.`,
          ]),
  ].join("\n");
