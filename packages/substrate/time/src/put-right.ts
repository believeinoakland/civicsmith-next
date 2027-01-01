// What members put right of an event, for the members who read it: who was corrected or withdrawn, which events joined
// into it may be parted again, and which were. It tells what the call sees, and never that something is hidden.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { AttestationId, EventId, EventPutRight, EventRelation } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { parsePutRight } from "./declare.ts";
import { attestationIdSeen, attestationsSeen, participantOf, seenStanding } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { joiningOf, sinceSeen } from "./pieces.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { CHANGE, PARTICIPANT, PIECE } from "./tables.ts";

const madeBy = (row: Row) => ({ by: text(row.author) as Actor, at: text(row.made_at) as Instant });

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
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const seen = new Set(attestationsSeen(state, ctx, event).map(({ id }) => text(id)));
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
  return accept({ participants, joined, parted });
}
