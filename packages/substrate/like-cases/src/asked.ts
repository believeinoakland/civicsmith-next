// What a measure is asked of: one from outside, held against its table; and one read back out of a calculation.
import type { Recipe } from "@civicsmith/found-calc";
import { type DateTime, localDay, parseEdtf } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type CalculationForCase, calculationForCase } from "@civicsmith/substrate-analysis";
import {
  type ActsOfTable,
  actsOfTable,
  type FrozenOf,
  type TableKey,
  type TableWhole,
  tableWhole,
} from "@civicsmith/substrate-datasets";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { Measure, MeasureAsked, MeasureOf, MeasureRefused } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type Fault, isByEnding, isMeasureKind, judged, measureIn } from "./recipes.ts";
import { measureRefused } from "./refusals.ts";
import type { LikeCasesState } from "./state.ts";

// ---- the table ----

/** A frozen table of acts, with what its rows are of. */
export type ActsTable = { readonly whole: TableWhole; readonly acts: ActsOfTable; readonly frozen: FrozenOf };
/** A measure with the table it is of. */
export type Over = ActsTable & { readonly measure: Measure };

/** By what the acts of a table ended. */
export const endedBy = ({ acts }: ActsTable): "decision" | "state" => (acts.of === "uses" ? "decision" : "state");

const isKey = (value: string): value is TableKey => /^[0-9a-f]{64}$/.test(value);

/** The table of a key as the call sees it, and what its acts are, `null` for one that holds none. */
export function tableAt(
  state: LikeCasesState,
  ctx: CallContext,
  key: string,
): Outcome<{ readonly whole: TableWhole; readonly of: ActsTable | null }, "table_unknown"> {
  if (!isKey(key)) return refuse("table_unknown");
  const { datasets } = state.given;
  const whole = tableWhole(datasets, ctx, key);
  if (!whole.ok) return whole;
  const { frozen } = whole.value.table;
  const acts = frozen === null ? null : actsOfTable(datasets, ctx, key);
  if (acts === null || !acts.ok || frozen === null) return accept({ whole: whole.value, of: null });
  return accept({ whole: whole.value, of: { whole: whole.value, acts: acts.value, frozen } });
}

/** The columns of a table by which a measure may be asked. */
export const columnsAt = ({ acts, whole }: ActsTable) => [
  ...acts.columns.map(({ column, called, ofPeople }) => ({ column, called, ofPeople })),
  ...whole.table.columns
    .filter(({ name }) => name === "reason")
    .map(({ name, ofPeople }) => ({ column: name, called: null, ofPeople: ofPeople === true })),
];

/** Whether the words of a column of the table are of people. */
export const isOfPeople = (table: ActsTable, column: string): boolean =>
  columnsAt(table).some((one) => one.column === column && one.ofPeople);

// ---- from outside ----

type Loose = { readonly [key: string]: unknown };
const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const has = (value: Loose, keys: readonly string[]): boolean =>
  Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const areTexts = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every(isText);

function measuresGiven(value: unknown): MeasureOf | null {
  if (!isObject(value) || typeof value.kind !== "string" || !isMeasureKind(value.kind)) return null;
  const { kind, ended, alike, day } = value;
  switch (kind) {
    case "outcome_share":
      return has(value, ["kind", "ended"]) && areTexts(ended) ? { kind, ended } : null;
    case "consistency":
      return has(value, ["kind", "alike"]) && areTexts(alike) ? { kind, alike } : null;
    case "before_after":
      return has(value, ["kind", "ended", "day"]) && areTexts(ended) && isText(day) ? { kind, ended, day } : null;
    case "reasons_missing":
    case "reasons_repeated":
    case "waiver_share":
      return has(value, ["kind"]) ? { kind } : null;
    default:
      return null;
  }
}

/** What is asked, where every part of it is of its type. */
export function askedGiven(
  value: unknown,
): { readonly table: string; readonly asked: Omit<MeasureAsked, "table"> } | null {
  if (!isObject(value) || !has(value, ["table", "measures", "within"])) return null;
  const { table, within } = value;
  const measures = measuresGiven(value.measures);
  if (typeof table !== "string" || measures === null || !Array.isArray(within)) return null;
  const values = within.flatMap((one: unknown) =>
    isObject(one) && has(one, ["column", "value"]) && isText(one.column) && isText(one.value)
      ? [{ column: one.column, value: one.value }]
      : [],
  );
  return values.length === within.length ? { table, asked: { measures, within: values } } : null;
}

/** What is asked of a table as the measure it is, or why it can't be. */
function measureOver(asked: Omit<MeasureAsked, "table">, table: ActsTable): Measure | Fault {
  const { kind } = asked.measures;
  if (kind === "waiver_share" && table.acts.of !== "uses") return { reason: "waivers_of_duty" };
  const by = isByEnding(kind) ? endedBy(table) : null;
  return judged(
    { ...asked, by },
    columnsAt(table).map(({ column }) => column),
  );
}

/** Takes what is asked, unchecked, and answers the measure over its table. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function overAsked(
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
): Outcome<Over, "arguments_malformed" | "table_unknown" | "not_a_session" | MeasureRefused, OffendingItems> {
  const read = askedGiven(given);
  if (read === null) return refuse("arguments_malformed");
  const at = tableAt(state, ctx, read.table);
  if (!at.ok) return at;
  // Why a measure can't be asked tells the table's columns.
  if (at.value.whole.membersOnly === true) return refuse("not_a_session");
  if (at.value.of === null) return measureRefused({ reason: "not_acts" });
  const measure = measureOver(read.asked, at.value.of);
  return "reason" in measure ? measureRefused(measure) : accept({ ...at.value.of, measure });
}

// ---- out of a calculation ----

/** A calculation of the call's, with all it was made of; one that nothing can be made again of is none. */
export function calculationAt(
  state: LikeCasesState,
  ctx: CallContext,
  id: string,
): Outcome<CalculationForCase, "calculation_unknown"> {
  const read = calculationForCase(state.given.analysis, ctx, id);
  return read.ok ? read : refuse("calculation_unknown");
}

/** The measure that a calculation is, over its table; or that it is none. */
export function measureOf(
  state: LikeCasesState,
  ctx: CallContext,
  { calculation }: Pick<CalculationForCase, "calculation">,
): Over | null {
  const { recipe, kind, inputs } = calculation;
  const [input, ...more] = inputs;
  if (recipe === null || kind === null || input === undefined || more.length > 0 || !("table" in input.ref))
    return null;
  const read = measureIn(recipe as unknown as Recipe, kind);
  const at = tableAt(state, ctx, input.ref.table);
  if (read === null || !at.ok || at.value.of === null) return null;
  // A measure of the other kind of table, or by a column that this one hasn't, is none of it.
  const measure = measureOver(read, at.value.of);
  return "reason" in measure || measure.by !== read.by ? null : { ...at.value.of, measure };
}

/** Whether the words of a table that a calculation was made of are kept from the call. */
function isKept(state: LikeCasesState, ctx: CallContext, { calculation }: Pick<CalculationForCase, "calculation">) {
  return calculation.inputs.some(({ ref }) => {
    const whole = "table" in ref ? tableWhole(state.given.datasets, ctx, ref.table) : null;
    return whole?.ok === true && whole.value.membersOnly === true;
  });
}

/** Takes a calculation, and answers the measure it is, `null` where it is none; and whether what it was made of is kept
 *  from the call, which then isn't told either that it is no measure, its recipe being kept too. */
export function overCalculation(
  state: LikeCasesState,
  ctx: CallContext,
  id: string,
): Outcome<{ readonly over: Over | null; readonly kept: boolean }, "calculation_unknown"> {
  const read = calculationAt(state, ctx, id);
  if (!read.ok) return read;
  return accept({ over: measureOf(state, ctx, read.value), kept: isKept(state, ctx, read.value) });
}

// ---- its period ----

/** The first and the last day that a cell's date may be. */
function daysIn(date: string): readonly [string | null, string | null] {
  const band = parseEdtf(date);
  return "refused" in band ? [null, null] : [band.earliest, band.latest];
}

/** The days a table was frozen for; an end left open is the first or the last day that a row has, and else that of the
 *  freezing. */
export function periodOf({ whole, frozen }: ActsTable, zone: string): AsJson<DateTime> {
  const at = whole.table.columns.findIndex(({ name }) => name === "date");
  const isOpen = frozen.from === null || frozen.to === null;
  const days = isOpen ? whole.rows().flatMap(({ cells }) => [daysIn(cells[at] ?? "")]) : [];
  const [first, last] = [0, 1].map((end) => days.flatMap((one) => one[end as 0 | 1] ?? []).sort());
  const made = localDay(whole.table.at, zone);
  const frozenOn = typeof made === "string" ? made : whole.table.at.slice(0, 10);
  const from = frozen.from ?? first?.[0] ?? frozen.to ?? frozenOn;
  const to = frozen.to ?? last?.at(-1) ?? frozen.from ?? frozenOn;
  return from >= to
    ? { value: frozen.from ?? to, precision: "day", zone }
    : { value: `${from}/${to}`, precision: "edtf", zone };
}
