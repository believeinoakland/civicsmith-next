// What members put right of an event, for the members who read it: who was corrected or withdrawn, which events joined
// into it may be parted again, and which were; and what was withdrawn of it, and by whom. It tells what the call sees, and never that something is hidden.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { AttestationId, EventId, EventPutRight, EventRelation, EventWithdrawal } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { parsePutRight } from "./declare.ts";
import { attestationIdSeen, attestationsSeen, eventView, participantOf, standing, withdrawnSeen } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { joiningOf, sinceSeen } from "./pieces.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { CHANGE, EVENT, PARTICIPANT, PIECE } from "./tables.ts";

type Held = Readonly<Record<string, unknown>>;
/** Who withdrew an attestation as recorded by mistake, when and why. */
export const withdrawalOf = (row: Held, event: EventId): EventWithdrawal => ({
  event,
  attestation: text(row.id) as AttestationId,
  by: text(row.withdrawn_by) as Actor,
  at: text(row.withdrawn_at) as Instant,
  reason: text(row.withdrawn_reason),
});
/** The id that an event had, asked for by one of its own, as the last of these attestations was withdrawn from it. Only who
 *  still saw it by something else can have joined it to another since, so the id that it has by that would tell of a paper
 *  that the call doesn't see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function idThen(state: TimeState, asked: EventId, marked: readonly Held[]): EventId {
  const last = Math.max(...marked.map((row) => Date.parse(text(row.withdrawn_at))));
  for (let id = asked; ; ) {
    const [joined] = state.rows(
      sql`SELECT e.absorbed_into, c.made_at FROM ${EVENT} e JOIN ${CHANGE} c ON c.event = e.id AND c.kind = 'merged_into' WHERE e.id = ${id} AND e.absorbed_into IS NOT NULL ORDER BY c.seq DESC LIMIT 1`,
    );
    if (joined === undefined || Date.parse(text(joined.made_at)) > last) return id;
    id = text(joined.absorbed_into) as EventId;
  }
}
const whoOf = ({ by, at, reason }: EventWithdrawal) => ({ by, at, reason });
const madeBy = (row: Held) => ({ by: text(row.author) as Actor, at: text(row.made_at) as Instant });

// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function eventPutRightRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<EventPutRight, "arguments_malformed" | "event_unknown", OffendingItems>> {
  const args = parsePutRight(given);
  if (!args.ok) return args;
  const event = standing(state, args.value.event);
  const attested = event === null ? [] : attestationsSeen(state, ctx, event);
  const marked = event === null ? [] : withdrawnSeen(state, ctx, event);
  if (event === null || attested.length + marked.length === 0) return refuse("event_unknown");
  const seen = new Set(attested.map(({ id }) => text(id)));
  const parts = state
    .rows(sql`SELECT * FROM ${PARTICIPANT} WHERE event = ${event} ORDER BY seq`)
    .filter(({ attestation }) => seen.has(text(attestation)));
  const participants = parts
    .filter(({ replaced_by }) => replaced_by !== null)
    .map((row) => {
      const next = parts.find(({ id }) => id === row.replaced_by);
      return {
        was: participantOf(row),
        now: next === undefined ? null : participantOf(next),
        by: text(row.replaced_author) as Actor,
        at: text(row.replaced_at) as Instant,
        reason: textOrNull(row.replaced_reason),
      };
    });
  const joined = idsRead(state, event)
    .filter((id) => id !== event)
    .flatMap((id) => {
      const joining = joiningOf(state, ctx, id);
      if (joining === null) return [];
      const since = sinceSeen(state, ctx, joining);
      return [
        {
          event: id,
          ...madeBy(joining.log),
          reason: text(joining.log.reason),
          attestations: joining.own.filter((one) => attestationIdSeen(state, ctx, one)) as AttestationId[],
          since: {
            attestations: since.attestations as AttestationId[],
            relations: since.relations.map((one) => one.id as EventRelation["id"]),
          },
        },
      ];
    });
  const parted = state
    .rows(
      sql`SELECT seq, other, reason, author, made_at FROM ${CHANGE} WHERE event = ${event} AND kind IN ('parted_out', 'parted_from') ORDER BY seq`,
    )
    .filter(({ seq, other }) =>
      state
        .rows(sql`SELECT id FROM ${PIECE} WHERE event = ${text(other)} AND what = 'seen_by' AND n = ${Number(seq)}`)
        .some(({ id }) => attestationIdSeen(state, ctx, text(id))),
    )
    .map((row) => ({ event: text(row.other) as EventId, ...madeBy(row), reason: text(row.reason) }));
  const last = marked
    .map((row) => withdrawalOf(row, event))
    .reduce<EventWithdrawal | null>((a, b) => (a !== null && Date.parse(a.at) > Date.parse(b.at) ? a : b), null);
  const was = last === null ? null : eventView(state.asBefore(), ctx, event, true);
  const then = last === null || attested.length > 0 ? event : idThen(state, args.value.event as EventId, marked);
  const byThen = then === event ? {} : { id: then, aliases: [] };
  return accept({
    participants,
    joined,
    parted,
    recorded: attested.map(madeBy),
    withdrawn:
      last === null || was === null || typeof was === "string" ? null : { ...whoOf(last), was: { ...was, ...byThen } },
  });
}
