// Weeks by ISO 8601: a week runs from Monday and belongs to the year its Thursday is in.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { SealWeek, WeekMalformed } from "../contract.ts";

const DAY = 86_400_000;
const WRITTEN = /^(\d{4})-W(\d{2})$/;

/** The days from 1970-01-01 to the one an instant falls on. */
const dayOf = (at: string): number => Math.floor(Date.parse(at) / DAY);

/** The Monday on or before a day. 1970-01-01 was a Thursday, three days after one. */
const mondayOf = (day: number): number => day - ((((day + 3) % 7) + 7) % 7);

/** The Monday of a year's first week, which is the one 4 January is in. */
const firstMonday = (year: string): number => mondayOf(dayOf(`${year}-01-04T00:00:00Z`));

/** The name of the week that begins on a Monday, or `null` where the week begins or ends outside the years an instant
 *  is written in: `weekSpan` could not say when it does. */
function nameOf(monday: number): SealWeek | null {
  const [from, thursday, until] = [monday, monday + 3, monday + 7].map((day) => new Date(day * DAY).toISOString());
  if (from?.length !== 24 || thursday === undefined || until?.length !== 24) return null;
  const year = thursday.slice(0, 4);
  const week = (monday - firstMonday(year)) / 7 + 1;
  return `${year}-W${String(week).padStart(2, "0")}` as SealWeek;
}

/** The Monday a week's name says, whether or not its year has a week of that number. */
function mondayNamed(text: string): number | null {
  const [, year, week] = WRITTEN.exec(text) ?? [];
  return year === undefined ? null : firstMonday(year) + (Number(week) - 1) * 7;
}

export function weekOf(at: Instant): SealWeek {
  const week = nameOf(mondayOf(dayOf(at)));
  if (week === null) throw new RangeError("the week is not wholly within the years an instant is written in");
  return week;
}

export function weekSpan(week: SealWeek): { readonly from: Instant; readonly until: Instant } {
  const monday = mondayNamed(week);
  if (monday === null) throw new TypeError("weekSpan takes a week");
  return { from: instantAt(monday * DAY, "second"), until: instantAt((monday + 7) * DAY, "second") };
}

export function readWeek(text: string): Outcome<SealWeek, WeekMalformed> {
  const monday = typeof text === "string" ? mondayNamed(text) : null;
  // A number the year has no week for falls in another year, whose own name for that week differs.
  return monday !== null && nameOf(monday) === text
    ? { ok: true, value: text as SealWeek }
    : { ok: false, code: "week_malformed" };
}
