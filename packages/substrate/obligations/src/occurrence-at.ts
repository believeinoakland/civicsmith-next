// One occurrence read by its key, with what its trigger's date and its obligation's source rest on.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { clauseAt } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import { datedFactOf, eventOf } from "@civicsmith/substrate-time";
import type {
  ObligationId,
  OccurrenceGround,
  OccurrenceRead,
  OccurrenceTrigger,
  OccurrenceUnread,
  SourceUnread,
} from "../contract.ts";
import { fieldsOf, type Held, inForceOn, periodOf, seenHeld } from "./held.ts";
import { EVERY_DAY, triggerNamed } from "./named.ts";
import { afterWithdrawal, dayOf, deriveOccurrence, instantOf, isKey } from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** What the trigger's date rests on, or `null` where the obligation itself states it. */
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
function triggerGround(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  trigger: OccurrenceTrigger,
): OccurrenceGround | null {
  const unknown: OccurrenceGround = { grade: { scale: "capture", letter: null }, passages: [] };
  if (trigger.kind === "event") {
    const event = eventOf(state.time, ctx, trigger.ref);
    const governs = event.ok ? event.value.attestations.find((one) => one.governs) : undefined;
    if (governs === undefined) return unknown;
    const fact = "datedFact" in governs.by ? datedFactOf(state.time, ctx, governs.by.datedFact) : null;
    return { grade: governs.grade, passages: fact === null ? [] : [fact.passage] };
  }
  const fields = fieldsOf(held);
  if (trigger.kind !== "source" || fields.trigger.kind !== "source") return null;
  const ask = { obligation: text(held.row.id) as ObligationId, ...EVERY_DAY };
  const read = state.slots.triggers.get(fields.trigger.source)?.(ctx, { ...ask, ref: trigger.ref as Id<string> });
  const grade = read?.ok === true ? read.value.find((one) => one.ref === trigger.ref)?.grade : undefined;
  return grade === undefined ? unknown : { grade, passages: [] };
}

/** What the obligation's source rests on, as the call reads it. */
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:0r5d1h — An obligation from practice or a dependency is always labeled as such
function sourceGround(state: ObligationsState, ctx: CallContext, held: Held): OccurrenceGround {
  const { source } = fieldsOf(held);
  const passages = (held: readonly CitedPassage[], letter: "C" | null = null): OccurrenceGround => ({
    grade: { scale: "capture", letter },
    passages: held.map(({ document, extent }) => ({ document, extent })),
  });
  switch (source.kind) {
    case "norm":
    case "court": {
      if (source.path !== null) {
        const portion = portionOf(state.norms, ctx, source.norm, source.path);
        return passages(portion.ok ? [portion.value.passage] : []);
      }
      const norm = normOf(state.norms, ctx, source.norm);
      return passages(norm.ok && norm.value.held.state === "text" ? norm.value.held.text : []);
    }
    case "clause": {
      const clause = clauseAt(state.contracts, ctx, source.clause);
      return clause.ok ? passages([clause.value.clause.passage], "C") : passages([]);
    }
    case "recommendation":
      return passages([source.cites]);
    case "practice":
      return passages(source.cites);
    case "dependency": {
      const author = held.versions.at(-1)?.by;
      if (author === undefined) throw new TypeError("obligations: an obligation holds no version");
      return { grade: { scale: "testimony", letter: "D", author }, passages: [] };
    }
  }
}

/** Takes an obligation, an occurrence's key and the instant, and answers the occurrence with what it rests on. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:8ghvb1 — Undetermined is a first-class answer
export async function occurrenceAtRun(
  state: ObligationsState,
  ctx: CallContext,
  ask: { readonly obligation: string; readonly occurrence: string; readonly asOf: string },
): Promise<
  Outcome<
    OccurrenceRead,
    "date_malformed" | "obligation_unknown" | "occurrence_unknown" | OccurrenceUnread,
    { readonly unread?: readonly SourceUnread[] }
  >
> {
  const asOf = instantOf(ask.asOf);
  if (asOf === null) return refuse("date_malformed");
  const held = seenHeld(state, ctx, ask.obligation);
  if (held === null) return refuse("obligation_unknown");
  if (!isKey(ask.occurrence)) return refuse("occurrence_unknown");
  const key = ask.occurrence;
  const id = text(held.row.id);
  const fields = fieldsOf(held);
  const found = await triggerNamed(state, ctx, held, key, asOf);
  const { trigger } = found;
  if (trigger === null)
    return found.unread.length > 0
      ? refuse("occurrence_unread", { unread: found.unread })
      : refuse("occurrence_unknown");
  if (afterWithdrawal(trigger, textOrNull(held.row.withdrawn_at))) return refuse("occurrence_unknown");
  const version = Number(held.row.version);
  const inForce = inForceOn(state, ctx, fields, dayOf(state, asOf), periodOf(state, ctx, fields));
  const derived = deriveOccurrence(state, ctx, id, version, fields, trigger, asOf, inForce, found.resting);
  return accept({
    obligation: id as ObligationId,
    version,
    asOf,
    occurrence: derived.occurrence,
    trigger: triggerGround(state, ctx, held, trigger),
    source: sourceGround(state, ctx, held),
    unread: derived.unread,
  });
}
