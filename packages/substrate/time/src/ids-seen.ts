// Which ids an event goes by for a call, and since when. A package above keeps acts by the id that an event then had (what
// met a duty, say), so once two were joined it must know of which of these acts the call may hear: whoever sees nothing
// of one of the two hears of nothing that was kept by its id while it was an event of its own.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { idsRead } from "./cascade.ts";
import { attestationsSeen, documentsOnce, standing, withdrawnSeen } from "./events.ts";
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

/** The ids that an event goes by, the one that stands first; none where the call may not see it. An attestation that the
 *  call sees is of one of these: the one that had it before any joining; or, where it was split from one and came back by
 *  another joining, the one that it came by. One whose file gave way counts still where the call sees another by the same
 *  documents, read anew: that is added later, and whoever had what was kept would lose it by the joining alone.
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
  if (ids.length === 1) return [{ id: stands, joined: {}, since: null, by: [] }];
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
  const documentsOf = (row: Readonly<Record<string, unknown>>) =>
    documentsOnce(state, text(row.id)) as readonly Id<string>[];
  // What was withdrawn of the event gives the call what was kept by that id still: nobody is late for a withdrawal.
  const counted = [...seen, ...withdrawnSeen(state, ctx, stands)];
  const own = new Set(counted.map((one) => text(one.id)));
  const papers = new Set(
    counted.filter((one) => one.form === "dated_fact").map((one) => canonicalJson(documentsOf(one))),
  );
  const held = state
    .rows(sql`SELECT id, seq FROM ${ATTESTATION} WHERE event = ${stands} ORDER BY seq`)
    .map((row) => ({ id: text(row.id), seq: Number(row.seq), documents: documentsOf(row) }))
    .filter(({ id, documents }) => own.has(id) || papers.has(canonicalJson(documents)));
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
  const by = held.map(({ id, seq, documents }) => {
    const owner = ownerOf(id);
    const before = [...joinings].filter(([one, { last }]) => one !== owner && wayOf(one).includes(owner) && last < seq);
    return { owner, base: latest(before.map(([, { at }]) => at)), documents };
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
