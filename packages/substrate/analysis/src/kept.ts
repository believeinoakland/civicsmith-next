// Which words that a calculation was computed over are kept from a call: a table's, where it was read from a text kept
// inside the team; those a member quoted of a cited figure, by their own passage; and a workbook's, by its file.
import type { Extent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import { tableWhole } from "@civicsmith/substrate-datasets";
import type { InputRef, WorkbookBinding } from "../contract.ts";
import type { AnalysisState } from "./state.ts";

const WHOLE = { kind: "document", ref: "the whole document" } as Extent;

/** Whether a place in a document is kept from the call; its whole file, unless a place is given. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const isPlaceKept = (state: AnalysisState, ctx: CallContext, document: string, place: Extent = WHOLE): boolean =>
  state.keptFrom(ctx)(document)?.(place) === true;

/** Whether what an input or a binding refers to is a table whose words are kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function isTableKept(
  state: AnalysisState,
  ctx: CallContext,
  ref: InputRef | WorkbookBinding["source"],
): boolean {
  if (!("table" in ref)) return false;
  const whole = tableWhole(state.datasets, ctx, ref.table);
  return whole.ok && whole.value.membersOnly === true;
}
