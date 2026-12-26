// Whether a call may see a run, for the packages that name one beside what they keep: the log of looks, and the act that
// directed a fetch.
import type * as C from "../contract.ts";
import { runFor } from "./runs.ts";
import { State } from "./state.ts";

// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const runSeen: typeof C.runSeen = (assistant) => {
  const state = State.of(assistant);
  return (ctx, act) => runFor(state, ctx, act) !== null;
};
