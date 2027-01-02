// What a call is told went of what was matched to an occurrence: the event, or the money facts of a payment, read in a
// letter whose file gave way since, or in a document that is gone. A match keeps their ids, so each is asked of its own package by them.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { factsWent } from "@civicsmith/substrate-money";
import { eventIdsSeen, eventsRemoved, knownBy } from "@civicsmith/substrate-time";
import { factWasSeen, wasSeen } from "./event-keys.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { USE_LINK } from "./tables.ts";

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** What the call is told went of what a match names, given its row; nothing of an exception, which is the member's, nor of
 *  a match made before its event had a paper that the call sees, or saw, or before the call could read a fact it pays with,
 *  which it must not learn of. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function matchedRemoved(
  state: ObligationsState,
  ctx: CallContext,
  { event = null, payment = null, made_at = null }: Pick<Row, string>,
): readonly RemovedNote[] {
  if (event !== null)
    return wasSeen(state, ctx, text(event), textOrNull(made_at))
      ? eventsRemoved(state.time, ctx, { event: text(event) as Id<string> }, "other")
      : [];
  if (payment === null) return [];
  const together = json<readonly Id<string>[]>(payment);
  const isLate = together.some((fact) => factWasSeen(state, ctx, fact, textOrNull(made_at)) === false);
  return isLate ? [] : factsWent(state.money, ctx, { together });
}

/** What the call is told went of the events linked to a power as uses of it, by the latest act that it is told of on each,
 *  by whichever id of it. A link keeps the event's id, whatever became of the event. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function usesRemoved(state: ObligationsState, ctx: CallContext, power: string): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const latest = new Map<string, Row>();
  for (const row of state.rows(
    sql`SELECT event, linked, made_at FROM ${USE_LINK} WHERE obligation = ${power} ORDER BY seq`,
  )) {
    const named = text(row.event) as Id<string>;
    const [stands] = eventIdsSeen(state.time, ctx, named);
    const isTold = knownBy(state.time, ctx, named, text(row.made_at) as Instant).length > 0;
    if (stands !== undefined && isTold) latest.set(stands.id, row);
  }
  const linked = [...latest.values()].filter((row) => Number(row.linked) === 1);
  return oneEach(linked.flatMap((row) => matchedRemoved(state, ctx, { event: text(row.event) })));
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
