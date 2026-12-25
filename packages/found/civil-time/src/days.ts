// The proleptic Gregorian calendar as day numbers (days since 1970-01-01), for any integer year. Pure arithmetic: no
// zone, no clock, no `Date`. A day is written `YYYY-MM-DD` for years 0000 to 9999 and in ISO 8601's expanded form
// (`+YYYYY-MM-DD`, `-YYYY-MM-DD`) outside them.
import type { Weekday } from "../contract.ts";

export const dayPattern = /^(\d{4})-(\d{2})-(\d{2})$/;
export const weekdays: readonly Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const daySeconds = 86400;

const floorDiv = (a: number, b: number): number => Math.floor(a / b);

export const isLeap = (y: number): boolean => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

const lengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
export function monthLength(y: number, m: number): number {
  return m === 2 ? (isLeap(y) ? 29 : 28) : (lengths[m - 1] ?? 0);
}

/** Days since 1970-01-01 of a civil date (Hinnant's `days_from_civil`). */
export function dayNumber(year: number, m: number, d: number): number {
  const y = year - (m <= 2 ? 1 : 0);
  const era = floorDiv(y, 400);
  const yoe = y - era * 400;
  const doy = floorDiv(153 * (m + (m > 2 ? -3 : 9)) + 2, 5) + d - 1;
  const doe = yoe * 365 + floorDiv(yoe, 4) - floorDiv(yoe, 100) + doy;
  return era * 146097 + doe - 719468;
}

export interface Civil {
  readonly y: number;
  readonly m: number;
  readonly d: number;
}

/** The civil date of a day number (Hinnant's `civil_from_days`). */
export function civil(day: number): Civil {
  const n = day + 719468;
  const era = floorDiv(n, 146097);
  const doe = n - era * 146097;
  const yoe = floorDiv(doe - floorDiv(doe, 1460) + floorDiv(doe, 36524) - floorDiv(doe, 146096), 365);
  const doy = doe - (365 * yoe + floorDiv(yoe, 4) - floorDiv(yoe, 100));
  const mp = floorDiv(5 * doy + 2, 153);
  const d = doy - floorDiv(153 * mp + 2, 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}

export const pad = (n: number, w = 2): string => String(n).padStart(w, "0");

export function yearText(y: number): string {
  if (y >= 0 && y <= 9999) return pad(y, 4);
  return (y < 0 ? "-" : "+") + pad(Math.abs(y), 4);
}

export function dayText(n: number): string {
  const { y, m, d } = civil(n);
  return `${yearText(y)}-${pad(m)}-${pad(d)}`;
}

// 1970-01-01 was a Thursday.
export const weekdayOf = (n: number): Weekday => weekdays[(((n % 7) + 7 + 4) % 7) as 0] as Weekday;

/** The day number of a `YYYY-MM-DD` naming a real day, else null. */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export function parseDay(s: unknown): number | null {
  if (typeof s !== "string") return null;
  const m = dayPattern.exec(s);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > monthLength(y, mo)) return null;
  return dayNumber(y, mo, d);
}

/** The day number of a day as `dayText` writes it, the expanded form too, else null. */
export function parseDayText(s: string): number | null {
  const m = /^([+-])(\d{4,})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return parseDay(s);
  const y = (m[1] === "-" ? -1 : 1) * Number(m[2]);
  const mo = Number(m[3]);
  const d = Number(m[4]);
  if (!Number.isSafeInteger(y) || mo < 1 || mo > 12 || d < 1 || d > monthLength(y, mo)) return null;
  const n = dayNumber(y, mo, d);
  return dayText(n) === s ? n : null;
}

export type MonthsLater = { readonly day: number } | { readonly candidates: readonly [number, number] };

/**
 * The same day of the month `months` later (or earlier); where the target month is too short, both readings: its
 * last day and the next month's first.
 */
export function addMonths(n: number, months: number): MonthsLater {
  const { y, m, d } = civil(n);
  const idx = y * 12 + (m - 1) + months;
  const ty = floorDiv(idx, 12);
  const tm = idx - ty * 12 + 1;
  const len = monthLength(ty, tm);
  if (d <= len) return { day: dayNumber(ty, tm, d) };
  const last = dayNumber(ty, tm, len);
  return { candidates: [last, last + 1] };
}
