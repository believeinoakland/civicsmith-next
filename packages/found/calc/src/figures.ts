// Figures worked on as intervals of exact decimals. A figure is read into `[lo, hi]` with its precision, worked on,
// and written back; a rounded one stands for half its printed unit either side only where it is compared.
import type {
  Decimal,
  Figure,
  FigureFault,
  FigureInvalid,
  FigureReading,
  Precision,
  Rounding,
  RoundingUnstated,
  Undetermined,
  UndeterminedCode,
  UnitMismatch,
} from "../contract.ts";
import {
  addDecimals,
  compareDecimals,
  decimalText,
  divDecimals,
  maxDecimal,
  minDecimal,
  mk,
  mulDecimals,
  negDecimal,
  parseDecimal,
  pow10,
  roundDecimal,
  subDecimals,
} from "./decimal.ts";

const UNSIGNED = /^\d+(?:\.\d+)?$/;
const SIGNED = /^-?\d+(?:\.\d+)?$/;
const PRECISIONS: readonly Precision[] = ["exact", "rounded", "approximate", "range"];
const MODES: readonly Rounding["mode"][] = ["half_even", "half_up", "down", "up"];
const MAX_PLACES = 64;

export const ratioDefault = { places: 12, mode: "half_even" } as const;

export const undetermined = (why: UndeterminedCode): Undetermined => ({ undetermined: true, why });
export const figureInvalid = (fault: FigureFault): FigureInvalid => ({ ok: false, code: "figure_invalid", fault });
const unitMismatch: UnitMismatch = { ok: false, code: "unit_mismatch" };
const roundingUnstated: RoundingUnstated = { ok: false, code: "rounding_unstated" };

export const isObject = (v: unknown): v is { readonly [k: string]: unknown } =>
  v !== null && typeof v === "object" && !Array.isArray(v);
export const isUndetermined = (v: unknown): v is Undetermined => isObject(v) && v.undetermined === true;
export const isRefusal = (v: unknown): v is { readonly ok: false; readonly code: string } =>
  isObject(v) && v.ok === false;

/** Why a value is not a figure, or `null` when it is one. */
export function figureFault(f: unknown): FigureFault | null {
  if (!isObject(f)) return "fields_invalid";
  if (!PRECISIONS.includes(f.precision as Precision)) return "fields_invalid";
  if (f.sign !== "+" && f.sign !== "-") return "fields_invalid";
  for (const k of ["unit", "currency"])
    if (f[k] !== undefined && (typeof f[k] !== "string" || f[k] === "")) return "fields_invalid";
  if (f.precision === "range") {
    if (typeof f.low !== "string" || !SIGNED.test(f.low) || typeof f.high !== "string" || !SIGNED.test(f.high))
      return "fields_invalid";
    if (f.approximate !== undefined && typeof f.approximate !== "boolean") return "fields_invalid";
    const lo = parseDecimal(f.low) as Decimal;
    const hi = parseDecimal(f.high) as Decimal;
    return compareDecimals(lo, hi) > 0 ? "range_inverted" : null;
  }
  if (typeof f.value !== "string" || !UNSIGNED.test(f.value)) return "fields_invalid";
  return null;
}

/** A figure read as an interval, its stated value kept when it is not a range. */
export interface Read {
  readonly lo: Decimal;
  readonly hi: Decimal;
  readonly precision: Precision;
  readonly approximate: boolean;
  readonly unit?: string;
  readonly currency?: string;
  readonly value?: Decimal;
}

const dims = (f: Figure): { unit?: string; currency?: string } => ({
  ...(f.unit !== undefined && { unit: f.unit }),
  ...(f.currency !== undefined && { currency: f.currency }),
});

/** A valid figure as its interval, unwidened. */
export function readFigure(f: Figure): Read {
  const approximate = f.precision === "approximate" || (f.precision === "range" && f.approximate === true);
  if (f.precision === "range") {
    const lo = parseDecimal(f.low) as Decimal;
    const hi = parseDecimal(f.high) as Decimal;
    return { lo, hi, precision: f.precision, approximate, ...dims(f) };
  }
  const v0 = parseDecimal(f.value) as Decimal;
  const v = f.sign === "-" ? negDecimal(v0) : v0;
  return { lo: v, hi: v, value: v, precision: f.precision, approximate, ...dims(f) };
}

// A rounded figure's half unit: half its last printed place, or for a whole number half the power of ten its trailing
// zeros show (4200000 from "4.2 million" is 10^5). It can only overstate the unit, which leaves a comparison more often
// undetermined, never wrongly settled.
function halfUnit(d: Decimal): Decimal {
  if (d.s > 0) return mk(5n, d.s + 1);
  let k = 0;
  let m = d.n < 0n ? -d.n : d.n;
  while (m !== 0n && m % 10n === 0n) {
    m /= 10n;
    k += 1;
  }
  return mk(5n * pow10(k), 1);
}

/** The interval a valid figure may stand for: a rounded one widened by half its unit. */
export function readingOf(f: Figure): Read {
  const r = readFigure(f);
  if (f.precision !== "rounded" || r.value === undefined) return r;
  const h = halfUnit(r.value);
  return { ...r, lo: subDecimals(r.value, h), hi: addDecimals(r.value, h) };
}

export function figureReading(figure: Figure): ({ readonly ok: true } & FigureReading) | FigureInvalid {
  const fault = figureFault(figure);
  if (fault) return figureInvalid(fault);
  const r = readingOf(figure);
  return {
    ok: true,
    lo: r.lo,
    hi: r.hi,
    precision: r.precision,
    approximate: r.approximate,
    ...(r.unit !== undefined && { unit: r.unit }),
    ...(r.currency !== undefined && { currency: r.currency }),
  };
}

// canon:egakhh — An approximate operand makes the result approximate, and a range operand makes it a range
const combinePrecision = (rs: readonly Read[]): Precision => {
  if (rs.some((r) => r.precision === "range")) return "range";
  if (rs.some((r) => r.precision === "approximate")) return "approximate";
  if (rs.some((r) => r.precision === "rounded")) return "rounded";
  return "exact";
};

/** An interval written back as a figure: a range when its bounds differ or it was one. */
export function makeFigure(r: {
  readonly lo: Decimal;
  readonly hi: Decimal;
  readonly precision: Precision;
  readonly approximate: boolean;
  readonly unit?: string | undefined;
  readonly currency?: string | undefined;
}): Figure {
  const d = {
    ...(r.unit !== undefined && { unit: r.unit }),
    ...(r.currency !== undefined && { currency: r.currency }),
  };
  const sign = r.lo.n < 0n ? "-" : "+";
  if (r.precision === "range" || compareDecimals(r.lo, r.hi) !== 0)
    return {
      low: decimalText(r.lo),
      high: decimalText(r.hi),
      sign,
      precision: "range",
      ...(r.approximate && { approximate: true }),
      ...d,
    };
  return {
    value: decimalText(r.lo.n < 0n ? negDecimal(r.lo) : r.lo),
    sign,
    precision: r.precision,
    ...d,
  };
}

const dimensioned = (r: Read) => r.unit !== undefined || r.currency !== undefined;
const sameDims = (a: Read, b: Read) => a.unit === b.unit && a.currency === b.currency;

function operands(list: readonly Figure[]): Read[] | FigureInvalid {
  const rs: Read[] = [];
  for (const f of list) {
    const fault = figureFault(f);
    if (fault) return figureInvalid(fault);
    rs.push(readFigure(f));
  }
  return rs;
}

function additive(a: Figure, b: Figure, sign: 1 | -1): Figure | FigureInvalid | UnitMismatch {
  const rs = operands([a, b]);
  if (!Array.isArray(rs)) return rs;
  const [x, y] = rs as [Read, Read];
  // canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
  if (!sameDims(x, y)) return unitMismatch;
  const lo = sign > 0 ? addDecimals(x.lo, y.lo) : subDecimals(x.lo, y.hi);
  const hi = sign > 0 ? addDecimals(x.hi, y.hi) : subDecimals(x.hi, y.lo);
  return makeFigure({
    lo,
    hi,
    precision: combinePrecision(rs),
    approximate: rs.some((r) => r.approximate),
    unit: x.unit,
    currency: x.currency,
  });
}

export const add = (a: Figure, b: Figure) => additive(a, b, 1);
export const subtract = (a: Figure, b: Figure) => additive(a, b, -1);

export function multiply(a: Figure, b: Figure): Figure | FigureInvalid | UnitMismatch {
  const rs = operands([a, b]);
  if (!Array.isArray(rs)) return rs;
  const [x, y] = rs as [Read, Read];
  if (dimensioned(x) && dimensioned(y)) return unitMismatch;
  const ps = [mulDecimals(x.lo, y.lo), mulDecimals(x.lo, y.hi), mulDecimals(x.hi, y.lo), mulDecimals(x.hi, y.hi)];
  const d = dimensioned(x) ? x : y;
  return makeFigure({
    lo: minDecimal(ps),
    hi: maxDecimal(ps),
    precision: combinePrecision(rs),
    approximate: rs.some((r) => r.approximate),
    unit: d.unit,
    currency: d.currency,
  });
}

/** The rounding as stated, or `null` when no places or mode is stated or one is outside its list. */
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
export function statedRounding(r: unknown): Rounding | null {
  if (!isObject(r)) return null;
  const { places, mode } = r;
  if (!MODES.includes(mode as Rounding["mode"])) return null;
  if (typeof places !== "number" || !Number.isInteger(places) || places < 0 || places > MAX_PLACES) return null;
  return { places, mode: mode as Rounding["mode"] };
}

export const isPlaces = (v: unknown): boolean =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MAX_PLACES;
export const isMode = (v: unknown): boolean => MODES.includes(v as Rounding["mode"]);

// A result that rounding made inexact is rounded, unless it already said less.
const afterRounding = (precision: Precision, exact: boolean): Precision =>
  exact || precision !== "exact" ? precision : "rounded";

export function divide(
  a: Figure,
  b: Figure,
  rounding: Rounding,
): Figure | Undetermined | FigureInvalid | UnitMismatch | RoundingUnstated {
  const rs = operands([a, b]);
  if (!Array.isArray(rs)) return rs;
  const r = statedRounding(rounding);
  if (!r) return roundingUnstated;
  const [x, y] = rs as [Read, Read];
  if (dimensioned(y) && !sameDims(x, y)) return unitMismatch;
  if (y.lo.n <= 0n && y.hi.n >= 0n)
    return undetermined(y.lo.n === 0n && y.hi.n === 0n ? "division_by_zero" : "divisor_spans_zero");
  // A quotient of like dimensions is a bare number; otherwise it keeps the dividend's.
  const keep = sameDims(x, y) ? {} : { unit: x.unit, currency: x.currency };
  const approximate = rs.some((q) => q.approximate);
  const precision = combinePrecision(rs);
  if (precision === "range") {
    const qs: [typeof x.lo, typeof x.lo][] = [
      [x.lo, y.lo],
      [x.lo, y.hi],
      [x.hi, y.lo],
      [x.hi, y.hi],
    ];
    const lo = minDecimal(qs.map(([p, q]) => divDecimals(p, q, r.places, "floor")[0]));
    const hi = maxDecimal(qs.map(([p, q]) => divDecimals(p, q, r.places, "ceiling")[0]));
    return makeFigure({ lo, hi, precision, approximate, ...keep });
  }
  const [q, exact] = divDecimals(x.lo, y.lo, r.places, r.mode);
  return makeFigure({ lo: q, hi: q, precision: afterRounding(precision, exact), approximate, ...keep });
}

/** A figure to the stated places under the stated mode; a range's bounds outward. */
export function round(a: Figure, rounding: Rounding): Figure | FigureInvalid | RoundingUnstated {
  const rs = operands([a]);
  if (!Array.isArray(rs)) return rs;
  const r = statedRounding(rounding);
  if (!r) return roundingUnstated;
  const x = rs[0] as Read;
  if (x.precision === "range")
    return makeFigure({
      ...x,
      lo: roundDecimal(x.lo, r.places, "floor")[0],
      hi: roundDecimal(x.hi, r.places, "ceiling")[0],
    });
  const [v, exact] = roundDecimal(x.lo, r.places, r.mode);
  return makeFigure({ ...x, lo: v, hi: v, precision: afterRounding(x.precision, exact) });
}

export function relate(
  a: Figure,
  b: Figure,
): "lower" | "equal" | "higher" | Undetermined | FigureInvalid | UnitMismatch {
  for (const f of [a, b]) {
    const fault = figureFault(f);
    if (fault) return figureInvalid(fault);
  }
  const x = readingOf(a);
  const y = readingOf(b);
  if (!sameDims(x, y)) return unitMismatch;
  if (x.approximate || y.approximate) return undetermined("approximate_unsettled");
  if (compareDecimals(x.hi, y.lo) < 0) return "lower";
  if (compareDecimals(x.lo, y.hi) > 0) return "higher";
  if (x.precision === "exact" && y.precision === "exact") return "equal";
  return undetermined("readings_overlap");
}

/** A valid figure's stated value, for ordering; `null` for a range. */
export const statedValue = (f: Figure): Decimal | null => (f.precision === "range" ? null : readFigure(f).lo);
