// What of a table, a cited passage or a workbook is kept from a call, being of a text kept inside the team: of a table
// `substrate/datasets` says it, and of anything else `keptFrom` of `intake/text`, which the composition root gives.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import { tableWhole } from "@civicsmith/substrate-datasets";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { BindingComparison, Calculation, InputRef, Results, Workbook } from "../contract.ts";
import type { AnalysisState } from "./state.ts";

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

/** A calculation as a call is told it: its result, and nothing a table kept from the call holds beside it, neither the
 *  recipe, which names the table's columns and may name what stands in them, nor the steps, nor the rows behind the
 *  result one by one; and no words quoted from a passage so kept. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function calculationTold(state: AnalysisState, ctx: CallContext, held: Calculation): Calculation {
  const isPassageKept = passagesKept(state, ctx);
  const ofTables = new Set(held.inputs.filter(({ ref }) => isRowsKept(state, ctx, ref)).map(({ name }) => name));
  let isLeftOut = ofTables.size > 0;
  const inputs = held.inputs.map((input) => {
    const { ref } = input;
    if (!("figure" in ref) || !ref.says || !isPassageKept(ref.cites)) return input;
    isLeftOut = true;
    return { ...input, ref: { ...ref, says: null } };
  });
  if (!isLeftOut) return held;
  if (ofTables.size === 0) return { ...held, inputs, membersOnly: true };
  const figures: Results["figures"] =
    held.results.figures?.map((one) =>
      ofTables.has(one.input) ? { ...one, listed: [], leftOut: { count: one.leftOut.count, listed: [] } } : one,
    ) ?? null;
  return { ...held, inputs, recipe: null, results: { ...held.results, figures, trace: [] }, membersOnly: true };
}

/** A workbook as a call is told it: without what stands in the cells of a table kept from the call, where a binding to it
 *  differs; and where any text of the workbook's own document is kept, with no cell named or read of it but those that
 *  members bound. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function workbookTold(state: AnalysisState, ctx: CallContext, held: Workbook, document: string): Workbook {
  const isOwnKept = state.keptFrom(ctx)(document) !== null;
  const ofTables = new Set(
    held.bindings.filter(({ source }) => "table" in source && isRowsKept(state, ctx, source)).map(({ id }) => id),
  );
  if (!isOwnKept && ofTables.size === 0) return held;
  const comparisons: readonly BindingComparison[] = held.comparisons.map((one) =>
    isOwnKept || ofTables.has(one.binding) ? { ...one, differing: [] } : one,
  );
  if (!isOwnKept) return { ...held, comparisons, membersOnly: true };
  const recomputes = held.recomputes.map((one) => ({ ...one, differing: [], cannotCompute: [], volatile: [] }));
  return { ...held, comparisons, recomputes, lint: [], membersOnly: true };
}
