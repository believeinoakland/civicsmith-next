// World dates as time reads them from outside and compares them: every value carries its precision and zone, every
// comparison is three-valued, and every day computation is `found/civil-time`'s.
import { bounds, compare, type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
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

/** The earliest instant a when covers, for ordering; `null` for an open or unknown start. */
export function startOf(when: DateTime | null): string | null {
  if (when === null) return null;
  const span = bounds(when);
  return "refused" in span ? null : span.earliest;
}

/** The latest instant a when covers, for ordering; `null` for an open or unknown end. */
export function endOf(when: DateTime | null): string | null {
  if (when === null) return null;
  const span = bounds(when);
  return "refused" in span ? null : span.latest;
}
