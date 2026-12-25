// Local days, in the zone of the team's jurisdiction. A day is `YYYY-MM-DD`, so days are compared as text.
import { bounds, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { State } from "./state.ts";

// canon:sqnf2v — No jurisdiction in the product's code
function zoneOf(state: State): string {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : "UTC";
}

/** The local day an instant falls on. */
export function dayOf(state: State, instant: Instant): string {
  const day = localDay(instantAt(Date.parse(instant), "second"), zoneOf(state));
  if (typeof day !== "string") throw new Error("inquiry: an instant falls on no local day");
  return day;
}
export const today = (state: State): string => dayOf(state, state.instant());

/** Whether a text is a day of the calendar that isn't over. */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export const isDayToCome = (state: State, day: string): boolean => isCalendarDate(day) && day >= today(state);

/** When a local day begins. */
export function startOf(state: State, day: string): Instant {
  const covers = bounds({ value: day, precision: "day", zone: zoneOf(state) });
  if (!("earliest" in covers) || covers.earliest === null) throw new Error("inquiry: a day has no beginning");
  return instantAt(Date.parse(covers.earliest), "millisecond");
}
