// What members put right of an event, for the members who read it: who was corrected or withdrawn, which events joined
// into it may be parted again, and which were; and what was withdrawn of it, and by whom. It tells what the call sees, and never that something is hidden.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  AttestationId,
  EventBefore,
  EventId,
  EventPutRight,
  EventRelation,
  EventWithdrawal,
} from "../contract.ts";
import { ofAsked, sidesOf } from "./apart.ts";
import { idsRead } from "./cascade.ts";
import { parsePutRight } from "./declare.ts";
import {
  attestationIdSeen,
  attestationsSeen,
  attestationsTo,
  documentsOnce,
  eventIdOf,
  eventView,
  type LinkCounts,
  participantOf,
  seenStanding,
  standing,
  withdrawnSeen,
  withinSeen,
} from "./events.ts";
import { asKnown, asTold, idsSeenBy, ownIdsOf } from "./ids-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { joiningOf, sinceSeen } from "./pieces.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ALIAS, ATTESTATION, CHANGE, CONCERN, EVENT, PARTICIPANT, PIECE, RELATION, STATED, WITHIN } from "./tables.ts";

type Held = Readonly<Record<string, unknown>>;
/** Who withdrew an attestation as recorded by mistake, when and why, and what that rests on. */
export const withdrawalOf = (state: TimeState, row: Held, event: EventId): EventWithdrawal => ({
  event,
  attestation: text(row.id) as AttestationId,
  by: text(row.withdrawn_by) as Actor,
  at: text(row.withdrawn_at) as Instant,
  reason: text(row.withdrawn_reason),
  documents: documentsOnce(state, text(row.id)) as readonly Id<string>[],
});
const whoOf = ({ by, at, reason }: EventWithdrawal) => ({ by, at, reason });
/** How the events that a standing one is made of stood to one another at an instant: for each id of it, the one that it
 *  stood under then; and which of them had an attestation, an old act's number, or an end of a link. */
function stoodAt(state: TimeState, event: EventId, at: number) {
  const ids = idsRead(state, event);
  const into = new Map<string, EventId>();
  for (const row of state.rows(
    sql`SELECT e.id, e.absorbed_into, c.made_at FROM ${EVENT} e JOIN ${CHANGE} c ON c.seq = (SELECT max(seq) FROM ${CHANGE} WHERE event = e.id AND kind = 'merged_into') WHERE e.absorbed_into IS NOT NULL AND e.id IN (SELECT value FROM json_each(${canonicalJson(ids)}))`,
  ))
    if (Date.parse(text(row.made_at)) <= at) into.set(text(row.id), text(row.absorbed_into) as EventId);
  const under = (one: EventId): EventId => {
    let id = one;
    for (let next = into.get(id); next !== undefined; next = into.get(id)) id = next;
    return id;
  };
  /** The first that a later joining took it from, else the one that stands. */
  const ownerOf = (what: "attestation" | "alias" | "relation", one: string, end: "from" | "to" | null): EventId =>
    state
      .rows(sql`SELECT event FROM ${PIECE} WHERE what = ${what} AND id = ${one} AND other IS ${end} ORDER BY seq`)
      .map((row) => text(row.event) as EventId)
      .find((by) => by !== event && ids.includes(by) && !into.has(by)) ?? event;
  return { ids, under, ownerOf };
}
/** An event of which the call sees only what was withdrawn, as it was when the last of that was (`at`): the id that it
 *  had, the other ids and the old acts that it went by, which of the attestations given were its own, and which links it
 *  had. */
type Then = {
  readonly at: number;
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
  const { ids, under, ownerOf } = stoodAt(state, event, at);
  const id = under(asked);
  const acts = state
    .rows(sql`SELECT act, made_at FROM ${ALIAS} WHERE event = ${event} ORDER BY act`)
    .filter((row) => Date.parse(text(row.made_at)) <= at && ownerOf("alias", text(row.act), null) === id)
    .map((row) => text(row.act));
  const joined = ids.filter((one) => one !== id && under(one) === id).sort();
  const rows = marked.filter((row) => ownerOf("attestation", text(row.id), null) === id);
  const counts: LinkCounts = ({ link, link_of, link_made, link_withdrawn }) =>
    Date.parse(text(link_made)) <= at &&
    (link_withdrawn === null || Date.parse(text(link_withdrawn)) > at) &&
    (link_of !== event || ownerOf("relation", text(link), "from") === id);
  return { at, id, aliases: [...acts, ...joined], rows, counts };
}
/** The id by which the call knows an event; of one that was never joined to another, the one given. One of which it sees
 *  only what was withdrawn, and that it knew by none before a joining, has the id that it had then, since only who still
 *  sees it can have joined it to another since. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function knownAs(state: TimeState, ctx: CallContext, id: string): EventId {
  const isJoined = sql`SELECT 1 FROM ${EVENT} WHERE absorbed_into IS NOT NULL AND (id = ${id} OR absorbed_into = ${id}) LIMIT 1`;
  if (state.rows(isJoined).length === 0) return id as EventId;
  const known = ownIdsOf(state, ctx, id).named(id);
  if (known !== undefined) return known;
  const [asked, event] = [eventIdOf(id), standing(state, id)];
  const isGone = asked !== null && attestationsTo(state, ctx, asked).length === 0;
  const marked = isGone ? withdrawnSeen(state, ctx, asked) : [];
  const then = event === null || asked === null || marked.length === 0 ? null : thenOf(state, event, asked, marked);
  if (then !== null && then.rows.length > 0) return then.id;
  return idsSeenBy(state, ctx, id)[0]?.id ?? (id as EventId);
}
/** The last withdrawal of what the call could see of a standing event, asked for by an id of it, and the event as it would
 *  read it without any: of all of it that was withdrawn and that the call would see (`marked`), or, where it sees nothing else of it, of what was
 *  the event's that is told (`then`). What was attested after that withdrawal is no part of it, since whoever reads a
 *  paper added later never saw the event so. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function beforeOf(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  asked: EventId,
  marked: readonly Held[],
  then: Then | null,
): EventBefore | null {
  const own = then?.rows ?? marked;
  const last = own
    .map((row) => withdrawalOf(state, row, event))
    .reduce<EventWithdrawal | null>((a, b) => (a !== null && Date.parse(a.at) > Date.parse(b.at) ? a : b), null);
  if (last === null) return null;
  const isOf = ofAsked(state, ctx, event, asked);
  const owned = new Set(own.map(({ id }) => id));
  const others = attestationsSeen(state.asBefore(), ctx, event).filter(
    ({ id, withdrawn_at }) => !isOf(text(id)) || (withdrawn_at !== null && !owned.has(id)),
  );
  const later = state
    .rows(
      sql`SELECT id, made_at FROM ${ATTESTATION} WHERE event = ${event} OR id IN (SELECT attestation FROM ${STATED} WHERE event = ${event} UNION SELECT attestation FROM ${CONCERN} WHERE event = ${event} UNION SELECT attestation FROM ${WITHIN} WHERE event = ${event} UNION SELECT attestation FROM ${RELATION} WHERE from_event = ${event})`,
    )
    .filter((row) => Date.parse(text(row.made_at)) > Date.parse(last.at));
  const before = state.asBefore(new Set([...others, ...later].map(({ id }) => text(id))));
  const was = eventView(before, ctx, event, true, asked);
  if (typeof was === "string") return null;
  const byThen =
    then === null ? {} : { id: then.id, aliases: then.aliases, within: withinSeen(before, ctx, event, then.counts) };
  return { ...whoOf(last), was: asKnown(state, ctx, { ...was, ...byThen }) };
}
/** The same of each event that a standing one was made of then, for a call that sees only what was withdrawn of it, so
 *  that a joining since changes nothing; or of that one alone, where the call sees something of it still, and then of each
 *  that is another event to the call (`sidesOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function eachBefore(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
): readonly { readonly then: Then | null; readonly before: EventBefore }[] {
  const sides = sidesOf(state, ctx, event);
  const ids = sides?.ids ?? [event];
  const sideOf = (id: EventId): EventId => sides?.sideOf(id) ?? event;
  return [...new Set([event, ...ids.map(sideOf)])].flatMap((side) => {
    const marked = withdrawnSeen(state, ctx, side);
    if (marked.length === 0) return [];
    const then: readonly (Then | null)[] =
      attestationsTo(state, ctx, side).length > 0
        ? [null]
        : ids.filter((id) => sideOf(id) === side).map((id) => thenOf(state, event, id, marked));
    const met = new Set<string>();
    return then.flatMap((one) => {
      if (one !== null && met.has(one.id)) return [];
      if (one !== null) met.add(one.id);
      const before = beforeOf(state, ctx, event, side, marked, one);
      return before === null ? [] : [{ then: one, before }];
    });
  });
}
/** Each event that reversed or amended a standing one that the call sees, and of which it sees only what was withdrawn:
 *  by a link that it saw as that was withdrawn, both of whose ends it saw then. A joining since may have brought this
 *  event a link of another, which it never saw, so the one that the link was to then is asked for. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
function undoneOf(state: TimeState, ctx: CallContext, event: EventId): readonly EventBefore[] {
  const links = state
    .rows(
      sql`SELECT id AS link, from_event AS link_of, made_at AS link_made, withdrawn_at AS link_withdrawn, attestation FROM ${RELATION} WHERE to_event = ${event} AND kind IN ('reverses', 'amends') ORDER BY seq`,
    )
    .filter(({ attestation }) => attestationIdSeen(state, ctx, text(attestation)));
  const wasSeen = (link: Held, at: number): boolean => {
    const to = stoodAt(state, event, at).ownerOf("relation", text(link.link), "to");
    const known = idsSeenBy(state, ctx, event).find(({ id }) => id === to);
    return known !== undefined && (known.since === null || Date.parse(known.since) <= at);
  };
  return [...new Set(links.map(({ link_of }) => text(link_of) as EventId))].flatMap((other) =>
    eachBefore(state, ctx, other).flatMap(({ then, before }) =>
      then !== null && links.some((link) => link.link_of === other && then.counts(link) && wasSeen(link, then.at))
        ? [before]
        : [],
    ),
  );
}
/** The number of the last thing done to events as such (`logChange`), none of which is ever deleted. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const lastChange = (state: TimeState): string =>
  text(state.rows(sql`SELECT coalesce(max(seq), 0) AS last FROM ${CHANGE}`)[0]?.last);
/** An event before its withdrawal, as it is told outside. */
const toldOf = (state: TimeState, ctx: CallContext, before: EventBefore): EventBefore => ({
  ...before,
  was: asTold(state, ctx, before.was),
});
/** What had undone an event that the call sees, as `eventPutRight` tells it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function undoneTold(state: TimeState, ctx: CallContext, id: Id<string>): readonly EventBefore[] {
  const event = seenStanding(state, ctx, id);
  return event === null ? [] : undoneOf(state, ctx, event).map((one) => toldOf(state, ctx, one));
}
/** Each event that concerned an entity, or that it took part in, before something that the call could see of the event was
 *  withdrawn. Of most events nothing was, and those are passed over before anything is read of them. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const beforeOfEntity = (state: TimeState, ctx: CallContext, entity: Id<string>): readonly EventBefore[] =>
  state
    .rows(
      sql`SELECT l.event FROM (SELECT event FROM ${PARTICIPANT} WHERE entity = ${entity} AND replaced_by IS NULL UNION SELECT event FROM ${CONCERN} WHERE target = ${entity}) l WHERE EXISTS (SELECT 1 FROM ${ATTESTATION} a WHERE a.event = l.event AND a.withdrawn_at IS NOT NULL)`,
    )
    .flatMap((row) => eachBefore(state, ctx, text(row.event) as EventId).map(({ before }) => before))
    .filter(({ was }) => was.concerns.includes(entity) || was.participants.some((one) => one.entity === entity))
    .sort((a, b) => (a.was.id < b.was.id ? -1 : 1));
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
  const [event, asked] = [standing(state, args.value.event), eventIdOf(args.value.event)];
  const attested = asked === null ? [] : attestationsTo(state, ctx, asked);
  const seenOnce = asked === null ? [] : withdrawnSeen(state, ctx, asked);
  if (event === null || asked === null || attested.length + seenOnce.length === 0) return refuse("event_unknown");
  const then = attested.length > 0 ? null : thenOf(state, event, asked, seenOnce);
  const marked = then?.rows ?? seenOnce;
  if (then !== null && marked.length === 0) return refuse("event_unknown");
  const last = seenOnce.length === 0 ? null : beforeOf(state, ctx, event, asked, seenOnce, then);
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
  /** Whether the call sees something of what an event had as it was parted, by the number of what was told of the other. */
  const sawParted = (id: string, n: number): boolean =>
    state
      .rows(sql`SELECT id FROM ${PIECE} WHERE event = ${id} AND what = 'seen_by' AND n = ${n}`)
      .some((row) => attestationIdSeen(state, ctx, text(row.id)));
  const parted = state
    .rows(
      sql`SELECT seq, kind, other, reason, author, made_at FROM ${CHANGE} WHERE event = ${then?.id ?? event} AND kind IN ('parted_out', 'parted_from') ORDER BY seq`,
    )
    .filter(({ seq, other }) => sawParted(text(other), Number(seq)))
    // Nor is it told of one of which the call saw nothing then, as where the two are joined once more; and of an event
    // withdrawn for the call, a parting since would tell that another reads it still. The two are told of one after the other.
    .filter(({ seq, kind, made_at }) =>
      then === null
        ? sawParted(event, Number(seq) + (kind === "parted_out" ? 1 : -1))
        : Date.parse(text(made_at)) <= then.at,
    )
    .map((row) => ({ event: text(row.other) as EventId, ...madeBy(row), reason: text(row.reason) }));
  return accept({
    participants,
    joined,
    parted,
    recorded: attested.map(madeBy),
    withdrawn: last === null ? null : toldOf(state, ctx, last),
    undone: then === null ? undoneOf(state, ctx, event).map((one) => toldOf(state, ctx, one)) : [],
  });
}
