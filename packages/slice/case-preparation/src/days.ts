// The days of the world, read in the team's own zone. What is cut to a day for an unnamed source's sake is never read
// here: that is by UTC (`slice/case-document`'s `dayOf`).
import { localDay } from "@civicsmith/found-civil-time";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { PreparingState } from "./state.ts";
import { isObject } from "./values.ts";

// canon:sqnf2v — No jurisdiction in the product's code
export function zoneOf(state: PreparingState): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
}
export function dayIn(state: PreparingState, at: Instant): string {
  const day = localDay(`${at.slice(0, 19)}Z` as Instant, zoneOf(state));
  return typeof day === "string" ? day : at.slice(0, 10);
}
