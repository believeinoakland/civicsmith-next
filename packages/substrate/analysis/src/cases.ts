// A calculation as a case carries it: every input's rows or figure exactly as computed over, what the evaluation read
// besides them, and, for a workbook, what its cells are tied to and what recomputing it found.
import type { Figure, TableInput } from "@civicsmith/found-calc";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { AsJson } from "@civicsmith/substrate-entities";
import type {
  CalculationForCase,
  CalculationStale,
  CalculationUnknown,
  ComputedOver,
  ComputedRow,
  Input,
  Recompute,
  WorkbookForCase,
} from "../contract.ts";
import { calculationOf } from "./calculations.ts";
import { bindInput, calculationRow, THRESHOLD_NAME } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import type { HeldSettings } from "./settings.ts";
import { json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { RECOMPUTE } from "./tables.ts";
import { bindingsOf, comparisonsOf, type Envelope, workbookRow } from "./workbooks.ts";

/** A bound input as data: a table's fields and rows, or a figure. */
const overOf = (name: string, bound: TableInput | Figure): ComputedOver =>
  "fields" in bound
    ? { name, table: { fields: bound.fields, rows: bound.rows as readonly ComputedRow[] } }
    : { name, figure: bound as AsJson<Figure> };

/** Answers a calculation as a case carries it, under the call's sight; refused where an input no longer reads as it was
 *  computed over, since what a reader would be given could not give the results. */
// canon:fp4kz9 — What the case file holds
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function forCaseRun(
  state: AnalysisState,
  ctx: CallContext,
  id: unknown,
): Outcome<CalculationForCase, CalculationUnknown | CalculationStale> {
  const row = typeof id === "string" ? calculationRow(state, ctx, id) : null;
  if (row === null) return refuse("calculation_unknown");
  const { threshold, ...settings } = json<HeldSettings>(row.settings);
  const inputs: ComputedOver[] = [];
  for (const input of json<readonly Input[]>(row.inputs)) {
    const one = bindInput(state, ctx, input.ref);
    if (typeof one === "string" || one.fingerprint !== input.fingerprint) return refuse("calculation_stale");
    inputs.push(overOf(input.name, one.bound));
  }
  if (threshold !== null) inputs.push({ name: THRESHOLD_NAME, figure: threshold });
  const calculation = calculationOf(state, ctx, row);
  const held = workbookRow(state, ctx, text(row.id));
  if (held === null) return accept({ calculation, inputs, settings, workbook: null });

  const standing = bindingsOf(state, text(row.id)).filter((one) => one.withdrawn === null);
  const compared = new Map(
    comparisonsOf(state, json<Envelope>(held.book.envelope), standing).map((one) => [one.binding, one]),
  );
  const carried = new Map<string, ComputedOver>();
  const bindings = standing.map(({ id: binding, sheet, range, source }): WorkbookForCase["bindings"][number] => {
    const input = "table" in source ? source.table : binding;
    if ("figure" in source) carried.set(input, { name: input, figure: source.figure });
    else if (!carried.has(input)) {
      const bound = bindInput(state, ctx, { table: source.table });
      if (typeof bound === "string") throw new TypeError("analysis: a binding's table the call sees was not read");
      carried.set(input, overOf(input, bound.bound));
    }
    const { agree, differ } = compared.get(binding) as { readonly agree: number; readonly differ: number };
    const of = "table" in source ? { range: source.range, cites: null } : { range: null, cites: source.cites };
    return { binding, sheet, range, source: { input, ...of }, agree, differ };
  });
  const [latest] = state.rows(
    sql`SELECT recompute FROM ${RECOMPUTE} WHERE calculation = ${text(row.id)} ORDER BY seq DESC LIMIT 1`,
  );
  const workbook: WorkbookForCase = {
    capture: text(held.book.capture) as Sha256Hex,
    document: text(held.book.document) as WorkbookForCase["document"],
    bindings,
    recompute: latest === undefined ? null : json<Recompute>(latest.recompute),
  };
  return accept({ calculation, inputs: [...inputs, ...carried.values()], settings, workbook });
}
