// Carries out a recipe that an AI proposed for a table (Bob, 31 December 2026, item 1325), by the product's own calculations:
// `found/calc` chooses the rows, puts them together, counts, adds up, and puts in order by a number or a day. Two things its
// grammar hasn't, by design, and they are done here: the one row that comes first or last is the top one of the rows in order,
// and an order by words is that of the letters.
import { type Recipe, type Step, evaluate } from "../../packages/found/calc/contract.ts";
import { cellOf, daysIn, type Table } from "../../packages/found/ai-exchange/contract.ts";

export type Parts = { readonly [part in "group" | "take" | "of" | "sort" | "order"]: string };
/** What came out, a line for each thing, or `null` where a step can't be carried out or a cell can't be read. */
export function carriedOut(table: Table, keeps: readonly string[], { group, take, of, sort, order }: Parts, /** How a column is named beside its cell. */ nameOf: (letter: string) => string): readonly string[] | null {
  const letters = table.columns.map(({ letter }) => letter);
  const isDay = (letter: string): boolean =>
    keeps.every((id) => {
      const cell = cellOf(table, id, letter);
      return cell === "" || daysIn(cell).some(({ from, to }) => from === 0 && to === cell.length);
    });
  const isNumber = (letter: string): boolean => ["numbers", "mixed"].includes(table.columns.find((one) => one.letter === letter)?.kind ?? "") && !isDay(letter);
  const fields = [
    { name: "row", type: "string" as const },
    ...letters.map((name) => (isNumber(name) ? { name, type: "number" as const, locale: "en-US" } : { name, type: isDay(name) ? ("date" as const) : ("string" as const) })),
  ];
  const rows = table.rows.map(({ id, cells }) => ({ row: id, ...Object.fromEntries(cells.map((cell, n) => [letters[n], isDay(letters[n] ?? "") ? (daysIn(cell)[0]?.day ?? null) : cell === "" ? null : cell])) }));
  /** The rows of the last of these steps, or its one figure. */
  const worked = (steps: readonly Step[]): readonly { readonly [name: string]: unknown }[] | string | null => {
    const all: readonly Step[] = [{ op: "select", as: "kept", from: "table", where: [{ field: "row", test: "in", value: keeps }] }, ...steps];
    const recipe: Recipe = { method: "bio-calc/2", inputs: [{ name: "table", kind: "table" }], steps: all, output: all.at(-1)?.as ?? "" };
    const done = evaluate(recipe, { table: { fields, rows } }, {});
    if (!done.ok || done.undeterminedRows > 0 || typeof done.result === "string") return null;
    if ("rows" in done.result) return typeof done.result.rows === "function" ? null : done.result.rows;
    return "value" in done.result && typeof done.result.value === "string" ? figure(done.result) : null;
  };
  const byWords = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0) * (order === "down" ? -1 : 1);
  const way = order === "down" ? "desc" : "asc";
  if (keeps.length === 0) return null;
  if (take === "sum" || take === "count") {
    const measure = take === "sum" ? ({ op: "sum", field: of } as const) : ({ op: "count" } as const);
    if (group === "none") {
      const made = worked([{ as: "made", from: "kept", ...measure }]);
      return typeof made === "string" ? [made] : null;
    }
    if (sort !== "none" && sort !== "result" && sort !== group) return null;
    const isByResult = sort === "result";
    const made = worked([{ op: "group", as: "made", from: "kept", by: [group], measure }, ...(isByResult ? [{ op: "sort", as: "ordered", from: "made", by: take, order: way } as const] : [])]);
    if (made === null || typeof made === "string") return null;
    const lines = made.map((row) => [String(row[group] ?? "(empty)"), figure(row[take])] as const);
    return (sort === group ? [...lines].sort(([one], [other]) => byWords(one, other)) : lines).map((line) => line.join(": "));
  }
  if (sort === "result") return null;
  /** Rows in the order of a column. */
  const ordered = (by: string, to: "asc" | "desc"): readonly string[] | null => {
    if (!isDay(by) && !isNumber(by)) return [...keeps].sort((one, other) => byWords(cellOf(table, one, by), cellOf(table, other, by)));
    const made = worked([{ op: "sort", as: "ordered", from: "kept", by, order: to }]);
    return made === null || typeof made === "string" ? null : made.map(({ row }) => String(row));
  };
  let some: readonly string[] | null = keeps;
  if (take !== "list") {
    const byDay = ordered(of, take === "last" ? "desc" : "asc");
    const seen = new Set<string>();
    some = byDay?.filter((id) => {
      const own = group === "none" ? "" : cellOf(table, id, group);
      return !seen.has(own) && seen.add(own);
    }) ?? null;
  }
  const inOrder = sort === "none" || some === null ? some : (ordered(sort, way)?.filter((id) => some.includes(id)) ?? null);
  return inOrder?.map((id) => `${id} | ${table.columns.map(({ letter }) => `${nameOf(letter)}: ${cellOf(table, id, letter) || "(empty)"}`).join(" | ")}`) ?? null;
}
/** A figure as it is shown, its thousands marked. */
function figure(value: unknown): string {
  if (typeof value !== "object" || value === null) return String(value);
  const { value: digits, sign, currency } = value as { readonly value: string; readonly sign: string; readonly currency?: string };
  const [whole = "", rest] = digits.split(".");
  return `${sign === "-" ? "-" : ""}${currency === "USD" ? "$" : ""}${whole.replace(/\B(?=(\d{3})+$)/g, ",")}${rest === undefined ? "" : `.${rest}`}`;
}
