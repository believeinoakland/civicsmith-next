// What a calculation is named as measured evidence of: judged as it is made, kept with what sets each occurrence
// running, and named again only to who may see that too.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, type Transaction } from "@civicsmith/kernel-store";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import {
  type EvidenceAsk,
  type ObligationId,
  type OccurrenceRead,
  obligationOf,
  occurrenceAt,
} from "@civicsmith/substrate-obligations";
import {
  EVENTS_CONCERNING_MAX,
  eventIdsSeen,
  eventKnownAs,
  eventOf,
  eventsConcerning,
  knownBy,
} from "@civicsmith/substrate-time";
import type { CalculationId, EvidenceOf } from "../contract.ts";
import { keepNames } from "./behind.ts";
import { lastDay } from "./compute.ts";
import { behindOf } from "./documents.ts";
import { must } from "./outcome.ts";
import { idText, isObject, keysAre } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { type Rests, restsSeen } from "./stated.ts";
import { CALC_EVIDENCE } from "./tables.ts";

/** An event's id, where an act's number may stand too. */
const EVENT = /^EVT-/;

/** What sets an occurrence running, as kept: an event, with the entity it sets it running by concerning; or what a
 *  source's item rests on, nothing beside the obligation for a date or a recurrence. */
export type Started = { readonly event: string; readonly concerning: string } | { readonly rests: Rests };

/** An occurrence named as measured, with what sets it running: `null` where nothing says whom that may be shown to. */
export type EvidenceNamed = EvidenceOf & { readonly started: Started | null };

/** What a calculation names as evidence, from outside, or the code refusing it: an obligation the call may see, and an
 *  occurrence obligations derives of it now. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export async function evidenceOf(
  state: AnalysisState,
  ctx: CallContext,
  given: readonly unknown[],
): Promise<readonly EvidenceNamed[] | "arguments_malformed" | "evidence_refused"> {
  const out: EvidenceNamed[] = [];
  const asOf = instantAt(state.nowMs(), "second");
  for (const one of given) {
    if (!isObject(one) || !keysAre(one, ["obligation", "occurrence"])) return "arguments_malformed";
    if (idText(one.obligation) === null || typeof one.occurrence !== "string") return "arguments_malformed";
    const { obligation, occurrence } = one as { readonly obligation: string; readonly occurrence: string };
    const read = await occurrenceAt(state.obligations, ctx, { obligation, occurrence, asOf });
    if (!read.ok) return "evidence_refused";
    const started = startedBy(state, ctx, read.value);
    out.push({
      ...{ obligation: read.value.obligation, started },
      occurrence: keyKnown(state, ctx, read.value.obligation, { occurrence: read.value.occurrence.key, started }),
    });
  }
  return out;
}

/** The key by which the call knows an occurrence, given that which it has or was named by: where others were joined into
 *  the event that set it off, that of the event that the call knew (`eventKnownAs`), so that no other's is answered, and
 *  each has its own again once two are parted. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const keyKnown = (
  state: AnalysisState,
  ctx: CallContext,
  obligation: ObligationId,
  { occurrence, started }: Pick<EvidenceNamed, "occurrence" | "started">,
): EvidenceOf["occurrence"] =>
  started === null || "rests" in started
    ? occurrence
    : occurrenceKeyOf(obligation, "event", eventKnownAs(state.time, ctx, started.event as Id<string>));

/** The keys under which what measured an occurrence may be kept, with the event whose id each was made of, `null` where
 *  nobody has to be asked whether the call knew it: several where others were joined into the event that sets it off. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function keysOf(
  state: AnalysisState,
  ctx: CallContext,
  { obligation, occurrence, trigger }: EvidenceAsk,
): ReadonlyMap<string, Id<string> | null> {
  const ids = trigger.kind === "event" ? eventIdsSeen(state.time, ctx, trigger.ref as Id<string>) : [];
  return ids.length < 2
    ? new Map([[occurrence, null]])
    : new Map(ids.map(({ id }) => [occurrenceKeyOf(obligation, "event", id), id as string as Id<string>]));
}

function startedBy(state: AnalysisState, ctx: CallContext, read: OccurrenceRead): Started | null {
  const { kind, ref } = read.occurrence.trigger;
  if (kind === "event") {
    const held = obligationOf(state.obligations, ctx, read.obligation, read.asOf.slice(0, 10));
    const trigger = held.ok ? held.value.fields.trigger : null;
    const event = eventKnownAs(state.time, ctx, ref as Id<string>);
    return trigger?.kind === "event" ? { event, concerning: trigger.entity } : null;
  }
  if (kind !== "source") return { rests: [] };
  const documents = (read.trigger?.passages ?? []).map((one) => one.document as string);
  const on = [...new Set([...documents, ...(state.sees(ctx, ref) ? [ref] : [])])];
  return on.length === 0 ? null : { rests: on.map((id) => [[id]]) };
}

/** Writes what a calculation is evidence of beside it, with what stands behind each obligation. */
export function keepEvidence(
  state: AnalysisState,
  tx: Transaction,
  ctx: CallContext,
  { calculation, evidence }: { readonly calculation: CalculationId; readonly evidence: readonly EvidenceNamed[] },
): void {
  for (const { obligation, occurrence, started } of evidence) {
    must(
      append(tx, CALC_EVIDENCE, {
        ...{ calculation, obligation, occurrence },
        started: started === null ? null : JSON.stringify(started),
      }),
      "a calculation's evidence",
    );
    keepNames(tx, obligation, behindOf(state, ctx, { ids: [obligation] }));
  }
}

/** Whether the call may see what set an occurrence running, as it was read at that instant: an event, as obligations
 *  finds it, only where the call sees it named as concerning the one the obligation waits on; and, where that is one with
 *  others now, where it knew the event by that id, or the two were one by then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function startedSeen(state: AnalysisState, ctx: CallContext, started: Started | null, at: Instant): boolean {
  if (started === null) return false;
  if ("rests" in started) return restsSeen(state, ctx, started.rests, at);
  const event = eventOf(state.time, ctx, started.event);
  if (!event.ok) return false;
  const day = event.value.when === null ? null : lastDay(event.value.when);
  const window = day === null ? null : { from: day, to: day };
  const kinds = [event.value.kind];
  const read = eventsConcerning(state.time, ctx, started.concerning, kinds, EVENTS_CONCERNING_MAX, window);
  const { id, aliases } = event.value;
  const isKnown = () => knownBy(state.time, ctx, started.event as Id<string>, at).length > 0;
  return (
    read.ok && read.value.events.some((one) => one.id === id) && (!aliases.some((one) => EVENT.test(one)) || isKnown())
  );
}
