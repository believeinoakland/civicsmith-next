// Whether a call would now read a held calculation otherwise than it was made: its figures (`judged.ts`), or whether its
// target's norm stands for the body measured, by what was recorded since.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { AsJson } from "@civicsmith/substrate-entities";
import { portionsOf } from "@civicsmith/substrate-norms";
import type { TargetReading, Threshold } from "../contract.ts";
import { limitStanding, limitTurnsOn } from "./compute.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { THRESHOLD_NAME } from "./inputs.ts";
import { judgedOtherwise, type ReadOtherwise } from "./judged.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";

/** The documents of the portion that a threshold names, where the call sees that it was withdrawn and that none stands in its
 *  place; none otherwise. */
export function withdrawnBy(state: AnalysisState, ctx: CallContext, threshold: Threshold): readonly string[] {
  if (!("norm" in threshold) || threshold.path === null) return [];
  const read = portionsOf(state.norms, ctx, threshold.norm);
  const there = read.ok ? read.value.filter(({ path }) => path === threshold.path) : [];
  if (there.some(({ withdrawn }) => withdrawn === undefined)) return [];
  return there.flatMap(({ passage, requires }) => [passage, ...requires].map(({ document }) => document));
}

/** Whether the call would now be told otherwise whether a target could be met, or missed, by the body: its norm binds it
 *  and stands no more, or does by now, or is a benchmark; or the portion that it was measured against was withdrawn, so
 *  that it says nothing more of a duty of that portion. That a doubt has another reason than before is no news. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
function targetOtherwise(state: AnalysisState, ctx: CallContext, row: Row): ReadOtherwise | null {
  if (row.target === null) return null;
  const target = json<TargetReading>(row.target);
  const period = json<AsJson<DateTime>>(row.period);
  const { stands, isUnread } = limitStanding(state, ctx, target, period);
  if (isUnread === true) return null;
  const now = stands === "binds" ? true : stands === "benchmark" ? false : "undetermined";
  const withdrawn = now === true ? withdrawnBy(state, ctx, json<Threshold>(row.threshold)) : [];
  if (now === target.reading.binds && withdrawn.length === 0) return null;
  const papers = (): readonly string[] => {
    const kept = heldOrNone<EvaluationRead>(state, heldAs.read(text(row.id)))?.binding?.flat(2) ?? [];
    const before = new Set<string>([target.norm, ...kept]);
    // An event is seen by the papers that attest it, which are named beside it. One that the call can't see, as a paper
    // deleted, would undo the mark at once.
    return [...new Set([...limitTurnsOn(state, ctx, target, period), ...withdrawn])].filter(
      (one) => !before.has(one) && !one.startsWith("EVT-") && state.sees(ctx, one),
    );
  };
  return { input: THRESHOLD_NAME, papers };
}

/** That the call reads a held calculation otherwise, `null` where it doesn't: its figures first, and then its target. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:m3nb22 — A count is a disclosure
export const readOtherwise = (state: AnalysisState, ctx: CallContext, row: Row): ReadOtherwise | null =>
  judgedOtherwise(state, ctx, row) ?? targetOtherwise(state, ctx, row);
