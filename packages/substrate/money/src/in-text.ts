// Whether the passage that a fact cites has its amount, and its year or day, as its text was read when the fact was
// recorded: asked once of the slot that the composition root fills, kept with the fact, and told wherever the fact is.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { FactSource, FigureInText } from "../contract.ts";
import type { Judged } from "./judge.ts";
import { json } from "./shapes.ts";
import type { MoneyState } from "./state.ts";

// canon:8ghvb1 — Undetermined is a first-class answer
const UNTOLD: FigureInText = { amount: null, period: null };

/** What is found of a fact as it is recorded or taken up; `null` of one whose own source is no passage. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export async function foundInText(
  state: MoneyState,
  ctx: CallContext,
  { source, figure, period }: Judged,
): Promise<FigureInText | null> {
  if (!("passage" in source)) return null;
  const { document, extent } = source.passage;
  const read = state.slots.figures;
  return read === null ? UNTOLD : read(ctx, { document, extent }, { figure, period: period.period });
}

/** What is kept of it with a fact, for what tells the fact: nothing of one whose own source is no passage, and that it
 *  can't be told of one recorded before it was asked. */
export function inTextOf(row: Row): { readonly inText?: FigureInText } {
  if (!("passage" in json<FactSource>(row.source))) return {};
  return { inText: row.in_text === null ? UNTOLD : json<FigureInText>(row.in_text) };
}
