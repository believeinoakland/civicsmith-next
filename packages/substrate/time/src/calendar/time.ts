// All that calendar asks of time, in one place: events by time's own reads, and the kind of an event's id. No statement
// of calendar's names a table of time's.
import { parseId } from "@civicsmith/kernel-grammar";
import type { EventId } from "../../contract.ts";
import { EVENT_ID } from "../declare.ts";

export { dateGiven } from "../events.ts";
export {
  attestationSeen,
  eventGrade,
  eventIdsConcerning,
  eventListed,
  eventOf,
  noHypothesisCited,
  teamTime,
} from "../handle.ts";
export { eventsOutside } from "../resting.ts";

/** An event's id from outside, or `null` where it is not of that form. */
export function eventIdOf(value: unknown): EventId | null {
  const parsed = parseId(EVENT_ID, value);
  return parsed.ok ? parsed.value : null;
}
