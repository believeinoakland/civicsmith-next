// The act by which a member ties a fact to an event recorded later, or takes that back. Every one is kept, and which holds
// is read by `concernsOf`.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventOf, eventWithdrawn } from "@civicsmith/substrate-time";
import type { MoneyFactId } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { parseTieToEvent } from "./declare.ts";
import { concernsOf, isEvent, seenRow, withdrawnOf } from "./facts.ts";
import { nextPosition } from "./feed.ts";
import { accept, refuse } from "./outcome.ts";
import { text } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { EVENT_TIE } from "./tables.ts";

/** Ties a fact to an event, or takes that back. Whether it stands so already is judged by what the caller sees alone, one
 *  withdrawn for them counting as an event: else a refusal, or none, would tell that another is tied. Nothing here waits,
 *  so nothing moves between what is judged and what is written. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function tieToEventRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly fact: MoneyFactId },
    "arguments_malformed" | "not_a_member" | "fact_unknown" | "fact_withdrawn" | "event_unknown" | "act_standing",
    OffendingItems
  >
> {
  const args = parseTieToEvent(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const fact = text(row.id) as MoneyFactId;
  if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
  const standsAs = (id: string): string | null => {
    const event = eventOf(state.time, ctx, id);
    return event.ok ? event.value.id : null;
  };
  const event = isEvent(args.value.event) ? standsAs(args.value.event) : null;
  if (event === null) return refuse("event_unknown");
  const events = concernsOf(state, fact).filter(isEvent);
  const held = events.filter((id) => standsAs(id) === event);
  const { tied } = args.value;
  const first = events.find((id) => standsAs(id) !== null || eventWithdrawn(state.time, ctx, id).length > 0);
  if (tied ? first !== undefined && held.some((id) => id === first) : held.length === 0) return refuse("act_standing");
  const named = tied ? [held[0] ?? event] : held;
  return inTransaction(state, ctx, (tx) => {
    for (const id of named)
      runIn(
        tx,
        sql`INSERT INTO ${EVENT_TIE} (position, fact, event, tied, author, made_at) VALUES (${nextPosition(state, tx)}, ${fact}, ${id}, ${tied ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
      );
    return accept({ fact });
  });
}
