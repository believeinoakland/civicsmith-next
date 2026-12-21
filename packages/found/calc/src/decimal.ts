// Exact decimals: a whole number `n` scaled by ten to the power `-s`, so `0.1 + 0.2` is `3 × 10^-1` and no floating
// point ever touches a figure's value.
import type { Decimal, Rounding } from "../contract.ts";

const SIGNED = /^-?\d+(?:\.\d+)?$/;
const TEN = 10n;

export const pow10 = (k: number): bigint => TEN ** BigInt(k);

/** The one way a decimal is made inside the package. */
export const mk = (n: bigint, s: number): Decimal => ({ n, s }) as Decimal;

/** A signed decimal string as a decimal; `null` when it is not one. */
// canon:8amwgg — Arithmetic on a figure is exact decimal arithmetic, never floating point
export function parseDecimal(text: string): Decimal | null {
  if (typeof text !== "string" || !SIGNED.test(text)) return null;
  const neg = text[0] === "-";
  const body = neg ? text.slice(1) : text;
  const [i = "", f = ""] = body.split(".");
  const n = BigInt(i + f);
  return mk(neg ? -n : n, f.length);
}

export function decimalText(d: Decimal): string {
  const neg = d.n < 0n;
  let digits = (neg ? -d.n : d.n).toString();
  if (d.s > 0) {
    digits = digits.padStart(d.s + 1, "0");
    digits = `${digits.slice(0, -d.s)}.${digits.slice(-d.s)}`;
  }
  return neg ? `-${digits}` : digits;
}

const align = (a: Decimal, b: Decimal): [bigint, bigint, number] => {
  const s = Math.max(a.s, b.s);
  return [a.n * pow10(s - a.s), b.n * pow10(s - b.s), s];
};

export function addDecimals(a: Decimal, b: Decimal): Decimal {
  const [x, y, s] = align(a, b);
  return mk(x + y, s);
}

export function subDecimals(a: Decimal, b: Decimal): Decimal {
  const [x, y, s] = align(a, b);
  return mk(x - y, s);
}

export const mulDecimals = (a: Decimal, b: Decimal): Decimal => mk(a.n * b.n, a.s + b.s);
export const negDecimal = (a: Decimal): Decimal => mk(-a.n, a.s);

export function compareDecimals(a: Decimal, b: Decimal): -1 | 0 | 1 {
  const [x, y] = align(a, b);
  return x < y ? -1 : x > y ? 1 : 0;
}

export const minDecimal = (xs: readonly Decimal[]): Decimal => xs.reduce((m, x) => (compareDecimals(x, m) < 0 ? x : m));
export const maxDecimal = (xs: readonly Decimal[]): Decimal => xs.reduce((m, x) => (compareDecimals(x, m) > 0 ? x : m));

/** A mode of rounding: one a rounding states, or `floor` and `ceiling`, which only keep a range's bounds outside every
 *  reading. */
export type Mode = Rounding["mode"] | "floor" | "ceiling";

// The whole quotient of p / q under a mode, and whether it is exact.
function divideWhole(p0: bigint, q0: bigint, mode: Mode): [bigint, boolean] {
  let p = p0;
  let q = q0;
  if (q < 0n) {
    p = -p;
    q = -q;
  }
  let quo = p / q; // truncates toward zero
  const rem = p - quo * q;
  if (rem === 0n) return [quo, true];
  const neg = p < 0n;
  const away = neg ? quo - 1n : quo + 1n;
  const twice = (rem < 0n ? -rem : rem) * 2n;
  switch (mode) {
    case "down":
      break;
    case "up":
      quo = away;
      break;
    case "floor":
      if (neg) quo -= 1n;
      break;
    case "ceiling":
      if (!neg) quo += 1n;
      break;
    case "half_up":
      if (twice >= q) quo = away;
      break;
    case "half_even":
      if (twice > q || (twice === q && quo % 2n !== 0n)) quo = away;
      break;
  }
  return [quo, false];
}

/** a / b to `places` under `mode`, and whether it is exact. `b` is not zero. */
export function divDecimals(a: Decimal, b: Decimal, places: number, mode: Mode): [Decimal, boolean] {
  const [quo, exact] = divideWhole(a.n * pow10(places + b.s), b.n * pow10(a.s), mode);
  return [mk(quo, places), exact];
}

/** a to `places` under `mode`, and whether it is exact. */
export function roundDecimal(a: Decimal, places: number, mode: Mode): [Decimal, boolean] {
  if (a.s <= places) return [mk(a.n * pow10(places - a.s), places), true];
  const [quo, exact] = divideWhole(a.n, pow10(a.s - places), mode);
  return [mk(quo, places), exact];
}
