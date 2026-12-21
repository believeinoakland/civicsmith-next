// Evaluating a checked recipe over its bound inputs. Nothing but the arguments is read: the same recipe and bindings
// give the same result. Every row a step cannot decide is set aside and named, never coerced and never read as zero.
import {
  compare as compareTimes,
  type DateTime,
  isCalendarDate,
  localDay,
  parseEdtf,
  span as spanTimes,
} from "@civicsmith/found-civil-time";
import type {
  Bindings,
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
} from "../contract.ts";
import { checkRecipe, isFieldName, type Kind, methodVersion, PRODUCES, plain } from "./check.ts";
import { compareDecimals } from "./decimal.ts";
import {
  add,
  divide,
  figureFault,
  isRefusal,
  isUndetermined,
  ratioDefault,
  relate,
  round,
  statedValue,
  subtract,
  undetermined,
} from "./figures.ts";
import { parseFigure } from "./parse.ts";
import {
  answerOf,
  type Cells,
  extendView,
  filterView,
  heldTable,
  joinView as joinViewOf,
  type ObjectRow,
  objectTable,
  orderView,
  Refused,
  type Row,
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

// ---- reading cells ----

type Cell = { readonly v: unknown } | Undetermined;

const empty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

// A figure as data: only its own fields, so what a cell or a parse carried besides (`ok`, `asRead`) is not kept.
function cleanFigure(f: { readonly [k: string]: unknown }): Figure {
  const out: { [k: string]: unknown } = {};
  for (const k of ["value", "low", "high", "sign", "precision", "approximate", "unit", "currency"])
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

/** A cell read as its field's type, or undetermined; never coerced. */
function readCell(field: TableField, raw: unknown): Cell {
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
      else if (typeof raw === "string") f = parseFigure(raw);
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
      return { v: d };
    }
  }
}

// A condition's literal read as its field's type, so a test compares like with like; `null` when it cannot be.
function readLiteral(field: TableField, lit: unknown): { readonly v: unknown } | null {
  let c: Cell;
  if (field.type === "number" || field.type === "integer")
    c = readCell({ ...field, type: "number" }, typeof lit === "number" ? String(lit) : lit);
  else if (field.type === "date" || field.type === "datetime")
    c = typeof lit === "string" ? readCell(field, lit) : undetermined("cell_mistyped");
  else if (field.type === "string") return typeof lit === "string" ? { v: lit } : null;
  else c = readCell(field, lit);
  return isUndetermined(c) ? null : c;
}

const sameDateTime = (a: DateTime, b: DateTime) =>
  a.value === b.value && a.precision === b.precision && a.zone === b.zone;

/** -1, 0 or 1, or undetermined, for two read values of one field type; a refusal stops the step. */
function order(type: FieldType, a: unknown, b: unknown, step: string): -1 | 0 | 1 | Undetermined {
  if (type === "number" || type === "integer") {
    const r = relate(a as Figure, b as Figure);
    if (isRefusal(r)) return stop("unit_mismatch", step);
    if (isUndetermined(r)) return r;
    return r === "lower" ? -1 : r === "higher" ? 1 : 0;
  }
  if (type === "date" || type === "datetime") {
    const x = a as DateTime;
    const y = b as DateTime;
    if (sameDateTime(x, y)) return 0;
    // Two whole days in one zone never overlap, so their calendar order is their order; civil time is asked the rest.
    if (x.precision === "day" && y.precision === "day" && x.zone === y.zone) return x.value < y.value ? -1 : 1;
    const r = compareTimes(x, y);
    if (r === "before") return -1;
    if (r === "after") return 1;
    return undetermined("time_undetermined");
  }
  // A string or a boolean is equal or not, never ordered: an ordering test on one is refused before this.
  return a === b ? 0 : 1;
}

function test(type: FieldType, op: string, cell: unknown, literal: unknown, step: string): boolean | Undetermined {
  const o = (b: unknown) => order(type, cell, b, step);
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

interface Entry {
  readonly kind: Kind;
  readonly value: Table | Figure | Ratio | Undetermined | Relation;
  /** Whether the table's rows are people, or derive from rows that are. */
  readonly people: boolean;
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
  people(...names: string[]): boolean;
}

interface Options {
  readonly resolveId?: (space: string, value: string) => string | null;
  readonly jurisdiction?: EvaluateOptions["jurisdiction"];
  readonly office?: EvaluateOptions["office"];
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
function totals(t: Table, fieldName: string, step: string, gid: readonly number[] | null, groups: number): Total[] {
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
  const refused: (EvaluationRefusalCode | undefined)[] = [];
  if (out.includes(undefined)) {
    const read = t.reader(fieldName);
    let i = 0;
    for (const row of t.scan()) {
      const g = groupOf(i);
      if (g >= 0 && out[g] === undefined && !refused[g]) {
        const c = readCell(f, read(row));
        const s = (set[g] ??= []);
        if (isUndetermined(c)) s.push({ row: i, why: c.why });
        else if (!s.length) {
          const prev = acc[g];
          const next = prev === undefined ? (c.v as Figure) : add(prev, c.v as Figure);
          if (isRefusal(next))
            refused[g] =
              (prev as Figure).currency !== (c.v as Figure).currency ? "sum_mixed_currency" : "unit_mismatch";
          else acc[g] = next;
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
    if (r) return stop(r, step);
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
const total = (t: Table, fieldName: string, step: string) => totals(t, fieldName, step, null, 1)[0] as Total;

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function ratioOf(num: Figure, den: Figure, places: number, mode: Rounding["mode"], step: string): Ratio {
  const value = divide(num, den, { places, mode });
  if (isRefusal(value)) return stop(value.code === "unit_mismatch" ? "unit_mismatch" : "recipe_invalid", step);
  return { numerator: num, denominator: den, value };
}

// The rows of `index` keyed by any of `keys`, ascending, each once.
function matches(index: Map<string, number[]>, keys: readonly string[]): readonly number[] {
  if (keys.length === 1) return index.get(keys[0] as string) ?? [];
  const js = new Set<number>();
  for (const k of keys) for (const j of index.get(k) ?? []) js.add(j);
  return [...js].sort((a, b) => a - b);
}

// A stable merge sort: ties keep their input order whatever the comparator leaves undecided.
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

type Run<S> = (st: S, env: Env, opts: Options) => Ran;
type Ops = { readonly [op in Step["op"]]: Run<Extract<Step, { op: op }>> };

const RUN: Ops = {
  select(st, env) {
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
    const kept: (number | Row)[] = [];
    const set: SetAside[] = [];
    let i = -1;
    rows: for (const row of t.scan()) {
      i += 1;
      let open: UndeterminedCode | null = null;
      for (const { c, field, read, literal } of conds) {
        const cell = readCell(field, read(row));
        if (isUndetermined(cell)) {
          open = open ?? cell.why;
          continue;
        }
        const r = test(field.type, c.test, cell.v, literal, st.as);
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
  sum(st, env) {
    const t = env.table(st.from);
    const r = total(t, st.field, st.as);
    return { kind: "figure", value: (r.u ?? r.v) as Figure | Undetermined, inputRows: t.size, setAside: r.rows };
  },
  difference(st, env) {
    const r = subtract(env.value(st.a), env.value(st.b));
    if (isRefusal(r)) return stop("unit_mismatch", st.as);
    return { kind: "figure", value: r, inputRows: null, setAside: [] };
  },
  ratio(st, env) {
    const value = ratioOf(
      env.value(st.numerator),
      env.value(st.denominator),
      st.places ?? ratioDefault.places,
      st.mode ?? ratioDefault.mode,
      st.as,
    );
    return { kind: "ratio", value, inputRows: null, setAside: [] };
  },
  share(st, env) {
    const part = env.table(st.part);
    const whole = env.table(st.whole);
    let num: Figure | Undetermined;
    let den: Figure | Undetermined;
    const set: SetAside[] = [];
    if (st.field === undefined) {
      num = countFigure(part.size);
      den = countFigure(whole.size);
    } else {
      const a = total(part, st.field, st.as);
      const b = total(whole, st.field, st.as);
      // The part's rows are rows of the whole: the whole's set-aside rows already name them.
      set.push(...b.rows);
      num = (a.u ?? a.v) as Figure | Undetermined;
      den = (b.u ?? b.v) as Figure | Undetermined;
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
  group(st, env) {
    const t = env.table(st.from);
    const by = st.by.map((n) => fieldOf(t, n, st.as));
    const reads = by.map((f) => t.reader(f.name));
    const keys = new Map<string, number>();
    const firsts: unknown[][] = [];
    const counts: number[] = [];
    const set: SetAside[] = [];
    const gid: number[] | null = st.measure.op === "sum" ? [] : null;
    let i = 0;
    for (const row of t.scan()) {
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
      gid && st.measure.op === "sum" && firsts.length ? totals(t, st.measure.field, st.as, gid, firsts.length) : null;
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
      const out: { [k: string]: unknown } = {};
      by.forEach((f, k) => {
        out[f.name] = cells[k];
      });
      out[measure.name] = m;
      return out;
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
    const spanOf = (row: Row): { readonly cell: Figure } | { readonly why: UndeterminedCode } => {
      const a = readCell(fs, ra(row));
      const b = readCell(fe, rb(row));
      if (isUndetermined(a)) return { why: a.why };
      if (isUndetermined(b)) return { why: b.why };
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
    if (isRefusal(r)) return stop("unit_mismatch", st.as);
    return { kind: "comparison", value: r, inputRows: null, setAside: [] };
  },
  round(st, env) {
    const r = round(env.value(st.of), { places: st.places, mode: st.mode });
    if (isRefusal(r)) return stop("recipe_invalid", st.as);
    return { kind: "figure", value: r, inputRows: null, setAside: [] };
  },
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  join(st, env, opts) {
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
    const streamed = L.streamed || R.streamed;
    const li: number[] = [];
    const rj: number[] = [];
    const rows: ObjectRow[] = [];
    const readLeft = L.reader(lf.name);
    let i = 0;
    for (const lrow of L.scan()) {
      const ks = keyCell(readLeft(lrow), "left");
      if (typeof ks === "string") set.push({ row: i, why: ks, side: "left" });
      else
        for (const m of matches(index, ks)) {
          if (streamed) {
            li.push(i);
            rj.push(m);
            continue;
          }
          const out: { [k: string]: unknown } = { ...(lrow as ObjectRow) };
          const rrow = (R.list as readonly ObjectRow[])[m] as ObjectRow;
          for (const f of R.fields) out[`${st.right}.${f.name}`] = rrow[f.name];
          rows.push(out);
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
  sort(st, env) {
    const t = env.table(st.from);
    const f = fieldOf(t, st.by, st.as);
    if (!QUANTITY_TYPES.includes(f.type) || f.composed === "other") stop("sort_not_quantity", st.as);
    if (f.composed === "combined_measure" && env.people(st.from)) stop("sort_not_quantity", st.as);
    const numeric = f.type === "number" || f.type === "integer";
    const read = t.reader(f.name);
    const set: SetAside[] = [];
    const keyed: { i: number; v: unknown }[] = [];
    let i = 0;
    for (const row of t.scan()) {
      const c = readCell(f, read(row));
      if (isUndetermined(c)) set.push({ row: i, why: c.why });
      else if (numeric && (c.v as Figure).precision === "range") set.push({ row: i, why: "range_unordered" });
      else keyed.push({ i, v: c.v });
      i += 1;
    }
    // Rows of one sort are of one unit and currency, or the sort is refused.
    if (numeric && keyed.length) {
      const first = keyed[0]?.v as Figure;
      for (const k of keyed) {
        const g = k.v as Figure;
        if (g.unit !== first.unit || g.currency !== first.currency) stop("unit_mismatch", st.as);
      }
    }
    const sign = st.order === "desc" ? -1 : 1;
    const cmp = (a: { v: unknown }, b: { v: unknown }) => {
      if (numeric) {
        const x = statedValue(a.v as Figure);
        const y = statedValue(b.v as Figure);
        return x && y ? sign * compareDecimals(x, y) : 0;
      }
      const o = order(f.type, a.v, b.v, st.as);
      // An undecided pair keeps its input order.
      return typeof o === "number" ? sign * o : 0;
    };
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
    for (const k of ["unit", "currency", "zone"])
      if (f[k] !== undefined && (typeof f[k] !== "string" || f[k] === "")) return false;
    // A zone the runtime does not know reads no date-time.
    if (typeof f.zone === "string" && typeof localDay("2000-01-01T00:00:00Z", f.zone) !== "string") return false;
    if (names.has(f.name)) return false;
    names.add(f.name);
  }
  return true;
}

function bindTable(v: unknown): Table | null {
  if (!plain(v) || !fieldsValid(v.fields)) return null;
  const fields = v.fields;
  if (Array.isArray(v.rows)) return v.rows.every(plain) ? objectTable(fields, v.rows as ObjectRow[]) : null;
  if (typeof v.rows !== "function") return null;
  const rows = v.rows as () => unknown;
  const size = streamSize(rows, fields.length);
  return size === null ? null : streamTable(fields, rows, size);
}

function refused(
  code: EvaluationRefusalCode,
  step: string | null,
  trace: readonly TraceStep[],
  errors?: EvaluationRefused["errors"],
): EvaluationRefused {
  return { ok: false, code, step, ...(errors && { errors }), trace };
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
  for (const inp of checked.recipe.inputs) {
    if (!Object.hasOwn(bound, inp.name)) return refused("input_unbound", null, []);
    const v = bound[inp.name];
    if (inp.kind === "figure") {
      if (figureFault(v)) return refused("input_invalid", null, []);
      env.set(inp.name, { kind: "figure", value: cleanFigure(v as { [k: string]: unknown }), people: false });
      continue;
    }
    const t = bindTable(v);
    if (!t) return refused("input_invalid", null, []);
    env.set(inp.name, { kind: "table", value: t, people: people.has(inp.name) });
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
    people: (...names) => names.some((n) => env.get(n)?.people === true),
  };
  const runOpts: Options = {
    ...(typeof opts.resolveId === "function" && { resolveId: opts.resolveId }),
    ...(opts.jurisdiction && { jurisdiction: opts.jurisdiction }),
    ...(opts.office !== undefined && { office: opts.office }),
  };
  const trace: TraceStep[] = [];
  let undeterminedRows = 0;
  for (const st of checked.recipe.steps) {
    let r: Ran;
    try {
      r = (RUN[st.op] as Run<Step>)(st, access, runOpts);
    } catch (e) {
      if (e instanceof Refused) return refused(e.code, e.step ?? st.as, trace);
      if (e instanceof InputUndetermined)
        r = { kind: PRODUCES[st.op], value: undetermined("input_undetermined"), inputRows: null, setAside: [] };
      else throw e;
    }
    // A table keeps the people of every table it was made from.
    const sources = [
      "from" in st ? st.from : undefined,
      "left" in st ? st.left : undefined,
      "right" in st ? st.right : undefined,
      "whole" in st ? st.whole : undefined,
    ].filter((x): x is string => typeof x === "string");
    env.set(st.as, { kind: r.kind, value: r.value, people: access.people(...sources) });
    undeterminedRows += r.setAside.length;
    const output: TraceStep["output"] =
      r.kind === "table" && !isUndetermined(r.value)
        ? { rows: (r.value as Table).size }
        : (r.value as TraceStep["output"]);
    trace.push({ step: st.as, op: st.op, inputRows: r.inputRows, output, setAside: r.setAside, method: methodVersion });
  }
  const out = env.get(checked.recipe.output) as Entry;
  const result =
    out.kind === "table" && !isUndetermined(out.value)
      ? (answerOf(out.value as Table) as unknown as TableInput)
      : (out.value as Figure | Ratio | Undetermined | Relation);
  return { ok: true, result, undeterminedRows, trace };
}
