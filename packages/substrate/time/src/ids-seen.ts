// Which ids an event goes by for a call, and since when. A package above keeps acts by the id that an event then had (what
// met a duty, say), so once two were joined it must know of which of these acts the call may hear: whoever sees nothing
// of one of the two hears of nothing that was kept by its id while it was an event of its own.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { attestationsSeen, standing } from "./events.ts";
import { text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { CHANGE, EVENT, PIECE } from "./tables.ts";

/** The joining by which an event was absorbed: into which, when, and the number of the last attestation held then. */
type Joined = { readonly into: EventId; readonly at: Instant; readonly last: number };

/** An id that an event goes by: when it came to be one with each other of them; and since when what is kept by it is of
 *  something that the call sees, `null` for always. */
type IdSeen = {
  readonly id: EventId;
  readonly joined: Readonly<Record<string, Instant>>;
  readonly since: Instant | null;
};

/** The later of some instants, by the time they name and never as text, since one may be written to the second. */
const latest = (all: readonly Instant[]): Instant | null =>
  all.reduce<Instant | null>((last, at) => (last === null || Date.parse(at) > Date.parse(last) ? at : last), null);

/** The earliest of some, where `null` comes before any instant. */
const earliest = (all: readonly (Instant | null)[]): Instant | null =>
  all.reduce((first, at) => (first === null || at === null ? null : Date.parse(at) < Date.parse(first) ? at : first));

/** How each of these events was absorbed, by its id; the one that stands has none. */
function joiningsOf(state: TimeState, ids: readonly EventId[]): ReadonlyMap<string, Joined> {
  const list = canonicalJson(ids);
  const of = (rows: readonly Readonly<Record<string, unknown>>[]) =>
    new Map(rows.map((row) => [text(row.event), row] as const));
  const marks = of(
    state.rows(
      sql`SELECT event, n FROM ${PIECE} WHERE what = 'mark' AND event IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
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
        return [text(id), { into: text(absorbed_into) as EventId, at, last: Number(marks.get(text(id))?.n ?? 0) }];
      }),
  );
}

/** The ids that an event goes by, the one that stands first; none where the call may not see it. An attestation that the
 *  call sees is of one of these: the one that it was listed for first as that was absorbed, else the one that stands.
 *  By it, all that is kept by that id is the call's, and what is kept by another from when the two became one. One added
 *  after something was joined into its event was made of both, so by it nothing counts that was kept before that: else
 *  whoever sees only the joined one could attest the event themselves and read what was kept of the other. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function idsSeenBy(state: TimeState, ctx: CallContext, value: unknown): readonly IdSeen[] {
  const stands = standing(state, value);
  const seen = stands === null ? [] : attestationsSeen(state, ctx, stands);
  if (stands === null || seen.length === 0) return [];
  const ids = idsRead(state, stands);
  if (ids.length === 1) return [{ id: stands, joined: {}, since: null }];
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
  const owners = new Map<string, string>();
  for (const { id, event } of state.rows(
    sql`SELECT id, event FROM ${PIECE} WHERE what = 'attestation' AND id IN (SELECT value FROM json_each(${canonicalJson(seen.map((one) => text(one.id)))})) ORDER BY seq`,
  ))
    if (ways.has(text(event)) && !owners.has(text(id))) owners.set(text(id), text(event));
  const by = seen.map((one) => {
    const owner = owners.get(text(one.id)) ?? stands;
    const before = [...joinings].filter(
      ([id, { last }]) => id !== owner && wayOf(id).includes(owner) && last < Number(one.seq),
    );
    return { owner, base: latest(before.map(([, { at }]) => at)) };
  });
  return ids.map((id) => {
    const sinces = by.map(({ owner, base }) =>
      latest([base, oneSince(owner, id)].filter((one): one is Instant => one !== null)),
    );
    const joined = ids.flatMap((other) => {
      const at = oneSince(id, other);
      return at === null ? [] : [[other, at] as const];
    });
    return {
      id,
      joined: Object.fromEntries(joined),
      since: earliest(sinces),
    };
  });
}
