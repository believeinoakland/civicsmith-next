// Which ids an event goes by for a call, and since when. A package above keeps acts by the id that an event then had (what
// met a duty, say), so it must know of which of these acts the call may hear: of those alone that were done once the event
// had a paper that the call sees, or saw. One added later opens none done before, and a joining neither.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Event, EventId } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { attestedOnce, documentsOnce, eventIdOf, seenOrGoneOf, standing } from "./events.ts";
import { text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, CHANGE, EVENT, PIECE } from "./tables.ts";

/** The joining by which an event was absorbed: into which, when, the number of the last attestation held then, and its own
 *  place among the joinings. */
type Joined = { readonly into: EventId; readonly at: Instant; readonly last: number; readonly place: number };

/** An id that an event goes by: when it came to be one with each other of them; and since when what is kept by it is of
 *  something that the call sees, `null` for always, and since when by each attestation alone, with its documents. */
type IdSeen = {
  readonly id: EventId;
  readonly joined: Readonly<Record<string, Instant>>;
  readonly since: Instant | null;
  readonly by: readonly { readonly since: Instant | null; readonly documents: readonly Id<string>[] }[];
};

/** The later of some instants, by the time they name and never as text, since one may be written to the second. */
const latest = (all: readonly Instant[]): Instant | null =>
  all.reduce<Instant | null>((last, at) => (last === null || Date.parse(at) > Date.parse(last) ? at : last), null);

/** The earliest of some, where `null` comes before any instant. */
const earliest = (all: readonly (Instant | null)[]): Instant | null =>
  all.reduce((first, at) => (first === null || at === null ? null : Date.parse(at) < Date.parse(first) ? at : first));

const secondOf = (at: unknown): number => Math.floor(Date.parse(text(at)) / 1000);

/** Since when an attestation counts for its own event: for always (`null`), where that came to be by it or in the same
 *  second; or the moment before its second, since an act is kept to the second, and one of that second counts as done with it. */
const ownMoment = (attested: unknown, held: unknown): Instant | null =>
  secondOf(attested) <= secondOf(held) ? null : (new Date(secondOf(attested) * 1000 - 1).toISOString() as Instant);

/** How each of these events was absorbed, by its id; the one that stands has none. */
function joiningsOf(state: TimeState, ids: readonly EventId[]): ReadonlyMap<string, Joined> {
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

/** The ids that an event goes by, the one that stands first; none where the call never saw it. An attestation that the
 *  call sees, or saw before it was withdrawn or its document went, is of one of these: the one that had it before any
 *  joining; or, where it was split from one and came back by another joining, the one that it came by.
 *  By it, all that was kept by that id since it was added is the call's, and what is kept by another from when the two
 *  became one. One added after something was joined into its event was made of both, so by it nothing counts that was kept
 *  before that: else whoever sees only the joined one could attest the event themselves and read what was kept of the
 *  other. So with an event that nothing was joined into: whoever attests it openly would open what was kept of a paper
 *  that others can't see. Of an event whose first paper was split from it, nothing kept before the next one counts. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function idsSeenBy(state: TimeState, ctx: CallContext, value: unknown): readonly IdSeen[] {
  const stands = standing(state, value);
  if (stands === null) return [];
  const all = state.rows(sql`SELECT id, seq, made_at FROM ${ATTESTATION} WHERE event = ${stands} ORDER BY seq`);
  // What was withdrawn of the event gives the call what was kept still, and so does one that is gone: nobody is late for
  // that. Of a purged paper it is so for whom it was limited to, and for nobody else.
  const held = all
    .filter(({ id }) => seenOrGoneOf(state, ctx, text(id), null))
    .map(({ id, seq, made_at }) => ({
      ...{ id: text(id), seq: Number(seq), at: made_at },
      documents: documentsOnce(state, text(id)) as readonly Id<string>[],
    }));
  if (held.length === 0) return [];
  const ids = idsRead(state, stands);
  const came = new Map(
    state
      .rows(sql`SELECT id, made_at FROM ${EVENT} WHERE id IN (SELECT value FROM json_each(${canonicalJson(ids)}))`)
      .map((row) => [text(row.id), row.made_at] as const),
  );
  const isOnly = ids.length === 1 && all.length === 1;
  if (isOnly && held.every(({ at }) => ownMoment(at, came.get(stands)) === null))
    return [{ id: stands, joined: {}, since: null, by: [] }];
  const joinings = joiningsOf(state, ids);
  const ways = new Map<string, readonly string[]>(
    ids.map((id) => {
      const way: string[] = [id];
      for (let one = joinings.get(id); one !== undefined; one = joinings.get(one.into)) way.push(one.into);
      return [id, way];
    }),
  );
  const wayOf = (id: string): readonly string[] => ways.get(id) ?? [id];
  /** When two came to be one: the latest joining on their ways to where these meet. */
  const oneSince = (a: string, b: string): Instant | null => {
    const [from, to] = [wayOf(a), wayOf(b)];
    const before = [...from.filter((id) => !to.includes(id)), ...to.filter((id) => !from.includes(id))];
    return latest(before.flatMap((id) => joinings.get(id)?.at ?? []));
  };
  const listed = new Set(
    state
      .rows(
        sql`SELECT id, event FROM ${PIECE} WHERE what = 'attestation' AND id IN (SELECT value FROM json_each(${canonicalJson(held.map(({ id }) => id))}))`,
      )
      .map((row) => `${text(row.event)} ${text(row.id)}`),
  );
  /** The event that an attestation came by: from the one that stands down by the last joining that listed it there. */
  const ownerOf = (id: string): EventId => {
    for (let at = stands; ; ) {
      const from = [...joinings]
        .filter(([one, { into }]) => into === at && listed.has(`${one} ${id}`))
        .reduce<readonly [string, Joined] | null>((a, b) => (a === null || b[1].place > a[1].place ? b : a), null);
      if (from === null) return at;
      at = from[0] as EventId;
    }
  };
  const by = held.map(({ id, seq, at, documents }) => {
    const owner = ownerOf(id);
    const before = [...joinings].filter(([one, { last }]) => one !== owner && wayOf(one).includes(owner) && last < seq);
    const own = ownMoment(at, came.get(owner));
    return {
      owner,
      base: latest([...before.map(([, joined]) => joined.at), ...(own === null ? [] : [own])]),
      documents,
    };
  });
  return ids.map((id) => {
    const each = by.map(({ owner, base, documents }) => ({
      since: latest([base, oneSince(owner, id)].filter((one): one is Instant => one !== null)),
      documents,
    }));
    const joined = ids.flatMap((other) => {
      const at = oneSince(id, other);
      return at === null ? [] : [[other, at] as const];
    });
    return {
      id,
      joined: Object.fromEntries(joined),
      since: earliest(each.map(({ since }) => since)),
      by: each,
    };
  });
}

/** Whether what the call saw of an event since an instant made it known by an id of it before that event was one with any
 *  other: for always, or since before every joining of it. */
const isBeforeAny = ({ joined }: IdSeen, since: Instant | null): boolean =>
  since === null || Object.values(joined).every((at) => Date.parse(at) > Date.parse(since));

/** By which documents the call knew an event by this id of it, before any joining or by an instant, for each attestation
 *  by which it did: whoever it is none for is told nothing that was kept by that id then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function knownThrough(
  state: TimeState,
  ctx: CallContext,
  id: string,
  at: Instant | null,
): readonly (readonly Id<string>[])[] {
  const one = idsSeenBy(state, ctx, id).find((known) => known.id === id);
  if (one === undefined) return [];
  // Of an event of one attestation nothing is said by each, since whoever sees the event sees that one.
  if (one.by.length === 0) return attestedOnce(state, id) as readonly (readonly Id<string>[])[];
  const isBy = (since: Instant | null): boolean =>
    isBeforeAny(one, since) || (at !== null && since !== null && Date.parse(at) > Date.parse(since));
  return one.by.flatMap(({ since, documents }) => (isBy(since) ? [documents] : []));
}

/** The ids by which the call knew an event before that was one with any other, the one that stands first. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const ownIdsOf = (state: TimeState, ctx: CallContext, id: string): readonly EventId[] =>
  idsSeenBy(state, ctx, id).flatMap((one) => (isBeforeAny(one, one.since) ? [one.id] : []));

/** An event as an op answers it: of the events joined into it, it names those alone that the call knew before any joining,
 *  since any other id would tell that there was another. The packages above read them all (`eventOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function asTold<E extends Event>(state: TimeState, ctx: CallContext, event: E): E {
  if (!event.aliases.some((one) => eventIdOf(one) !== null)) return event;
  const known = new Set<string>(ownIdsOf(state, ctx, event.id));
  return { ...event, aliases: event.aliases.filter((one) => eventIdOf(one) === null || known.has(one)) };
}
