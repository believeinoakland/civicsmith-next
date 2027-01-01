// Carries out a recipe that an AI proposed for a table. The lines that only add up others are left out first, then the conditions
// keep rows, and last something is taken of these, limited, put in order and cut to the first few. Every figure is one that
// `found/calc` made, and numbers are compared by it. What its grammar hasn't, by design, is done here and told (`apart`). It knows
// no question, no AI and no caller's id, so that the same recipe can be carried out again with another column.

import { addDecimals, compareDecimals, type Decimal, evaluate, parseDecimal } from "@civicsmith/found-calc";
import type { CameOut, DoneApart, NotCarried, PassedOver, TableRecipe, Take } from "../contract.ts";
import { type ColumnFacts, columnsOf } from "./columns.ts";
import { type Condition, Conditions, isWithin, type Limit, listed, type NameKept } from "./conditions.ts";
import { type SumLines, sumLinesOf } from "./sum-lines.ts";
import { type Cell, mayHaveOwnOrder, type Row, type Table, type Total } from "./table.ts";

/** A table with what a recipe needs of it. */
export type Ready = {
  readonly table: Table;
  readonly sums: SumLines;
  /** The rows that count: all but the lines that only add up others. */
  readonly rows: readonly Row[];
  readonly columns: readonly ColumnFacts[];
  readonly conditions: Conditions;
};
export function readyOf(table: Table): Ready {
  const sums = sumLinesOf(table);
  const columns = columnsOf(table, sums.lines);
  const rows = table.rows.filter(({ id }) => !sums.lines.has(id));
  return { table, sums, rows, columns, conditions: new Conditions(columns) };
}

/** A recipe with each column by its letter. What changes nothing beside the other parts is `"none"` in it. */
export type Recipe = {
  readonly always: readonly Condition[];
  readonly any: readonly (readonly Condition[])[];
  readonly group: string;
  readonly take: Take;
  readonly of: string;
  readonly limit: Limit | "none";
  readonly sort: string;
  readonly order: "up" | "down" | "none";
  readonly most: number | "none";
};
/** One thing that came out: a row, a group or a name by its first row, with the rows that it is made of. */
export type Line = { readonly row: string; readonly rows: readonly string[]; readonly figure: string | null };
export type Worked = {
  /** Of every row that counts, whether the conditions keep it, `null` where that can't be told. */
  readonly keeps: ReadonlyMap<string, boolean | null>;
  /** One figure is one line. */
  readonly came: { readonly is: CameOut["is"]; readonly isWhole: boolean; readonly lines: readonly Line[] } | null;
  readonly notCarried: NotCarried | null;
  readonly passed: readonly (Pick<PassedOver, "row" | "why"> & { readonly column: string })[];
  readonly cut: TableRecipe["cut"];
  readonly alike: readonly { readonly column: string; readonly cells: readonly string[] }[];
  readonly apart: readonly DoneApart[];
  readonly twice: readonly Total[];
};

/** What a calculation may read and make: many times what the largest table of a job needs. */
const CELLS = 20_000_000;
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
const amountOf = (figure: string | null): Decimal | null => parseDecimal((figure ?? "").replace(/[$,]/g, ""));
/** The sum of a column, or the count, for the rows of each line, or `null` where one of them can't be made. */
function withFigures({ cellOf }: Table, lines: readonly Line[], take: "sum" | "count", of: string) {
  // A group goes by its first row's number, so that no cell's words are read by a calculation.
  const rows = lines.flatMap(({ row, rows }) =>
    rows.map((id) => ({ group: row, by: take === "sum" ? cellOf(id, of).text : null })),
  );
  const measure = take === "sum" ? ({ op: "sum", field: "by" } as const) : ({ op: "count" } as const);
  const done = evaluate(
    {
      ...{ method: "bio-calc/2", inputs: [{ name: "table", kind: "table" }], output: "made" },
      steps: [{ op: "group", as: "made", from: "table", by: ["group"], measure }],
    },
    {
      table: {
        fields: [
          { name: "group", type: "string" },
          { name: "by", type: "number", locale: "en-US" },
        ],
        rows,
      },
    },
    { cells: CELLS },
  );
  if (!done.ok || done.undeterminedRows > 0 || typeof done.result === "string") return null;
  if (!("rows" in done.result) || typeof done.result.rows === "function") return null;
  const made = new Map(done.result.rows.map((one) => [String(one.group), shownFigure(one[take])] as const));
  const all = lines.map((one): Line => ({ ...one, figure: made.get(one.row) ?? null }));
  return all.every(({ figure }) => figure !== null) ? all : null;
}

/** What puts rows together: equal cells, and equal days however they are written. An accent may be written as a sign of its own,
 *  which looks the same. */
export const sameOf = ({ text, day }: Cell): string => day ?? text.normalize("NFC");
/** Whether some of these amounts have "$" and others don't. */
const areMixed = (cells: readonly Cell[]): boolean =>
  new Set(cells.flatMap(({ text, amount }) => (amount === null ? [] : [text.includes("$")]))).size > 1;
/** By what cells are put in order: by the form that at least half of them have, or by their letters where none has one. `null`
 *  where that can't be told, or where one may be an amount or a day in a form that isn't read. */
function orderedBy(cells: readonly Cell[]): "day" | "amount" | "letters" | null {
  const filled = cells.filter(({ text }) => text !== "");
  const many = (form: "day" | "amount"): number => filled.filter((one) => one[form] !== null).length;
  const [days, amounts] = [many("day"), many("amount")];
  if (days + amounts === 0) return filled.some(mayHaveOwnOrder) ? null : "letters";
  return 2 * days >= filled.length ? "day" : 2 * amounts >= filled.length ? "amount" : null;
}
type Key = string | Decimal | null;
const inLetters = ({ text }: Cell): string => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
/** What can't be compared comes last, whichever way the order goes. */
function compareKeys(one: Key, other: Key, sign: number): number {
  if (one === null || other === null) return one === other ? 0 : one === null ? 1 : -1;
  if (typeof one === "string" || typeof other === "string") return one === other ? 0 : one < other ? -sign : sign;
  return compareDecimals(one, other) * sign;
}

const isWord = ({ text, day, amount }: Cell): boolean => text !== "" && day === null && amount === null;
/** Sets of cells of one column that may be one name, written in two ways. `isApart`: whether the recipe took them for different. */
const lookAlike = (cells: readonly Cell[], isApart: (some: readonly Cell[]) => boolean) => {
  const sets = new Map<string, Cell[]>();
  for (const cell of cells.filter(isWord)) {
    const name = inLetters(cell).replace(/[\s.,'’‘]/g, "");
    if (name !== "") sets.set(name, [...(sets.get(name) ?? []), cell]);
  }
  return [...sets.values()].filter(isApart).map((some) => some.map(({ text }) => text));
};
function alikeIn({ table, columns }: Ready, { always, any, group, take, of }: Recipe, kept: readonly string[]) {
  const named = [...always, ...any.flat()].filter(({ test }) => ["is", "is not", "is one of"].includes(test));
  const byCondition = columns.flatMap(({ letter, different }) => {
    const words = new Set(named.flatMap(({ column, value }) => (column === letter ? listed(value) : [])));
    const isApart = (some: readonly Cell[]): boolean =>
      some.some(({ text }) => words.has(text)) && !some.every(({ text }) => words.has(text));
    return lookAlike(different, isApart).map((cells) => ({ column: letter, cells }));
  });
  const column = take === "names" ? of : group;
  const once = new Map(kept.map((id) => table.cellOf(id, column)).map((cell) => [sameOf(cell), cell] as const));
  const byGroup = lookAlike([...once.values()], ({ length }) => length > 1).map((cells) => ({ column, cells }));
  return [...new Map([...byCondition, ...byGroup].map((one) => [JSON.stringify(one), one] as const)).values()];
}

/** The rows counted whose number is the sum of the numbers of others, with those of them that are counted too, in one group. A sum
 *  made of sums that aren't counted themselves is told by the rows of those. */
function countedTwice(
  { table, sums, rows: every }: Ready,
  lines: readonly Line[],
  { take, of }: Recipe,
): readonly Total[] {
  const keyOf = (row: string, letter: string): string => `${row} ${letter}`;
  const byCell = new Map(sums.totals.map((one) => [keyOf(one.row, one.letter), one] as const));
  const letters = take === "sum" ? [of] : table.columns.map(({ letter }) => letter);
  /** Rows that have a number in the column added up, with their sum. */
  const addedUp = (ids: readonly string[]) => {
    const [first, ...more] = ids.flatMap((id) => table.cellOf(id, of).amount ?? []);
    return { ids, sum: first === undefined ? null : more.reduce(addDecimals, first) };
  };
  const cells = every.map(({ id }) => ({ id, ...table.cellOf(id, of) }));
  // Nobody can tell the sum of the table where a cell may be a number that isn't read.
  const isOpen = cells.some(({ amount, isNo }) => amount === null && !isNo.number);
  const whole = isOpen ? [] : [addedUp(cells.flatMap(({ id, amount }) => (amount === null ? [] : [id])))];
  return lines.flatMap(({ rows }) => {
    const among = new Set(rows);
    /** The rows that a sum adds up and that are counted. */
    const partsOf = (total: Total): readonly string[] => {
      const [found, by] = [new Set<string>(), new Set([total])];
      // What is put in while it is gone through is gone through too, and once.
      for (const one of by)
        for (const row of one.of) {
          const inner = byCell.get(keyOf(row, total.letter));
          if (among.has(row)) found.add(row);
          else if (inner !== undefined) by.add(inner);
        }
      return rows.filter((id) => found.has(id));
    };
    const runs = take === "sum" ? [addedUp(rows), ...whole] : [];
    return rows.flatMap((row) => {
      for (const letter of letters) {
        const total = byCell.get(keyOf(row, letter));
        const counted = total === undefined ? [] : partsOf(total);
        if (counted.length > 0) return [{ row, letter, of: counted }];
      }
      // One that is as much as all the others together, of those counted or of the table, wherever it stands.
      const own = table.cellOf(row, of).amount;
      if (own === null || own.n === 0n) return [];
      for (const { ids, sum } of runs) {
        if (ids.length < 3 || sum === null || compareDecimals(addDecimals(own, own), sum) !== 0) continue;
        const counted = ids.filter((id) => id !== row && among.has(id));
        if (counted.length > 0) return [{ row, letter: of, of: counted }];
      }
      return [];
    });
  });
}

/** What comes out of a recipe, or why nothing does. `names`: what an AI said of each name that it was to read, or `null` where one
 *  of these has no answer. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function outOf(ready: Ready, recipe: Recipe, names: NameKept | null): Worked {
  const { rows, conditions } = ready;
  const { cellOf } = ready.table;
  const { always, any, group, take, of, limit, sort, order, most } = recipe;
  const all = [...always, ...any.flat()];
  const keeps = new Map<string, boolean | null>();
  const passed = new Map<string, { readonly column: string; readonly why: PassedOver["why"] }>();
  const keeper = conditions.keeper(always, any, names ?? undefined);
  for (const row of rows) {
    const one = keeper(row);
    keeps.set(row.id, one.keeps);
    if (one.passed !== null) passed.set(row.id, one.passed);
  }
  const kept = rows.flatMap(({ id }) => (keeps.get(id) === true ? [id] : []));
  const alike = alikeIn(ready, recipe, kept);
  let isWhole = alike.length === 0 && ![...passed.values()].some(({ why }) => why === "unread");
  const pass = (row: string, column: string): void => {
    passed.set(row, { column, why: cellOf(row, column).text === "" ? "empty" : "unread" });
    isWhole = false;
  };
  const worked = (over: Partial<Worked>): Worked => ({
    ...{ keeps, came: null, notCarried: null, cut: null, alike, apart: [], twice: [] },
    passed: rows.flatMap(({ id }) => {
      const one = passed.get(id);
      return one === undefined ? [] : [{ row: id, ...one }];
    }),
    ...over,
  });
  const nothing = (notCarried: NotCarried): Worked => worked({ notCarried });
  if (names === null && all.some(({ test }) => test === "read"))
    return worked({ notCarried: "names_unread", passed: [] });

  // The cells that are taken.
  const form = take === "sum" ? "amount" : take === "first" || take === "last" ? "day" : null;
  const isRead = (id: string): boolean => form === null || cellOf(id, of)[form] !== null;
  const used = kept.filter(isRead);
  for (const id of kept) if (!isRead(id)) pass(id, of);
  // No figure is made of nothing where there were rows to make it of.
  if (form !== null && (!rows.some(({ id }) => isRead(id)) || (used.length === 0 && kept.length > 0)))
    return nothing(form === "amount" ? "amount_unread" : "day_unread");
  if (take === "sum" && areMixed(used.map((id) => cellOf(id, of)))) return nothing("units_mixed");

  // What is taken of them, a line for each group, row or name.
  const together = (ids: readonly string[], letter: string): readonly Line[] => {
    const sets = new Map<string, [string, ...string[]]>();
    for (const id of ids) {
      const same = letter === "none" ? "" : sameOf(cellOf(id, letter));
      const own = sets.get(same);
      if (own === undefined) sets.set(same, [id]);
      else own.push(id);
    }
    return [...sets.values()].map((some) => ({ row: some[0], rows: some, figure: null }));
  };
  const groups = together(used, group);
  const isMeasured = take === "sum" || take === "count";
  let lines: readonly Line[];
  if (isMeasured) {
    if (group !== "none" && !["none", "result", group].includes(sort)) return nothing("order_not_of_groups");
    const made = groups.length === 0 ? [] : withFigures(ready.table, groups, take, of);
    if (made === null) return nothing("not_calculated");
    lines = made.filter(({ figure }) => {
      const amount = amountOf(figure);
      return limit === "none" || (amount !== null && isWithin(limit, amount));
    });
    if (group === "none" && made.length === 0) {
      const isOfDollars = take === "sum" && rows.some(({ id }) => isRead(id) && cellOf(id, of).text.includes("$"));
      lines = [{ row: "", rows: [], figure: isOfDollars ? "$0" : "0" }];
    }
  } else if (take === "names")
    lines = together(
      kept.filter((id) => cellOf(id, of).text !== ""),
      of,
    );
  else {
    // Two rows of the first or the last day are both it: the program doesn't choose between them.
    const ends = groups.flatMap(({ rows: some }) => {
      const days = some.map((id) => cellOf(id, of).day ?? "").sort();
      const end = take === "first" ? days[0] : days.at(-1);
      return form === null ? some : some.filter((id) => cellOf(id, of).day === end);
    });
    const own = new Set(ends);
    lines = used.filter((id) => own.has(id)).map((row) => ({ row, rows: [row], figure: null }));
  }

  // Their order, and the first few.
  const apart: DoneApart[] = [
    ...(any.length > 1 ? (["rows_joined"] as const) : []),
    ...(all.some(({ test }) => test === "is empty" || test === "isn't empty") ? (["cells_empty"] as const) : []),
    ...(form === "day" ? (["first_or_last"] as const) : []),
    ...(take === "names" ? (["names_once"] as const) : []),
  ];
  let cut: TableRecipe["cut"] = null;
  if (sort !== "none") {
    const cells = new Map(lines.map(({ row }) => [row, cellOf(row, sort)] as const));
    const by = sort === "result" ? "amount" : orderedBy([...cells.values()]);
    if (by === null) return nothing("order_unread");
    if (by === "amount" && areMixed([...cells.values()])) return nothing("units_mixed");
    if (by === "letters" && lines.length > 0) apart.push("order_by_letters");
    const keyOf = ({ row, figure }: Line): Key => {
      const cell = cells.get(row);
      if (sort === "result") return amountOf(figure);
      return cell === undefined ? null : by === "letters" ? inLetters(cell) || null : cell[by];
    };
    const sign = order === "down" ? -1 : 1;
    const ordered = lines
      .map((line) => ({ line, key: keyOf(line) }))
      .sort((one, other) => compareKeys(one.key, other.key, sign));
    lines = ordered.map(({ line }) => line);
    if (most !== "none") apart.push("first_few");
    if (most !== "none" && ordered.length > most) {
      // Of one without a cell to go by nobody can tell whether it is among them.
      for (const { line, key } of ordered) if (key === null) for (const id of line.rows) pass(id, sort);
      const known = ordered.filter(({ key }) => key !== null);
      const last = known[most - 1];
      const few = known.filter(
        ({ key }, at) => at < most || last === undefined || compareKeys(key, last.key, sign) === 0,
      );
      lines = few.map(({ line }) => line);
      if (few.length < ordered.length) cut = { shown: few.length, of: ordered.length };
    }
  }
  const is = isMeasured ? (group === "none" ? "figure" : "groups") : take === "names" ? "names" : "rows";
  const twice = isMeasured ? countedTwice(ready, lines, recipe) : [];
  return worked({ came: { is, isWhole, lines }, cut, apart, twice });
}

/** The earliest and the latest cell of a column of days, as they are written, or `null` for any other column. One is a column of
 *  days where more than half of its filled cells are read as days, or with `isSure` where any is. */
export function spanOf({ filled, different }: ColumnFacts, isSure = false): readonly [string, string] | null {
  if (!isSure && 2 * filled.filter(({ day }) => day !== null).length <= filled.length) return null;
  const inOrder = different.filter(({ day }) => day !== null).sort((one, other) => compareKeys(one.day, other.day, 1));
  const [first, last] = [inOrder[0], inOrder.at(-1)];
  return first === undefined || last === undefined ? null : [first.text, last.text];
}
const A_DAY = /^\d{4}-\d{2}-\d{2}$/;
/** The columns of days that a recipe goes by, each with its span. One of which days were taken or compared, or make the groups,
 *  the names or the order of what came out, is among them also where most of its cells are something else. */
export function daysOf(
  { table, columns }: Ready,
  { always, any, group, take, of, sort }: Recipe,
  lines: readonly Line[],
) {
  const isOfDays = (letter: string): boolean => orderedBy(lines.map(({ row }) => table.cellOf(row, letter))) === "day";
  const conditions = [...always, ...any.flat()];
  const used = new Set([...conditions.map(({ column }) => column), group, of, sort]);
  const isSure = new Set([
    ...conditions.flatMap(({ column, value }) => (listed(value).some((one) => A_DAY.test(one)) ? [column] : [])),
    ...(take === "first" || take === "last" ? [of] : []),
    ...[group, take === "names" ? of : "none", sort].filter(isOfDays),
  ]);
  return columns.flatMap((one) => {
    const span = used.has(one.letter) ? spanOf(one, isSure.has(one.letter)) : null;
    return span === null ? [] : [{ column: one.letter, span }];
  });
}
