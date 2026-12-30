// What the packages above read of a question, and the order of the work over it.
import {
  countWork,
  heldChangesAfter,
  heldQuestion,
  isInRaisedWords,
  registerWorkReader as readsWork,
  questionSeen as seen,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const questionOf: typeof C.questionOf = (inquiries, ctx, asked) => {
  const { held, fence } = State.of(inquiries).given;
  const found = heldQuestion(held, ctx, asked);
  if (!found.ok) return found;
  const { id, words, state, origin, about, conclusion, concludedBy, limitedTo } = found.value;
  return accept({
    id,
    words,
    state,
    origin,
    about: about.flatMap(({ subject, seen }) => (seen ? [subject] : [])),
    conclusion,
    concludedBy,
    limitedTo: limitedTo?.filter((project) => fence(ctx, project) === "open") ?? null,
  });
};

export const questionSeen: typeof C.questionSeen = (inquiries, ctx, id) =>
  seen(State.of(inquiries).given.held, ctx, id);

export const questionWorkedOn: typeof C.questionWorkedOn = (inquiries, open, question) =>
  countWork(State.of(inquiries).given.writing, open, question);

export const registerWorkReader: typeof C.registerWorkReader = (inquiries, owner, reader) =>
  readsWork(State.of(inquiries).given.held, owner, reader);

export const questionInRaisedWords: typeof C.questionInRaisedWords = (inquiries, question) =>
  isInRaisedWords(State.of(inquiries).given.held, question);

export const questionsChangedAfter: typeof C.questionsChangedAfter = (inquiries, after, limit) =>
  heldChangesAfter(State.of(inquiries).given.held, after, limit);

export const registerWorkOrder: typeof C.registerWorkOrder = (inquiries, order) => {
  const state = State.of(inquiries);
  if (state.order !== null) return refuse("work_order_registered");
  state.order = order;
  return accept(true);
};

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const servesNow: typeof C.servesNow = (inquiries, question) => State.of(inquiries).order?.(question) ?? null;
