// The consumer that keeps what pairs are formed from in step with what is held, by the feeds of the packages the sides
// are of. Each piece is done before it is marked done, so that one stopped at any instant does the same again to the
// same end.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type DrawingPosition,
  drawingsMovedAfter,
  type QuestionPosition,
  questionsChangedAfter,
} from "@civicsmith/slice-inquiry";
import { type BasisHeld, basesHeld } from "@civicsmith/slice-question-reading";
import {
  type ResolutionFeedPosition,
  resolutionsChangedAfter,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import { factsListed, type MoneyFact } from "@civicsmith/substrate-money";
import { candidateHeld, standingOf } from "./candidate.ts";
import { forgetOne, goneAfter, goneDue, hearGone } from "./expunge.ts";
import { concernsOf } from "./facts.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, runIn, setReached } from "./state.ts";
import {
  ACT,
  ASKING,
  CANDIDATE,
  EVIDENCE,
  EXPLORED,
  HELD_ABOUT,
  HELD_AMOUNT,
  HELD_CLAIM,
  HELD_CONCERN,
  HELD_CONCLUSION,
  HELD_LEG,
  REACHED,
  REASONS,
  RECOMMENDATION,
  RUN,
  SIDE,
  STANDS_ON,
  TAKEN,
  WORDS,
} from "./tables.ts";
import { settleNaming } from "./unseen.ts";
import { textOrNull, wordsKey } from "./values.ts";
import { removeCandidate, tell } from "./write.ts";

/** After the packages whose records the sides are of. */
const PHASE = must(parsePhase(6), "the phase of contradiction's consumer");
/** The most pieces one run does before it leaves the rest to the next. Few await anything, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 60;
const FEED = { questions: "questions", drawings: "drawings", resolutions: "resolutions" } as const;
/** Where the sweep of amounts stands: the fact it read last, the sweep's number, and when the next begins. */
const SWEEP = { after: "sweep after", number: "sweep number", due: "sweep due" } as const;

// ---- questions ----

/** Every basis a question holds: its live one and every accepted version. */
function basesOf({ state, ctx }: Eyes, question: string): readonly BasisHeld[] {
  const all: BasisHeld[] = [];
  for (let after: string | null = null; ; ) {
    const page = basesHeld(state.given.inquiries, ctx, question as Id<string>, after, 200);
    if (!page.ok) return all;
    all.push(...page.value.items);
    after = page.value.next;
    if (after === null) return all;
  }
}

/** Writes anew what is held of one question: its claims, what it is about, and the passages and norms its legs name. */
// canon:7mtpmt — What is never compared
function takeQuestion(eyes: Eyes, tx: Transaction, question: string): void {
  for (const table of [HELD_CLAIM, HELD_ABOUT, HELD_LEG])
    runIn(tx, sql`DELETE FROM ${table} WHERE question = ${question}`);
  const held = eyes.question(question);
  if (held === null) return;
  for (const one of held.about)
    if ("entity" in one)
      runIn(tx, sql`INSERT OR IGNORE INTO ${HELD_ABOUT} (question, entity) VALUES (${question}, ${one.entity})`);
  const documents = new Set<string>();
  for (const { version, claim, legs } of basesOf(eyes, question)) {
    if (version !== null && claim !== null)
      runIn(
        tx,
        sql`INSERT INTO ${HELD_CLAIM} (question, version, words) VALUES (${question}, ${version}, ${wordsKey(claim)})`,
      );
    for (const { leg, target, role, hunch } of legs) {
      if (hunch || (target.kind !== "content" && target.kind !== "standard")) continue;
      const [on, place] =
        target.kind === "content" ? [target.document, target.address] : [target.norm, target.portion ?? ""];
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${HELD_LEG} (question, version, leg, kind, target, place, role) VALUES (${question}, ${version ?? ""}, ${leg}, ${target.kind}, ${on}, ${place}, ${role})`,
      );
      if (target.kind === "content") documents.add(target.document);
    }
  }
  for (const document of documents) takeDocument(eyes, tx, document);
}
/** Writes anew which entities a cited document concerns. */
function takeDocument(eyes: Eyes, tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${HELD_CONCERN} WHERE document = ${document}`);
  for (const entity of concernsOf(eyes, document))
    runIn(tx, sql`INSERT INTO ${HELD_CONCERN} (document, entity) VALUES (${document}, ${entity})`);
}
/** Writes anew the conclusions projects stand on, of one question. */
function takeConclusions(eyes: Eyes, tx: Transaction, question: string): void {
  runIn(tx, sql`DELETE FROM ${HELD_CONCLUSION} WHERE question = ${question}`);
  for (const { project } of eyes.drawings(question)) {
    const now = eyes.concluded(question, project);
    if (now === null || now.claim === null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${HELD_CONCLUSION} (question, project, version, digest, words) VALUES (${question}, ${project}, ${now.version}, ${now.digest}, ${wordsKey(now.claim)})`,
    );
  }
}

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
      takeQuestion(eyes, tx, question);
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
      takeConclusions(eyes, tx, question);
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

/** The most documents one entity's change is followed to; one past them is looked at when it is next cited. */
const DOCUMENTS_MOST = 1000;
/** Reads on in entities' feed: what each entity named now concerns, of the documents cited. */
function takeResolutions(state: ContradictionState, ctx: CallContext): boolean {
  const { entities } = state.given;
  const reached = state.reached(FEED.resolutions) as ResolutionFeedPosition | null;
  const { entities: changed, next } = resolutionsChangedAfter(entities, reached, 5);
  if (changed.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const documents = new Set<string>();
    for (const entity of changed) {
      for (const row of runIn(tx, sql`SELECT document FROM ${HELD_CONCERN} WHERE entity = ${entity}`))
        documents.add(String(row.document));
      const found = strongestByDocument(entities, ctx, entity, DOCUMENTS_MOST);
      for (const { document } of found.ok ? found.value.documents : []) documents.add(document);
    }
    const cited = runIn(
      tx,
      sql`SELECT DISTINCT target FROM ${HELD_LEG} WHERE kind = 'content' AND target IN (SELECT value FROM json_each(${JSON.stringify([...documents])}))`,
    );
    for (const { target } of cited) takeDocument(eyes, tx, String(target));
    setReached(tx, FEED.resolutions, next);
  });
  return true;
}

// ---- what has no feed ----

/** What two amounts for one payment share, `null` for one that does not name both a payer and a payee. */
// canon:8qveea — Six rules bring two assertions together to be compared
function alikeOf({ payer, payee, kind, phase, stage }: MoneyFact): string | null {
  if (!payer.stated || !payee.stated || payer.entity === null || payee.entity === null) return null;
  return JSON.stringify([payer.entity, payee.entity, kind, phase, stage]);
}
const markOf = (state: ContradictionState, name: string): string | null =>
  textOrNull(state.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value);

/** Sweeps every standing money fact once a day, a batch at a time, since nothing tells of one recorded or withdrawn. */
function sweepAmounts(state: ContradictionState, ctx: CallContext): boolean {
  if (Number(markOf(state, SWEEP.due) ?? 0) > state.now()) return false;
  const number = Number(markOf(state, SWEEP.number) ?? 1);
  const page = factsListed(state.given.money, ctx, markOf(state, SWEEP.after) || null, 500);
  state.write(ctx, (tx) => {
    const { items, next } = page.ok ? page.value : { items: [], next: null };
    for (const fact of items) {
      const alike = alikeOf(fact);
      if (alike !== null)
        runIn(
          tx,
          sql`INSERT INTO ${HELD_AMOUNT} (fact, alike, swept) VALUES (${fact.id}, ${alike}, ${number}) ON CONFLICT (fact) DO UPDATE SET alike = excluded.alike, swept = excluded.swept`,
        );
    }
    setReached(tx, SWEEP.after, next ?? "");
    if (next !== null) return;
    runIn(tx, sql`DELETE FROM ${HELD_AMOUNT} WHERE swept < ${number}`);
    setReached(tx, SWEEP.number, number + 1);
    setReached(tx, SWEEP.due, state.now() + DAY_MS);
  });
  return true;
}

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
  const sides = row === undefined ? Number.POSITIVE_INFINITY : Number(row.looked) + DAY_MS;
  return Math.min(sides, Number(markOf(state, SWEEP.due) ?? 0));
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
/** What stands under a question or an act that is gone: what was explored for the one, and what the other was shown by. */
const loose = (state: ContradictionState): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${EXPLORED} WHERE question NOT IN (SELECT question FROM ${TAKEN}) UNION SELECT 1 FROM ${EVIDENCE} WHERE act NOT IN (SELECT act FROM ${ACT}) LIMIT 1`,
  ) !== null;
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
    runIn(tx, sql`DELETE FROM ${EXPLORED} WHERE question NOT IN (SELECT question FROM ${TAKEN})`);
    runIn(tx, sql`DELETE FROM ${EVIDENCE} WHERE act NOT IN (SELECT act FROM ${ACT})`);
  });
  return true;
}

/** When there is next something to do: at once while a feed has more, or a purge left a rest. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function dueAt(state: ContradictionState): Instant | null {
  const { inquiries, entities } = state.given;
  const reached = (name: string) => state.reached(name) as never;
  const isWaiting =
    questionsChangedAfter(inquiries, reached(FEED.questions), 1).changes.length > 0 ||
    drawingsMovedAfter(inquiries, reached(FEED.drawings), 1).changes.length > 0 ||
    resolutionsChangedAfter(entities, reached(FEED.resolutions), 1).entities.length > 0 ||
    goneAfter(state, 1).gone.length > 0 ||
    isLeft(state);
  const next = Math.min(nextSweep(state), goneDue(state) ?? Number.POSITIVE_INFINITY);
  return isWaiting ? state.instant() : instantAt(Math.max(next, 0), "millisecond");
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
    const work = [hearGone, forgetOne, takeQuestions, takeDrawings, takeResolutions, tidy, sweepSides, sweepAmounts];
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
