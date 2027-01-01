// Carries out a recipe that an AI proposed for a table, by `found/calc`: it chooses the rows, puts them together, counts, adds
// up, and puts in order by a number or a day. Three things its grammar hasn't, by design, and they are done here: the row of the
// earliest or the latest day, which is the top one of the rows in order, an order by the letters of words, and each name once.

import {
  addDecimals,
  compareDecimals,
  evaluate,
  type Recipe,
  type Step,
  type TableField,
} from "@civicsmith/found-calc";
import type { NotCarried, Take } from "../contract.ts";
import { beneath, type Cell, mayHaveOwnOrder, type Table, type Total } from "./table.ts";

/** The parts of a recipe but for its rows, a column by its letter. */
export type Parts = {
  readonly group: string;
  readonly take: Take;
  readonly of: string;
  readonly sort: string;
  readonly order: "up" | "down" | "none";
};
/** What came out, the rows by their numbers. A group is named by its first row, and so is a name, beside how many rows have it. */
export type Out =
  | { readonly is: "figure"; readonly figure: string }
  | { readonly is: "groups"; readonly groups: readonly { readonly row: string; readonly figure: string }[] }
  | { readonly is: "rows"; readonly rows: readonly string[] }
  | { readonly is: "names"; readonly names: readonly { readonly row: string; readonly rows: number }[] };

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
function ofNone({ rows, cellOf }: Table, { group, take, of }: Parts): Out | NotCarried {
  if (take !== "sum" && take !== "count") return { is: "rows", rows: [] };
  if (group !== "none") return { is: "groups", groups: [] };
  if (take === "count") return { is: "figure", figure: "0" };
  const read = rows.map(({ id }) => cellOf(id, of)).filter(({ amount }) => amount !== null);
  // Nothing in the column shows of what kind its "0" is.
  if (read.length === 0) return "amount_unread";
  return { is: "figure", figure: read.some(({ text }) => text.includes("$")) ? "$0" : "0" };
}
/** The rows counted whose number in a column is the sum of the numbers of others, all of them counted too, in one group. A sum that
 *  is made of sums which aren't counted themselves is told by the rows of those. `sumRows` are those that likely sum up others, and
 *  of a count of rows only these are told. */
export function countedTwice(
  table: Table,
  { totals, sumRows }: { readonly totals: readonly Total[]; readonly sumRows: ReadonlySet<string> },
  keeps: readonly string[],
  { group, take, of }: Parts,
): readonly { readonly row: string; readonly letter: string; readonly of: readonly string[] }[] {
  if (take !== "sum" && take !== "count") return [];
  /** Whether a row's number is that of these, each once. Two sums may hold one row, which then stands in both. */
  const isSumOf = (row: string, letter: string, rows: readonly string[]): boolean => {
    const own = table.cellOf(row, letter).amount;
    const [first, ...more] = rows.flatMap((one) => table.cellOf(one, letter).amount ?? []);
    if (own === null || own.n === 0n || first === undefined || more.length === 0) return false;
    return more.length === rows.length - 1 && compareDecimals(more.reduce(addDecimals, first), own) === 0;
  };
  return keeps.flatMap((row) => {
    const beside = keeps.filter((one) => one !== row && sameOf(table, group, one) === sameOf(table, group, row));
    const among = new Set(beside);
    for (const one of totals) {
      if (one.row !== row || !(take === "sum" ? one.letter === of : sumRows.has(row))) continue;
      const { rows, lacks } = beneath(totals, one, among);
      const all = beside.filter((id) => rows.includes(id));
      if (lacks.length === 0 && isSumOf(row, one.letter, all)) return [{ row, letter: one.letter, of: all }];
    }
    // One that is as much as all the others together, wherever it stands.
    return take === "sum" && isSumOf(row, of, beside) ? [{ row, letter: of, of: beside }] : [];
  });
}

/** Each different cell of a column once, by the first row kept that has it. An empty cell is no name. */
function namesOnce(table: Table, keeps: readonly string[], { of, sort, order }: Parts): Out | NotCarried {
  const found = new Map<string, { readonly row: string; rows: number }>();
  for (const row of keeps) {
    if (table.cellOf(row, of).text === "") continue;
    // An accent may be written as a sign of its own, which looks the same.
    const same = sameOf(table, of, row).normalize("NFC");
    const own = found.get(same) ?? { row, rows: 0 };
    own.rows += 1;
    found.set(same, own);
  }
  const byRow = new Map([...found.values()].map((one) => [one.row, one] as const));
  // Their first rows are put in order as a list of rows is.
  const out = carriedOut(table, [...byRow.keys()], { group: "none", take: "list", of: "none", sort, order });
  if (typeof out === "string" || out.is !== "rows") return out;
  return { is: "names", names: out.rows.flatMap((row) => byRow.get(row) ?? []) };
}

type Worked = readonly { readonly [name: string]: unknown }[] | string;
/** What comes out of a recipe for the rows kept, or why a step can't be carried out: first the cells that are taken, then the
 *  order, and last what `found/calc` makes of them. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function carriedOut(
  table: Table,
  keeps: readonly string[],
  { group, take, of, sort, order }: Parts,
): Out | NotCarried {
  if (take === "names") return namesOnce(table, keeps, { group, take, of, sort, order });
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
  /** Whether the cells of a column can be put in order at all. */
  const hasOrder = (letter: string): boolean => orderedBy(table, letter, keeps) !== null;

  if (take === "sum" || take === "count") {
    const measure = take === "sum" ? ({ op: "sum", field: "by" } as const) : ({ op: "count" } as const);
    // Each cell added is one that was read as a number.
    if (take === "sum" && orderedBy(table, of, keeps) !== "amount") return "amount_unread";
    if (group === "none") {
      // One figure has no order.
      const figure = worked(of, "amount", [{ as: "made", from: "kept", ...measure }]);
      return typeof figure === "string" ? { is: "figure", figure } : "not_calculated";
    }
    if (sort !== "none" && sort !== "result" && sort !== group) return "order_not_of_groups";
    if (sort === group && !hasOrder(group)) return "order_unread";
    const made = worked(of, "amount", [
      { op: "group", as: "made", from: "kept", by: ["group"], measure },
      ...(sort === "result"
        ? [{ op: "sort", as: "ordered", from: "made", by: take, order: way === "down" ? "desc" : "asc" } as const]
        : []),
    ]);
    if (made === null || typeof made === "string") return "not_calculated";
    const figures = new Map(made.map((one) => [String(one.group), shownFigure(one[take])] as const));
    const rows = sort === group ? ordered([...figures.keys()], group, way) : [...figures.keys()];
    const lines = (rows ?? []).flatMap((row) => {
      const figure = figures.get(row) ?? null;
      return figure === null ? [] : [{ row, figure }];
    });
    return lines.length < figures.size ? "not_calculated" : { is: "groups", groups: lines };
  }
  // Rows have no result to go by: the parts don't go together.
  if (sort === "result") return "at_fault";
  if (take !== "list" && orderedBy(table, of, keeps) !== "day") return "day_unread";
  if (sort !== "none" && !hasOrder(sort)) return "order_unread";
  let some = keeps;
  if (take !== "list") {
    const byDay = ordered(keeps, of, take === "last" ? "down" : "up");
    if (byDay === null) return "not_calculated";
    const days = new Map<string, string | null>();
    for (const id of byDay) {
      const own = groups.get(id) ?? "";
      if (!days.has(own)) days.set(own, cellOf(id, of).day);
    }
    // Two rows of that day are both it: the program doesn't choose between them.
    some = keeps.filter((id) => cellOf(id, of).day === days.get(groups.get(id) ?? ""));
  }
  const rows = sort === "none" ? some : ordered(some, sort, way);
  return rows === null ? "not_calculated" : { is: "rows", rows };
}
