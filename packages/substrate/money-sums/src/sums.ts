// The summation rule: facts are summed only within one kind, phase or stage, basis, currency and period (periods equal,
// never one containing another), each differing axis named with its values; and two readings reconciled by naming each
// dimension that differs; a fact whose period is undetermined is never counted in a period, nor left out silently: the
// answer is undetermined, naming it. Money computes a sum only where a reader of its own needs one, and never stores
// it. Every row given here has had its period read afresh (`rowNow`).
import { add, addDecimals, compareDecimals, type Figure, figureReading, relate, sumRule } from "@civicsmith/found-calc";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import type {
  AccountingPeriod,
  MoneyFactId,
  Party,
  ReconcileDimension,
  Reconciled,
  SumAxis,
  Summable,
} from "../contract.ts";
import { figureOf } from "./facts.ts";
import { rowUndetermined } from "./period.ts";
import { json, text } from "./shapes.ts";

/** An axis's value on a fact's row, compared as text: a period by the span it covers. */
function axisValue(row: Row, axis: SumAxis): string {
  if (axis === "period") return `${String(row.period_start)}/${String(row.period_end)}`;
  if (axis === "stage") return row.stage === null ? "" : text(row.stage);
  return text(row[axis]);
}

/** An axis's value as shown: a period as its value, with its fiscal label where it has one. */
function axisShown(row: Row, axis: SumAxis): string {
  if (axis !== "period") return axisValue(row, axis);
  const held = json<AccountingPeriod>(row.period);
  const value = held.period?.value ?? "undetermined";
  return held.fiscal === null ? value : `${held.fiscal.label} (${value})`;
}

const AXES: readonly SumAxis[] = ["kind", "phase", "stage", "basis", "currency", "period"];

/** Whether the facts may be summed: each axis whose values differ, with the values found (one shown per span), the
 *  periods compared among the facts whose period is placed; else undetermined, naming the facts whose period is
 *  undetermined; else yes, with the transfers between funds among them flagged. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:rja616 — Transfers between funds are flagged when amounts are summed across a whole city
// canon:8ghvb1 — Undetermined is a first-class answer
export function summableOf(rows: readonly Row[]): Summable {
  const differs: { axis: SumAxis; values: string[] }[] = [];
  const undetermined = rows.filter(rowUndetermined);
  for (const axis of AXES) {
    const seen = new Map<string, string>();
    for (const row of rows) {
      if (axis === "period" && rowUndetermined(row)) continue;
      if (!seen.has(axisValue(row, axis))) seen.set(axisValue(row, axis), axisShown(row, axis));
    }
    if (seen.size > 1) differs.push({ axis, values: [...seen.values()] });
  }
  if (differs.length > 0) return { summable: false, differs };
  if (undetermined.length > 0)
    return { summable: "undetermined", periodUndetermined: undetermined.map((row) => text(row.id) as MoneyFactId) };
  const transfersBetweenFunds = rows
    .filter((row) => {
      if (row.kind !== "transfer") return false;
      const payer = json<Party>(row.payer);
      const payee = json<Party>(row.payee);
      return payer.stated && payee.stated && payer.fund !== null && payee.fund !== null;
    })
    .map((row) => text(row.id) as MoneyFactId);
  return { summable: true, transfersBetweenFunds };
}

/** Why facts have no sum: none is held, a fact's period is undetermined, they differ on an axis, or their figures
 *  can't be added. */
export type SumRefused =
  | "no_fact_held"
  | "period_undetermined"
  | (typeof sumRule)[number][1]
  | Extract<ReturnType<typeof add>, { readonly ok: false }>["code"];

/** The sum's code `found/calc` names for the first axis the rule refuses on. */
const codeOf = (axis: SumAxis) => sumRule.find(([field]) => field === axis)?.[1] ?? "sum_mixed_kind";

/** The facts' sum under the summation rule, or the rule's refusal naming the first axis that differs, or
 *  `period_undetermined` where a fact's period is undetermined; no fact has no sum, never zero. Exact decimals throughout; a rounded figure widens the sum into a range where half its unit no
 *  longer holds every reading. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export function sumOf(rows: readonly Row[]): Outcome<Figure, SumRefused> {
  if (rows.length === 0) return { ok: false, code: "no_fact_held" };
  const rule = summableOf(rows);
  if (rule.summable === "undetermined") return { ok: false, code: "period_undetermined" };
  if (!rule.summable) return { ok: false, code: codeOf(rule.differs[0]?.axis ?? "kind") };
  let total: Figure | null = null;
  for (const row of rows) {
    const figure = figureOf(row);
    const { asRead: _read, ...bare } = figure;
    const next: ReturnType<typeof add> = total === null ? (bare as Figure) : add(total, bare as Figure);
    if ("ok" in next && next.ok === false) return { ok: false, code: next.code };
    total = next as Figure;
  }
  return total === null ? { ok: false, code: "no_fact_held" } : { ok: true, value: total };
}

/** A party's ends as shown: the entity, fund or account named, else the words written, else "not stated". */
function sideShown(party: Party): string {
  if (!party.stated) return "not_stated";
  return party.entity ?? party.fund ?? party.account ?? party.asWritten ?? party.identifier?.value ?? "not_stated";
}

/** A figure as reconciling reads it: an approximate one ("about $2 million") stands, as a rounded one does, for half a
 *  unit of its last stated digit either side, so it is equal within its precision to what lies there and to nothing
 *  else. */
// canon:vg7kd8 — Amounts at different precision are not a contradiction
const loose = (figure: Figure): Figure => {
  const { asRead: _read, ...bare } = figure;
  return bare.precision === "approximate" ? { ...bare, precision: "rounded" } : (bare as Figure);
};

/** Whether two figures are stated at the same precision: stated alike (exact, rounded, approximate or a range, as
 *  `found/calc` reads them), and the intervals they may stand for (an approximate one read as rounded) equally wide,
 *  so two exact figures, or two rounded to the same unit, are; an approximate figure and a rounded one are not, nor a
 *  range and a single figure, whatever their widths. A figure `found/calc` cannot read stands at no precision another
 *  shares. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
function samePrecision(a: Figure, b: Figure): boolean {
  if (a.precision !== b.precision) return false;
  const ra = figureReading(loose(a));
  const rb = figureReading(loose(b));
  if (!ra.ok || !rb.ok) return false;
  return compareDecimals(addDecimals(ra.hi, rb.lo), addDecimals(rb.hi, ra.lo)) === 0;
}

/** Two readings set side by side: consistent where every dimension agrees and the figures are equal or equal within
 *  the coarser one's precision (their readings overlap); otherwise each dimension that differs with the value on each
 *  side, periods compared only where both are placed; where none differs but a period is undetermined, undetermined,
 *  naming the readings whose period is. Figures that differ beyond the coarser one's precision are named `amount` where both are stated at the same
 *  precision, else `rounding`, with each figure as printed. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
// canon:hbjsae — Differing readings are reconciled by naming the dimension that differs, and no event is created to join them
// canon:vg7kd8 — Amounts at different precision are not a contradiction
// canon:n8e337 — Two readings that disagree are answered with why
// canon:8ghvb1 — Undetermined is a first-class answer
export function reconciled(a: Row, b: Row): Reconciled {
  const differs: { dimension: ReconcileDimension; a: string; b: string }[] = [];
  const undetermined = [...new Set([a, b].filter(rowUndetermined).map((row) => text(row.id) as MoneyFactId))];
  for (const axis of ["basis", "period", "kind", "phase", "stage", "currency"] as const)
    if (!(axis === "period" && undetermined.length > 0) && axisValue(a, axis) !== axisValue(b, axis))
      differs.push({ dimension: axis, a: axisShown(a, axis), b: axisShown(b, axis) });
  const ends = (row: Row) => `${sideShown(json<Party>(row.payer))} > ${sideShown(json<Party>(row.payee))}`;
  if (ends(a) !== ends(b)) differs.push({ dimension: "parties", a: ends(a), b: ends(b) });
  if (a.currency === b.currency) {
    const fa = figureOf(a);
    const fb = figureOf(b);
    const related = relate(loose(fa), loose(fb));
    const within =
      related === "equal" || (typeof related === "object" && "why" in related && related.why === "readings_overlap");
    if (!within)
      differs.push({
        dimension: samePrecision(fa, fb) ? "amount" : "rounding",
        a: fa.asRead ?? fa.precision,
        b: fb.asRead ?? fb.precision,
      });
  }
  if (differs.length > 0) return { consistent: false, differs };
  return undetermined.length > 0
    ? { consistent: "undetermined", periodUndetermined: undetermined }
    : { consistent: true };
}
