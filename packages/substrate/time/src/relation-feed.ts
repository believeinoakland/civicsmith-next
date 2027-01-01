// The feed of relations between events: that one was recorded or withdrawn, told in the transaction of the act at a
// position of its own, and read back in order; and who may be told of each. A row tells the relation's id alone: its
// kind and its ends are read from the relation, as they stand.
import type { Instant } from "@civicsmith/kernel-grammar";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ofAsked, sidesOf } from "./apart.ts";
import { idsRead } from "./cascade.ts";
import { attestationsTo, documentsOnce, standing, withdrawnSeen } from "./events.ts";
import { documentSeen } from "./moves-seen.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { runIn, TimeState } from "./state.ts";
import { ATTESTATION, RELATION, RELATION_CHANGE } from "./tables.ts";

/** Tells what the act of this transaction did to a relation, at the instant the act keeps. Its position is the instant's
 *  milliseconds times 1,000, or the last position plus one where that is no later, so that positions only increase. */
export function tellRelation(tx: Transaction, at: Instant, relation: string, did: C.EventRelationChanged["did"]): void {
  const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${RELATION_CHANGE}`);
  const position = Math.max(Date.parse(at) * 1000, Number(last?.position ?? 0) + 1);
  must(append(tx, RELATION_CHANGE, { position, relation, did, at }), "what was done to a relation");
}

/** The most changes one read answers. */
const CHANGES_MAX = 500;

export const eventRelationsChangedAfter: typeof C.eventRelationsChangedAfter = (time, after, limit) => {
  const state = TimeState.of(time).serve();
  const most = Math.min(Math.trunc(limit), CHANGES_MAX);
  if (!(most >= 1)) return { changes: [], next: after };
  const changes = state
    .rows(
      sql`SELECT c.position, c.at, c.relation, c.did, r.kind, r.from_event, r.to_event FROM ${RELATION_CHANGE} c JOIN ${RELATION} r ON r.id = c.relation WHERE c.position > ${after ?? 0} ORDER BY c.position LIMIT ${most}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.EventRelationPosition,
      at: text(row.at) as Instant,
      relation: text(row.relation) as C.EventRelationChanged["relation"],
      kind: text(row.kind) as C.EventRelationKind,
      from: idsRead(state, text(row.from_event) as C.EventId),
      to: idsRead(state, text(row.to_event) as C.EventId),
      did: text(row.did) as C.EventRelationChanged["did"],
    }));
  return { changes, next: changes.at(-1)?.position ?? after };
};

/** Whoever sees, or could see once, what the relation rests on and one attestation of each of its ends. Of an end of which
 *  the call sees only what was withdrawn, nothing that was done after that: whoever did it reads that end by a paper that
 *  the call doesn't see; nor where it was joined since to another that the call does see (`sidesOf`). Once it is brought back, that is told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const eventRelationChangesSeen: typeof C.eventRelationChangesSeen = (time, ctx, changes) => {
  const state = TimeState.of(time).serve();
  const isSeen = (document: string): boolean => documentSeen(state, ctx, document);
  const isEventSeen = (event: unknown, at: Instant, relation: string, end: "from" | "to"): boolean => {
    const stands = standing(state, event);
    if (stands === null) return false;
    const sides = sidesOf(state, ctx, stands);
    const side = sides === null ? stands : sides.sideOf(sides.ownerOf(relation, "relation", end));
    const isOf = ofAsked(state, ctx, stands, side);
    const attested = state.rows(sql`SELECT id FROM ${ATTESTATION} WHERE event = ${stands} ORDER BY seq`);
    if (!attested.some(({ id }) => isOf(text(id)) && documentsOnce(state, text(id)).every(isSeen))) return false;
    if (attestationsTo(state, ctx, side).length > 0) return true;
    const marked = withdrawnSeen(state, ctx, side);
    return marked.length === 0 || marked.some((row) => Date.parse(at) <= Date.parse(text(row.withdrawn_at)));
  };
  return changes.map((position) => {
    const [told] = state.rows(
      sql`SELECT r.id, r.attestation, r.from_event, r.to_event, c.at FROM ${RELATION_CHANGE} c JOIN ${RELATION} r ON r.id = c.relation WHERE c.position = ${position}`,
    );
    return told !== undefined &&
      documentsOnce(state, text(told.attestation)).every(isSeen) &&
      isEventSeen(told.from_event, text(told.at) as Instant, text(told.id), "from") &&
      isEventSeen(told.to_event, text(told.at) as Instant, text(told.id), "to")
      ? "seen"
      : "withheld";
  });
};
