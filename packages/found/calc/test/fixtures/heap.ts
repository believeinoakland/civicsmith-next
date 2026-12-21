// Run with `--expose-gc`: evaluates recipes of every op over a streamed table of 100,000 rows of 10 fields
// (1,000,000 cells), whose rows are made afresh on each pass as a caller streaming a file makes them, and prints, per
// recipe, the heap's growth over the baseline in bytes: the most live heap seen while evaluating and reading the
// answer (collected and read every 5,000 rows a pass yields), and what the answer holds after. It prints beside them
// the growth of the same heap holding the table's 100,000 rows (1,000,000 cells) as row objects, the bound the growth
// is held to, so the comparison is made in one runtime and does not depend on the one it runs in.
import { evaluate, methodVersion } from "../../contract.ts";

export const ROWS = 100_000;
export const FIELDS = [
  { name: "id", type: "string" },
  { name: "dept", type: "string" },
  { name: "amt", type: "number", currency: "USD" },
  { name: "qty", type: "integer" },
  { name: "d", type: "date" },
  { name: "e", type: "date" },
  { name: "kind", type: "string" },
  { name: "ok", type: "boolean" },
  { name: "code", type: "string" },
  { name: "note", type: "string" },
] as const;
const two = (n: number) => (n < 10 ? `0${n}` : `${n}`);
/** Row i, made afresh: every cell a new string. */
export const rowAt = (i: number): string[] => [
  `R-${i}`,
  `dept ${i % 20}`,
  `${(i * 7919) % 100000}.${two(i % 100)}`,
  `${i % 1000}`,
  `2024-${two(1 + (i % 12))}-${two(1 + (i % 28))}`,
  `2025-${two(1 + ((i * 5) % 12))}-${two(1 + ((i * 3) % 28))}`,
  "spending",
  i % 3 ? "true" : "false",
  `C${i % 1000}`,
  `row ${i} of the fixture`,
];

let peak = 0;
let sampling = false;
const sample = () => {
  if (!sampling) return;
  (globalThis as any).gc();
  peak = Math.max(peak, process.memoryUsage().heapUsed);
};
export const table = (n = ROWS) => ({
  fields: FIELDS,
  rows: function* rows() {
    for (let i = 0; i < n; i++) {
      if (i % 5000 === 0) sample();
      yield rowAt(i);
    }
  },
});
const depts = {
  fields: [
    { name: "dept", type: "string" },
    { name: "head", type: "string" },
  ],
  rows: () => Array.from({ length: 20 }, (_, k) => [`dept ${k}`, `head ${k}`])[Symbol.iterator](),
};

const S = (op: string, as: string, more: object) => ({ op, as, ...more });
export const RECIPES: { [name: string]: object[] } = {
  select: [S("select", "s", { from: "t", where: [{ field: "amt", test: "ge", value: 0 }] })],
  count: [S("count", "c", { from: "t" })],
  sum: [S("sum", "z", { from: "t", field: "amt" })],
  share: [
    S("select", "s", { from: "t", where: [{ field: "ok", test: "eq", value: true }] }),
    S("share", "sh", { part: "s", whole: "t", field: "amt" }),
  ],
  "group by dept": [S("group", "g", { from: "t", by: ["dept"], measure: { op: "sum", field: "amt" } })],
  "group by id (one row each)": [S("group", "g", { from: "t", by: ["id"], measure: { op: "count" } })],
  span: [S("span", "sp", { from: "t", start: "d", end: "e", unit: "days" })],
  sort: [S("sort", "o", { from: "t", by: "amt", order: "desc" })],
  "join to a small table": [
    S("join", "j", { left: "t", right: "u", on: { left: "dept", right: "dept" }, space: "dept" }),
  ],
  "join to itself": [S("join", "j", { left: "t", right: "t", on: { left: "id", right: "id" }, space: "row" })],
  "select, sort, span, group": [
    S("select", "s", { from: "t", where: [{ field: "qty", test: "lt", value: 900 }] }),
    S("sort", "o", { from: "s", by: "d", order: "asc" }),
    S("span", "sp", { from: "o", start: "d", end: "e", unit: "days" }),
    S("group", "g", { from: "sp", by: ["dept"], measure: { op: "sum", field: "sp" } }),
  ],
  "figures: difference, ratio, compare, round": [
    S("sum", "a", { from: "t", field: "qty" }),
    S("count", "b", { from: "t" }),
    S("difference", "df", { a: "a", b: "b" }),
    S("ratio", "r", { numerator: "a", denominator: "b" }),
    S("compare", "cm", { a: "a", b: "b" }),
    S("round", "rd", { of: "r", places: 2, mode: "half_even" }),
  ],
};
export const recipeOf = (steps: any[]): any => ({
  method: methodVersion,
  inputs: [
    { name: "t", kind: "table" },
    { name: "u", kind: "table" },
  ],
  steps,
  output: steps[steps.length - 1].as,
});
export const resolveId = (_space: string, v: string) => String(v);

if (process.argv[1]?.endsWith("heap.ts")) {
  const gc = (globalThis as any).gc;
  if (typeof gc !== "function") throw new Error("run with --expose-gc");
  const out: { [name: string]: object } = {};
  gc();
  gc();
  const before = process.memoryUsage().heapUsed;
  const held = Array.from({ length: ROWS }, (_, i) => Object.fromEntries(FIELDS.map((f, k) => [f.name, rowAt(i)[k]])));
  gc();
  gc();
  const rowObjects = process.memoryUsage().heapUsed - before;
  if (held.length !== ROWS) throw new Error("rows not held");
  held.length = 0;
  for (const [name, steps] of Object.entries(RECIPES)) {
    const t = table();
    gc();
    gc();
    const base = process.memoryUsage().heapUsed;
    peak = base;
    sampling = true;
    const r: any = evaluate(recipeOf(steps), { t, u: depts } as any, { resolveId });
    let rows: number | null = null;
    if (r.ok && typeof r.result.rows === "function") {
      rows = 0;
      for (const _ of r.result.rows()) {
        rows += 1;
        if (rows % 5000 === 0) sample();
      }
    }
    sampling = false;
    gc();
    gc();
    const after = process.memoryUsage().heapUsed;
    out[name] = {
      growth: Math.max(peak, after) - base,
      held: after - base,
      refused: r.ok ? null : r.code,
      resultRows: rows,
    };
  }
  process.stdout.write(JSON.stringify({ rowObjects, recipes: out }));
}
