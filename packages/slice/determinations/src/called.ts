// The days that an act is called by, for a page, a letter and a case alike.
import { type ActDated, daysGiven } from "@civicsmith/slice-norm-answers";
import type { Event } from "@civicsmith/substrate-time";

const DAY = "\\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\\d{2})?)?";
const GIVEN = new RegExp(`^${DAY}$`, "u");
const TIME = /^\d{4}-\d{2}-\d{2}T[\d:]+$/u;
const BETWEEN = new RegExp(`^${DAY}/${DAY}$`, "u");
/** The days that an act is called by: those that the outcome goes by, where the event gives others, as where two papers
 *  give two; else the event's own, a time by its day in the zone of the outcome, or by none where that isn't known. One
 *  given as doubtful, or with an open end, is called by none: a day written is read as the day. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function daysCalled(when: Event["when"], dated: ActDated | null): ActDated["days"] {
  const value = when?.value ?? "";
  const isTime = TIME.test(value);
  const own = when === null || (dated === null && isTime) ? null : daysGiven(when, dated?.zone ?? when.zone);
  const goesBy = dated?.days ?? null;
  const isOther = goesBy !== null && (goesBy.first !== own?.first || goesBy.last !== own.last);
  return isOther ? goesBy : isTime || GIVEN.test(value) || BETWEEN.test(value) ? own : null;
}
