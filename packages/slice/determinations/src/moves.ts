// What the feeds beneath tell that moved, thing by thing, so that whoever judges a determination learns at once what
// was done since a look, though it was undone since. The consumer and every look keep what they read here by the thing
// it is about (`gather`), and a read adds whatever came after that from the feed itself: so no read waits for the
// consumer, and none goes through a feed from the look on.
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { importChangesAfter } from "@civicsmith/slice-import";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { reevaluationChangedAfter } from "@civicsmith/slice-reevaluation";
import { type BindingChanged, bindingsChangedAfter } from "@civicsmith/substrate-norm-binding";
import { type NormChanged, type NormId, normOf, normsChangedAfter, roleKinds } from "@civicsmith/substrate-norms";
import { normKey } from "./spelling.ts";
import { keep, runIn, type State } from "./state.ts";
import { MOVED } from "./tables.ts";
import { must } from "./values.ts";

/** One feed, as it bears on a determination:
 *  - `norms`: a fact that bears on when a norm was in force, by the norm and the portion it acts on, and by the same of
 *    that norm's instrument (`forceThings`). That a norm was declared, superseded or released, that a portion was held,
 *    what force its words have and what cites it change by themselves nothing that a determination would be refused for.
 *  - `incorporations`: that a norm was incorporated by another, which then binds whom that one does: by the norm, by the
 *    relation, and, of one withdrawn, by `undone` of the norm.
 *  - `bindings`: a fact by which a norm binds a body, by the norm it is of with that body (`bindingThing`).
 *  - `dates`: that an event was placed at another date, by the event.
 *  - `questions`: that something under a finding moved, by the question.
 *  - `benchmarks`: a declaration that a norm is a benchmark for a body, by the same: nothing binds or ceases to by it.
 *  - `unbound`: that a fact of either was withdrawn, by the same: one recorded anew is another fact.
 *  - `words`: that a question was reworded, by the question.
 *  - `work`: that what this team accepted of another's edition, checked or flagged in it changed, by the edition, or by
 *    each finding it concerns (`workThing`); or that its publisher's page says otherwise of itself, its stake or what it
 *    took from the edition. What else the publisher did is told by how the finding stands, or by `workNamed`.
 *
 *  The last four make no determination fall, and tell only that one read otherwise for a while (`markOf`). */
export type Feed =
  "norms" | "incorporations" | "bindings" | "dates" | "questions" | "benchmarks" | "unbound" | "words" | "work";
/** Those for which the consumer wakes. */
export const WAKING: readonly Feed[] = Object.freeze(["norms", "incorporations", "bindings", "dates", "questions"]);
export const FEEDS: readonly Feed[] = Object.freeze([...WAKING, "benchmarks", "unbound", "words", "work"]);
/** One finding of another team's edition, as `work` names it. */
export const workThing = (edition: string, finding: string): string => `${edition} ${finding}`;
/** A norm with a body, as `bindings` and `unbound` name them. */
const bindingThing = (norm: string, body: string): string => `${norm} ${body}`;
/** What one entry of a feed is about, at its position, and when it was; nothing for one that doesn't bear on a
 *  determination. */
type Told = { readonly position: number; readonly at: string; readonly things: readonly string[] };
type Page = { readonly told: readonly Told[]; readonly next: number | null };
type Reader = (state: State, after: number | null, limit: number) => Page;

/** A norm or a portion of it, and then the same of its instrument, whose versions are read together as to which was in
 *  force, as `norms` names them. */
export function forceThings(state: State, norm: NormId, portion: string | null): readonly string[] {
  const held = normOf(state.given.norms, state.given.whole(), norm);
  const key = held.ok && "key" in held.value.instrument ? [normKey(held.value.instrument.key, portion)] : [];
  return [normKey(norm, portion), ...key];
}
/** The withdrawal of what stood of a norm, as `incorporations` names it. */
export const undone = (norm: string): string => `undone ${norm}`;
/** What of a norm a change bears on as to when it was in force, or nothing. */
function forceMoved(state: State, change: NormChanged): readonly string[] {
  if (!("fact" in change)) return [];
  if (change.is === "known_through") return change.norms.flatMap((norm) => forceThings(state, norm, null));
  if (change.is === "override" || (change.is === "relation" && change.set === "temporal"))
    return forceThings(state, change.on.norm, change.on.path);
  return [];
}
/** What an incorporation recorded or withdrawn is about, or nothing for any other change. */
function incorporated(state: State, change: NormChanged): readonly string[] {
  if (!("fact" in change) || change.is !== "relation" || change.kind !== roleKinds(state.given.norms).incorporates)
    return [];
  const { norm } = change.on;
  return [norm, change.fact, ...(change.did === "withdrawn" ? [undone(norm)] : [])];
}
const normsMoved =
  (about: (state: State, change: NormChanged) => readonly string[]): Reader =>
  (state, after, limit) => {
    const { changes, next } = normsChangedAfter(state.given.norms, after as never, limit);
    return { told: changes.map((one) => ({ position: one.position, at: one.at, things: about(state, one) })), next };
  };
const bindingsMoved =
  (isTold: (change: BindingChanged) => boolean): Reader =>
  (state, after, limit) => {
    const { changes, next } = bindingsChangedAfter(state.given.bindings, after as never, limit);
    const about = (change: BindingChanged) =>
      isTold(change) ? change.norms.slice(0, 1).map((norm) => bindingThing(norm, change.body)) : [];
    return { told: changes.map((one) => ({ position: one.position, at: one.at, things: about(one) })), next };
  };
const READERS: Readonly<Record<Feed, Reader>> = Object.freeze({
  norms: normsMoved(forceMoved),
  incorporations: normsMoved(incorporated),
  bindings: bindingsMoved(({ is }) => is !== "benchmark"),
  benchmarks: bindingsMoved(({ is }) => is === "benchmark"),
  unbound: bindingsMoved(({ did }) => did === "withdrawn"),
  dates: (state, after, limit) => {
    const { record, whole } = state.given;
    const { cascades, next } = must(cascadesSetOff(record, whole(), "meaning", after as never, limit), "the cascades");
    const about = ({ event }: (typeof cascades)[number]) => (event.cause === "date_moved" ? [event.source] : []);
    return { told: cascades.map((one) => ({ position: one.position, at: one.at, things: about(one) })), next };
  },
  words: (state, after, limit) => {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after as never, limit);
    const about = ({ what, question }: (typeof changes)[number]) => (what === "words" ? [question] : []);
    return {
      told: changes.map((change) => ({ position: change.position, at: change.at, things: about(change) })),
      next,
    };
  },
  work: (state, after, limit) => {
    const { items, next } = importChangesAfter(state.given.importing, after as never, limit);
    const about = ({ happened, edition, findings }: (typeof items)[number]) => {
      if (happened === "publisher_moved") return [];
      return findings === null ? [edition] : findings.map((finding) => workThing(edition, finding));
    };
    return { told: items.map((one) => ({ position: one.position, at: one.when, things: about(one) })), next };
  },
  questions: (state, after, limit) => {
    const { changes, next } = reevaluationChangedAfter(state.given.reevaluating, after as never, limit);
    const about = (change: (typeof changes)[number]) => (change.did === "finding_moved" ? [change.question] : []);
    return {
      told: changes.map((change) => ({ position: change.position, at: change.at, things: about(change) })),
      next,
    };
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
  for (const { position, at, things } of told)
    for (const thing of new Set(things))
      runIn(
        tx,
        sql`INSERT INTO ${MOVED} (feed, thing, position, at) VALUES (${feed}, ${thing}, ${position}, ${at}) ON CONFLICT DO NOTHING`,
      );
  if (next === null || next === after) return false;
  keep(tx, keptTo(feed), next);
  return true;
}

/** How far the feeds went at a look: `n`, the last entry kept here, everything told by then being kept; and when it was.
 *  The first holds in the copy that made it alone, which `copy` names, since what is kept here leaves with none; in
 *  another only the second does, for a place in the feed of the record's cascades reads there no more. */
export type Mark = { readonly copy: string; readonly n: number; readonly at: string };
const copyOf = (state: State): string => state.sealed("moves").slice(0, 12);
/** The last entry kept here, of the feeds given, or 0. */
export const lastKept = (state: State, feeds: readonly Feed[] = FEEDS): number =>
  Math.max(
    ...feeds.map((feed) => Number(state.row(sql`SELECT MAX(n) AS n FROM ${MOVED} WHERE feed = ${feed}`)?.n ?? 0)),
  );
/** Marks a look, in the transaction that keeps it. */
export function mark(state: State, tx: Transaction): Mark {
  for (const feed of FEEDS) while (gather(state, tx, feed));
  return { copy: copyOf(state), n: lastKept(state), at: state.instant() };
}

/** What a feed told since a mark, read once and then asked of any number of things. */
export type Since = {
  /** The places in the feed at which any of the things moved, each once; or, of those of whom a norm binds, at which
   *  any of the norms did for a body that `isBody` takes. */
  readonly of: (things: ReadonlySet<string>, isBody?: (body: string) => boolean) => readonly number[];
  /** Whether anything moved at all. */
  readonly any: boolean;
};
export function since(state: State, feed: Feed, from: Mark): Since {
  const isHere = from.copy === copyOf(state);
  const isLater = (at: string): boolean => isHere || at > from.at;
  const tail: Told[] = [];
  for (let end = gatheredTo(state, feed); ; ) {
    const page = READERS[feed](state, end, PAGE);
    tail.push(...page.told.filter(({ at }) => isLater(at)));
    if (page.next === null || page.next === end) break;
    end = page.next;
  }
  const [n, at] = isHere ? [from.n, ""] : [0, from.at];
  const kept = state.row(sql`SELECT 1 AS one FROM ${MOVED} WHERE feed = ${feed} AND n > ${n} AND at > ${at} LIMIT 1`);
  return {
    any: kept !== null || tail.some(({ things }) => things.length > 0),
    of(things, isBody) {
      const isAsked = (told: string): boolean => {
        if (isBody === undefined) return things.has(told);
        const [norm = "", body = ""] = told.split(" ");
        return things.has(norm) && isBody(body);
      };
      const found = new Set<number>();
      for (const thing of kept === null ? [] : things) {
        const [first, last] =
          isBody === undefined ? [thing, thing] : [bindingThing(thing, ""), bindingThing(thing, "~")];
        for (const row of state.rows(
          sql`SELECT thing, position FROM ${MOVED} WHERE feed = ${feed} AND thing BETWEEN ${first} AND ${last} AND n > ${n} AND at > ${at}`,
        ))
          if (isAsked(String(row.thing))) found.add(Number(row.position));
      }
      for (const one of tail) if (one.things.some(isAsked)) found.add(one.position);
      return [...found].sort((a, b) => a - b);
    },
  };
}
/** Whether a feed holds more than is kept here. */
export const hasMore = (state: State, feed: Feed): boolean => {
  const after = gatheredTo(state, feed);
  const { next } = READERS[feed](state, after, 1);
  return next !== null && next !== after;
};
