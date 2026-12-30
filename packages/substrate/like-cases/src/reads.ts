// The four looks, and the measure behind a calculation for a package that prints one.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import type {
  LikeCases,
  Measure,
  MeasureColumn,
  MeasureGiven,
  MeasureRead,
  MeasureRefused,
  NotAMeasure,
  ToldBy,
} from "../contract.ts";
import { columnsAt, endedBy, overAsked, overCalculation, periodOf, tableAt } from "./asked.ts";
import { readOver } from "./behind.ts";
import { parseColumns, parseCompose, parseRead, parseTells } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { made } from "./recipes.ts";
import { measureRefused } from "./refusals.ts";
import { LikeCasesState } from "./state.ts";
import { toldBy } from "./what-it-tells.ts";

type Refusing = "arguments_malformed" | "table_unknown" | "not_a_session" | MeasureRefused;

export async function composeRun(
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<{ readonly measure: Measure; readonly give: MeasureGiven }, Refusing, OffendingItems>> {
  const args = parseCompose(given);
  if (!args.ok) return args;
  const over = overAsked(state, ctx, args.value.asked);
  if (!over.ok) return over;
  const { measure, whole } = over.value;
  return accept({
    measure,
    give: {
      kind: measure.measures.kind,
      inputs: [{ name: "acts", ref: { table: whole.table.key } }],
      recipe: made(measure) as unknown as MeasureGiven["recipe"],
      period: periodOf(over.value, state.zone()),
    },
  });
}

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function readRun(
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<MeasureRead, Refusing | "calculation_unknown" | NotAMeasure, OffendingItems>> {
  const args = parseRead(given);
  if (!args.ok) return args;
  const { of, by } = args.value;
  if ("asked" in of) {
    const over = overAsked(state, ctx, of.asked);
    return over.ok ? readOver(state, ctx, over.value, by) : over;
  }
  const read = overCalculation(state, ctx, of.calculation);
  if (!read.ok) return read;
  if (read.value.kept) return refuse("not_a_session");
  const { over } = read.value;
  return over === null ? refuse("not_a_measure") : readOver(state, ctx, over, by);
}

export async function columnsRun(
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<{ readonly by: "decision" | "state"; readonly columns: readonly MeasureColumn[] }, Refusing, OffendingItems>
> {
  const args = parseColumns(given);
  if (!args.ok) return args;
  const at = tableAt(state, ctx, args.value.table);
  if (!at.ok) return at;
  if (at.value.whole.membersOnly === true) return refuse("not_a_session");
  const { of } = at.value;
  return of === null ? measureRefused({ reason: "not_acts" }) : accept({ by: endedBy(of), columns: columnsAt(of) });
}

export async function tellsRun(
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<ToldBy, "arguments_malformed" | "calculation_unknown" | "not_a_session", OffendingItems>> {
  const args = parseTells(given);
  if (!args.ok) return args;
  const read = toldBy(state, ctx, args.value.calculation);
  if (!read.ok) return read;
  return read.value.kept ? refuse("not_a_session") : accept(read.value.told);
}

export function measureFor(
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
  by: string | null,
): Outcome<MeasureRead, "calculation_unknown" | NotAMeasure | MeasureRefused, OffendingItems> {
  const state = LikeCasesState.of(likeCases);
  const read = overCalculation(state, ctx, calculation);
  if (!read.ok) return read;
  const { over } = read.value;
  return over === null ? refuse("not_a_measure") : readOver(state, ctx, over, by);
}
