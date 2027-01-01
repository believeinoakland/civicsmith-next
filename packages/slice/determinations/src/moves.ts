// What the feeds beneath tell that moved, thing by thing, so that whoever judges a determination learns at once what
// was done since a look, though it was undone since. The consumer and every look keep what they read here by the thing
// it is about (`gather`), and a read adds whatever came after that from the feed itself: so no read waits for the
// consumer, and none goes through a feed from the look on.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { importChangesAfter } from "@civicsmith/slice-import";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { reevaluationChangedAfter } from "@civicsmith/slice-reevaluation";
import { type BindingChanged, bindingsChangedAfter } from "@civicsmith/substrate-norm-binding";
import { type NormChanged, type NormId, normOf, normsChangedAfter, roleKinds } from "@civicsmith/substrate-norms";
import { eventRelationsChangedAfter } from "@civicsmith/substrate-time";
import { normKey } from "./spelling.ts";
import { keep, runIn, type State } from "./state.ts";
import { MOVED } from "./tables.ts";
import { must } from "./values.ts";

/** One feed, as it bears on a determination:
 *  - `norms`: what bears on when a norm was in force. That what bounds it went with a document, by the norm. A temporal
 *    relation or an override, by its id, by the norm and the portion it acts on, and, of one withdrawn, by `undone` of the
 *    same; that a version was known to be in force, by the record and by `known` of the norm; and a declaration, by
 *    `declared` of the norm and by the instrument it is a version of (`versionOf`). What went with a document, by that
 *    too (`REMOVED`). What each comes to is `forces.ts`'. That a norm was superseded or released, that a portion was
 *    held, what force its words have and what cites it change by themselves nothing that a determination would be refused
 *    for.
 *  - `incorporations`: that a norm was incorporated by another, which then binds whom that one does: by the norm, by the
 *    relation, and, of one withdrawn, by `undone` of the norm.
 *  - `bindings`: a fact by which a norm binds a body, by its id, by the norm it is of with that body (`bindingThing`), and,
 *    of an imposition, by the law it is by (`imposing`). An adoption, and that an office is outside a norm, bear on what is
 *    part of that body too, and are told by `carried` of the same; an adoption bears on each other edition that the body
 *    adopted too, and is told by `editionOf` of that one with the body; that one is outside all of a body names no norm, and is
 *    told by `OUTSIDE_ALL` with the office.
 *  - `dates`: that an event was placed at another date, by the event; and that something of it, or of one linked to it, was
 *    withdrawn as recorded by mistake, or brought back, by `withdrawnOf` the event.
 *  - `questions`: that something under a finding moved, by the question.
 *  - `benchmarks`: a declaration that a norm is a benchmark for a body, by the same: nothing binds or ceases to by it.
 *  - `reversals`: that a relation by which an event reversed or amended another was recorded or withdrawn, by the one
 *    that it was done to, under every id which that answers to.
 *  - `unbound`: that a fact of either was withdrawn, by the same: one recorded anew is another fact.
 *  - `words`: that a question was reworded, by the question.
 *  - `work`: that what this team accepted of another's edition, checked or flagged in it changed, by the edition, or by
 *    each finding it concerns (`workThing`); or that its publisher's page says otherwise of itself, its stake or what it
 *    took from the edition. What else the publisher did is told by how the finding stands, or by `workNamed`.
 *
 *  The last five make no determination fall, and tell only that one read otherwise for a while (`markOf`). */
export type Feed =
  | "norms"
  | "incorporations"
  | "bindings"
  | "dates"
  | "questions"
  | "benchmarks"
  | "reversals"
  | "unbound"
  | "words"
  | "work";
/** Those for which the consumer wakes. */
export const WAKING: readonly Feed[] = Object.freeze(["norms", "incorporations", "bindings", "dates", "questions"]);
export const FEEDS: readonly Feed[] = Object.freeze([...WAKING, "benchmarks", "reversals", "unbound", "words", "work"]);
/** One finding of another team's edition, as `work` names it. */
export const workThing = (edition: string, finding: string): string => `${edition} ${finding}`;
/** A norm with a body, as `bindings` and `unbound` name them. */
const bindingThing = (norm: string, body: string): string => `${norm} ${body}`;
/** A norm of which a fact bears on the parts of the body it is of, as `bindings` and `unbound` name it before the body. */
export const carried = (norm: string): string => `carried ${norm}`;
/** A norm of which an adoption of another edition by the body bears, since it may have ended by that one, as they name it
 *  before the body. */
export const editionOf = (norm: string): string => `edition ${norm}`;
/** That an office is outside all of a body, as they name it before the office. */
export const OUTSIDE_ALL = "outside all";
/** What one entry of a feed is about, at its position, and when it was; nothing for one that doesn't bear on a
 *  determination. */
type Told = { readonly position: number; readonly at: string; readonly things: readonly string[] };
type Page = { readonly told: readonly Told[]; readonly next: number | null };
type Reader = (state: State, after: number | null, limit: number) => Page;

/** The withdrawal of what stood of a norm, as `incorporations` names it, or of what acted on a norm or a portion, as
 *  `norms` does. */
export const undone = (norm: string): string => `undone ${norm}`;
/** That a norm was declared, as `norms` names it. */
export const declared = (norm: string): string => `declared ${norm}`;
/** Any record that a norm was known in force, as `norms` names it before the record's own id: one whose document is gone
 *  is found by the norm alone. */
export const known = (norm: string): string => `known ${norm}`;
/** A version of an instrument, by its key, as `norms` names it before the version's id. */
export const versionOf = (key: string): string => `version ${key}`;
/** Any portion of a norm, as a determination names it where what is done to one bears on the whole. No feed tells of it. */
export const partsOf = (norm: string): string => `parts ${norm}`;
/** An event of which something was withdrawn or brought back, as `dates` names it. */
export const WITHDRAWN = "withdrawn";
const withdrawnOf = (event: string): string => `${WITHDRAWN} ${event}`;
/** Events by every name that `dates` has for them. */
export const datesOfEvents = (events: readonly string[]): ReadonlySet<string> =>
  new Set(events.flatMap((one) => [one, withdrawnOf(one)]));
/** A document that a change went with, as `norms` names it before the document's id. */
export const REMOVED = "removed";
/** An imposition, as `bindings` names it before the id of the law it is by. */
export const imposing = (fact: string): string => `imposing ${fact}`;
/** What a thing so named ends with. */
export const lastOf = (thing: string): string => thing.slice(thing.lastIndexOf(" ") + 1);
/** What a change bears on as to when a norm was in force, or nothing. */
function forceMoved(state: State, change: NormChanged): readonly string[] {
  const by = change.expunged.map((document) => `${REMOVED} ${document}`);
  if (!("fact" in change)) {
    if (change.did === "declared") return [declared(change.norm), ...instrumentOf(state, change.norm)];
    return change.did === "expunged" ? [normKey(change.norm, null), ...by] : [];
  }
  const { fact } = change;
  if (change.is === "known_through")
    return [fact, ...change.norms.slice(0, 1).map((norm) => `${known(norm)} ${fact}`), ...by];
  if (change.is !== "override" && (change.is !== "relation" || change.set !== "temporal")) return [];
  const key = normKey(change.on.norm, change.on.path);
  return change.did === "withdrawn" ? [fact, key, undone(key), ...by] : [fact, key];
}
function instrumentOf({ given: { norms, whole } }: State, norm: NormId): readonly string[] {
  const read = normOf(norms, whole(), norm);
  return read.ok && "key" in read.value.instrument
    ? [`${versionOf(canonicalJson(read.value.instrument.key))} ${norm}`]
    : [];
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
/** Of the norms that an adoption's entry names, those that may be other editions of the one adopted: of its kind, as the act
 *  by which it was adopted seldom is. */
function editionsIn({ given: { norms, whole } }: State, [norm, ...others]: readonly NormId[]): readonly NormId[] {
  const kindOf = (one: NormId) => {
    const read = normOf(norms, whole(), one);
    return read.ok ? read.value.kind : null;
  };
  return norm === undefined ? [] : others.filter((one) => kindOf(one) === kindOf(norm));
}
const bindingsMoved =
  (isTold: (change: BindingChanged) => boolean): Reader =>
  (state, after, limit) => {
    const { changes, next } = bindingsChangedAfter(state.given.bindings, after as never, limit);
    const about = (change: BindingChanged) => {
      if (!isTold(change)) return [];
      const [norm, by] = change.norms;
      const law = change.is === "imposition" && by !== undefined ? [`${imposing(change.fact)} ${by}`] : [];
      const isCarried = change.is === "adoption" || change.is === "outside";
      if (norm === undefined) return [change.fact, `${OUTSIDE_ALL} ${change.body}`];
      const further = [
        ...(isCarried ? [bindingThing(carried(norm), change.body)] : []),
        ...(change.is === "adoption" ? editionsIn(state, change.norms) : []).map((one) =>
          bindingThing(editionOf(one), change.body),
        ),
      ];
      return [change.fact, bindingThing(norm, change.body), ...further, ...law];
    };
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
    const about = ({ event: { cause, source } }: (typeof cascades)[number]) =>
      cause === "date_moved" ? [source] : cause === "event_withdrawn" ? [withdrawnOf(source)] : [];
    return { told: cascades.map((one) => ({ position: one.position, at: one.at, things: about(one) })), next };
  },
  reversals: (state, after, limit) => {
    const { changes, next } = eventRelationsChangedAfter(state.given.time, after as never, limit);
    const about = ({ kind, to }: (typeof changes)[number]) => (kind === "reverses" || kind === "amends" ? to : []);
    return { told: changes.map((one) => ({ position: one.position, at: one.at, things: about(one) })), next };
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
/** The beginning, from which everything that a feed told is told anew. */
export const EVER = "ever";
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

/** One thing that a feed told of, at its place, and when. */
export type Entry = { readonly thing: string; readonly position: number; readonly at: string };
const entryIn = (row: Row): Entry => ({
  thing: String(row.thing),
  position: Number(row.position),
  at: String(row.at),
});
/** What a feed told since a mark, read once and then asked of any number of things. */
export type Since = {
  /** What it told of any of the things, asked as `of` is, of each thing in the order told. */
  readonly entries: (things: ReadonlySet<string>, isBody?: (body: string) => boolean) => readonly Entry[];
  /** What it told of whatever is named by these words and a last one. */
  readonly within: (words: string) => readonly Entry[];
  /** What it told of whatever acts on a portion of a norm, by `normKey` of the two. */
  readonly ofPortions: (norm: string) => readonly Entry[];
  /** What it told of at a place. */
  readonly at: (position: number) => readonly Entry[];
  /** The places in the feed at which any of the things moved, each once; or, of those of whom a norm binds, at which
   *  any of the norms did for a body that `isBody` takes. */
  readonly of: (things: ReadonlySet<string>, isBody?: (body: string) => boolean) => readonly number[];
  /** Whether anything moved at all. */
  readonly any: boolean;
};
export function since(state: State, feed: Feed, mark: Mark | typeof EVER): Since {
  const from = mark === EVER ? { copy: copyOf(state), n: 0, at: "" } : mark;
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
  /** What is told of whatever lies between two names, as they are kept, and is asked for. */
  const between = (first: string, last: string, isAsked: (told: string) => boolean): readonly Entry[] => {
    const rows =
      kept === null
        ? []
        : state.rows(
            sql`SELECT thing, position, at FROM ${MOVED} WHERE feed = ${feed} AND thing BETWEEN ${first} AND ${last} AND n > ${n} AND at > ${at} ORDER BY n`,
          );
    return [
      ...rows.map(entryIn),
      ...tail.flatMap((one) => one.things.map((thing) => ({ thing, position: one.position, at: one.at }))),
    ].filter(({ thing }) => thing >= first && thing <= last && isAsked(thing));
  };
  const entries: Since["entries"] = (things, isBody) =>
    [...things].flatMap((thing) =>
      isBody === undefined
        ? between(thing, thing, () => true)
        : between(bindingThing(thing, ""), bindingThing(thing, "~"), (told) => isBody(lastOf(told))),
    );
  return {
    any: kept !== null || tail.some(({ things }) => things.length > 0),
    entries,
    within: (words) => between(`${words} `, `${words} ~`, () => true),
    ofPortions: (norm) => {
      // `["<norm>","<path>"]`, and never that of the whole, `["<norm>",null]`: "#" comes next after the quotation mark.
      const key = `${canonicalJson([norm]).slice(0, -1)},`;
      return between(`${key}"`, `${key}#`, () => true);
    },
    at: (position) => [
      ...state
        .rows(sql`SELECT thing, position, at FROM ${MOVED} WHERE feed = ${feed} AND position = ${position}`)
        .map(entryIn),
      ...tail
        .filter((one) => one.position === position)
        .flatMap(({ things, at: when }) => things.map((thing) => ({ thing, position, at: when }))),
    ],
    of: (things, isBody) =>
      [...new Set(entries(things, isBody).map(({ position }) => position))].sort((one, other) => one - other),
  };
}
/** Whether a feed holds more than is kept here. */
export const hasMore = (state: State, feed: Feed): boolean => {
  const after = gatheredTo(state, feed);
  const { next } = READERS[feed](state, after, 1);
  return next !== null && next !== after;
};
