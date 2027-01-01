// Whether a calculation counts a figure, or is held to a norm's limit, whose passage was found not to have its amount, or
// its year or day, so that it says nothing of whether a duty was met (`occurrenceEvidence`), and its result is told as no
// fact that the record shows.
import type { Recipe } from "@civicsmith/found-calc";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type FigureInText, factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { normOf } from "@civicsmith/substrate-norms";
import type { Calculation, Threshold } from "../contract.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { inputsHeld, THRESHOLD_NAME } from "./inputs.ts";
import { factsCounted } from "./kept.ts";
import type { EvaluationRead } from "./settings.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION, WORKBOOK_BINDING } from "./tables.ts";
import { typedHeld } from "./typed.ts";

const isLacking = (inText: Partial<FigureInText> | null | undefined): boolean =>
  inText?.amount === false || inText?.period === false;

const readsThreshold = (state: AnalysisState, calculation: string): boolean =>
  heldOrNone<Recipe>(state, heldAs.recipe(calculation))?.inputs.some(({ name }) => name === THRESHOLD_NAME) ?? false;

/** What no result counts of what is kept of a calculation: its inputs left out whole, another state of the same being
 *  counted, and a workbook's ties withdrawn; and, of one that another takes its figure from, a threshold that its recipe
 *  doesn't read, which its figure was only set beside. */
const outOf = (state: AnalysisState, calculation: string, isBeneath: boolean): ReadonlySet<string> =>
  new Set([
    ...(isBeneath && !readsThreshold(state, calculation) ? [THRESHOLD_NAME] : []),
    ...(heldOrNone<EvaluationRead>(state, heldAs.read(calculation))?.judged?.out ?? []),
    ...state
      .rows(sql`SELECT id FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation} AND withdrawn IS NOT NULL`)
      .map(({ id }) => text(id)),
  ]);

/** Whether a money fact, or the fact that it was read from in the end, has an amount or a period that its passage was found
 *  not to have. */
function isUnfound(state: AnalysisState, ctx: CallContext, id: MoneyFactId): boolean {
  const fact = factOf(state.money, ctx, id, "all");
  if (!fact.ok) return false;
  // A fact cites words of its own or is read from another, never both.
  return isLacking(fact.value.inText ?? fact.value.beneath);
}

/** Whether the limit that a calculation is held to is a norm's, and was found not to stand in the passage cited for it. A
 *  norm's version never changes, so this is asked of it at each read and kept nowhere. */
function isLimitUnfound(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const [row] = state.rows(sql`SELECT threshold FROM ${CALCULATION} WHERE id = ${calculation}`);
  const threshold = row === undefined || row.threshold === null ? null : json<Threshold>(row.threshold);
  if (threshold === null || "value" in threshold) return false;
  const norm = normOf(state.norms, ctx, threshold.norm);
  return norm.ok && norm.value.targetInText === false;
}

/** Whether a calculation that the call sees whole counts such a figure, or is held to such a limit, itself or through a
 *  calculation it takes as an input, each asked once. Whoever sees it whole sees each figure it counts, so nothing hidden
 *  is told by this. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
export function countsUnfound(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const under = new Set([calculation]);
  // A set goes on over what is added to it as it is gone through.
  for (const id of under) {
    const out = outOf(state, id, id !== calculation);
    if (Object.entries(typedHeld(state, id)).some(([name, one]) => !out.has(name) && isLacking(one))) return true;
    if (!out.has(THRESHOLD_NAME) && isLimitUnfound(state, ctx, id)) return true;
    for (const input of inputsHeld(state, id)) {
      if (out.has(input.name)) continue;
      if ("calculation" in input.ref) under.add(input.ref.calculation);
      else if ("moneyFacts" in input.ref && factsCounted(state, id, input).some((fact) => isUnfound(state, ctx, fact)))
        return true;
    }
  }
  return false;
}

/** A calculation that the call sees whole, with the mark of one that counts such a figure. */
export const withUnfound = <T extends Calculation>(state: AnalysisState, ctx: CallContext, held: T): T =>
  countsUnfound(state, ctx, held.id) ? { ...held, countsUnfound: true } : held;
