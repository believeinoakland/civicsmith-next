// What a joining keeps of the event it absorbs (`PIECE`), and what it is known by later: which event stands for it now,
// what of that is its own, and what was added since. The joining itself is in `event-acts.ts`, its undoing in
// `parting.ts`.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { wentBy } from "./apart.ts";
import { attestationIdSeen, documentsOnce, keepLimits, seenStanding } from "./events.ts";
import { keepLinks, ownerNow } from "./links.ts";
import { documentSeen } from "./moves-seen.ts";
import { text } from "./shapes.ts";
import { rowsIn, runIn, type TimeState } from "./state.ts";
import { ALIAS, ATTESTATION, CHANGE, EVENT, PIECE, RELATION, STATED } from "./tables.ts";

/** Keeps every piece of the event about to be absorbed, before anything of it is moved. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function keepPieces(state: TimeState, tx: Transaction, keep: EventId, absorb: EventId): void {
  for (const statement of [
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT ${absorb}, 'mark', ${keep}, NULL, coalesce(max(seq), 0), 0 FROM ${ATTESTATION}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT ${absorb}, 'relation_mark', ${keep}, NULL, coalesce(max(seq), 0), 0 FROM ${RELATION}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT event, 'attestation', id, NULL, seq, 0 FROM ${ATTESTATION} WHERE event = ${absorb}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT event, 'alias', act, NULL, 0, 0 FROM ${ALIAS} WHERE event = ${absorb}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT event, 'stated', attestation, NULL, seq, 0 FROM ${STATED} WHERE event = ${absorb}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT ${absorb}, 'stated_kept', attestation, NULL, seq, 0 FROM ${STATED} WHERE event = ${keep} AND attestation IN (SELECT id FROM ${ATTESTATION} WHERE event = ${absorb})`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT from_event, 'relation', id, 'from', seq, withdrawn_at IS NULL AND to_event = ${keep} FROM ${RELATION} WHERE from_event = ${absorb}`,
    sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT to_event, 'relation', id, 'to', seq, withdrawn_at IS NULL AND from_event = ${keep} FROM ${RELATION} WHERE to_event = ${absorb}`,
  ])
    runIn(tx, statement);
  for (const event of [keep, absorb]) keepLimits(state, tx, event);
  keepLinks(state, tx, keep, absorb);
}

/** The ids by which an absorbed event leads to the one that stands for it, its own first and that one left out; none for
 *  an event that stands, or that nothing holds. */
export function wayUp(state: TimeState, tx: Transaction | null, event: string): readonly EventId[] {
  const way: EventId[] = [];
  for (let id: unknown = event; ; ) {
    const [row] = rowsIn(state, tx, sql`SELECT absorbed_into FROM ${EVENT} WHERE id = ${text(id)}`);
    if (row === undefined || row.absorbed_into === null || way.includes(id as EventId)) return way;
    way.push(id as EventId);
    id = row.absorbed_into;
  }
}

/** Of what these attestations state of a kind, a status or a place, the numbers of what isn't the own of the first of these
 *  events, which lead from it to the one that stands for it (`wayUp`): another had the same by them, as after a split. Of
 *  one that stands itself, asked with none, it is what those joined into it had. */
export const statedByOthers = (tx: Transaction, way: readonly EventId[], by: readonly string[]): readonly number[] => {
  const [on, among] = [canonicalJson(way), canonicalJson(by)];
  return runIn(
    tx,
    sql`SELECT n FROM ${PIECE} WHERE id IN (SELECT value FROM json_each(${among})) AND ((what = 'stated_kept' AND event IN (SELECT value FROM json_each(${on}))) OR (what = 'stated' AND event NOT IN (SELECT value FROM json_each(${on}))))`,
  ).map(({ n }) => Number(n));
};

/** The same of what one attestation states of the event that stands. */
export function notOwnOf(state: TimeState, tx: Transaction, event: EventId, by: string): readonly number[] {
  const owner = ownerNow(state, tx, event, by);
  return statedByOthers(tx, owner === event ? [] : wayUp(state, tx, owner), [by]);
}

/** A joining that may be undone: the event absorbed, the one it was joined to (`into`), and the one that stands for it
 *  now; what of the attestations there are its own and stayed (`own`), and what was the other's then (`other`); what was
 *  added since to what the two then were, and by no other joining (`since`), the relations with the end that lies there;
 *  and who joined them, when and why. */
export type Joining = {
  readonly absorbed: EventId;
  readonly into: EventId;
  readonly stands: EventId;
  readonly own: readonly string[];
  readonly other: readonly string[];
  readonly since: {
    readonly attestations: readonly string[];
    readonly relations: readonly { readonly id: string; readonly end: "from" | "to" }[];
  };
  readonly log: Row;
};

/** The joining by which an event was absorbed, where the call sees something of both as they were joined, or could then;
 *  else `null`, the same for one never joined, one parted already and one whose other side is hidden from the call. What
 *  a later joining brought in is no part of that side: who sees only that isn't told that there is another. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function joiningOf(state: TimeState, ctx: CallContext, absorbed: EventId): Joining | null {
  const way = wayUp(state, null, absorbed);
  const at = way.at(-1);
  const marks = way.flatMap((event) =>
    state.rows(
      sql`SELECT seq, event, what, id, n FROM ${PIECE} WHERE event = ${event} AND what IN ('mark', 'relation_mark')`,
    ),
  );
  const mark = marks.find(({ event, what }) => event === absorbed && what === "mark");
  const [log] = state.rows(
    sql`SELECT reason, author, made_at FROM ${CHANGE} WHERE event = ${absorbed} AND kind = 'merged_into' ORDER BY seq DESC LIMIT 1`,
  );
  if (at === undefined || mark === undefined || log === undefined) return null;
  const [top] = state.rows(sql`SELECT absorbed_into FROM ${EVENT} WHERE id = ${at}`);
  const stands = text(top?.absorbed_into) as EventId;
  /** Whether what has this number, listed as these events' own, was added since: to one of those on the way, before that
   *  was joined to the next, or to the one that stands, after the last joining. */
  const isSince = (what: string, seq: number, listed: readonly string[]): boolean => {
    const own = marks.filter((one) => one.what === what);
    const first = Number(own.find(({ event }) => event === absorbed)?.n);
    if (!(seq > first) || !listed.every((one) => one !== absorbed && way.includes(one as EventId))) return false;
    return listed.length > 0 || own.every(({ n }) => seq > Number(n));
  };
  const listedBy = (what: string, id: string, end: string | null): readonly string[] =>
    state
      .rows(sql`SELECT event FROM ${PIECE} WHERE what = ${what} AND id = ${id} AND other IS ${end}`)
      .map(({ event }) => text(event));
  const into = text(mark.id) as EventId;
  /** Whether an attestation was the other side's then: the next joining that listed it did so as that one's, or none has
   *  and that one stands. */
  const isOfOther = (id: string, seq: number): boolean => {
    const [next] = state.rows(
      sql`SELECT event FROM ${PIECE} WHERE what = 'attestation' AND id = ${id} AND seq > ${Number(mark.seq)} ORDER BY seq LIMIT 1`,
    );
    return seq <= Number(mark.n) && (next === undefined ? stands : next.event) === into;
  };
  const held = state
    .rows(sql`SELECT id, seq, made_at, withdrawn_at FROM ${ATTESTATION} WHERE event = ${stands} ORDER BY seq`)
    .map((row) => {
      const listed = listedBy("attestation", text(row.id), null);
      const isOwn = listed.includes(absorbed);
      const is = isOwn ? "own" : isSince("mark", Number(row.seq), listed) ? "since" : null;
      return { row, id: text(row.id), is: is ?? (isOfOther(text(row.id), Number(row.seq)) ? "other" : "brought") };
    });
  const of = (is: string) => held.filter((one) => one.is === is).map(({ id }) => id);
  // What was withdrawn or gone by then told nobody of the event any more.
  const sawAny = (is: string): boolean =>
    held.some(
      (one) =>
        one.is === is &&
        documentsOnce(state, one.id).every((document) => documentSeen(state, ctx, document)) &&
        !wentBy(state, one.row, text(log.made_at) as Instant),
    );
  if (!sawAny("own") || !sawAny("other")) return null;
  const relations = state
    .rows(
      sql`SELECT id, seq, from_event, to_event FROM ${RELATION} WHERE withdrawn_at IS NULL AND ${stands} IN (from_event, to_event) ORDER BY seq`,
    )
    .map((row) => ({ id: text(row.id), seq: Number(row.seq), end: row.from_event === stands ? "from" : "to" }) as const)
    .filter(({ id, seq, end }) => isSince("relation_mark", seq, listedBy("relation", id, end)))
    .map(({ id, end }) => ({ id, end }));
  return {
    absorbed,
    into,
    stands,
    own: of("own"),
    other: of("other"),
    since: { attestations: of("since"), relations },
    log,
  };
}

/** Of what was added since two events were joined, what the call sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function sinceSeen(state: TimeState, ctx: CallContext, { since }: Joining): Joining["since"] {
  const isSeen = ({ id }: { readonly id: string }): boolean => {
    const [row] = state.rows(sql`SELECT attestation, from_event, to_event FROM ${RELATION} WHERE id = ${id}`);
    return (
      row !== undefined &&
      attestationIdSeen(state, ctx, text(row.attestation)) &&
      [row.from_event, row.to_event].every((end) => seenStanding(state, ctx, end) !== null)
    );
  };
  return {
    attestations: since.attestations.filter((id) => attestationIdSeen(state, ctx, id)),
    relations: since.relations.filter(isSeen),
  };
}
