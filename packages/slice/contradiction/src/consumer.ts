// The consumer that hears what became of the sides of candidates, by the feeds of the packages the sides are of, and
// removes what an expunging or a purge left. Each piece is done before it is marked done, so that one stopped at any instant does the same again to the
// same end.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type DrawingPosition,
  drawingsMovedAfter,
  type QuestionPosition,
  questionsChangedAfter,
} from "@civicsmith/slice-inquiry";
import { candidateHeld, standingOf } from "./candidate.ts";
import { forgetOne, goneAfter, goneDue, hearGone } from "./expunge.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, runIn, setReached } from "./state.ts";
import {
  ACT,
  ASKING,
  CANDIDATE,
  EVIDENCE,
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
import { removeCandidate, tell } from "./write.ts";

/** After the packages whose records the sides are of. */
const PHASE = must(parsePhase(6), "the phase of contradiction's consumer");
/** The most pieces one run does before it leaves the rest to the next. Few await anything, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 60;
const FEED = { questions: "questions", drawings: "drawings" } as const;

/** Looks again at whether the sides of candidates are held and where each stands, and tells of what is otherwise than
 *  was told last. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:y69pab — A candidate is append-only
function lookAgain(eyes: Eyes, tx: Transaction, candidates: readonly string[]): void {
  const { state } = eyes;
  for (const id of new Set(candidates)) {
    const one = candidateHeld(state, id);
    if (one === null) continue;
    const now = { a: eyes.isHeld(one.a), b: eyes.isHeld(one.b) };
    runIn(
      tx,
      sql`UPDATE ${CANDIDATE} SET held_a = ${now.a ? 1 : 0}, held_b = ${now.b ? 1 : 0}, looked = ${state.now()} WHERE candidate = ${id}`,
    );
    const { told } = one;
    if (now.a !== told.a || now.b !== told.b || standingOf(eyes, one).state !== told.state) tell(state, tx, id);
  }
}
const sidedOn = (state: ContradictionState, question: string): readonly string[] =>
  state
    .rows(sql`SELECT DISTINCT candidate FROM ${SIDE} WHERE question = ${question}`)
    .map((row) => String(row.candidate));

/** The candidates a question may move: those a side of which is of it, one taken up as it, and those a difference of
 *  which it shows. */
const movedBy = (state: ContradictionState, question: string): readonly string[] => [
  ...sidedOn(state, question),
  ...state
    .rows(
      sql`SELECT candidate FROM ${TAKEN} WHERE question = ${question} UNION SELECT candidate FROM ${EVIDENCE} WHERE named = ${question}`,
    )
    .map((row) => String(row.candidate)),
];

/** Reads on in inquiry's feed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function takeQuestions(state: ContradictionState, ctx: CallContext): boolean {
  const { inquiries } = state.given;
  const { changes, next } = questionsChangedAfter(
    inquiries,
    state.reached(FEED.questions) as QuestionPosition | null,
    20,
  );
  if (changes.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    for (const question of new Set(changes.map((one) => one.question))) {
      lookAgain(eyes, tx, movedBy(state, question));
    }
    setReached(tx, FEED.questions, next);
  });
  return true;
}

/** Reads on in the feed of what projects make of questions. Where one stopped drawing, those left may all have asked. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function takeDrawings(state: ContradictionState, ctx: CallContext): boolean {
  const { inquiries } = state.given;
  const { changes, next } = drawingsMovedAfter(inquiries, state.reached(FEED.drawings) as DrawingPosition | null, 20);
  if (changes.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    for (const question of new Set(changes.map((one) => one.question))) {
      lookAgain(eyes, tx, sidedOn(state, question));
    }
    for (const { candidate } of runIn(tx, sql`SELECT DISTINCT candidate FROM ${ASKING}`)) {
      const one = candidateHeld(state, String(candidate));
      if (one !== null) settleNaming(eyes, tx, one);
    }
    setReached(tx, FEED.drawings, next);
  });
  return true;
}

// ---- what has no feed ----

/** The candidates looked at once a day, the longest unlooked at first: those with a passage, a rule or an amount for a
 *  side, whose owners tell of no change; and those that something decides or a question holds, since what shows a
 *  difference may be withdrawn, and either may be purged, with nothing said. */
const lookedDaily = (state: ContradictionState) =>
  state.rows(
    sql`SELECT candidate, looked FROM ${CANDIDATE} WHERE gave_way = 0 AND (told <> 'open' OR candidate IN (SELECT candidate FROM ${SIDE} WHERE kind IN ('passage', 'rule', 'amount'))) ORDER BY looked LIMIT 20`,
  );
function sweepSides(state: ContradictionState, ctx: CallContext): boolean {
  const rows = lookedDaily(state).filter(({ looked }) => Number(looked) <= state.now() - DAY_MS);
  if (rows.length === 0) return false;
  state.write(ctx, (tx) =>
    lookAgain(
      new Eyes(state, ctx),
      tx,
      rows.map((row) => String(row.candidate)),
    ),
  );
  return true;
}
function nextSweep(state: ContradictionState): number {
  const [row] = lookedDaily(state);
  return row === undefined ? Number.POSITIVE_INFINITY : Number(row.looked) + DAY_MS;
}

// ---- what a purge leaves the rest of ----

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
    if (candidate !== null) removeCandidate(tx, candidate);
    if (proposal !== null) {
      for (const table of [REASONS, RECOMMENDATION]) runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${proposal}`);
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
  const { inquiries } = state.given;
  const reached = (name: string) => state.reached(name) as never;
  const isWaiting =
    questionsChangedAfter(inquiries, reached(FEED.questions), 1).changes.length > 0 ||
    drawingsMovedAfter(inquiries, reached(FEED.drawings), 1).changes.length > 0 ||
    goneAfter(state, 1).gone.length > 0 ||
    isLeft(state);
  const next = Math.min(nextSweep(state), goneDue(state) ?? Number.POSITIVE_INFINITY);
  if (isWaiting) return state.instant();
  return Number.isFinite(next) ? instantAt(Math.max(next, 0), "millisecond") : null;
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumerOf = (state: ContradictionState): ConsumerSpec => ({
  name: "contradiction-sides",
  phase: PHASE,
  holdsItself: false,
  wake: () => dueAt(state),
  due: () => dueAt(state),
  run: async (ctx) => {
    let pieces = 0;
    const work = [hearGone, forgetOne, takeQuestions, takeDrawings, tidy, sweepSides];
    for (let isMore = true; isMore && pieces < PIECES; ) {
      isMore = false;
      for (const piece of work) {
        if (!(await piece(state, ctx))) continue;
        isMore = true;
        pieces += 1;
      }
    }
    return { endedRows: pieces > 0 };
  },
});
