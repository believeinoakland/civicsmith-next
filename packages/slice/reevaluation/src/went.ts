// What a call is told went with a letter's old file of a calculation that a cause is about. The causes are worked out from
// everything, by the scheduler too, so that is asked again in the reader's own sight as the cause is told, and is kept
// nowhere.
import type { CallContext } from "@civicsmith/kernel-ops";
import { calculationRemoved } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** The causes, each with what the call is told went of its calculation. */
// canon:tnxf4b — The removal of cited material is never silent
export const besideWent = ({ given }: State, ctx: CallContext, causes: readonly C.Cause[]): readonly C.Cause[] =>
  causes.map((cause) => {
    const { why, target } = cause;
    if (target?.kind !== "calculation" || (why !== "gone" && why !== "calculation_stale")) return cause;
    const removed = calculationRemoved(given.analysis, ctx, String(target.calculation));
    return removed.length === 0 ? cause : { ...cause, removed };
  });
