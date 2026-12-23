// Days as the team keeps them: which day it is in its zone, when a day begins, and on which day a question's next turn
// falls. A day is `YYYY-MM-DD`, so that days are compared as text.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { StandingCadence } from "../contract.ts";

const DAY_MS = 86_400_000;

const numberOf = (day: string): number => Date.parse(`${day}T00:00:00Z`) / DAY_MS;
const dayAt = (n: number): string => new Date(n * DAY_MS).toISOString().slice(0, 10);

export const daysLater = (day: string, days: number): string => dayAt(numberOf(day) + days);
export const daysBetween = (from: string, to: string): number => numberOf(to) - numberOf(from);

const asOf = (ms: number): string => instantAt(ms, "second");

/** The day an instant falls on in a zone. */
export function dayIn(zone: string, ms: number): string {
  const day = localDay(asOf(ms), zone);
  if (typeof day !== "string") throw new TypeError("standing: the team's zone names none");
  return day;
}

/** When a day begins in a zone, in milliseconds since the epoch; `null` for one past what a date can write. */
export function startOf(day: string, zone: string): number | null {
  const range = dayRange(day, day, zone, asOf(0));
  return "start" in range ? Date.parse(range.start) : null;
}

/** The same day of the month, so many months after a day; the last of a month that has no such day. */
function monthsLater(day: string, months: number): string {
  const [year, month, date] = [Number(day.slice(0, 4)), Number(day.slice(5, 7)), Number(day.slice(8, 10))];
  const last = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(date, last))).toISOString().slice(0, 10);
}

/** How long a cadence is at most, in days. */
export const daysOf = (every: StandingCadence): number => (every === "daily" ? 1 : every === "weekly" ? 7 : 31);

/** The cadence a row holds. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export const cadenceOf = (held: unknown): StandingCadence => (held === "daily" || held === "weekly" ? held : "monthly");

/** The first turn after a day, of a question whose turns are counted from another. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
export function turnAfter(every: StandingCadence, from: string, day: string): string {
  if (every === "daily") return daysLater(day, 1);
  if (every === "weekly") return daysLater(from, 7 * (Math.floor(daysBetween(from, day) / 7) + 1));
  const months = 12 * (Number(day.slice(0, 4)) - Number(from.slice(0, 4))) + Number(day.slice(5, 7));
  const near = monthsLater(from, months - Number(from.slice(5, 7)));
  return near > day ? near : monthsLater(from, months - Number(from.slice(5, 7)) + 1);
}
