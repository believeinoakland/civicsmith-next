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
  UnitAndCurrency,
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
import { printedUnits } from "./parse.ts";

const UNSIGNED = /^\d+(?:\.\d+)?$/;
const SIGNED = /^-?\d+(?:\.\d+)?$/;
const PRECISIONS: readonly Precision[] = ["exact", "rounded", "approximate", "range"];
const MODES: readonly Rounding["mode"][] = ["half_even", "half_up", "down", "up"];
const MAX_PLACES = 64;

export const ratioDefault = { places: 12, mode: "half_even" } as const;

export const undetermined = (why: UndeterminedCode): Undetermined => ({ undetermined: true, why });
export const figureInvalid = (fault: FigureFault): FigureInvalid => ({ ok: false, code: "figure_invalid", fault });
// A figure's or reading's unit and currency, each only when it has one.
export const unitAndCurrency = (r: {
  readonly unit?: string | undefined;
  readonly currency?: string | undefined;
}): UnitAndCurrency => ({
  ...(r.unit !== undefined && { unit: r.unit }),
  ...(r.currency !== undefined && { currency: r.currency }),
});
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
const unitMismatch = (a: Read, b: Read): UnitMismatch => ({
  ok: false,
  code: "unit_mismatch",
  operands: [unitAndCurrency(a), unitAndCurrency(b)],
});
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
    for (const k of ["lowPrecision", "highPrecision"])
      if (f[k] !== undefined && f[k] !== "exact" && f[k] !== "rounded") return "fields_invalid";
    const lo = parseDecimal(f.low) as Decimal;
    const hi = parseDecimal(f.high) as Decimal;
    if (compareDecimals(lo, hi) > 0) return "range_inverted";
    // A range's sign is its low bound's.
    return f.sign === (lo.n < 0n ? "-" : "+") ? null : "fields_invalid";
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

/** A valid figure as its interval, unwidened. */
export function readFigure(f: Figure): Read {
  const approximate = f.precision === "approximate" || (f.precision === "range" && f.approximate === true);
  if (f.precision === "range") {
    const lo = parseDecimal(f.low) as Decimal;
    const hi = parseDecimal(f.high) as Decimal;
    return { lo, hi, precision: f.precision, approximate, ...unitAndCurrency(f) };
  }
  const v0 = parseDecimal(f.value) as Decimal;
  const v = f.sign === "-" ? negDecimal(v0) : v0;
  return { lo: v, hi: v, value: v, precision: f.precision, approximate, ...unitAndCurrency(f) };
}

// Half of ten to `e`: 50000 for 10^5, 0.5 for 10^0, 0.005 for 10^-2.
const halfOfPower = (e: number): Decimal => (e > 0 ? mk(5n * pow10(e - 1), 0) : mk(5n, 1 - e));

// A rounded figure's half unit when the text it was read from is not at hand: half its last place, or for a whole
// number half the power of ten its trailing zeros show. It can only overstate the printed unit (except at zero, which
// shows none), which leaves a comparison more often undetermined, never wrongly settled.
function halfUnit(d: Decimal): Decimal {
  if (d.s > 0) return halfOfPower(-d.s);
  let k = 0;
  let m = d.n < 0n ? -d.n : d.n;
  while (m !== 0n && m % 10n === 0n) {
    m /= 10n;
    k += 1;
  }
  return halfOfPower(k);
}

/** The interval a valid figure may stand for: a rounded one, or a range's rounded bound, widened by half its printed
 *  unit ("$20-30 million" by half a million each side), read from the text it was read from when it carries it. */
// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
export function readingOf(f: Figure): Read {
  const r = readFigure(f);
  const units = printedUnits(f);
  const half = (i: number, d: Decimal) => {
    const e = units?.[i];
    return e === undefined ? halfUnit(d) : halfOfPower(e);
  };
  if (f.precision === "range") {
    // Each bound read as it was printed: a bound rounded in print stands for half its unit outward.
    const lo = f.lowPrecision === "rounded" ? subDecimals(r.lo, half(0, r.lo)) : r.lo;
    const hi = f.highPrecision === "rounded" ? addDecimals(r.hi, half(1, r.hi)) : r.hi;
    return { ...r, lo, hi };
  }
  if (f.precision !== "rounded" || r.value === undefined) return r;
  const h = half(0, r.value);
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

/** Valid operands, each as stated and as the interval it may stand for (a rounded one widened by half its unit). */
function operands(list: readonly Figure[]): { stated: Read[]; wide: Read[] } | FigureInvalid {
  const stated: Read[] = [];
  const wide: Read[] = [];
  for (const f of list) {
    const fault = figureFault(f);
    if (fault) return figureInvalid(fault);
    stated.push(readFigure(f));
    wide.push(readingOf(f));
  }
  return { stated, wide };
}

type Dims = { readonly unit?: string | undefined; readonly currency?: string | undefined };

// A result written so that it bounds every reading of its operands: a range operand gives the range of its bounds and
// an approximate one an approximate figure at its stated value (canon egakhh). An exact result of exact operands is
// exact. Any other result, made inexact by a rounded operand or by rounding, is rounded at its stated value only where
// half its unit either side still holds every reading (`holds`), and is otherwise the range of its bounds: the half
// unit of a sum of rounded figures, or of a rounding up or down, would settle comparisons the operands leave open.
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function written(
  precision: Precision,
  approximate: boolean,
  stated: Decimal,
  exact: boolean,
  bounds: { readonly lo: Decimal; readonly hi: Decimal },
  holds: (r: Read) => boolean,
  d: Dims,
): Figure {
  if (precision === "range") return makeFigure({ ...bounds, precision, approximate, ...d });
  if (precision === "approximate") return makeFigure({ lo: stated, hi: stated, precision, approximate, ...d });
  if (precision === "exact" && exact) return makeFigure({ lo: stated, hi: stated, precision, approximate, ...d });
  const rounded = makeFigure({ lo: stated, hi: stated, precision: "rounded", approximate: false, ...d });
  if (holds(readingOf(rounded))) return rounded;
  return makeFigure({ ...bounds, precision: "range", approximate: false, ...d });
}

// Whether a reading holds the closed interval of decimals [lo, hi].
const holdsDecimals = (lo: Decimal, hi: Decimal) => (r: Read) =>
  compareDecimals(r.lo, lo) <= 0 && compareDecimals(hi, r.hi) <= 0;

function additive(a: Figure, b: Figure, sign: 1 | -1): Figure | FigureInvalid | UnitMismatch {
  const rs = operands([a, b]);
  if (!("stated" in rs)) return rs;
  const [x, y] = rs.stated as [Read, Read];
  const [wx, wy] = rs.wide as [Read, Read];
  if (!sameDims(x, y)) return unitMismatch(x, y);
  const lo = sign > 0 ? addDecimals(wx.lo, wy.lo) : subDecimals(wx.lo, wy.hi);
  const hi = sign > 0 ? addDecimals(wx.hi, wy.hi) : subDecimals(wx.hi, wy.lo);
  const stated = sign > 0 ? addDecimals(x.lo, y.lo) : subDecimals(x.lo, y.lo);
  const approximate = rs.stated.some((r) => r.approximate);
  const d = { unit: x.unit, currency: x.currency };
  return written(combinePrecision(rs.stated), approximate, stated, true, { lo, hi }, holdsDecimals(lo, hi), d);
}

export const add = (a: Figure, b: Figure) => additive(a, b, 1);
export const subtract = (a: Figure, b: Figure) => additive(a, b, -1);

const products = (x: Read, y: Read) => [
  mulDecimals(x.lo, y.lo),
  mulDecimals(x.lo, y.hi),
  mulDecimals(x.hi, y.lo),
  mulDecimals(x.hi, y.hi),
];

export function multiply(a: Figure, b: Figure): Figure | FigureInvalid | UnitMismatch {
  const rs = operands([a, b]);
  if (!("stated" in rs)) return rs;
  const [x, y] = rs.stated as [Read, Read];
  const [wx, wy] = rs.wide as [Read, Read];
  if (dimensioned(x) && dimensioned(y)) return unitMismatch(x, y);
  const ps = products(wx, wy);
  const lo = minDecimal(ps);
  const hi = maxDecimal(ps);
  const keep = dimensioned(x) ? x : y;
  const approximate = rs.stated.some((r) => r.approximate);
  const d = { unit: keep.unit, currency: keep.currency };
  const stated = mulDecimals(x.lo, y.lo);
  return written(combinePrecision(rs.stated), approximate, stated, true, { lo, hi }, holdsDecimals(lo, hi), d);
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

// The places a reading's bounds are written to, so a quotient floored or ceiled to them is compared exactly.
const placesOf = (r: Read) => Math.max(r.lo.s, r.hi.s);

export function divide(
  a: Figure,
  b: Figure,
  rounding: Rounding,
): Figure | Undetermined | FigureInvalid | UnitMismatch | RoundingUnstated {
  const rs = operands([a, b]);
  if (!("stated" in rs)) return rs;
  const r = statedRounding(rounding);
  if (!r) return roundingUnstated;
  const [x, y] = rs.stated as [Read, Read];
  const [wx, wy] = rs.wide as [Read, Read];
  if (dimensioned(y) && !sameDims(x, y)) return unitMismatch(x, y);
  if (wy.lo.n <= 0n && wy.hi.n >= 0n)
    return undetermined(wy.lo.n === 0n && wy.hi.n === 0n ? "division_by_zero" : "divisor_spans_zero");
  // A quotient of like dimensions is a bare number; otherwise it keeps the dividend's.
  const keep = sameDims(x, y) ? {} : { unit: x.unit, currency: x.currency };
  const approximate = rs.stated.some((q) => q.approximate);
  const precision = combinePrecision(rs.stated);
  const pairs: [Decimal, Decimal][] = [
    [wx.lo, wy.lo],
    [wx.lo, wy.hi],
    [wx.hi, wy.lo],
    [wx.hi, wy.hi],
  ];
  // Every reading's quotient, floored and ceiled to `places`: the bounds of the result.
  const floor = (places: number) => minDecimal(pairs.map(([p, q]) => divDecimals(p, q, places, "floor")[0]));
  const ceiling = (places: number) => maxDecimal(pairs.map(([p, q]) => divDecimals(p, q, places, "ceiling")[0]));
  const [q, exact] = precision === "range" ? [floor(r.places), false] : divDecimals(x.lo, y.lo, r.places, r.mode);
  // A reading holds every quotient when, floored and ceiled to its own places, they fall within it.
  const holds = (h: Read) => {
    const s = placesOf(h);
    return compareDecimals(h.lo, floor(s)) <= 0 && compareDecimals(ceiling(s), h.hi) <= 0;
  };
  const bounds = { lo: floor(r.places), hi: ceiling(r.places) };
  return written(precision, approximate, q, exact, bounds, holds, keep);
}

/** A figure to the stated places under the stated mode; a range's bounds outward. */
export function round(a: Figure, rounding: Rounding): Figure | FigureInvalid | RoundingUnstated {
  const rs = operands([a]);
  if (!("stated" in rs)) return rs;
  const r = statedRounding(rounding);
  if (!r) return roundingUnstated;
  const x = rs.stated[0] as Read;
  const w = rs.wide[0] as Read;
  const bounds = { lo: roundDecimal(w.lo, r.places, "floor")[0], hi: roundDecimal(w.hi, r.places, "ceiling")[0] };
  const [v, exact] = x.precision === "range" ? [bounds.lo, false] : roundDecimal(x.lo, r.places, r.mode);
  const d = { unit: x.unit, currency: x.currency };
  return written(x.precision, x.approximate, v, exact, bounds, holdsDecimals(w.lo, w.hi), d);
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
  if (!sameDims(x, y)) return unitMismatch(x, y);
  if (x.approximate || y.approximate) return undetermined("approximate_unsettled");
  if (compareDecimals(x.hi, y.lo) < 0) return "lower";
  if (compareDecimals(x.lo, y.hi) > 0) return "higher";
  if (x.precision === "exact" && y.precision === "exact") return "equal";
  return undetermined("readings_overlap");
}
