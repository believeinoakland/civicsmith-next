// The contract of `substrate/analysis-proposals`: what is proposed in the analysis dimension, and how a member takes it
// up or sets it aside. A proposal is a recipe for a member's question, a table's column types, a table's structure, or an
// explanation of a finding of lint. A member asks here for one to be made (`askForAnalysis`). It is held apart in the
// meaning scope, labeled with who proposed it, and carries no figure of its own; nothing beneath this package reads one.
// What a proposal makes once it is taken up is kept beneath: a calculation and a note against lint in
// `substrate/analysis`, which judges a recipe and makes what a member takes up, and a table in `substrate/datasets`. The
// reader of what rests on a document about to be limited to some projects is
// told of no proposal: whoever may not see that document from then on is not told of the proposal either.
//
// Rule: the states of a proposal. It is open until a member takes it up, once and for good, or sets it aside; one set
// aside may be taken up later, and both acts are then kept. The act that decides it marks it in its own transaction, so
// of two at once that take it up one alone does.
//
// Rule: who a proposal is told to. One that names anything the call may not see, as that now stands, is as one not held:
// neither listed nor counted nor decided. One that the assistant sent in a run over a project may tell of that project's
// own work, so it is told only to a call that sees that project, by the run and never by what the assistant says; what a
// member takes up is the member's own from then on. What the assistant sent names no member, and is told to each member to whom
// it may suggest it, as that stands at that call (`SuggestionsReader`): one whose own suggestions are on, or who asked for it; what a member sent, to that member alone, while theirs are on. A call
// of the assistant's is told what it sent itself and nothing else, whatever anybody's suggestions are, so that a run that
// was stopped finds what it had sent and sends nothing twice.
// Whatever the assistant proposes here is its own words, a recipe, a table's types and structure and an explanation alike,
// which rest on all that its run had read: to a call that may not see all of that it is as one not held (the rule on a
// machine's words, `kernel/work`). Once something its run had read is expunged it goes, but what a member took up as it was.
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant

import type { Branded, Id, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { DespiteHold } from "@civicsmith/kernel-passages";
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
  FreeWords,
  OpenProposal,
  OwnWordsRequired,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  RouteAbsent,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  Analysis,
  CalculationId,
  ChoiceUnknown,
  EvidenceRefused,
  FiguresWait,
  FindingUnknown,
  InputUnknown,
  LintKind,
  PassagesUnreadable,
  PassageUnknown,
  PopulationMissing,
  RankingRefused,
  RecipeFor,
  RecipeRefused,
  ThresholdRefused,
  WorkbookUnknown,
} from "@civicsmith/substrate-analysis";
import type {
  ArgumentsMalformed,
  CaptureReader,
  CaptureUnknown,
  Column,
  Datasets,
  DateMalformed,
  DocumentNotInUse,
  FocusRefused,
  HypothesesUnreadable,
  HypothesisCited,
  NotAMember,
  PortRefused,
  SchemaRefused,
  SlotClosed,
  SourceExtent,
  TableKey,
  TableOver,
  TableSaid,
  TableUnknown,
  TextMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-datasets";
import type { JurisdictionReader, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import * as core from "./src/declare.ts";
import * as expunged from "./src/expunged.ts";
import { ANALYSIS_PROPOSALS_READINGS as READINGS } from "./src/readings.ts";
import * as start from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
export const ANALYSIS_PROPOSALS_PACKAGE: PackageDeclaration<MeaningScope> = core.ANALYSIS_PROPOSALS_PACKAGE;

/** What its rows name, for an export, stated for each table: the captured files that proposals of a table's structure
 *  name; and no text or history. None holds what a source gave of itself, so every table travels in both kinds of a
 *  team's copy. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_PROPOSALS_READINGS: OwnerReadings = READINGS;

/** This package's handle: given by the composition root to what fills the slot below and reads the feed. */
export type AnalysisProposals = Branded<object, "AnalysisProposals">;

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler and work; the
 *  handles of datasets and analysis; the jurisdiction reader, by which a telephone number or a street address is known;
 *  the capture reader; and the clock. */
export type AnalysisProposalsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly datasets: Datasets;
  readonly analysis: Analysis;
  readonly jurisdiction: JurisdictionReader;
  readonly captures: CaptureReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given, provides every op below, and registers one consumer with `kernel/scheduler`,
 *  `analysis-proposals-expunged`: a proposal that rests on a document since deleted, or on what was read in a file of one
 *  that has given way since to a copy without a passage (`readBefore` of `kernel/passages`), is told to nobody from the
 *  commit in which it was, and goes. Of one decided what was proposed goes, and what a member put in its place where
 *  that rests on what went; who decided it, how, when and why stay. What is made of the copy stands. Returns the handle,
 *  or refuses. Called once, at startup, after `startAnalysis`. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const startAnalysisProposals: (
  start: AnalysisProposalsStart,
) => Outcome<
  AnalysisProposals,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = start.startAnalysisProposals;

/** A position in what the next tells. */
export type AnalysisProposalsUnderHold = Branded<number, "AnalysisProposalsUnderHold">;
/** What so went though a hold stood: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const analysisProposalsExpungedUnderHold: (
  proposals: AnalysisProposals,
  after: AnalysisProposalsUnderHold | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<AnalysisProposalsUnderHold>[];
  readonly next: AnalysisProposalsUnderHold | null;
} = expunged.analysisProposalsExpungedUnderHold;

/** The three kinds of work asked for here (`askForAnalysis`), each received by `proposeToAnalysis`: a recipe for a
 *  member's question, a table's types or structure, and an explanation of lint. Taking one up never has a member vouch for a legal or
 *  authored statement. The composition root binds them to `kernel/work` with this package's hold. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export const ANALYSIS_WORK_KINDS: readonly [
  WorkKind<JsonValue, AnalysisProposal>,
  WorkKind<JsonValue, AnalysisProposal>,
  WorkKind<JsonValue, AnalysisProposal>,
] = core.ANALYSIS_WORK_KINDS;

/** Whether the assistant may suggest something in analysis to a member as it stands now, for a request, or for none
 *  (`null`): where they switched its suggestions on for their own account, false for one who never chose; and for a
 *  request that they made themselves whether or not they did. One made by another whose own are off is that other's
 *  alone, its words removed since or not. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export type SuggestionsReader = (member: Actor, request: string | null) => boolean;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/ai-accounts`' `suggestionsReader`, where a member's one switch for every kind of suggestion is kept, and with
 *  who asked for a request, which the member's route keeps. It is asked at each call and its answer never kept; until it
 *  is filled, every member's suggestions are off, and nothing is known as asked. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const registerSuggestionsReader: (
  proposals: AnalysisProposals,
  reader: SuggestionsReader,
) => Outcome<true, SlotClosed> = start.registerSuggestionsReader;

// ---- what is proposed ----

/** What is proposed in analysis, labeled as the proposer's own until a member adopts it: a recipe for a member's
 *  question, with the kind, terms, period and inputs the calculation would take, a table's column types, a table's
 *  structure (its extent and header; and, where a document tells it, what `substrate/datasets` holds as said of the
 *  table's data, with the passage that states how settled it is), or an explanation of a lint finding. It carries no
 *  figure of its own: a recipe is evaluated only when a member creates the calculation. A longer period in its terms is
 *  a suggestion, always `accepted`, which it is once a member takes the proposal up; one `asked` for is refused. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
export type AnalysisProposal =
  | { readonly recipe: RecipeFor }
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

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): all of it is the proposal. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const ANALYSIS_FREE_WORDS: FreeWords = core.ANALYSIS_FREE_WORDS;

/** Which text a refusal here calls wrong, told under `field` in its facts: a reason, an explanation of lint, a source's
 *  words, or the question a recipe is asked for. What the act beneath refuses it tells by its own (`RefusedPart` of
 *  `substrate/analysis`). */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type ProposalPart = "reason" | "note" | "words" | "question";

/** The calling member has not switched the assistant's suggestions on for their own account, or nothing can say that
 *  they have. */
export type SuggestionsOff = "suggestions_off";

// ---- what a member asks for ----

/** What a recipe is asked for from: the question in the member's own words, which the recipe repeats, and the tables, the
 *  documents, the money facts and the calculations they chose for it, one of any at least and 200 in all at most. Nothing
 *  else is looked for. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export type RecipeAsked = {
  readonly question: string;
  readonly tables: readonly TableKey[];
  readonly documents: readonly Id<string>[];
  readonly facts: readonly Id<string>[];
  readonly calculations: readonly CalculationId[];
};
/** What a member asks for, under the name of what is then proposed: a recipe; the types of a table's columns; where the
 *  table is in a captured file, and its headings; or what a finding of lint means, named as `readWorkbook` answers it. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export type AnalysisAsked =
  | { readonly recipe: RecipeAsked }
  | { readonly types: { readonly table: TableKey } }
  | { readonly structure: { readonly capture: Sha256Hex } }
  | {
      readonly lint: {
        readonly calculation: CalculationId;
        readonly kind: LintKind;
        readonly sheet: string;
        readonly cell: string;
      };
    };
/** What the request holds (`WorkRequest` of `kernel/work`): what was asked, and beside a table, a file or a workbook the
 *  document it is from, `null` where it is from none, since whoever does the work looks for nothing. */
export type AnalysisWork =
  | { readonly recipe: RecipeAsked }
  | { readonly types: { readonly table: TableKey; readonly document: Id<string> | null } }
  | { readonly structure: { readonly capture: Sha256Hex; readonly document: Id<string> } }
  | {
      readonly lint: Extract<AnalysisAsked, { readonly lint: unknown }>["lint"] & {
        readonly document: Id<string> | null;
      };
    };

/** A recipe is asked for from nothing. */
export type NothingChosen = "nothing_chosen";
/** A recipe is asked for from more than 200 things; the facts name how many (`size`) and the limit (`bound`). */
export type TooMany = "too_many";
/** The call sees no such project. */
export type ProjectUnknown = "project_unknown";
/** The member sees all they chose, but a run over the project they named, or over none, wouldn't: something of it is
 *  limited to another project. */
export type OutOfReach = "out_of_reach";

/** Takes what is asked and the project it is for (`null` for none), and asks for that work, answering the request's id.
 *  It writes nothing: the request goes to the member, who does the work or starts the assistant on it. It is taken from
 *  a member whose suggestions are off too, and in a team with no AI, and they may start the assistant on what they asked
 *  for all the same (`SuggestionsReader`). Refused where the call may not see something chosen or it is held out of use, and where a run
 *  over that project, or over the team's record alone, could not. What is limited to a project whose material is kept
 *  from AI is refused only as it is handed over, since a member may do the work themselves. A document, a money fact or
 *  a calculation that isn't there is `input_unknown`, named in the items. Of a finding of lint only its workbook and
 *  sheet are looked up: whether it is reported is judged as a note is taken up. Admitted to a member's own session.
 *  Rung: reversible. */
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export const askForAnalysis: Op<
  { readonly project: Id<string> | null; readonly ask: AnalysisAsked },
  { readonly request: WorkRequestId },
  | ArgumentsMalformed
  | NotAMember
  | ProjectUnknown
  | TextMalformed
  | ContactInText
  | NothingChosen
  | TooMany
  | TableUnknown
  | InputUnknown
  | CaptureUnknown
  | DocumentNotInUse
  | WorkbookUnknown
  | FindingUnknown
  | OutOfReach
  | RouteAbsent
  | ForeignCode,
  "authored"
> = core.askForAnalysis;

/** Takes the handle, the context of the call in which a request made here is handed over, the project its run would be
 *  over (`null` for none) and what it asks (`AnalysisWork`), and answers whether all it names is still there for such a
 *  run to read: some of it may have been removed, limited or held out of use since. The composition root asks it, for
 *  `slice/assistant`'s `mayHandOver`. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:2fvj3r — Expunging
export const analysisWorkStands: (
  proposals: AnalysisProposals,
  ctx: CallContext,
  project: Id<string> | null,
  ask: unknown,
) => Promise<boolean> = start.analysisWorkStands;

// ---- proposing, and taking up ----

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. A member's own call is refused while their suggestions are off, and what they send only
 *  they may read or take up. A call of the assistant's class names no member its run is for, so whoever starts the run
 *  sees that the member's suggestions are on or that they asked; what it sends is held, and is read and taken up only by
 *  members for whom that is so (`SuggestionsReader`). What a source's date is known by, and an explanation of lint, are the member's reasons once taken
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
> = core.proposeToAnalysis;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, that the call is told of (rule: who a
 *  proposal is told to), oldest first, each labeled with who proposed it and whether it is machine work; by `about`,
 *  those alone of runs over projects or questions named. To a member whose own suggestions are off it answers only
 *  those of requests they made themselves, and to a call of the assistant's only those that it sent itself. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const openAnalysisProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<AnalysisProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = core.openAnalysisProposals;

/** No proposal of that id is held, it is already taken up, or set aside where the act is to set it aside, it names
 *  something the caller may not see, it was sent in a run over a project they don't see, their own suggestions are off
 *  and it is of no request of theirs, it is of a request of another's whose are off, or another member sent it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal, set aside or not, and performs the act it proposes as the member's own (a recipe
 *  by `createCalculation` and an explanation of lint by `noteLint`, both of `substrate/analysis`, a table's types or
 *  structure by `declareTable` of `substrate/datasets`), refused with that act's codes, the uptake judged by
 *  `kernel/work`'s `judgeUptake` and kept, in the act's own transaction. The member's reason is kept with the uptake,
 *  and is the method note of a calculation it makes, which is of the project over which the run was that sent its recipe,
 *  or of none where the member takes no part in that. The assistant never accepts. Rung: reasoned, the heaviest of the acts
 *  it performs. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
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
> = core.acceptAnalysisProposal;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open, and it is kept apart with who set it
 *  aside, when and why, until a member takes it up. Refused, as its acceptance is, where it is not held, is already
 *  taken up or set aside, or where the caller is not told of it (rule: who a proposal is told to). */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideAnalysisProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = core.setAsideAnalysisProposal;
