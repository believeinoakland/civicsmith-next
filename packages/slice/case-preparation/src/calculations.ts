// The calculations a case's findings come to rest on, each with all it needs to be made again: its inputs as the case
// carries them, what it was evaluated under, and what the recipe gives over those very bytes now.
import { type EvaluateOptions, evaluate, type Figure, type TableInput } from "@civicsmith/found-calc";
import type { Weekday } from "@civicsmith/found-civil-time";
import { recognize } from "@civicsmith/found-id-spaces";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type CalculationInput,
  type CalculationSettings,
  type CaseCalculation,
  type CaseMoment,
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  type WorkbookCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-document";
import { tellsCovered } from "@civicsmith/slice-content";
import { type CalculationForCase, readWorkbook, type Workbook } from "@civicsmith/substrate-analysis";
import type { CalculationIn } from "./gather.ts";
import type { Stated } from "./materials.ts";
import type { PreparingState } from "./state.ts";
import { WORKBOOK_QUESTION } from "./wording.ts";

export type CalculationsIn = {
  readonly state: PreparingState;
  readonly ctx: CallContext;
  readonly stated: ReadonlyMap<Id<string>, Stated>;
  readonly moment: (at: Instant) => CaseMoment;
  /** The publisher's words on each that differs, by its id. */
  readonly disclosed: ReadonlyMap<string, string>;
};
export type CalculationStated = {
  readonly calculation: CaseCalculation;
  /** The bytes of each input the case carries, by their digest, and the readings of its identifiers. */
  readonly files: ReadonlyMap<Sha256Hex, string>;
  readonly noteBy: Actor | null;
};

/** The calculations, by their id; and those that can't be stated, whose record can't be read or no longer reads as it
 *  was computed over. */
export async function calculationsOf(
  on: CalculationsIn,
  calculations: Iterable<CalculationIn>,
): Promise<{ readonly stated: readonly CalculationStated[]; readonly unread: readonly Id<"CALC">[] }> {
  const stated: CalculationStated[] = [];
  const unread: Id<"CALC">[] = [];
  for (const one of calculations) {
    const made = one.held === null ? null : await statedOf(on, one, one.held);
    if (made === null) unread.push(one.id);
    else stated.push(made);
  }
  return { stated: stated.sort((a, b) => (a.calculation.calculation < b.calculation.calculation ? -1 : 1)), unread };
}

async function statedOf(
  on: CalculationsIn,
  one: CalculationIn,
  held: CalculationForCase,
): Promise<CalculationStated | null> {
  const files = new Map<Sha256Hex, string>();
  const inputs: CalculationInput[] = [];
  for (const over of held.inputs) {
    const documents = one.readFrom.get(over.name);
    // Where it was read from can't be told, so nobody could say whether the case may carry it.
    if (documents === undefined || documents === null) return null;
    const input = ("table" in over ? { fields: over.table.fields, rows: over.table.rows } : over.figure) as
      | TableInput
      | Figure;
    const text = writeCalculationInput(input);
    const from = documents.flatMap((document) => on.stated.get(document) ?? []);
    if (from.length < documents.length) return null;
    const withheld = from.find((source) => !mayCarry(on, source, text));
    const common = {
      name: over.name,
      readFrom: [...new Set(from.map(({ material }) => material.sha256))],
      people: held.settings.people.includes(over.name),
    };
    if (withheld !== undefined) {
      inputs.push({
        ...common,
        is: "table" in over ? "table" : "figure",
        figure: null,
        sha256: null,
        carried: { notCarried: withheld.material.sha256 },
      });
      continue;
    }
    const digest = sha256(text);
    files.set(digest, text);
    inputs.push(
      "table" in over
        ? { ...common, is: "table", figure: null, sha256: digest, carried: true }
        : { ...common, is: "figure", figure: over.figure as Figure, sha256: digest, carried: true },
    );
  }
  return held.calculation.recipe === null ? workbookOf(on, held, inputs, files) : recipeOf(on, held, inputs, files);
}

/** Whether what was read from a document may stand in the case: it publishes nothing the document's own way of
 *  travelling keeps back. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
function mayCarry({ state }: CalculationsIn, { document, material: { travels } }: Stated, text: string): boolean {
  switch (travels.as) {
    case "whole":
    case "cleaned_copy":
      return true;
    case "photo_copy":
      return !travels.covered;
    case "covered_copy":
      return tellsCovered(state.given.contents, [{ document, copy: travels.copy }], [text])[0] === false;
    default:
      return false;
  }
}

function commonOf(on: CalculationsIn, { calculation }: CalculationForCase, inputs: readonly CalculationInput[]) {
  const { id, question, terms, period, kind, method } = calculation;
  return {
    calculation: id,
    question,
    terms,
    period,
    kind,
    inputs,
    method,
    disclosed: on.disclosed.get(id) ?? null,
  } as const;
}

// canon:s6dgdk — Checks other parts assign to publication run with these
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
function recipeOf(
  on: CalculationsIn,
  held: CalculationForCase,
  inputs: readonly CalculationInput[],
  files: Map<Sha256Hex, string>,
): CalculationStated | null {
  const { calculation } = held;
  const recipe = calculation.recipe as RecipeCalculation["recipe"];
  const readings = readingsOf(on, held);
  const areAllCarried = inputs.every(({ carried }) => carried === true);
  if (areAllCarried) for (const { text } of readings.values()) files.set(sha256(text), text);
  const settings: CalculationSettings = {
    calendar: calendarOf(held),
    identifiers: held.settings.spaces.map(({ space, profiles, version }) => ({
      space,
      version: `${profiles.join(", ")} (${version.slice(0, 16)})`,
      sha256: areAllCarried ? sha256(readings.get(space)?.text ?? "") : null,
    })),
  };
  const bindings = Object.fromEntries(
    held.inputs.map((over) => [
      over.name,
      ("table" in over ? { fields: over.table.fields, rows: over.table.rows } : over.figure) as TableInput | Figure,
    ]),
  );
  const partial = { inputs, settings } as RecipeCalculation;
  const options: EvaluateOptions = {
    ...evaluationOptions(partial, () => null),
    resolveId: (space, value) => readings.get(space)?.normals.get(value) ?? null,
  };
  const evaluation = evaluate(recipe, bindings, options);
  if (!evaluation.ok) return null;
  const results = calculationResults(evaluation);
  const { value } = calculation.results;
  const again: unknown = evaluation.result;
  const figureOf = (result: unknown): unknown =>
    typeof result === "object" && result !== null && "numerator" in result
      ? (result as unknown as { readonly value: unknown }).value
      : result;
  const isSame =
    "comparison" in value
      ? again === value.comparison
      : "rows" in value
        ? typeof again === "object" && again !== null && "fields" in again
        : canonicalJson(("figure" in value ? value.figure : value.undetermined) as JsonValue) ===
          canonicalJson(figureOf(again) as JsonValue);
  const isOfMoney =
    calculation.inputs.some(({ ref }) => "moneyFacts" in ref) ||
    calculation.results.apart.withdrawn > 0 ||
    calculation.results.transfersBetweenFunds;
  return {
    calculation: {
      ...commonOf(on, held, inputs),
      recomputed: calculation.status !== "differs" && isSame ? "agrees" : "differs",
      recipe,
      methodNote: calculation.methodNote,
      settings,
      // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
      moneyFacts: isOfMoney
        ? { withdrawn: calculation.results.apart.withdrawn, transfers: calculation.results.transfersBetweenFunds }
        : null,
      results,
      resultKey: calculationKey(recipe, inputs, calculation.method),
      workbook: null,
    } as RecipeCalculation,
    files,
    noteBy: calculation.methodNote === null ? null : calculation.by,
  };
}

function calendarOf({ settings }: CalculationForCase): CalculationSettings["calendar"] {
  const days = settings.businessDays;
  if (days === null || days.weekend === null) return null;
  const unsettled = new Set(days.unsettled.map(({ year }) => year));
  const years: { readonly year: number; readonly closed: readonly string[] }[] = [];
  if (days.from !== null && days.to !== null)
    for (let year = days.from; year <= days.to; year += 1)
      if (!unsettled.has(year))
        years.push({
          year,
          closed: days.closures
            .map(({ day }) => day)
            .filter((day) => day.startsWith(`${String(year).padStart(4, "0")}-`)),
        });
  return { office: days.office, weekend: days.weekend as readonly Weekday[], years };
}

/** How each identifier the tables hold is read in each space a join runs through: the form the recipe's engine is given
 *  and the table a case carries. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
function readingsOf(on: CalculationsIn, held: CalculationForCase) {
  const jurisdiction = on.state.given.jurisdiction();
  const written = new Set<string>();
  if (held.settings.spaces.length > 0)
    for (const over of held.inputs)
      if ("table" in over)
        for (const row of over.table.rows)
          for (const cell of Object.values(row)) if (typeof cell === "string" && cell !== "") written.add(cell);
  return new Map(
    held.settings.spaces.map(({ space }) => {
      const normals = new Map<string, string>();
      for (const value of [...written].sort()) {
        const known = recognize(jurisdiction, space as Parameters<typeof recognize>[1], value);
        if (known !== null) normals.set(value, canonicalJson([known.form, known.kind ?? null, known.normal]));
      }
      const table: TableInput = {
        fields: ["written", "normal"].map((name) => ({ name, type: "string" as const })),
        rows: [...normals].map(([value, normal]) => ({ written: value, normal })),
      };
      return [space, { normals, text: writeCalculationInput(table) }] as const;
    }),
  );
}

/** A member's workbook, whose copy travels as the document it was captured as does. The record doesn't say which of its
 *  cells its results are read from, so the case names none, which the format's own check then refuses. */
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
async function workbookOf(
  on: CalculationsIn,
  held: CalculationForCase,
  inputs: readonly CalculationInput[],
  files: ReadonlyMap<Sha256Hex, string>,
): Promise<CalculationStated | null> {
  const { workbook, calculation } = held;
  const read = await call(on.state.given.ops, on.ctx, readWorkbook, { calculation: calculation.id } as never);
  const file = workbook === null ? undefined : on.stated.get(workbook.document);
  if (workbook === null || !read.ok || file === undefined) return null;
  const { methodNotes, checks } = read.value as Workbook;
  const note = methodNotes.at(-1) ?? null;
  const { travels } = file.material;
  const copy = "copy" in travels ? travels.copy : file.material.sha256;
  const areBound = workbook.bindings.length > 0;
  const { recompute } = workbook;
  const stated: WorkbookCalculation = {
    ...commonOf(on, held, inputs),
    question: calculation.question === "" ? WORKBOOK_QUESTION : calculation.question,
    recomputed: !areBound ? "unbound" : workbook.bindings.every(({ differ }) => differ === 0) ? "agrees" : "differs",
    recipe: null,
    methodNote:
      note === null
        ? null
        : { purpose: note.purpose, sources: note.sources, steps: note.steps, limitations: note.limitations },
    workbook: {
      copy,
      original: file.material.sha256,
      nothingToClean: travels.as === "cleaned_copy" && travels.nothingToClean,
      bindings: workbook.bindings.map(({ sheet, range, source, differ }) => ({
        sheet,
        range,
        input: source.input,
        inputRange: source.range,
        agreed: differ === 0,
      })),
      results: [],
      recompute:
        recompute === null || recompute.outcome === "not_recomputed_here" || recompute.engine === null
          ? {
              at: on.moment(recompute?.at ?? calculation.at),
              outcome: "not_recomputed_here",
              why: recompute?.why?.why ?? "no_worker",
            }
          : { at: on.moment(recompute.at), outcome: recompute.outcome, engine: recompute.engine },
      // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
      checks: checks.map(({ outcome, at }) => ({ outcome, at: on.moment(at) })),
    },
  } as WorkbookCalculation;
  return { calculation: stated, files, noteBy: note?.by ?? null };
}
