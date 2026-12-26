// What the feeds beneath tell that moved, thing by thing, so that whoever judges a determination learns at once what
// was done since a look, though it was undone since. The consumer and every look keep what they read here by the thing
// it is about (`gather`), and a read adds whatever came after that from the feed itself: so no read waits for the
// consumer, and none goes through a feed from the look on.
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { reevaluationChangedAfter } from "@civicsmith/slice-reevaluation";
import { bindingsChangedAfter } from "@civicsmith/substrate-norm-binding";
import { normsChangedAfter } from "@civicsmith/substrate-norms";
import { keep, runIn, type State } from "./state.ts";
import { MOVED } from "./tables.ts";
import { must } from "./values.ts";

/** One feed, as it bears on a determination:
 *  - `norms`: a fact that bears on when a norm was in force, by each norm it names. That a norm was declared, superseded
 *    or released, that a portion was held, and what force its words have, change by themselves nothing that a
 *    determination would be refused for.
 *  - `bindings`: a fact of whom a norm binds, by each norm it names.
 *  - `dates`: that an event was placed at another date, by the event.
 *  - `questions`: that something under a finding moved, by the question. */
export type Feed = "norms" | "bindings" | "dates" | "questions";
export const FEEDS: readonly Feed[] = Object.freeze(["norms", "bindings", "dates", "questions"]);
/** What one entry of a feed is about, at its position; nothing for one that doesn't bear on a determination. */
type Told = { readonly position: number; readonly things: readonly string[] };
type Page = { readonly told: readonly Told[]; readonly next: number | null };
type Reader = (state: State, after: number | null, limit: number) => Page;

const BEARS: ReadonlySet<string> = new Set(["relation", "override", "known_through"]);
const READERS: Readonly<Record<Feed, Reader>> = Object.freeze({
  norms: (state, after, limit) => {
    const { changes, next } = normsChangedAfter(state.given.norms, after as never, limit);
    const about = (change: (typeof changes)[number]) => ("fact" in change && BEARS.has(change.is) ? change.norms : []);
    return { told: changes.map((change) => ({ position: change.position, things: about(change) })), next };
  },
  bindings: (state, after, limit) => {
    const { changes, next } = bindingsChangedAfter(state.given.bindings, after as never, limit);
    return { told: changes.map(({ position, norms }) => ({ position, things: norms })), next };
  },
  dates: (state, after, limit) => {
    const { record, whole } = state.given;
    const { cascades, next } = must(cascadesSetOff(record, whole(), "meaning", after as never, limit), "the cascades");
    const about = ({ event }: (typeof cascades)[number]) => (event.cause === "date_moved" ? [event.source] : []);
    return { told: cascades.map((one) => ({ position: one.position, things: about(one) })), next };
  },
  questions: (state, after, limit) => {
    const { changes, next } = reevaluationChangedAfter(state.given.reevaluating, after as never, limit);
    const about = (change: (typeof changes)[number]) => (change.did === "finding_moved" ? [change.question] : []);
    return { told: changes.map((change) => ({ position: change.position, things: about(change) })), next };
  },
});
const PAGE = 500;

const keptTo = (feed: Feed): string => `moves:${feed}`;
/** How far a feed is kept here, `null` for not at all. */
const gatheredTo = (state: State, feed: Feed): number | null => {
  const kept = state.kept(keptTo(feed));
  return kept === null ? null : Number(kept);
};

/** Keeps the next entries of a feed, by what each is about, with how far it was read; and answers whether there may be
 *  more. */
export function gather(state: State, tx: Transaction, feed: Feed, limit: number = PAGE): boolean {
  const after = gatheredTo(state, feed);
  const { told, next } = READERS[feed](state, after, Math.min(limit, PAGE));
  for (const { position, things } of told)
    for (const thing of new Set(things))
      runIn(
        tx,
        sql`INSERT INTO ${MOVED} (feed, thing, position) VALUES (${feed}, ${thing}, ${position}) ON CONFLICT DO NOTHING`,
      );
  if (next === null || next === after) return false;
  keep(tx, keptTo(feed), next);
  return true;
}

/** How far the feeds went at a look: `n`, the last entry kept here, everything told by then being kept; and each feed's
 *  own place. The first holds in the copy that made it alone, which `copy` names, since what is kept here leaves with
 *  none; in another the feeds are read on from their places. A place can't be compared with another: only its feed can
 *  read on from it. */
export type Mark = { readonly copy: string; readonly n: number; readonly at: Readonly<Record<Feed, number | null>> };
const copyOf = (state: State): string => state.sealed("moves").slice(0, 12);
/** Marks a look, in the transaction that keeps it. */
export function mark(state: State, tx: Transaction): Mark {
  for (const feed of FEEDS) while (gather(state, tx, feed));
  const last = state.row(sql`SELECT MAX(n) AS n FROM ${MOVED}`);
  const at = Object.fromEntries(FEEDS.map((feed) => [feed, gatheredTo(state, feed)])) as Mark["at"];
  return { copy: copyOf(state), n: Number(last?.n ?? 0), at };
}

/** What a feed told since a mark, read once and then asked of any number of things. */
export type Since = {
  /** The places in the feed at which any of the things moved, each once. */
  readonly of: (things: ReadonlySet<string>) => readonly number[];
  /** Whether anything moved at all. */
  readonly any: boolean;
};
export function since(state: State, feed: Feed, from: Mark): Since {
  const isHere = from.copy === copyOf(state);
  const tail: Told[] = [];
  let end = isHere ? gatheredTo(state, feed) : from.at[feed];
  for (;;) {
    const page = READERS[feed](state, end, PAGE);
    tail.push(...page.told);
    if (page.next === null || page.next === end) break;
    end = page.next;
  }
  const kept = isHere
    ? state.row(sql`SELECT 1 AS one FROM ${MOVED} WHERE feed = ${feed} AND n > ${from.n} LIMIT 1`)
    : null;
  return {
    any: kept !== null || tail.some(({ things }) => things.length > 0),
    of(things) {
      const found = new Set<number>();
      for (const thing of kept === null ? [] : things)
        for (const row of state.rows(
          sql`SELECT position FROM ${MOVED} WHERE feed = ${feed} AND thing = ${thing} AND n > ${from.n}`,
        ))
          found.add(Number(row.position));
      for (const one of tail) if (one.things.some((thing) => things.has(thing))) found.add(one.position);
      return [...found].sort((a, b) => a - b);
    },
  };
}

/** What was kept here after an entry, in the order it was told, for the consumer to look at what rests on it. */
export const keptAfter = (
  state: State,
  after: number,
  limit: number,
): readonly { readonly n: number; readonly feed: Feed; readonly thing: string }[] =>
  state
    .rows(sql`SELECT n, feed, thing FROM ${MOVED} WHERE n > ${after} ORDER BY n LIMIT ${limit}`)
    .map((row) => ({ n: Number(row.n), feed: String(row.feed) as Feed, thing: String(row.thing) }));
