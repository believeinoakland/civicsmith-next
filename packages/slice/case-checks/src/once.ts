// What one call works out once and hands on (rule: asked once): a calculation, and what grades it, once as the call may
// see it and once as the record has it. This file alone asks `onceInCall` of `kernel/ops`.
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { calculationForCase, gradeFactsOf } from "@civicsmith/substrate-analysis";
import type { State } from "./state.ts";

/** In whose sight something is read: the call's own, or the whole record's, found again within a call where one is
 *  given. */
type Sight = { readonly of: CallContext } | { readonly wholeWithin: CallContext | null };
/** The answer of `work`, found again in the same call and sight until anything is written. */
function onceIn<T>({ given }: State, sight: Sight, key: string, work: (ctx: CallContext) => T): T {
  if ("of" in sight) return onceInCall(given.ops, sight.of, `seen ${key}`, () => work(sight.of));
  return onceInCall(given.ops, sight.wholeWithin, `held ${key}`, () => work(given.whole()));
}

/** A calculation with all that a case states of it. */
export const calculationIn = (
  state: State,
  sight: Sight,
  id: Id<"CALC"> | string,
): ReturnType<typeof calculationForCase> =>
  onceIn(state, sight, `calculation ${id}`, (ctx) => calculationForCase(state.given.analysis, ctx, id));
type Facts = Extract<ReturnType<typeof gradeFactsOf>, { readonly ok: true }>["value"];
type Graded = { readonly inputs: Facts["grade"]["inputs"]; readonly rests: ReturnType<Facts["restsOn"]> };
/** What grades a calculation's inputs, and the documents behind each; `null` where it can't be read. */
export const calculationGraded = (state: State, sight: Sight, id: Id<"CALC"> | string): Graded | null =>
  onceIn(state, sight, `calculation graded ${id}`, (ctx) => {
    const facts = gradeFactsOf(state.given.analysis, ctx, id);
    return facts.ok ? { inputs: facts.value.grade.inputs, rests: facts.value.restsOn() } : null;
  });
