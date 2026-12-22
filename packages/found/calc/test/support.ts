// What the tests share: the hashing a caller gives (Node's SHA-256 and the record's canonical JSON, written again here
// since a foundation's tests cannot import the kernel), figures by their signed value, and an evaluation run over its
// tables both as row objects and streamed. The tests give the contract's items values their types rule out, as data
// from outside does, so each is called and read loosely.
import { createHash } from "node:crypto";
import * as c from "../contract.ts";

export const sha = (s: string): string => createHash("sha256").update(s, "utf8").digest("hex");

// Keys sorted by code unit at every depth, no whitespace, scalars as `JSON.stringify` writes them.
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? "null" : canonicalJson(v))).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const o = value as { [k: string]: unknown };
    const keys = Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export const hashing: c.Hashing = {
  sha256: sha,
  startSha256: () => {
    const h = createHash("sha256");
    return {
      update(chunk: Uint8Array) {
        h.update(chunk);
        return this;
      },
      digest: () => h.digest("hex"),
    };
  },
  canonicalJson,
};

type Loose = any;
const loose =
  (f: (...a: any[]) => unknown) =>
  (...a: any[]): Loose =>
    f(...a);

export const parseFigure = loose(c.parseFigure);
export const figureReading = loose(c.figureReading);
export const add = loose(c.add);
export const subtract = loose(c.subtract);
export const multiply = loose(c.multiply);
export const divide = loose(c.divide);
export const relate = loose(c.relate);
export const checkRecipe = loose(c.checkRecipe);
export const evaluate = (recipe: unknown, bindings: unknown, options: unknown = {}): Loose =>
  c.evaluate(recipe as c.Recipe, bindings as c.Bindings, options as c.EvaluateOptions);
export const draw = loose(c.draw);
export const interval = loose(c.interval);
export const resultKey = loose(c.resultKey);
export const { methodVersion, sumRule, fieldTypes, ratioDefault, decimalText } = c;

/** An exact figure of a signed decimal string. */
export const fig = (s: string, extra: object = {}): Loose =>
  s.startsWith("-")
    ? { value: s.slice(1), sign: "-", precision: "exact", ...extra }
    : { value: s, sign: "+", precision: "exact", ...extra };
export const signed = (f: Loose): string => (f.sign === "-" ? `-${f.value}` : f.value);
export const range = (lo: string, hi: string, extra: object = {}): Loose => ({
  low: lo,
  high: hi,
  sign: lo.startsWith("-") ? "-" : "+",
  precision: "range",
  ...extra,
});

/** A recipe of the method this engine evaluates. */
export const recipe = (steps: object[], output: string, inputs: object[]): Loose => ({
  method: c.methodVersion,
  inputs,
  steps,
  output,
});

/** The rounding a figure gets from a recipe's round step. */
export const round = (f: unknown, rounding: unknown): Loose => {
  const r = evaluate(
    recipe([{ op: "round", as: "r", of: "x", ...(rounding as object) }], "r", [{ name: "x", kind: "figure" }]),
    { x: f },
  );
  return r.ok ? r.result : r;
};

// ---- the same table bound as row objects and streamed ----

const isTable = (v: Loose) => v !== null && typeof v === "object" && Array.isArray(v.fields) && Array.isArray(v.rows);

/** The same table, streamed: `rows()` answers a new iterator over arrays of cells in field order. */
export const streamed = (t: Loose): Loose => ({
  fields: t.fields,
  rows: () =>
    t.rows
      .map((r: Loose) => t.fields.map((f: Loose) => (Object.hasOwn(r, f.name) ? r[f.name] : undefined)))
      [Symbol.iterator](),
});

// A row object from a streamed row; a cell the object table did not hold stays absent.
const asObject = (fields: Loose[], row: Loose[]) => {
  const out: Loose = {};
  fields.forEach((f, k) => {
    if (row[k] !== undefined) out[f.name] = row[k];
  });
  return out;
};

/** A table result read as row objects (a streamed one by its `rows()`); any other answer unchanged. */
export function asObjects(answer: Loose): Loose {
  if (!answer?.result || typeof answer.result.rows !== "function") return answer;
  const { fields, rows } = answer.result;
  return { ...answer, result: { fields, rows: [...rows()].map((r: Loose) => asObject(fields, r)) } };
}

function byFields(answer: Loose): Loose {
  if (!answer?.result || !isTable(answer.result)) return answer;
  const { fields, rows } = answer.result;
  return {
    ...answer,
    result: {
      fields,
      rows: rows.map((r: Loose) =>
        asObject(
          fields,
          fields.map((f: Loose) => r[f.name]),
        ),
      ),
    },
  };
}

/** Evaluates over `bound`, and again with every table streamed: the first as answered, the second read back as row
 *  objects, and the first keyed as the second is. */
export function bothWays(
  r: unknown,
  bound: Loose,
  opts: unknown = {},
): { objects: Loose; streams: Loose; compared: Loose } {
  const objects = evaluate(r, bound, opts);
  const s = Object.fromEntries(Object.entries(bound).map(([k, v]) => [k, isTable(v) ? streamed(v) : v]));
  return { objects, compared: byFields(objects), streams: asObjects(evaluate(r, s, opts)) };
}
