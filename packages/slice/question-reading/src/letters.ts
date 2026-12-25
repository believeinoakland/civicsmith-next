// The letters a search asks for: `question-letters`, which works them out anew after a change, and what is done over them
// once a copy is put back. The table of what moves them is at the head of `state.ts`.
//
// A question whose letters are owed is one row, and each piece of its work is a transaction that is done before the row
// says so: its letters are worked out, and then those that rest on it directly are owed theirs, a page at a time, each
// carrying how much farther up is still to be gone. So the work can be cut off anywhere, and done twice to the same end.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { DEPTH_BOUND, type FrozenStrength } from "@civicsmith/slice-basis";
import { servesNow } from "@civicsmith/slice-inquiry";
import {
  heldChangesAfter,
  heldQuestion,
  legsNaming,
  type QuestionId,
  type QuestionPosition,
  questionsFrom,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { Look } from "./earns.ts";
import { FOR_THE_TEAM } from "./legs.ts";
import { keep, runIn, State } from "./state.ts";
import { KEPT, LETTERS, OWED } from "./tables.ts";
import { accept, must } from "./values.ts";
import { strengthIn, walk } from "./walk.ts";

/** How far the feed of changes was read. */
const FEED = "changes";
/** How many changes, questions and legs one firing goes through at most, of a question's legs. */
const CHANGES = 200;
const QUESTIONS = 10;
const LEGS = 200;
/** How many of the questions waiting are asked what they serve in one firing. */
const RANKED = 500;
/** The work runs as soon as some is owed; what has waited longer than this goes before all else. */
const CADENCE = 15 * 60 * 1000;

const fedTo = (state: State): QuestionPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as QuestionPosition);
};

/** Owes a question its letters, and from there up to so many findings that rest on it. One that waits already keeps
 *  its place, and goes as far up as either asks. */
function owe(tx: Transaction, question: string, since: string, up: number): void {
  const at = instantAt(Date.parse(since), "millisecond");
  runIn(
    tx,
    sql`INSERT INTO ${OWED} (question, since, serves, worked_out, up, place) VALUES (${question}, ${at}, NULL, 0, ${up}, NULL)
      ON CONFLICT (question) DO UPDATE SET since = min(since, excluded.since), worked_out = 0, up = max(up, excluded.up),
        place = CASE WHEN excluded.up > 0 THEN NULL ELSE place END`,
  );
}

/** Reads what changed since, and owes each question that did its letters. A reading goes `DEPTH_BOUND` findings deep, the
 *  one asked for counted, so a change is felt so many above it, less one. */
function takeChanges(state: State): void {
  const { changes } = heldChangesAfter(state.given.held, fedTo(state), CHANGES);
  const last = changes.at(-1);
  if (last === undefined) return;
  state.transact((tx) => {
    for (const { question, at } of changes) owe(tx, question, at, DEPTH_BOUND - 1);
    return accept(keep(tx, FEED, last.position));
  });
}

const SERVES = { objective_gap: 0, aspiration: 1 } as const;
/** Asks of each question waiting what work over it serves, once it waits. */
function rank(state: State): void {
  const waiting = state.rows(sql`SELECT question FROM ${OWED} WHERE serves IS NULL ORDER BY since LIMIT ${RANKED}`);
  if (waiting.length === 0) return;
  const ranks = waiting.map(({ question }) => {
    const serves = servesNow(state.given.inquiries, question as QuestionId);
    return { question: String(question), rank: serves === null ? 2 : SERVES[serves] };
  });
  state.transact((tx) => {
    for (const one of ranks) runIn(tx, sql`UPDATE ${OWED} SET serves = ${one.rank} WHERE question = ${one.question}`);
    return accept(true);
  });
}
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
function next(state: State, began: Instant): readonly Row[] {
  const late = instantAt(Date.parse(began) - CADENCE, "millisecond");
  return state.rows(
    sql`SELECT question, since, worked_out, up, place FROM ${OWED}
      ORDER BY CASE WHEN since < ${late} THEN -1 ELSE coalesce(serves, 2) END, since, question LIMIT ${QUESTIONS}`,
  );
}

const letterOf = (strength: FrozenStrength["capture"]): string =>
  strength.state === "graded" ? strength.letter : strength.state;
/** Works out the letters of one question as its evidence stands now, by the one reading of a strength. */
// canon:xndp3h — Strength is derived, never stated
async function workOut(state: State, question: string): Promise<void> {
  const stood = state.instant();
  const held = heldQuestion(state.given.held, state.whole, question);
  if (!held.ok) return forget(state, question);
  const { live, id } = held.value;
  const asked = { ...FOR_THE_TEAM, question: held.value, version: null, basis: live, stands: new Map() };
  const { capture, connection } = strengthIn(await walk(new Look(state), asked), id);
  // It may have been purged while its legs were read.
  if (!heldQuestion(state.given.held, state.whole, id).ok) return forget(state, id);
  state.transact((tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${LETTERS} (question, capture, connection, stood_at) VALUES (${id}, ${letterOf(capture)}, ${letterOf(connection)}, ${stood})
        ON CONFLICT (question) DO UPDATE SET capture = excluded.capture, connection = excluded.connection, stood_at = excluded.stood_at`,
    );
    runIn(tx, sql`UPDATE ${OWED} SET worked_out = 1 WHERE question = ${id}`);
    runIn(tx, sql`DELETE FROM ${OWED} WHERE question = ${id} AND up = 0`);
    return accept(true);
  });
}
function forget(state: State, question: string): void {
  state.transact((tx) => {
    runIn(tx, sql`DELETE FROM ${LETTERS} WHERE question = ${question}`);
    runIn(tx, sql`DELETE FROM ${OWED} WHERE question = ${question}`);
    return accept(true);
  });
}
/** Owes their letters to the next few questions that rest on this one, by a live leg or one of an accepted account. */
function goUp(state: State, question: string): void {
  const [row] = state.rows(sql`SELECT since, up, place FROM ${OWED} WHERE question = ${question} AND worked_out = 1`);
  if (row === undefined) return;
  const after = row.place === null ? null : Number(row.place);
  const page = legsNaming(state.given.held, question as QuestionId, after, LEGS);
  const above = page.legs.filter((one) => one.live && one.target.kind === "inquiry" && one.target.inquiry === question);
  state.transact((tx) => {
    for (const id of new Set(above.map((one) => one.question))) owe(tx, id, String(row.since), Number(row.up) - 1);
    if (page.next === null) runIn(tx, sql`DELETE FROM ${OWED} WHERE question = ${question}`);
    else runIn(tx, sql`UPDATE ${OWED} SET place = ${page.next} WHERE question = ${question}`);
    return accept(true);
  });
}

const isOwed = (state: State): boolean =>
  state.rows(sql`SELECT question FROM ${OWED} LIMIT 1`).length > 0 ||
  heldChangesAfter(state.given.held, fedTo(state), 1).changes.length > 0;

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const lettersConsumer = (state: State): ConsumerSpec => ({
  name: "question-letters",
  // After the keeper's own consumer, which brings to the questions what happened elsewhere.
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => (isOwed(state) ? now : null),
  due: () => (isOwed(state) ? "every_firing" : null),
  holdsItself: false,
  async run(_ctx, began) {
    takeChanges(state);
    rank(state);
    const batch = next(state, began);
    for (const { question, worked_out } of batch) {
      if (Number(worked_out) === 0) await workOut(state, String(question));
      goUp(state, String(question));
    }
    return { endedRows: batch.length > 0 };
  },
});

// ---- what a search is answered ----

/** The letters of a question as they were last worked out, `null` where they never were. */
export function lettersKept(
  state: State,
  question: QuestionId,
): { readonly capture: string; readonly connection: string; readonly stood: Instant } | null {
  const [row] = state.rows(sql`SELECT capture, connection, stood_at FROM ${LETTERS} WHERE question = ${question}`);
  if (row === undefined) return null;
  return { capture: String(row.capture), connection: String(row.connection), stood: String(row.stood_at) as Instant };
}

// ---- once a copy is put back ----

const [CHANGED, ASKED] = ["changes:", "questions:"];
/** First past the changes that the copy brought, since every question is then owed its letters as it stands; the later
 *  ones the consumer reads. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const questionReadingRebuild: typeof C.questionReadingRebuild = (reading) => {
  const state = State.of(reading);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [OWED.name, KEPT.name],
    rebuild: (after) => {
      if (after === null || after.startsWith(CHANGED)) {
        const from = after === null ? null : (Number(after.slice(CHANGED.length)) as QuestionPosition);
        const last = heldChangesAfter(state.given.held, from, CHANGES).changes.at(-1);
        if (last === undefined) return ASKED;
        state.transact((tx) => accept(keep(tx, FEED, last.position)));
        return `${CHANGED}${last.position}`;
      }
      const from = after === ASKED ? null : Number(after.slice(ASKED.length));
      const any = { states: null, about: null, askedIn: null, norm: null, opened: null, awaitedBy: null };
      const page = questionsFrom(state.given.held, any, from, LEGS);
      const now = state.instant();
      state.transact((tx) => {
        for (const id of page.questions) owe(tx, id, now, 0);
        return accept(true);
      });
      return page.next === null ? null : `${ASKED}${page.next}`;
    },
  };
};
