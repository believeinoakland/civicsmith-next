// All that calendar asks of time's contract beside its reads: the kind of an event's id.
import { parseId } from "@civicsmith/kernel-grammar";
import { EVENT_ID, type EventId } from "@civicsmith/substrate-time";

/** An event's id from outside, or `null` where it is not of that form. */
export function eventIdOf(value: unknown): EventId | null {
  const parsed = parseId(EVENT_ID, value);
  return parsed.ok ? parsed.value : null;
}
