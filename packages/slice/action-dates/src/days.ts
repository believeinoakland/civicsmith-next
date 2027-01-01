// Days: whether a value is a date-time, which local days a due date may fall on, and today.
import { bounds, type Due, isCalendarDate, type Jurisdiction, localDay, type When } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { isObject } from "./values.ts";

const DATE_TIME = ["value", "precision", "zone"];
/** Whether a value from outside is a date-time or an instant that days can be told of. */
export function isWhen(value: unknown): value is When {
  const shaped =
    typeof value === "string" ||
    (isObject(value) &&
      Object.keys(value).length === DATE_TIME.length &&
      DATE_TIME.every((part) => typeof value[part] === "string"));
  return shaped && !("refused" in bounds(value as When));
}

/** An instant as `found/civil-time` takes one, to the second. */
export const toSecond = (at: Instant | string): string => `${new Date(Date.parse(at)).toISOString().slice(0, 19)}Z`;
/** The local day on which an instant falls in a zone. */
export function dayIn(at: Instant | string, zone: string): string {
  const day = localDay(toSecond(at), zone);
  if (typeof day !== "string") throw new TypeError(`action-dates: no day can be told in ${zone}`);
  return day;
}
/** The zone of the team's own day, by which a reminder comes and an act is dated. */
export function teamZone(jurisdiction: Jurisdiction): string {
  const zone = jurisdiction.view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : "UTC";
}
/** A calendar day given from outside. */
export const isDay = (value: string): boolean => isCalendarDate(value);

/** The first and the last local day a due date may fall on, in its own zone; `null` where an end is open. */
export type Days = { readonly first: string; readonly last: string; readonly zone: string };
export function daysOf(due: Due): Days | null {
  const each = "candidates" in due ? due.candidates : [due];
  const [one] = each;
  if (one === undefined) return null;
  const days: string[] = [];
  for (const at of each) {
    const covers = bounds(at);
    if ("refused" in covers || covers.earliest === null || covers.latest === null) return null;
    // It covers up to the first instant after it.
    days.push(
      dayIn(covers.earliest, at.zone),
      dayIn(new Date(Date.parse(covers.latest) - 1000).toISOString(), at.zone),
    );
  }
  days.sort();
  return { first: String(days[0]), last: String(days.at(-1)), zone: one.zone };
}
/** The first instant after the last day a date may fall on, in its own zone. */
export function overAt({ last, zone }: Days): Instant {
  const day = bounds({ value: last, precision: "day", zone });
  if ("refused" in day || day.latest === null) throw new TypeError("action-dates: a day of a calendar has no end");
  return instantAt(Date.parse(day.latest), "millisecond");
}
/** Every day from the first to the last goes by the day before it, so the day after one is counted without a zone. */
export const dayAfter = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** The day something was on, where that is one day. */
export const theDay = (at: When | null): string | null => {
  if (at === null) return null;
  const days = daysOf(typeof at === "string" ? { value: at, precision: "second", zone: "UTC" } : at);
  return days !== null && days.first === days.last ? days.last : null;
};
