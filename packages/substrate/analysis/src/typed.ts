// What was found of each figure that a member typed into a calculation in the words cited for it: asked once, as it is
// entered, kept beside the calculation, and told with it. It is no part of an input, so no fingerprint and no result key
// turns on it.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Calculation, Threshold, TypedInText } from "../contract.ts";
import type { Asked } from "./compute.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { type InputGiven, THRESHOLD_NAME } from "./inputs.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { WORKBOOK_BINDING } from "./tables.ts";

/** A figure typed in: the name it is kept by, the passage cited for it, and the period given with it, or `null`. */
type Typed = {
  readonly name: string;
  readonly figure: Parameters<AnalysisState["figures"]>[2]["figure"];
  readonly cites: CitedPassage;
  readonly period: Calculation["period"] | null;
};
type Told = Readonly<Record<string, TypedInText>>;

/** The figures typed into a recipe's terms: its cited inputs, and a threshold's value, but no limit of a norm's. */
const typedInto = (inputs: readonly InputGiven[], threshold: Threshold | null): readonly Typed[] => [
  ...inputs.flatMap(({ name, ref }) =>
    "figure" in ref ? [{ name, figure: ref.figure, cites: ref.cites, period: ref.says?.period ?? null }] : [],
  ),
  ...(threshold !== null && "value" in threshold
    ? [{ name: THRESHOLD_NAME, figure: threshold.value, cites: threshold.cites, period: null }]
    : []),
];

/** Asks whether a figure's passage has its number, and its period where one was given with it. The reader asks of a
 *  period always, so it is given the calculation's own where there was none, and what it says of that is left out. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export async function foundIn(
  state: AnalysisState,
  ctx: CallContext,
  { figure, cites, period }: Omit<Typed, "name">,
  own: Calculation["period"],
): Promise<TypedInText> {
  const found = await state.figures(ctx, cites, { figure, period: { period: period ?? own, fiscal: null } });
  return period === null ? { amount: found.amount } : { amount: found.amount, period: found.period };
}

/** Asks it of each figure typed into a recipe as it is made. */
export async function foundOf(
  state: AnalysisState,
  ctx: CallContext,
  { inputs, threshold, period }: Asked,
): Promise<Told> {
  const told: Record<string, TypedInText> = {};
  for (const { name, ...typed } of typedInto(inputs, threshold)) told[name] = await foundIn(state, ctx, typed, period);
  return told;
}

/** What is kept of a calculation's typed figures, by their names, or by the ids of a workbook's ties. */
export const typedHeld = (state: AnalysisState, calculation: string): Told =>
  heldOrNone<Told>(state, heldAs.inText(calculation)) ?? {};

/** What is told of a tie's figure, given what is kept; of one tied before it was asked, that it can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const ofTie = (held: Told, id: string, source: object): { readonly inText?: TypedInText } =>
  "figure" in source ? { inText: held[id] ?? { amount: null } } : {};

/** What a calculation tells of the figures typed into it, or of a workbook's that stand tied; of one made before it was
 *  asked, that it can't be told, of its period too where one was given. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function typedOf(
  state: AnalysisState,
  { id, workbook }: Row,
  inputs: readonly InputGiven[],
  threshold: Threshold | null,
): Pick<Calculation, "inText"> {
  const calculation = text(id);
  const told: Record<string, TypedInText> = {};
  const held = typedHeld(state, calculation);
  for (const { name, period } of typedInto(inputs, threshold))
    told[name] = held[name] ?? { amount: null, ...(period !== null && { period: null }) };
  if (workbook !== null)
    for (const tie of state.rows(
      sql`SELECT id, source FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation} AND withdrawn IS NULL ORDER BY seq`,
    )) {
      const { inText } = ofTie(held, text(tie.id), json<object>(tie.source));
      if (inText !== undefined) told[text(tie.id)] = inText;
    }
  return Object.keys(told).length === 0 ? {} : { inText: told };
}
