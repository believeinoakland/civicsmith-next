// What of a table, a cited passage or a workbook is kept from a call, being of a text kept inside the team: of a table
// `substrate/datasets` says it, and of anything else `keptFrom` of `intake/text`, which the composition root gives.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { tableWhole } from "@civicsmith/substrate-datasets";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import type { BindingComparison, Calculation, InputRef, Results, Threshold, Workbook } from "../contract.ts";
import { calculationRow, factsUnder, type InputGiven, inputsHeld, weakestParties } from "./inputs.ts";
import { keptRows } from "./settings.ts";
import { json } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { sourceOf, unprinted } from "./states.ts";

/** Whether an input is a table whose rows are kept from the call. One it doesn't see is answered as none by whoever
 *  binds it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function isRowsKept(
  state: AnalysisState,
  ctx: CallContext,
  ref: InputRef | { readonly table: string },
): boolean {
  if (!("table" in ref)) return false;
  const whole = tableWhole(state.datasets, ctx, ref.table as Parameters<typeof tableWhole>[2]);
  return whole.ok && whole.value.membersOnly === true;
}

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
export const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** Tells whether the words at a passage are kept from the call. */
function passagesKept(state: AnalysisState, ctx: CallContext): (passage: CitedPassage) => boolean {
  const keptIn = state.keptFrom(ctx);
  return ({ document, extent }) => {
    const isKept = keptIn(document);
    if (isKept === null) return false;
    const place = readExtent(extent);
    return !place.ok || isKept(place.extent as Extent);
  };
}

/** Tells whether the bytes an input was computed over hold anything kept from the call: a kept table's rows, what was
 *  read at a kept passage, the print of a money fact read from one, or, of a calculation, any of these beneath it. By
 *  their fingerprint, or a result key made of it, a guess at them could be confirmed. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function inputsKept(state: AnalysisState, ctx: CallContext): (ref: InputRef) => boolean {
  const isPassageKept = passagesKept(state, ctx);
  const known = new Map<string, boolean>();
  const isKept = (ref: InputRef): boolean => {
    if ("table" in ref) return isRowsKept(state, ctx, ref);
    if ("figure" in ref) return isPassageKept(ref.cites);
    if ("moneyFacts" in ref)
      return ref.moneyFacts.some((id) => {
        const fact = factOf(state.money, ctx, id);
        return fact.ok && fact.value.membersOnly === true;
      });
    if (!("calculation" in ref)) return false;
    const before = known.get(ref.calculation);
    if (before !== undefined) return before;
    const row = calculationRow(state, ctx, ref.calculation);
    const is =
      row !== null &&
      (inputsHeld(state, ref.calculation).some((one) => isKept(one.ref)) ||
        isThresholdKept(isPassageKept, row.threshold === null ? null : json<Threshold>(row.threshold)));
    known.set(ref.calculation, is);
    return is;
  };
  return isKept;
}

/** The money facts of an input that count, by the rows kept of it; all that it rests on where none were kept. */
export function factsCounted(state: AnalysisState, calculation: string, input: InputGiven): readonly MoneyFactId[] {
  const counted = keptRows(state, calculation, input.name).map((row) => row.fact as MoneyFactId);
  return counted.length > 0 ? counted : factsUnder(state, calculation, input);
}

/** How surely the parties of a money input are who they are said to be, as a call is told it: as it was when computed
 *  (`made`), but where anything is kept from the call of what one of the facts counted was read from, as money tells that
 *  call of each now. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function partiesTold(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  input: InputGiven,
  made: Grade | null,
): Grade | null {
  if (made === null) return null;
  const facts = factsCounted(state, calculation, input).map((id) => {
    const fact = factOf(state.money, ctx, id);
    return fact.ok ? fact.value : null;
  });
  const keptIn = state.keptFrom(ctx);
  const isTouched = facts.some((fact) => {
    if (fact === null || fact.membersOnly) return true;
    const document = sourceOf(state, ctx, fact.source);
    return document !== null && keptIn(document) !== null;
  });
  return isTouched ? weakestParties(facts.map((fact) => fact?.grade.parties?.weaker ?? null)) : made;
}

const isThresholdKept = (
  isPassageKept: (passage: CitedPassage) => boolean,
  threshold: Threshold | null,
): threshold is Extract<Threshold, { readonly cites: unknown }> =>
  threshold !== null && "value" in threshold && isPassageKept(threshold.cites);

/** A calculation as a call is told it: its result, and nothing else that a table kept from the call holds, neither the
 *  recipe, which names the table's columns and may name what stands in them, nor the steps; nothing read at a passage so
 *  kept but its figure; of neither the rows or periods behind the result; and no digest by which a guess at any of it
 *  could be confirmed, but a table's id, which is one of the table's bytes and stays. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function calculationTold(state: AnalysisState, ctx: CallContext, held: Calculation): Calculation {
  if (isGivenAll(ctx)) return held;
  const isKept = inputsKept(state, ctx);
  const isMeasureKept = isThresholdKept(passagesKept(state, ctx), held.threshold);
  const kept = new Map(held.inputs.filter(({ ref }) => isKept(ref)).map(({ name, ref }) => [name, ref]));
  if (kept.size === 0 && !isMeasureKept) return held;
  const inputs = held.inputs.map((input) => {
    if (!kept.has(input.name)) return input;
    const { name, ref } = input;
    if (!("figure" in ref)) return { name, ref, fingerprint: null };
    const says = ref.says === undefined ? {} : { says: null };
    return { name, ref: { ...ref, figure: unprinted(ref.figure), ...says }, fingerprint: null };
  });
  const threshold =
    isMeasureKept && held.threshold !== null && "value" in held.threshold
      ? { ...held.threshold, value: unprinted(held.threshold.value) }
      : held.threshold;
  const isOfTable = [...kept.values()].some((ref) => "table" in ref);
  const figures: Results["figures"] =
    held.results.figures?.map((one) => {
      const ref = kept.get(one.input);
      if (ref === undefined || !("table" in ref || "figure" in ref)) return one;
      const leftOut = { count: one.leftOut.count, listed: [] };
      return { ...one, span: null, unplaced: one.count, listed: [], leftOut };
    }) ?? null;
  return {
    ...held,
    inputs,
    threshold,
    recipe: isOfTable ? null : held.recipe,
    resultKey: null,
    results: { ...held.results, figures, trace: isOfTable ? [] : held.results.trace },
    membersOnly: true,
  };
}

/** A workbook as a call is told it: without what stands in the cells of a table, or is printed at a passage, kept from the
 *  call, where a binding to it differs, and without the cells its results stand in, since one may be a copy of such a cell;
 *  and where any text of the workbook's own document is kept, with no cell named or read of it but those that members
 *  bound. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function workbookTold(state: AnalysisState, ctx: CallContext, held: Workbook, document: string): Workbook {
  const isOwnKept = state.keptFrom(ctx)(document) !== null;
  const isPassageKept = passagesKept(state, ctx);
  const ofKept = new Set(
    held.bindings
      .filter(({ source }) => ("table" in source ? isRowsKept(state, ctx, source) : isPassageKept(source.cites)))
      .map(({ id }) => id),
  );
  if (!isOwnKept && ofKept.size === 0) return held;
  const bindings = held.bindings.map((one) =>
    "figure" in one.source && ofKept.has(one.id)
      ? { ...one, source: { ...one.source, figure: unprinted(one.source.figure) } }
      : one,
  );
  const comparisons: readonly BindingComparison[] = held.comparisons.map((one) =>
    isOwnKept || ofKept.has(one.binding) ? { ...one, differing: [] } : one,
  );
  if (!isOwnKept) return { ...held, bindings, comparisons, results: null, membersOnly: true };
  const recomputes = held.recomputes.map((one) => ({ ...one, differing: [], cannotCompute: [], volatile: [] }));
  return { ...held, bindings, comparisons, recomputes, lint: [], results: null, membersOnly: true };
}
