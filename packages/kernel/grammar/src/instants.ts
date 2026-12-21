// UTC instants in their two written forms, read as moments of the proleptic Gregorian calendar.
import type { Instant, InstantMalformed, InstantPrecision, Outcome } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const WRITTEN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?Z$/;

const isLeap = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

function daysIn(year: number, month: number): number {
  if (month === 2) return isLeap(year) ? 29 : 28;
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

// Days from 1970-01-01 to a civil date, counted without `Date`, which reads a two-digit year as the twentieth
// century's.
function daysFromEpoch(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yearOfEra = y - era * 400;
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

// The moment an instant names, in milliseconds since the epoch, or `null` when the text names none.
export function momentOf(value: string): number | null {
  const m = WRITTEN.exec(value);
  if (m === null) return null;
  const [year, month, day, hour, minute, second] = m.slice(1, 7).map(Number) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const millisecond = m[7] === undefined ? 0 : Number(m[7]);
  if (month < 1 || month > 12 || day < 1 || day > daysIn(year, month)) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return ((daysFromEpoch(year, month, day) * 24 + hour) * 60 + minute) * 60000 + second * 1000 + millisecond;
}

export function parseInstant(value: unknown): Outcome<Instant, InstantMalformed> {
  return typeof value === "string" && momentOf(value) !== null ? accept(value as Instant) : refuse("instant_malformed");
}

// A clock that gives a moment outside years 0000 to 9999, or no moment at all, is a defect.
export function instantAt(epochMilliseconds: number, precision: InstantPrecision): Instant {
  const written = new Date(Math.floor(epochMilliseconds)).toISOString();
  if (!WRITTEN.test(written)) throw new RangeError("instant outside the years an instant is written in");
  return (precision === "second" ? `${written.slice(0, 19)}Z` : written) as Instant;
}

export function compareInstants(a: Instant, b: Instant): number {
  const first = momentOf(a);
  const second = momentOf(b);
  if (first === null || second === null) throw new TypeError("compareInstants takes instants");
  return first - second;
}
