// The slots that packages above fill, each once.
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const registerPlanReader: typeof C.registerPlanReader = (watches, reader) => {
  const state = State.of(watches);
  if (state.plans !== null) return refuse("slot_filled");
  state.plans = reader;
  return accept(true);
};

export const registerStandingQuestions: typeof C.registerStandingQuestions = (watches, questions) => {
  const state = State.of(watches);
  if (state.questions !== null) return refuse("slot_filled");
  state.questions = questions;
  return accept(true);
};

export const registerSubjectsReader: typeof C.registerSubjectsReader = (watches, reader) => {
  const state = State.of(watches);
  if (state.subjects !== null) return refuse("slot_filled");
  state.subjects = reader;
  return accept(true);
};

export const registerGovernmentReader: typeof C.registerGovernmentReader = (watches, reader) => {
  const state = State.of(watches);
  if (state.isGovernment !== null) return refuse("slot_filled");
  state.isGovernment = reader;
  return accept(true);
};

export const registerLimitedLooker: typeof C.registerLimitedLooker = (watches, looker) => {
  const state = State.of(watches);
  if (state.looker !== null) return refuse("slot_filled");
  state.looker = looker;
  return accept(true);
};

/** The kinds of thing whose owners this package asks itself. */
const READ_HERE: readonly string[] = ["document", "entity", "follow"];
export const registerMarkable: typeof C.registerMarkable = (watches, kind, reader) => {
  const state = State.of(watches);
  if (READ_HERE.includes(kind) || state.markable.has(kind)) return refuse("markable_kind_taken");
  state.markable.set(kind, reader);
  return accept(true);
};
