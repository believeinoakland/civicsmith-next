// What every act on a question does alike: who may make it, the question as they see it, and how a refusal is given.

import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import { editionsOfFinding, publishedEdition } from "@civicsmith/slice-publication";
import type { QuestionUnknown } from "../contract.ts";
import type { Items } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { type Question, questionOf, seenAs } from "./question.ts";
import { actRefused, type InquiryState } from "./state.ts";

export type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | QuestionUnknown;
export type Answer<T, C extends string> = Promise<Outcome<T, C, Items>>;
export type Judged<T, C extends string> = Outcome<T, C, Items>;

/** The question a member acts on, or why they may not. */
export function actedOn(
  state: InquiryState,
  ctx: CallContext,
  id: unknown,
): Judged<Question, NotASession | CapabilityMissing | QuestionUnknown> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const question = questionOf(state, ctx, id);
  return question === null ? refuse("question_unknown") : accept(question);
}

/** Runs an act on a question as it stands in the act's own transaction, and has what follows of it done. */
export async function act<T, C extends string>(
  state: InquiryState,
  ctx: CallContext,
  id: unknown,
  work: (tx: Transaction, question: Question) => Judged<T, C>,
): Answer<T, C | NotASession | CapabilityMissing | QuestionUnknown> {
  const done = state.transact(ctx, (tx): Judged<T, C | NotASession | CapabilityMissing | QuestionUnknown> => {
    const question = actedOn(state, ctx, id);
    return question.ok ? work(tx, question.value) : question;
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

export const hasMoved = (state: InquiryState, question: Question, seen: string): boolean =>
  seenAs(state, question) !== seen;

/** The editions a question is published in, oldest first, whatever has become of them. */
export function editionsIn(state: InquiryState, question: string) {
  const { publication } = state.given;
  const all = [];
  let after: Parameters<typeof editionsOfFinding>[3] = null;
  do {
    const page = editionsOfFinding(publication, question as Id<"INQ">, null, after, 200);
    all.push(...page.items);
    after = page.next;
  } while (after !== null);
  return all;
}

/** Whether a question is a finding of a published case that nobody has reopened since it was last published. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export function isHeldByCase(state: InquiryState, question: Question): boolean {
  const last = editionsIn(state, question.id).reduce((so, { at }) => {
    const edition = publishedEdition(state.given.publication, at);
    return Math.max(so, edition.ok ? Date.parse(edition.value.publishedAt) : 0);
  }, -1);
  const { reopenedAt } = question.extras;
  return last >= 0 && (reopenedAt === null || Date.parse(reopenedAt) < last);
}
