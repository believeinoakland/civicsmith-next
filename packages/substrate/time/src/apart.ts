// To a call that saw nothing of an event any more as it was joined to another, since all that it had seen of it was
// withdrawn or gone by then, the two are two still: here are the sides of an event that was joined, as a call may be told
// of them. By it an id of the one reads as it did before the joining, and nothing of the one is told as the other's.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { documentsOnce, eventIdOf, seenOrGoneOf, standing } from "./events.ts";
import { text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, CHANGE, EVENT, PIECE } from "./tables.ts";

/** The joining by which an event was absorbed: into which, when, the number of the last attestation held then, and its own
 *  place among the joinings. */
export type Joined = {
  readonly into: EventId;
  readonly at: Instant;
  readonly last: number;
  readonly place: number;
};

/** How each of these events was absorbed, by its id; the one that stands has none. */
export function joiningsOf(state: TimeState, ids: readonly EventId[]): ReadonlyMap<string, Joined> {
  const list = canonicalJson(ids);
  const of = (rows: readonly Readonly<Record<string, unknown>>[]) =>
    new Map(rows.map((row) => [text(row.event), row] as const));
  const marks = of(
    state.rows(
      sql`SELECT event, n, seq FROM ${PIECE} WHERE what = 'mark' AND event IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
    ),
  );
  const made = of(
    state.rows(
      sql`SELECT event, made_at FROM ${CHANGE} WHERE kind = 'merged_into' AND event IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
    ),
  );
  return new Map(
    state
      .rows(
        sql`SELECT id, absorbed_into FROM ${EVENT} WHERE absorbed_into IS NOT NULL AND id IN (SELECT value FROM json_each(${list}))`,
      )
      .map(({ id, absorbed_into }) => {
        const at = text(made.get(text(id))?.made_at) as Instant;
        // Of one joined before that number was kept, each attestation counts as added since.
        const mark = marks.get(text(id));
        const [last, place] = [Number(mark?.n ?? 0), Number(mark?.seq ?? 0)];
        return [text(id), { into: text(absorbed_into) as EventId, at, last, place }];
      }),
  );
}

/** What is held of an event and may have come with one joined into it: an attestation, an old act's number, or an end of a
 *  relation (`from` or `to`), each by its id. */
type Piece = "attestation" | "alias" | "relation";
type End = "from" | "to" | null;

/** Whether an attestation, as its row has it, had been withdrawn before two were joined, or was gone by then with a
 *  document or a file that it was read in: who had seen it read nothing by it as they were joined. */
export function wentBy(state: TimeState, row: Row, joined: Instant): boolean {
  const at = Date.parse(joined);
  if (row.withdrawn_at !== null && Date.parse(text(row.withdrawn_at)) < at) return true;
  return documentsOnce(state, text(row.id)).some((document) => {
    const gone = state.goneAt(document, text(row.made_at));
    return gone !== null && Date.parse(gone) <= at;
  });
}

/** An event that others were joined into, as one call may be told of it. */
type Sides = {
  /** Every id of it, the one that stands first; how each other was joined; and the ids from each up to the one that stands. */
  readonly ids: readonly EventId[];
  readonly joinings: ReadonlyMap<string, Joined>;
  readonly wayOf: (id: string) => readonly string[];
  /** The event that a piece came by: from the one that stands down by the last joining that listed it there. */
  readonly ownerOf: (id: string, what?: Piece, end?: End) => EventId;
  /** The event that an id of it stands for to the call: one that is apart, or the one that stands. */
  readonly sideOf: (id: string) => EventId;
  /** The attestations that the call sees, or saw once. */
  readonly seen: ReadonlySet<string>;
  /** Those of them by which the call knew the one that was kept, where it read nothing by any of them as another was
   *  joined into it that it did read: to the call the id of the one kept is the other's since, so nothing that was kept by
   *  it before is told. What was withdrawn is withdrawn from it still, else nobody could bring it back. */
  readonly keptBefore: ReadonlySet<string>;
};

/** That, or `null` for an event that nothing is joined into, as nearly all are. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function sidesOf(state: TimeState, ctx: CallContext, stands: EventId): Sides | null {
  const ids = idsRead(state, stands);
  if (ids.length === 1) return null;
  const joinings = joiningsOf(state, ids);
  const ways = new Map<string, readonly string[]>(
    ids.map((id) => {
      const way: string[] = [id];
      for (let one = joinings.get(id); one !== undefined; one = joinings.get(one.into)) way.push(one.into);
      return [id, way];
    }),
  );
  const wayOf = (id: string): readonly string[] => ways.get(id) ?? [id];
  const rows = state.rows(
    sql`SELECT id, seq, made_at, withdrawn_at FROM ${ATTESTATION} WHERE event = ${stands} ORDER BY seq`,
  );
  const listedOf = (all: readonly string[], what: Piece, end: End): ReadonlySet<string> =>
    new Set(
      state
        .rows(
          sql`SELECT id, event FROM ${PIECE} WHERE what = ${what} AND other IS ${end} AND id IN (SELECT value FROM json_each(${canonicalJson(all)}))`,
        )
        .map((row) => `${text(row.event)} ${text(row.id)}`),
    );
  const held = new Set(rows.map(({ id }) => text(id)));
  const listedHeld = listedOf([...held], "attestation", null);
  const ownerOf = (id: string, what: Piece = "attestation", end: End = null): EventId => {
    const listed = what === "attestation" && held.has(id) ? listedHeld : listedOf([id], what, end);
    for (let at = stands; ; ) {
      const from = [...joinings]
        .filter(([one, { into }]) => into === at && listed.has(`${one} ${id}`))
        .reduce<readonly [string, Joined] | null>((a, b) => (a === null || b[1].place > a[1].place ? b : a), null);
      if (from === null) return at;
      at = from[0] as EventId;
    }
  };
  const asker = state.askerOnce(ctx);
  const seen = rows
    .filter(({ id }) => seenOrGoneOf(state, asker, text(id), null))
    .map((row) => ({ row, id: text(row.id), owner: ownerOf(text(row.id)) }));
  /** What the call saw once of one of two, as they were joined: of what was joined to it before, too. */
  const sawOf = (side: string, { last, place }: Joined) =>
    seen.filter(({ row, owner }) => {
      const way = wayOf(owner);
      const before = way.slice(0, way.indexOf(side));
      const isOf = way.includes(side) && before.every((id) => (joinings.get(id)?.place ?? place) < place);
      return isOf && Number(row.seq) <= last;
    });
  const readNothing = (saw: ReturnType<typeof sawOf>, { at }: Joined): boolean =>
    saw.length > 0 && saw.every(({ row }) => wentBy(state, row, at));
  const apart = new Set(
    [...joinings].filter(([id, joined]) => readNothing(sawOf(id, joined), joined)).map(([id]) => id),
  );
  const sideOf = (id: string): EventId => (wayOf(id).find((one) => apart.has(one)) ?? stands) as EventId;
  const keptBefore = [...joinings].flatMap(([id, joined]) => {
    const kept = sawOf(joined.into, joined);
    if (apart.has(id) || sawOf(id, joined).length === 0 || !readNothing(kept, joined)) return [];
    return kept.filter(({ owner }) => sideOf(owner) === sideOf(joined.into)).map((one) => one.id);
  });
  return {
    ...{ ids, joinings, wayOf, ownerOf, sideOf },
    seen: new Set(seen.map(({ id }) => id)),
    keptBefore: new Set(keptBefore),
  };
}

/** Of a standing event asked for by an id of it, whether a piece of it is of what that id stands for to the call. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function ofAsked(
  state: TimeState,
  ctx: CallContext,
  stands: EventId,
  asked: string,
): (id: string, what?: Piece, end?: End) => boolean {
  const sides = sidesOf(state, ctx, stands);
  if (sides === null) return () => true;
  const side = sides.sideOf(asked);
  return (id, what, end) => sides.sideOf(sides.ownerOf(id, what, end)) === side;
}

/** Whether an id was by an instant that of an event joined to one that is another to the call: what befell the one that
 *  stands since then is nothing of that event to it. What was settled in the very instant of the joining is its own. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isOfOtherSince(state: TimeState, ctx: CallContext, id: string, at: Instant): boolean {
  const stands = standing(state, id);
  if (stands === null || stands === id) return false;
  const sides = sidesOf(state, ctx, stands);
  const joined = sides?.joinings.get(sides.sideOf(id));
  return joined !== undefined && Date.parse(at) > Date.parse(joined.at);
}

/** The event that an id stands for to a call: as `standing`, and `null` for an id of one that is apart to it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function standingTo(state: TimeState, ctx: CallContext, value: unknown): EventId | null {
  const [asked, stands] = [eventIdOf(value), standing(state, value)];
  if (asked === null || stands === null || asked === stands) return stands;
  return (sidesOf(state, ctx, stands)?.sideOf(asked) ?? stands) === stands ? stands : null;
}
