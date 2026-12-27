// The gate of every call of the assistant's class. It judges by the run as it stands and writes nothing, since it is
// asked what may be offered too; what a call spent is counted by the desk before the call is made.
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
import { closeRun } from "@civicsmith/kernel-credentials";
import { teamZone } from "@civicsmith/kernel-instance";
import { describeOp } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { barred, type Run, runKept } from "./runs.ts";
import { leftOf } from "./spent.ts";
import { State } from "./state.ts";
import { OWED, PROPOSAL, USED } from "./tables.ts";
import { countsTo, nameOfOp, proposes, toolNamed, toolsOf } from "./tools.ts";
import { accept, refuse } from "./values.ts";

const CLOSES = describeOp(closeRun).name;
const ZONE = describeOp(teamZone).name;

/** Whether an op is one by which a proposal sent before a stop is found. */
const findsSent = (state: State, name: string): boolean =>
  state.given.tools.some(
    (tool) => proposes(tool) && tool.proposes.open !== null && nameOfOp(tool.proposes.open.op) === name,
  );
/** Whether a run whose end is written here is still to be closed. */
const isUnclosed = (state: State, run: Run): boolean =>
  state.rows(sql`SELECT id FROM ${OWED} WHERE n = ${run.n} AND what = 'close' LIMIT 1`).length > 0;

export const assistantGate: typeof C.assistantGate = (assistant) => {
  const state = State.of(assistant);
  return (ctx, { name }) => {
    const run = ctx.run === null ? null : runKept(state, ctx.run.id);
    if (run === null) return refuse("run_not_live");
    if (run.end !== null)
      return isUnclosed(state, run) && (name === CLOSES || findsSent(state, name))
        ? accept(true)
        : refuse("run_not_live");
    if (run.work?.state !== "working") return refuse("run_not_live");
    const bar = barred(state, ctx, run);
    if (bar !== null) return refuse("wait" in bar ? "run_not_live" : "run_project_unseen");
    if (name === ZONE || findsSent(state, name)) return accept(true);
    const tool = toolNamed(toolsOf(state, run), name);
    if (tool === null) return refuse("op_not_for_part");
    // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
    // The use under way was counted before it came here, and may be the last one allowed.
    const bound = countsTo(tool.use);
    const underWay = proposes(tool)
      ? sql`SELECT id FROM ${PROPOSAL} WHERE n = ${run.n} AND state = 'sending' AND op = ${name} LIMIT 1`
      : sql`SELECT id FROM ${USED} WHERE n = ${run.n} AND step = ${run.work.step} AND state = 'asked' AND op = ${name} LIMIT 1`;
    return leftOf(state, run)[bound] + state.rows(underWay).length > 0 ? accept(true) : refuse("bound_spent");
  };
};
