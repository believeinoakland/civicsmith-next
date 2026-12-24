// Days, and what an event's when says of the days it may lie in. The team's zone is not given here, so a day is held to
// lie ahead only where it has begun nowhere yet.
import { type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { DeterminationsState } from "./state.ts";

/** The furthest a zone runs ahead of UTC. */
const FURTHEST_AHEAD = 14 * 3_600_000;

/** Whether a text is a day, and one that has begun somewhere. */
export const isPastDay = (state: DeterminationsState, day: string): boolean =>
  isCalendarDate(day) && day <= new Date(state.now() + FURTHEST_AHEAD).toISOString().slice(0, 10);

/** The first and last days a when may lie in, or `null` where either is not known. */
export function daysOf(when: AsJson<DateTime> | null): { readonly from: string; readonly to: string } | null {
  if (when === null) return null;
  if (when.precision !== "edtf") {
    const day = when.value.slice(0, 10);
    return { from: day, to: day };
  }
  const band = parseEdtf(when.value);
  if ("refused" in band || band.earliest === null || band.latest === null) return null;
  return { from: band.earliest, to: band.latest };
}
