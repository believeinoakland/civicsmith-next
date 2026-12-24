// The findings of the record, and which of them something moved under.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Question, type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { closedOn, editionsStanding, isClosed, type Looked, lookAt } from "./causes.ts";
import type { Eyes } from "./sight.ts";
import { runIn, type UnderstandingState } from "./state.ts";
import { CONCERNS, LOOKED, RESTS } from "./tables.ts";

export const QUESTIONS_FEED = "questions";
export const questionsAfter = (state: UnderstandingState, limit: number) =>
  questionsChangedAfter(state.given.inquiries, state.reached(QUESTIONS_FEED) as QuestionPosition | null, limit);

/** The questions something changed on that the consumer has not heard of yet. */
function unheard(state: UnderstandingState): readonly string[] {
  const all = new Set<string>();
  for (let after = state.reached(QUESTIONS_FEED) as QuestionPosition | null; ; ) {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after, 500);
    for (const { question } of changes) all.add(question);
    if (changes.length === 0 || next === null) return [...all];
    after = next;
  }
}
/** Every question held, those not heard of yet among them. */
export const everyQuestion = (state: UnderstandingState): readonly string[] => {
  const held = state.rows(sql`SELECT question FROM ${LOOKED}`).map((row) => String(row.question));
  return [...new Set([...held, ...unheard(state)])].sort();
};

/** Has questions looked at, each since the first move that asks it. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function wait(state: UnderstandingState, tx: Transaction, questions: Iterable<string>): void {
  for (const question of new Set(questions))
    runIn(
      tx,
      sql`INSERT INTO ${LOOKED} (question, looked, waits) VALUES (${question}, 0, ${state.now()}) ON CONFLICT (question) DO UPDATE SET waits = coalesce(waits, excluded.waits)`,
    );
}
/** The questions a leg of which names a thing. */
export const resting = (tx: Transaction, named: string): readonly string[] =>
  runIn(tx, sql`SELECT question FROM ${RESTS} WHERE named = ${named}`).map((row) => String(row.question));

/** Whether a question is a finding as far as the call may learn: concluded on its own, published, or concluded on by a
 *  project the call may learn of. */
export const isFinding = (eyes: Eyes, question: Question): boolean =>
  question.conclusion !== null ||
  editionsStanding(eyes, question.id).length > 0 ||
  eyes.drawings(question.id).some(({ project, drawing }) => drawing.concluded !== null && eyes.learnsOf(project));

export type Standing = { readonly shown: C.Reevaluation; readonly looked: Looked };
/** What of a question stands to be looked at again: its causes less those members closed. */
export async function standingOn(
  eyes: Eyes,
  question: Id<"INQ">,
  only: { readonly version: string | null } | null = null,
): Promise<Standing | null> {
  const looked = await lookAt(eyes, question, only);
  if (looked === null) return null;
  const closed = closedOn(eyes, question);
  const causes = looked.causes.filter(({ cause }) => !isClosed(looked, closed, cause));
  return { shown: { question, causes, unread: looked.unread }, looked };
}

/** The questions the call may see that are about any of some entries of the registry. */
export function questionsAbout(eyes: Eyes, entities: readonly string[]): readonly Question[] {
  const { state } = eyes;
  const asked = new Set(entities);
  const held = state
    .rows(
      sql`SELECT DISTINCT question FROM ${CONCERNS} WHERE entity IN (SELECT value FROM json_each(${JSON.stringify(entities)}))`,
    )
    .map((row) => String(row.question));
  return [...new Set([...held, ...unheard(state)])].sort().flatMap((id) => {
    const question = eyes.question(id);
    return question?.about.some((one) => "entity" in one && asked.has(one.entity)) ? [question] : [];
  });
}
