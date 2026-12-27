// What a call is told went of what was matched to an occurrence: the event, or the money facts of a payment, read in a
// letter whose file gave way since. A match keeps their ids, so each is asked of its own package by them.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import type { Row } from "@civicsmith/kernel-store";
import { factsWent } from "@civicsmith/substrate-money";
import { eventsRemoved } from "@civicsmith/substrate-time";
import { json, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** What the call is told went of what a match names, given its row; nothing of an exception, which is the member's. */
// canon:tnxf4b — The removal of cited material is never silent
export function matchedRemoved(
  { time, money }: ObligationsState,
  ctx: CallContext,
  { event = null, payment = null }: Pick<Row, string>,
): readonly RemovedNote[] {
  if (event !== null) return eventsRemoved(time, ctx, { event: text(event) as Id<string> }, "other");
  return payment === null ? [] : factsWent(money, ctx, { together: json<readonly Id<string>[]>(payment) });
}

/** What the call is told went of what an occurrence was matched to, given the match that governs for it and each later
 *  one that it doesn't see. */
// canon:tnxf4b — The removal of cited material is never silent
export const matchesRemoved = (
  state: ObligationsState,
  ctx: CallContext,
  matches: readonly Row[],
): readonly RemovedNote[] =>
  matches.length === 0 || bundlesGaveWay(state.record, ctx).size === 0
    ? []
    : oneEach(matches.flatMap((match) => matchedRemoved(state, ctx, match)));
