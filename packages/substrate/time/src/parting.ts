// Parting two events that were joined by mistake: each has again what was its own as they were joined, by the pieces kept
// then (`PIECE`), and what came since stays with the kept one but for what the member says is the other's.
import { canonicalJson, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CascadeReach, Event, EventId } from "../contract.ts";
import { wentBy } from "./apart.ts";
import { idsOfEvent, setOff } from "./cascade.ts";
import { parsePart } from "./declare.ts";
import { inTransaction, logChange } from "./event-acts.ts";
import { documentsOnce, eventIdOf, eventView, isMember, putOffWithout, rebuildWhen } from "./events.ts";
import { asTold } from "./ids-seen.ts";
import { partLinks } from "./links.ts";
import { dateHeld, movedEvent, movedSince, settleFirst } from "./moved.ts";
import { readersAmong } from "./moves-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { type Joining, joiningOf, sinceSeen, statedByOthers, wayUp } from "./pieces.ts";
import { knownAs } from "./put-right.ts";
import { tellRelation } from "./relation-feed.ts";
import { LIST_MAX, memberReason, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ALIAS, ATTESTATION, CHANGE, CHOICE, EVENT, PARTICIPANT, PIECE, RELATION, STATED } from "./tables.ts";

/** Parts an absorbed event from the one that stands for it now. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export async function partEventsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly kept: Event | null; readonly parted: Event | null; readonly cascade: CascadeReach },
    "arguments_malformed" | "not_a_member" | "events_not_joined" | "part_unknown" | "text_malformed",
    OffendingItems
  >
> {
  const args = parsePart(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const theirs = [...new Set(args.value.theirs)];
  if (theirs.length > LIST_MAX) return refuse("arguments_malformed");
  const absorbed = eventIdOf(args.value.event);
  const joining = absorbed === null ? null : joiningToldBy(state, ctx, absorbed);
  if (joining === null) return refuse("events_not_joined");
  const since = sinceSeen(state, ctx, joining);
  const relations = since.relations.filter(({ id }) => theirs.includes(id));
  const unknown = theirs.filter(
    (id) => !since.attestations.includes(id) && !relations.some((relation) => relation.id === id),
  );
  if (unknown.length > 0) return refuse("part_unknown", { items: unknown as never[] });
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const named = since.attestations.filter((id) => theirs.includes(id));
  const attestations = [...joining.own, ...named];
  const reached = inTransaction(state, ctx, (tx) =>
    accept(part(state, tx, ctx, { ...joining, attestations, named, relations, reason })),
  );
  if (!reached.ok) return reached;
  return accept({
    kept: viewOf(state, ctx, joining.stands),
    parted: viewOf(state, ctx, joining.absorbed),
    cascade: reached.value,
  });
}

/** The joining that the call is told of by this id: the event's own; or, where the call knew it by this one and isn't told
 *  that it was joined to another before, the next that it is told of, of what it then was a part of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function joiningToldBy(state: TimeState, ctx: CallContext, id: EventId): Joining | null {
  for (const absorbed of wayUp(state, null, id)) {
    const joining = absorbed === id || knownAs(state, ctx, absorbed) === id ? joiningOf(state, ctx, absorbed) : null;
    if (joining !== null) return joining;
  }
  return null;
}

/** An event as the call sees it, or `null` where it sees nothing of it any more. */
function viewOf(state: TimeState, ctx: CallContext, event: EventId): Event | null {
  const view = eventView(state, ctx, event, true);
  return typeof view === "string" ? null : asTold(state, ctx, view);
}

/** What goes to the absorbed event: its attestations, those of them that were named for it (`named`), and the relations
 *  named for it, each by its end. */
type Parting = Pick<Joining, "absorbed" | "into" | "stands" | "log"> & {
  readonly attestations: readonly string[];
  readonly named: readonly string[];
  readonly relations: Joining["since"]["relations"];
  readonly reason: string;
};

function part(state: TimeState, tx: Transaction, ctx: CallContext, parting: Parting): CascadeReach {
  const { absorbed, stands, log, attestations, named, reason } = parting;
  settleFirst(state, tx, ctx, stands);
  const was = dateHeld(state, tx, stands);
  const list = canonicalJson(attestations);
  runIn(tx, sql`UPDATE ${EVENT} SET absorbed_into = NULL WHERE id = ${absorbed}`);
  runIn(tx, sql`UPDATE ${ATTESTATION} SET event = ${absorbed} WHERE id IN (SELECT value FROM json_each(${list}))`);
  runIn(
    tx,
    sql`UPDATE ${PARTICIPANT} SET event = ${absorbed} WHERE event = ${stands} AND attestation IN (SELECT value FROM json_each(${list}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${CHOICE} SET event = ${absorbed} WHERE event = ${stands} AND attestation IN (SELECT value FROM json_each(${list}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${ALIAS} SET event = ${absorbed} WHERE event = ${stands} AND act IN (SELECT id FROM ${PIECE} WHERE event = ${absorbed} AND what = 'alias')`,
  );
  partStated(state, tx, parting);
  partLinks(state, tx, { stands, parted: absorbed }, new Set(attestations), new Set(named));
  partRelations(state, tx, parting);
  forget(tx, parting);
  logChange(state, tx, ctx, stands, "parted_out", absorbed, reason);
  logChange(state, tx, ctx, absorbed, "parted_from", stands, reason);
  // By what each was seen then, so that the other tells of it to nobody who saw nothing of it.
  for (const [event, other] of [
    [stands, absorbed],
    [absorbed, stands],
  ] as const)
    runIn(
      tx,
      sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT event, 'seen_by', id, NULL, (SELECT max(seq) FROM ${CHANGE} WHERE event = ${other}), 0 FROM ${ATTESTATION} WHERE event = ${event}`,
    );
  rebuildWhen(state, tx, stands);
  rebuildWhen(state, tx, absorbed);
  const [keptBy, partedBy] = [idsOfEvent(tx, stands), idsOfEvent(tx, absorbed)];
  // Two acts of one day move no date, and what was judged of one by the papers of both is to be looked at again. Nothing
  // changed for whoever could see none of what moved, or none of what stays; nor by what was withdrawn or gone as the two
  // were joined, since by that nobody read them as one.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const readersOf = (event: EventId) =>
    readersAmong(
      runIn(tx, sql`SELECT id, made_at, withdrawn_at FROM ${ATTESTATION} WHERE event = ${event} ORDER BY seq`)
        .filter((row) => !wentBy(state, row, text(log.made_at) as Instant))
        .map(({ id }) => documentsOnce(state, text(id), tx)),
    );
  const readers = { ...readersOf(absorbed), among: readersOf(stands).by };
  const partedMoved = movedEvent(partedBy, movedSince(state, tx, ctx, was, dateHeld(state, tx, absorbed)));
  return setOff(state, tx, ctx, [
    ...movedEvent(keptBy, movedSince(state, tx, ctx, was, dateHeld(state, tx, stands))),
    ...partedMoved.map((one) => ({ ...one, readers: { ...one.readers, among: readers.by } })),
    { event: stands, ids: [...keptBy, ...partedBy], cause: "participant_corrected", isTold: true, readers },
  ]);
}

/** Gives the absorbed event its statements again, and those stated since by what goes to it. A status recorded while the
 *  two were one keeps no day of the other. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function partStated(state: TimeState, tx: Transaction, { absorbed, into, stands, attestations, log }: Parting): void {
  // What another joining listed is that one's own, though it rests on an attestation that goes, as after a split.
  const others = canonicalJson(statedByOthers(tx, [absorbed, ...wayUp(state, tx, into)], attestations));
  runIn(
    tx,
    sql`UPDATE ${STATED} SET event = ${absorbed} WHERE event = ${stands} AND (seq IN (SELECT n FROM ${PIECE} WHERE event = ${absorbed} AND what = 'stated') OR (attestation IN (SELECT value FROM json_each(${canonicalJson(attestations)})) AND seq NOT IN (SELECT value FROM json_each(${others}))))`,
  );
  const on = (event: EventId) =>
    new Set(runIn(tx, sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event}`).map(({ id }) => text(id)));
  for (const [event, other] of [
    [absorbed, on(stands)],
    [stands, on(absorbed)],
  ] as const)
    for (const { seq, put_off_from } of runIn(
      tx,
      sql`SELECT seq, put_off_from FROM ${STATED} WHERE event = ${event} AND put_off_from IS NOT NULL AND made_at >= ${text(log.made_at)} AND seq NOT IN (SELECT n FROM ${PIECE} WHERE event = ${absorbed} AND what = 'stated')`,
    ))
      runIn(
        tx,
        sql`UPDATE ${STATED} SET put_off_from = ${putOffWithout(text(put_off_from), (by) => other.has(by))} WHERE seq = ${Number(seq)}`,
      );
}

/** Drops what was kept of the joining now undone; and what went to the parted event is a piece no more of any other but
 *  those joined into it, so that it isn't taken for theirs where it comes to be joined to the same event again. */
function forget(tx: Transaction, { absorbed }: Parting): void {
  runIn(tx, sql`DELETE FROM ${PIECE} WHERE event = ${absorbed} AND what NOT IN ('concern', 'within', 'seen_by')`);
  const own = canonicalJson(idsOfEvent(tx, absorbed));
  runIn(
    tx,
    sql`DELETE FROM ${PIECE} WHERE event NOT IN (SELECT value FROM json_each(${own})) AND ((what = 'attestation' AND id IN (SELECT id FROM ${ATTESTATION} WHERE event = ${absorbed})) OR (what = 'alias' AND id IN (SELECT act FROM ${ALIAS} WHERE event = ${absorbed})) OR (what IN ('stated', 'stated_kept') AND n IN (SELECT seq FROM ${STATED} WHERE event = ${absorbed})) OR (what = 'relation' AND other = 'from' AND id IN (SELECT id FROM ${RELATION} WHERE from_event = ${absorbed})) OR (what = 'relation' AND other = 'to' AND id IN (SELECT id FROM ${RELATION} WHERE to_event = ${absorbed})))`,
  );
}

/** Gives the absorbed event its relations again, and those named for it. One that a joining withdrew and whose ends are
 *  two events again stands as it was recorded, by whom and when; then every relation that stands at either is told anew. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
function partRelations(state: TimeState, tx: Transaction, { absorbed, stands, relations }: Parting): void {
  const pieces = runIn(tx, sql`SELECT id, other, both FROM ${PIECE} WHERE event = ${absorbed} AND what = 'relation'`);
  const ofEnd = (end: string): string =>
    canonicalJson([
      ...pieces.filter(({ other }) => other === end).map(({ id }) => text(id)),
      ...relations.filter((one) => one.end === end).map(({ id }) => id),
    ]);
  runIn(
    tx,
    sql`UPDATE ${RELATION} SET from_event = ${absorbed} WHERE from_event = ${stands} AND id IN (SELECT value FROM json_each(${ofEnd("from")}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${RELATION} SET to_event = ${absorbed} WHERE to_event = ${stands} AND id IN (SELECT value FROM json_each(${ofEnd("to")}))`,
  );
  const byThis = pieces.filter(({ both }) => Number(both) === 1).map(({ id }) => text(id));
  const again = canonicalJson(
    runIn(
      tx,
      sql`SELECT id FROM ${RELATION} WHERE withdrawn_at IS NOT NULL AND from_event <> to_event AND (id IN (SELECT value FROM json_each(${canonicalJson(byThis)})) OR id IN (SELECT id FROM ${PIECE} WHERE what = 'relation' AND both = 1))`,
    ).map(({ id }) => text(id)),
  );
  runIn(
    tx,
    sql`UPDATE ${RELATION} SET withdrawn_by = NULL, withdrawn_at = NULL, withdrawn_reason = NULL WHERE id IN (SELECT value FROM json_each(${again}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PIECE} SET both = 0 WHERE what = 'relation' AND id IN (SELECT value FROM json_each(${again}))`,
  );
  const now = state.now();
  for (const { id } of runIn(
    tx,
    sql`SELECT id FROM ${RELATION} WHERE withdrawn_at IS NULL AND (${stands} IN (from_event, to_event) OR ${absorbed} IN (from_event, to_event)) ORDER BY seq`,
  ))
    tellRelation(tx, now, text(id), "recorded");
}
