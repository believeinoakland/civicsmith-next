// Evaluating a checked recipe over its bound inputs. Nothing but the arguments is read: the same recipe and bindings
// give the same result. Every row a step cannot decide is set aside and named, never coerced and never read as zero.
import {
  compare as compareTimes,
  type DateTime,
  isCalendarDate,
  localDay,
  parseEdtf,
  span as spanTimes,
  bounds as timeBounds,
} from "@civicsmith/found-civil-time";
import type {
  Bindings,
  Decimal,
  EvaluateOptions,
  Evaluation,
  EvaluationRefusalCode,
  EvaluationRefused,
  FieldType,
  Figure,
  Ratio,
  Recipe,
  Rounding,
  SetAside,
  Step,
  TableField,
  TableInput,
  TraceStep,
  Undetermined,
  UndeterminedCode,
  UnitAndCurrency,
  UnitMismatch,
} from "../contract.ts";
import { checkRecipe, isFieldName, type Kind, methodVersion, PRODUCES, plain } from "./check.ts";
import { compareDecimals, subDecimals } from "./decimal.ts";
import {
  add,
  divide,
  figureFault,
  isRefusal,
  isUndetermined,
  ratioDefault,
  readingOf,
  relate,
  round,
  subtract,
  undetermined,
  unitAndCurrency,
} from "./figures.ts";
import { type Marks, marksOf, numberText } from "./locale.ts";
import { parseFigure } from "./parse.ts";
import {
  answerOf,
  type Cells,
  counted,
  extendView,
  filterView,
  heldTable,
  joinView as joinViewOf,
  type ObjectRow,
  objectTable,
  orderView,
  Refused,
  type Row,
  type Spend,
  stop,
  streamSize,
  streamTable,
  type Table,
} from "./tables.ts";

export const fieldTypes: readonly FieldType[] = ["string", "number", "integer", "date", "datetime", "boolean"];

// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
const QUANTITY_TYPES: readonly FieldType[] = ["number", "integer", "date", "datetime"];

/** The fields whose values must agree across a sum of money facts, and the code each refuses with. */
export const sumRule: readonly (readonly [
  "kind" | "phase" | "stage" | "basis" | "currency" | "period",
  "sum_mixed_kind" | "sum_mixed_stage" | "sum_mixed_basis" | "sum_mixed_currency" | "sum_mixed_period",
])[] = [
  ["kind", "sum_mixed_kind"],
  ["phase", "sum_mixed_stage"],
  ["stage", "sum_mixed_stage"],
  ["basis", "sum_mixed_basis"],
  ["currency", "sum_mixed_currency"],
  ["period", "sum_mixed_period"],
];

type Relation = "lower" | "equal" | "higher";

type Operands = readonly [UnitAndCurrency, UnitAndCurrency];

// The two operands' units a refusal of arithmetic names, when it is a unit mismatch.
const operandsOf = (r: { readonly code: string }): Operands | undefined =>
  r.code === "unit_mismatch" ? (r as UnitMismatch).operands : undefined;

// ---- reading cells ----

type Cell = { readonly v: unknown } | Undetermined;

// A bound field's locale marks, worked out once when its table is bound and carried by the field (a symbol, so a
// renamed copy keeps them and nothing the caller reads shows them).
const MARKS: unique symbol = Symbol("marks");
type Field = TableField & { readonly [MARKS]?: Marks };

// A field as the caller declared it, without the marks it was bound with.
function declared(f: Field): TableField {
  if (!(MARKS in f)) return f;
  const { [MARKS]: _marks, ...rest } = f;
  return rest;
}

const empty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

// A figure as data: only its own fields, so what a cell or a parse carried besides (`ok`, `asRead`) is not kept.
function cleanFigure(f: { readonly [k: string]: unknown }): Figure {
  const out: { [k: string]: unknown } = {};
  for (const k of [
    "value",
    "low",
    "high",
    "sign",
    "precision",
    "lowPrecision",
    "highPrecision",
    "approximate",
    "unit",
    "currency",
  ])
    if (f[k] !== undefined) out[k] = f[k];
  return out as unknown as Figure;
}

const TIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

// Whether a date-time names a real moment at its precision; its zone was checked when the table was bound.
function realDateTime(d: DateTime): boolean {
  if (d.precision === "day") return isCalendarDate(d.value);
  if (d.precision === "edtf") return !("refused" in parseEdtf(d.value));
  const m = TIME.exec(d.value);
  if (!m || (d.precision === "second") !== (m[4] !== undefined)) return false;
  return isCalendarDate(m[1]) && Number(m[2]) < 24 && Number(m[3]) < 60 && Number(m[4] ?? 0) < 60;
}

function dateTime(s: string, zone: string): DateTime {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return { value: s, precision: "day", zone };
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return { value: s, precision: "minute", zone };
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s)) return { value: s, precision: "second", zone };
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s))
    return { value: s.slice(0, -1), precision: "second", zone: "UTC" };
  return { value: s, precision: "edtf", zone };
}

/** A cell read as its field's type, or undetermined; never coerced. A literal of a recipe is read in the grammar's
 *  own convention, never the field's locale. */
function readCell(field: Field, raw: unknown, literal = false): Cell {
  if (empty(raw)) return undetermined("cell_empty");
  switch (field.type) {
    case "string":
      return typeof raw === "string" ? { v: raw } : undetermined("cell_mistyped");
    case "boolean":
      if (raw === true || raw === "true") return { v: true };
      if (raw === false || raw === "false") return { v: false };
      return undetermined("cell_mistyped");
    case "number":
    case "integer": {
      let f: unknown;
      if (plain(raw)) f = raw;
      else if (typeof raw === "string") {
        const text = literal ? raw : numberText(raw, field[MARKS] ?? null);
        if (text === "locale_ambiguous") return undetermined("locale_ambiguous");
        if (text === null) return undetermined("cell_mistyped");
        f = parseFigure(text);
      }
      // A number that is not a safe whole number may already have lost digits: only text keeps a decimal exact.
      else if (typeof raw === "number" && Number.isSafeInteger(raw)) f = parseFigure(String(raw));
      else return undetermined("cell_mistyped");
      if (isRefusal(f) || figureFault(f)) return undetermined("cell_mistyped");
      const g = cleanFigure(f as { readonly [k: string]: unknown });
      if (field.type === "integer" && (g.precision === "range" || /\.\d*[1-9]/.test(g.value)))
        return undetermined("cell_mistyped");
      // canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
      if (g.unit !== undefined || g.currency !== undefined) return { v: g };
      return {
        v: {
          ...g,
          ...(field.unit !== undefined && { unit: field.unit }),
          ...(field.currency !== undefined && { currency: field.currency }),
        },
      };
    }
    default: {
      const zone = field.zone ?? "UTC";
      let d: DateTime;
      if (plain(raw) && typeof raw.value === "string" && typeof raw.precision === "string")
        d = {
          value: raw.value,
          precision: raw.precision as DateTime["precision"],
          zone: typeof raw.zone === "string" ? raw.zone : zone,
        };
      else if (typeof raw === "string") d = dateTime(raw, zone);
      else return undetermined("cell_mistyped");
      if (!["day", "minute", "second", "edtf"].includes(d.precision) || !realDateTime(d))
        return undetermined("cell_mistyped");
      // A date field holds dates: a cell with a time of day is a date-time, never read as a date.
      if (field.type === "date" && (d.precision === "minute" || d.precision === "second" || d.value.includes("T")))
        return undetermined("cell_mistyped");
      return { v: d };
    }
  }
}

// A condition's literal read as its field's type, so a test compares like with like; `null` when it cannot be.
function readLiteral(field: TableField, lit: unknown): { readonly v: unknown } | null {
  let c: Cell;
  if (field.type === "number" || field.type === "integer")
    c = readCell({ ...field, type: "number" }, typeof lit === "number" ? String(lit) : lit, true);
  else if (field.type === "date" || field.type === "datetime")
    c = typeof lit === "string" ? readCell(field, lit) : undetermined("cell_mistyped");
  else if (field.type === "string") return typeof lit === "string" ? { v: lit } : null;
  else c = readCell(field, lit);
  return isUndetermined(c) ? null : c;
}

const sameDateTime = (a: DateTime, b: DateTime) =>
  a.value === b.value && a.precision === b.precision && a.zone === b.zone;

/** -1, 0 or 1, or undetermined, for two read values of one field type; a refusal stops the step. */
function order(type: FieldType, a: unknown, b: unknown, step: string, spend: Spend): -1 | 0 | 1 | Undetermined {
  if (type === "number" || type === "integer") {
    const r = relate(a as Figure, b as Figure);
    if (isRefusal(r)) return stop("unit_mismatch", step, operandsOf(r));
    if (isUndetermined(r)) return r;
    return r === "lower" ? -1 : r === "higher" ? 1 : 0;
  }
  if (type === "date" || type === "datetime") {
    const x = a as DateTime;
    const y = b as DateTime;
    if (sameDateTime(x, y)) return 0;
    // Two whole days in one zone never overlap, so their calendar order is their order; civil time is asked the rest.
    if (x.precision === "day" && y.precision === "day" && x.zone === y.zone) return x.value < y.value ? -1 : 1;
    spend(CIVIL);
    const r = compareTimes(x, y);
    if (r === "before") return -1;
    if (r === "after") return 1;
    return undetermined("time_undetermined");
  }
  // A string or a boolean is equal or not, never ordered: an ordering test on one is refused before this.
  return a === b ? 0 : 1;
}

function test(
  type: FieldType,
  op: string,
  cell: unknown,
  literal: unknown,
  step: string,
  spend: Spend,
): boolean | Undetermined {
  const o = (b: unknown) => order(type, cell, b, step, spend);
  const settle = (x: -1 | 0 | 1 | Undetermined, pred: (x: number) => boolean) => (typeof x === "number" ? pred(x) : x);
  switch (op) {
    case "eq":
      return settle(o(literal), (x) => x === 0);
    case "ne":
      return settle(o(literal), (x) => x !== 0);
    case "lt":
      return settle(o(literal), (x) => x < 0);
    case "le":
      return settle(o(literal), (x) => x <= 0);
    case "gt":
      return settle(o(literal), (x) => x > 0);
    case "ge":
      return settle(o(literal), (x) => x >= 0);
    case "in": {
      let open: Undetermined | null = null;
      for (const l of literal as readonly unknown[]) {
        const x = o(l);
        if (x === 0) return true;
        if (typeof x !== "number") open = open ?? x;
      }
      return open ?? false;
    }
    default: {
      const [l0, l1] = literal as readonly [unknown, unknown];
      const lo = settle(o(l0), (x) => x >= 0);
      const hi = settle(o(l1), (x) => x <= 0);
      if (lo === false || hi === false) return false;
      if (lo === true && hi === true) return true;
      return lo === true ? hi : lo;
    }
  }
}

// ---- evaluating ----

/** What counts for as much as this many cells passed over: a row held, a joined pair or one set aside, and a cell read
 *  as a number or a date. */
const HEAVY = 64;
/** The same, of what civil time is asked: which instants a date covers, or how two stand. */
const CIVIL = 1024;
const weightOf = ({ type }: TableField): number => (type === "string" || type === "boolean" ? 1 : HEAVY);
const weightsOf = (fields: readonly TableField[]): number => fields.reduce((sum, one) => sum + weightOf(one), 0);
/** How many tables, each made from the one before, a bounded evaluation reads through: every one is a call deeper. */
const DEEP = 256;

interface Entry {
  readonly kind: Kind;
  readonly value: Table | Figure | Ratio | Undetermined | Relation;
  /** Whether the table's rows are people, or derive from rows that are. */
  readonly people: boolean;
  /** The rows the step set aside. */
  readonly setAside: readonly SetAside[];
}

interface Ran {
  readonly kind: Kind;
  readonly value: Table | Figure | Ratio | Undetermined | Relation;
  readonly inputRows: number | null;
  readonly setAside: readonly SetAside[];
}

/** A step whose input is undetermined: thrown by the reader, caught by the evaluation. */
class InputUndetermined {}

interface Env {
  table(name: string): Table;
  value(name: string): Figure;
  /** A table or a value, or undetermined, where a step answers an undetermined input with its parts. */
  tableOrNot(name: string): Table | Undetermined;
  valueOrNot(name: string): Figure | Undetermined;
  /** The rows a step set aside. */
  setAside(name: string): readonly SetAside[];
  people(...names: string[]): boolean;
}

interface Options {
  readonly resolveId?: (space: string, value: string) => string | null;
  readonly jurisdiction?: EvaluateOptions["jurisdiction"];
  readonly office?: EvaluateOptions["office"];
  readonly spend: Spend;
}

function fieldOf(table: Table, name: string, step: string): TableField {
  return table.fields.find((x) => x.name === name) ?? stop("recipe_invalid", step);
}

const countFigure = (n: number): Figure => ({ value: String(n), sign: "+", precision: "exact" });

interface Total {
  readonly v?: Figure;
  readonly u?: Undetermined;
  readonly rows: readonly SetAside[];
}

// The sum rule, then the exact totals of `fieldName` over each group's rows: row i is in group `gid[i]` (-1 for none),
// or every row in group 0 when `gid` is null. Two passes, as a total reads: the rule over all of a group's rows first,
// then its amounts. The first group, in group order, whose total is refused stops the step.
// canon:8amwgg — Arithmetic on a figure is exact decimal arithmetic, never floating point
function totals(
  t: Table,
  fieldName: string,
  step: string,
  gid: readonly number[] | null,
  groups: number,
  spend: Spend,
): Total[] {
  const f = fieldOf(t, fieldName, step);
  if (f.type !== "number" && f.type !== "integer") stop("recipe_invalid", step);
  const groupOf = gid ? (i: number) => gid[i] as number : () => 0;
  const rules = sumRule
    .filter(([name]) => t.fields.some((x) => x.name === name))
    .map(([name, code]) => ({ code, read: t.reader(name), seen: [] as string[][], blank: [] as number[][] }));
  if (rules.length) {
    let i = 0;
    for (const row of t.scan()) {
      const g = groupOf(i);
      if (g >= 0)
        for (const r of rules) {
          const v = r.read(row);
          if (empty(v)) (r.blank[g] ??= []).push(i);
          else {
            const seen = (r.seen[g] ??= []);
            if (seen.length < 2 && !seen.includes(String(v))) seen.push(String(v));
          }
        }
      i += 1;
    }
  }
  const out: (Total | { stop: EvaluationRefusalCode } | undefined)[] = Array.from({ length: groups }, () => undefined);
  for (let g = 0; g < groups; g++) {
    for (const r of rules) {
      const blank = r.blank[g] ?? [];
      if ((r.seen[g] ?? []).length > 1) {
        out[g] = { stop: r.code };
        break;
      }
      if (blank.length) {
        out[g] = {
          u: undetermined("total_undetermined"),
          rows: blank.map((row) => ({ row, why: "cell_empty" as const })),
        };
        break;
      }
    }
  }
  // An empty total is zero in the field's own unit and currency.
  const zero: Figure = {
    value: "0",
    sign: "+",
    precision: "exact",
    ...(f.unit !== undefined && { unit: f.unit }),
    ...(f.currency !== undefined && { currency: f.currency }),
  };
  const acc: (Figure | undefined)[] = [];
  const set: SetAside[][] = [];
  const refused: ({ readonly code: EvaluationRefusalCode; readonly operands?: Operands } | undefined)[] = [];
  if (out.includes(undefined)) {
    const read = t.reader(fieldName);
    let i = 0;
    for (const row of t.scan()) {
      const g = groupOf(i);
      if (g >= 0 && out[g] === undefined && !refused[g]) {
        spend(HEAVY);
        const c = readCell(f, read(row));
        const s = (set[g] ??= []);
        if (isUndetermined(c)) s.push({ row: i, why: c.why });
        else if (!s.length) {
          const prev = acc[g];
          const next = prev === undefined ? (c.v as Figure) : add(prev, c.v as Figure);
          if (isRefusal(next)) {
            // Two currencies of one unit are a mixed sum; a percentage beside an amount is no currency at all.
            // canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
            const p = prev as Figure;
            const n = c.v as Figure;
            const mixed = p.currency !== undefined && n.currency !== undefined && p.unit === n.unit;
            const operands = operandsOf(next);
            refused[g] = {
              code: mixed && p.currency !== n.currency ? "sum_mixed_currency" : "unit_mismatch",
              ...(operands && { operands }),
            };
          } else acc[g] = next;
        }
      }
      i += 1;
    }
  }
  const done: Total[] = [];
  for (let g = 0; g < groups; g++) {
    const o = out[g];
    if (o && "stop" in o) return stop(o.stop, step);
    const r = refused[g];
    if (r) return stop(r.code, step, r.operands);
    if (o) {
      done.push(o);
      continue;
    }
    const s = set[g] ?? [];
    // canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
    done.push(s.length ? { u: undetermined("total_undetermined"), rows: s } : { v: acc[g] ?? zero, rows: [] });
  }
  return done;
}
const total = (t: Table, fieldName: string, step: string, spend: Spend) =>
  totals(t, fieldName, step, null, 1, spend)[0] as Total;

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function ratioOf(num: Figure, den: Figure, places: number, mode: Rounding["mode"], step: string): Ratio {
  const value = divide(num, den, { places, mode });
  if (isRefusal(value))
    return stop(value.code === "unit_mismatch" ? "unit_mismatch" : "recipe_invalid", step, operandsOf(value));
  return { numerator: num, denominator: den, value };
}

// The rows of `index` keyed by any of `keys`, ascending, each once.
function matches(index: Map<string, number[]>, keys: readonly string[], spend: Spend): readonly number[] {
  if (keys.length === 1) return index.get(keys[0] as string) ?? [];
  const js = new Set<number>();
  for (const k of keys) {
    const at = index.get(k) ?? [];
    spend(1 + at.length);
    for (const j of at) js.add(j);
  }
  return [...js].sort((a, b) => a - b);
}

/** A row's value as an interval: its index, and its low and high bounds. */
interface Span<B> {
  readonly i: number;
  readonly lo: B;
  readonly hi: B;
}

// The instants a date-time covers, in milliseconds, or `null` when an end is open or unknown or civil time cannot read it.
function boundsOf(d: DateTime): { readonly lo: number; readonly hi: number } | null {
  const b = timeBounds(d);
  if ("refused" in b || b.earliest === null || b.latest === null) return null;
  const lo = instantMs(b.earliest);
  const hi = instantMs(b.latest);
  return Number.isFinite(lo) && Number.isFinite(hi) ? { lo, hi } : null;
}

// An instant as civil time writes it (`[-]YYYY-MM-DDTHH:MM:SSZ`, a year of four digits or more) in milliseconds since
// 1970, set field by field so a year before 100 is not read as one of the 1900s.
function instantMs(s: string): number {
  const m = /^(-?\d{4,})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/.exec(s);
  if (!m) return Number.NaN;
  const d = new Date(0);
  d.setUTCFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setUTCHours(Number(m[4]), Number(m[5]), Number(m[6]), 0);
  return d.getTime();
}

// The rows a sort sets aside: each whose interval meets another row's, not identical to it, that is no wider (closed
// intervals for figures, half-open ones, `open`, for instants). Of two values that may stand either side of each other,
// the vaguer is set aside and the more precise kept ("2020" beside 2020-06-01, a rounded figure beside an exact one);
// two as vague as each other both are. What is kept is then a set of values every pair of which is settled or
// identical. Pairs are found by scanning, in order of low bound, from each interval to those starting within it.
function undecidedSpans<B>(
  xs: readonly Span<B>[],
  by: (a: B, b: B) => number,
  wider: (a: Span<B>, b: Span<B>) => number,
  open: boolean,
  spend: Spend,
): Set<number> {
  const sorted = [...xs].sort((a, b) => by(a.lo, b.lo) || by(a.hi, b.hi));
  const distinct: { span: Span<B>; rows: number[]; aside: boolean }[] = [];
  for (const x of sorted) {
    const last = distinct[distinct.length - 1];
    if (last && by(last.span.lo, x.lo) === 0 && by(last.span.hi, x.hi) === 0) last.rows.push(x.i);
    else distinct.push({ span: x, rows: [x.i], aside: false });
  }
  const reaches = (hi: B, lo: B) => (open ? by(hi, lo) > 0 : by(hi, lo) >= 0);
  for (let j = 0; j < distinct.length; j++) {
    const a = distinct[j] as (typeof distinct)[number];
    for (let k = j + 1; k < distinct.length; k++) {
      const b = distinct[k] as (typeof distinct)[number];
      if (!reaches(a.span.hi, b.span.lo)) break;
      spend(1);
      const w = wider(a.span, b.span);
      if (w >= 0) a.aside = true;
      if (w <= 0) b.aside = true;
    }
  }
  const out = new Set<number>();
  for (const d of distinct) if (d.aside) for (const r of d.rows) out.add(r);
  return out;
}

// A stable merge sort: ties keep their input order.
function mergeSort<T>(xs: readonly T[], cmp: (a: T, b: T) => number): T[] {
  if (xs.length < 2) return xs.slice();
  const mid = xs.length >> 1;
  const a = mergeSort(xs.slice(0, mid), cmp);
  const b = mergeSort(xs.slice(mid), cmp);
  const out: T[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) out.push(cmp(b[j] as T, a[i] as T) < 0 ? (b[j++] as T) : (a[i++] as T));
  return out.concat(a.slice(i), b.slice(j));
}

// A key for a group's cells: canonical (object keys sorted), so equal cells key alike.
function groupKey(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(groupKey).join(",")}]`;
  if (v !== null && typeof v === "object") {
    const o = v as { readonly [k: string]: unknown };
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${groupKey(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

/** What counting the business days between two dates costs: the days between them, each looked up, and the calendar,
 *  read again each time. */
function daysAsked(jurisdiction: EvaluateOptions["jurisdiction"]): (a: DateTime, b: DateTime) => number {
  const holidays: unknown = jurisdiction?.view.holidays;
  const years = Array.isArray(holidays) ? (holidays as readonly { readonly days?: unknown }[]) : [];
  const read = years.reduce(
    (most, one) => Math.max(most, Array.isArray(one?.days) ? one.days.length : 0),
    years.length,
  );
  const dayOf = ({ value }: DateTime): number => {
    const day = Date.parse(value.slice(0, 10));
    return Number.isNaN(day) ? Number.parseInt(value, 10) * 366 : day / 86_400_000;
  };
  return (a, b) => {
    const between = Math.abs(dayOf(a) - dayOf(b));
    return read + (Number.isFinite(between) ? Math.ceil(between) : 0);
  };
}

type Run<S> = (st: S, env: Env, opts: Options) => Ran;
type Ops = { readonly [op in Step["op"]]: Run<Extract<Step, { op: op }>> };

const RUN: Ops = {
  select(st, env, { spend }) {
    const t = env.table(st.from);
    const conds = st.where.map((c) => {
      const field = fieldOf(t, c.field, st.as);
      if (["lt", "le", "gt", "ge", "between"].includes(c.test) && !QUANTITY_TYPES.includes(field.type))
        stop("recipe_invalid", st.as);
      const many = c.test === "in" || c.test === "between";
      const lits = (many ? (c.value as readonly unknown[]) : [c.value]).map((l) => readLiteral(field, l));
      if (lits.some((l) => l === null)) stop("recipe_invalid", st.as);
      const vs = lits.map((l) => (l as { v: unknown }).v);
      return { c, field, read: t.reader(c.field), literal: many ? vs : vs[0] };
    });
    // Each literal of a condition may be compared with every row.
    const compared = conds.reduce(
      (sum, { field, literal }) => sum + weightOf(field) + (Array.isArray(literal) ? literal.length : 1),
      0,
    );
    const kept: (number | Row)[] = [];
    const set: SetAside[] = [];
    let i = -1;
    rows: for (const row of t.scan()) {
      i += 1;
      spend(compared);
      let open: UndeterminedCode | null = null;
      for (const { c, field, read, literal } of conds) {
        const cell = readCell(field, read(row));
        if (isUndetermined(cell)) {
          open = open ?? cell.why;
          continue;
        }
        const r = test(field.type, c.test, cell.v, literal, st.as, spend);
        if (r === false) continue rows;
        if (r !== true) open = open ?? "condition_undecided";
      }
      if (open) set.push({ row: i, why: open });
      else kept.push(t.streamed ? i : row);
    }
    return {
      kind: "table",
      value: t.streamed ? filterView(t, kept as number[]) : objectTable(t.fields, kept as ObjectRow[]),
      inputRows: t.size,
      setAside: set,
    };
  },
  count(st, env) {
    const t = env.table(st.from);
    return { kind: "figure", value: countFigure(t.size), inputRows: t.size, setAside: [] };
  },
  sum(st, env, { spend }) {
    const t = env.table(st.from);
    const r = total(t, st.field, st.as, spend);
    return { kind: "figure", value: (r.u ?? r.v) as Figure | Undetermined, inputRows: t.size, setAside: r.rows };
  },
  difference(st, env) {
    const r = subtract(env.value(st.a), env.value(st.b));
    if (isRefusal(r)) return stop("unit_mismatch", st.as, operandsOf(r));
    return { kind: "figure", value: r, inputRows: null, setAside: [] };
  },
  // canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
  ratio(st, env) {
    const num = env.valueOrNot(st.numerator);
    const den = env.valueOrNot(st.denominator);
    const value =
      isUndetermined(num) || isUndetermined(den)
        ? { numerator: num, denominator: den, value: undetermined("input_undetermined") }
        : ratioOf(num, den, st.places ?? ratioDefault.places, st.mode ?? ratioDefault.mode, st.as);
    return { kind: "ratio", value, inputRows: null, setAside: [] };
  },
  // canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  share(st, env, { spend }) {
    const part = env.tableOrNot(st.part);
    const whole = env.tableOrNot(st.whole);
    if (isUndetermined(part) || isUndetermined(whole)) {
      const u = undetermined("input_undetermined");
      return {
        kind: "ratio",
        value: { numerator: u, denominator: u, value: u },
        inputRows: isUndetermined(whole) ? null : whole.size,
        setAside: [],
      };
    }
    let num: Figure | Undetermined;
    let den: Figure | Undetermined;
    const set: SetAside[] = [];
    // The rows of the whole the part's select could not decide may be in the part or not: its total is undetermined,
    // never the total of the rows it kept.
    const undecided = env.setAside(st.part);
    if (st.field === undefined) {
      num = countFigure(part.size);
      den = countFigure(whole.size);
    } else {
      const a = total(part, st.field, st.as, spend);
      const b = total(whole, st.field, st.as, spend);
      // The part's rows are rows of the whole: the whole's set-aside rows already name them.
      set.push(...b.rows);
      num = (a.u ?? a.v) as Figure | Undetermined;
      den = (b.u ?? b.v) as Figure | Undetermined;
    }
    if (undecided.length) {
      num = undetermined("total_undetermined");
      const named = new Set(set.map((x) => x.row));
      for (const x of undecided) if (!named.has(x.row)) set.push(x);
      set.sort((x, y) => x.row - y.row);
    }
    if (isUndetermined(num) || isUndetermined(den))
      return {
        kind: "ratio",
        value: { numerator: num, denominator: den, value: undetermined("total_undetermined") },
        inputRows: whole.size,
        setAside: set,
      };
    const value = ratioOf(num, den, st.places ?? ratioDefault.places, st.mode ?? ratioDefault.mode, st.as);
    return { kind: "ratio", value, inputRows: whole.size, setAside: set };
  },
  group(st, env, { spend }) {
    const t = env.table(st.from);
    const by = st.by.map((n) => fieldOf(t, n, st.as));
    const weight = weightsOf(by);
    const reads = by.map((f) => t.reader(f.name));
    const keys = new Map<string, number>();
    const firsts: unknown[][] = [];
    const counts: number[] = [];
    const set: SetAside[] = [];
    const gid: number[] | null = st.measure.op === "sum" ? [] : null;
    let i = 0;
    for (const row of t.scan()) {
      spend(weight);
      const cells = by.map((f, k) => readCell(f, (reads[k] as (r: Row) => unknown)(row)));
      const open = cells.find(isUndetermined);
      let g = -1;
      if (open) set.push({ row: i, why: open.why });
      else {
        const key = groupKey(cells.map((c) => (c as { v: unknown }).v));
        const known = keys.get(key);
        if (known === undefined) {
          g = firsts.length;
          keys.set(key, g);
          firsts.push(reads.map((read) => read(row)));
          counts.push(0);
        } else g = known;
        counts[g] = (counts[g] as number) + 1;
      }
      if (gid) gid.push(g);
      i += 1;
    }
    let measure: TableField;
    if (st.measure.op === "count") measure = { name: "count", type: "integer" };
    else {
      const sf = fieldOf(t, st.measure.field, st.as);
      measure = {
        name: "sum",
        type: "number",
        ...(sf.unit !== undefined && { unit: sf.unit }),
        ...(sf.currency !== undefined && { currency: sf.currency }),
      };
    }
    const sums =
      gid && st.measure.op === "sum" && firsts.length
        ? totals(t, st.measure.field, st.as, gid, firsts.length, spend)
        : null;
    const rows = firsts.map((cells, g) => {
      let m: unknown;
      if (!sums) m = String(counts[g]);
      else {
        const s = sums[g] as Total;
        if (s.u) {
          m = null;
          set.push(...s.rows);
        } else m = s.v;
      }
      if (t.streamed) return [...cells, m];
      // Each cell an own property, whatever its field is named (`__proto__` included).
      return Object.fromEntries([...by.map((f, k) => [f.name, cells[k]] as const), [measure.name, m]]);
    });
    const fields = [...by, measure];
    return {
      kind: "table",
      value: t.streamed ? heldTable(fields, rows as Cells[]) : objectTable(fields, rows as ObjectRow[]),
      inputRows: t.size,
      setAside: set.sort((a, b) => a.row - b.row),
    };
  },
  span(st, env, opts) {
    const t = env.table(st.from);
    const fs = fieldOf(t, st.start, st.as);
    const fe = fieldOf(t, st.end, st.as);
    for (const f of [fs, fe]) if (f.type !== "date" && f.type !== "datetime") stop("recipe_invalid", st.as);
    const into = st.into ?? st.as;
    if (t.fields.some((f) => f.name === into)) stop("recipe_invalid", st.as);
    const ra = t.reader(fs.name);
    const rb = t.reader(fe.name);
    // A row's span as a cell, or why not; pure, so a view over a streamed table computes it again on each pass.
    const days = st.unit === "business days" ? daysAsked(opts.jurisdiction) : null;
    const spanOf = (row: Row): { readonly cell: Figure } | { readonly why: UndeterminedCode } => {
      opts.spend(CIVIL);
      const a = readCell(fs, ra(row));
      const b = readCell(fe, rb(row));
      if (isUndetermined(a)) return { why: a.why };
      if (isUndetermined(b)) return { why: b.why };
      if (days !== null) opts.spend(days(a.v as DateTime, b.v as DateTime));
      const r = spanTimes(a.v as DateTime, b.v as DateTime, {
        unit: st.unit,
        jurisdiction: opts.jurisdiction ?? null,
        office: opts.office ?? null,
      });
      if (!("min" in r)) return { why: "time_undetermined" };
      return {
        cell:
          r.min === r.max
            ? { value: String(Math.abs(r.min)), sign: r.min < 0 ? "-" : "+", precision: "exact", unit: st.unit }
            : {
                low: String(r.min),
                high: String(r.max),
                sign: r.min < 0 ? "-" : "+",
                precision: "range",
                unit: st.unit,
              },
      };
    };
    const field: TableField = { name: into, type: "number", unit: st.unit };
    const set: SetAside[] = [];
    const rows: ObjectRow[] = [];
    let i = 0;
    for (const row of t.scan()) {
      const s = spanOf(row);
      if ("why" in s) set.push({ row: i, why: s.why });
      if (!t.streamed) rows.push({ ...(row as ObjectRow), [into]: "why" in s ? null : s.cell });
      i += 1;
    }
    const value = t.streamed
      ? extendView(t, field, (row) => {
          const s = spanOf(row);
          return "why" in s ? null : s.cell;
        })
      : objectTable([...t.fields, field], rows);
    return { kind: "table", value, inputRows: t.size, setAside: set };
  },
  // canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
  compare(st, env) {
    const r = relate(env.value(st.a), env.value(st.b));
    if (isRefusal(r)) return stop("unit_mismatch", st.as, operandsOf(r));
    return { kind: "comparison", value: r, inputRows: null, setAside: [] };
  },
  round(st, env) {
    const r = round(env.value(st.of), { places: st.places, mode: st.mode });
    if (isRefusal(r)) return stop("recipe_invalid", st.as);
    return { kind: "figure", value: r, inputRows: null, setAside: [] };
  },
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  join(st, env, opts) {
    const { spend } = opts;
    const L = env.table(st.left);
    const R = env.table(st.right);
    const lf = fieldOf(L, st.on.left, st.as);
    const rf = fieldOf(R, st.on.right, st.as);
    const set: SetAside[] = [];
    // A key is a cell as the resolver or the crosswalk gives it, never the cell itself.
    let keyOf: (v: string, side: "left" | "right") => readonly string[] | UndeterminedCode;
    if (st.space !== undefined) {
      const space = st.space;
      const resolve = opts.resolveId;
      if (typeof resolve !== "function")
        return {
          kind: "table",
          value: undetermined("resolver_absent"),
          inputRows: L.size + R.size,
          setAside: set,
        };
      keyOf = (v) => {
        let k: unknown;
        try {
          k = resolve(space, v);
        } catch {
          return "identifier_unresolved";
        }
        return typeof k === "string" && k ? [k] : "identifier_unresolved";
      };
    } else {
      const cwStep = st.crosswalk as { readonly input: string; readonly left: string; readonly right: string };
      const cw = env.table(cwStep.input);
      const readL = cw.reader(fieldOf(cw, cwStep.left, st.as).name);
      const readR = cw.reader(fieldOf(cw, cwStep.right, st.as).name);
      const pairs = new Map<string, string[]>();
      for (const row of cw.scan()) {
        const a0 = readL(row);
        const b0 = readR(row);
        if (empty(a0) || empty(b0)) continue;
        const a = String(a0);
        const list = pairs.get(a) ?? [];
        list.push(String(b0));
        pairs.set(a, list);
      }
      keyOf = (v, side) => (side === "right" ? [v] : (pairs.get(v) ?? "crosswalk_unmatched"));
    }
    const keyCell = (v: unknown, side: "left" | "right"): readonly string[] | UndeterminedCode => {
      if (empty(v)) return "cell_empty";
      if (typeof v === "string") return keyOf(v, side);
      if (typeof v === "number" || typeof v === "boolean") return keyOf(String(v), side);
      return "cell_mistyped";
    };
    // The right side's keys, as an index from key to its rows in order.
    const index = new Map<string, number[]>();
    const readRight = R.reader(rf.name);
    const rightAside: SetAside[] = [];
    let j = 0;
    for (const row of R.scan()) {
      const k = keyCell(readRight(row), "right");
      if (typeof k === "string") rightAside.push({ row: j, why: k, side: "right" });
      else
        for (const key of k) {
          const js = index.get(key);
          if (!js) index.set(key, [j]);
          else if (js[js.length - 1] !== j) js.push(j);
        }
      j += 1;
    }
    const fields = [...L.fields, ...R.fields.map((f) => ({ ...f, name: `${st.right}.${f.name}` }))];
    // A right field named as a left one already is would overwrite its cells: the join is refused, never coerced.
    if (new Set(fields.map((f) => f.name)).size !== fields.length) stop("recipe_invalid", st.as);
    const streamed = L.streamed || R.streamed;
    // A row made is held as well as read.
    const made = fields.length + HEAVY;
    const li: number[] = [];
    const rj: number[] = [];
    const rows: ObjectRow[] = [];
    const readLeft = L.reader(lf.name);
    let i = 0;
    for (const lrow of L.scan()) {
      const ks = keyCell(readLeft(lrow), "left");
      if (typeof ks === "string") set.push({ row: i, why: ks, side: "left" });
      else
        for (const m of matches(index, ks, spend)) {
          spend(made);
          if (streamed) {
            li.push(i);
            rj.push(m);
            continue;
          }
          const rrow = (R.list as readonly ObjectRow[])[m] as ObjectRow;
          const readR = R.reader;
          rows.push(
            Object.fromEntries([
              ...Object.entries(lrow as ObjectRow),
              ...R.fields.map((f) => [`${st.right}.${f.name}`, readR(f.name)(rrow)] as const),
            ]),
          );
        }
      i += 1;
    }
    set.push(...rightAside);
    return {
      kind: "table",
      value: streamed ? joinViewOf(L, R, fields, li, rj) : objectTable(fields, rows),
      inputRows: L.size + R.size,
      setAside: set,
    };
  },
  // canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
  sort(st, env, { spend }) {
    const t = env.table(st.from);
    const f = fieldOf(t, st.by, st.as);
    if (!QUANTITY_TYPES.includes(f.type) || f.composed === "other") stop("sort_not_quantity", st.as);
    if (f.composed === "combined_measure" && env.people(st.from)) stop("sort_not_quantity", st.as);
    const numeric = f.type === "number" || f.type === "integer";
    const read = t.reader(f.name);
    const set: SetAside[] = [];
    // Each row's value as the interval it may stand for: a figure's reading (closed), or the instants a date covers
    // (from its first to the first after it).
    const spans: Span<Decimal | number>[] = [];
    const units: Figure[] = [];
    let i = 0;
    for (const row of t.scan()) {
      spend(HEAVY);
      const c = readCell(f, read(row));
      if (isUndetermined(c)) set.push({ row: i, why: c.why });
      else if (numeric) {
        const g = c.v as Figure;
        if (g.precision === "range") set.push({ row: i, why: "range_unordered" });
        else if (g.precision === "approximate") set.push({ row: i, why: "approximate_unsettled" });
        else {
          const r = readingOf(g);
          spans.push({ i, lo: r.lo, hi: r.hi });
          units.push(g);
        }
      } else {
        spend(CIVIL);
        const b = boundsOf(c.v as DateTime);
        if (b === null) set.push({ row: i, why: "time_undetermined" });
        else spans.push({ i, ...b });
      }
      i += 1;
    }
    // Rows of one sort are of one unit and currency, or the sort is refused.
    const first = units[0];
    const other = first && units.find((g) => g.unit !== first.unit || g.currency !== first.currency);
    if (first && other) stop("unit_mismatch", st.as, [unitAndCurrency(first), unitAndCurrency(other)]);
    // A row whose value may stand on either side of another's is set aside, so the rows ordered are ordered by a
    // relation every pair of them settles: two rows of one value are a tie, kept in input order.
    type B = Decimal | number;
    const by = (numeric ? compareDecimals : (a: number, b: number) => a - b) as (a: B, b: B) => number;
    const width = (x: Span<B>): B =>
      numeric ? subDecimals(x.hi as Decimal, x.lo as Decimal) : (x.hi as number) - (x.lo as number);
    const open = undecidedSpans(spans, by, (a, b) => by(width(a), width(b)), !numeric, spend);
    const keyed = spans.filter((x) => {
      if (!open.has(x.i)) return true;
      set.push({ row: x.i, why: numeric ? "readings_overlap" : "time_undetermined" });
      return false;
    });
    set.sort((a, b) => a.row - b.row);
    const sign = st.order === "desc" ? -1 : 1;
    const cmp = (a: Span<B>, b: Span<B>) => sign * by(a.lo, b.lo);
    const perm = mergeSort(keyed, cmp).map((x) => x.i);
    return {
      kind: "table",
      value: t.streamed
        ? orderView(t, perm)
        : objectTable(
            t.fields,
            perm.map((k) => (t.list as readonly ObjectRow[])[k] as ObjectRow),
          ),
      inputRows: t.size,
      setAside: set,
    };
  },
};

// ---- binding ----

const COMPOSED = ["combined_measure", "other"];

// Whether a value is a table input whose fields are declared well; its rows are read later.
function fieldsValid(fields: unknown): fields is readonly TableField[] {
  if (!Array.isArray(fields)) return false;
  const names = new Set<string>();
  for (const f of fields) {
    if (!plain(f) || !isFieldName(f.name) || !fieldTypes.includes(f.type as FieldType)) return false;
    if (f.composed !== undefined && !COMPOSED.includes(f.composed as string)) return false;
    for (const k of ["unit", "currency", "locale", "zone"])
      if (f[k] !== undefined && (typeof f[k] !== "string" || f[k] === "")) return false;
    if (typeof f.locale === "string" && marksOf(f.locale) === null) return false;
    // A zone the runtime does not know reads no date-time.
    if (typeof f.zone === "string" && typeof localDay("2000-01-01T00:00:00Z", f.zone) !== "string") return false;
    if (names.has(f.name)) return false;
    names.add(f.name);
  }
  return true;
}

function bindTable(v: unknown, spend: Spend | null): Table | null {
  if (!plain(v) || !fieldsValid(v.fields)) return null;
  const fields = v.fields.map(
    (f): Field => (f.locale === undefined ? f : { ...f, [MARKS]: marksOf(f.locale) as Marks }),
  );
  if (Array.isArray(v.rows)) return v.rows.every(plain) ? objectTable(fields, v.rows as ObjectRow[]) : null;
  if (typeof v.rows !== "function") return null;
  const rows = v.rows as () => unknown;
  const size = streamSize(rows, fields.length);
  return size === null ? null : streamTable(fields, rows, size, spend);
}

function refused(
  code: EvaluationRefusalCode,
  step: string | null,
  trace: readonly TraceStep[],
  errors?: EvaluationRefused["errors"],
  operands?: Operands,
): EvaluationRefused {
  return { ok: false, code, step, ...(errors && { errors }), ...(operands && { operands }), trace };
}

// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
export function evaluate(recipe: Recipe, bindings: Bindings, options: EvaluateOptions): Evaluation | EvaluationRefused {
  const checked = checkRecipe(recipe);
  if (!checked.ok)
    return refused((checked.errors[0] as { code: EvaluationRefusalCode }).code, null, [], checked.errors);
  const bound: { readonly [k: string]: unknown } = plain(bindings) ? bindings : {};
  const opts: EvaluateOptions = plain(options) ? options : {};
  const people = new Set(Array.isArray(opts.peopleInputs) ? opts.peopleInputs : []);
  const env = new Map<string, Entry>();
  const { cells } = opts;
  let left = cells ?? Number.POSITIVE_INFINITY;
  const spend: Spend = (n) => {
    left -= n;
    if (left < 0) stop("work_over_bound");
  };
  const depths = new Map<string, number>();
  for (const inp of checked.recipe.inputs) {
    if (!Object.hasOwn(bound, inp.name)) return refused("input_unbound", null, []);
    const v = bound[inp.name];
    if (inp.kind === "figure") {
      if (figureFault(v)) return refused("input_invalid", null, []);
      env.set(inp.name, {
        kind: "figure",
        value: cleanFigure(v as { [k: string]: unknown }),
        people: false,
        setAside: [],
      });
      continue;
    }
    const t = bindTable(v, cells === undefined ? null : spend);
    if (!t) return refused("input_invalid", null, []);
    left -= t.size * (1 + t.fields.length);
    if (left < 0) return refused("work_over_bound", null, []);
    env.set(inp.name, { kind: "table", value: t, people: people.has(inp.name), setAside: [] });
  }
  const access: Env = {
    table: (n) => {
      const x = env.get(n) as Entry;
      if (isUndetermined(x.value)) throw new InputUndetermined();
      return x.value as Table;
    },
    value: (n) => {
      const x = env.get(n) as Entry;
      // A ratio is read by its value.
      const v = x.kind === "ratio" && !isUndetermined(x.value) ? (x.value as Ratio).value : x.value;
      if (isUndetermined(v)) throw new InputUndetermined();
      return v as Figure;
    },
    tableOrNot: (n) => (env.get(n) as Entry).value as Table | Undetermined,
    valueOrNot: (n) => {
      const x = env.get(n) as Entry;
      return (x.kind === "ratio" && !isUndetermined(x.value) ? (x.value as Ratio).value : x.value) as
        | Figure
        | Undetermined;
    },
    setAside: (n) => (env.get(n) as Entry).setAside,
    people: (...names) => names.some((n) => env.get(n)?.people === true),
  };
  const runOpts: Options = {
    ...(typeof opts.resolveId === "function" && { resolveId: opts.resolveId }),
    ...(opts.jurisdiction && { jurisdiction: opts.jurisdiction }),
    ...(opts.office !== undefined && { office: opts.office }),
    spend,
  };
  const trace: TraceStep[] = [];
  let undeterminedRows = 0;
  for (const st of checked.recipe.steps) {
    let r: Ran;
    const sources = [
      "from" in st ? st.from : undefined,
      "left" in st ? st.left : undefined,
      "right" in st ? st.right : undefined,
      "whole" in st ? st.whole : undefined,
    ].filter((x): x is string => typeof x === "string");
    try {
      r = (RUN[st.op] as Run<Step>)(st, access, runOpts);
      spend(1 + HEAVY * r.setAside.length);
      if (cells !== undefined && r.kind === "table" && !isUndetermined(r.value)) {
        const depth = 1 + Math.max(0, ...sources.map((name) => depths.get(name) ?? 0));
        if (depth > DEEP) stop("work_over_bound");
        depths.set(st.as, depth);
        r = { ...r, value: counted(r.value as Table, spend) };
        // The answer is read once more by whoever asked: here first, so that the reading is within the bound too.
        if (st.as === checked.recipe.output) for (const _ of (r.value as Table).scan());
      }
    } catch (e) {
      if (e instanceof Refused) return refused(e.code, e.step ?? st.as, trace, undefined, e.operands);
      if (e instanceof InputUndetermined)
        r = { kind: PRODUCES[st.op], value: undetermined("input_undetermined"), inputRows: null, setAside: [] };
      else throw e;
    }
    // A table keeps the people of every table it was made from.
    env.set(st.as, { kind: r.kind, value: r.value, people: access.people(...sources), setAside: r.setAside });
    undeterminedRows += r.setAside.length;
    const output: TraceStep["output"] =
      r.kind === "table" && !isUndetermined(r.value)
        ? { rows: (r.value as Table).size }
        : (r.value as TraceStep["output"]);
    trace.push({ step: st.as, op: st.op, inputRows: r.inputRows, output, setAside: r.setAside, method: methodVersion });
  }
  left = Number.POSITIVE_INFINITY;
  const out = env.get(checked.recipe.output) as Entry;
  const result =
    out.kind === "table" && !isUndetermined(out.value)
      ? (answerOf(out.value as Table, declared) as unknown as TableInput)
      : (out.value as Figure | Ratio | Undetermined | Relation);
  return { ok: true, result, undeterminedRows, trace };
}
