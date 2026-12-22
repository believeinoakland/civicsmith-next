// What every act of analysis shares: the hypothesis fence, the focus a record names, and the answers a refusal of the
// fence gives.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { refuse } from "./outcome.ts";
import { stringsIn } from "./shapes.ts";
import { type AnalysisState, seesProject } from "./state.ts";

/** The fence every write passes: refused `hypotheses_unreadable` until the test is registered, and
 *  `hypothesis_cited`, naming it, where a value given names a hypothesis. */
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function hypothesisFence(state: AnalysisState, values: readonly unknown[]) {
  const test = state.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  for (const value of values)
    for (const named of stringsIn(value))
      if (test(named as Id<string>)) return refuse("hypothesis_cited", { items: [named as Id<string>] });
  return null;
}

/** Whether a focus given may be named: none, or a project the caller has joined. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const focusAllowed = (state: AnalysisState, ctx: CallContext, focus: string | null): boolean =>
  focus === null || state.joined(ctx, focus);

/** A focus as the call reads it: the project, to who may see it, else `null`. */
export const focusSeen = (ctx: CallContext, focus: unknown): Id<string> | null =>
  typeof focus === "string" && seesProject(ctx, focus) ? (focus as Id<string>) : null;
