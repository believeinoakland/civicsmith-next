// The closed grammar: every field of every step is checked against its op's form before anything runs. Nothing in a
// recipe is ever run as code; a step is a plain object whose values are names, literals and numbers.
import { civilPeriodUnits, namedPeriod } from "@civicsmith/found-civil-time";
import type { MethodVersion, Recipe, RecipeFault, RecipeFaultCode, Step } from "../contract.ts";
import { isMode, isPlaces } from "./figures.ts";
import { combinings } from "./states.ts";

// canon:xhchyn — Method version
export const methodVersions: readonly MethodVersion[] = Object.freeze(["bio-calc/1", "bio-calc/2"] as const);
export const methodVersion: MethodVersion = "bio-calc/1";

// canon:xkehs3 — A new kind of step is a change of method version
const OPS: readonly Step["op"][] = [
  "select",
  "count",
  "sum",
  "difference",
  "ratio",
  "share",
  "group",
  "span",
  "compare",
  "round",
  "join",
  "sort",
];
const TESTS = ["eq", "ne", "lt", "le", "gt", "ge", "in", "between"];
const SPAN_UNITS = ["days", "business days", "hours", "months", "years"];
const NAME = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

/** What a step's value is, for the steps after it: a ratio is a figure with its parts. */
export type Kind = "table" | "figure" | "ratio" | "comparison";

// Each op's form: its fields and what each holds. `ref:<kind>` names an input or an earlier step of that kind
// (`value` takes a figure or a ratio); a leading `?` marks a field that may be left out.
// canon:0fw818 — The grammar is closed, and any other step is refused by name
type Forms = { readonly [op in Step["op"]]: { readonly [field: string]: string } };
const FIRST: Forms = {
  select: { from: "ref:table", where: "conditions" },
  count: { from: "ref:table" },
  sum: { from: "ref:table", field: "field" },
  difference: { a: "ref:value", b: "ref:value" },
  ratio: { numerator: "ref:value", denominator: "ref:value", places: "?places", mode: "?mode" },
  share: { part: "ref:table", whole: "ref:table", field: "?field", places: "?places", mode: "?mode" },
  group: { from: "ref:table", by: "fields", measure: "measure" },
  span: { from: "ref:table", start: "field", end: "field", unit: "unit", into: "?field" },
  compare: { a: "ref:value", b: "ref:value" },
  round: { of: "ref:value", places: "places", mode: "mode" },
  join: { left: "ref:table", right: "ref:table", on: "on", space: "?field", crosswalk: "?crosswalk" },
  sort: { from: "ref:table", by: "field", order: "order" },
};
// canon:xkehs3 — A new kind of step is a change of method version
const FORMS: { readonly [version in MethodVersion]: Forms } = {
  "bio-calc/1": FIRST,
  "bio-calc/2": { ...FIRST, group: { from: "ref:table", by: "fields or none", over: "?over", measure: "combining" } },
};

export const PRODUCES: { readonly [op in Step["op"]]: Kind } = {
  select: "table",
  count: "figure",
  sum: "figure",
  difference: "figure",
  ratio: "ratio",
  share: "ratio",
  group: "table",
  span: "table",
  compare: "comparison",
  round: "figure",
  join: "table",
  sort: "table",
};

// Only a plain object is data: a class instance, a date or a regular expression is not.
export const plain = (v: unknown): v is { readonly [k: string]: unknown } =>
  v !== null &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
export const isFieldName = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 200;
const isLiteral = (v: unknown) => typeof v === "string" || typeof v === "boolean" || Number.isSafeInteger(v);

type Bad = (field: string | null) => void;

function checkConditions(where: unknown, bad: Bad): void {
  if (!Array.isArray(where) || !where.length) return bad("where");
  where.forEach((c: unknown, i) => {
    if (!plain(c)) return bad(`where[${i}]`);
    const extra = Object.keys(c).filter((k) => !["field", "test", "value"].includes(k));
    if (extra.length) return bad(`where[${i}].${extra[0]}`);
    if (!isFieldName(c.field)) bad(`where[${i}].field`);
    if (typeof c.test !== "string" || !TESTS.includes(c.test)) return bad(`where[${i}].test`);
    const v = c.value;
    const ok =
      c.test === "in"
        ? Array.isArray(v) && v.length > 0 && v.every(isLiteral)
        : c.test === "between"
          ? Array.isArray(v) && v.length === 2 && v.every(isLiteral)
          : isLiteral(v);
    if (!ok) bad(`where[${i}].value`);
  });
}

const keysAre = (v: { readonly [k: string]: unknown }, names: readonly string[]): boolean =>
  Object.keys(v).length === names.length && names.every((name) => Object.hasOwn(v, name));

/** Whether a value names a period to combine over: a unit, with its body for a fiscal year, or its two days. */
function isOver(v: unknown): boolean {
  if (!plain(v)) return false;
  if (v.unit === "named")
    return (
      keysAre(v, ["unit", "start", "end"]) &&
      typeof v.start === "string" &&
      typeof v.end === "string" &&
      !("refused" in namedPeriod(v.start, v.end))
    );
  if (v.unit === "fiscal_year") return keysAre(v, ["unit", "body"]) && typeof v.body === "string" && v.body !== "";
  return keysAre(v, ["unit"]) && (civilPeriodUnits as readonly unknown[]).includes(v.unit);
}

function checkCombining(v: unknown, bad: Bad, field: string): void {
  if (!plain(v) || !(v.op === "count" || (combinings as readonly unknown[]).includes(v.op))) return bad(field);
  const names = v.op === "count" ? [] : v.op === "average" ? ["field", "places", "mode"] : ["field"];
  for (const name of Object.keys(v)) if (name !== "op" && !names.includes(name)) bad(`${field}.${name}`);
  for (const name of names) checkShape(name, v[name], bad, `${field}.${name}`);
}

function checkShape(kind: string, v: unknown, bad: Bad, field: string): void {
  const optional = kind.startsWith("?");
  const k = optional ? kind.slice(1) : kind;
  if (v === undefined) return optional ? undefined : bad(field);
  switch (k) {
    case "field":
      return isFieldName(v) ? undefined : bad(field);
    case "fields":
      return Array.isArray(v) && v.length > 0 && v.every(isFieldName) ? undefined : bad(field);
    case "fields or none":
      return Array.isArray(v) && v.every(isFieldName) ? undefined : bad(field);
    case "over":
      return isOver(v) ? undefined : bad(field);
    case "combining":
      return checkCombining(v, bad, field);
    case "places":
      return isPlaces(v) ? undefined : bad(field);
    case "mode":
      return isMode(v) ? undefined : bad(field);
    case "unit":
      return typeof v === "string" && SPAN_UNITS.includes(v) ? undefined : bad(field);
    case "order":
      return v === "asc" || v === "desc" ? undefined : bad(field);
    case "conditions":
      return checkConditions(v, bad);
    case "measure":
      if (!plain(v) || !(v.op === "count" || v.op === "sum")) return bad(field);
      if (Object.keys(v).some((x) => !["op", "field"].includes(x))) return bad(field);
      if (v.op === "sum" ? !isFieldName(v.field) : v.field !== undefined) return bad(`${field}.field`);
      return undefined;
    case "on":
      return plain(v) && Object.keys(v).length === 2 && isFieldName(v.left) && isFieldName(v.right)
        ? undefined
        : bad(field);
    case "crosswalk":
      return plain(v) &&
        Object.keys(v).length === 3 &&
        typeof v.input === "string" &&
        isFieldName(v.left) &&
        isFieldName(v.right)
        ? undefined
        : bad(field);
    default:
      return bad(field);
  }
}

/** Not data: in a copy, where a value's reading would run code or failed. */
const NOT_DATA: unique symbol = Symbol("not data");

// A copy of a value made only of its own data: plain objects and arrays copied, every property read once through its
// descriptor, anything else kept as it is for the checks to refuse. An accessor, a cycle, or a proxy whose trap
// throws is copied as `NOT_DATA`, which no check accepts. A recipe is checked and evaluated as this copy, so nothing in
// it runs when it is read again.
function dataOf(v: unknown, seen: Set<object> = new Set()): unknown {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return NOT_DATA;
  try {
    const isArray = Array.isArray(v);
    if (!isArray && !plain(v)) return v;
    seen.add(v);
    const out: { [k: string]: unknown } | unknown[] = isArray ? [] : {};
    for (const k of Object.keys(v)) {
      const d = Object.getOwnPropertyDescriptor(v, k);
      const x = d && "value" in d ? dataOf(d.value, seen) : NOT_DATA;
      Object.defineProperty(out, k, { value: x, enumerable: true, writable: true, configurable: true });
    }
    seen.delete(v);
    return out;
  } catch {
    return NOT_DATA;
  }
}

// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
export function checkRecipe(
  given: unknown,
): { readonly ok: true; readonly recipe: Recipe } | { readonly ok: false; readonly errors: readonly RecipeFault[] } {
  const recipe = dataOf(given);
  const errors: RecipeFault[] = [];
  const err = (code: RecipeFaultCode, step: string | number | null, field: string | null) =>
    errors.push({ code, step, field });
  if (!plain(recipe)) return { ok: false, errors: [{ code: "recipe_invalid", step: null, field: null }] };
  for (const k of Object.keys(recipe))
    if (!["method", "inputs", "steps", "output"].includes(k)) err("recipe_invalid", null, k);
  const method = methodVersions.find((one) => one === recipe.method);
  if (method === undefined) err("method_unknown", null, "method");
  const kinds = new Map<string, Kind | "unknown">();
  if (!Array.isArray(recipe.inputs)) err("recipe_invalid", null, "inputs");
  else
    recipe.inputs.forEach((inp: unknown, i) => {
      const f = `inputs[${i}]`;
      if (!plain(inp) || Object.keys(inp).some((k) => !["name", "kind"].includes(k)))
        return err("recipe_invalid", null, f);
      if (typeof inp.name !== "string" || !NAME.test(inp.name)) return err("recipe_invalid", null, `${f}.name`);
      if (kinds.has(inp.name)) return err("recipe_invalid", null, `${f}.name`);
      if (inp.kind !== "table" && inp.kind !== "figure") return err("recipe_invalid", null, `${f}.kind`);
      kinds.set(inp.name, inp.kind);
    });
  // Each select's source, so a share's part is known to be a selection of its whole.
  const selections = new Map<string, unknown>();
  if (!Array.isArray(recipe.steps) || !recipe.steps.length) err("recipe_invalid", null, "steps");
  else
    recipe.steps.forEach((st: unknown, i) => {
      const label = plain(st) && typeof st.as === "string" ? st.as : i;
      const bad: Bad = (field) => err("recipe_invalid", label, field);
      if (!plain(st)) return bad(null);
      if (typeof st.op !== "string" || !OPS.includes(st.op as Step["op"])) {
        // The step's name is still defined, so the steps after it are not also refused for naming it.
        if (typeof st.as === "string" && NAME.test(st.as) && !kinds.has(st.as)) kinds.set(st.as, "unknown");
        return bad("op");
      }
      const op = st.op as Step["op"];
      const form = FORMS[method ?? methodVersion][op];
      for (const k of Object.keys(st)) if (k !== "op" && k !== "as" && !Object.hasOwn(form, k)) bad(k);
      for (const [field, kind] of Object.entries(form)) {
        if (!kind.startsWith("ref:")) {
          checkShape(kind, st[field], bad, field);
          continue;
        }
        const ref = st[field];
        if (typeof ref !== "string") {
          bad(field);
          continue;
        }
        const got = kinds.get(ref);
        if (got === undefined) {
          err("name_undefined", label, field);
          continue;
        }
        if (got === "unknown") continue;
        const want = kind.slice(4);
        if (want === "value" ? !(got === "figure" || got === "ratio") : got !== want) bad(field);
      }
      if (op === "join") {
        if (st.space === undefined && st.crosswalk === undefined) err("join_unkeyed", label, "space");
        else if (st.space !== undefined && st.crosswalk !== undefined) bad("crosswalk");
        else if (plain(st.crosswalk) && typeof st.crosswalk.input === "string") {
          const cw = kinds.get(st.crosswalk.input);
          if (cw === undefined) err("name_undefined", label, "crosswalk.input");
          else if (cw !== "table" && cw !== "unknown") bad("crosswalk.input");
        }
      }
      if (form["by"] === "fields or none" && Array.isArray(st.by)) {
        const measure = plain(st.measure) ? st.measure.op : undefined;
        const named = [...st.by, measure, ...(measure === "average" ? ["count"] : [])];
        // Neither no column at all, nor two of one name in the answer.
        if ((!st.by.length && st.over === undefined) || new Set(named).size !== named.length) bad("by");
      }
      if (op === "share" && typeof st.part === "string" && selections.get(st.part) !== st.whole) bad("part");
      if (typeof st.as !== "string" || !NAME.test(st.as)) return bad("as");
      if (kinds.has(st.as)) return bad("as");
      kinds.set(st.as, PRODUCES[op]);
      if (op === "select") selections.set(st.as, st.from);
    });
  if (typeof recipe.output !== "string") err("recipe_invalid", null, "output");
  else if (!kinds.has(recipe.output)) err("name_undefined", null, "output");
  return errors.length ? { ok: false, errors } : { ok: true, recipe: recipe as unknown as Recipe };
}
