// What is suggested for a calculation over some inputs: a period to combine their figures over, and a way. It chooses
// nothing and writes nothing.
import type { Combining, PeriodOver } from "@civicsmith/found-calc";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { MoneyFact } from "@civicsmith/substrate-money";
import type { FigurePeriod, ResolutionSuggested } from "../contract.ts";
import { overOf } from "./chosen.ts";
import { parseSuggest } from "./declare.ts";
import { coarsestOf, resolutionOf } from "./figures.ts";
import { type Bound, bindInput, type InputGiven, inputsOf } from "./inputs.ts";
import { isTableKept } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { inputNamed } from "./refusals.ts";
import type { AnalysisState } from "./state.ts";
import { tableTold } from "./states.ts";

/** The way that suits a kind of money, or `null` where the kind doesn't say whether its amounts add up over time: a debt
 *  may be what is owed on a day or what is paid over a year. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
const WAYS: Readonly<Record<MoneyFact["kind"], Combining | null>> = {
  revenue: "sum",
  expenditure: "sum",
  transfer: "sum",
  allocation: "sum",
  payment: "sum",
  contribution: "sum",
  gift: "sum",
  income: "sum",
  behested: "sum",
  settlement: "sum",
  fee_charged: "sum",
  balance: "last",
  debt: null,
  other: null,
};

/** The resolutions the figures of one input are of, each once; none where they can't be told. */
function resolutionsOf(state: AnalysisState, ctx: CallContext, { ref }: InputGiven, bound: Bound) {
  const jurisdiction = state.jurisdiction();
  const { as } = bound;
  const found = new Map<string, PeriodOver>();
  const add = (over: PeriodOver | null) => {
    if (over !== null) found.set(JSON.stringify(over), over);
  };
  const at = (period: FigurePeriod | null) => add(period === null ? null : resolutionOf(period, jurisdiction));
  if (as === "things") return [];
  if ("table" in ref) {
    const resolution = tableTold(state, ctx, ref.table)?.resolution;
    if (resolution !== undefined && "rows" in resolution) add(resolution.rows);
    else if (resolution !== undefined && "whole" in resolution) at(resolution.whole);
    // Of rows whose periods are of several units, each says its own.
    if (resolution === undefined || !("undetermined" in resolution) || resolution.undetermined !== "units_differ")
      return [...found.values()];
  }
  if ("rows" in as) {
    const read = new Set<string>();
    const count = "fields" in bound.bound ? (bound.bound.rows as readonly unknown[]).length : 0;
    for (let row = 0; row < count; row++) {
      const { period } = as.rows(row);
      const key = JSON.stringify(period);
      if (!read.has(key)) at(period);
      read.add(key);
    }
  } else {
    const over = as.chosen === null ? null : overOf(as.chosen);
    if (over === null) at(as.figure.period);
    else add(over);
  }
  return [...found.values()];
}

/** Answers what is suggested for the inputs. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export async function suggestRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    ResolutionSuggested,
    "arguments_malformed" | "input_unknown" | "passage_unknown" | "not_a_session",
    OffendingItems
  >
> {
  const args = parseSuggest(given);
  if (!args.ok) return args;
  const inputs = inputsOf(args.value.inputs);
  if (inputs === null || inputs.length === 0) return refuse("arguments_malformed");
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (inputs.some(({ ref }) => isTableKept(state, ctx, ref))) return refuse("not_a_session");
  const resolutions: { readonly input: string; readonly over: PeriodOver }[] = [];
  const ways = new Set<Combining | null>();
  for (const input of inputs) {
    // Every fact that stands is looked at, whichever of them would count.
    const bound = bindInput(state, ctx, input, null);
    if (typeof bound === "string")
      return refuse<"input_unknown" | "passage_unknown", OffendingItems>(
        bound === "unknown" ? "input_unknown" : "passage_unknown",
        { facts: [inputNamed(input.name)] },
      );
    for (const over of resolutionsOf(state, ctx, input, bound)) resolutions.push({ input: input.name, over });
    if (bound.money === undefined) ways.add(null);
    else for (const { kind } of bound.money.facts) ways.add(WAYS[kind]);
  }
  const [way] = ways;
  return accept({
    resolutions,
    over: coarsestOf(resolutions.map(({ over }) => over)),
    combining: ways.size === 1 && way !== undefined ? way : null,
  });
}
