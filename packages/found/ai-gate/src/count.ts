// The one tool of an item that counts days: an AI does no sums, and takes a last day or a number of days from here. It
// counts as `found/civil-time` does: the day counted from is left out and the last one is counted.

import type { Counted, Tool } from "../contract.ts";
import { frozen } from "./frozen.ts";

export const COUNT_DAYS: Tool = frozen({
  name: "count_days",
  does: 'Counts days exactly. The day that is counted from isn\'t counted itself, and the last day is. "from": that day. "to": either a number of days, such as "10", or "-10" to count back, and the answer gives the day it leads to; or a second day, and the answer gives how many days that one comes after the first, with a minus where it comes before. "kind": "calendar" for every day, or "business", which passes over Saturdays, Sundays and the holidays given. "holidays": those days, with a comma between, or "none". Every day is written as YYYY-MM-DD. A last day that falls on a weekend or a holiday isn\'t moved.',
  takes: ["from", "to", "kind", "holidays"],
});

/** What the tool answers where it can't count. */
export const NOT_COUNTED =
  'Nothing was counted. "from" is a day as YYYY-MM-DD; "to" is such a day, or a whole number of days; "kind" is "calendar" or "business"; "holidays" is "none", or such days with commas between; and no more than 9999 days are counted.';

const DAY_MS = 86_400_000;
const MOST = 9999;

/** A day's number, or `null` where the text is no day of the calendar. */
function dayOf(text: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const at = Date.parse(`${text}T00:00:00Z`);
  return Number.isNaN(at) || dayText(at / DAY_MS) !== text ? null : at / DAY_MS;
}
const dayText = (day: number): string => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Whether a text is a day of the calendar, as the tool writes it. */
export const isDayWritten = (text: unknown): boolean => typeof text === "string" && dayOf(text) !== null;

/** What the tool answers to its four arguments, or `null` where it can't count by them. */
export function countDays([from = "", to = "", kind = "", holidays = ""]: readonly string[]): Counted | null {
  const [first, second] = [dayOf(from.trim()), dayOf(to.trim())];
  const how = kind.trim();
  const closed = holidays.trim() === "none" ? [] : holidays.split(",").map((one) => dayOf(one.trim()));
  if (first === null || closed.includes(null) || (how !== "calendar" && how !== "business")) return null;
  const counts = (day: number): boolean => {
    // Day 0 was a Thursday.
    const weekday = (((day + 4) % 7) + 7) % 7;
    return how === "calendar" || (weekday !== 0 && weekday !== 6 && !closed.includes(day));
  };
  if (second !== null) {
    if (Math.abs(second - first) > MOST) return null;
    const way = second < first ? -1 : 1;
    let days = 0;
    for (let day = first; day !== second; ) {
      day += way;
      if (counts(day)) days += way;
    }
    return { from: dayText(first), to: dayText(second), days, kind: how };
  }
  if (!/^-?\d{1,4}$/.test(to.trim())) return null;
  const days = Number(to.trim());
  let day = first;
  for (let left = Math.abs(days); left > 0; ) {
    day += Math.sign(days);
    if (counts(day)) left -= 1;
  }
  const reached = dayText(day);
  return isDayWritten(reached) ? { from: dayText(first), to: reached, days: days + 0, kind: how } : null;
}

/** Each true count that shows whether a day lies within so many days of another: the last day, how far the day lies from
 *  the first, and the same from the other end. */
export function waysToCount(
  { from, days, kind }: Pick<Counted, "from" | "days" | "kind">,
  day: string | null = null,
  holidays = "none",
): readonly Counted[] {
  const asked: readonly (readonly [string, string])[] = [
    [from, String(days)],
    ...(day === null
      ? []
      : ([
          [from, day],
          [day, from],
          [day, String(-days)],
        ] as const)),
  ];
  return asked.flatMap(([one, other]) => countDays([one, other, kind, holidays]) ?? []);
}
