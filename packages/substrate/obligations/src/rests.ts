// What a recorded change of state rests on beyond its obligation, and whether a call may see it. The consumer derives
// with the scheduler's sight, which is every project; a member reads a recorded change only where they may see all it
// rests on: the obligation, the occurrence's trigger, the governing match's event or money facts, the measured evidence
// that counted, and the events and norms its source's in-force answer names. A public document a hidden project
// captured is held team-wide and seen by all; what rests on confidential material or a project's own thinking is
// withheld.
import type { CallContext } from "@civicsmith/kernel-ops";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import type { EvidenceAsk, Match, ObligationId, OccurrenceTrigger } from "../contract.ts";
import { seenHeld } from "./held.ts";
import { dayBand, isObject, json, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** What a derived state rests on beyond its obligation: the name of the trigger source that answered its trigger
 *  (`null` for a trigger of another kind); the governing match's event or money facts (`null` where no match governs,
 *  or it names an exception); and the measured evidence that counted, with what its source was asked (`null` where none
 *  counted). Recorded with each change of state. */
export type Rests = {
  readonly triggerSource: string | null;
  readonly match: { readonly event: EventId | null; readonly payment: readonly MoneyFactId[] | null } | null;
  readonly evidence: { readonly source: string; readonly calculation: string; readonly ask: EvidenceAsk } | null;
};

/** What a governing match rests on. */
export const matchRests = (match: Match | null): Rests["match"] =>
  match === null || (match.event === null && match.payment === null)
    ? null
    : { event: match.event, payment: match.payment };

/** Whether two records of what a state rests on name the same match. */
export const sameMatch = (a: Rests["match"], b: Rests["match"]): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The event and norm ids a source's in-force answer names, wherever in it they stand. */
function idsIn(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    if (value.startsWith("EVT-") || value.startsWith("STD-")) out.push(value);
  } else if (Array.isArray(value)) for (const one of value) idsIn(one, out);
  else if (isObject(value)) for (const one of Object.values(value)) idsIn(one, out);
  return out;
}

/** Whether the call may see an occurrence's trigger: an event it may read, or an item its source answers it; a date or
 *  a recurrence's instance rests on nothing beyond the obligation. */
function triggerSeen(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  trigger: OccurrenceTrigger,
  name: string | null,
): boolean {
  if (trigger.kind === "event") return eventOf(state.time, ctx, trigger.ref).ok;
  if (trigger.kind !== "source") return true;
  const source = name === null ? undefined : state.slots.triggers.get(name);
  if (source === undefined) return false;
  const band = trigger.when === null ? null : dayBand(trigger.when);
  const from = band?.earliest ?? band?.latest ?? "0001-01-01";
  const to = band?.latest ?? band?.earliest ?? "9999-12-31";
  const read = source(ctx, { obligation: obligation as ObligationId, from, to });
  return read.ok && read.value.some((one) => one.ref === trigger.ref);
}

/** Whether the call may see what a recorded change of state rests on, the obligation aside. */
function restsSeen(state: ObligationsState, ctx: CallContext, row: Record<string, unknown>): boolean {
  const rests = json<Rests>(row.rests);
  if (rests.match !== null) {
    if (rests.match.event !== null && !eventOf(state.time, ctx, rests.match.event).ok) return false;
    for (const fact of rests.match.payment ?? []) if (!factOf(state.money, ctx, fact).ok) return false;
  }
  if (rests.evidence !== null) {
    const { source: name, calculation, ask } = rests.evidence;
    const source = state.slots.evidence.get(name);
    const read = source === undefined ? null : source(ctx, ask);
    if (read === null || !read.ok || !read.value.some((one) => one.calculation === calculation)) return false;
  }
  const derivation = json<{ readonly sourceInForce: unknown }>(row.derivation);
  for (const id of idsIn(derivation.sourceInForce)) {
    const seen = id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : normOf(state.norms, ctx, id as NormId).ok;
    if (!seen) return false;
  }
  return triggerSeen(state, ctx, text(row.obligation), json<OccurrenceTrigger>(row.trigger), rests.triggerSource);
}

/** Whether the call may see a recorded change of state, memoised for one read by obligation. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export function transitionSight(state: ObligationsState, ctx: CallContext): (row: Record<string, unknown>) => boolean {
  const memo = new Map<string, boolean>();
  return (row) => {
    const obligation = text(row.obligation);
    let seen = memo.get(obligation);
    if (seen === undefined) {
      seen = seenHeld(state, ctx, obligation) !== null;
      memo.set(obligation, seen);
    }
    return seen && restsSeen(state, ctx, row);
  };
}
