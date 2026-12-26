// Days, as the team reads them (rule: days and offices): which day it is, on which day something falls, and how many lie
// between two.
import { bounds, localDay, type When } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { State } from "./state.ts";

/** The zone the team's own days are read in, `null` where its profiles tell none. */
export function zoneOf(state: State): string | null {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
}
function dayIn(zone: string | null, moment: number): string | null {
  const day = zone === null ? null : localDay(instantAt(moment, "second"), zone);
  return typeof day === "string" ? day : null;
}
export const teamDay = (state: State, at: Instant): string | null => dayIn(zoneOf(state), Date.parse(at));

const SECOND = 1000;
/** Up to when a date-time may fall, in milliseconds; `null` where it doesn't say. */
export function lastMoment(when: When): number | null {
  const found = bounds(when);
  return "refused" in found || found.latest === null ? null : Date.parse(found.latest);
}
/** The last day a date-time may fall on. One that names days is read where it was written, a time in the team's zone. */
export function lastDay(state: State, when: When): string | null {
  const moment = lastMoment(when);
  if (moment === null) return null;
  const timed = typeof when === "string" || when.precision === "minute" || when.precision === "second";
  return dayIn(timed ? zoneOf(state) : when.zone, moment - SECOND);
}
/** The day by which something that happened counts, never later than the day it was recorded. */
export function dayOf(state: State, when: When, recorded: Instant): string | null {
  const known = teamDay(state, recorded);
  const last = lastDay(state, when);
  return known === null || (last !== null && last < known) ? last : known;
}

const DAY = 86_400_000;
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
