// Local days, in the team's own zone. A day is `YYYY-MM-DD`, so that days are compared as text.
import { bounds, type DateTime, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { DAY_MS } from "./limits.ts";
import type { ProjectsState } from "./state.ts";
import { isObject } from "./values.ts";

// canon:sqnf2v — No jurisdiction in the product's code
function zoneOf(state: ProjectsState): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
}

/** The local day an instant falls on. */
export function dayOf(state: ProjectsState, instant: string): string {
  const day = localDay(instantAt(Date.parse(instant), "second"), zoneOf(state));
  return typeof day === "string" ? day : instant.slice(0, 10);
}
export const dayNow = (state: ProjectsState): string => dayOf(state, instantAt(state.now(), "second"));

/** Whether a text is a real day that has not passed. */
export const isDayAhead = (state: ProjectsState, day: string): boolean => isCalendarDate(day) && day >= dayNow(state);

const numberOf = (day: string): number => Date.parse(`${day}T00:00:00Z`) / DAY_MS;
export const daysBetween = (from: string, to: string): number => numberOf(to) - numberOf(from);

export const asWhen = (state: ProjectsState, day: string): DateTime => ({
  value: day,
  precision: "day",
  zone: zoneOf(state),
});

/** The instants a local day begins and ends at. */
export function edgesOf(state: ProjectsState, day: string): { readonly from: Instant; readonly to: Instant } {
  const covered = bounds(asWhen(state, day));
  const [from, to] = "earliest" in covered ? [covered.earliest, covered.latest] : [null, null];
  const start = Date.parse(from ?? `${day}T00:00:00Z`);
  return { from: instantAt(start, "second"), to: instantAt(to === null ? start + DAY_MS : Date.parse(to), "second") };
}
