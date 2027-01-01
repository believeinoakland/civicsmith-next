// Who is told that a date passed: in an action's history, by a member's mark on the action, and by its item. The line is
// the consumer's, by the whole record's eyes; here is the one answer to whether a call may be told of it.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { datedFactOf, eventAttestedOnce, eventOf, eventOffs } from "@civicsmith/substrate-time";
import { byKey } from "./basis.ts";
import { type Days, overAt } from "./days.ts";
import { Eyes } from "./eyes.ts";
import { clockById, type HeldClock } from "./held.ts";
import { seenOf } from "./shown.ts";
import { daysDue } from "./stands.ts";
import type { State } from "./state.ts";
import { DEED } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** The papers by which an event gives its day, as the whole record reads it now: of the attestation that governs, and of
 *  the one that states its status where one before it put the event off or canceled it, since whoever doesn't see the later
 *  one reads no day; else its status hides nothing of the day. None where a member's word or a source's row says both, and
 *  `null` where that can't be told. */
export function papersOf(state: State, event: Id<string>): readonly string[] | null {
  const { time, whole } = state.given;
  const held = eventOf(time, whole(), event);
  const offs = eventOffs(time, whole(), event, true);
  if (!held.ok || offs === null) return null;
  const { attestations, statusBy } = held.value;
  const saying = [attestations.find(({ governs }) => governs)];
  const wasOff = offs.stated.slice(1).some((one) => !("off" in one) || one.off);
  if (statusBy !== null && wasOff) saying.push(attestations.find(({ id }) => id === statusBy));
  const papers: string[] = [];
  for (const one of saying) {
    // After a parting the other event may hold what states the status.
    if (one === undefined) return null;
    if (!("datedFact" in one.by)) continue;
    const fact = datedFactOf(time, whole(), one.by.datedFact);
    if (fact === null) return null;
    papers.push(fact.passage.document, ...(one.by.passage === null ? [] : [one.by.passage.document]));
  }
  return papers;
}

/** Whether a call is told of a line that a date passed: where the date's day isn't kept from it; where it may see, or saw
 *  as it went, each paper by which the event gave its day then (of a line that doesn't say which, each that the event
 *  had); and of a day counted on an office's calendar, whose offices a call may see otherwise, where that is the day it reads, or it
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
/** Whether a call is told of a line of `deed`, as far as that goes by a date that passed: of any other, yes. */
export function isLineTold(eyes: Eyes, line: Row): boolean {
  if (line.did !== "date_passed") return true;
  const date = clockById(eyes.state, String(line.clock));
  return date !== null && isPassingTold(eyes, date, line);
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
