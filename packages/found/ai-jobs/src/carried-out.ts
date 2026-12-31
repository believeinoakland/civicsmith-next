// Carries out a recipe that an AI proposed for a table, by `found/calc`: it chooses the rows, puts them together, counts, adds
// up, and puts in order by a number or a day. Two things its grammar hasn't, by design, and they are done here: the row of the
// earliest or the latest day, which is the top one of the rows in order, and an order by the letters of words.

import {
  addDecimals,
  compareDecimals,
  evaluate,
  type Recipe,
  type Step,
  type TableField,
} from "@civicsmith/found-calc";
import type { Take } from "../contract.ts";
import { beneath, type Cell, mayHaveOwnOrder, type Table, type Total } from "./table.ts";

/** The parts of a recipe but for its rows, a column by its letter. */
export type Parts = {
  readonly group: string;
  readonly take: Take;
  readonly of: string;
  readonly sort: string;
  readonly order: "up" | "down" | "none";
};
/** What came out, the rows by their numbers. A group is named by its first row. */
export type Out =
  | { readonly is: "figure"; readonly figure: string }
  | { readonly is: "groups"; readonly groups: readonly { readonly row: string; readonly figure: string }[] }
  | { readonly is: "rows"; readonly rows: readonly string[] };

/** What a calculation may read and make: many times what the largest table of a job needs, an order by days most of all. */
const CELLS = 1_000_000;
/** By what the cells of a column are put in order among some rows: by their letters where none is a day or a number. `null` where
 *  some are and others not, or where one may be in a form that isn't read, and `found/calc` could say nothing of their order. */
export function orderedBy(
  { cellOf }: Table,
  letter: string,
  rows: readonly string[],
): "day" | "amount" | "letters" | null {
  const cells = rows.map((id) => cellOf(id, letter));
  const filled = cells.filter(({ text }) => text !== "");
  if (filled.every(({ day, amount }) => day === null && amount === null))
    return filled.some(mayHaveOwnOrder) ? null : "letters";
  if (filled.length < cells.length) return null;
  return cells.every(({ day }) => day !== null)
    ? "day"
    : cells.every(({ amount }) => amount !== null)
      ? "amount"
      : null;
}
const inLetters = ({ text }: Cell): string => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

const inThousands = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ",");
const isFields = (value: unknown): value is { readonly [name: string]: unknown } =>
  typeof value === "object" && value !== null;
/** A figure of `found/calc` as it is shown, or `null` where it isn't one figure, exact, of dollars or of nothing. */
function shownFigure(value: unknown): string | null {
  if (typeof value === "string") return /^\d+$/.test(value) ? inThousands(value) : null;
  if (typeof value === "number") return inThousands(String(value));
  if (!isFields(value) || typeof value.value !== "string" || value.precision !== "exact") return null;
  if (value.unit !== undefined || (value.currency !== undefined && value.currency !== "USD")) return null;
  return `${value.sign === "-" ? "-" : ""}${value.currency === "USD" ? "$" : ""}${inThousands(value.value)}`;
}

/** What puts rows together: equal cells, and equal days however they are written. */
function sameOf({ cellOf }: Table, group: string, row: string): string {
  if (group === "none") return "";
  const { text, day } = cellOf(row, group);
  return day ?? text;
}
/** What comes out where no row is kept, which may be the right answer. */
function ofNone({ rows, cellOf }: Table, { group, take, of }: Parts): Out | null {
  if (take !== "sum" && take !== "count") return { is: "rows", rows: [] };
  if (group !== "none") return { is: "groups", groups: [] };
  if (take === "count") return { is: "figure", figure: "0" };
  const read = rows.map(({ id }) => cellOf(id, of)).filter(({ amount }) => amount !== null);
  return read.length === 0 ? null : { is: "figure", figure: read.some(({ text }) => text.includes("$")) ? "$0" : "0" };
}
/** The rows kept that may be counted twice, each with what it is as much as: a sum with some of what it sums up, in one group.
 *  `sumRows` are those of which it is likely, and of a count of rows only those are told. */
export function countedTwice(
  table: Table,
  { totals, sumRows }: { readonly totals: readonly Total[]; readonly sumRows: ReadonlySet<string> },
  keeps: readonly string[],
  { group, take, of }: Parts,
): readonly { readonly row: string; readonly of: readonly string[] }[] {
  if (take !== "sum" && take !== "count") return [];
  return keeps.flatMap((row) => {
    const beside = keeps.filter((one) => one !== row && sameOf(table, group, one) === sameOf(table, group, row));
    const among = new Set(beside);
    const total = totals.find(
      (one) =>
        one.row === row &&
        (take === "sum" ? one.letter === of : sumRows.has(row)) &&
        beneath(totals, one, among).rows.length > 0,
    );
    if (total !== undefined) return [{ row, of: total.of }];
    // One that is as much as all the others together, wherever it stands.
    const [amount, others] = [
      table.cellOf(row, of).amount,
      beside.flatMap((one) => table.cellOf(one, of).amount ?? []),
    ];
    const [first, ...more] = others;
    if (take !== "sum" || amount === null || amount.n === 0n || first === undefined || more.length === 0) return [];
    return compareDecimals(more.reduce(addDecimals, first), amount) === 0 ? [{ row, of: beside }] : [];
  });
}

type Worked = readonly { readonly [name: string]: unknown }[] | string;
/** What comes out of a recipe for the rows kept, or `null` where a step can't be carried out. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function carriedOut(
  table: Table,
  keeps: readonly string[],
  { group, take, of, sort, order }: Parts,
): Out | null {
  if (keeps.length === 0) return ofNone(table, { group, take, of, sort, order });
  const { cellOf } = table;
  // A group goes by its first row's number, so that no cell's words are read by a calculation.
  const firsts = new Map<string, string>();
  const groups = new Map(
    keeps.map((id) => {
      const same = sameOf(table, group, id);
      const first = firsts.get(same) ?? id;
      firsts.set(same, first);
      return [id, first] as const;
    }),
  );
  /** The rows of the last of these steps, or its one figure. `by`: the column that they go by. */
  const worked = (by: string, as: "day" | "amount", steps: readonly Step[]): Worked | null => {
    const fields: readonly TableField[] = [
      { name: "row", type: "string" },
      { name: "group", type: "string" },
      as === "day" ? { name: "by", type: "date" } : { name: "by", type: "number", locale: "en-US" },
    ];
    const rows = table.rows.map(({ id }) => {
      const { text, day, amount } = cellOf(id, by);
      return { row: id, group: groups.get(id) ?? null, by: as === "day" ? day : amount === null ? null : text };
    });
    const kept: Step = {
      ...{ op: "select", as: "kept", from: "table" },
      where: [{ field: "row", test: "in", value: keeps }],
    };
    const all: readonly Step[] = [kept, ...steps];
    const recipe: Recipe = {
      ...{ method: "bio-calc/2", inputs: [{ name: "table", kind: "table" }], steps: all },
      output: all.at(-1)?.as ?? "",
    };
    const done = evaluate(recipe, { table: { fields, rows } }, { cells: CELLS });
    if (!done.ok || done.undeterminedRows > 0 || typeof done.result === "string") return null;
    if (!("rows" in done.result)) return shownFigure(done.result);
    return typeof done.result.rows === "function" ? null : done.result.rows;
  };
  /** These rows in the order of a column, those alike as they stand in the table; or `null`. */
  const ordered = (rows: readonly string[], letter: string, way: "up" | "down"): readonly string[] | null => {
    const by = orderedBy(table, letter, keeps);
    if (by === "letters") {
      const sign = way === "down" ? -1 : 1;
      const wordsOf = new Map(rows.map((id) => [id, inLetters(cellOf(id, letter))] as const));
      return [...rows].sort((one, other) => {
        const [a, b] = [wordsOf.get(one) ?? "", wordsOf.get(other) ?? ""];
        // One without words comes last either way.
        return a === b ? 0 : a === "" ? 1 : b === "" ? -1 : (a < b ? -1 : 1) * sign;
      });
    }
    if (by === null) return null;
    const step = { op: "sort", as: "ordered", from: "kept", by: "by", order: way === "down" ? "desc" : "asc" } as const;
    const all = worked(letter, by, [step]);
    if (all === null || typeof all === "string") return null;
    const own = new Set(rows);
    return all.map(({ row }) => String(row)).filter((id) => own.has(id));
  };
  const way = order === "down" ? "down" : "up";

  if (take === "sum" || take === "count") {
    const measure = take === "sum" ? ({ op: "sum", field: "by" } as const) : ({ op: "count" } as const);
    // Each cell added is one that was read as a number.
    if (take === "sum" && orderedBy(table, of, keeps) !== "amount") return null;
    if (group === "none") {
      // One figure has no order.
      const figure = worked(of, "amount", [{ as: "made", from: "kept", ...measure }]);
      return typeof figure === "string" ? { is: "figure", figure } : null;
    }
    if (sort !== "none" && sort !== "result" && sort !== group) return null;
    const made = worked(of, "amount", [
      { op: "group", as: "made", from: "kept", by: ["group"], measure },
      ...(sort === "result"
        ? [{ op: "sort", as: "ordered", from: "made", by: take, order: way === "down" ? "desc" : "asc" } as const]
        : []),
    ]);
    if (made === null || typeof made === "string") return null;
    const figures = new Map(made.map((one) => [String(one.group), shownFigure(one[take])] as const));
    const rows = sort === group ? ordered([...figures.keys()], group, way) : [...figures.keys()];
    const lines = (rows ?? []).flatMap((row) => {
      const figure = figures.get(row) ?? null;
      return figure === null ? [] : [{ row, figure }];
    });
    return lines.length < figures.size ? null : { is: "groups", groups: lines };
  }
  if (sort === "result") return null;
  let some = keeps;
  if (take !== "list") {
    if (orderedBy(table, of, keeps) !== "day") return null;
    const byDay = ordered(keeps, of, take === "last" ? "down" : "up");
    if (byDay === null) return null;
    const days = new Map<string, string | null>();
    for (const id of byDay) {
      const own = groups.get(id) ?? "";
      if (!days.has(own)) days.set(own, cellOf(id, of).day);
    }
    // Two rows of that day are both it: the program doesn't choose between them.
    some = keeps.filter((id) => cellOf(id, of).day === days.get(groups.get(id) ?? ""));
  }
  const rows = sort === "none" ? some : ordered(some, sort, way);
  return rows === null ? null : { is: "rows", rows };
}
