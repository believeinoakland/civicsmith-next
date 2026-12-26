// The contract of `substrate/analysis`: the analysis dimension, what is computed. It holds the numbers a finding can
// rest on: calculations, one kind of record object with two engines, a recipe in `found/calc`'s closed grammar or a
// member's workbook keyed by its captured file, with what a recompute, lint and members found of a workbook; and what
// the assistant proposes. The tables, frozen sets and draws a calculation is computed over are `substrate/datasets`':
// how one stands is asked there at each read, and nothing there asks what a calculation says. Only the evaluator
// computes: no stored number comes from a caller or a model. It fills one slot below it, obligations' measured
// evidence. It reads and writes file formats through `found/formats`; the spreadsheet engine and the captures reach it
// through ports the composition root binds. Team-wide, in the meaning scope, each record naming the project it was made
// in as its focus.
//
// Rule: which figures a calculation counts. What a member chose of it stands in the terms (`FiguresChosen`), for each
// calculation by itself; a team or a project sets none.
// - Money facts that state one figure (`substrate/money`'s `statesOf`) are its states, those among them that the input
//   doesn't name too. Every input counts one of them, once: what counts is judged by `found/calc`'s `statesCounted`. A
//   state chosen that the input doesn't name counts in its place. An adjustment counts only while the amount it adjusts
//   does, whichever state gives it (`adjustedCounts` of `substrate/money-sums` holds this), and of its own states only
//   those that do are judged; one of an amount that no figure of the input states goes by what that one adjusts, if
//   anything.
// - Two tables are states of the same data where they have one vintage's key and period; or where they have the same
//   columns, are each as a whole of the same period, and are of different standings. Two cited figures are states of one
//   where a member read of both that they measure the same (letter case and spacing apart) for the same period. Of the
//   inputs that are such states, one counts, and the others are left out whole; those that give one amount all count,
//   as do several that a member chose by themselves, to set one beside the other: no step adds up over two inputs.
// - They stand in the order of their sources' own dates, as `substrate/datasets` and `substrate/time` tell it.
// - Where the states differ and the terms don't settle which counts, or nobody has said whether money facts state one
//   payment or two, nothing is computed (`FiguresWait`).
// - What a calculation taken as an input counted was chosen in its own terms, which the result tells beside it.
//
// Rule: what is kept inside the team. A table may have been declared from a text kept inside the team, and a figure
// cited, or a workbook brought in, from one: `substrate/datasets` says it of a table (`TableWhole`), and `keptFrom` of
// `intake/text`, given at the start, of anything else. To a caller that is no member, signed in or away, nor the
// scheduler's own call, a calculation that a member keeps tells its result, how many figures it was made from and how
// settled they are, which are the record's own statement. Of a table so kept it gives nothing else: the recipe is
// `null` and there are no steps. Of a figure cited from a kept passage, or a threshold's value, it gives no text it was
// read from (`asRead`) and nothing else that was read there (`says`). Of neither is any figure listed or its period told:
// `span` is `null`, and each counts as `unplaced`. What a digest covers could be guessed at by it: so the `fingerprint` is
// `null` of an input of which anything is kept, a money fact's print and what lies beneath a calculation included, and
// where one is, or the threshold's, so is the `resultKey`. Of a workbook it gives no cells that differ from such a table
// or figure, nor, where its own text is kept, any that a recompute or lint names. `membersOnly` says so. What isn't kept is not worked out for such a caller either, so a trial, a
// suggestion and an export over one are refused as `not_a_session`.
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type {
  Undetermined as CalcUndetermined,
  Combining,
  Figure,
  FigureResolution,
  FigureStanding,
  LeftOutCode,
  MethodVersion,
  PeriodOver,
  Recipe,
  StateChosen,
  StateLeftOutCode,
  TableField,
  TraceStep,
} from "@civicsmith/found-calc";
import type { CivilPeriod, DateTime, Weekday } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { HiddenReader, NotASession, PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold, Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { OutsideReader, RestingReader } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OpenProposal,
  OpenProposalsAsked,
  OwnWordsRequired,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  ArgumentsMalformed,
  CaptureReader,
  CaptureUnknown,
  Column,
  Datasets,
  DateMalformed,
  DocumentNotInUse,
  DrawKey,
  FocusRefused,
  HypothesesUnreadable,
  HypothesisCited,
  HypothesisTest,
  KeptReader,
  NotAMember,
  PortRefused,
  SchemaRefused,
  SetKey,
  SlotClosed,
  SourceExtent,
  TableKey,
  TableOver,
  TableSaid,
  TableUnknown,
  TextMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-datasets";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type { ContactInText, Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { BindingUndetermined, NormBindings } from "@civicsmith/substrate-norm-binding";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type {
  ObligationId,
  Obligations,
  OccurrenceEvidence,
  OccurrenceKey,
  PassageUndetermined,
} from "@civicsmith/substrate-obligations";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";
import {
  ANALYSIS_PACKAGE as ANALYSIS_PACKAGEImpl,
  ANALYSIS_WORK_KINDS as ANALYSIS_WORK_KINDSImpl,
  acceptAnalysisProposal as acceptAnalysisProposalImpl,
  acceptCalculation as acceptCalculationImpl,
  addWorkbook as addWorkbookImpl,
  bindWorkbookInput as bindWorkbookInputImpl,
  CALCULATION_ID as CALCULATION_IDImpl,
  CALCULATION_KINDS as CALCULATION_KINDSImpl,
  calculationsOf as calculationsOfImpl,
  createCalculation as createCalculationImpl,
  exportCalculation as exportCalculationImpl,
  noteLint as noteLintImpl,
  openAnalysisProposals as openAnalysisProposalsImpl,
  proposeToAnalysis as proposeToAnalysisImpl,
  readCalculation as readCalculationImpl,
  readWorkbook as readWorkbookImpl,
  recomputeWorkbook as recomputeWorkbookImpl,
  recordMethodNote as recordMethodNoteImpl,
  recordSecondCheck as recordSecondCheckImpl,
  setAsideAnalysisProposal as setAsideAnalysisProposalImpl,
  suggestResolution as suggestResolutionImpl,
  trialEvaluation as trialEvaluationImpl,
  unbindWorkbookInput as unbindWorkbookInputImpl,
} from "./src/declare.ts";
import {
  calculationForCase as calculationForCaseImpl,
  gradeFactsOf as gradeFactsOfImpl,
  occurrenceEvidence as occurrenceEvidenceImpl,
  registerAccountTest as registerAccountTestImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerSuggestionsReader as registerSuggestionsReaderImpl,
  staleSince as staleSinceImpl,
  standingMark as standingMarkImpl,
} from "./src/handle.ts";
import { ANALYSIS_READINGS as ANALYSIS_READINGSImpl } from "./src/readings.ts";
import {
  analysesResting as analysesRestingImpl,
  calculationsOutside as calculationsOutsideImpl,
} from "./src/resting.ts";
import { startAnalysis as startAnalysisImpl } from "./src/start.ts";

// ---- ids ----

/** A calculation's id kind: prefix `CALC`, opaque, so an id tells its reader nothing of how many calculations were
 *  made before it, withheld ones included; the old record's sequential form is still read as valid, never written. A
 *  workbook is a calculation and takes this kind; there is no second workbook identity. The id orders nothing. */
// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const CALCULATION_ID: IdKind<"CALC"> = CALCULATION_IDImpl;

/** A calculation's id. */
export type CalculationId = Id<"CALC">;

// ---- the ports the composition root binds ----

/** The spreadsheet engine's identity: its name and version, and its agreement as last measured on the corpus (`null`
 *  while unmeasured). */
export type EngineIdentity = {
  readonly name: string;
  readonly version: string;
  readonly agreement: { readonly cells: string; readonly workbooks: string; readonly measuredOn: string } | null;
};

/** One formula cell as the engine computed it: its sheet and address; its value as text, a number as a plain decimal
 *  and an error every spreadsheet program gives as that error's text, or the engine's code for why it could not compute
 *  it; what kind of value that is (`null` with no value), so that a text `7` is told from the number; `doubt`, its code
 *  for why the value may not be the workbook's own though it gave one (`null` for none); and whether the cell is
 *  volatile, by its own formula or by one it rests on. A doubted value that agrees agrees, and one that differs is a
 *  cell the engine cannot compute. */
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
export type EngineCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly value: string | null;
  readonly kind: "number" | "text" | "boolean" | "error" | null;
  readonly cannotCompute: ForeignCode | null;
  readonly doubt: ForeignCode | null;
  readonly volatile: boolean;
};

/** What the spreadsheet worker answered: the engine that did, `null` when none did, and the workbook's formula cells,
 *  or its own code for refusing it. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type EngineAnswer = {
  readonly engine: EngineIdentity | null;
  readonly cells: Outcome<readonly EngineCell[], ForeignCode>;
};

/** The spreadsheet worker: takes a captured workbook's digest, reads its bytes itself, and recomputes its formulas as
 *  the file states them with its own pinned engine, or refuses with its own code. Given by the composition root, which
 *  binds it to the worker; `null` while the worker is absent or an administrator has not enabled it, and then every
 *  workbook is answered "not recomputed here", with why. */
// canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
export type SheetEngine = {
  readonly recompute: (capture: Sha256Hex) => Promise<EngineAnswer>;
};

// ---- binding ----

/** What analysis declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ANALYSIS_PACKAGE: PackageDeclaration<MeaningScope> = ANALYSIS_PACKAGEImpl;

/** What analysis' rows name, for an export, stated for each table: the captured files its workbooks were read from and
 *  its proposals of a table's structure name; and no text or history. None holds what a source gave of itself, so every
 *  table travels in both kinds of a team's copy. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_READINGS: OwnerReadings = ANALYSIS_READINGSImpl;

/** Analysis's handle: given by the composition root to the slices that read calculations, and through which the slots
 *  below are filled. */
export type Analysis = Branded<object, "Analysis">;

/** What analysis is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of datasets, time, money, obligations, the norms core, the package of whom a norm
 *  binds, and policies; the jurisdiction reader; the reader of a caller's position in a project, which alone says who
 *  has joined one; the fence, which says whether what was made in a project may be shown to a caller; the capture
 *  reader; what tells which words are kept inside the team; the spreadsheet worker, or `null`; and the clock. What names a project as its focus is answered, listed,
 *  counted and used as an input only for a caller to whom the fence holds that project open; to any other it is absent.
 *  */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export type AnalysisStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly datasets: Datasets;
  readonly time: Time;
  readonly money: Money;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly policies: Policies;
  readonly jurisdiction: JurisdictionReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly keptFrom: KeptReader;
  readonly sheets: SheetEngine | null;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what analysis is given; registers with `kernel/dimension` how a calculation is cited and graded (on the
 *  capture scale, with no relationship kind of its own) and what it answers to a search under its own sight: the fields
 *  it declares there; the words of the question, the terms and the method note; the entities its target and its money
 *  inputs name; the documents its own passages, its tables, its workbook and its money inputs rest on; its period, for
 *  the days asked; and which calculations cite a passage in their own right, one look going through at most 1,000
 *  calculations the call may see and saying so where it was cut; registers with `kernel/record` the calculation's id
 *  kind as a row kind, resolved under the call's context, so a leg citing a calculation resolves only for who may see
 *  it whole. Its records are rows, which never pass the record's gate, so the gate's rules are kept at its own write
 *  sites: only the evaluator's result is stored, and no input or threshold names a hypothesis. It registers one
 *  consumer with `kernel/scheduler`, `analysis-staleness` (it marks stale each calculation whose input's fingerprint
 *  changed, once; nothing recomputes); provides every op below; and returns the handle, or refuses. Called once, at
 *  startup, after `substrate/datasets`' `startDatasets`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
export const startAnalysis: (
  start: AnalysisStart,
) => Outcome<
  Analysis,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startAnalysisImpl;

/** The three kinds of work analysis asks for, each received by `proposeToAnalysis`: a recipe for a member's question, a
 *  table's types or structure, and an explanation of lint. Taking one up never has a member vouch for a legal or
 *  authored statement. The composition root binds them to `kernel/work` with analysis's hold. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export const ANALYSIS_WORK_KINDS: readonly [
  WorkKind<JsonValue, AnalysisProposal>,
  WorkKind<JsonValue, AnalysisProposal>,
  WorkKind<JsonValue, AnalysisProposal>,
] = ANALYSIS_WORK_KINDSImpl;

// ---- the slots analysis declares ----

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. A calculation whose input or
 *  threshold names a hypothesis is refused `hypothesis_cited`; until the test is filled, every calculation and every
 *  binding of a workbook's cells is refused `hypotheses_unreadable`. */
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export const registerHypothesisTest: (analysis: Analysis, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Takes the handle and a test of whether an id is a member's own account, and registers it; there is one. Filled once at
 *  startup by the composition root with the form of `slice/content`'s ids (`OBSERVATION_ID`): the test judges an id by
 *  its form alone and reads no row. Until it is filled, the documents behind an account in a set or a visit are untold
 *  (`InputDocuments`). */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export const registerAccountTest: (analysis: Analysis, test: (id: Id<string>) => boolean) => Outcome<true, SlotClosed> =
  registerAccountTestImpl;

/** Whether a member has switched the assistant's suggestions on for their own account, as it stands now: false for one
 *  who never chose. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export type SuggestionsReader = (member: Actor) => boolean;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/ai-accounts`' `suggestionsReader`, where a member's one switch for every kind of suggestion is kept. It is
 *  asked at each call and its answer never kept; until it is filled, every member's suggestions are off. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const registerSuggestionsReader: (analysis: Analysis, reader: SuggestionsReader) => Outcome<true, SlotClosed> =
  registerSuggestionsReaderImpl;

// ---- what analysis offers the slots of lower packages ----

/** Takes the handle, and answers the source `substrate/obligations`' `registerOccurrenceEvidence` is filled with,
 *  under the name `analysis`: the accepted calculations that name the occurrence as what they measure, each with the
 *  date its terms state it measures, its grade and whether it is stale; one with any input the call may not see is
 *  answered as absent. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const occurrenceEvidence: (analysis: Analysis) => OccurrenceEvidence = occurrenceEvidenceImpl;

// ---- codes ----

/** A passage lies in no document the call's sight may see; or its document does not hold it, and then the detail names
 *  the document, and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageUnknown = "passage_unknown";
/** No passage can be judged yet: the record has no passage reader. */
export type PassagesUnreadable = "passages_unreadable";

/** What a refusal here calls wrong, told by name in its facts. Under `field`: which text or date; or which closed list
 *  a word is not of. Under `result`: which result of a recompute differs from the one stored, or that the inputs do.
 *  Under `reason`: why a recipe is none for the kind asked, or for the terms; why a norm is no threshold; why a choice
 *  is waited for; or why no spreadsheet is made of a calculation. Beside these, by their own words: under `input` an input's name in the recipe (`threshold` for the
 *  threshold), under `step` and `step_part` where in a recipe the fault is, and under `operand`, once for each of the
 *  two, the currency and unit that differ. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusedPart =
  | "question"
  | "counts"
  | "population"
  | "definition"
  | "method_note"
  | "reason"
  | "note"
  | "purpose"
  | "sources"
  | "steps"
  | "limitations"
  | "period"
  | "measures_on"
  | "measures"
  | "words"
  | "resolution"
  | "combining"
  | "state_chosen"
  | "calculation_kinds"
  | "lint_kinds"
  | "check_outcomes"
  | "inputs"
  | "result_key"
  | "results"
  | "target"
  | "recipe_required"
  | "budget_inputs"
  | "budget_phase"
  | "budget_basis"
  | "budget_period"
  | "unit_cost_ratio"
  | "draw_required"
  | "combining_needed"
  | "resolution_differs"
  | "input_left_out"
  | "nothing_counts"
  | "one_or_two_unsaid"
  | "norm_unknown"
  | "not_in_force"
  | "no_target"
  | "workbook"
  | "stale"
  | "too_large";

// ---- calculations ----

/** A calculation's engine: a recipe in the closed grammar, or a member's workbook. */
// canon:jvx0e9 — A calculation records its engine, and a workbook calculation is keyed by its captured file
export type Engine = "recipe" | "workbook";

/** What a calculation computes, a closed list: the built-in kinds that compose a default recipe (count, total, share,
 *  ratio, difference); a comparison, a span, a unit cost, budget against actuals, a ranking, an estimate over a draw,
 *  whether a target was met; and the measures over uses of powers (outcome shares, consistency among like cases,
 *  before and after a norm changed, reasons missing, reasons repeated, waivers as a share of all acts). */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export type CalculationKind =
  | "count"
  | "total"
  | "share"
  | "ratio"
  | "difference"
  | "comparison"
  | "span"
  | "unit_cost"
  | "budget_against_actuals"
  | "ranking"
  | "estimate"
  | "target"
  | "outcome_share"
  | "consistency"
  | "before_after"
  | "reasons_missing"
  | "reasons_repeated"
  | "waiver_share";

/** The kinds, in the order above. */
export const CALCULATION_KINDS: readonly CalculationKind[] = CALCULATION_KINDSImpl;

/** What a member read at the passage of a figure they cite: what it measures, in the source's words; its own period;
 *  and how settled the source says it is, in its words. Each is `null`, or `undetermined`, where the source doesn't say.
 *  A telephone number or a street address in the source's words is not taken into the record: they are quoted without
 *  that part, and the source keeps it. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type FigureSaid = {
  readonly measures: string | null;
  readonly period: AsJson<DateTime> | null;
  readonly standing:
    | { readonly standing: Exclude<FigureStanding, "undetermined">; readonly words: string }
    | { readonly standing: "undetermined" };
};

/** What one input refers to: a declared table, money facts, a cited figure (its figure as read, the passage holding it,
 *  and what else was read there, `null` or absent where nobody said, as for one cited before it was asked), another
 *  calculation, a frozen set, or a recorded draw. */
// canon:snarh5 — Input, of a calculation
export type InputRef =
  | { readonly table: TableKey }
  | { readonly moneyFacts: readonly MoneyFactId[] }
  | { readonly figure: AsJson<Figure>; readonly cites: CitedPassage; readonly says?: FigureSaid | null }
  | { readonly calculation: CalculationId }
  | { readonly set: SetKey }
  | { readonly draw: DrawKey };

/** One input as computed over: its name in the recipe (never `threshold`, the name a recipe reads the threshold's
 *  figure under), what it refers to, and the fingerprint of the bytes it was computed over (of money facts, those that
 *  counted; rule: which figures a calculation counts; of a table whose rows' periods a member said, with these), `null`
 *  where any of these are kept from the call. */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
export type Input = { readonly name: string; readonly ref: InputRef; readonly fingerprint: Sha256Hex | null };

/** A threshold: a value with the passage that states it, or a held norm cited at its version (and the portion's path,
 *  or `null`), whose target gives the value. */
// canon:34dfr0 — A threshold is a value, or a held norm cited at its version
export type Threshold =
  | { readonly value: AsJson<Figure>; readonly cites: CitedPassage }
  | { readonly norm: NormId; readonly path: PortionPath | null };

/** What a member chose of the figures of one calculation:
 *  - the resolution: `natural`, by which each figure stands for its own period and nothing is combined over a longer one;
 *    or a period asked for, or accepted when it was suggested;
 *  - the way of combining the figures of one such period, `null` where they are only counted, or none are combined;
 *  - which state counts wherever a figure is given in several, the latest or that of a standing, or `null` where nothing
 *    was chosen;
 *  - states chosen by themselves (`named`), each for its own figure, before that: a money fact by its id, a table or a
 *    cited figure by its input's name. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export type FiguresChosen = {
  readonly resolution: FigureResolution;
  readonly combining: Combining | null;
  readonly states: Exclude<StateChosen, { readonly by: "state" }> | null;
  readonly named: readonly string[];
};

/** A calculation's terms, pinned down first: what counts, in the member's words; for a measure set beside a norm or a
 *  measure over uses of powers, the population counted and the measure's own definition (each `null` otherwise);
 *  the date it measures, for a calculation that is evidence of an occurrence (`null` otherwise); and what was chosen of
 *  its figures. A recipe made before that was asked reads as one of which nothing was chosen; of a workbook nobody was
 *  asked, and what its formulas combine isn't told (`null`). */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export type Terms = {
  readonly counts: string;
  readonly population: string | null;
  readonly definition: string | null;
  readonly measuresOn: AsJson<DateTime> | null;
  readonly figures: FiguresChosen | null;
};

/** Terms as an act is given them: what is left out of `figures`, or is `null` there, is not chosen, and holds as
 *  `FiguresChosen` says of nothing chosen. */
export type TermsGiven = Omit<Terms, "figures"> & {
  readonly figures?: { readonly [Part in keyof FiguresChosen]?: FiguresChosen[Part] | null } | null;
};

/** What a calculation's output is: a figure, undetermined with why, a labeled comparison (lower, equal, higher), or a
 *  table's row count. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
export type Value =
  | { readonly figure: AsJson<Figure> }
  | { readonly undetermined: AsJson<CalcUndetermined> }
  | { readonly comparison: "lower" | "equal" | "higher" }
  | { readonly rows: number };

/** What was counted apart and never as zero: the rows set aside as undetermined, the inputs out of the call's view, and
 *  the withdrawn money facts, those of a calculation taken as an input included, once for each input that has one. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export type CountedApart = { readonly undetermined: number; readonly outOfView: number; readonly withdrawn: number };

/** The period a figure is of, as it is held: a date-time; what a table's row has in the column of its period, as
 *  written; or the first and last day of the one a whole table is of, or that a member said a row's is. */
export type FigurePeriod = AsJson<DateTime> | { readonly written: string } | Pick<AsJson<CivilPeriod>, "start" | "end">;

/** One figure behind a result: which it is (a money fact; a row, by the number its sheet gave it; or `null` where it is
 *  all of its input: a cited figure, another calculation's, or a table left out whole), its own period (`null` where it can't be told)
 *  and its standing. A calculation's figure is of its period, and of the standing that all its own figures have, else
 *  undetermined. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export type FigureTold = {
  readonly of: { readonly fact: MoneyFactId } | { readonly row: number } | null;
  readonly period: FigurePeriod | null;
  readonly standing: FigureStanding;
};

/** Why a figure was left out, which is never that it is wrong: another state was chosen (`StateLeftOutCode`); another
 *  source gives the same amount, which counts once; the amount it adjusts doesn't count; or its period crosses the edge
 *  of the one asked for, is coarser, or lies outside it. */
// canon:rwz6hm — A coarser figure is never turned into finer ones
export type FigureLeftOutWhy = StateLeftOutCode | LeftOutCode | "counted_once" | "adjusted_left_out" | "period_outside";

/** The figures of one input that a result was made from, and apart from them those left out:
 *  - `count`, how many the steps took: a row that a step passed over, as by a condition, or set aside as undetermined is
 *    not among them, nor one of a group that was, or that a period left out, with which its rows are left out;
 *  - `standings`, how many are of each standing;
 *  - `span`, the first and the last day their periods reach, and `unplaced`, how many have no period that is known by its
 *    days, and so are not in it. What lies between is not looked at;
 *  - `listed`, the first 100, in the input's order;
 *  - `leftOut`, how many were left out, and the first 100, each with why;
 *  - `chosen`, for a calculation, what was chosen in its own terms, `null` for a workbook and for any other input.
 *  A set's and a draw's members are things and no figures: of them `count` alone is told, and the rest is empty. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:rwz6hm — A coarser figure is never turned into finer ones
export type InputFigures = {
  readonly input: string;
  readonly count: number;
  readonly standings: { readonly [Standing in FigureStanding]?: number };
  readonly span: { readonly from: string; readonly to: string } | null;
  readonly unplaced: number;
  readonly listed: readonly FigureTold[];
  readonly leftOut: {
    readonly count: number;
    readonly listed: readonly (FigureTold & { readonly why: FigureLeftOutWhy })[];
  };
  readonly chosen: FiguresChosen | null;
};

/** A calculation's results, the evaluator's alone: the value; its denominator (`null` where the kind has none; a
 *  denominator of zero is undetermined); what was counted apart; whether a total across funds includes transfers
 *  between them, a calculation taken as an input included; the figures it was made from, input by input, in their order
 *  (`null` for a workbook, and for one made before they were told); and the trace of every step, which names the first
 *  100 rows that a period left out of it. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
export type Results = {
  readonly value: Value;
  readonly denominator: AsJson<Figure> | null;
  readonly apart: CountedApart;
  readonly transfersBetweenFunds: boolean;
  readonly figures: readonly InputFigures[] | null;
  readonly trace: readonly AsJson<TraceStep>[];
};

/** Whether a target was met, for a calculation of kind target: where the target binds the body measured, met, not met
 *  or undetermined; where it is a benchmark, only the comparison, labeled "not binding on" the body; where its binding
 *  is undetermined, the comparison with the norms core's reason. Whether the measure's definition differs from the
 *  target's own is said beside it, never judged equal. */
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
// canon:7knp8b — Where it is undetermined whether a target binds the body, the result is the comparison with the reason
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:92cya3 — Where a measure's definition differs from the target's own, that is said beside the result
export type TargetReading = {
  readonly norm: NormId;
  readonly body: EntityId;
  readonly reading:
    | { readonly binds: true; readonly met: "met" | "not_met" | "undetermined" }
    | {
        readonly binds: false;
        readonly comparison: "at_or_above" | "below" | "undetermined";
        readonly notBindingOn: EntityId;
      }
    | {
        readonly binds: "undetermined";
        readonly comparison: "at_or_above" | "below" | "undetermined";
        readonly why: BindingUndetermined;
      };
  readonly definition: "differs" | "no_definition_stated";
};

/** Why an input has its grade, a closed list the interface words: its capture's grade, or a calculation's own; capped
 *  by how it was derived; bound to no source, so testimony at D; a third-party engine's value, undetermined until the
 *  engine's agreement is measured; what a workbook's formula reads, undetermined where it could not be read or it can't
 *  be told which cells it reads; or `no_capture`, a set's, or a draw's with no question or no visit, undetermined since
 *  nothing captured and no visit stands behind it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type InputGradeWhy =
  "capture" | "derivation_cap" | "testimony" | "engine_unmeasured" | "formula_unread" | "no_capture";

/** A calculation's grade on the capture scale, which it adds no scale to: each input's grade capped by how it was
 *  derived, with why; and the calculation's, its weakest input's. The method is disclosed, not graded. Beside them and
 *  never combined with them, how surely the parties of its money inputs are who they are said to be: for each input
 *  the weakest of its facts' party grades (a calculation's as an input, its own), and the weakest of those (`parties`),
 *  each as it was when computed and `null` where no fact names a party. A total said to be paid to someone leans on it.
 *  A table declared from several captures is graded, on each read, by the declaration of it the call sees.
 *  An input left out whole, another state of the same being counted, is not among them. */
// canon:49gm19 — A calculation adds no new scale, and its grade is on the capture axis
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
// canon:q19h04 — Recipe arithmetic is not a weakening step: the method is disclosed, not graded
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
// canon:8t6pj7 — An input bound to no source is testimony, at grade D
// canon:3cv6rf — A value a third-party engine computed is a derivation step, its grade undetermined until the engine's agreement is measured
export type GradeFacts = {
  readonly grade: Grade;
  readonly parties: Grade | null;
  readonly inputs: readonly {
    readonly name: string;
    readonly grade: Grade;
    readonly why: InputGradeWhy;
    readonly parties: Grade | null;
  }[];
  readonly method: MethodVersion;
};

/** Where a calculation stands against its stored results: not yet checked, a recompute agreed or differed, or stale
 *  because an input changed. One stale only by a table the call may not see is not stale to it. */
// canon:m3nb22 — A count is a disclosure
export type RecomputeStatus = "unchecked" | "agrees" | "differs" | "stale";

/** What a calculation names as measured evidence of an occurrence of an obligation. */
export type EvidenceOf = { readonly obligation: ObligationId; readonly occurrence: OccurrenceKey };

/** A calculation as held: its id, engine and kind (`null` for a workbook, whose formulas say what it computes); its
 *  question, terms and period; its inputs; its recipe (`null` for a workbook) or its captured workbook (`null` for a
 *  recipe); its threshold; its method version and method note; what it is evidence of, each to who may see the
 *  obligation and what set the occurrence running (one named before that was kept, to nobody); its result key and
 *  results, with when they were computed (a workbook's value is undetermined, a third-party engine's); for kind target,
 *  its reading; its grade facts; those of the passages it cites that the record could not place in their documents when
 *  it was made (none where it could place every one); its status; its acceptance (`null` until accepted); the project
 *  it names as its focus, to who may see that project (`null` otherwise); who made it and when.
 *
 *  `membersOnly` says that something is left out since it is kept from the call (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:9kdg28 — Calculation
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
// canon:e2fynk — Result key
export type Calculation = {
  readonly id: CalculationId;
  readonly engine: Engine;
  readonly kind: CalculationKind | null;
  readonly question: string;
  readonly terms: Terms;
  readonly period: AsJson<DateTime>;
  readonly inputs: readonly Input[];
  readonly recipe: AsJson<Recipe> | null;
  readonly workbook: Sha256Hex | null;
  readonly threshold: Threshold | null;
  readonly method: MethodVersion;
  readonly methodNote: string | null;
  readonly evidenceOf: readonly EvidenceOf[];
  readonly resultKey: Sha256Hex | null;
  readonly results: Results;
  readonly computedAt: Instant;
  readonly target: TargetReading | null;
  readonly grade: GradeFacts;
  readonly passagesUndetermined: readonly PassageUndetermined[];
  readonly status: RecomputeStatus;
  readonly accepted: { readonly by: Actor; readonly at: Instant } | null;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly membersOnly?: true;
};

/** No calculation has that id, or the call may not see every input it names, or a money fact counted or left out as
 *  another state of one it names, or the amount
 *  by which an adjustment of these counts, or the passage that a standing it tells is read from, or what tells whether its target
 *  binds the body it is read for (that the norm was in force, and what makes it bind), or it was made in a project fenced from
 *  the caller: a hidden one is answered exactly as an absent one. One of kind target made before what tells that was
 *  kept is absent to everybody, and is made again. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export type CalculationUnknown = "calculation_unknown";
/** An input named is not held, or the call's sight may not see it; the detail names the input. */
export type InputUnknown = "input_unknown";
/** The recipe is not in the closed grammar, or the evaluation refused; the detail carries `found/calc`'s code, the
 *  step and the faults. Or the recipe and the terms don't agree: its steps combine figures over another period, or in
 *  another way, than the terms say, or the terms say one that no step combines over (`resolution_differs`); a default
 *  recipe is to combine figures and the terms don't say how (`combining_needed`); it needs an input that is left out,
 *  another state of the same being counted (`input_left_out`, with the input); or a step adds up figures of which none
 *  counts, which is never told as zero (`nothing_counts`, with the `step`, and the first 100 left out: the `input`, the
 *  `money_fact` or `row`, the `period` and `why`, and then how many `more`). */
// canon:0fw818 — The grammar is closed, and any other step is refused by name
// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
export type RecipeRefused = "recipe_refused";
/** A threshold rests on a norm whose text is not held or the caller may not read, or one not in force for the
 *  calculation's period; the detail names its held state or in-force answer. */
// canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
// canon:wsgf7m — A norm whose text is not held is not a measure, and a threshold or a policy comparison resting on it is refused
export type ThresholdRefused = "threshold_refused";
/** A measure set beside a norm, or a measure over uses of powers (the kinds `outcome_share` to `waiver_share`), states
 *  no denominator or no population; its derivation is its trace. */
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export type PopulationMissing = "population_missing";
/** A ranking orders people by a combined measure, or names no quantity or formula, scope and period; or a combined
 *  measure has no stated formula, an uncited input, or crosses different kinds of link. */
// canon:fvwqew — A ranking names its quantity or formula, scope and period, cites its inputs and states what it could not count
// canon:j8r8nb — A combined measure with a stated formula and cited inputs is a computed fact, never a grade, a judgment or an ordering of people
// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
export type RankingRefused = "ranking_refused";
/** An obligation or occurrence named as what the calculation measures is not one obligations derives. */
export type EvidenceRefused = "evidence_refused";

/** The sources give different figures for the same thing, and the terms don't settle which counts; or nobody has said
 *  whether money facts state one payment or two, which `sayWhetherSame` of `substrate/money` settles (rule: which
 *  figures a calculation counts). Nothing is computed until a member chooses. The detail tells, for each such thing, why
 *  under `reason` (`found/calc`'s `StatesWaitCode`, or `one_or_two_unsaid`) and then each of its figures, none leading:
 *  its `input`; the `money_fact`, for one; the `figure`, but for a table; its `period`, `null` where it can't be told;
 *  its `standing`; and its `source`, the document it was read from, where that is known. It names the first 100 figures,
 *  and then how many `more` there are. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
export type FiguresWait = "figures_wait";
/** What is chosen by itself is no table or cited figure among the inputs, by its name, and no money fact that is a state
 *  of a figure in one; or two money facts chosen are states of one figure that one input would count twice. The detail
 *  names each under `chosen`. */
export type ChoiceUnknown = "choice_unknown";

/** What `createCalculation` and `trialEvaluation` take as `unknown`. As `WorkbookGiven`, it only names what is taken:
 *  the act still judges what it is given. */
export type CalculationGiven = Pick<Calculation, "period" | "recipe" | "threshold" | "evidenceOf"> & {
  readonly terms: TermsGiven;
  readonly inputs: readonly Pick<Input, "name" | "ref">[];
};

/** Takes a question, its terms and period, its kind, its inputs, a recipe (or `null` for a built-in kind, which
 *  composes its default recipe), a threshold (or `null`), a method note (or `null`), what it is evidence of, and a
 *  project as its focus (or `null`), and creates the calculation, as the caller's act: it is evaluated by
 *  `found/calc`'s evaluator at once over its bound inputs, and its results are stored under the result key. No number
 *  is taken from the caller. Which figures count is judged first (rule: which figures a calculation counts). A default
 *  recipe combines them over the period the terms say, and what comes of it must be one figure: figures that lie in more
 *  than one such period are refused as any that can't be added. A recipe given in `bio-calc/1` that adds figures of a
 *  table with a column that holds its rows' periods is worked out and kept in `bio-calc/2`, which holds the sum to
 *  them. Each passage it cites is asked of the record: its document must be released for use and
 *  hold it, and one the record cannot place is admitted and said to be so. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
// canon:85vdrb — No result is worded as a breach, a violation, a diversion, a misuse or a score
// canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
export const createCalculation: Op<
  {
    readonly question: string;
    readonly terms: unknown;
    readonly period: unknown;
    readonly kind: string;
    readonly inputs: readonly unknown[];
    readonly recipe: unknown;
    readonly threshold: unknown;
    readonly methodNote: string | null;
    readonly evidenceOf: readonly unknown[];
    readonly focus: string | null;
  },
  Calculation,
  | ArgumentsMalformed
  | TextMalformed
  | ContactInText
  | NotAMember
  | VocabularyUnknown
  | DateMalformed
  | InputUnknown
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | RecipeRefused
  | ThresholdRefused
  | PopulationMissing
  | RankingRefused
  | FiguresWait
  | ChoiceUnknown
  | EvidenceRefused
  | FocusRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = createCalculationImpl;

/** What a trial evaluation answers: what creation would store. */
export type Trial = {
  readonly results: Results;
  readonly target: TargetReading | null;
  readonly grade: GradeFacts;
  readonly passagesUndetermined: readonly PassageUndetermined[];
};

/** Takes what `createCalculation` takes but the note, the evidence and the focus, and answers what creation would
 *  store, writing nothing. Over a table kept from the call it is refused as `not_a_session` (rule: what is kept inside
 *  the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:93c765 — A trial evaluation answers what creation would store, and writes nothing
export const trialEvaluation: Op<
  {
    readonly question: string;
    readonly terms: unknown;
    readonly period: unknown;
    readonly kind: string;
    readonly inputs: readonly unknown[];
    readonly recipe: unknown;
    readonly threshold: unknown;
  },
  Trial,
  | ArgumentsMalformed
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | DateMalformed
  | InputUnknown
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | RecipeRefused
  | ThresholdRefused
  | PopulationMissing
  | RankingRefused
  | FiguresWait
  | ChoiceUnknown
  | HypothesisCited
  | HypothesesUnreadable
  | NotASession,
  "look"
> = trialEvaluationImpl;

/** What is suggested for a calculation over some inputs, for a member to accept or not. `over` is a period to combine
 *  over: the coarsest of the resolutions (`resolutions`) that the inputs' figures are of, each told once by input; `null`
 *  where they are of one, or none can be told, or no one of them is the coarsest. A period that is no calendar unit, nor
 *  a fiscal year that holds for every body, is told by its two days. `combining` is the way that suits what is measured:
 *  amounts that flow add up, and of a balance the last is taken; `null` where an input doesn't say what it measures, or
 *  they differ. Money facts alone say it, by their kind. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type ResolutionSuggested = {
  readonly resolutions: readonly { readonly input: string; readonly over: PeriodOver }[];
  readonly over: PeriodOver | null;
  readonly combining: Combining | null;
};

/** Takes inputs as `createCalculation` does, and answers what is suggested for them, writing and choosing nothing: it
 *  holds for a calculation only once its terms carry it as `accepted`. Over a table kept from the call it is refused as
 *  `not_a_session` (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export const suggestResolution: Op<
  { readonly inputs: readonly unknown[] },
  ResolutionSuggested,
  ArgumentsMalformed | InputUnknown | PassageUnknown | NotASession,
  "look"
> = suggestResolutionImpl;

/** The recompute of a recipe at acceptance differs from what is stored; the detail names the differing result. Nothing
 *  is written. A workbook is never refused so: no result of its own is stored to differ from. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
export type RecomputeDiffers = "recompute_differs";
/** The calculation is already accepted. */
export type AlreadyAccepted = "already_accepted";

/** Takes a calculation, recomputes it, and records the caller's acceptance; a recipe whose recompute differs is
 *  refused, nothing written. A workbook is worked out again by the pinned engine, as `recomputeWorkbook` does it, and
 *  is accepted whatever that finds: that it agrees, differs or was checked in part, or that it is not recomputed here,
 *  with why, a file that could not be read among the reasons. That recompute is kept with the acceptance, in one
 *  commit, and answered with it, so that whoever accepts learns what was found (`null` for a recipe). Once the engine
 *  has answered, whether the calculation is seen and not yet accepted is asked again. Results are recomputed at
 *  acceptance, at publication and in the checker, never on a read. The caller gives their reason, which is kept; no act
 *  takes an acceptance back. Rung: reasoned. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
// canon:2r71bh — Nothing about a workbook is a gate
export const acceptCalculation: Op<
  { readonly calculation: string; readonly reason: string },
  {
    readonly calculation: CalculationId;
    readonly by: Actor;
    readonly at: Instant;
    readonly recompute: Recompute | null;
  },
  ArgumentsMalformed | NotAMember | CalculationUnknown | RecomputeDiffers | AlreadyAccepted | TextMalformed,
  "authored"
> = acceptCalculationImpl;

/** Takes a calculation, and answers it with its stored results, never recomputed on the read. */
// canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
export const readCalculation: Op<
  { readonly calculation: string },
  Calculation,
  ArgumentsMalformed | CalculationUnknown,
  "look"
> = readCalculationImpl;

/** Takes a project the calculations name as their focus or an input they name (one of the two), a position and a
 *  limit (at most 500), and answers a page of calculations the call may see whole, in the order they were made. A
 *  position is one the read answered, and tells nothing of what was withheld. */
// canon:m3nb22 — A count is a disclosure
export const calculationsOf: Op<
  {
    readonly focus: string | null;
    readonly input: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Calculation>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = calculationsOfImpl;

/** The calculation is a workbook, too large to export, or stale (an input no longer reads as it was computed over,
 *  so the file could not recompute to the stored results); the detail says which and names the bound. */
export type ExportRefused = "export_refused";

/** Takes a recipe calculation, and answers it as a spreadsheet file (base64) that opens in any spreadsheet program and
 *  recomputes to the stored results, written through `found/formats`: its inputs on sheets of their own, each step
 *  as the formula that recomputes it where a formula states the step, else its stored value; and on a sheet of its own
 *  what the terms chose of the figures, those listed of its result, and those left out with why. One of which something
 *  is kept from the call is refused as `not_a_session` (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
export const exportCalculation: Op<
  { readonly calculation: string },
  { readonly file: string; readonly name: string },
  ArgumentsMalformed | CalculationUnknown | ExportRefused | PortRefused | NotASession,
  "look"
> = exportCalculationImpl;

/** The documents that one input of a calculation was taken from, each once, by the input's name in its grade facts,
 *  `workbook` for a workbook's own file, or `threshold` for the threshold; and `whole`, whether they are all of them:
 *  where it is `false`, those told are certain, and there may be others. A table's are those it was read from, one for
 *  each declaration of it, with those of the crosswalks its columns are resolved through; a money fact's, its passage's,
 *  its table's, or that of the fact it is read from; a figure's, its passage's, which may be a member's own account; a
 *  set's, those behind each thing in it; a draw's, those of what it was drawn from, and, where it carries a question, the
 *  testimony and the exhibits of its visits; a calculation's, those of all its inputs and its threshold; a norm's as the
 *  threshold, those its text was in when it was measured against. What of a workbook is bound to no source stands in the
 *  workbook's own file.
 *
 *  A captured document or a member's own account, in a set or a visit, is itself one. An event's are those its
 *  attestations cite; an obligation's, those behind all that any version of it is seen by (`obligationRests` of
 *  `substrate/obligations`); a norm's, those its text is in, or that of the passage citing one that is only cited. A
 *  frozen table of uses has those of its acts and its powers.
 *
 *  Where `whole` is `false`, `why` says of what else. `word_alone`: what else it rests on is somebody's word and in no
 *  document, so that the documents told are all there are: an event that a source's row or a member's testimony
 *  attests, and an obligation whose source is such a word. `untold`: a document may stand behind it that can't be
 *  told: an event refused as stale (`when_stale` of `substrate/time`), of which no document is told until its when is
 *  rebuilt; a norm not found, one whose text or citing passage the call isn't shown, and one that is the threshold and
 *  whose text was not kept with the calculation; and anything else a set or a visit names (an entity, a line, a
 *  participant, a finding). Whatever is taken from one of these is told as it is; of both, `untold`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type InputDocuments = {
  readonly name: string;
  readonly documents: readonly DocumentId[];
} & ({ readonly whole: true } | { readonly whole: false; readonly why: "word_alone" | "untold" });

/** Takes the handle, the call's context and a calculation's id from outside, and answers its grade facts, its status
 *  and whether it is accepted; one the call may not see whole is refused exactly as one not held. Read by the slices
 *  that cite a calculation as a leg.
 *
 *  `restsOn` answers the documents each input was taken from, read only when it is asked for, in the same turn. No
 *  document is named that the call may not see: a calculation is answered only to who may see all it was computed
 *  over, and where a document behind an input is still out of the call's sight, that input is `untold`. The
 *  scheduler's context sees every document, so a package that judges by it, as whether a source is withheld, is told
 *  all of them, and itself keeps from its own caller any that this one may not see. To any other call a table's document
 *  is that of the declaration it sees; that there are others is told to the scheduler's alone, even where a visit to a
 *  draw from the table rests on one too. An event's documents and a norm's are likewise those the call sees, with no
 *  word of others, and so is whatever else states what a frozen table of uses tells. What tells whether a target binds
 *  the body is no input, and is not among them. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const gradeFactsOf: (
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
) => Outcome<
  {
    readonly grade: GradeFacts;
    readonly accepted: boolean;
    readonly status: RecomputeStatus;
    readonly restsOn: () => readonly InputDocuments[];
  },
  CalculationUnknown
> = gradeFactsOfImpl;

/** An input exactly as a calculation was computed over it, by its name in the recipe: a table's fields and its rows,
 *  each row its cells by field as the evaluator was given them, or a figure. Money facts, those that counted, a frozen
 *  set and a draw are tables; another calculation is the figure it gave. The threshold is the input named `threshold`.
 *  An input left out whole was computed over by nothing, and is not among them. */
// canon:fp4kz9 — What the case file holds
export type ComputedOver = { readonly name: string } & (
  | { readonly table: { readonly fields: readonly TableField[]; readonly rows: readonly ComputedRow[] } }
  | { readonly figure: AsJson<Figure> }
);

/** One row of a table as computed over: each field's cell, empty text for an empty one. */
export type ComputedRow = { readonly [field: string]: JsonValue };

/** What an evaluation read besides its inputs, as it stood when the calculation was made, each kept only where a step
 *  read it: which inputs' rows are people, whom no composed value may order; for business days, the days that were not
 *  working days; for rows combined over weeks, the day a week begins on; for rows combined over fiscal years, each
 *  body's, as the step names it (`*` for every body's); and each identifier space a join ran through, with the
 *  profiles it was read from, its version, the digest of what they say of it, and its readings: each value the join
 *  asked of, once, as the inputs have it (`written`), and the one form it stands for in that space (`normal`), by which
 *  two values are the same identifier, `null` where it is none of the space's.
 *
 *  Business days: `from` and `to` are the first and last year the inputs' dates fall in (`null` for none). `weekend` is
 *  the days of the week closed (`null` where the profiles hold none, and then nothing was counted). `closures` are the
 *  other closed days of those years, and `unsettled` each year whose closures the profiles do not settle, with
 *  `found/civil-time`'s code for why: a span needing one is undetermined. `office` is the office whose closures
 *  were counted: always `null`, since a calculation names none, and a closure of named offices alone is not counted.
 *
 *  Weeks and fiscal years: `begins`, and `year` with its first day (`MM-DD`) and which of its two calendar years names
 *  it, are `null` where the profiles don't settle them, and then no row could be placed in one. */
// canon:fp4kz9 — What the case file holds
export type EvaluationSettings = {
  readonly people: readonly string[];
  readonly businessDays: {
    readonly office: null;
    readonly weekend: readonly Weekday[] | null;
    readonly from: number | null;
    readonly to: number | null;
    readonly closures: readonly { readonly day: string; readonly name: string | null }[];
    readonly unsettled: readonly { readonly year: number; readonly why: string }[];
  } | null;
  readonly week: { readonly begins: Weekday | null } | null;
  readonly fiscalYears: readonly {
    readonly body: string;
    readonly year: { readonly start: string; readonly namedBy: "start" | "end" } | null;
  }[];
  readonly spaces: readonly {
    readonly space: string;
    readonly profiles: readonly string[];
    readonly version: Sha256Hex;
    readonly readings: readonly { readonly written: string; readonly normal: string | null }[];
  }[];
};

/** A workbook as a case carries it: its capture's digest and document; each standing binding, with the rectangle bound,
 *  the input it is tied to (named as in the inputs beside it: a table by its key, with the range taken, its header row
 *  1; a figure by the binding's id, with the passage cited), and how many of its cells agree and differ; its results;
 *  and what the latest recompute found, with the engine, or `null` where none was asked for.
 *
 *  `results` are the cells its results stand in, in the file's order, each with the value the file holds, as text, by no
 *  statement of a member: every formula cell that no other formula reads, a chart being none; and one that gives a number
 *  other than zero, where whatever reads it gives none (a text, true or false, an error, zero or within a millionth of
 *  it, as a check of a total does), has no value in the file or is hidden. Where formulas read one another in a circle
 *  and none so told rests on them, every number they give but zero is told, and every one read by them alone. While a
 *  binding stands, only those are told that rest on a cell bound, through any run of formulas, or may; and one in a
 *  hidden sheet, row or column is told only where no other can be. Where no result rests on a cell bound, the bindings
 *  leave none out. An empty text is none.
 *  At most 1,000 `cells` are told, numbers before others, and `more` is how many there are besides. `untold` counts those
 *  of which the file holds no value, or a telephone number or a street address was left out. `allRead` is `false` where a
 *  formula could not be read, or it can't be told which cells one reads (`INDIRECT`, a macro's function, a table's
 *  column): a cell told may then be one that it reads. */
// canon:fp4kz9 — What the case file holds
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
export type WorkbookForCase = {
  readonly capture: Sha256Hex;
  readonly document: DocumentId;
  readonly bindings: readonly {
    readonly binding: string;
    readonly sheet: string;
    readonly range: string;
    readonly source: { readonly input: string; readonly range: string | null; readonly cites: CitedPassage | null };
    readonly agree: number;
    readonly differ: number;
  }[];
  readonly results: {
    readonly cells: readonly { readonly sheet: string; readonly cell: string; readonly value: string }[];
    readonly more: number;
    readonly untold: number;
    readonly allRead: boolean;
  };
  readonly recompute: Recompute | null;
};

/** A calculation as a case carries it: the calculation as read, its inputs as computed over, what the evaluation read
 *  besides them, and, for a workbook, what its cells are tied to (`null` for a recipe). Where an input no longer reads
 *  as it was computed over, by a cause the call may see, the calculation's `status` is `stale` at once, and its results
 *  and inputs are still those it was made with; whether that stops a case is for the publication to judge. */
// canon:v9cwcd — Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such
export type CalculationForCase = {
  readonly calculation: Calculation;
  readonly inputs: readonly ComputedOver[];
  readonly settings: EvaluationSettings;
  readonly workbook: WorkbookForCase | null;
};

/** What the evaluation read was not kept, the calculation having been made before anything kept it, so nothing says
 *  that what is read now would give its results. One made since is never refused so, whatever became of its inputs; and
 *  one of kind target made before then is absent instead (`CalculationUnknown`). */
export type CalculationStale = "calculation_stale";

/** Takes the handle, the call's context and a calculation's id from outside, and answers it with everything needed to
 *  make it again; one the call may not see whole is refused exactly as one not held. Read by the slice that prepares a
 *  case. It gives everything whatever the call: whoever answers a call with rows, a recipe or steps it gave, or with
 *  words quoted, asks first what is kept from it (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:fp4kz9 — What the case file holds
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const calculationForCase: (
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
) => Outcome<CalculationForCase, CalculationUnknown | CalculationStale> = calculationForCaseImpl;

/** A position in the feed of calculations marked stale: opaque, telling nothing of how many were marked before it. Made
 *  only by `staleSince`. */
// canon:m3nb22 — A count is a disclosure
export type StalePosition = Branded<string, "StalePosition">;

/** One calculation become stale: the calculation, an input whose change makes it so, and when it was marked. An input
 *  changes too where the call now reads otherwise which of its figures count, or how settled their sources say they are. */
export type Staled = { readonly calculation: CalculationId; readonly input: string; readonly at: Instant };

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit (1 to 500), and answers each
 *  calculation the call may see whole that was marked stale after it, by a cause the call may see, and still is: once,
 *  however many causes came or went while it stayed so, and again only where it was marked anew after its mark was
 *  lifted. The hourly pass that marks lifts a mark too, where the table that superseded an input no longer does, as
 *  when a document's date is marked stale; until then the calculation reads as stale. With the position to read after:
 *  the one given where nothing it may see was marked since. A position must be one this package made, and the limit
 *  within its range. Read by the slices that re-evaluate what cites a calculation; stored results do not change. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const staleSince: (
  analysis: Analysis,
  ctx: CallContext,
  after: StalePosition | null,
  limit: number,
) => Outcome<
  { readonly items: readonly Staled[]; readonly next: StalePosition | null },
  ArgumentsMalformed | PositionMalformed
> = staleSinceImpl;

/** Takes the handle and a calculation, and answers at once a mark of how it stands, opaque: another once its method
 *  note, a check of it or a binding changed, or an input was found to read otherwise, and the same while none did;
 *  `null` for one not held. A check is a second member's or a recompute, one kept with a workbook's acceptance among
 *  them. An input is found to read otherwise by the hourly pass that `staleSince` tells of, whoever may see the cause,
 *  and again where that lifts its mark; until the pass `calculationForCase` alone says so. What was done and undone
 *  since, a binding withdrawn or a mark lifted, leaves it another than it was at first. Internal: it applies no sight,
 *  and is told to nobody; whoever holds one with the calculation's id could find by trial how much was done to it, so a
 *  package that keeps one lets it leave in no export but the team's own copy. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const standingMark: (analysis: Analysis, calculation: CalculationId) => string | null = standingMarkImpl;

// ---- workbooks ----

/** A tie from a rectangle of a workbook's input cells to a source: a range of a declared table, or a cited figure; with
 *  its id, the passage cited where the record could not place it in its document (else none), who made it, when, and
 *  its withdrawal (who, when, why), or `null`. */
// canon:ttgdfy — Binding, of a workbook
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
export type WorkbookBinding = {
  readonly id: string;
  readonly sheet: string;
  readonly range: string;
  readonly source:
    | { readonly table: TableKey; readonly range: string }
    | { readonly figure: AsJson<Figure>; readonly cites: CitedPassage };
  readonly passagesUndetermined: readonly PassageUndetermined[];
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** Each bound cell compared with its source as `found/calc`'s `sameCell` does, numbers by exact decimal value and text
 *  exactly: the binding, the counts that agree and differ, and the first differing cells. A binding that differs is
 *  held and shown as differing, never corrected or refused. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
export type BindingComparison = {
  readonly binding: string;
  readonly agree: number;
  readonly differ: number;
  readonly differing: readonly { readonly cell: string; readonly held: string; readonly source: string }[];
};

/** A recompute's outcome, a closed list: agrees, differs, partial, or not recomputed here. It is partial where none
 *  differed and either a cell could not be computed or had no cached value, or no cell was found to agree at all. A
 *  cell agrees by its kind of value and the value both: a cached text `7` differs from the number 7, which is compared
 *  within the relative difference, where text and a true-or-false value match exactly.
 *  Agreement is between two engines, never called accuracy. */
// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
// canon:7maxag — Agreement is agreement between two engines, never called accuracy
export type RecomputeOutcome = "agrees" | "differs" | "partial" | "not_recomputed_here";

/** Why a workbook is not recomputed here, a closed list the interface words: no spreadsheet worker is bound or enabled;
 *  the worker refused it (its code beside); it is over the worker's bound; or, at acceptance alone, its file could not
 *  be read (the reader's code beside). */
export type NotRecomputedWhy = "no_worker" | "worker_refused" | "over_bound" | "file_unread";

/** One recompute of a workbook: its outcome; its counts (formula cells that agree, differ, cannot be computed, are
 *  volatile and so listed and never compared, stale caches, an error cached where the engine gives a value, and those
 *  uncached, for which the file holds no value to compare with); the first 20 cells that differ, each with the value
 *  cached and the engine's, what `addWorkbook` leaves out of a text left out of both, so that two which differ only in
 *  that are listed alike; the cells it could not compute, each with the engine's code, or `not_computed` where the
 *  engine gave nothing for the cell; the volatile cells; why, when not recomputed here, with the worker's or the
 *  reader's code when it refused; the engine that answered and its measured agreement (`null` when none did); who asked
 *  and when. Every statement of it carries the disclosure the interface words from these fields. */
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
// canon:pm595q — A cell whose cached value is an error while the engine gives a value is a stale cache, not a disagreement
// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
export type Recompute = {
  readonly outcome: RecomputeOutcome;
  readonly counts: {
    readonly agree: number;
    readonly differ: number;
    readonly cannotCompute: number;
    readonly volatile: number;
    readonly staleCache: number;
    readonly uncached: number;
  };
  readonly differing: readonly {
    readonly sheet: string;
    readonly cell: string;
    readonly cached: string;
    readonly computed: string;
  }[];
  readonly cannotCompute: readonly {
    readonly sheet: string;
    readonly cell: string;
    readonly cause: ForeignCode | "not_computed";
  }[];
  readonly volatile: readonly { readonly sheet: string; readonly cell: string }[];
  readonly why: { readonly why: NotRecomputedWhy; readonly code: ForeignCode | null } | null;
  readonly engine: EngineIdentity | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** A kind of lint finding, a closed list: a range a formula reads that stops short of its data (a constant number
 *  stands directly below it, or, for a range of one row, directly to its right), a constant inside a formula, an input
 *  in a hidden row, column or sheet, a constant number stored as text, an error value, totals that do not cross-foot;
 *  and a formula the file holds in a form that could not be read, so that no other finding covers it and the cells it
 *  reads are not known. An identifier of digits alone is no number stored as text where a number would not keep it: one
 *  with a zero before its other digits (`00123`), or of more than the 15 digits a spreadsheet's number holds. */
// canon:e6px83 — Lint
// canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
// canon:8ghvb1 — Undetermined is a first-class answer
export type LintKind =
  | "range_short"
  | "constant_in_formula"
  | "hidden_input"
  | "number_as_text"
  | "error_value"
  | "totals_not_cross_footed"
  | "formula_unread";

/** One lint finding: its kind, sheet and cell, and the notes members recorded against it. It blocks nothing. */
export type LintFinding = {
  readonly kind: LintKind;
  readonly sheet: string;
  readonly cell: string;
  readonly notes: readonly { readonly note: string; readonly by: Actor; readonly at: Instant }[];
};

/** A method note: purpose, sources, steps and limitations, each required; who wrote it and when. Every note is
 *  kept. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export type MethodNote = {
  readonly purpose: string;
  readonly sources: string;
  readonly steps: string;
  readonly limitations: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** A second member's check: its outcome, a note, who and when. Optional and disclosed; nothing waits for one. */
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export type SecondCheck = {
  readonly outcome: "agrees" | "disagrees" | "could_not_check";
  readonly note: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** A workbook as read: its calculation; its captured file; its bindings and their comparisons; its recomputes, latest
 *  last; the place among them, counted from 0, of the one kept with its acceptance (`null` until it is accepted); its
 *  lint findings; its method notes; its second checks; and its grade facts (each bound input its capture grade capped
 *  by derivation, each unbound input testimony, each formula result undetermined as a third-party engine's value,
 *  whatever the recompute found; and, where a formula could not be read or it can't be told which cells one reads, the
 *  inputs it may read, undetermined as `formula_unread`). Nothing held of it is a gate: what a recompute, lint or a
 *  second check found refuses, delays and warns of nothing, its acceptance (`acceptCalculation`) included.
 *
 *  `membersOnly` says that something is left out since it is kept from the call (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:wsb20m — Workbook
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
// canon:2r71bh — Nothing about a workbook is a gate
export type Workbook = {
  readonly calculation: CalculationId;
  readonly capture: Sha256Hex;
  readonly bindings: readonly WorkbookBinding[];
  readonly comparisons: readonly BindingComparison[];
  readonly recomputes: readonly Recompute[];
  readonly atAcceptance: number | null;
  readonly lint: readonly LintFinding[];
  readonly methodNotes: readonly MethodNote[];
  readonly checks: readonly SecondCheck[];
  readonly grade: GradeFacts;
  readonly membersOnly?: true;
};

/** The workbook is over its size bound in bytes or cells; the detail names its size and the bound. */
export type WorkbookOver = "workbook_over";
/** No workbook is held for that calculation, or the call may not see its capture or every bound source: it is
 *  withheld whole, as absent. */
// canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
export type WorkbookUnknown = "workbook_unknown";
/** The range holds formulas, overlaps a standing binding, or is not a rectangle of the workbook; or a cell of it, or of
 *  the table's range, is one that a telephone number or a street address was left out of. */
export type RangeRefused = "range_refused";
/** No standing binding has that id. */
export type BindingWithdrawn = "binding_withdrawn";
/** The author of the workbook asks to check it. */
export type OwnCheckRefused = "own_check_refused";

/** What `addWorkbook` and `bindWorkbookInput` take as `unknown`: a period, and the source of a range. */
export type WorkbookGiven = Pick<Calculation, "period"> & Pick<WorkbookBinding, "source">;

/** Takes a captured spreadsheet, its question and period, and a project as focus (or `null`), and holds it as a
 *  calculation whose engine is that workbook, keyed by the captured file, as the caller's act. A live cloud
 *  spreadsheet is never an engine: only a capture is. Of a text that stands in a cell, or is quoted in a formula or in
 *  what a defined name refers to, what `contactCutter` of `found/jurisdictions` takes out is not held, nor of a table's
 *  column that these name; a defined name or a table's that holds any is held as another, the same wherever it stands. Nor
 *  is it held of the name of a sheet: that is held and answered everywhere under what is left of it, its place in the workbook after that in
 *  parentheses where two would be alike. Lint and a recompute go by the file's own cells. It carries no rung, on the ground of an observation. */
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:88xr2y — A live cloud spreadsheet is never an engine
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const addWorkbook: Op<
  { readonly capture: string; readonly question: string; readonly period: unknown; readonly focus: string | null },
  { readonly calculation: CalculationId },
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | CaptureUnknown
  | DocumentNotInUse
  | DateMalformed
  | WorkbookOver
  | PortRefused
  | FocusRefused,
  "authored"
> = addWorkbookImpl;

/** Takes a workbook, a sheet's range of input cells and its source, and binds them, as the caller's act. The sheet is
 *  given by the name it is held under (`addWorkbook`), or by the one the file gives it. Rung: reversible, by
 *  `unbindWorkbookInput`. */
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
// canon:gk4de2 — The workbook path: capture and declare, work in any spreadsheet program, upload, bind, recompute, note
export const bindWorkbookInput: Op<
  { readonly calculation: string; readonly sheet: string; readonly range: string; readonly source: unknown },
  WorkbookBinding,
  | ArgumentsMalformed
  | NotAMember
  | WorkbookUnknown
  | RangeRefused
  | TableUnknown
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = bindWorkbookInputImpl;

/** Takes a workbook, a binding and a reason, and withdraws the binding, as the caller's act; it is kept, shown
 *  withdrawn. */
export const unbindWorkbookInput: Op<
  { readonly calculation: string; readonly binding: string; readonly reason: string },
  WorkbookBinding,
  ArgumentsMalformed | TextMalformed | NotAMember | WorkbookUnknown | BindingWithdrawn,
  "authored"
> = unbindWorkbookInputImpl;

/** Takes a workbook, and recomputes it with the spreadsheet worker's pinned engine, as the caller's act, never on a
 *  read: each formula's value compared with the value the file cached, no macro run and no external link followed.
 *  With no worker, or one that cannot recompute it, it is recorded "not recomputed here", with why. It carries no rung,
 *  on the ground of an observation. */
// canon:3xh66w — A workbook is recomputed only by a member's act, never on a read
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
export const recomputeWorkbook: Op<
  { readonly calculation: string },
  Recompute,
  ArgumentsMalformed | NotAMember | WorkbookUnknown | PortRefused,
  "authored"
> = recomputeWorkbookImpl;

/** Takes a workbook, and answers it as read. */
export const readWorkbook: Op<
  { readonly calculation: string },
  Workbook,
  ArgumentsMalformed | WorkbookUnknown,
  "look"
> = readWorkbookImpl;

/** The finding named is not one the workbook's lint reports. */
export type FindingUnknown = "finding_unknown";

/** Takes a workbook, a lint finding (its kind, sheet and cell) and a note, and records the caller's note against it;
 *  lint itself changes nothing. */
// canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
export const noteLint: Op<
  {
    readonly calculation: string;
    readonly kind: string;
    readonly sheet: string;
    readonly cell: string;
    readonly note: string;
  },
  LintFinding,
  ArgumentsMalformed | TextMalformed | NotAMember | WorkbookUnknown | VocabularyUnknown | FindingUnknown,
  "authored"
> = noteLintImpl;

/** Takes a workbook and its purpose, sources, steps and limitations, and records the caller's method note; every
 *  earlier note is kept. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export const recordMethodNote: Op<
  {
    readonly calculation: string;
    readonly purpose: string;
    readonly sources: string;
    readonly steps: string;
    readonly limitations: string;
  },
  MethodNote,
  ArgumentsMalformed | TextMalformed | NotAMember | WorkbookUnknown,
  "authored"
> = recordMethodNoteImpl;

/** Takes a workbook, an outcome and a note (or `null`), and records the caller's second check; the author cannot check
 *  their own workbook. */
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export const recordSecondCheck: Op<
  { readonly calculation: string; readonly outcome: string; readonly note: string | null },
  SecondCheck,
  ArgumentsMalformed | TextMalformed | NotAMember | WorkbookUnknown | VocabularyUnknown | OwnCheckRefused,
  "authored"
> = recordSecondCheckImpl;

// ---- what the assistant proposes ----

/** What the assistant proposes in analysis, labeled as its own until a member adopts it: a recipe for a member's
 *  question, with the kind, terms, period and inputs the calculation would take, a table's column types, a table's
 *  structure (its extent and header; and, where a document tells it, what `substrate/datasets` holds as said of the
 *  table's data, with the passage that states how settled it is), or an explanation of a lint finding. It carries no
 *  figure of its own: a recipe is evaluated only when a member creates the calculation. A longer period in its terms is
 *  a suggestion, always `accepted`, which it is once a member takes the proposal up; one `asked` for is refused. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
export type AnalysisProposal =
  | {
      readonly recipe: {
        readonly question: string;
        readonly kind: CalculationKind;
        readonly terms: TermsGiven;
        readonly period: AsJson<DateTime>;
        readonly inputs: readonly { readonly name: string; readonly ref: InputRef }[];
        readonly recipe: AsJson<Recipe>;
      };
    }
  | { readonly types: { readonly table: TableKey; readonly columns: readonly Column[] } }
  | {
      readonly structure: {
        readonly capture: Sha256Hex;
        readonly extent: SourceExtent;
        readonly header: readonly string[];
        readonly said?: TableSaid | null;
      };
    }
  | {
      readonly lint: {
        readonly calculation: CalculationId;
        readonly kind: LintKind;
        readonly sheet: string;
        readonly cell: string;
        readonly words: string;
      };
    };

/** The calling member has not switched the assistant's suggestions on for their own account, or nothing can say that
 *  they have. */
export type SuggestionsOff = "suggestions_off";

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. A member's own call is refused while their suggestions are off, and what they send only
 *  they may read or take up. A call of the assistant's class names no member its run is for, so whoever starts the run
 *  sees that the member's suggestions are on; what it sends is held, and is read and taken up only by members whose own
 *  suggestions are on. What a source's date is known by, and an explanation of lint, are the member's reasons once taken
 *  up, and are judged as such here. So are the source's words for how settled a proposed table's data is: with a
 *  telephone number or a street address in them, nothing is held. A proposed table's
 *  headings, and the name of its sheet, are held without them, as `substrate/datasets` holds a table's; taken up as
 *  proposed, that name is of the one sheet that this is left of, and where several are, the member takes it up with the
 *  name edited as the file has it. The sheet of a finding of lint is given by the name its workbook holds it under, or by
 *  the file's own, and is held under the first. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const proposeToAnalysis: Op<
  Proposed<AnalysisProposal>,
  { readonly proposal: WorkProposalId },
  | ArgumentsMalformed
  | TextMalformed
  | ContactInText
  | SuggestionsOff
  | TableUnknown
  | CaptureUnknown
  | PassageUnknown
  | DocumentNotInUse
  | WorkbookUnknown,
  "propose"
> = proposeToAnalysisImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, oldest first, each labeled with who proposed it and whether it is machine work;
 *  one that names anything the call may not see is neither listed nor counted. Answers none to a caller who is not a
 *  member with their own suggestions on, and one a member sent only to that member. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openAnalysisProposals: Op<
  OpenProposalsAsked,
  Page<OpenProposal<AnalysisProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openAnalysisProposalsImpl;

/** No proposal of that id is held, it is already taken up or set aside, it names something the caller may not see, the
 *  caller's own suggestions are off, or another member sent it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and performs the act it proposes as the member's own (a recipe by
 *  `createCalculation`, a table's types or structure by `declareTable` of `substrate/datasets`, an explanation of lint
 *  by `noteLint`), refused with that act's codes, the uptake judged by `kernel/work`'s `judgeUptake` and kept. The
 *  member's reason is kept with the uptake, and is the method note of a calculation it makes. The assistant never
 *  accepts. Rung: reasoned, the heaviest of the acts it performs. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export const acceptAnalysisProposal: Op<
  Acceptance<AnalysisProposal> & { readonly reason: string },
  { readonly made: CalculationId | TableKey | null },
  | ArgumentsMalformed
  | OwnWordsRequired
  | ProposalUnknown
  | NotAMember
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | DateMalformed
  | InputUnknown
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | RecipeRefused
  | ThresholdRefused
  | PopulationMissing
  | RankingRefused
  | FiguresWait
  | ChoiceUnknown
  | EvidenceRefused
  | CaptureUnknown
  | SchemaRefused
  | TableOver
  | PortRefused
  | WorkbookUnknown
  | FindingUnknown
  | FocusRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = acceptAnalysisProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open and is never taken up, and it is kept with
 *  who set it aside, when and why. Refused, as its acceptance is, where it is not held, is already taken up or set
 *  aside, or names something the caller may not see, or where the caller could not take it up, their suggestions being
 *  off or it being another member's. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideAnalysisProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideAnalysisProposalImpl;

// ---- limiting a document afterward ----

/** Takes the handle, the reader of which projects are hidden and the reader of how whatever the record holds stands,
 *  and returns the reader by which is told what here rests on documents that are about to be limited to some projects,
 *  by no edge of the record. A calculation, a workbook among them, is seen only with everything it rests on, so one
 *  that rests on those documents alone goes with them, and counts only where something outside those projects cites it.
 *  Any other counts: one that rests on something besides that stays; one made in a project that is not among them,
 *  which is that project's work whatever it rests on; one computed over a table a column of which is resolved through a
 *  crosswalk's table that goes, since whom its values name is then told by nothing; and one given as the evidence of an
 *  occurrence of an obligation that stays. How a table, a set or a draw stands is asked of `datasetsOutside` of
 *  `substrate/datasets`. One made in a hidden project among them is seen by nobody outside, and counts for nothing.
 *
 *  Not told: tables, sets, draws and ingests, of which `datasetsResting` of `substrate/datasets` tells; and a proposal
 *  nobody has taken up. It answers `null` where how something it rests on stands can't be told. The composition root
 *  gives it `kernel/authority`'s `hiddenReader` and `kernel/passages`' `standsOutside` over the packages whose rows a
 *  calculation may name, gives the reader to `intake/withholding`'s `registerRestingReader`, and names this package
 *  among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const analysesResting: (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader) => RestingReader =
  analysesRestingImpl;

/** Takes the same, and returns the reader of how a calculation stands with whoever sees none of the projects named once
 *  the documents asked are limited to them: one not held `apart`, and `null` where that can't be told. For the packages
 *  above, whose own records name calculations, and for the composition root to give `kernel/passages`' `standsOutside`,
 *  which never asks it of anything but a calculation. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const calculationsOutside: (analysis: Analysis, hidden: HiddenReader, stands: OutsideReader) => OutsideReader =
  calculationsOutsideImpl;
