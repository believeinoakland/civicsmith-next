// World dates as time reads them from outside and compares them: every value carries its precision and zone, every
// comparison is three-valued, and every day computation is `found/civil-time`'s.
import { bounds, compare, type DateTime, isCalendarDate, localDay, parseEdtf } from "@civicsmith/found-civil-time";
import { isObject, keysAre } from "./shapes.ts";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MINUTE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const SECOND = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** A date from outside as a date-time, or `null` where it is not a real date, its zone is unknown, or its band is not
 *  one the engine reads: a day, a minute or a second written plainly (read in the zone given), an instant in UTC, or a
 *  date-time with its precision and zone (an EDTF band among them). A day is never read as its midnight. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function readDate(value: unknown, zone: string | null): DateTime | null {
  let held: DateTime;
  if (typeof value === "string") {
    if (INSTANT.test(value)) held = { value: value.slice(0, 19), precision: "second", zone: "UTC" };
    else if (zone === null) return null;
    else if (DAY.test(value)) held = { value, precision: "day", zone };
    else if (MINUTE.test(value)) held = { value, precision: "minute", zone };
    else if (SECOND.test(value)) held = { value, precision: "second", zone };
    else return null;
  } else if (isObject(value) && keysAre(value, ["value", "precision", "zone"])) {
    const { precision } = value;
    if (typeof value.value !== "string" || typeof value.zone !== "string") return null;
    if (precision !== "day" && precision !== "minute" && precision !== "second" && precision !== "edtf") return null;
    held = { value: value.value, precision, zone: value.zone };
    if (precision === "day" && !DAY.test(held.value)) return null;
    if (precision === "minute" && !MINUTE.test(held.value)) return null;
    if (precision === "second" && !SECOND.test(held.value)) return null;
    if (precision === "edtf" && "refused" in parseEdtf(held.value)) return null;
  } else return null;
  if (held.precision !== "edtf" && !isCalendarDate(held.value.slice(0, 10))) return null;
  return "refused" in bounds(held) ? null : held;
}

/** A plain copy of a date-time, as an answer carries it. */
export const plain = (dt: DateTime): DateTime => ({ value: dt.value, precision: dt.precision, zone: dt.zone });

/** Whether the first came before the second, after it, or neither is settled; a date not held settles nothing. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export function order(a: DateTime | null, b: DateTime | null): "before" | "after" | "undetermined" {
  if (a === null || b === null) return "undetermined";
  const compared = compare(a, b);
  return compared === "before" || compared === "after" ? compared : "undetermined";
}

/** Inclusive local days from outside, each a calendar date or `null` at an open end, or `undefined` where either is
 *  not a real day or the first comes after the last. */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export function days(
  from: string | null,
  to: string | null,
): { readonly from: string | null; readonly to: string | null } | undefined {
  if (from !== null && !isCalendarDate(from)) return undefined;
  if (to !== null && !isCalendarDate(to)) return undefined;
  if (from !== null && to !== null && from > to) return undefined;
  return { from, to };
}

/** Whether a when may lie within the inclusive local days in the zone given: it lies wholly before the first day or
 *  wholly after the last only where the dates settle it; an undated item lies within none. */
export function within(
  when: DateTime | null,
  range: { readonly from: string | null; readonly to: string | null },
  zone: string,
): boolean {
  if (range.from === null && range.to === null) return true;
  if (when === null) return false;
  if (range.from !== null && order(when, { value: range.from, precision: "day", zone }) === "before") return false;
  if (range.to !== null && order(when, { value: range.to, precision: "day", zone }) === "after") return false;
  return true;
}

/** The first and the last of some days, as text that sorts as the days do: one that is open, unknown or of a year not
 *  written in four digits sorts before every day (`first`) or after it (`last`). */
export type DaySpan = { readonly first: string; readonly last: string };

const BEFORE_ALL = "";
const AFTER_ALL = "~";
const dayOr = (day: unknown, open: string): string => (typeof day === "string" && DAY.test(day) ? day : open);

/** The days a date covers, as written in its own zone, so that no change of a zone's rules moves them. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function daysCovered({ value, precision }: DateTime): DaySpan {
  const band = precision === "edtf" ? parseEdtf(value) : { earliest: value.slice(0, 10), latest: value.slice(0, 10) };
  if ("refused" in band) return { first: BEFORE_ALL, last: AFTER_ALL };
  return { first: dayOr(band.earliest, BEFORE_ALL), last: dayOr(band.latest, AFTER_ALL) };
}

/** The one day that a date names, as written in its own zone; `null` where it covers more than one, or is marked as
 *  uncertain or approximate. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function dayNamed(date: DateTime): string | null {
  const band = date.precision === "edtf" ? parseEdtf(date.value) : null;
  if (band !== null && ("refused" in band || band.qualifiers.uncertain || band.qualifiers.approximate)) return null;
  const { first, last } = daysCovered(date);
  return first === last ? first : null;
}

/** The zones whose clocks stand furthest ahead and furthest behind. */
const AHEAD = "Etc/GMT-14";
const BEHIND = "Etc/GMT+12";

/** The days, whatever zone they are written in, that a date `within` some inclusive local days can cover: from two days
 *  before the first to two after the last, since the clocks of two zones never stand as much as two days apart. */
export function daysAround(range: { readonly from: string | null; readonly to: string | null }): DaySpan {
  const day = (value: string, zone: string) => bounds({ value, precision: "day", zone });
  const start = range.from === null ? null : day(range.from, AHEAD);
  const end = range.to === null ? null : day(range.to, BEHIND);
  return {
    first:
      start === null || "refused" in start || start.earliest === null
        ? BEFORE_ALL
        : dayOr(localDay(start.earliest, BEHIND), BEFORE_ALL),
    last:
      end === null || "refused" in end || end.latest === null
        ? AFTER_ALL
        : dayOr(localDay(end.latest, AHEAD), AFTER_ALL),
  };
}

/** The earliest instant a when covers, for ordering; `null` for an open or unknown start. */
export function startOf(when: DateTime | null): string | null {
  if (when === null) return null;
  const span = bounds(when);
  return "refused" in span ? null : span.earliest;
}

/** The local day on which a when wholly lies in the zone; `null` where it covers more than one, or that isn't settled. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function dayOf(when: DateTime, zone: string): string | null {
  const start = startOf(when);
  const day = start === null ? null : localDay(start, zone);
  if (typeof day !== "string") return null;
  const ends = endOf({ value: day, precision: "day", zone });
  const end = endOf(when);
  return end !== null && ends !== null && instantKey(end) <= instantKey(ends) ? day : null;
}

/** Whether two dates lie on one local day: in the zone given, where there is one, or in one that either is written in. */
export const isSameDay = (a: DateTime, b: DateTime, zone: string | null): boolean =>
  [...new Set([zone ?? a.zone, a.zone, b.zone])].some((one) => {
    const day = dayOf(a, one);
    return day !== null && day === dayOf(b, one);
  });

/** Whether an old day and the date beside it are one day to a reader that counts days in the zones named besides: one local
 *  day (`isSameDay`), and in no zone named does the old one lie on a day that the other isn't settled to lie on. */
export const isSameDayIn = (old: DateTime, other: DateTime, zone: string | null, named: readonly string[]): boolean =>
  isSameDay(old, other, zone) &&
  named.every((one) => {
    const day = dayOf(old, one);
    return day === null || day === dayOf(other, one);
  });

/** Dates by the earliest instant each covers, one with an open or unknown start before them all. */
export const inOrder = (dates: readonly DateTime[]): readonly DateTime[] =>
  dates
    .map((date) => ({ date, start: startOf(date) }))
    .map(({ date, start }) => ({ date, key: start === null ? "" : instantKey(start) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map(({ date }) => date);

/** More digits than the year of any instant `found/civil-time` answers has. */
const YEAR_DIGITS = 15;
const SIGNED_YEAR = /^([+-])(\d+)(-.*)$/;
const INSTANT_KEY = /^(\d{4}|[.:]\d{15})-\d{2}-\d{2}T[\d:.]+Z$/;

/** An instant as text that sorts as the instants do, whatever the year: one of a year written in four digits as it is;
 *  one before the year 0 before those, its year counted up from the earliest; one after 9999 after them. All come after
 *  "-" and before "~". */
export function instantKey(instant: string): string {
  const [, sign, year, rest] = SIGNED_YEAR.exec(instant) ?? [];
  if (year === undefined) return instant;
  const counted = sign === "+" ? year : String(10 ** YEAR_DIGITS - Number(year));
  return `${sign === "+" ? ":" : "."}${counted.padStart(YEAR_DIGITS, "0")}${rest}`;
}

/** Whether a text is written as `instantKey` writes one. */
export const isInstantKey = (value: string): boolean => INSTANT_KEY.test(value);

/** The latest instant a when covers, for ordering; `null` for an open or unknown end. */
export function endOf(when: DateTime | null): string | null {
  if (when === null) return null;
  const span = bounds(when);
  return "refused" in span ? null : span.latest;
}

/** Compares as `order` does, for many pairs of the same dates: what a date covers is worked out at most once, since each
 *  working out asks the zone's data anew, and not at all for two days of one zone, which their calendar orders. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function orderOfMany(): (a: DateTime, b: DateTime) => "before" | "after" | "undetermined" {
  const spans = new Map<DateTime, { readonly from: string | null; readonly to: string | null }>();
  const spanOf = (when: DateTime) => {
    const known = spans.get(when);
    if (known !== undefined) return known;
    const span = bounds(when);
    const [from, to] = "refused" in span ? [null, null] : [span.earliest, span.latest];
    const keyed = { from: from === null ? null : instantKey(from), to: to === null ? null : instantKey(to) };
    spans.set(when, keyed);
    return keyed;
  };
  const isBefore = (a: DateTime, b: DateTime) => {
    const [{ to }, { from }] = [spanOf(a), spanOf(b)];
    return to !== null && from !== null && to <= from;
  };
  return (a, b) => {
    if (a.precision === "day" && b.precision === "day" && a.zone === b.zone)
      return a.value === b.value ? "undetermined" : a.value < b.value ? "before" : "after";
    return isBefore(a, b) ? "before" : isBefore(b, a) ? "after" : "undetermined";
  };
}
