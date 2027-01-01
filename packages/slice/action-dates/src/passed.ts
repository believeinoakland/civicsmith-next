// Who is told that a date passed, in an action's history and by its item. The line is the consumer's, by the whole record's
// eyes; here is the one answer to whether a call may be told of it.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { datedFactOf, eventAttestedOnce, eventOf } from "@civicsmith/substrate-time";
import { byKey } from "./basis.ts";
import { type Days, overAt } from "./days.ts";
import { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import { seenOf } from "./shown.ts";
import { daysDue } from "./stands.ts";
import type { State } from "./state.ts";
import { DEED } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** The papers by which an event has its day, as the whole record reads it now: none where a member's word or a source's
 *  row gives it, and `null` where that can't be told. */
export function papersOf(state: State, event: Id<string>): readonly string[] | null {
  const { time, whole } = state.given;
  const held = eventOf(time, whole(), event);
  const by = held.ok ? held.value.attestations.find((one) => one.governs)?.by : undefined;
  if (by === undefined) return null;
  if (!("datedFact" in by)) return [];
  const fact = datedFactOf(time, whole(), by.datedFact);
  return fact === null ? null : [fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])];
}

/** Whether a call is told of a line that a date passed: where the date's day isn't kept from it; where it may see, or saw
 *  as it went, each paper that gave the event's day then (of a line that doesn't say which, each that the event had); and
 *  of a day counted on an office's calendar, whose offices a call may see otherwise, where that is the day it reads, or it
 *  reads the one that the whole record does. To any other it would tell of a day, or that something is hidden. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
export function isPassingTold(eyes: Eyes, date: HeldClock, { day, day_by }: Row): boolean {
  const { state } = eyes;
  const { due } = seenOf(eyes, date);
  if (due === null) return false;
  if (date.event !== null) {
    const papers =
      day_by === null ? eventAttestedOnce(state.given.time, date.event).flat() : jsonOf<readonly string[]>(day_by);
    if (papers.some((document) => eyes.hides(date, document as Id<string>))) return false;
  }
  if (!byKey(date.basis) || date.basis.office === null) return true;
  const last = daysDue(due)?.last;
  return last === day || last === daysDue(seenOf(new Eyes(state, state.given.whole()), date).due)?.last;
}

/** By which day the item of a date that the call reads as passed is known, and when it was raised: the last line it is told
 *  of, unless the date was moved later since; else its own last day and as that was over, or the date was stated. */
export function raisedBy(eyes: Eyes, date: HeldClock, days: Days) {
  const line = eyes.state
    .rows(
      sql`SELECT day, at, day_by FROM ${DEED} WHERE clock = ${date.clock} AND did = 'date_passed' ORDER BY write_order DESC`,
    )
    .find((one) => isPassingTold(eyes, date, one));
  if (line !== undefined && String(line.day) >= days.last)
    return { day: String(line.day), at: line.at as HeldClock["at"] };
  const over = overAt(days);
  return { day: days.last, at: over < date.at ? date.at : over };
}
