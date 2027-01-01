// Parting two events that were joined by mistake: each has again what was its own as they were joined, by the pieces kept
// then (`PIECE`), and what came since stays with the kept one but for what the member says is the other's.
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CascadeReach, Event, EventId } from "../contract.ts";
import { idsOfEvent, setOff } from "./cascade.ts";
import { parsePart } from "./declare.ts";
import { inTransaction, logChange } from "./event-acts.ts";
import { documentsOnce, eventIdOf, eventView, isMember, putOffWithout, rebuildWhen, standing } from "./events.ts";
import { dateHeld, movedEvent, movedSince, settleFirst } from "./moved.ts";
import { readersAmong } from "./moves-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { type Joining, joiningOf, sinceSeen, wayUp } from "./pieces.ts";
import { tellRelation } from "./relation-feed.ts";
import { LIST_MAX, memberReason, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ALIAS, ATTESTATION, CHOICE, CONCERN, EVENT, PARTICIPANT, PIECE, RELATION, STATED, WITHIN } from "./tables.ts";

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
  const joining = absorbed === null ? null : joiningOf(state, ctx, absorbed);
  if (joining === null) return refuse("events_not_joined");
  const since = sinceSeen(state, ctx, joining);
  const relations = since.relations.filter(({ id }) => theirs.includes(id));
  const unknown = theirs.filter(
    (id) => !since.attestations.includes(id) && !relations.some((relation) => relation.id === id),
  );
  if (unknown.length > 0) return refuse("part_unknown", { items: unknown as never[] });
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const attestations = [...joining.own, ...since.attestations.filter((id) => theirs.includes(id))];
  const reached = inTransaction(state, ctx, (tx) =>
    accept(part(state, tx, ctx, { ...joining, attestations, relations, reason })),
  );
  if (!reached.ok) return reached;
  return accept({
    kept: viewOf(state, ctx, joining.stands),
    parted: viewOf(state, ctx, joining.absorbed),
    cascade: reached.value,
  });
}

/** An event as the call sees it, or `null` where it sees nothing of it any more. */
function viewOf(state: TimeState, ctx: CallContext, event: EventId): Event | null {
  const view = eventView(state, ctx, event, true);
  return typeof view === "string" ? null : view;
}

/** What goes to the absorbed event: its attestations, and the relations named for it, each by its end. */
type Parting = Pick<Joining, "absorbed" | "into" | "stands" | "log"> & {
  readonly attestations: readonly string[];
  readonly relations: Joining["since"]["relations"];
  readonly reason: string;
};

function part(state: TimeState, tx: Transaction, ctx: CallContext, parting: Parting): CascadeReach {
  const { absorbed, stands, attestations, reason } = parting;
  settleFirst(state, tx, ctx, stands);
  const was = dateHeld(tx, stands);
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
  partStated(tx, parting, list);
  const pieces = runIn(tx, sql`SELECT what, id, other, n, both FROM ${PIECE} WHERE event = ${absorbed} ORDER BY seq`);
  runIn(tx, sql`DELETE FROM ${PIECE} WHERE event = ${absorbed}`);
  for (const what of ["concern", "within"] as const) partLinks(state, tx, parting, what, pieces);
  partRelations(state, tx, parting, pieces);
  logChange(state, tx, ctx, stands, "parted_out", absorbed, reason);
  logChange(state, tx, ctx, absorbed, "parted_from", stands, reason);
  rebuildWhen(state, tx, stands);
  rebuildWhen(state, tx, absorbed);
  const [keptBy, partedBy] = [idsOfEvent(tx, stands), idsOfEvent(tx, absorbed)];
  // Two acts of one day move no date, and what was judged of one by the papers of both is to be looked at again. Nothing
  // changed for whoever could see none of what moved.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const readers = readersAmong(attestations.map((id) => documentsOnce(state, id, tx)));
  return setOff(state, tx, ctx, [
    ...movedEvent(keptBy, movedSince(state, tx, ctx, was, dateHeld(tx, stands))),
    ...movedEvent(partedBy, movedSince(state, tx, ctx, was, dateHeld(tx, absorbed))),
    { event: stands, ids: [...keptBy, ...partedBy], cause: "participant_corrected", isTold: true, readers },
  ]);
}

/** Gives the absorbed event its statements again, and those stated since by what goes to it. A status recorded while the
 *  two were one keeps no day of the other. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function partStated(tx: Transaction, { absorbed, stands, log }: Parting, list: string): void {
  runIn(
    tx,
    sql`UPDATE ${STATED} SET event = ${absorbed} WHERE event = ${stands} AND (seq IN (SELECT n FROM ${PIECE} WHERE event = ${absorbed} AND what = 'stated') OR (attestation IN (SELECT value FROM json_each(${list})) AND seq NOT IN (SELECT n FROM ${PIECE} WHERE event = ${absorbed} AND what = 'stated_kept')))`,
  );
  const on = (event: EventId) =>
    new Set(runIn(tx, sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event}`).map(({ id }) => text(id)));
  for (const [event, others] of [
    [absorbed, on(stands)],
    [stands, on(absorbed)],
  ] as const)
    for (const { seq, put_off_from } of runIn(
      tx,
      sql`SELECT seq, put_off_from FROM ${STATED} WHERE event = ${event} AND put_off_from IS NOT NULL AND made_at >= ${text(log.made_at)} AND seq NOT IN (SELECT n FROM ${PIECE} WHERE event = ${absorbed} AND what = 'stated')`,
    ))
      runIn(
        tx,
        sql`UPDATE ${STATED} SET put_off_from = ${putOffWithout(text(put_off_from), (by) => others.has(by))} WHERE seq = ${Number(seq)}`,
      );
}

/** That one event concerns something or lies within another, by an attestation, in its place among those of the event. */
type Link = { readonly event: string; readonly to: string; readonly by: string; readonly n: number };

/** Gives each of the two what it concerned, or lay within, and whatever concerned it or lay within it. What was stated
 *  between them, which the joining dropped, stands again; where one of them is joined to another since, it stands for that
 *  one, and is listed among its pieces, so that it goes with it once that is parted too. */
function partLinks(
  state: TimeState,
  tx: Transaction,
  { absorbed, into, stands, attestations }: Parting,
  what: "concern" | "within",
  pieces: readonly Row[],
): void {
  const now = (id: string): string => standing(state, id, tx) ?? id;
  const of = (kind: string) =>
    pieces
      .filter((one) => one.what === kind)
      .map((one) => ({ by: text(one.id), other: text(one.other), n: Number(one.n), isBoth: Number(one.both) === 1 }));
  const [own, at, kept] = [of(what), of(`${what}_at`), of(`${what}_kept`)];
  const moved = new Set(attestations);
  /** One attestation states one larger event of an event, and any number of things that it concerns. */
  const isOne = (piece: { readonly by: string; readonly other: string }, link: Link): boolean =>
    piece.by === link.by && (what === "within" || now(piece.other) === link.to);
  const links = runIn(
    tx,
    what === "concern"
      ? sql`SELECT event, target AS at, attestation, 0 AS n FROM ${CONCERN} WHERE ${stands} IN (event, target)`
      : sql`SELECT event, larger AS at, attestation, seq AS n FROM ${WITHIN} WHERE ${stands} IN (event, larger) ORDER BY seq`,
  ).map((row): Link => ({ event: text(row.event), to: text(row.at), by: text(row.attestation), n: Number(row.n) }));
  const [left, theirs]: [Link[], Link[]] = [[], []];
  for (const link of links.filter(({ event }) => event === stands)) {
    const piece = own.find((one) => isOne(one, link));
    const isStatedSince = piece === undefined && moved.has(link.by) && !kept.some((one) => isOne(one, link));
    if (piece !== undefined) theirs.push({ ...link, to: piece.isBoth ? now(piece.other) : link.to, n: piece.n });
    // What was stated since comes after all that was there.
    else if (isStatedSince) theirs.push({ ...link, n: link.n + 1e12 });
    if (!isStatedSince && piece?.isBoth !== false) left.push(link);
  }
  const between = now(into);
  const further = wayUp(state, tx, into);
  const list = (kind: string, by: string, n: number): void => {
    for (const event of further)
      runIn(
        tx,
        sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) VALUES (${event}, ${kind}, ${by}, ${absorbed}, ${n}, 0)`,
      );
  };
  for (const { by, other, n } of own.filter((one) => one.other === into)) {
    theirs.push({ event: absorbed, to: between, by, n });
    list(`${what}_at`, by, n);
  }
  const again = at
    .filter(({ other }) => other === into)
    .map(({ by, n }): Link => ({ event: between, to: absorbed, by, n }));
  for (const { by, n } of again) list(what, by, n);
  for (const link of links.filter(({ event }) => event !== stands)) {
    const piece = at.find(({ by, other }) => by === link.by && other !== into);
    if (piece === undefined) continue;
    if (what === "within")
      runIn(
        tx,
        sql`UPDATE ${WITHIN} SET larger = ${absorbed} WHERE event = ${link.event} AND attestation = ${link.by}`,
      );
    else {
      if (!piece.isBoth)
        runIn(
          tx,
          sql`DELETE FROM ${CONCERN} WHERE event = ${link.event} AND target = ${stands} AND attestation = ${link.by}`,
        );
      hold(tx, what, { ...link, to: absorbed });
    }
  }
  runIn(
    tx,
    what === "concern"
      ? sql`DELETE FROM ${CONCERN} WHERE event = ${stands}`
      : sql`DELETE FROM ${WITHIN} WHERE event = ${stands}`,
  );
  const inPlace = (all: readonly Link[]) => all.toSorted((a, b) => a.n - b.n);
  for (const link of inPlace([...again, ...left])) hold(tx, what, { ...link, event: stands });
  for (const link of inPlace(theirs)) hold(tx, what, { ...link, event: absorbed });
}

const hold = (tx: Transaction, what: "concern" | "within", { event, to, by }: Link): void =>
  void runIn(
    tx,
    what === "concern"
      ? sql`INSERT INTO ${CONCERN} (event, target, attestation) VALUES (${event}, ${to}, ${by}) ON CONFLICT DO NOTHING`
      : sql`INSERT INTO ${WITHIN} (event, larger, attestation) VALUES (${event}, ${to}, ${by}) ON CONFLICT DO NOTHING`,
  );

/** Gives the absorbed event its relations again, and those named for it. One that a joining withdrew and whose ends are
 *  two events again stands as it was recorded, by whom and when; then every relation that stands at either is told anew. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
function partRelations(
  state: TimeState,
  tx: Transaction,
  { absorbed, stands, relations }: Parting,
  pieces: readonly Row[],
): void {
  const ofEnd = (end: string): string =>
    canonicalJson([
      ...pieces.filter(({ what, other }) => what === "relation" && other === end).map(({ id }) => text(id)),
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
  const byThis = pieces.filter(({ what, both }) => what === "relation" && Number(both) === 1).map(({ id }) => text(id));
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
