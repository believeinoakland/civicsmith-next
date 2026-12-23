// Local days, in the team's own zone.
import { bounds, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { InquiryState } from "./state.ts";
import { isObject } from "./values.ts";

// canon:sqnf2v — No jurisdiction in the product's code
export function zoneOf(state: InquiryState): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
}

/** The local day an instant falls on. */
export function dayOf(state: InquiryState, instant: string): string {
  const day = localDay(instantAt(Date.parse(instant), "second"), zoneOf(state));
  return typeof day === "string" ? day : instant.slice(0, 10);
}
export const dayNow = (state: InquiryState): string => dayOf(state, instantAt(state.now(), "second"));

/** Whether a text is a day a wait may have: a real one that has not passed. */
export const isDayAhead = (state: InquiryState, day: string): boolean => isCalendarDate(day) && day >= dayNow(state);

/** The instant a local day begins. */
export function startOf(state: InquiryState, day: string): Instant {
  const covered = bounds({ value: day, precision: "day", zone: zoneOf(state) });
  const from = "earliest" in covered ? covered.earliest : null;
  return instantAt(Date.parse(from ?? `${day}T00:00:00Z`), "second");
}
