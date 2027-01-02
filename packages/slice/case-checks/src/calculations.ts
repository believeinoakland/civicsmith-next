// The calculations a case rests on, as it states each: everything a stranger needs to make it again, but for an input
// that would publish what the case does not. Each is made again here, from what the case states and by the same
// functions a stranger uses, so that what it says of that is what they find.

import { type Evaluation, evaluate, type Figure, type TableInput } from "@civicsmith/found-calc";
import { ADDRESS_LEFT_OUT, PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { Wanted } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  type CalculationInput,
  type CalculationResults,
  type CalculationSettings,
  COVERED_MARK,
  calculationKey,
  calculationResults,
  evaluationOptions,
  type FigureTold,
  type RecipeCalculation,
  type WorkbookCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import { coveredText } from "@civicsmith/slice-renditions";
import {
  type CalculationForCase,
  type ComputedOver,
  calculationForCase,
  calculationRemoved,
  type EvaluationSettings,
  type GradeFacts,
  type Recompute,
  readWorkbook,
  standingMark,
  type TypedInText,
} from "@civicsmith/substrate-analysis";
import { whatItTells } from "@civicsmith/substrate-like-cases";
import { factOf, type MoneyFact } from "@civicsmith/substrate-money";
import { normOf } from "@civicsmith/substrate-norms";
import { citeKey, type Making } from "./making.ts";
import { calculationGraded, calculationIn } from "./once.ts";
import { isOfPeopleList } from "./people-list.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

type Calculation = Id<"CALC">;
type Held = CalculationForCase["calculation"];
type Unstated = Extract<Wanted, { readonly want: "calculation_stated" }>["why"];
type Over = TableInput | Figure;

/** Every calculation of the case, or `null` where one can't be stated. */
// canon:fp4kz9 — What the case file holds
export async function calculationsStated(making: Making): Promise<CaseDocument["calculations"] | null> {
  const stated: CaseDocument["calculations"][number][] = [];
  let isWhole = true;
  for (const { calculation } of making.reach.calculations) {
    const one = await calculationStated(making, calculation);
    if (one === null) isWhole = false;
    else stated.push(one);
  }
  return isWhole ? stated : null;
}

async function calculationStated(
  making: Making,
  id: Calculation,
): Promise<CaseDocument["calculations"][number] | null> {
  const { analysis, likeCases } = making.state.given;
  const read = calculationIn(making.state, { of: making.ctx }, id);
  const graded = calculationGraded(making.state, { of: making.ctx }, id);
  if (!read.ok || graded === null) return null;
  // A table of acts would travel itself, with acts and people that no rule here lets a case tell of yet; and events that
  // somebody picked say nothing of how an office acts.
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
  const goesBy = whatItTells(likeCases, making.ctx, id);
  if (!goesBy.ok || goesBy.value.ofActs) return wantedStated(making, id, "acts_table");
  if (isOfPeopleList(making, id)) return wantedStated(making, id, "people_list");
  const { calculation, inputs: given, settings: under } = read.value;
  // What a case is given has nothing of what went, so its owner is told of it apart.
  making.restsOnLeft({ calculation: id }, calculationRemoved(analysis, making.ctx, id));
  const recipe = calculation.recipe as RecipeCalculation["recipe"] | null;
  const over = new Map(given.map((input) => [input.name, overOf(input)]));
  const documents = new Map(graded.rests.map((one) => [one.name, one.documents]));
  const inputs: CalculationInput[] = [];
  for (const [name, value] of over) {
    const from = (documents.get(name) ?? []) as readonly Id<string>[];
    if (from.some((document) => making.stated(document) === null)) return null;
    const entered = typedIn(calculation, name) ?? limitEntered(making, calculation, name);
    inputs.push(inputStated(making, { name, over: value, people: under.people.includes(name), entered }, from));
  }
  if (recipe === null) return workbookStated(making, read.value, inputs, graded.inputs);
  const isCarried = inputs.every(({ carried }) => carried === true);
  const readings = new Map(under.spaces.map((space) => [space.space, readingsTable(space.readings)]));
  const settings = settingsStated(under, readings);
  const results = resultsStated({ calculation, recipe, inputs, settings, over, readings });
  if (results === null) return wantedStated(making, id, "kept_in_part");

  rested(making, calculation, inputs);
  if (isCarried)
    for (const { sha256: digest } of settings.identifiers)
      if (digest !== null) making.files.push({ sha256: digest, calculation: id, is: "readings" });
  if (calculation.methodNote !== null) making.notes.push({ calculation: id, by: calculation.by });

  const { counts, population, definition, measuresOn, figures: chosen } = calculation.terms;
  const { figures, transfersBetweenFunds: transfers, apart } = calculation.results;
  const worked = new Set(calculation.inputs.flatMap(({ name, ref }) => ("calculation" in ref ? [name] : [])));
  const carries = new Set(inputs.flatMap(({ name, carried }) => (carried === true ? [name] : [])));
  return {
    calculation: id,
    question: calculation.question,
    terms: { counts, population, definition, measuresOn, ...(chosen === null ? {} : { figures: chosen }) },
    period: calculation.period,
    kind: calculation.kind,
    inputs,
    method: calculation.method,
    recomputed: results.agrees ? "agrees" : "differs",
    // No words let a recipe that doesn't come to the same into a case (`calculation_not_borne_out`).
    disclosed: null,
    ...(calculation.countsUnfound === true ? { countsUnfound: true } : {}),
    recipe,
    methodNote: calculation.methodNote,
    settings: {
      ...settings,
      identifiers: isCarried ? settings.identifiers : settings.identifiers.map((one) => ({ ...one, sha256: null })),
    },
    moneyFacts: isOverMoney(making, id) ? { withdrawn: apart.withdrawn, transfers } : null,
    results: results.stated,
    ...(figures === null
      ? {}
      : {
          // Of an input the case doesn't carry, one left out whole among them, no figure is listed.
          figures: figures.map((one) => ({
            ...one,
            ...(carries.has(one.input)
              ? {
                  listed: one.listed.map((figure) => ({ ...figure, ...enteredOf(making, figure) })),
                  leftOut: {
                    ...one.leftOut,
                    listed: one.leftOut.listed.map((figure) => ({ ...figure, ...enteredOf(making, figure) })),
                  },
                }
              : { listed: [], leftOut: { ...one.leftOut, listed: [] } }),
            ...(worked.has(one.input) ? { workedOut: true } : {}),
          })),
        }),
    resultKey: calculationKey(recipe, inputs, calculation.method),
    workbook: null,
  } as RecipeCalculation;
}

type Listed = NonNullable<Held["results"]["figures"]>[number]["listed"][number];
/** An amount's digits and currency, one the same as another however either was printed. */
const amountOf = ({ figure }: Pick<MoneyFact, "figure">): string => {
  const ends = "low" in figure ? [figure.low, figure.high] : [`${figure.sign === "-" ? "-" : ""}${figure.value}`];
  return canonicalJson([figure.currency ?? null, ...ends.map(Number)]);
};
/** What of a figure is a member's word and not its source's: of a money fact, its amount or its year or day where the
 *  words cited for it, or for the fact that it was read from, were read whole and have it not; and `null` where it can't
 *  be told whether they have it. Of several facts read one from another, only the last cites words. Nobody asked these
 *  after an amount or a year that the last hasn't, so nothing is said of a fact that differs from it; nor of a fact that
 *  the project's own sight lacks. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function enteredOf(making: Making, { of }: Listed): Pick<FigureTold, "amountEntered" | "periodEntered"> {
  let entered: Pick<FigureTold, "amountEntered" | "periodEntered"> = {};
  let own: MoneyFact | null = null;
  let at = of !== null && "fact" in of ? of.fact : null;
  while (at !== null) {
    const fact = factOf(making.state.given.money, making.ctx, at);
    if (!fact.ok) break;
    const { inText, source, period } = fact.value;
    own ??= fact.value;
    if (inText !== undefined && inText.amount !== true && amountOf(fact.value) === amountOf(own))
      entered = { ...entered, amountEntered: inText.amount === false ? true : null };
    if (
      inText !== undefined &&
      inText.period !== true &&
      canonicalJson(asJson(period)) === canonicalJson(asJson(own.period))
    )
      entered = { ...entered, periodEntered: inText.period === false ? true : null };
    at = "fact" in source ? source.fact : null;
  }
  return entered;
}

/** The same of a norm's limit that a recipe reads as its threshold: nothing of one that the words cited for it have. A case
 *  names no member's reading of it, so that one is told as what can't be told. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function limitEntered(making: Making, { threshold }: Held, name: string): TypedInText | undefined {
  if (name !== "threshold" || threshold === null || !("norm" in threshold)) return undefined;
  const norm = normOf(making.state.given.norms, making.ctx, threshold.norm);
  const found = norm.ok ? norm.value.targetInText : undefined;
  return found === false || found === null ? { amount: found } : undefined;
}
/** Whether the words cited for a figure that a member typed in have it, by the input's name; `undefined` of any other. A
 *  name may be any word, one that every object has among them. */
const typedIn = ({ inText = {} }: Held, name: string): TypedInText | undefined =>
  Object.hasOwn(inText, name) ? inText[name] : undefined;

/** Wants what a member can do so that a calculation can be stated. */
function wantedStated(making: Making, calculation: Calculation, why: Unstated): null {
  making.want({ want: "calculation_stated", calculation, why });
  return null;
}
/** Notes what any calculation stated brings: the files of its inputs, its place for a sentence that cites it, and how it
 *  stood. */
function rested(making: Making, { id, status }: Held, inputs: readonly CalculationInput[]): void {
  for (const { sha256: digest } of inputs)
    if (digest !== null) making.files.push({ sha256: digest, calculation: id, is: "input" });
  making.places.set(citeKey({ to: "calculation", calculation: id }), { to: "calculation", calculation: id });
  const mark = standingMark(making.state.given.analysis, id);
  const here = calculationHere(making.state, making.project, id);
  making.rests.calculations.push({ calculation: id, mark, stale: status === "stale", here });
}

/** The mark of how a calculation stands as the project's own sight reads it: its note, what its checks came to, whether it
 *  reads otherwise than it was computed over, and its workbook's bindings, notes and checks; `null` where that has no such one. By `standingMark`,
 *  which goes by the whole record, some time after, an input that only a paper not open to all the project moves would be
 *  told to its owners, and one that reads again as before wouldn't be. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function calculationHere(state: State, project: Id<string>, id: string): Sha256Hex | null {
  const read = calculationForCase(state.given.analysis, ownSightOfRules(state, project), id);
  if (!read.ok && read.code !== "calculation_stale") return null;
  const { calculation = null, workbook = null } = read.ok ? read.value : {};
  // The notes and checks of a workbook are told at once by its mark alone, and that an input reads otherwise by the status.
  const checks = workbook === null ? null : standingMark(state.given.analysis, id as Calculation, true);
  const stands = calculation === null ? read.ok : [calculation.status, calculation.methodNote, workbook, checks];
  return state.under(project, `calculation ${id} ${canonicalJson(asJson(stands))}`);
}

/** The publisher's words on a workbook that wasn't recomputed, or that nobody could wholly. */
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
const disclosedOf = (making: Making, id: Calculation): string | null =>
  making.asked.draft.parts.disclosures.words?.find(({ of }) => "calculation" in of && of.calculation === id)?.says ??
  null;

/** Whether a calculation was given money facts, by itself or through another it takes a result from. */
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
function isOverMoney(making: Making, id: Calculation, seen: readonly string[] = []): boolean {
  if (seen.includes(id)) return false;
  const read = calculationIn(making.state, { of: making.ctx }, id);
  return (
    read.ok &&
    read.value.calculation.inputs.some(
      ({ ref }) => "moneyFacts" in ref || ("calculation" in ref && isOverMoney(making, ref.calculation, [...seen, id])),
    )
  );
}

// ---- by a member's workbook ----

/** A calculation by a workbook, with the cells its results stand in; `null` where the file gives none, where nobody had
 *  it recomputed or its file couldn't be read then, or where no copy of it may travel whole: one in which something is
 *  covered tells less than the workbook does. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
async function workbookStated(
  making: Making,
  { calculation, workbook }: CalculationForCase,
  inputs: readonly CalculationInput[],
  grades: GradeFacts["inputs"],
): Promise<WorkbookCalculation | null> {
  const { id } = calculation;
  if (workbook === null) return null;
  const files = filesOf(making, workbook.document);
  const recompute = recomputeStated(making, workbook.recompute);
  const isEmpty = workbook.results.cells.length === 0;
  if (isEmpty) wantedStated(making, id, "no_result");
  if (recompute === null) wantedStated(making, id, "not_recomputed");
  // One that waits for its copy, or for somebody to look through it, is wanted as a document is.
  if (files === null && making.travelling.has(workbook.document)) wantedStated(making, id, "not_whole");
  const read = await call(making.state.given.ops, making.ctx, readWorkbook, { calculation: id });
  if (isEmpty || files === null || recompute === null || !read.ok) return null;

  rested(making, calculation, inputs);
  if (!files.nothingToClean) making.files.push({ sha256: files.copy, calculation: id, is: "workbook" });
  const note = read.value.methodNotes.at(-1);
  if (note !== undefined) making.notes.push({ calculation: id, by: note.by });
  const recomputed = grades.some(({ why }) => why === "testimony")
    ? "unbound"
    : workbook.bindings.some(({ differ }) => differ > 0)
      ? "differs"
      : "agrees";
  const { counts, population, definition, measuresOn } = calculation.terms;
  return {
    calculation: id,
    question: calculation.question,
    terms: { counts, population, definition, measuresOn },
    period: calculation.period,
    kind: calculation.kind,
    inputs,
    method: calculation.method,
    recomputed,
    disclosed: recomputed === "agrees" && recompute.outcome === "agrees" ? null : disclosedOf(making, id),
    ...(calculation.countsUnfound === true ? { countsUnfound: true } : {}),
    recipe: null,
    methodNote:
      note === undefined
        ? null
        : { purpose: note.purpose, sources: note.sources, steps: note.steps, limitations: note.limitations },
    workbook: {
      ...files,
      bindings: workbook.bindings.map(({ sheet, range, source, differ }) => ({
        sheet,
        range,
        input: source.input,
        inputRange: source.range,
        agreed: differ === 0,
      })),
      results: workbook.results.cells.map(({ sheet, cell, value }) => ({ sheet, cell, value })),
      recompute,
      checks: read.value.checks.map(({ outcome, at }) => ({ outcome, at: making.moment(at) })),
    },
  } as WorkbookCalculation;
}
type Carried = WorkbookCalculation["workbook"];
/** The workbook's file as the case has it: its cleaned copy, or the file itself where it travels whole. */
function filesOf(making: Making, document: Id<string>): Pick<Carried, "copy" | "original" | "nothingToClean"> | null {
  const [travels, original] = [making.travelling.get(document), making.stated(document)?.stated];
  if (original === undefined) return null;
  if (travels?.as === "whole") return { copy: original, original, nothingToClean: true };
  return travels?.as === "cleaned_copy"
    ? { copy: travels.copy, original, nothingToClean: travels.nothingToClean }
    : null;
}
/** What the last recompute of a workbook found. */
function recomputeStated(making: Making, last: Recompute | null): Carried["recompute"] | null {
  if (last === null) return null;
  const at = making.moment(last.at);
  if (last.outcome === "not_recomputed_here") {
    const why = last.why?.why;
    return why === undefined || why === "file_unread" ? null : { at, outcome: last.outcome, why };
  }
  if (last.engine === null) return null;
  const { name, version, agreement } = last.engine;
  return { at, outcome: last.outcome, engine: { name, version, agreement } };
}

// ---- its inputs ----

const overOf = (input: ComputedOver): Over =>
  "table" in input ? (input.table as unknown as TableInput) : (input.figure as Figure);

type Given = {
  readonly name: string;
  readonly over: Over;
  readonly people: boolean;
  readonly entered: TypedInText | undefined;
};
/** An input as the case states it. A table read from something of which the case doesn't show the rows is not carried,
 *  nor stated by its digest: it is named by what it was read from. */
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function inputStated(
  making: Making,
  { name, over, people, entered }: Given,
  documents: readonly Id<string>[],
): CalculationInput {
  const digestOf = (document: Id<string>) => making.stated(document)?.stated as Sha256Hex;
  const alike = { name, readFrom: [...new Set(documents.map(digestOf))], people };
  const digest = sha256(writeCalculationInput(over));
  if (!("fields" in over)) {
    const inText = entered === undefined ? {} : { inText: entered };
    return { ...alike, is: "figure", figure: over, sha256: digest, carried: true, ...inText };
  }
  const keeps = documents.find((document) => !showsRows(making, document, over));
  return keeps === undefined
    ? { ...alike, is: "table", figure: null, sha256: digest, carried: true }
    : { ...alike, is: "table", figure: null, sha256: null, carried: { notCarried: digestOf(keeps) } };
}
/** Whether the case shows, of a document a table was read from, all that the table tells. Of a copy in which
 *  something is covered it does where the cells of each row stand together in a line of its own of the copy's text,
 *  but for what the table left out itself: of two rows alike of which one is covered, the other's line tells but
 *  one; and where more of a line is covered than that, which may be the row's, a short word or number of the row
 *  isn't told by the same in that line or another, which may be another cell's: a house number that is somebody's
 *  age too. Of one that still waits for something, how it will travel isn't known, and it does not. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function showsRows(making: Making, document: Id<string>, table: TableInput): boolean {
  const travels = making.travelling.get(document);
  if (travels === undefined) return false;
  if (travels.as === "whole" || travels.as === "cleaned_copy") return true;
  if (travels.as === "photo_copy") return !travels.covered;
  if (travels.as !== "covered_copy") return false;
  const read = coveredText(making.state.given.renditions, making.ctx, document, travels.copy);
  if (!read.ok) return false;
  const lines = read.value.units.flatMap(({ text }) => text.split("\n"));
  const rows = (table.rows as readonly Readonly<Record<string, unknown>>[]).map((row) => {
    const cells = Object.values(row);
    const told = cells.flatMap((cell): readonly unknown[] => (typeof cell === "string" ? piecesOf(cell) : [cell]));
    return { told: told.filter((piece) => piece !== null).map(String), leftOut: told.length - cells.length };
  });
  const most = rows.reduce((n, { leftOut }) => Math.max(n, leftOut), 0);
  const marksIn = (line: string): number => line.split(COVERED_MARK).length - 1;
  const covered = lines.filter((line) => marksIn(line) > most);
  const taken = new Set<number>();
  return rows.every(({ told, leftOut }) => {
    if (told.every((piece) => piece.trim() === "")) return true;
    const long = told.filter((piece) => !isShort(piece));
    const hasShort = long.length < told.length;
    if (hasShort && covered.some((line) => long.every((piece) => line.includes(piece)))) return false;
    const its = told.map(saidIn);
    const at = lines.findIndex(
      (line, n) => !taken.has(n) && its.every((isIn) => isIn(line)) && !(hasShort && marksIn(line) > leftOut),
    );
    taken.add(at);
    return at >= 0;
  });
}
/** Tells whether a line says a piece of a row, whole: 12 isn't told by 312, nor Smith by Smithson. */
function saidIn(piece: string): (line: string) => boolean {
  const before = /^[\p{L}\p{N}]/u.test(piece) ? "(?<![\\p{L}\\p{N}])" : "";
  const after = /[\p{L}\p{N}]$/u.test(piece) ? "(?![\\p{L}\\p{N}])" : "";
  const whole = new RegExp(`${before}${piece.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&")}${after}`, "u");
  return (line) => line.includes(piece) && whole.test(line);
}
/** Whether it is so short that others may be the same: a house number, a unit or an extension. No copy is held back
 *  because fewer than four letters that it covers stand elsewhere in it too. */
function isShort(piece: string): boolean {
  const { length } = piece.replace(/[^\p{L}\p{N}]/gu, "");
  return length > 0 && (length <= 3 || (length <= 6 && /\d/.test(piece)));
}
/** What a cell says around a number or an address that was left out of it. */
const piecesOf = (cell: string): readonly string[] =>
  cell.split(PHONE_LEFT_OUT).flatMap((part) => part.split(ADDRESS_LEFT_OUT));

// ---- what it was evaluated under ----

/** How a join read the identifiers of a space, as the table a case carries: as each is written, and the one form it
 *  stands for, empty for none. `bytesOf` of `slice/case-evidence` gives its file by the digest of these very bytes. */
const readingsTable = (readings: EvaluationSettings["spaces"][number]["readings"]): TableInput => ({
  fields: ["written", "normal"].map((name) => ({ name, type: "string" as const })),
  rows: readings.map(({ written, normal }) => ({ written, normal: normal ?? "" })),
});

/** The settings, with the digest of each space's readings, whether or not the case may state it. */
function settingsStated(
  { businessDays, week, fiscalYears, spaces }: EvaluationSettings,
  readings: ReadonlyMap<string, TableInput>,
): CalculationSettings {
  return {
    calendar:
      businessDays === null || businessDays.weekend === null
        ? null
        : { office: businessDays.office, weekend: businessDays.weekend, years: yearsOf(businessDays) },
    identifiers: spaces.map(({ space, profiles, version }) => ({
      space,
      version: [...profiles, version].join(", "),
      sha256: sha256(writeCalculationInput(readings.get(space) as TableInput)),
    })),
    ...(week === null ? {} : { weekBegins: week.begins }),
    ...(fiscalYears.length === 0
      ? {}
      : { fiscalYears: fiscalYears.map(({ body, year }) => ({ body, start: year?.start ?? null })) }),
  };
}
/** The closed days of each year counted over, but of one whose closed days the record could not settle. */
function yearsOf({ from, to, closures, unsettled }: NonNullable<EvaluationSettings["businessDays"]>) {
  if (from === null || to === null) return [];
  return Array.from({ length: to - from + 1 }, (_, place) => from + place)
    .filter((year) => !unsettled.some((one) => one.year === year))
    .map((year) => ({
      year,
      closed: closures.map(({ day }) => day).filter((day) => day.startsWith(`${year}-`)),
    }));
}

// ---- made again ----

/** How many of the rows that a period left out the record keeps of each step. */
const LEFT_OUT_KEPT = 100;
type Trace = Evaluation["trace"];
const kept = (trace: Trace): Trace =>
  trace.map((step) => (step.leftOut === undefined ? step : { ...step, leftOut: step.leftOut.slice(0, LEFT_OUT_KEPT) }));
const stepsOf = (trace: Trace): string =>
  canonicalJson(
    asJson(calculationResults({ ok: true, result: "equal", undeterminedRows: 0, trace: kept(trace) }).steps),
  );

type Made = {
  readonly calculation: Held;
  readonly recipe: RecipeCalculation["recipe"];
  readonly inputs: readonly CalculationInput[];
  readonly settings: CalculationSettings;
  readonly over: ReadonlyMap<string, Over>;
  readonly readings: ReadonlyMap<string, TableInput>;
};
/** The results as the case states them, and whether the recipe gave them again. Those that it gave otherwise are stated
 *  as the record has them, and can't be where it kept them in part: a table, by its count of rows alone, or more rows
 *  left out than it lists. */
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
function resultsStated(made: Made): { readonly agrees: boolean; readonly stated: CalculationResults } | null {
  const { calculation, recipe, inputs, settings, over, readings } = made;
  const byDigest = new Map(settings.identifiers.map((one) => [one.sha256, readings.get(one.space) ?? null]));
  const options = evaluationOptions(
    { inputs, settings } as unknown as RecipeCalculation,
    (digest) => byDigest.get(digest) ?? null,
  );
  const again = evaluate(recipe, Object.fromEntries(over), options);
  const trace = calculation.results.trace as unknown as Trace;
  if (again.ok && stepsOf(again.trace) === stepsOf(trace)) return { agrees: true, stated: calculationResults(again) };
  const last = trace.find(({ step }) => step === recipe.output)?.output;
  const isInPart = trace.some(({ leftOut }) => (leftOut?.length ?? 0) >= LEFT_OUT_KEPT);
  if (last === undefined || isInPart || (typeof last === "object" && "rows" in last)) return null;
  const { undetermined: undeterminedRows } = calculation.results.apart;
  return { agrees: false, stated: calculationResults({ ok: true, result: last, undeterminedRows, trace }) };
}
