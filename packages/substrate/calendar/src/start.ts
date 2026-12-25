// Starting calendar.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Calendar, CalendarStart } from "../contract.ts";

/** Answers time's own handle, by which time serves what this package passes on. */
export function startCalendar({ time }: CalendarStart): Outcome<Calendar, never> {
  return { ok: true, value: time };
}
