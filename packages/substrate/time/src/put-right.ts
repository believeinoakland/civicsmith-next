// What members put right of an event, for the members who read it: who was corrected or withdrawn, which events joined
// into it may be parted again, and which were; and what was withdrawn of it, and by whom. It tells what the call sees, and never that something is hidden.
import { canonicalJson, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { AttestationId, EventId, EventPutRight, EventRelation, EventWithdrawal } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { parsePutRight } from "./declare.ts";
import {
  attestationIdSeen,
  attestationsSeen,
  eventIdOf,
  eventView,
  type LinkCounts,
  participantOf,
  standing,
  withdrawnSeen,
  withinSeen,
} from "./events.ts";
import { asTold } from "./ids-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { joiningOf, sinceSeen } from "./pieces.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ALIAS, CHANGE, EVENT, PARTICIPANT, PIECE } from "./tables.ts";

type Held = Readonly<Record<string, unknown>>;
/** Who withdrew an attestation as recorded by mistake, when and why. */
export const withdrawalOf = (row: Held, event: EventId): EventWithdrawal => ({
  event,
  attestation: text(row.id) as AttestationId,
  by: text(row.withdrawn_by) as Actor,
  at: text(row.withdrawn_at) as Instant,
  reason: text(row.withdrawn_reason),
});
/** An event of which the call sees only what was withdrawn, as it was when the last of that was: the id that it had, the
 *  other ids and the old acts that it went by, which of the attestations given were its own, and which links it had. */
type Then = {
  readonly id: EventId;
  readonly aliases: readonly string[];
  readonly rows: readonly Held[];
  readonly counts: LinkCounts;
};
/** That, of an event asked for by one of its ids, with all of it that the call could see and that was withdrawn (`marked`,
 *  one at least). Only who still saw it by something else can have joined it to another since, or given it an old act's
 *  number, or linked it since or withdrawn a link of it, so any of these would tell of a paper that the call doesn't see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function thenOf(state: TimeState, event: EventId, asked: EventId, marked: readonly Held[]): Then {
  const at = Math.max(...marked.map((row) => Date.parse(text(row.withdrawn_at))));
  const isBy = (row: Held): boolean => Date.parse(text(row.made_at)) <= at;
  const ids = idsRead(state, event);
  const into = new Map<string, EventId>();
  for (const row of state.rows(
    sql`SELECT e.id, e.absorbed_into, c.made_at FROM ${EVENT} e JOIN ${CHANGE} c ON c.seq = (SELECT max(seq) FROM ${CHANGE} WHERE event = e.id AND kind = 'merged_into') WHERE e.absorbed_into IS NOT NULL AND e.id IN (SELECT value FROM json_each(${canonicalJson(ids)}))`,
  ))
    if (isBy(row)) into.set(text(row.id), text(row.absorbed_into) as EventId);
  const stoodFor = (one: EventId): EventId => {
    let id = one;
    for (let next = into.get(id); next !== undefined; next = into.get(id)) id = next;
    return id;
  };
  /** The event that had an attestation, an old act's number or a link from it then: the first that a later joining took
   *  it from. */
  const ownerOf = (what: "attestation" | "alias" | "relation", one: string): EventId =>
    state
      .rows(
        sql`SELECT event FROM ${PIECE} WHERE what = ${what} AND id = ${one} AND (what <> 'relation' OR other = 'from') ORDER BY seq`,
      )
      .map((row) => text(row.event) as EventId)
      .find((by) => by !== event && ids.includes(by) && !into.has(by)) ?? event;
  const id = stoodFor(asked);
  const acts = state
    .rows(sql`SELECT act, made_at FROM ${ALIAS} WHERE event = ${event} ORDER BY act`)
    .filter((row) => isBy(row) && ownerOf("alias", text(row.act)) === id)
    .map((row) => text(row.act));
  const joined = ids.filter((one) => one !== id && stoodFor(one) === id).sort();
  const rows = marked.filter((row) => ownerOf("attestation", text(row.id)) === id);
  const counts: LinkCounts = ({ link, link_of, link_made, link_withdrawn }) =>
    Date.parse(text(link_made)) <= at &&
    (link_withdrawn === null || Date.parse(text(link_withdrawn)) > at) &&
    (link_of !== event || ownerOf("relation", text(link)) === id);
  return { id, aliases: [...acts, ...joined], rows, counts };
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
  const seenOnce = event === null ? [] : withdrawnSeen(state, ctx, event);
  const asked = eventIdOf(args.value.event);
  if (event === null || asked === null || attested.length + seenOnce.length === 0) return refuse("event_unknown");
  const then = attested.length > 0 ? null : thenOf(state, event, asked, seenOnce);
  const marked = then?.rows ?? seenOnce;
  if (then !== null && marked.length === 0) return refuse("event_unknown");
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
    .filter((id) => id !== event && (then === null || then.aliases.includes(id)))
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
      sql`SELECT seq, other, reason, author, made_at FROM ${CHANGE} WHERE event = ${then?.id ?? event} AND kind IN ('parted_out', 'parted_from') ORDER BY seq`,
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
  const own = new Set(marked.map(({ id }) => text(id)));
  const others = new Set(seenOnce.map(({ id }) => text(id)).filter((id) => !own.has(id)));
  const before = state.asBefore(others);
  const was = last === null ? null : eventView(before, ctx, event, true);
  const byThen =
    then === null ? {} : { id: then.id, aliases: then.aliases, within: withinSeen(before, ctx, event, then.counts) };
  return accept({
    participants,
    joined,
    parted,
    recorded: attested.map(madeBy),
    withdrawn:
      last === null || was === null || typeof was === "string"
        ? null
        : { ...whoOf(last), was: asTold(state, ctx, { ...was, ...byThen }) },
  });
}
