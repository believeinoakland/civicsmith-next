// The contract of `substrate/analysis`: the analysis dimension. It holds the numbers a finding can rest on:
// calculations, one kind of record object with two engines, a recipe in `found/calc`'s closed grammar or a member's
// workbook keyed by its captured file; the tables they compute over, each a captured dataset a member declared, held
// as canonical bytes and named by their fingerprint; frozen sets of the record's ids, draws from them and members'
// visits to what was drawn; and the machine's shipped patterns, whose results reach members only as "Noticed". Only
// the evaluator computes: no stored number comes from a caller or a model. It writes money facts only through money's
// own act, at a member's request, from a binding a member adopted. It fills three slots below it: money's binding
// resolver, organisations' roster source and obligations' measured evidence. It reads and writes file formats through
// `found/formats`; the spreadsheet engine and the captures reach it through ports the composition root binds.
// Team-wide, in the meaning scope, each record naming the project it was made in as its focus; patterns' switches are
// rows keyed by project.

import type {
  Undetermined as CalcUndetermined,
  FieldType,
  Figure,
  MethodVersion,
  Recipe,
  TableField,
  TraceStep,
} from "@civicsmith/found-calc";
import type { DateTime, Validity, Weekday } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { HiddenReader, PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold, Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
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
  AsJson,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type { BindingResolver, ContributeReader, Money, MoneyFactId, RowWritten } from "@civicsmith/substrate-money";
import type { BindingUndetermined, NormBindings } from "@civicsmith/substrate-norm-binding";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type {
  ObligationId,
  Obligations,
  OccurrenceEvidence,
  OccurrenceKey,
  PassageUndetermined,
} from "@civicsmith/substrate-obligations";
import type { Organisations, RosterSource } from "@civicsmith/substrate-organisations";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";

import {
  ANALYSIS_PACKAGE as ANALYSIS_PACKAGEImpl,
  ANALYSIS_WORK_KINDS as ANALYSIS_WORK_KINDSImpl,
  acceptAnalysisProposal as acceptAnalysisProposalImpl,
  acceptCalculation as acceptCalculationImpl,
  addWorkbook as addWorkbookImpl,
  adoptBinding as adoptBindingImpl,
  bindWorkbookInput as bindWorkbookInputImpl,
  CALCULATION_ID as CALCULATION_IDImpl,
  CALCULATION_KINDS as CALCULATION_KINDSImpl,
  COLUMN_ROLES as COLUMN_ROLESImpl,
  calculationsOf as calculationsOfImpl,
  createCalculation as createCalculationImpl,
  declareTable as declareTableImpl,
  exportCalculation as exportCalculationImpl,
  freezeSet as freezeSetImpl,
  freezeUses as freezeUsesImpl,
  noteLint as noteLintImpl,
  openAnalysisProposals as openAnalysisProposalsImpl,
  patternResults as patternResultsImpl,
  patterns as patternsImpl,
  proposeToAnalysis as proposeToAnalysisImpl,
  readCalculation as readCalculationImpl,
  readMoneyIngest as readMoneyIngestImpl,
  readTable as readTableImpl,
  readWorkbook as readWorkbookImpl,
  recomputeWorkbook as recomputeWorkbookImpl,
  recordDraw as recordDrawImpl,
  recordMethodNote as recordMethodNoteImpl,
  recordPatternGate as recordPatternGateImpl,
  recordSecondCheck as recordSecondCheckImpl,
  recordVisit as recordVisitImpl,
  setAsideAnalysisProposal as setAsideAnalysisProposalImpl,
  spotCheck as spotCheckImpl,
  switchPattern as switchPatternImpl,
  tableValidOn as tableValidOnImpl,
  trialEvaluation as trialEvaluationImpl,
  unbindWorkbookInput as unbindWorkbookInputImpl,
  writeMoneyFromTable as writeMoneyFromTableImpl,
} from "./src/declare.ts";
import {
  bindingResolver as bindingResolverImpl,
  calculationForCase as calculationForCaseImpl,
  gradeFactsOf as gradeFactsOfImpl,
  occurrenceEvidence as occurrenceEvidenceImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerSuggestionsReader as registerSuggestionsReaderImpl,
  rosterSource as rosterSourceImpl,
  staleSince as staleSinceImpl,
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

/** A table's key: the SHA-256 of its canonical bytes, one fingerprint whatever delimiter the source used. A table has
 *  no other identity. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export type TableKey = Sha256Hex;

/** A money binding's key: the SHA-256 of the table's key and the roles adopted together. */
export type BindingKey = Sha256Hex;

/** A frozen set's key: the SHA-256 of its sorted ids. */
export type SetKey = Sha256Hex;

/** A draw's key: the SHA-256 of its set, seed, size, method and question, and of the project it names as its focus where
 *  it names one, so a draw made in a project, and the visits to it, are never answered for the same draw made outside. */
export type DrawKey = Sha256Hex;

/** A pattern's id: lower-case words joined by underscores, as it ships. */
export type PatternId = Branded<string, "PatternId">;

// ---- the ports the composition root binds ----

/** Where a table is read from within its capture: the whole file (a delimited file or a portal's export), or a sheet's
 *  range of a workbook (`null` for the sheet's used range). */
export type SourceExtent =
  { readonly whole: "file" | "export" } | { readonly sheet: string; readonly range: string | null };

/** The spreadsheet engine's identity: its name and version, and its agreement as last measured on the corpus (`null`
 *  while unmeasured). */
export type EngineIdentity = {
  readonly name: string;
  readonly version: string;
  readonly agreement: { readonly cells: string; readonly workbooks: string; readonly measuredOn: string } | null;
};

/** One formula cell as the engine computed it: its sheet and address; its value as text, a number as a plain decimal
 *  and an error every spreadsheet program gives as that error's text, or the engine's code for why it could not compute
 *  it; what kind of value that is (`null` with no value), so that a text `7` is told from the number; `doubt`, its code for why the value may not be the workbook's own though it gave one (`null` for none); and
 *  whether the cell is volatile, by its own formula or by one it rests on. A doubted value that agrees agrees, and one
 *  that differs is a cell the engine cannot compute. */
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

/** What the spreadsheet worker answered: the engine that did, `null` when none did, and the workbook's formula cells, or
 *  its own code for refusing it. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type EngineAnswer = {
  readonly engine: EngineIdentity | null;
  readonly cells: Outcome<readonly EngineCell[], ForeignCode>;
};

/** The spreadsheet worker: takes a captured workbook's digest, reads its bytes itself, and recomputes its formulas as
 *  the file states them with its own pinned engine, or refuses with its own code. Given by the composition root, which binds it to the worker; `null` while the worker is absent or an
 *  administrator has not enabled it, and then every workbook is answered "not recomputed here", with why. */
// canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
export type SheetEngine = {
  readonly recompute: (capture: Sha256Hex) => Promise<EngineAnswer>;
};

/** A capture as analysis reads it: its bytes, the document whose sight every record resting on it follows, and its
 *  capture grade as provenance grades it. */
export type CaptureRead = { readonly bytes: Uint8Array; readonly document: DocumentId; readonly grade: Grade };

/** The capture holds more bytes than were asked for at most; the detail carries how many. */
export type CaptureOver = "capture_over";

/** What reads a capture for analysis: takes the call's context, a capture and the most bytes to read, and answers it
 *  when the call may see it and its file safety verdict releases it for use. It refuses one not held or not seen
 *  `capture_unknown`; one seen and not released `document_not_in_use`, naming its document, so the member is told it
 *  waits and not that it is missing; one over the bytes asked `capture_over`; and anything else with its owner's code.
 *  Asked for no bytes (0), it says only whether the capture may be read, answering empty bytes and never
 *  `capture_over`. Given by the composition root from `intake/file-safety`, which offers the one gated read of a
 *  capture's bytes; a reader of the held parts alone would answer bytes that no verdict has released. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type CaptureReader = (
  ctx: CallContext,
  capture: Sha256Hex,
  maxBytes: number,
) => Promise<
  Outcome<
    CaptureRead,
    CaptureUnknown | DocumentNotInUse | CaptureOver | ForeignCode,
    OffendingItems & { readonly size?: number }
  >
>;

// ---- binding ----

/** What analysis declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ANALYSIS_PACKAGE: PackageDeclaration<MeaningScope> = ANALYSIS_PACKAGEImpl;

/** What analysis' rows name, for an export, stated for each table: the captured files its tables, workbooks and
 *  proposals were or would be read from; and no text or history. The composition root registers it with the package
 *  that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_READINGS: OwnerReadings = ANALYSIS_READINGSImpl;

/** Analysis's handle: given by the composition root to the slices that read calculations, and through which the slot
 *  below is filled. */
export type Analysis = Branded<object, "Analysis">;

/** What analysis is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of entities, time, money, organisations, obligations, the norms core,
 *  `substrate/norm-binding` and policies; the jurisdiction reader; the contribute reader; the reader of a caller's
 *  position in a project, which alone says who has joined one; the fence, which says whether what was made in a project
 *  may be shown to a caller; the capture reader; the spreadsheet worker, or `null`; and the clock. What names a project
 *  as its focus is answered, listed, counted and used as an input only for a caller to whom the fence holds that project
 *  open; to any other it is absent. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type AnalysisStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly policies: Policies;
  readonly jurisdiction: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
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
 *  sites: only the evaluator's result is stored, a table's raw file is never changed, no input or threshold names a
 *  hypothesis, and a pattern's result has no id anything can cite. It registers three consumers with
 *  `kernel/scheduler`, `analysis-patterns` (it runs the shipped patterns within its budget into their own results,
 *  idempotently), `analysis-money-ingest` (it writes the rows of members' requested ingests within its budget, each row
 *  once) and `analysis-staleness` (it marks stale each calculation whose input's fingerprint changed, once; nothing
 *  recomputes); provides every op below; and returns the handle, or refuses. Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate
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

/** A slot was filled after analysis served its first call, or filled twice; registration is closed. */
export type SlotClosed = "slot_closed";

/** Whether an id names a hypothesis: the inquiry's own judgment, which analysis holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. A calculation whose input or
 *  threshold names a hypothesis is refused `hypothesis_cited`; until the test is filled, every calculation, set or
 *  binding write is refused `hypotheses_unreadable`. */
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export const registerHypothesisTest: (analysis: Analysis, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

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

/** Takes the handle, and answers the resolver `substrate/money`'s `registerBindingResolver` is filled with: the
 *  binding of that key a member adopted for that table, with who and when, or `null` when none is adopted that the
 *  call may see. One adopted over a declaration of the table the call may not see is not answered to it, nor one whose
 *  payer, payee or fund is read through a crosswalk's table it may not see, so a fact written through a crosswalk is seen
 *  only with it. It names the passage the table was read from (the sheet's range, or the whole document), of a declaration the call sees, one whose
 *  document is in use where there is one; none for a frozen table of uses, which was read from no document. Money's slot
 *  names a table and a binding by analysis's own keys (money's `TableKey` and `BindingKey` are these), which are their
 *  only identity, and a row crosses to money as the decimal form of the row number its sheet gave it. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const bindingResolver: (analysis: Analysis) => BindingResolver = bindingResolverImpl;

/** Takes the handle, and answers the source `substrate/organisations`' `registerRosterSource` is filled with, under
 *  the name `analysis`: for an organisation, its units and a date, each table with roster roles whose vintage is valid
 *  on the date and that the call may see, with its rows for those units as written and the person a member matched
 *  each to; a table with rows for those units whose vintage is undetermined on the date is not read, and is answered
 *  without entries, with `notRead` saying why. No row is copied into lines. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export const rosterSource: (analysis: Analysis) => RosterSource = rosterSourceImpl;

/** Takes the handle, and answers the source `substrate/obligations`' `registerOccurrenceEvidence` is filled with,
 *  under the name `analysis`: the accepted calculations that name the occurrence as what they measure, each with the
 *  date its terms state it measures, its grade and whether it is stale; one with any input the call may not see is
 *  answered as absent. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const occurrenceEvidence: (analysis: Analysis) => OccurrenceEvidence = occurrenceEvidenceImpl;

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A question, terms, a reason, a note or a label is blank or past its limit; the detail names it. */
export type TextMalformed = "text_malformed";
/** A kind, role, field type, finding, outcome or lint kind is not one of its list; the detail names the list. */
export type VocabularyUnknown = "vocabulary_unknown";
/** A date, a period or a vintage is not a real date or band at its precision. */
export type DateMalformed = "date_malformed";
/** The caller is not a member acting in their own session; a machine is refused here. */
export type NotAMember = "not_a_member";
/** No capture of that address is held, or the call's sight may not see it. */
export type CaptureUnknown = "capture_unknown";
/** A passage lies in no document the call's sight may see; or its document does not hold it, and then the detail names
 *  the document, and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageUnknown = "passage_unknown";
/** A document newly cited is not released for use, or nothing in it can be cited now, whether for a passage, as the
 *  capture a table or workbook is read from or money facts are written from, as a visit's testimony or exhibit, or as
 *  an id frozen in a set; the detail names it, and where it names that one alone, says why (`heldFor`). What rested on
 *  it before its release was withdrawn stays held and read. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";
/** No passage can be judged yet: the record has no passage reader. */
export type PassagesUnreadable = "passages_unreadable";
/** An entity named is unknown, or the call's sight may not see it. */
export type EntityUnknown = "entity_unknown";
/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";
/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";
/** A foundation port or the capture reader refused; the detail carries its code. */
export type PortRefused = "port_refused";
/** A project named as focus is one the caller has not joined, though custody or its directory may show it to them. */
export type FocusRefused = "focus_refused";

// ---- tables ----

/** A column's role, a closed list: a money role (amount, payer, payee, fund, account, period, kind, phase, stage,
 *  basis, currency); a person's or an entity's key; a roster role (the organisation, the person, the post, the
 *  period); or an end of a captured crosswalk. */
// canon:6nfen5 — Role, of a column
export type ColumnRole =
  | "amount"
  | "payer"
  | "payee"
  | "fund"
  | "account"
  | "period"
  | "kind"
  | "phase"
  | "stage"
  | "basis"
  | "currency"
  | "person_key"
  | "entity_key"
  | "roster_organisation"
  | "roster_person"
  | "roster_post"
  | "roster_period"
  | "crosswalk_from"
  | "crosswalk_to";

/** The roles, in the order above. */
export const COLUMN_ROLES: readonly ColumnRole[] = COLUMN_ROLESImpl;

/** How a column whose values name an entity resolves them: through an identifier space, or a captured crosswalk (a
 *  table with the two crosswalk roles). Never by name alone. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type Resolves = { readonly space: string } | { readonly crosswalk: TableKey };

/** How the figures of a column are written, as its declaring member states it: a point before the decimal fraction
 *  and commas grouping thousands (`1,234.5`), or a comma before the fraction and points grouping (`1.234,5`). A figure
 *  of a column stated in the second is held in canonical form with the two marks exchanged. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export type FigureLocale = "decimal_point" | "decimal_comma";

/** A column as declared: its name, its type, its role (`null` for none), how its values resolve (`null` unless its role
 *  names an entity), its unit or currency where it holds figures (`null` otherwise), whether a value composed in it
 *  is a combined measure, and the locale its figures are written in (`null` for none stated, so a figure two locales
 *  read differently is undetermined). */
export type Column = {
  readonly name: string;
  readonly type: FieldType;
  readonly role: ColumnRole | null;
  readonly resolves: Resolves | null;
  readonly unit: string | null;
  readonly combinedMeasure: boolean;
  readonly locale: FigureLocale | null;
};

/** The period for which this version of a dataset is the valid one: the vintage's key (shared by the versions of one
 *  dataset) and its validity in the common form. */
// canon:f3zmz5 — Vintage, of a table
export type Vintage = { readonly key: string; readonly valid: AsJson<Validity> };

/** Why a cell is undetermined, a closed list the interface words: it does not parse as its column's declared type, two
 *  locales would read its figure differently and no locale is stated, `found/formats` could not read its text (an
 *  undecodable byte, a shared string not held, a formula with no cached value), or, in a frozen table of uses alone,
 *  nothing was looked up for it (`FrozenUses`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellWhy = "type_mismatch" | "locale_ambiguous" | "unreadable" | "not_looked_for";

/** A cell left undetermined: its row (as its sheet numbered it), its column and why. */
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export type CellUndetermined = { readonly row: number; readonly column: string; readonly why: CellWhy };

/** A table as held: its key; the capture and extent it was declared from; its columns and declared header; its counts
 *  of rows and bytes; the cells left undetermined (their count, and the first 200); its vintage and the table that
 *  superseded it (the first the call may see, `null` for none); the project it names as its focus; who declared it and
 *  when. */
// canon:kv0cy9 — Table, in analysis
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export type Table = {
  readonly key: TableKey;
  readonly capture: Sha256Hex;
  readonly extent: SourceExtent;
  readonly columns: readonly Column[];
  readonly header: readonly string[];
  readonly rows: number;
  readonly bytes: number;
  readonly undetermined: { readonly count: number; readonly listed: readonly CellUndetermined[] };
  readonly vintage: Vintage | null;
  readonly supersededBy: TableKey | null;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The table is over its size bound; the detail names its size and the bound. */
// canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
export type TableOver = "table_over";
/** The declared header or columns do not match the cells read, a role is declared twice, or a resolved role names no
 *  way to resolve; the detail says which. */
export type SchemaRefused = "schema_refused";
/** No table of that key is held, or the call's sight may not see it, or it was made in a project fenced from them. A
 *  frozen table of uses is seen only by who may see each act in it, the power it used, and a document that states each
 *  thing its row tells: who decided, whom it concerned, its day and its grade; and one frozen before what states them was
 *  kept, by nobody, until the same uses are frozen again. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type TableUnknown = "table_unknown";

/** Takes a capture, the extent within it, the columns and the declared header, its vintage (or `null`) and a project
 *  as its focus (or `null`), and declares the table, as the caller's act: the cells are read through `found/formats`
 *  to the source's end, put in canonical form and keyed by their fingerprint; the raw file is never changed. A machine
 *  may not declare a table. Declaring the same canonical bytes again answers the table held. It carries no rung, on the
 *  ground of an observation. */
// canon:sma7zs — A table is declared by a member from a captured source, never by a machine
// canon:skqqds — The raw file of a table is never changed
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
export const declareTable: Op<
  {
    readonly capture: string;
    readonly extent: unknown;
    readonly columns: readonly unknown[];
    readonly header: readonly string[];
    readonly vintage: unknown;
    readonly focus: string | null;
  },
  Table,
  | ArgumentsMalformed
  | NotAMember
  | CaptureUnknown
  | DocumentNotInUse
  | VocabularyUnknown
  | SchemaRefused
  | DateMalformed
  | TableOver
  | PortRefused
  | FocusRefused
  | HypothesesUnreadable,
  "authored"
> = declareTableImpl;

/** One row of a table as read: the row number its sheet gave it, and its cells in canonical form. */
export type TableRow = { readonly row: number; readonly cells: readonly (string | null)[] };

/** Takes a table, a position and a limit (at most 500 rows), and answers the table with a page of its rows. */
export const readTable: Op<
  { readonly table: string; readonly after: string | null; readonly limit: number },
  { readonly table: Table; readonly rows: Page<TableRow> },
  ArgumentsMalformed | TableUnknown | PositionMalformed,
  "look"
> = readTableImpl;

/** Which version of a dataset is valid on a date: the table, or undetermined with why (no version's vintage settles
 *  the date, two do, or a vintage's bound is not stated) and the versions read. Never the latest by default. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
export type ValidOn =
  | { readonly table: TableKey }
  | { readonly undetermined: "none_settles" | "several_settle" | "vintage_open"; readonly tables: readonly TableKey[] };

/** Takes a vintage's key and a date, and answers the table valid on that date, among the versions the call may see. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
export const tableValidOn: Op<
  { readonly vintage: string; readonly at: string },
  ValidOn,
  ArgumentsMalformed | DateMalformed,
  "look"
> = tableValidOnImpl;

// ---- money from tables ----

/** A binding of a table's columns to money's fields a member adopted: its key, the table, each money role mapped to a
 *  column declared with that role or (for kind, phase, stage, basis, currency and period) to one value for every row,
 *  who adopted it and when. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export type MoneyBinding = {
  readonly key: BindingKey;
  readonly table: TableKey;
  readonly roles: Readonly<Record<string, { readonly column: string } | { readonly value: string }>>;
  readonly by: Actor;
  readonly at: Instant;
};

/** A role is not a money role, names a column not declared with it, or a required role (amount, payer, payee, kind,
 *  phase, basis, currency, period) is missing; or the column it names is resolved through a crosswalk's table the call may not
 *  see; or money cannot read a value given for every row. The detail names the role. */
export type BindingRolesRefused = "binding_roles_refused";
/** No binding of that key is held, or the call's sight may not see it, or a crosswalk's table its columns are resolved
 *  through. */
export type BindingUnknown = "binding_unknown";

/** Takes a table and the roles, and adopts the binding, as the caller's act; the same roles again answer the binding
 *  held, where it was adopted over a declaration of the table the caller may see, and else adopt it as the caller's.
 *  The caller gives their reason, which is kept. Rung: reasoned. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const adoptBinding: Op<
  { readonly table: string; readonly roles: unknown; readonly reason: string },
  MoneyBinding,
  ArgumentsMalformed | NotAMember | TableUnknown | BindingRolesRefused | HypothesesUnreadable | TextMalformed,
  "authored"
> = adoptBindingImpl;

/** A money ingest's key: the SHA-256 of the binding, the rows asked and the member's request. */
export type IngestKey = Sha256Hex;

/** A member's request to write money facts from a table, and what it has done so far: its key and binding; the rows
 *  asked (`null` for every row) and the reason for taking every row (`null` when rows were named); who asked and when;
 *  each row's outcome as money answered it, written, already written with its held fact, or not written with its
 *  reason; and whether every row asked has been tried. Every row's outcome is kept. */
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export type MoneyIngest = {
  readonly key: IngestKey;
  readonly binding: BindingKey;
  readonly rows: readonly number[] | null;
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly outcomes: Page<RowWritten>;
  readonly done: boolean;
};

/** Taking every row names no reason. */
export type ReasonMissing = "reason_missing";
/** No ingest of that key is held, or the call's sight may not see it, or a crosswalk's table its rows were resolved
 *  through. */
export type IngestUnknown = "ingest_unknown";

/** Takes a binding and the rows asked (their row numbers, or `null` for every row with a stated reason), and records
 *  the caller's request to write a money fact from each row whose payer and payee resolve; the consumer
 *  `analysis-money-ingest` then writes them within its budget through `substrate/money`'s `writeFactsFromTable`, in
 *  pages of 500, so no member's call waits on a ledger. Reading a ledger writes nothing by itself. Each fact cites the
 *  table's document anew, so the request is refused while that is not released for use, and a row whose turn comes after
 *  its release was withdrawn is kept as refused (`binding_refused`, with `document_not_in_use`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const writeMoneyFromTable: Op<
  { readonly binding: string; readonly rows: readonly number[] | null; readonly reason: string | null },
  { readonly ingest: IngestKey },
  ArgumentsMalformed | NotAMember | BindingUnknown | DocumentNotInUse | ReasonMissing | TextMalformed,
  "authored"
> = writeMoneyFromTableImpl;

/** Takes an ingest, a position and a limit (at most 500), and answers it with a page of its rows' outcomes. */
export const readMoneyIngest: Op<
  { readonly ingest: string; readonly after: string | null; readonly limit: number },
  MoneyIngest,
  ArgumentsMalformed | IngestUnknown | PositionMalformed,
  "look"
> = readMoneyIngestImpl;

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

/** What one input refers to: a declared table, money facts, a cited figure (its figure as read and the passage
 *  holding it), another calculation, a frozen set, or a recorded draw. */
// canon:snarh5 — Input, of a calculation
export type InputRef =
  | { readonly table: TableKey }
  | { readonly moneyFacts: readonly MoneyFactId[] }
  | { readonly figure: AsJson<Figure>; readonly cites: CitedPassage }
  | { readonly calculation: CalculationId }
  | { readonly set: SetKey }
  | { readonly draw: DrawKey };

/** One input as computed over: its name in the recipe (never `threshold`, the name a recipe reads the threshold's
 *  figure under), what it refers to, and the fingerprint of the bytes it was computed over. */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
export type Input = { readonly name: string; readonly ref: InputRef; readonly fingerprint: Sha256Hex };

/** A threshold: a value with the passage that states it, or a held norm cited at its version (and the portion's path,
 *  or `null`), whose target gives the value. */
// canon:34dfr0 — A threshold is a value, or a held norm cited at its version
export type Threshold =
  | { readonly value: AsJson<Figure>; readonly cites: CitedPassage }
  | { readonly norm: NormId; readonly path: PortionPath | null };

/** A calculation's terms, pinned down first: what counts, in the member's words; for a measure set beside a norm or a
 *  measure over uses of powers, the population counted and the measure's own definition (each `null` otherwise); and the date it measures, for a
 *  calculation that is evidence of an occurrence (`null` otherwise). */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export type Terms = {
  readonly counts: string;
  readonly population: string | null;
  readonly definition: string | null;
  readonly measuresOn: AsJson<DateTime> | null;
};

/** What a calculation's output is: a figure, undetermined with why, a labeled comparison (lower, equal, higher), or a
 *  table's row count. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
export type Value =
  | { readonly figure: AsJson<Figure> }
  | { readonly undetermined: AsJson<CalcUndetermined> }
  | { readonly comparison: "lower" | "equal" | "higher" }
  | { readonly rows: number };

/** What was counted apart and never as zero: the rows set aside as undetermined, the inputs out of the call's view,
 *  and the withdrawn money facts, those of a calculation taken as an input included, once for each input that has one. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export type CountedApart = { readonly undetermined: number; readonly outOfView: number; readonly withdrawn: number };

/** A calculation's results, the evaluator's alone: the value; its denominator (`null` where the kind has none; a
 *  denominator of zero is undetermined); what was counted apart; whether a total across funds includes transfers
 *  between them, a calculation taken as an input included; and the trace of every step. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
export type Results = {
  readonly value: Value;
  readonly denominator: AsJson<Figure> | null;
  readonly apart: CountedApart;
  readonly transfersBetweenFunds: boolean;
  readonly trace: readonly AsJson<TraceStep>[];
};

/** Whether a target was met, for a calculation of kind target: where the target binds the body measured, met, not met
 *  or undetermined; where it is a benchmark, only the comparison, labeled "not binding on" the body; where its binding
 *  is undetermined, the comparison with the reason `substrate/norm-binding` gives. Whether the measure's definition
 *  differs from the target's own is said beside it, never judged equal. */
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

/** Why an input has its grade, a closed list the interface words: its capture's grade; capped by how it was derived;
 *  bound to no source, so testimony at D; a third-party engine's value, undetermined until the engine's agreement
 *  is measured; or what a workbook's formula reads, undetermined where the file's formula could not be read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type InputGradeWhy = "capture" | "derivation_cap" | "testimony" | "engine_unmeasured" | "formula_unread";

/** A calculation's grade on the capture scale, which it adds no scale to: each input's grade capped by how it was
 *  derived, with why; and the calculation's, its weakest input's. The method is disclosed, not graded. Beside them and
 *  never combined with them, how surely the parties of its money inputs are who they are said to be: for each input
 *  the weakest of its facts' party grades (a calculation's as an input, its own), and the weakest of those (`parties`),
 *  each as it was when computed and `null` where no fact names a party. A total said to be paid to someone leans on it.
 *  A table declared from several captures is graded, on each read, by the declaration of it the call sees. */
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
 *  results, with when they were computed (a workbook's value is undetermined, a third-party engine's); for kind target, its reading; its grade facts; those of the passages it cites that the record
 *  could not place in their documents when it was made (none where it could place every one); its status; its
 *  acceptance (`null` until accepted); the project it names as its focus, to who may see that project (`null`
 *  otherwise); who made it and when. */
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
  readonly resultKey: Sha256Hex;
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
};

/** No calculation has that id, or the call may not see every input it names, or what tells whether its target binds the
 *  body it is read for (that the norm was in force, and what makes it bind), or it was made in a project fenced from the
 *  caller: a hidden one is answered exactly as an absent one. One of kind target made before what tells that was kept is
 *  absent to everybody, and is made again. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export type CalculationUnknown = "calculation_unknown";
/** An input named is not held, or the call's sight may not see it; the detail names the input. */
export type InputUnknown = "input_unknown";
/** The recipe is not in the closed grammar, or the evaluation refused; the detail carries `found/calc`'s code, the
 *  step and the faults. */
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

/** Takes a question, its terms and period, its kind, its inputs, a recipe (or `null` for a built-in kind, which
 *  composes its default recipe), a threshold (or `null`), a method note (or `null`), what it is evidence of, and a
 *  project as its focus (or `null`), and creates the calculation, as the caller's act: it is evaluated by
 *  `found/calc`'s evaluator at once over its bound inputs, and its results are stored under the result key. No number
 *  is taken from the caller. Each passage it cites is asked of the record: its document must be released for use and
 *  hold it, and one the record cannot place is admitted and said to be so. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
// canon:85vdrb — No result is worded as a breach, a violation, a diversion, a misuse or a score
// canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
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
 *  store, writing nothing. */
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
  | HypothesisCited
  | HypothesesUnreadable,
  "look"
> = trialEvaluationImpl;

/** The recompute at acceptance differs from what is stored; the detail names the differing result. Nothing is
 *  written. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
export type RecomputeDiffers = "recompute_differs";
/** The calculation is already accepted. */
export type AlreadyAccepted = "already_accepted";

/** Takes a calculation, recomputes it, and records the caller's acceptance where the recompute agrees; one that differs
 *  is refused, nothing written. Results are recomputed at acceptance, at publication and in the checker, never on a
 *  read. The caller gives their reason, which is kept; no act takes an acceptance back. Rung: reasoned. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
export const acceptCalculation: Op<
  { readonly calculation: string; readonly reason: string },
  { readonly calculation: CalculationId; readonly by: Actor; readonly at: Instant },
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
 *  recomputes to the stored results, written through `found/formats`: its inputs on sheets of their own, and each step
 *  as the formula that recomputes it where a formula states the step, else its stored value. */
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
export const exportCalculation: Op<
  { readonly calculation: string },
  { readonly file: string; readonly name: string },
  ArgumentsMalformed | CalculationUnknown | ExportRefused | PortRefused,
  "look"
> = exportCalculationImpl;

/** Takes the handle, the call's context and a calculation's id from outside, and answers its grade facts, its status
 *  and whether it is accepted; one the call may not see whole is refused exactly as one not held. Read by the slices
 *  that cite a calculation as a leg. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const gradeFactsOf: (
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
) => Outcome<
  { readonly grade: GradeFacts; readonly accepted: boolean; readonly status: RecomputeStatus },
  CalculationUnknown
> = gradeFactsOfImpl;

/** An input exactly as a calculation was computed over it, by its name in the recipe: a table's fields and its rows,
 *  each row its cells by field as the evaluator was given them, or a figure. Money facts, a frozen set and a draw are
 *  tables; another calculation is the figure it gave. The threshold is the input named `threshold`. */
// canon:fp4kz9 — What the case file holds
export type ComputedOver = { readonly name: string } & (
  | { readonly table: { readonly fields: readonly TableField[]; readonly rows: readonly ComputedRow[] } }
  | { readonly figure: AsJson<Figure> }
);

/** One row of a table as computed over: each field's cell, empty text for an empty one. */
export type ComputedRow = { readonly [field: string]: JsonValue };

/** What an evaluation read besides its inputs, as it stood when the calculation was made, each kept only where a step
 *  read it: which inputs' rows are people, whom no composed value may order; for business days, the days that were not
 *  working days; and each identifier space a join ran through, with the profiles it was read from and its version, the
 *  digest of what they say of it.
 *
 *  Business days: `from` and `to` are the first and last year the inputs' dates fall in (`null` for none). `weekend` is
 *  the days of the week closed (`null` where the profiles hold none, and then nothing was counted). `closures` are the
 *  other closed days of those years, and `unsettled` each year whose closures the profiles do not settle, with
 *  `found/civil-time`'s code for why: a span needing one is undetermined. `office` is the office whose closures
 *  were counted: always `null`, since a calculation names none, and a closure of named offices alone is not counted. */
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
  readonly spaces: readonly {
    readonly space: string;
    readonly profiles: readonly string[];
    readonly version: Sha256Hex;
  }[];
};

/** A workbook as a case carries it: its capture's digest and document; each standing binding, with the rectangle bound,
 *  the input it is tied to (named as in the inputs beside it: a table by its key, with the range taken, its header row
 *  1; a figure by the binding's id, with the passage cited), and how many of its cells agree and differ; and what the
 *  latest recompute found, with the engine, or `null` where none was asked for. */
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

/** What the evaluation read was not kept, the calculation having been made before anything kept it, so nothing says that
 *  what is read now would give its results. One made since is never refused so, whatever became of its inputs; and one of
 *  kind target made before then is absent instead (`CalculationUnknown`). */
export type CalculationStale = "calculation_stale";

/** Takes the handle, the call's context and a calculation's id from outside, and answers it with everything needed to
 *  make it again; one the call may not see whole is refused exactly as one not held. Read by the slice that prepares a
 *  case. */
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

/** One staling: the calculation, the input whose fingerprint changed, and when it was marked. */
export type Staled = { readonly calculation: CalculationId; readonly input: string; readonly at: Instant };

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit (1 to 500), and answers
 *  each staling of a calculation the call may see whole recorded after it, once, by the first cause the call may see,
 *  with the position to read after: the one given where nothing it may see was marked since. A position must be one this
 *  package made, and the limit within its range. Read by the slices that re-evaluate what cites a calculation; stored
 *  results do not change. */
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

// ---- frozen sets, draws and visits ----

/** A frozen set: its key, the saved query it answered (in words, as the finding slice gave it), its ids, how many, the
 *  project it names as its focus, who froze it and when. */
// canon:hrrzmc — Frozen set
// canon:vja5dn — A count over the team's own record is a recipe over a frozen set, with its denominator
export type FrozenSet = {
  readonly key: SetKey;
  readonly query: string;
  readonly ids: readonly Id<string>[];
  readonly size: number;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An id is not held by the record, the call's sight may not see it, or an id is repeated. */
export type IdsRefused = "ids_refused";
/** More ids than one set takes (100,000). */
export type IdsOver = "ids_over";
/** No set or draw of that key is held, or the call's sight may not see it, or it was made in a project fenced from
 *  them. */
export type SetUnknown = "set_unknown";

/** Takes the saved query in words, the ids it answered and a project as focus (or `null`), and freezes them, as the
 *  caller's act; the same ids again, with the same words and focus, answer the freezing held, and with others are a
 *  freezing of their own under the same key. It carries no rung, on the ground of an observation. */
export const freezeSet: Op<
  { readonly query: string; readonly ids: readonly string[]; readonly focus: string | null },
  FrozenSet,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | IdsRefused
  | IdsOver
  | DocumentNotInUse
  | FocusRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = freezeSetImpl;

/** A recorded draw: its key; the set it was drawn from, with the set's fingerprint and size; the seed the member gave;
 *  how many; the method; the keys drawn, in rank order; the question each drawn item is judged by (or `null`); the
 *  project it names as its focus; who drew it and when. */
// canon:prp5rz — Draw
// canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export type RecordedDraw = {
  readonly key: DrawKey;
  readonly set: SetKey;
  readonly frameHash: string;
  readonly frameSize: number;
  readonly seed: string;
  readonly n: number;
  readonly method: string;
  readonly sample: readonly string[];
  readonly question: string | null;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The sample is larger than the set, or the seed is empty; the detail carries `found/calc`'s code. */
export type DrawRefused = "draw_refused";

/** Takes a frozen set (or a frozen table of uses), how many to draw, the seed, the question each item is judged by (or
 *  `null`) and a project as focus (or `null`), and records the draw, as the caller's act: `found/calc`'s draw, which
 *  ranks every key on the SHA-256 of the seed and the key and reads no clock. A mechanical selection, never the machine
 *  choosing what to look into. It carries no rung, on the ground of an observation. */
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
export const recordDraw: Op<
  {
    readonly set: string;
    readonly n: number;
    readonly seed: string;
    readonly question: string | null;
    readonly focus: string | null;
  },
  RecordedDraw,
  ArgumentsMalformed | TextMalformed | NotAMember | SetUnknown | DrawRefused | FocusRefused,
  "authored"
> = recordDrawImpl;

/** A visit's finding against the draw's question. */
export type Finding = "yes" | "no" | "could_not_tell";

/** A member's visit to one drawn item: the draw, the item, the member's testimony (a captured document they authored),
 *  the finding, the exhibits (a photo among them where one could be taken; none is required), when they observed it
 *  (or `null`), the visitor and when it was recorded. Never changed or removed. */
// canon:pvqsaq — Visit, to a drawn item
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
// canon:ybe348 — A spot-check visit needs no photo
export type Visit = {
  readonly draw: DrawKey;
  readonly item: string;
  readonly testimony: DocumentId;
  readonly finding: Finding;
  readonly exhibits: readonly DocumentId[];
  readonly observedAt: AsJson<DateTime> | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The item is not one the draw drew. */
export type ItemNotDrawn = "item_not_drawn";
/** The testimony is not a document the visitor authored. */
export type TestimonyRefused = "testimony_refused";
/** A document named is not held, or the call's sight may not see it. */
export type DocumentUnknown = "document_unknown";

/** Takes a draw, a drawn item, the caller's testimony, the finding, the exhibits and when they observed it (or
 *  `null`), and records the visit as the caller's own; a member records only their own testimony. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export const recordVisit: Op<
  {
    readonly draw: string;
    readonly item: string;
    readonly testimony: string;
    readonly finding: string;
    readonly exhibits: readonly string[];
    readonly observedAt: unknown;
  },
  Visit,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | ItemNotDrawn
  | TestimonyRefused
  | DocumentUnknown
  | DocumentNotInUse
  | VocabularyUnknown
  | DateMalformed,
  "authored"
> = recordVisitImpl;

/** A population estimate over a draw's visits: the set's size and the draw's; the items judged and those judged yes;
 *  the share judged yes; the exact interval at the confidence, as counts of the set and as shares of it; the estimated
 *  count, an exact decimal never rounded; what was counted apart by reason (could not tell, visits that disagree, not
 *  visited), never as no and never as zero; the items whose visits disagree, each visit kept; the assumption it states
 *  (that the judged items are treated as a simple random draw from the set), a code the interface words; and its
 *  grade, testimony's. */
// canon:5cz5s7 — A population estimate is answered only over a recorded draw, with its exact interval
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
// canon:t6hk4d — The interval is exact for sampling without replacement, at 0.95 unless the terms state another, and the count is never rounded
// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
export type Estimate = {
  readonly draw: DrawKey;
  readonly setSize: number;
  readonly drawn: number;
  readonly judged: number;
  readonly yes: number;
  readonly share: string;
  readonly interval: {
    readonly confidence: string;
    readonly low: number;
    readonly high: number;
    readonly lowShare: string;
    readonly highShare: string;
  };
  readonly estimated: string;
  readonly apart: { readonly couldNotTell: number; readonly disagree: number; readonly notVisited: number };
  readonly inTension: readonly string[];
  readonly assumption: "simple_random_draw";
  readonly grade: Grade;
};

/** No item of the draw is judged yet. */
export type NoneJudged = "none_judged";
/** More items of the draw are judged than an interval is worked out for (2,000, `found/calc`'s bound); the detail names
 *  how many and the bound. */
export type EstimateOver = "estimate_over";

/** Takes a draw and a confidence (or `null` for 0.95), and answers the estimate over its visits with the visits; a
 *  draw the call may not see, or one any of whose visits' testimony or exhibits it may not see, is answered as
 *  absent. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export const spotCheck: Op<
  { readonly draw: string; readonly confidence: string | null },
  { readonly estimate: Estimate; readonly visits: readonly Visit[] },
  ArgumentsMalformed | SetUnknown | NoneJudged | EstimateOver,
  "look"
> = spotCheckImpl;

/** A frozen table of the held uses of powers: the table it is held as (one row per act, with the decider, subject,
 *  subject's class, date, stated reason, outcome and relationship, an empty relationship reading "none held", and no
 *  date for an act put off whose new day is not known, or canceled), each row's grade (its act's governing
 *  attestation's) and the table's (its weakest row's). The decider and the subject are whoever the act states took part
 *  as such, several joined by `; `; with no decider stated, the power's office. A date less exact than a day is kept as
 *  the record states it, and undetermined. Nothing answers an act's subject's class, stated reason, outcome or
 *  relationship yet: each is undetermined in every row as `not_looked_for`, and is no finding that none was stated or is
 *  held. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
// canon:4x1he7 — Each row of a frozen table of uses takes its act's governing attestation's grade, and the table its weakest row's
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
export type FrozenUses = { readonly table: Table; readonly grade: Grade; readonly rowGrades: readonly Grade[] };

/** Takes an office (or `null` for every one), the inclusive local days (each `null` for open) and a project as focus
 *  (or `null`), and freezes the held uses of powers the caller may see into a table, read through
 *  `substrate/obligations`' `heldUses`, as the caller's act; a machine never freezes one. More uses than one table
 *  takes (5,000) are refused, never frozen short. It carries no rung, on the ground of an observation. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see into a table, one row per act; a machine never does
// canon:jxc94a — Policy against what an office does holds the provision at its version beside the measured rate, never storing practice as a norm
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export const freezeUses: Op<
  {
    readonly office: string | null;
    readonly from: string | null;
    readonly to: string | null;
    readonly focus: string | null;
  },
  FrozenUses,
  ArgumentsMalformed | NotAMember | EntityUnknown | DateMalformed | FocusRefused | TableOver,
  "authored"
> = freezeUsesImpl;

// ---- the machine's patterns ----

/** A shipped pattern: its id and version, its label, the population it gathers, its denominator (for a pattern about
 *  an office, defined by the registry: the office's held items it counts out of) and its cited derivation, its recipe
 *  in the closed grammar, and its gate (the false-alarm rate an administrator recorded on a
 *  named gold set), or `null` while unmeasured. Data-defined; its results are signals, never facts. */
// canon:kr6s0g — Pattern, the machine's
// canon:tm2vfh — A pattern the machine runs on its own is data-defined, with a denominator and a cited derivation
// canon:r6raqx — A pattern about an office carries a denominator defined by the registry
export type Pattern = {
  readonly id: PatternId;
  readonly version: number;
  readonly label: string;
  readonly population: string;
  readonly denominator: string;
  readonly derivation: string;
  readonly recipe: AsJson<Recipe>;
  readonly gate: { readonly goldSet: string; readonly falseAlarmRate: string; readonly by: Actor } | null;
};

/** One result of a pattern: the pattern and version; what it attaches to, a pattern over facts (`null`) or a
 *  transaction (an event, a money fact or an occurrence), never a person or an organisation; its value; its
 *  denominator, which says it is a sample when gathering stopped at its bound and gives the whole where the whole was
 *  counted; its derivation; and the ids it rests on, a use of a power by its event and the power. Labeled the
 *  machine's and held apart from every fact, in analysis's own pattern rows: the hypothesis layer is
 *  `slice/understanding`'s, which reads results through `patternResults` and places them there, since no substrate
 *  package imports a slice. The record's gate refuses any fact, claim or leg citing a result. It reaches members as
 *  "Noticed", a question with its derivation shown, never a violation. */
// canon:bxa6qk — Signal, a machine's judgment-like output
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
// canon:qeqmja — When a pattern's gathering stops at its bound, its denominator says it is a sample
// canon:ged3aq — A pattern's result is never a fact, never cited by a claim, and never moves a grade or a finding
// canon:30kbnz — A pattern is raised as a question with its derivation shown, never as a violation
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
export type PatternResult = {
  readonly pattern: PatternId;
  readonly version: number;
  readonly subject: Id<string> | null;
  readonly value: Value;
  readonly denominator: { readonly counted: number; readonly sample: boolean; readonly whole: number | null };
  readonly derivation: string;
  readonly restsOn: readonly Id<string>[];
};

/** No shipped pattern has that id. */
export type PatternUnknown = "pattern_unknown";
/** The caller has not joined the project, though custody may show it to them, or does not hold contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type NotAContributor = "not_a_contributor";
/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";
/** The rate is not a share from 0 to 1, or the gold set is not named. */
export type GateMalformed = "gate_malformed";

/** Takes nothing, and answers every shipped pattern's current version, with its gate. */
export const patterns: Op<Record<never, never>, readonly Pattern[], never, "look"> = patternsImpl;

/** Takes a pattern, a named gold set and the false-alarm rate measured on it, and records the pattern's gate, as an
 *  administrator's act; a later measurement governs, the earlier kept. It carries no rung, on the ground of an
 *  observation. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export const recordPatternGate: Op<
  { readonly pattern: string; readonly goldSet: string; readonly falseAlarmRate: string },
  { readonly pattern: PatternId; readonly version: number; readonly open: boolean },
  ArgumentsMalformed | NotAnAdministrator | PatternUnknown | GateMalformed,
  "authored"
> = recordPatternGateImpl;

/** Takes a pattern, a project and on or off, and switches the pattern for that project, as the caller's act, kept as a
 *  row keyed by the project; the latest act governs, and with no act a pattern is on. Admitted to a joined participant
 *  holding contribute. Rung: reversible, by switching it again. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
export const switchPattern: Op<
  { readonly pattern: string; readonly project: string; readonly on: boolean },
  { readonly pattern: PatternId; readonly project: Id<string>; readonly on: boolean },
  ArgumentsMalformed | PatternUnknown | NotAContributor,
  "authored"
> = switchPatternImpl;

/** Takes a project, a pattern (or `null` for every one), a position and a limit (at most 500), and answers a page of
 *  results of the patterns switched on for it: only from a version whose recorded false-alarm rate is at most 20%, and
 *  only results resting on rows the call may see, every other withheld whole and not counted. A position is that of a
 *  result the call may see, telling nothing of any withheld; once a run has replaced that result it is refused, and the
 *  reader begins again. A member's own recipe
 *  over the same data is an ordinary calculation and is not gated. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
// canon:9wcqqv — A member's own recipe over the same data is an ordinary calculation and is not gated
export const patternResults: Op<
  { readonly project: string; readonly pattern: string | null; readonly after: string | null; readonly limit: number },
  Page<PatternResult>,
  ArgumentsMalformed | PatternUnknown | PositionMalformed,
  "look"
> = patternResultsImpl;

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

/** Why a workbook is not recomputed here, a closed list the interface words: no spreadsheet worker is bound or
 *  enabled; the worker refused it (its code beside); or it is over the worker's bound. */
export type NotRecomputedWhy = "no_worker" | "worker_refused" | "over_bound";

/** One recompute of a workbook: its outcome; its counts (formula cells that agree, differ, cannot be computed, are
 *  volatile and so listed and never compared, stale caches, an error cached where the engine gives a value, and those
 *  uncached, for which the file holds no value to compare with); the cells it could not compute, each with the engine's
 *  code; the volatile cells; why, when not recomputed here, with the worker's code when it refused; the engine that
 *  answered and its measured agreement (`null` when none did); who asked and when. Every statement of it carries the
 *  disclosure the interface words from these fields. */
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
  readonly cannotCompute: readonly { readonly sheet: string; readonly cell: string; readonly cause: ForeignCode }[];
  readonly volatile: readonly { readonly sheet: string; readonly cell: string }[];
  readonly why: { readonly why: NotRecomputedWhy; readonly code: ForeignCode | null } | null;
  readonly engine: EngineIdentity | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** A kind of lint finding, a closed list: a range a formula reads that stops short of its data (a constant number stands
 *  directly below it, or, for a range of one row, directly to its right), a constant inside a formula, an input
 *  in a hidden row, column or sheet, a number stored as text, an error value, totals that do not cross-foot; and a
 *  formula the file holds in a form that could not be read, so that no other finding covers it and the cells it reads
 *  are not known. */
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
 *  last; its lint findings, and the kinds that were not looked for in it (a number stored as text, which can't be told
 *  yet), so that having no finding of one says nothing; its method notes; its second checks; and its grade facts (each
 *  bound input its capture grade capped by derivation, each unbound input testimony, each formula result undetermined
 *  as a third-party engine's value, whatever the recompute found; and, where a formula could not be read, the inputs it
 *  may read, undetermined as `unread`). Nothing about it is a gate. */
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
  readonly lint: readonly LintFinding[];
  readonly lintNotChecked: readonly LintKind[];
  readonly methodNotes: readonly MethodNote[];
  readonly checks: readonly SecondCheck[];
  readonly grade: GradeFacts;
};

/** The workbook is over its size bound in bytes or cells; the detail names its size and the bound. */
export type WorkbookOver = "workbook_over";
/** No workbook is held for that calculation, or the call may not see its capture or every bound source: it is
 *  withheld whole, as absent. */
// canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
export type WorkbookUnknown = "workbook_unknown";
/** The range holds formulas, overlaps a standing binding, or is not a rectangle of the workbook. */
export type RangeRefused = "range_refused";
/** No standing binding has that id. */
export type BindingWithdrawn = "binding_withdrawn";
/** The author of the workbook asks to check it. */
export type OwnCheckRefused = "own_check_refused";

/** Takes a captured spreadsheet, its question and period, and a project as focus (or `null`), and holds it as a
 *  calculation whose engine is that workbook, keyed by the captured file, as the caller's act. A live cloud
 *  spreadsheet is never an engine: only a capture is. It carries no rung, on the ground of an observation. */
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:88xr2y — A live cloud spreadsheet is never an engine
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

/** Takes a workbook, a sheet's range of input cells and its source, and binds them, as the caller's act. Rung:
 *  reversible, by `unbindWorkbookInput`. */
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
 *  structure (its extent and header), or an explanation of a lint finding. It carries no figure of its own: a recipe
 *  is evaluated only when a member creates the calculation. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
export type AnalysisProposal =
  | {
      readonly recipe: {
        readonly question: string;
        readonly kind: CalculationKind;
        readonly terms: Terms;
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
 *  suggestions are on. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const proposeToAnalysis: Op<
  Proposed<AnalysisProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | SuggestionsOff | TableUnknown | CaptureUnknown | DocumentNotInUse | WorkbookUnknown,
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
 *  `createCalculation`, a table's types or structure by `declareTable`, an explanation of lint by `noteLint`), refused
 *  with that act's codes, the uptake judged by `kernel/work`'s `judgeUptake` and kept. The member's reason is kept with
 *  the uptake, and is the method note of a calculation it makes. The assistant never accepts. Rung: reasoned, the
 *  heaviest of the acts it performs. */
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
  ArgumentsMalformed | NotAMember | ProposalUnknown,
  "authored"
> = setAsideAnalysisProposalImpl;

// ---- limiting a document afterward ----

/** Takes the handle, the reader of which projects are hidden and the reader of how whatever the record holds stands, and
 *  returns the reader by which is told what here rests on documents that are about to be limited to some projects, by no
 *  edge of the record. A table, a frozen set, a draw, a calculation (a workbook among them) or an ingest is seen only
 *  with everything it rests on, so one that rests on those documents alone goes with them, and counts only where
 *  something outside those projects cites it. Any other counts: one that rests on something besides that stays; one made
 *  in a project that is not among them, which is that project's work whatever it rests on; a draw whose visit's testimony
 *  or exhibit goes, since its spot check is then answered to nobody outside; a table a column of which is resolved
 *  through a crosswalk's table that goes, with what is computed over it or written from it, since whom its values name is
 *  then told by nothing; and a calculation given as the evidence of
 *  an occurrence of an obligation that stays. One made in a hidden project among them is seen by nobody outside, and
 *  counts for nothing.
 *
 *  Not told: a declaration of a table whose bytes another shows still, for what is computed over it; an adopted binding,
 *  which is its table's; the money facts written from a table, which `substrate/money` tells of; a proposal nobody has
 *  taken up; and a pattern's result, which the machine makes anew at each run. It answers `null` where how something it
 *  rests on stands can't be told. The composition root gives it `kernel/authority`'s `hiddenReader` and
 *  `kernel/passages`' `standsOutside` over the packages whose rows a set, a calculation or a table of uses may name,
 *  gives the reader to `intake/capture`'s `registerRestingReader`, and names this package among `CaptureStart.resting`. */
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
