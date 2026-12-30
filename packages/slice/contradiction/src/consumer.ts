// The consumer that hears what became of the sides of candidates, by the feeds of the packages the sides are of, and
// removes what an expunging or a purge left. Each piece is done before it is marked done, so that one stopped at any
// instant does the same again to the same end.
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type ObservationPosition, observationsChangedAfter } from "@civicsmith/slice-content";
import {
  type DrawingPosition,
  drawingsMovedAfter,
  type QuestionPosition,
  questionsChangedAfter,
} from "@civicsmith/slice-inquiry";
import { type FactPosition, factsChangedAfter } from "@civicsmith/substrate-money";
import { type NormsPosition, normsChangedAfter } from "@civicsmith/substrate-norms";
import { listToHandBack } from "./acting.ts";
import { candidateHeld, candidatesIn, purgedFrom } from "./candidate.ts";
import { forgetOne, goneDue, noteGone } from "./expunge.ts";
import { shownByAny } from "./given-way.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, runIn, setReached } from "./state.ts";
import {
  ACT,
  ASKING,
  CANDIDATE,
  EVIDENCE,
  READ_BESIDE,
  REASONS,
  RECOMMENDATION,
  RUN,
  SIDE,
  STANDS_ON,
  TAKEN,
  WORDS,
} from "./tables.ts";
import { settleNaming } from "./unseen.ts";
import { textOrNull } from "./values.ts";
import { lookAgain, removeCandidate } from "./write.ts";

/** After the packages whose records the sides are of. */
const PHASE = must(parsePhase(6), "the phase of contradiction's consumer");
/** The most pieces one run does before it leaves the rest to the next. Few await anything, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 60;

/** Looks again at every candidate that something may move: one a side of which is of it, one taken up as it, and one a
 *  difference of which it shows. */
function moved(eyes: Eyes, tx: Transaction, things: readonly Id<string>[]): void {
  const rows = eyes.state.rows(
    sql`WITH moved (id) AS (SELECT value FROM json_each(${JSON.stringify(things)})) SELECT candidate FROM ${SIDE} WHERE question IN (SELECT id FROM moved) OR norm IN (SELECT id FROM moved) OR fact IN (SELECT id FROM moved) UNION SELECT candidate FROM ${TAKEN} WHERE question IN (SELECT id FROM moved)`,
  );
  lookAgain(eyes, tx, [
    ...rows.map((row) => String(row.candidate)),
    ...shownByAny(eyes.state, things),
    ...candidatesIn(eyes.state, things),
  ]);
}
/** Names those left to each other on every conflict they asked about, where whoever was waited for holds a side no
 *  more. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function settleAll(eyes: Eyes, tx: Transaction): void {
  for (const { candidate } of runIn(tx, sql`SELECT DISTINCT candidate FROM ${ASKING}`)) {
    const one = candidateHeld(eyes.state, String(candidate));
    if (one !== null) settleNaming(eyes, tx, one);
  }
}

// ---- the feeds ----

type Feed = {
  readonly isWaiting: (state: ContradictionState) => boolean;
  readonly read: (state: ContradictionState, ctx: CallContext) => boolean;
};
type Page<P, One> = { readonly changes: readonly One[]; readonly next: P | null };
/** A feed of another package's, read on from where it was read to last, at most `most` changes in one transaction; `take`
 *  does what a change asks beside looking again, and answers the things that changed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function feed<P extends number, One>(
  name: string,
  most: number,
  after: (given: ContradictionState["given"], from: P | null, limit: number) => Page<P, One>,
  take: (changes: readonly One[], eyes: Eyes, tx: Transaction) => readonly Id<string>[],
): Feed {
  const pageOf = (state: ContradictionState, limit: number) =>
    after(state.given, state.reached(name) as P | null, limit);
  return {
    isWaiting: (state) => pageOf(state, 1).changes.length > 0,
    read: (state, ctx) => {
      const { changes, next } = pageOf(state, most);
      if (changes.length === 0 || next === null) return false;
      state.write(ctx, (tx) => {
        const eyes = new Eyes(state, ctx);
        moved(eyes, tx, take(changes, eyes, tx));
        setReached(tx, name, next);
      });
      return true;
    },
  };
}

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const FEEDS: readonly Feed[] = [
  feed(
    "gone",
    50,
    ({ withholding }, from: Parameters<typeof documentsGone>[1], limit) => {
      const { gone: changes, next } = documentsGone(withholding, from, limit);
      return { changes, next };
    },
    (gone, eyes, tx) =>
      gone.map(({ document, ground, by }) => {
        noteGone(eyes.state, tx, { thing: document, ground, by });
        return document;
      }),
  ),
  feed(
    "observations",
    50,
    ({ contents }, from: ObservationPosition | null, limit) => observationsChangedAfter(contents, from, limit),
    (changes, eyes, tx) =>
      changes.map((one) => {
        const { observation: thing } = one;
        if (one.did === "expunged") noteGone(eyes.state, tx, { thing, ground: one.ground, by: one.by });
        return thing;
      }),
  ),
  feed(
    "questions",
    20,
    ({ inquiries }, from: QuestionPosition | null, limit) => questionsChangedAfter(inquiries, from, limit),
    (changes) => changes.map(({ question }) => question),
  ),
  feed(
    "drawings",
    20,
    ({ inquiries }, from: DrawingPosition | null, limit) => drawingsMovedAfter(inquiries, from, limit),
    (changes, eyes, tx) => {
      // Where a project stopped drawing on a question, those left may all have asked.
      settleAll(eyes, tx);
      return changes.map(({ question }) => question);
    },
  ),
  feed(
    "facts",
    100,
    ({ money }, from: FactPosition | null, limit) => factsChangedAfter(money, from, limit),
    // A fact just recorded is no side yet.
    (changes) => changes.flatMap(({ fact, did }) => (did === "withdrawn" ? [fact] : [])),
  ),
  feed(
    "norms",
    100,
    ({ norms }, from: NormsPosition | null, limit) => normsChangedAfter(norms, from, limit),
    (changes) => changes.flatMap((one) => ("norm" in one ? [one.norm] : one.norms)),
  ),
  feed(
    "use",
    100,
    ({ safety }, from: SafetyFeedPosition | null, limit) => useChangesAfter(safety, from, limit),
    (changes) => changes.map(({ document }) => document),
  ),
];

// ---- what a purge cleared, of which nobody tells ----

/** The mark of when the last daily look ended, and the most candidates one piece of it looks at. */
const LOOKED = "looked daily";
const LOOKED_AT_ONCE = 20;
/** When the daily look is next due, in milliseconds since the epoch: a day after the last ended, or, where none has,
 *  after the first candidate was raised; never while no candidate is held. */
function lookDue(state: ContradictionState): number {
  const first = state.row(sql`SELECT min(looked) AS at FROM ${CANDIDATE}`)?.at;
  return first == null ? Number.POSITIVE_INFINITY : (state.reached(LOOKED) ?? Number(first)) + DAY_MS;
}
/** Looks again, a batch at a time, at every candidate that a purge may have moved: one that a question decides, or a
 *  difference that something shows; and removes one over a table that a purge took a document from. Any other whose own
 *  side went with a purge is found by what it stood on. */
function lookDaily(state: ContradictionState, ctx: CallContext): boolean {
  const due = lookDue(state);
  // What was expunged is heard of first, so that nothing here takes it for purged.
  if (due > state.now() || FEEDS.some(({ isWaiting }) => isWaiting(state))) return false;
  const rows = state.rows(
    sql`SELECT candidate FROM ${CANDIDATE} WHERE gave_way = 0 AND told IN ('explained', 'taken_up', 'resolved') AND looked < ${due} ORDER BY looked LIMIT ${LOOKED_AT_ONCE}`,
  );
  state.write(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    lookAgain(
      eyes,
      tx,
      rows.map((row) => String(row.candidate)),
    );
    if (rows.length === LOOKED_AT_ONCE) return;
    for (const candidate of purgedFrom(eyes)) {
      listToHandBack(tx, candidate, state.instant());
      removeCandidate(state, tx, candidate);
    }
    settleAll(eyes, tx);
    setReached(tx, LOOKED, state.now());
  });
  return true;
}

/** The first candidate that something it stood on is gone from, or that only a hidden project saw which is gone. */
const orphan = (state: ContradictionState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT c.candidate FROM ${CANDIDATE} c WHERE c.stands_on > (SELECT count(*) FROM ${STANDS_ON} s WHERE s.candidate = c.candidate) OR (c.hides = 1 AND NOT EXISTS (SELECT 1 FROM ${RUN} r WHERE r.thing = c.candidate)) ORDER BY c.n LIMIT 1`,
    )?.candidate,
  );
/** The first recommendation that only a hidden project saw which is gone. */
const adrift = (state: ContradictionState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT m.proposal FROM ${RECOMMENDATION} m WHERE m.hides = 1 AND NOT EXISTS (SELECT 1 FROM ${ACT} a, json_each(a.said, '$.respects') s WHERE a.candidate = m.candidate AND json_extract(s.value, '$.accepted') = m.proposal) AND NOT EXISTS (SELECT 1 FROM ${RUN} r WHERE r.thing = m.proposal) ORDER BY m.n LIMIT 1`,
    )?.proposal,
  );
/** What showed a difference whose act is gone. */
const loose = (state: ContradictionState): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${EVIDENCE} WHERE act NOT IN (SELECT act FROM ${ACT}) LIMIT 1`) !== null;
const isLeft = (state: ContradictionState): boolean => orphan(state) !== null || adrift(state) !== null || loose(state);
// canon:a19qth — Purge clears declared tables only, and names the store it clears
function tidy(state: ContradictionState, ctx: CallContext): boolean {
  if (!isLeft(state)) return false;
  const [candidate, proposal] = [orphan(state), adrift(state)];
  state.write(ctx, (tx) => {
    if (candidate !== null) {
      listToHandBack(tx, candidate, state.instant());
      removeCandidate(state, tx, candidate);
    }
    if (proposal !== null) {
      for (const table of [REASONS, RECOMMENDATION]) runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${proposal}`);
      runIn(tx, sql`DELETE FROM ${READ_BESIDE} WHERE thing = ${proposal}`);
      // What was done on it was that project's to know of too.
      runIn(tx, sql`DELETE FROM ${WORDS} WHERE act IN (SELECT act FROM ${ACT} WHERE recommendation = ${proposal})`);
      runIn(tx, sql`DELETE FROM ${ACT} WHERE recommendation = ${proposal}`);
    }
    runIn(tx, sql`DELETE FROM ${EVIDENCE} WHERE act NOT IN (SELECT act FROM ${ACT})`);
  });
  return true;
}

/** When there is next something to do: at once while a feed has more, or a purge left a rest. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function dueAt(state: ContradictionState): Instant | null {
  if (FEEDS.some(({ isWaiting }) => isWaiting(state)) || isLeft(state)) return state.instant();
  const next = Math.min(lookDue(state), goneDue(state) ?? Number.POSITIVE_INFINITY);
  return Number.isFinite(next) ? instantAt(Math.max(next, 0), "millisecond") : null;
}

/** What one round of a run does, in order. What is gone comes first, so that nothing is told of it after. */
const PIECES_OF_A_ROUND: readonly ((state: ContradictionState, ctx: CallContext) => boolean | Promise<boolean>)[] = [
  ...FEEDS.map(({ read }) => read),
  forgetOne,
  tidy,
  lookDaily,
];

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumerOf = (state: ContradictionState): ConsumerSpec => ({
  name: "contradiction-sides",
  phase: PHASE,
  holdsItself: false,
  wake: () => dueAt(state),
  due: () => dueAt(state),
  run: async (ctx) => {
    let pieces = 0;
    for (let isMore = true; isMore && pieces < PIECES; ) {
      isMore = false;
      for (const piece of PIECES_OF_A_ROUND) {
        if (!(await piece(state, ctx))) continue;
        isMore = true;
        pieces += 1;
      }
    }
    return { endedRows: pieces > 0 };
  },
});
