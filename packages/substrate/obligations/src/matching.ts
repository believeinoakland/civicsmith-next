// A member's match of an occurrence, recorded beside the obligation and never in its place.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { append, sql } from "@civicsmith/kernel-store";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { isOccurrenceKey, occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { type EventId, eventKnownAs, eventOf, keptAt } from "@civicsmith/substrate-time";
import type { Match, MatchTakenBack, ObligationId } from "../contract.ts";
import { markDue } from "./acts.ts";
import { parseMatch } from "./declare.ts";
import { asStands, keptSince, keptUnder, keyWritten } from "./event-keys.ts";
import { hypothesisFence } from "./fields.ts";
import { forceReader } from "./force.ts";
import { fieldsOf, seenHeld } from "./held.ts";
import { eventNamed, triggerNamed } from "./named.ts";
import { governingMatch, isNotOwed } from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import { idText, memberReason, text } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn } from "./state.ts";
import { MATCH } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Takes an obligation, an occurrence's key, one of an event, an exception of the current version or the money facts
 *  that pay it, and a reason, and records the member's match with the current version; or, with none of the three, that
 *  the member takes back the one they see govern. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
// canon:y4pe10 — From a clause to a question
export async function matchRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Match | MatchTakenBack,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "obligation_unknown"
  | "occurrence_unknown"
  | "occurrence_unread"
  | "event_unknown"
  | "exception_unknown"
  | "fact_unknown"
  | "not_a_pay_obligation"
  | "nothing_matched"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseMatch(given);
  if (!args.ok) return args;
  const a = args.value;
  const named = [a.event !== null, a.exception !== null, a.payment !== null].filter(Boolean).length;
  if (named > 1) return refuse("arguments_malformed");
  if (a.payment !== null && (a.payment.length === 0 || a.payment.some((one) => idText(one) === null)))
    return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(a.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", a.reason));
  const fence = hypothesisFence(state, [a.event, a.payment, a.occurrence, reason]);
  if (fence !== null) return fence;
  const held = seenHeld(state, ctx, a.obligation);
  if (held === null) return refuse("obligation_unknown");
  const id = text(held.row.id);
  const fields = fieldsOf(held);
  if (!isOccurrenceKey(a.occurrence)) return refuse("occurrence_unknown");
  // Of an event nothing is awaited from here on, so that none is joined or parted between this and the writing.
  const found =
    fields.trigger.kind === "event"
      ? eventNamed(state, ctx, held, a.occurrence)
      : await triggerNamed(state, ctx, held, a.occurrence, state.now());
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (found.trigger === null) return refuse(found.unread.length > 0 ? "occurrence_unread" : "occurrence_unknown");
  if (isNotOwed(state, ctx, fields, found.trigger, found.resting, forceReader(state, ctx, fields)))
    return refuse("occurrence_unknown");
  // What the occurrence's key was made of may have gone while it was looked for.
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  if (seenHeld(state, ctx, id) === null) return refuse("obligation_unknown");
  if (a.event !== null && !eventOf(state.time, ctx, a.event).ok) return refuse("event_unknown");
  if (a.exception !== null && (a.exception < 0 || a.exception >= fields.exceptions.length))
    return refuse("exception_unknown");
  if (a.payment !== null) {
    if (fields.performance.moneyFacts.length === 0) return refuse("not_a_pay_obligation");
    for (const fact of a.payment) if (!factOf(state.money, ctx, fact).ok) return refuse("fact_unknown");
  }
  const { trigger, resting } = found;
  const of = { obligation: id, trigger, resting };
  const events = [...(trigger.kind === "event" ? [trigger.ref] : []), ...(a.event === null ? [] : [a.event])];
  const byEvents = keptAt(
    state.time,
    ctx,
    events.map((one) => one as Id<string>),
    state.now(),
  );
  const at = keptSince(state, ctx, (a.payment ?? []) as readonly Id<string>[], byEvents);
  return inTransaction<Match | MatchTakenBack, "nothing_matched">(state, ctx, (tx) => {
    // Asked as it is written: of two who take back at once, the second finds nothing.
    const governs = named === 0 ? governingMatch(state, ctx, of, at) : null;
    const back = governs?.match == null ? null : asStands(state, ctx, governs.match);
    // One that the call is told nothing of is taken back by nobody here: another match corrects it.
    if (governs !== null && back === null) return refuse("nothing_matched");
    const [last] = runIn(tx, sql`SELECT MAX(seq) AS seq FROM ${MATCH} WHERE obligation = ${id}`);
    const seq = last === undefined || last.seq === null ? 1 : Number(last.seq) + 1;
    must(
      append(tx, MATCH, {
        obligation: id,
        seq,
        occurrence: governs?.row ? keptUnder(governs.row) : keyWritten(state, ctx, of),
        version: Number(held.row.version),
        event: a.event === null ? null : eventKnownAs(state.time, ctx, a.event as Id<string>),
        exception: a.exception,
        payment: a.payment === null ? null : JSON.stringify([...new Set(a.payment)]),
        reason,
        author: ctx.caller,
        made_at: at,
        taken_back: governs === null ? null : Number(governs.row?.seq),
      }),
      "a match",
    );
    markDue(tx);
    if (back !== null) return accept({ match: back, reason, by: ctx.caller, at });
    const made: Match = {
      occurrence: occurrenceKeyOf(id as ObligationId, trigger.kind, trigger.ref),
      version: Number(held.row.version),
      event: a.event as EventId | null,
      exception: a.exception,
      payment: a.payment === null ? null : ([...new Set(a.payment)] as MoneyFactId[]),
      reason,
      by: ctx.caller,
      at,
    };
    return accept(asStands(state, ctx, made) ?? made);
  });
}
