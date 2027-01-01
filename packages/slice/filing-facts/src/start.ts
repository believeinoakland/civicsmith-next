// Starting: the handle made. Nothing is registered, and no op provided.
import type * as C from "../contract.ts";
import { State } from "./state.ts";

export const startFilingFacts: typeof C.startFilingFacts = (start) => {
  const state: object = new State(start);
  return state as C.FilingFacts;
};
