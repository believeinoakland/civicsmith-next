// A calculation as a case carries it: with its inputs as computed over, what its evaluation read besides them, and what
// a workbook's cells are tied to, so that whoever holds the case can make it again.
import type { TableInput } from "@civicsmith/found-calc";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CalculationForCase, ComputedOver, ComputedRow, EvaluationSettings } from "../contract.ts";
import { calculationOf, movedFor } from "./calculations.ts";
import { chosenHeld } from "./chosen.ts";
import { CALCULATION_ID } from "./declare.ts";
import { heldAs, heldOrNone } from "./held.ts";
import { bindInput, calculationRow, inputsHeld, THRESHOLD_NAME } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import { type EvaluationRead, keptRows } from "./settings.ts";
import type { AnalysisState } from "./state.ts";
import { withUnfound } from "./unfound.ts";
import { workbookForCase } from "./workbooks.ts";

/** A workbook's formulas are read by its own engine, never by a recipe's steps, so nothing here read anything else. */
const NOTHING_READ: EvaluationSettings = { people: [], businessDays: null, week: null, fiscalYears: [], spaces: [] };

/** A bound input as a case carries it. */
const computedOver = (name: string, bound: TableInput | object): ComputedOver =>
  "fields" in bound
    ? { name, table: { fields: bound.fields, rows: bound.rows as readonly ComputedRow[] } }
    : { name, figure: bound as Extract<ComputedOver, { figure: unknown }>["figure"] };

/** Answers a calculation the call may see whole with everything needed to make it again, said to be stale where an
 *  input no longer reads as it was computed over, whether the background has marked it yet or not, and no more once it reads
 *  so again, though its mark stands until the next pass. */
// canon:fp4kz9 — What the case file holds
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function calculationForCaseRun(
  state: AnalysisState,
  ctx: CallContext,
  id: unknown,
): Outcome<CalculationForCase, "calculation_unknown" | "calculation_stale"> {
  const parsed = parseId(CALCULATION_ID, id);
  const row = parsed.ok ? calculationRow(state, ctx, parsed.value) : null;
  if (row === null) return refuse("calculation_unknown");
  // What the call alone is told went is no part of what a case carries, nor is what a limit's passage was found to have.
  const { targetInText: _, targetRemoved: __, figuresRemoved: ___, ...held } = calculationOf(state, ctx, row);
  // Whoever keeps this with a case asks after how it reads too, and not by `standingMark` alone, which a mark that comes to
  // hold again doesn't move.
  const moved = movedFor(state, ctx, row) ? { ...held, status: "stale" as const } : held;
  const calculation = withUnfound(state, ctx, moved);
  if (row.workbook !== null)
    return accept({ calculation, settings: NOTHING_READ, ...workbookForCase(state, ctx, held.id) });
  const read = heldOrNone<EvaluationRead>(state, heldAs.read(held.id));
  if (read === null) return refuse("calculation_stale");
  const { settings, threshold, fields, judged } = read;
  // Of one made before the readings of its identifiers were kept, nothing says how they were read.
  if (settings.spaces.some(({ readings }) => readings === undefined)) return refuse("calculation_stale");
  const computed = inputsHeld(state, held.id).filter(({ name }) => !judged?.out.includes(name));
  const inputs = computed.map((input): ComputedOver => {
    const { name } = input;
    const kept = fields[name];
    if (kept !== undefined) return { name, table: { fields: kept, rows: keptRows(state, held.id, name) } };
    const one = bindInput(state, ctx, input, chosenHeld(row), "all");
    if (typeof one === "string") throw new TypeError("analysis: an input of a calculation seen was not read");
    return computedOver(name, one.bound);
  });
  if (threshold !== null) inputs.push(computedOver(THRESHOLD_NAME, threshold));
  // One made before weeks and fiscal years were kept read neither.
  return accept({ calculation, inputs, settings: { ...NOTHING_READ, ...settings }, workbook: null });
}
