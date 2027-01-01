// The consumer that keeps what pairs are formed from in step with what is held, by the feeds of the packages the sides
// are of; and that hands back the questions of candidates nobody is answered again. Each piece is done before it is
// marked done, so that one stopped at any instant does the same again to the same end.
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { armCiting, handBack } from "@civicsmith/slice-citing";
import { contentNamed, type ObservationPosition, observationsChangedAfter } from "@civicsmith/slice-content";
import { noteHandedBack, questionsToHandBack } from "@civicsmith/slice-contradiction";
import {
  type DrawingPosition,
  drawingsMovedAfter,
  projectsDrawing,
  type QuestionPosition,
  questionOf,
  questionsChangedAfter,
} from "@civicsmith/slice-inquiry";
import { type BasisHeld, basesHeld } from "@civicsmith/slice-question-reading";
import {
  type ResolutionFeedPosition,
  resolutionsChangedAfter,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import { type FactPosition, factOf, factsChangedAfter, type MoneyFact } from "@civicsmith/substrate-money";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { concernsOf, readFrom } from "./reads.ts";
import { type ActsState, runIn, setReached } from "./state.ts";
import {
  EXPLORED,
  EXPLORED_BY,
  EXPUNGED,
  HELD_ABOUT,
  HELD_AMOUNT,
  HELD_CLAIM,
  HELD_CONCERN,
  HELD_CONCLUSION,
  HELD_LEG,
} from "./tables.ts";
import { wordsKey } from "./values.ts";

/** After `contradiction-sides`, which lists the questions to be handed back. */
const PHASE = must(parsePhase(7), "the phase of the consumer");
/** The most pieces one run does before it leaves the rest to the next. Few await anything, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 60;

/** One transaction of the consumer's, with the context under which the whole record is read. */
type Turn = { readonly state: ActsState; readonly tx: Transaction; readonly whole: CallContext };

// ---- questions ----

/** Every basis a question holds: its live one and every accepted version. */
function basesOf({ state, whole }: Turn, question: Id<string>): readonly BasisHeld[] {
  const all: BasisHeld[] = [];
  for (let after: string | null = null; ; ) {
    const page = basesHeld(state.given.reading, whole, question, after, 200);
    if (!page.ok) return all;
    all.push(...page.value.items);
    after = page.value.next;
    if (after === null) return all;
  }
}
/** Writes anew what is held of one question: its claims, what it is about, and the passages and norms its legs name,
 *  but for a passage that is held no longer. */
// canon:7mtpmt — What is never compared
function takeQuestion(turn: Turn, question: Id<string>): void {
  const { state, tx, whole } = turn;
  for (const table of [HELD_CLAIM, HELD_ABOUT, HELD_LEG])
    runIn(tx, sql`DELETE FROM ${table} WHERE question = ${question}`);
  const held = questionOf(state.given.inquiries, whole, question);
  if (!held.ok) return;
  for (const one of held.value.about)
    if ("entity" in one)
      runIn(tx, sql`INSERT OR IGNORE INTO ${HELD_ABOUT} (question, entity) VALUES (${question}, ${one.entity})`);
  const documents = new Set<Id<string>>();
  for (const { version, claim, legs } of basesOf(turn, question)) {
    if (version !== null && claim !== null)
      runIn(
        tx,
        sql`INSERT INTO ${HELD_CLAIM} (question, version, words) VALUES (${question}, ${version}, ${wordsKey(claim)})`,
      );
    for (const { leg, target, role, hunch } of legs) {
      if (hunch || (target.kind !== "content" && target.kind !== "standard")) continue;
      if (target.kind === "content") {
        const { document, address } = target;
        if (contentNamed(state.given.contents, whole, [{ document, address }])[0] === null) continue;
        documents.add(document);
      }
      const [on, place] =
        target.kind === "content" ? [target.document, target.address] : [target.norm, target.portion ?? ""];
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${HELD_LEG} (question, version, leg, kind, target, place, role) VALUES (${question}, ${version ?? ""}, ${leg}, ${target.kind}, ${on}, ${place}, ${role})`,
      );
    }
  }
  for (const document of documents) takeDocument(turn, document);
}
/** Writes anew which entities a cited document concerns. */
function takeDocument({ state, tx, whole }: Turn, document: string): void {
  runIn(tx, sql`DELETE FROM ${HELD_CONCERN} WHERE document = ${document}`);
  for (const entity of concernsOf(state, whole, document))
    runIn(tx, sql`INSERT INTO ${HELD_CONCERN} (document, entity) VALUES (${document}, ${entity})`);
}
/** Writes anew the conclusions projects stand on, of one question. */
function takeConclusions({ state, tx }: Turn, question: Id<string>): void {
  runIn(tx, sql`DELETE FROM ${HELD_CONCLUSION} WHERE question = ${question}`);
  for (const { project, drawing } of projectsDrawing(state.given.inquiries, question)) {
    const claim = drawing.stands === null ? null : (drawing.concluded?.claim ?? null);
    if (claim === null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${HELD_CONCLUSION} (question, project, words) VALUES (${question}, ${project}, ${wordsKey(claim)})`,
    );
  }
}

// ---- whom a document concerns, and amounts ----

/** The most documents one entity's change is followed to; one past them is looked at when it is next cited. */
const DOCUMENTS_MOST = 1000;
function takeResolved(turn: Turn, entity: Parameters<typeof strongestByDocument>[2]): void {
  const { state, tx, whole } = turn;
  const documents = new Set(
    runIn(tx, sql`SELECT document FROM ${HELD_CONCERN} WHERE entity = ${entity}`).map((row) => String(row.document)),
  );
  const found = strongestByDocument(state.given.entities, whole, entity, DOCUMENTS_MOST);
  for (const { document } of found.ok ? found.value.documents : []) documents.add(document);
  const cited = runIn(
    tx,
    sql`SELECT DISTINCT target FROM ${HELD_LEG} WHERE kind = 'content' AND target IN (SELECT value FROM json_each(${JSON.stringify([...documents])}))`,
  );
  for (const { target } of cited) takeDocument(turn, String(target));
}

/** What two amounts for one payment share, `null` for one that does not name both a payer and a payee, and for one that
 *  the words cited for it, or for the figure that it was read from, weren't found to have, since by it two sources would
 *  be set against each other. */
// canon:8qveea — Six rules bring two assertions together to be compared
function alikeOf({ payer, payee, kind, phase, stage, inText, beneath }: MoneyFact): string | null {
  if ((inText ?? beneath)?.amount === false) return null;
  if (!payer.stated || !payee.stated || payer.entity === null || payee.entity === null) return null;
  return JSON.stringify([payer.entity, payee.entity, kind, phase, stage]);
}
/** Writes anew what is held of one money fact, nothing of one withdrawn, or gone with what it was read from. */
function takeFact({ state, tx, whole }: Turn, fact: string): void {
  runIn(tx, sql`DELETE FROM ${HELD_AMOUNT} WHERE fact = ${fact}`);
  const read = factOf(state.given.money, whole, fact);
  const alike = read.ok && read.value.withdrawn === null ? alikeOf(read.value) : null;
  if (alike === null) return;
  const document = readFrom(state, whole, fact)?.document ?? null;
  runIn(tx, sql`INSERT INTO ${HELD_AMOUNT} (fact, alike, document) VALUES (${fact}, ${alike}, ${document})`);
}

/** Drops all that was formed of a document or an observation expunged. An amount in a table's row names no document
 *  here, so each of those is read again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function dropGone(turn: Turn, things: readonly string[]): void {
  const { tx } = turn;
  for (const thing of things) {
    runIn(tx, sql`DELETE FROM ${HELD_LEG} WHERE kind = 'content' AND target = ${thing}`);
    for (const table of [HELD_CONCERN, HELD_AMOUNT]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${thing}`);
  }
  if (things.length === 0) return;
  for (const { fact } of runIn(tx, sql`SELECT fact FROM ${HELD_AMOUNT} WHERE document IS NULL`))
    takeFact(turn, String(fact));
}

/** The rows made from what a document said: those of the questions that cite it, whom it concerns, and the amounts read
 *  from it or from a table, which names no document here. */
function madeFrom(rows: (statement: Statement) => readonly Row[], document: string) {
  const questions = rows(
    sql`SELECT DISTINCT question FROM ${HELD_LEG} WHERE kind = 'content' AND target = ${document}`,
  );
  const concerns = rows(sql`SELECT 1 AS held FROM ${HELD_CONCERN} WHERE document = ${document} LIMIT 1`);
  const facts = rows(sql`SELECT fact FROM ${HELD_AMOUNT} WHERE document = ${document} OR document IS NULL`);
  return { questions, concerns, facts };
}
/** The consumer `contradiction-pairs-expunged`: of a letter whose file gave way, every row made from it is made anew as
 *  things stand, so that nothing stays of what was read in the old file. No litigation hold is asked, as for a document
 *  expunged: these are made from what others hold, who ask it. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const filesGone = (state: ActsState): ConsumerSpec =>
  whenExpunged({
    ...{ store: state.given.store, record: state.given.record, clock: state.given.clock },
    ...{ producedBy: PRODUCED_BY, name: "contradiction-pairs-expunged", phase: PHASE, tables: EXPUNGED },
    files: true,
    held: (tx, _ctx, went) =>
      went.filter(
        (one) =>
          one.went === "file" &&
          Object.values(madeFrom((statement) => runIn(tx, statement), one.document)).some((rows) => rows.length > 0),
      ),
    marks: (tx, _ctx, went) => {
      const turn = { state, tx, whole: state.given.whole() };
      for (const { document } of went) {
        const { questions, facts } = madeFrom((statement) => runIn(tx, statement), document);
        runIn(tx, sql`DELETE FROM ${HELD_CONCERN} WHERE document = ${document}`);
        for (const { question } of questions) takeQuestion(turn, String(question) as Id<string>);
        for (const { fact } of facts) takeFact(turn, String(fact));
      }
    },
    remove: () => {},
    under: [],
    stays: () => [],
  });

// ---- the feeds ----

type Piece = {
  readonly isWaiting: (state: ActsState) => boolean;
  readonly take: (state: ActsState, ctx: CallContext) => Promise<boolean>;
};
type Page<P, One> = { readonly changes: readonly One[]; readonly next: P | null };
/** A feed of another package's, read on from where it was read to last, at most `most` changes in one transaction. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function feed<P extends number, One>(
  name: string,
  most: number,
  after: (given: ActsState["given"], from: P | null, limit: number) => Page<P, One>,
  take: (turn: Turn, changes: readonly One[]) => void,
): Piece {
  const pageOf = (state: ActsState, limit: number) => after(state.given, state.reached(name) as P | null, limit);
  return {
    isWaiting: (state) => pageOf(state, 1).changes.length > 0,
    take: async (state, ctx) => {
      const { changes, next } = pageOf(state, most);
      if (changes.length === 0 || next === null) return false;
      state.write(ctx, (tx) => {
        take({ state, tx, whole: state.given.whole() }, changes);
        setReached(tx, name, next);
      });
      return true;
    },
  };
}

/** Each question listed is handed back and noted in one transaction, with what was explored for it. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
const HANDING_BACK: Piece = {
  isWaiting: ({ given }) => questionsToHandBack(given.acting, 1).length > 0,
  take: async (state, ctx) => {
    const { acting, opener, citing } = state.given;
    const listed = questionsToHandBack(acting, 20);
    if (listed.length === 0) return false;
    state.write(ctx, (tx) => {
      for (const question of listed) {
        // One that was purged since is unknown, and noted all the same.
        handBack(opener, tx, ctx, question);
        runIn(tx, sql`DELETE FROM ${EXPLORED_BY} WHERE n IN (SELECT n FROM ${EXPLORED} WHERE question = ${question})`);
        runIn(tx, sql`DELETE FROM ${EXPLORED} WHERE question = ${question}`);
        noteHandedBack(acting, tx, question);
      }
    });
    await armCiting(citing);
    return true;
  },
};

/** What one round of a run does, in order. What is gone comes last, so that nothing read before it leaves a row of it. */
const PIECES_OF_A_ROUND: readonly Piece[] = [
  feed(
    "questions",
    20,
    ({ inquiries }, from: QuestionPosition | null, limit) => questionsChangedAfter(inquiries, from, limit),
    (turn, changes) => {
      for (const question of new Set(changes.map((one) => one.question))) takeQuestion(turn, question);
    },
  ),
  feed(
    "drawings",
    20,
    ({ inquiries }, from: DrawingPosition | null, limit) => drawingsMovedAfter(inquiries, from, limit),
    (turn, changes) => {
      for (const question of new Set(changes.map((one) => one.question))) takeConclusions(turn, question);
    },
  ),
  feed(
    "resolutions",
    5,
    ({ entities }, from: ResolutionFeedPosition | null, limit) => {
      const { entities: changes, next } = resolutionsChangedAfter(entities, from, limit);
      return { changes, next };
    },
    (turn, changes) => {
      for (const entity of changes) takeResolved(turn, entity);
    },
  ),
  feed(
    "facts",
    100,
    ({ money }, from: FactPosition | null, limit) => factsChangedAfter(money, from, limit),
    (turn, changes) => {
      for (const fact of new Set(changes.map((one) => one.fact))) takeFact(turn, fact);
    },
  ),
  feed(
    "observations",
    50,
    ({ contents }, from: ObservationPosition | null, limit) => observationsChangedAfter(contents, from, limit),
    (turn, changes) =>
      dropGone(
        turn,
        changes.flatMap(({ observation, did }) => (did === "expunged" ? [observation] : [])),
      ),
  ),
  feed(
    "gone",
    50,
    ({ withholding }, from: Parameters<typeof documentsGone>[1], limit) => {
      const { gone: changes, next } = documentsGone(withholding, from, limit);
      return { changes, next };
    },
    (turn, changes) =>
      dropGone(
        turn,
        changes.map(({ document }) => document),
      ),
  ),
  HANDING_BACK,
];

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumerOf = (state: ActsState): ConsumerSpec => {
  const due = () => (PIECES_OF_A_ROUND.some(({ isWaiting }) => isWaiting(state)) ? state.instant() : null);
  return {
    name: "contradiction-pairs",
    phase: PHASE,
    holdsItself: false,
    wake: due,
    due,
    run: async (ctx) => {
      let pieces = 0;
      for (let isMore = true; isMore && pieces < PIECES; ) {
        isMore = false;
        for (const { take } of PIECES_OF_A_ROUND) {
          if (!(await take(state, ctx))) continue;
          isMore = true;
          pieces += 1;
        }
      }
      return { endedRows: pieces > 0 };
    },
  };
};
