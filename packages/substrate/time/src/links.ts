// What events concern and lie within, as two are joined and parted again. A statement of either names two events by its
// two ends, and a joining may have both stand for one, so that its row is dropped. So the two ends as they were first
// stated are kept (`PIECE`), and a parting reads from them, and from which event stands for each, what each of the two
// is left with, in the order in which it was read.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { idsOfEvent } from "./cascade.ts";
import { standing } from "./events.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { CONCERN, PIECE, WITHIN } from "./tables.ts";

const KINDS = ["concern", "within"] as const;
type Kind = (typeof KINDS)[number];
/** A statement as its row has it: of which event, to what, and by which attestation. */
type Link = { readonly event: string; readonly to: string; readonly by: string };
/** One whose two ends are kept (`seq` of the row that keeps them), and its place among those of its event (`n`). */
type Kept = Link & { readonly seq: number; readonly n: number };
type Now = (id: string) => string;

/** Those at either end of which one of the events stands, in the order in which they are read. */
const linksAt = (tx: Transaction, what: Kind, events: readonly string[]): readonly Link[] => {
  const list = canonicalJson(events);
  return runIn(
    tx,
    what === "concern"
      ? sql`SELECT event, target AS other, attestation FROM ${CONCERN} WHERE event IN (SELECT value FROM json_each(${list})) OR target IN (SELECT value FROM json_each(${list})) ORDER BY event, target, attestation`
      : sql`SELECT event, larger AS other, attestation FROM ${WITHIN} WHERE event IN (SELECT value FROM json_each(${list})) OR larger IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
  ).map((row) => ({ event: text(row.event), to: text(row.other), by: text(row.attestation) }));
};

/** Those kept of any of the events, and those kept by what states one of the links. */
const keptOf = (tx: Transaction, what: Kind, events: readonly string[], links: readonly Link[]): readonly Kept[] => {
  const list = canonicalJson(events);
  const by = canonicalJson(links.map((link) => link.by));
  return runIn(
    tx,
    sql`SELECT seq, event, other, id, n FROM ${PIECE} WHERE what = ${what} AND (event IN (SELECT value FROM json_each(${list})) OR other IN (SELECT value FROM json_each(${list})) OR id IN (SELECT value FROM json_each(${by}))) ORDER BY seq`,
  ).map((row) => ({
    seq: Number(row.seq),
    event: text(row.event),
    to: text(row.other),
    by: text(row.id),
    n: Number(row.n),
  }));
};

/** Keeps one otherwise than it was. */
const bring = (tx: Transaction, one: Kept): Kept => {
  runIn(tx, sql`UPDATE ${PIECE} SET event = ${one.event}, other = ${one.to}, n = ${one.n} WHERE seq = ${one.seq}`);
  return one;
};

/** Which event stands for an id, asked once of each; an entity's id is its own. */
const standsFor = (state: TimeState, tx: Transaction): Now => {
  const known = new Map<string, string>();
  return (id) => {
    const held = known.get(id) ?? standing(state, id, tx) ?? id;
    known.set(id, held);
    return held;
  };
};

/** Those kept, each brought to what its row says now: an attestation states one larger event of an event, which a source's
 *  next row may have changed since. `now` says which event stands for an id, as the rows have it. */
const brought = (
  tx: Transaction,
  what: Kind,
  kept: readonly Kept[],
  links: readonly Link[],
  now: Now,
): readonly Kept[] => {
  if (what === "concern") return kept;
  const changed = new Map<number, string>();
  for (const link of links) {
    const own = kept.filter(({ by, event }) => by === link.by && now(event) === link.event);
    if (!own.some(({ to }) => now(to) === link.to)) for (const { seq } of own) changed.set(seq, link.to);
  }
  return kept.map((one) => {
    const to = changed.get(one.seq);
    return to === undefined ? one : bring(tx, { ...one, to });
  });
};

/** Whose own what an attestation states of an event is: of those joined into it, the one that the attestation was listed
 *  for first, else the event itself. */
const ownerOf = (tx: Transaction, now: Now, event: string, by: string): string =>
  runIn(tx, sql`SELECT event FROM ${PIECE} WHERE what = 'attestation' AND id = ${by} ORDER BY seq`)
    .map((row) => text(row.event))
    .find((one) => now(one) === event) ?? event;

/** The same, asked of one alone. */
export const ownerNow = (state: TimeState, tx: Transaction, event: string, by: string): string =>
  ownerOf(tx, standsFor(state, tx), event, by);

const isOf =
  (link: Link, now: Now) =>
  (one: Kept): boolean =>
    one.by === link.by && now(one.event) === link.event && now(one.to) === link.to;

/** All that is stated of an event, in the order in which it is read: its rows, each with what is kept of it, and in its
 *  place among them whatever has no row, since a joining dropped it or another states the same by the same. */
function inOrder(
  event: string,
  kept: readonly Kept[],
  links: readonly Link[],
  now: Now,
): readonly { readonly link: Link; readonly kept: Kept | null }[] {
  const left = new Set(kept.filter((one) => now(one.event) === event).toSorted((a, b) => a.n - b.n));
  const all = links
    .filter((link) => link.event === event)
    .map((link) => {
      const own = [...left].find(isOf(link, now)) ?? null;
      if (own !== null) left.delete(own);
      return { link, kept: own };
    });
  for (const one of left) {
    const before = all.findLastIndex((other) => other.kept !== null && other.kept.n < one.n);
    all.splice(before + 1, 0, { link: { event, to: now(one.to), by: one.by }, kept: one });
  }
  return all;
}

/** Keeps both ends of everything that one of two events about to be joined concerns or lies within, and of whatever
 *  concerns it or lies within it, but for what is kept already; and its place, what the absorbed one states coming behind.
 *  What was stated of either since an earlier joining, by what one joined then has, is kept as that one's. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function keepLinks(state: TimeState, tx: Transaction, keep: EventId, absorb: EventId): void {
  const now = standsFor(state, tx);
  for (const what of KINDS) {
    const links = linksAt(tx, what, [keep, absorb]);
    const events = [...idsOfEvent(tx, keep), ...idsOfEvent(tx, absorb)];
    const kept = brought(tx, what, keptOf(tx, what, events, links), links, now);
    const [last] = runIn(tx, sql`SELECT coalesce(max(n), 0) AS n FROM ${PIECE} WHERE what = ${what}`);
    let n = Number(last?.n ?? 0);
    const others = links
      .filter((link) => link.event !== keep && link.event !== absorb && !kept.some(isOf(link, now)))
      .map((link) => ({ link, kept: null }));
    for (const one of [...inOrder(keep, kept, links, now), ...inOrder(absorb, kept, links, now), ...others]) {
      n += 1;
      if (one.kept !== null) bring(tx, { ...one.kept, n });
      else
        runIn(
          tx,
          sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) VALUES (${ownerOf(tx, now, one.link.event, one.link.by)}, ${what}, ${one.link.by}, ${one.link.to}, ${n}, 0)`,
        );
    }
  }
}

/** Keeps, as a source's row states the larger event of its own, which two events its rows mean (`by` and `of`, their
 *  attestations), where either was joined into another: so that once those are parted it lies within the one it names,
 *  and not within the one that stood for both. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function keepNamed(
  state: TimeState,
  tx: Transaction,
  { event, by }: { readonly event: EventId; readonly by: string },
  { larger, of }: { readonly larger: EventId; readonly of: string },
): void {
  const now = standsFor(state, tx);
  const [own, to] = [ownerOf(tx, now, event, by), ownerOf(tx, now, larger, of)];
  const [held] = runIn(tx, sql`SELECT seq FROM ${PIECE} WHERE what = 'within' AND id = ${by} AND event = ${own}`);
  if (held !== undefined) runIn(tx, sql`UPDATE ${PIECE} SET other = ${to} WHERE seq = ${Number(held.seq)}`);
  else if (own !== event || to !== larger)
    runIn(
      tx,
      sql`INSERT INTO ${PIECE} (event, what, id, other, n, both) SELECT ${own}, 'within', ${by}, ${to}, coalesce(max(n), 0) + 1, 0 FROM ${PIECE} WHERE what = 'within'`,
    );
}

/** Gives each of two events, parted just now, what it concerned or lay within, and whatever concerned it or lay within
 *  it. What was stated between two that stood for one stands again wherever its ends are two events now. Of what was
 *  stated since they were joined, what rests on an attestation that goes to the parted one (`moved`) goes with it, and so
 *  does what was kept since, at a further joining, by one that the member named (`named`). */
export function partLinks(
  state: TimeState,
  tx: Transaction,
  { stands, parted }: { readonly stands: EventId; readonly parted: EventId },
  moved: ReadonlySet<string>,
  named: ReadonlySet<string>,
): void {
  const now = standsFor(state, tx);
  /** As the rows have it yet, which are of the one that stood for both. */
  const before: Now = (id) => (now(id) === parted ? stands : now(id));
  const isOfTwo = (id: string): boolean => id === stands || id === parted;
  for (const what of KINDS) {
    const links = linksAt(tx, what, [stands]);
    const events = [...idsOfEvent(tx, stands), ...idsOfEvent(tx, parted)];
    const kept = brought(tx, what, keptOf(tx, what, events, links), links, before).map((one) =>
      named.has(one.by) && now(one.event) === stands ? bring(tx, { ...one, event: parted }) : one,
    );
    const endsOf = (one: Kept): Link => ({ event: now(one.event), to: now(one.to), by: one.by });
    const sinceOf = (link: Link): Link => {
      // An event split since states the same of the same one, by the same attestation.
      const like = kept.filter(({ by, to }) => by === link.by && before(to) === stands).map(({ to }) => now(to));
      return {
        event: link.event === stands && moved.has(link.by) ? parted : link.event,
        to: link.to === stands && like.includes(parted) && !like.includes(stands) ? parted : link.to,
        by: link.by,
      };
    };
    const own = inOrder(stands, kept, links, before).map((one) =>
      one.kept === null ? sinceOf(one.link) : endsOf(one.kept),
    );
    const others = [
      ...kept.filter((one) => before(one.event) !== stands).map(endsOf),
      ...links.filter((link) => link.event !== stands && !kept.some(isOf(link, before))).map(sinceOf),
    ].filter(({ to }) => isOfTwo(to));
    const stated = own.filter(({ event, to }) => event !== to);
    if (what === "concern") {
      runIn(tx, sql`DELETE FROM ${CONCERN} WHERE ${stands} IN (event, target)`);
      for (const { event, to, by } of [...stated, ...others])
        runIn(
          tx,
          sql`INSERT INTO ${CONCERN} (event, target, attestation) VALUES (${event}, ${to}, ${by}) ON CONFLICT DO NOTHING`,
        );
      continue;
    }
    for (const { event, to, by } of others)
      runIn(
        tx,
        sql`UPDATE ${WITHIN} SET larger = ${to} WHERE event = ${event} AND larger = ${stands} AND attestation = ${by}`,
      );
    runIn(tx, sql`DELETE FROM ${WITHIN} WHERE event = ${stands}`);
    for (const { event, to, by } of stated)
      runIn(
        tx,
        sql`INSERT INTO ${WITHIN} (event, larger, attestation) VALUES (${event}, ${to}, ${by}) ON CONFLICT DO NOTHING`,
      );
  }
}
