// Withdrawing an event that was recorded by mistake, and bringing it back: each attestation by which the call sees it is
// marked, whoever added it, and counts for nothing until the mark is lifted (`attestationSeen`). Nothing is removed, and
// the event keeps its id, so that what was made of it holds again by itself. Nothing here tells that there is another.
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CascadeReach, Event, EventId, ParticipantId } from "../contract.ts";
import { idsOfEvent, type Moved, setOff } from "./cascade.ts";
import { parseBringBack, parseWithdrawEvent } from "./declare.ts";
import { inTransaction, logChange, readBack } from "./event-acts.ts";
import {
  attestationIdSeen,
  attestationsSeen,
  documentsOnce,
  isMember,
  rebuildWhen,
  seenStanding,
  standing,
  withdrawnSeen,
} from "./events.ts";
import { settleFirst } from "./moved.ts";
import { readersAmong } from "./moves-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { memberReason, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ATTESTATION, PARTICIPANT, RELATION } from "./tables.ts";

type Held = Readonly<Record<string, unknown>>;
const idsOf = (rows: readonly Held[]): string => canonicalJson(rows.map(({ id }) => text(id)));

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function withdrawEventRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly cascade: CascadeReach },
    "arguments_malformed" | "not_a_member" | "event_unknown" | "event_from_source" | "text_malformed",
    OffendingItems
  >
> {
  const args = parseWithdrawEvent(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  // Every member sees a source's row, so the refusal tells of nothing hidden.
  const rows = state.rows(
    sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event} AND form = 'source_row' AND withdrawn_at IS NULL LIMIT 1`,
  );
  if (rows.length > 0) return refuse("event_from_source");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  return inTransaction(state, ctx, (tx) => {
    settleFirst(state, tx, ctx, event);
    const marked = attestationsSeen(state, ctx, event, tx);
    const told = toTell(state, tx, ctx, event, marked);
    runIn(
      tx,
      sql`UPDATE ${ATTESTATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id IN (SELECT value FROM json_each(${idsOf(marked)}))`,
    );
    logChange(state, tx, ctx, event, "withdrawn", null, reason);
    rebuildWhen(state, tx, event);
    return accept({ cascade: setOff(state, tx, ctx, told) });
  });
}

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function bringEventBackRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly event: Event; readonly cascade: CascadeReach },
    "arguments_malformed" | "not_a_member" | "event_unknown",
    OffendingItems
  >
> {
  const args = parseBringBack(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = standing(state, args.value.event);
  if (event === null || withdrawnSeen(state, ctx, args.value.event).length === 0) return refuse("event_unknown");
  const reached = inTransaction(state, ctx, (tx) => {
    settleFirst(state, tx, ctx, event);
    const marked = withdrawnSeen(state, ctx, args.value.event, tx);
    const told = toTell(state, tx, ctx, event, marked);
    runIn(
      tx,
      sql`UPDATE ${ATTESTATION} SET withdrawn_by = NULL, withdrawn_at = NULL, withdrawn_reason = NULL WHERE id IN (SELECT value FROM json_each(${idsOf(marked)}))`,
    );
    logChange(state, tx, ctx, event, "brought_back", null, "");
    rebuildWhen(state, tx, event);
    return accept(setOff(state, tx, ctx, told));
  });
  return reached.ok ? accept({ event: readBack(state, ctx, event), cascade: reached.value }) : reached;
}

/** What is told of attestations of an event that are withdrawn or brought back, by one cause for both: over the event, to
 *  whoever could see one of them; over each participant that one of them names, to whoever could see that one; and over
 *  each event linked to this one, to whoever could see one of them, the link, and that event by any attestation of its
 *  own. It is the same whether or not a paper that the caller doesn't see attests the event too. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
function toTell(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  marked: readonly Held[],
): readonly Moved[] {
  const cause = "event_withdrawn";
  const readBy = (id: unknown): readonly string[] => documentsOnce(state, text(id), tx);
  const all = readersAmong(marked.map(({ id }) => readBy(id)));
  const parts = runIn(
    tx,
    sql`SELECT id, attestation FROM ${PARTICIPANT} WHERE event = ${event} AND replaced_by IS NULL AND attestation IN (SELECT value FROM json_each(${idsOf(marked)})) ORDER BY seq`,
  ).map(({ id, attestation }): Moved => {
    const readers = readersAmong([readBy(attestation)]);
    return { event, ids: [text(id) as ParticipantId], cause, isTold: true, readers };
  });
  const links = runIn(
    tx,
    sql`SELECT attestation, CASE from_event WHEN ${event} THEN to_event ELSE from_event END AS other FROM ${RELATION} WHERE ${event} IN (from_event, to_event) AND from_event <> to_event AND withdrawn_at IS NULL ORDER BY seq`,
  );
  const linked = [...new Set(links.map(({ other }) => text(other) as EventId))].map((other): Moved => {
    const own = links.filter((one) => one.other === other);
    const seenBy = runIn(tx, sql`SELECT id FROM ${ATTESTATION} WHERE event = ${other} ORDER BY seq`).map(({ id }) =>
      readBy(id),
    );
    const both = own.flatMap(({ attestation }) => {
      const link = readBy(attestation);
      return seenBy.map((one) => [...new Set([...link, ...one])].sort());
    });
    const isTold =
      seenStanding(state, ctx, other, tx) !== null &&
      own.some(({ attestation }) => attestationIdSeen(state, ctx, text(attestation), tx));
    return {
      event: other,
      ids: idsOfEvent(tx, other),
      cause,
      isTold,
      readers: { ...readersAmong(both), among: all.by },
    };
  });
  return [{ event, ids: idsOfEvent(tx, event), cause, isTold: true, readers: all }, ...parts, ...linked];
}
