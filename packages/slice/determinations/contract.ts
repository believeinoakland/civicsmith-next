// The contract of `slice/determinations`: a member's judgment of one government act against the norms that bind the
// office that did it. A determination names the act, the findings it rests on and one or more norms held in the team's
// record, and states for each norm that the act complied, did not, or that it is unclear, with the questions still
// open. Here too stand what follows from a breach (whom it harmed, by how much, whether that came of the act, and
// whether it was put right), what a later act cured, and a team's record of what changed for the better.
//
// The machine sets what a norm requires beside what was done, and never says which outcome that is. Nothing here holds
// a significance, a severity, a priority or a score, joins the outcomes of several norms into one, or adds amounts that
// were computed to amounts that a member assessed. What to do about a breach is `slice/action`'s; how an office is
// pressed through stages is `slice/escalation`'s. It lives in the meaning scope.
//
// Each record here names the project it was made in, and is seen by those who may see that project's thinking and by
// nobody else: to any other call it answers exactly as one that does not exist, and no list, total or refusal turns on
// it. A member invited who has not joined sees none. Whoever sees a record and may not see something it names (a
// finding, a norm, a passage, a figure's source) is told that something is withheld, and not what or how many. No
// record is ever edited: a later one takes its place, with a reason, and the earlier stays readable.

import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { FindingRole } from "@civicsmith/slice-case-document";
import type { Contents, ContentUnknown, NotCitableNow, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { Contradictions, SideName, SideShown } from "@civicsmith/slice-contradiction";
import type { TeamText } from "@civicsmith/slice-find";
import type { AcceptedWorkFacts, ImportedFindingRef, Importing, NotAccepted } from "@civicsmith/slice-import";
import type {
  Inquiries,
  PersonUnacknowledged,
  QuestionId,
  QuestionOpener,
  QuestionUnknown,
} from "@civicsmith/slice-inquiry";
import type { DemandKindReader, OpenedReader } from "@civicsmith/slice-projects";
import type {
  CaseUnknown,
  EditionRef,
  EditionUnknown,
  FindingUnknown,
  Publication,
} from "@civicsmith/slice-publication";
import type { Analysis, CalculationId, CalculationUnknown, Value } from "@civicsmith/substrate-analysis";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { FactUnknown, Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { Binding, InForceAnswer, NormId, Norms, NormUnknown, PortionUnknown } from "@civicsmith/substrate-norms";
import type { EventId, EventUnknown, Participant, Time } from "@civicsmith/substrate-time";
import { DETERMINATIONS_TEAM_TEXTS as DETERMINATIONS_TEAM_TEXTSImpl } from "./src/bundles.ts";
import { outcomesPublished as outcomesPublishedImpl } from "./src/carrying.ts";
import {
  askForComparison as askForComparisonImpl,
  COMPARISON_WORK as COMPARISON_WORKImpl,
  carryOutcome as carryOutcomeImpl,
  comparisonFrom as comparisonFromImpl,
  consequencesOf as consequencesOfImpl,
  DETERMINATIONS_PACKAGE as DETERMINATIONS_PACKAGEImpl,
  determinations as determinationsImpl,
  determine as determineImpl,
  endCure as endCureImpl,
  expungeFromDeterminations as expungeFromDeterminationsImpl,
  linkCure as linkCureImpl,
  openComparisons as openComparisonsImpl,
  outcomesCarried as outcomesCarriedImpl,
  proposeComparison as proposeComparisonImpl,
  readDetermination as readDeterminationImpl,
  readSuccess as readSuccessImpl,
  recordConsequence as recordConsequenceImpl,
  recordSuccess as recordSuccessImpl,
  reevaluate as reevaluateImpl,
  reviseConsequence as reviseConsequenceImpl,
  setComparisonAside as setComparisonAsideImpl,
  stateAddressed as stateAddressedImpl,
  successRecords as successRecordsImpl,
  supersede as supersedeImpl,
  withdrawCarried as withdrawCarriedImpl,
} from "./src/declare.ts";
import { determinationsExpungedUnderHold as determinationsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  breachEnded as breachEndedImpl,
  breachStands as breachStandsImpl,
  determinationOf as determinationOfImpl,
  determinationsChangedAfter as determinationsChangedAfterImpl,
  registerOpened as registerOpenedImpl,
  registerOwnActs as registerOwnActsImpl,
} from "./src/handle.ts";
import {
  CONSEQUENCE_ID as CONSEQUENCE_IDImpl,
  DETERMINATION_ID as DETERMINATION_IDImpl,
  DETERMINATIONS_TYPES as DETERMINATIONS_TYPESImpl,
  SUCCESS_ID as SUCCESS_IDImpl,
} from "./src/ids.ts";
import { DETERMINATIONS_ITEMS as DETERMINATIONS_ITEMSImpl } from "./src/items.ts";
import {
  DETERMINATIONS_MAX as DETERMINATIONS_MAXImpl,
  DETERMINATIONS_PAGE_MAX as DETERMINATIONS_PAGE_MAXImpl,
  DETERMINATIONS_TEXT_MAX as DETERMINATIONS_TEXT_MAXImpl,
} from "./src/limits.ts";
import { DETERMINATIONS_READINGS as DETERMINATIONS_READINGSImpl } from "./src/readings.ts";
import { startDeterminations as startDeterminationsImpl } from "./src/start.ts";

// ---- binding ----

/** What determinations declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Every record a member made here is exported, marked with its project; comparisons not yet used are
 *  not. A purge of a project's records clears them with what was done on each. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const DETERMINATIONS_PACKAGE: PackageDeclaration<MeaningScope> = DETERMINATIONS_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DETERMINATIONS_READINGS: OwnerReadings = DETERMINATIONS_READINGSImpl;

/** A determination's id kind: prefix `DETR`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const DETERMINATION_ID: IdKind<"DETR"> = DETERMINATION_IDImpl;
/** A determination's id. */
export type DeterminationId = Id<"DETR">;
/** The id kind of one part of what a breach did: prefix `HARM`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CONSEQUENCE_ID: IdKind<"HARM"> = CONSEQUENCE_IDImpl;
/** The id of one part of a consequence. */
export type ConsequenceId = Id<"HARM">;
/** A success record's id kind: prefix `GAIN`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SUCCESS_ID: IdKind<"GAIN"> = SUCCESS_IDImpl;
/** A success record's id. */
export type SuccessId = Id<"GAIN">;

/** The types of its three bundles, each with one state. An action, an escalation or a plan cites one by an edge, so
 *  that whatever moves it reaches them. */
export const DETERMINATIONS_TYPES: readonly BundleType[] = DETERMINATIONS_TYPESImpl;

/** What of these a search of the team's texts may find (`registerTeamText`): a determination's cause and notes, whom a
 *  consequence reached in words, and a success record's statement. A person a document names is found through the
 *  document. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const DETERMINATIONS_TEAM_TEXTS: readonly TeamText[] = DETERMINATIONS_TEAM_TEXTSImpl;

/** Determinations' handle, given by the composition root to the packages that depend on it. */
export type Determinations = Branded<object, "Determinations">;

/** A finding of a case that was checked for publication and is held unsigned: the prepared case; the edition it would
 *  be; the finding, at the version pinned, in what role; and when it was checked. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export type HeldFinding = {
  readonly preparation: Id<"PREP">;
  readonly as: EditionRef;
  readonly finding: QuestionId;
  readonly version: string;
  readonly role: FindingRole;
  readonly checkedAt: Instant;
};
/** Where a held case stands. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type HeldStands =
  | { readonly is: "held" }
  | { readonly is: "void" }
  | { readonly is: "published"; readonly as: EditionRef }
  | { readonly is: "undetermined" };
/** What determinations asks of the package that prepares cases, made by the composition root from
 *  `slice/case-preparation`'s `heldFindings`, `heldStateOf` and `heldMovedAfter`. `findings` applies the call's sight,
 *  and says in `untold` whether other prepared cases have the finding whose state can't be told; the others apply no
 *  sight. `stands` answers `null` for no such prepared case. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type HeldCases = {
  readonly findings: (
    ctx: CallContext,
    project: unknown,
    question: unknown,
  ) => { readonly held: readonly HeldFinding[]; readonly untold: boolean };
  readonly stands: (project: Id<string>, preparation: Id<string>) => HeldStands | null;
  readonly movedAfter: (
    project: Id<string>,
    after: number | null,
    limit: number,
  ) => {
    readonly moved: readonly { readonly preparation: Id<string>; readonly at: Instant }[];
    readonly next: number | null;
  };
};

/** What determinations is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound
 *  with `COMPARISON_WORK`, and items, bound with `DETERMINATIONS_ITEMS`; its hold on questions it opens; the handles
 *  it reads by; the reader of held cases; authority's readers; the kinds of lawful demand the active profiles list;
 *  the scheduler's own context, which sees the whole record, admitted once after the start (it throws before); the
 *  clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DeterminationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly publication: Publication;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly norms: Norms;
  readonly time: Time;
  readonly entities: Entities;
  readonly analysis: Analysis;
  readonly money: Money;
  readonly held: HeldCases;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What determinations registers with the scheduler: it reads what moved in the published record, in imported cases
 *  and in each project's held cases, notes once which determinations came to read undetermined or moved to an edition
 *  (`determinationsChangedAfter`), and has the record flag what cites one that came to read so. No feed tells that a
 *  held case's check can't be read, so it asks that of each at every firing, and one unread only between two is not
 *  noted and ends by itself. What only stirred is worked out at each read, and noted nowhere. It takes a bounded batch
 *  a firing, writes what it found before it moves its positions, wants no wake with nothing to read, and asks no AI
 *  and no outside host. A read never waits for it: standing is worked out each time. What has waited longest goes
 *  first. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type DeterminationsConsumer = "determination-standing";

/** Takes what determinations is given; registers with the record its types, the edge kind `cures`, the checks that only
 *  its own acts write its bundles, and the project each names as the reader of its focus; registers its consumer and
 *  its producer of items; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and has joined the record's project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const startDeterminations: (
  start: DeterminationsStart,
) => Outcome<
  Determinations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startDeterminationsImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const DETERMINATIONS_PAGE_MAX: 200 = DETERMINATIONS_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type DeterminationsPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** The longest texts, in characters: a cause, a statement, a rationale or a reason; a note on a row, whom a consequence
 *  reached, a figure's label or a question. */
export const DETERMINATIONS_TEXT_MAX: { readonly statement: 2000; readonly note: 500 } = DETERMINATIONS_TEXT_MAXImpl;
/** The most one record holds: findings; norms; rows, over all its norms; questions for one norm; pieces or findings
 *  given as evidence for one statement; a success record's figures. */
export const DETERMINATIONS_MAX: {
  readonly findings: 50;
  readonly norms: 50;
  readonly rows: 200;
  readonly questions: 20;
  readonly evidence: 50;
  readonly figures: 20;
} = DETERMINATIONS_MAXImpl;
/** One of those bounds is passed; the refusal's items name which, as `TooManyOf` has it. */
export type TooMany = "too_many";
/** Which of the bounds is passed. */
export type TooManyOf = keyof typeof DETERMINATIONS_MAX;
/** A text is blank, longer than its bound, or not one a document can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** A day is not a calendar day, `YYYY-MM-DD`, a period ends before it starts, or something said to have happened lies
 *  ahead. */
export type DayMalformed = "day_malformed";

/** What a member writes, with the mark of the machine's draft it began as, `null` for none. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** The id of one act on a record here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type DeterminationActId = Branded<string, "DeterminationActId">;
/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the draft's mark. */
export type Written = {
  readonly act: DeterminationActId;
  readonly words: string | null;
  readonly drafted: DraftMark | null;
};

/** What a statement is shown by, as an op is given it, unchecked: a piece of a document, or a question the team
 *  answered. */
export type EvidenceAsked = { readonly piece: PieceAsked } | { readonly question: string };
/** The same as it is read. */
export type Evidence = { readonly piece: PieceNamed } | { readonly question: QuestionId };
/** Why something given as evidence is not taken: no such piece or question that the call may see, or a piece that
 *  cannot be cited now. The detail names which. */
export type EvidenceRefused = ContentUnknown | NotCitableNow | QuestionUnknown;

/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- the act judged ----

/** The act a determination judges: the event it is; the office whose duty is judged; and the pieces that show it was
 *  done. An event is recorded first (`substrate/time`), and one the record calls by an older identifier is named by its
 *  event. */
// canon:ca7gvc — The act a determination judges is an event
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type ActAsked = {
  readonly event: string;
  readonly office: string;
  readonly shownBy: readonly PieceAsked[];
};
/** The act as it is read: with it, the people who decided, signed or carried it out, as its event names them beside
 *  the office. Nothing here judges any of them. The event is `null`, with nobody who acted, and so is the office, where
 *  it is withheld from the call. */
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type ActShown = {
  readonly event: EventId | null;
  readonly office: EntityId | null;
  readonly shownBy: readonly PieceNamed[];
  readonly actors: readonly AsData<Participant>[];
};
/** What is named as the office is no office: a person, or a body of another kind. A determination judges an office's
 *  duty alone. */
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type NotAnOffice = "not_an_office";
/** No piece shows that the act was done. */
export type ActUnshown = "act_unshown";

// ---- what it rests on ----

/** A finding a determination is to rest on, unchecked: of a case the team published, at an edition; of a case of the
 *  same project that is checked and held; or of another team, as the team accepted it: the imported edition's own id
 *  with its number, and the finding, as a leg names it. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
export type FindingAsked =
  | { readonly from: "published"; readonly case: string; readonly edition: number; readonly finding: string }
  | { readonly from: "held"; readonly preparation: string; readonly finding: string }
  | { readonly from: "accepted"; readonly imported: string; readonly edition: number; readonly finding: string };
/** Nothing is named that the act rests on. */
export type FindingsMissing = "findings_missing";
/** The edition is withdrawn or deleted, or the case has a newer one; the refusal's items name the case and which of
 *  them (`EditionNotStandingWhy`). A determination is not begun on it. */
export type EditionNotStanding = "edition_not_standing";
/** Why an edition is not one to begin on. */
export type EditionNotStandingWhy = "withdrawn" | "deleted" | "superseded";
/** The caller's project has no such prepared case holding the finding now: its check was never made, or is void. The
 *  checks are run again first. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type NotHeld = "not_held";
/** A prepared case of the caller's project has the finding, and whether its check still holds can't be told now. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldUntold = "held_untold";
/** Why a finding is not one to rest on; the detail names it. */
export type FindingRefused = EditionUnknown | FindingUnknown | EditionNotStanding | NotHeld | HeldUntold | NotAccepted;

/** A finding as a determination reads it now. `published`: at the edition pinned, or at the one its held case became,
 *  in which case `checkedAt` says when it was checked first. `held`: checked for publication on that instant and not
 *  yet published, which everything resting on it says. `accepted`: another team's, with what `slice/import` says of
 *  whose it is, their stake, when it was accepted, and what it lacks; it is read as its edition states it, and never as
 *  stronger. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
// canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type RestsOn =
  | {
      readonly from: "published";
      readonly at: EditionRef;
      readonly finding: QuestionId;
      readonly checkedAt: Instant | null;
    }
  | ({ readonly from: "held" } & HeldFinding)
  | {
      readonly from: "accepted";
      readonly finding: ImportedFindingRef;
      readonly work: AsData<AcceptedWorkFacts> | null;
    };

// ---- the outcome for each norm ----

/** What a member finds of an act against one norm. */
// canon:16nmcn — Determination
export type NormOutcome = "compliant" | "noncompliant" | "unclear";

/** What was done, on one row: a piece of a document; or, over many acts, a calculation, which carries what it counted
 *  and out of how many. */
// canon:rq3rct — Measuring conduct against a norm
export type DidAsked = { readonly piece: PieceAsked } | { readonly calculation: string };
/** The same as it is read, with the calculation's result and what it is out of, both `null` where the call may not see
 *  them or they can't be read. */
// canon:rq3rct — Measuring conduct against a norm
export type Did =
  | { readonly piece: PieceNamed }
  | { readonly calculation: CalculationId; readonly value: Value | null; readonly outOf: Value | null };
/** One row of a comparison, unchecked: what the norm requires, as a piece of its text; what was done, or `null` where
 *  the record doesn't show it; how the two sit; and a note or `null`. */
// canon:rq3rct — Measuring conduct against a norm
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
export type RowAsked = {
  readonly requires: PieceAsked;
  readonly did: DidAsked | null;
  readonly reading: "aligns" | "diverges" | "open";
  readonly note: Wording | null;
};
/** One row as it is read. Where the norm does not bind the office, one that diverges reads `below_benchmark`, and
 *  never as a breach. */
// canon:rq3rct — Measuring conduct against a norm
export type Row = {
  readonly requires: PieceNamed;
  readonly did: Did | null;
  readonly reading: "aligns" | "diverges" | "open" | "below_benchmark";
  readonly note: Written | null;
};
/** A row's calculation says nothing of what it is out of, so it is no measure of conduct. */
// canon:rq3rct — Measuring conduct against a norm
export type DenominatorMissing = "denominator_missing";

/** A question an unclear outcome leaves open: one that is held, which must be open, or new words, which the act asks as
 *  a question of the determination's project in the same commit; `acknowledged` names the persons in no public role
 *  that the member means to name. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type OpenAsked =
  { readonly question: string } | { readonly ask: Wording; readonly acknowledged: readonly string[] };
/** The norm's outcome is unclear and names no question. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type QuestionsMissing = "questions_missing";
/** The question named is answered, set aside or divided. It is reopened first, or another is asked. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type QuestionNotOpen = "question_not_open";

/** One norm and what the member finds of the act against it, unchecked: the norm, and one portion of it or `null` for
 *  the whole; the outcome; the rows it was drawn from; and, for an unclear one and for no other, the questions. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type NormAsked = {
  readonly norm: string;
  readonly portion: string | null;
  readonly outcome: NormOutcome;
  readonly rows: readonly RowAsked[];
  readonly questions: readonly OpenAsked[];
};
/** No norm is named, or the same norm and portion twice. */
export type NormsMalformed = "norms_malformed";
/** The norm's text is not held, or the member may not read it, so no act is judged against it, whatever the outcome. */
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export type NormNotAMeasure = "norm_not_a_measure";
/** The norm was not in force on the act's date, or another overrode the portion then. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export type NormNotInForce = "norm_not_in_force";
/** The norm does not bind the office, so nothing is noncompliant with it: it is a benchmark. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type NormNotBinding = "norm_not_binding";
/** Whether the norm binds the office can't be told, so nothing is noncompliant with it until a member settles that
 *  among the norms. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type NormBindingUndetermined = "norm_binding_undetermined";
/** Why a norm is refused; the detail names it. */
export type NormRefused =
  | NormUnknown
  | PortionUnknown
  | NormsMalformed
  | NormNotAMeasure
  | NormNotInForce
  | NormNotBinding
  | NormBindingUndetermined;

/** One norm of a determination as it is read. `outcome` is how it reads now: the member's, or `undetermined` while the
 *  determination is (`Standing`), when `determined` still says what the member found. `inForce` and `binds` are the
 *  norm's own answers for the act's date, read anew: an undetermined one is stated with its reason, as is one that a
 *  date known only to a month or a year doesn't decide, the version in force among it; both are `null` where the act
 *  is withheld from the call. `disagrees` says that the rows point the other way from the outcome, which is stated and
 *  corrects nothing; it is `null` where a row is withheld from the call and the others don't tell. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type NormShown = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly outcome: NormOutcome | "undetermined";
  readonly determined: NormOutcome;
  readonly inForce: AsJson<InForceAnswer> | null;
  readonly binds: AsJson<Binding> | null;
  readonly rows: readonly Row[];
  readonly disagrees: boolean | null;
  readonly questions: readonly QuestionId[];
};

/** Why the act fell short of the norm, as a member states it, with what shows it. A determination with none says that
 *  the cause is not established. It is no recommendation: what should be done is an action. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseAsked = { readonly says: Wording; readonly shownBy: readonly EvidenceAsked[] };
/** A cause is stated and nothing shows it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseUnshown = "cause_unshown";
/** A cause is stated, and no norm is found noncompliant: nothing fell short for it to explain. A case that stated one
 *  could not be prepared (`determination_overstated` of `slice/case-document`). */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseOfNoBreach = "cause_of_no_breach";

// ---- determining ----

/** What a determination states, unchecked: the project it is made in; the act; the findings it rests on; each norm with
 *  its outcome; the cause, or `null`; and the comparison the member drew on, or `null`. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:rkdgqw — A determination is made only against a norm held in the team's own record
export type DeterminationAsked = {
  readonly project: string;
  readonly act: ActAsked;
  readonly findings: readonly FindingAsked[];
  readonly norms: readonly NormAsked[];
  readonly cause: CauseAsked | null;
  readonly comparison: string | null;
};
/** Why what a determination states is refused, for the first thing found, in the order a determination states it. */
export type DeterminationRefused =
  | EventUnknown
  | EntityUnknown
  | NotAnOffice
  | ActUnshown
  | FindingsMissing
  | FindingRefused
  | NormRefused
  | EvidenceRefused
  | CalculationUnknown
  | DenominatorMissing
  | QuestionsMissing
  | QuestionNotOpen
  | PersonUnacknowledged
  | CauseUnshown
  | CauseOfNoBreach
  | ComparisonUnknown
  | TooMany;

/** Takes what a determination states and records it as the member's. Any outcome asks for the same things and is kept
 *  with the same care. The questions an unclear outcome asks anew are opened in the same commit, or nothing is
 *  written. It waits for no other member. Rung: reasoned. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:h7kqz5 — A determination is always made by a member of the team itself
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
// canon:6yerxn — A member takes every act that commits the team
export const determine: Op<
  DeterminationAsked,
  { readonly determination: DeterminationId },
  ActRefused | DeterminationRefused,
  "authored"
> = determineImpl;

/** No determination has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DeterminationUnknown = "determination_unknown";
/** Another determination has taken this one's place; the detail names it, where the caller may see it. */
export type DeterminationSuperseded = "determination_superseded";
/** Takes a determination, what a new one of the same act in the same project states, and why, and records the new one
 *  in its place. The earlier one stays readable, and what rests on it is marked.
 *
 *  What was recorded of a breach goes on with it: for each norm and portion that both find noncompliant, the parts of
 *  its consequence, what was said of them and the cure it has are read under the new one from then on, with their ids.
 *  So is a cure that the earlier gave, where the new one finds the act compliant with the same norm. The rest stays
 *  with the earlier one, and counts for nothing under the new. Rung: reasoned. */
// canon:cyhzyr — Matter
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const supersede: Op<
  { readonly determination: string; readonly by: Omit<DeterminationAsked, "project">; readonly reason: Wording },
  { readonly determination: DeterminationId },
  ActRefused | DeterminationUnknown | DeterminationSuperseded | ActDiffers | DeterminationRefused,
  "authored"
> = supersedeImpl;
/** The new determination judges another event or another office. It is made on its own. */
export type ActDiffers = "act_differs";

/** How a determination read when a member looked at it, opaque; given back with an act that judges it again. */
// canon:343836 — A write over a stale base is never silently applied
export type DeterminationSeen = Branded<string, "DeterminationSeen">;
/** Something it rests on changed since the member read it. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type DeterminationMoved = "determination_moved";
/** Takes a determination that something moved under, how it read, the findings it is to rest on from now or `null` for
 *  the same as they stand, and why, and records that the member looked again and that every outcome stands. It is the
 *  one way back from `undetermined` that changes no outcome, and clears the record's flag. While a finding it would
 *  rest on is no longer one to rest on, it is refused. To change an outcome, it is superseded. Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export const reevaluate: Op<
  {
    readonly determination: string;
    readonly seen: string;
    readonly findings: readonly FindingAsked[] | null;
    readonly reason: Wording;
  },
  { readonly determination: DeterminationShown },
  | ActRefused
  | DeterminationUnknown
  | DeterminationSuperseded
  | DeterminationMoved
  | FindingsMissing
  | FindingRefused
  | NormRefused
  | TooMany,
  "authored"
> = reevaluateImpl;

// ---- how it stands, and reading it ----

/** Something that leaves a determination undetermined until a member looks again: the check behind a held finding is
 *  void, or can't be read; the source team withdrew, deleted or replaced the edition accepted; the team's acceptance of
 *  it is no longer in force; or the team's own edition was withdrawn or deleted. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export type Unsettled =
  "check_void" | "check_unread" | "source_moved" | "acceptance_ended" | "edition_withdrawn" | "edition_deleted";
/** Something that moved under a determination and changes no outcome: a finding was reopened, or a newer edition of its
 *  case was published; a norm's force or binding on the act's date reads otherwise; the event was placed at another
 *  date, or its participants changed; a piece stands no longer in the newest copy; a calculation has a changed input;
 *  or the record flagged something it cites. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type Stirred =
  | "finding_reopened"
  | "newer_edition"
  | "norm_reads_otherwise"
  | "event_moved"
  | "piece_moved"
  | "figure_moved"
  | "flagged";
/** How a determination stands, worked out at each read and stored nowhere. `live` with what stirred since the last look
 *  at it; `undetermined`, with every cause; or `superseded`, by which, `null` where the call may not see it. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:8ghvb1 — Undetermined is a first-class answer
export type Standing =
  | { readonly is: "live"; readonly stirred: readonly Stirred[] }
  | { readonly is: "undetermined"; readonly because: readonly Unsettled[]; readonly stirred: readonly Stirred[] }
  | { readonly is: "superseded"; readonly by: DeterminationId | null };

/** A determination as it is listed: its id; its project; the event and the office judged; each norm with its outcome
 *  as it reads now, never joined into one; how it stands; whether any part is withheld from the call; by whom and
 *  when. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export type DeterminationListed = {
  readonly determination: DeterminationId;
  readonly project: Id<string>;
  readonly act: Pick<ActShown, "event" | "office">;
  readonly norms: readonly Pick<NormShown, "norm" | "portion" | "outcome" | "determined">[];
  readonly standing: Standing;
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** A determination as its page reads it: what a list shows; the act with those who acted; what it rests on; each norm
 *  whole; the cause, `null` where none is established; the comparison it drew on, and whether the machine prepared it;
 *  the one it took the place of, with why; each time a member looked again, with why, the oldest first; what cured it
 *  and what it cures; and how it read. */
// canon:cyhzyr — Matter
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type DeterminationShown = Omit<DeterminationListed, "act" | "norms"> & {
  readonly act: ActShown;
  readonly rests: readonly RestsOn[];
  readonly norms: readonly NormShown[];
  readonly cause: { readonly says: Written; readonly shownBy: readonly Evidence[] } | null;
  readonly comparison: { readonly proposal: WorkProposalId; readonly machine: boolean } | null;
  readonly supersedes: { readonly determination: DeterminationId; readonly why: Written } | null;
  readonly lookedAgain: readonly { readonly by: Actor; readonly at: Instant; readonly why: Written }[];
  readonly curedBy: readonly CureShown[];
  readonly cures: readonly CureShown[];
  readonly seen: DeterminationSeen;
};
/** Takes a determination and answers it whole, as far as the call may see. */
// canon:cyhzyr — Matter
export const readDetermination: Op<
  { readonly determination: string },
  { readonly determination: DeterminationShown },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = readDeterminationImpl;
/** Takes what to list by, each `null` for any: a project, an event, an office, a norm, a finding, an outcome; whether
 *  superseded ones are listed too; a position (or `null`) and a limit; and answers the determinations the call may see,
 *  newest first. Compliant ones are listed like any other. To list by something the call may not see answers none, as
 *  by an id that names nothing. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const determinations: Op<
  {
    readonly project: string | null;
    readonly event: string | null;
    readonly office: string | null;
    readonly norm: string | null;
    readonly finding: string | null;
    readonly outcome: NormOutcome | null;
    readonly superseded: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  DeterminationsPage<DeterminationListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = determinationsImpl;

// ---- the comparison prepared before it ----

/** A comparison of an act with norms, as whoever does the work sends it: the project; the act, by its event and office;
 *  for each norm the rows; and what stays unanswered. It has no place for an outcome. */
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
export type ComparisonProposal = {
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly norms: readonly Pick<NormAsked, "norm" | "portion" | "rows">[];
  readonly unanswered: readonly string[];
};
/** The kind of work by which a member has an act set beside norms. Drawing on one vouches for nothing: the outcomes are
 *  the member's own. */
// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const COMPARISON_WORK: WorkKind<
  {
    readonly project: string;
    readonly event: string;
    readonly office: string;
    readonly norms: readonly { readonly norm: string; readonly portion: string | null }[];
  },
  ComparisonProposal
> = COMPARISON_WORKImpl;
/** Takes a project the member has joined, an act and the norms, and asks for a comparison: the request goes to the
 *  member, who may do it or hand it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForComparison: Op<
  {
    readonly project: string;
    readonly event: string;
    readonly office: string;
    readonly norms: readonly { readonly norm: string; readonly portion: string | null }[];
  },
  { readonly request: string },
  ActRefused | EventUnknown | EntityUnknown | NotAnOffice | NormUnknown | PortionUnknown | TooMany | ForeignCode,
  "authored"
> = askForComparisonImpl;
/** Takes a comparison and holds it apart, labeled the machine's where the assistant sent it. It is no determination,
 *  and a row against a norm that does not bind reads `below_benchmark` here as everywhere. Admitted to a member's
 *  session and to the assistant. */
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeComparison: Op<
  Proposed<ComparisonProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | PositionCode
  | EventUnknown
  | EntityUnknown
  | NotAnOffice
  | NormUnknown
  | PortionUnknown
  | EvidenceRefused
  | CalculationUnknown
  | DenominatorMissing
  | TextMalformed
  | TooMany,
  "propose"
> = proposeComparisonImpl;
/** A comparison as it is read: as it was sent, but that a row which diverges from a norm that does not bind the office
 *  reads `below_benchmark`. */
// canon:rq3rct — Measuring conduct against a norm
export type ComparisonShown = Omit<ComparisonProposal, "norms"> & {
  readonly norms: readonly (Pick<NormAsked, "norm" | "portion"> & {
    readonly rows: readonly (Omit<RowAsked, "reading"> & { readonly reading: Row["reading"] })[];
  })[];
};
/** Answers the comparisons no member has drawn on or set aside that name nothing the call may not see, to whoever may
 *  see their project's own thinking. */
// canon:3c03sk — Proposal
export const openComparisons: Op<
  OpenProposalsAsked,
  readonly OpenProposal<ComparisonShown>[],
  ArgumentsMalformed,
  "look"
> = openComparisonsImpl;
/** The comparison is not held, was set aside, or names something the call may not see; all alike. */
export type ComparisonUnknown = "comparison_unknown";
/** Takes a comparison and why, or `null`, and sets it aside for good. A determination takes one up by naming it, and
 *  the record keeps which. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setComparisonAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ComparisonUnknown,
  "authored"
> = setComparisonAsideImpl;
/** The question was not opened from a conflict in the record that the call may see both sides of. */
export type NotAContradiction = "not_a_contradiction";
/** Takes a question opened from a conflict, and which of its two sides the member says states the standard, and answers
 *  the two as a determination may start from them: what is required and what was done, each in the record's words with
 *  its source and date. The side is the member's to name. It answers no cause and no outcome. */
// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
export const comparisonFrom: Op<
  { readonly question: string; readonly standard: SideName },
  { readonly requires: SideShown; readonly did: SideShown },
  ArgumentsMalformed | NotAContradiction,
  "look"
> = comparisonFromImpl;

// ---- what a breach did ----

/** Whom or what a consequence reached, unchecked: a class of people, a fund, a program or a service, in words, with
 *  the entity it is where the record holds one; a body, which is an entity that is an office or an organization; or a
 *  person, by the piece of a document that names them. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
export type AffectedAsked =
  | {
      readonly is: "class" | "fund" | "program" | "service";
      readonly says: Wording;
      readonly entity: string | null;
    }
  | { readonly is: "body"; readonly entity: string }
  | { readonly is: "person"; readonly entity: string; readonly namedIn: PieceAsked };
/** The same as it is read. A person is shown to members as the record holds them; whether anything published may name
 *  one is judged where it is published. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
export type Affected =
  | {
      readonly is: "class" | "fund" | "program" | "service";
      readonly says: Written;
      readonly entity: EntityId | null;
    }
  | { readonly is: "body"; readonly entity: EntityId }
  | { readonly is: "person"; readonly entity: EntityId; readonly namedIn: PieceNamed };
/** The piece given does not name that person. Nobody is recorded as harmed whom no document names. */
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
export type PersonNotNamed = "person_not_named";

/** What a consequence is measured in, unchecked, with its unit: money, in a currency by its three-letter code; time, in
 *  a unit of it; people; or benefits, services or anything else counted, with what one of them is, in words. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type MeasureAsked =
  | { readonly in: "money"; readonly currency: string }
  | { readonly in: "time"; readonly unit: "hours" | "days" | "business days" | "months" | "years" }
  | { readonly in: "people" }
  | { readonly in: "benefits" | "services" | "count"; readonly each: Wording };
/** The same as it is read. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type Measure =
  | Exclude<MeasureAsked, { readonly each: Wording }>
  | { readonly in: "benefits" | "services" | "count"; readonly each: Written };
/** Where a figure is computed from: a calculation the record holds, or one fact about money. No figure is computed
 *  here. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export type FigureFrom = { readonly calculation: string } | { readonly fact: string };
/** A figure computed from the record, read anew each time: where from, its value and its grade, both `null` where the
 *  call may not see what it comes from. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export type FigureRead = {
  readonly from: { readonly calculation: CalculationId } | { readonly fact: MoneyFactId };
  readonly value: Value | null;
  readonly grade: Grade | null;
};
/** How much, unchecked: computed from the record; assessed by the member, as exact decimals from least to most, which
 *  are equal for a single figure, with how they came to it and what it rests on, which may be nothing and is then said
 *  so; or undetermined, with why. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type ExtentAsked =
  | { readonly state: "computed"; readonly from: FigureFrom }
  | {
      readonly state: "assessed";
      readonly least: string;
      readonly most: string;
      readonly how: Wording;
      readonly restsOn: readonly EvidenceAsked[];
    }
  | { readonly state: "undetermined"; readonly why: Wording };
/** The same as it is read, each as what it is. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type Extent =
  | ({ readonly state: "computed" } & FigureRead)
  | {
      readonly state: "assessed";
      readonly least: string;
      readonly most: string;
      readonly how: Written;
      readonly restsOn: readonly Evidence[];
    }
  | { readonly state: "undetermined"; readonly why: Written };
/** An assessed amount is no exact decimal, the most is under the least, or a currency is no three-letter code. */
export type AmountMalformed = "amount_malformed";
/** The figure to compute from states another unit or currency than the part's; or, for money or time, states none. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type UnitDiffers = "unit_differs";

/** One part of what a breach did, unchecked: the norm it is a breach of, by its place in the determination; whom it
 *  reached; what it is measured in; how much; the period, each end a day or `null` where it isn't known; and the
 *  question whose answer is that the harm came of the act, or `null` for none. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
export type ConsequenceAsked = {
  readonly norm: string;
  readonly portion: string | null;
  readonly affected: AffectedAsked;
  readonly measure: MeasureAsked;
  readonly extent: ExtentAsked;
  readonly period: { readonly from: string | null; readonly to: string | null };
  readonly followsBy: string | null;
};
/** The determination does not find the act noncompliant with that norm. A consequence belongs to a breach alone. */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
export type NotABreach = "not_a_breach";
/** The determination reads undetermined. A member looks at it again first. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type DeterminationUnsettled = "determination_unsettled";
/** Why what a consequence states is refused. */
export type ConsequenceRefused =
  | NotABreach
  | EntityUnknown
  | PersonNotNamed
  | EvidenceRefused
  | CalculationUnknown
  | FactUnknown
  | AmountMalformed
  | UnitDiffers
  | DayMalformed
  | TooMany;
/** Takes a determination and one part of what the breach did, and records it. It lands with its cause unproven, which
 *  it says. Rung: reversible. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:6yerxn — A member takes every act that commits the team
export const recordConsequence: Op<
  { readonly determination: string; readonly states: ConsequenceAsked },
  { readonly consequence: ConsequenceShown },
  ActRefused | DeterminationUnknown | DeterminationSuperseded | DeterminationUnsettled | ConsequenceRefused,
  "authored"
> = recordConsequenceImpl;
/** No such part is held that the call may see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ConsequenceUnknown = "consequence_unknown";
/** A later one has taken its place already. */
export type AlreadyRevised = "already_revised";
/** Takes a part, what is stated in its place and why, and records the new one. The earlier stays readable, and what was
 *  said of whether it was put right stays with that one. Rung: reasoned. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const reviseConsequence: Op<
  { readonly consequence: string; readonly states: ConsequenceAsked; readonly reason: Wording },
  { readonly consequence: ConsequenceShown },
  | ActRefused
  | ConsequenceUnknown
  | AlreadyRevised
  | DeterminationSuperseded
  | DeterminationUnsettled
  | ConsequenceRefused,
  "authored"
> = reviseConsequenceImpl;

/** Whether the harm came of the act: `established`, by a question the project or the team answered so; `unproven`,
 *  where none is named, or the one named has no answer standing; or `not_applicable`, for a part that measures zero. It
 *  is never worked out from the order in which things happened. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
export type Follows =
  | { readonly is: "established"; readonly question: QuestionId }
  | { readonly is: "unproven"; readonly question: QuestionId | null }
  | { readonly is: "not_applicable" };
/** The plain words offered for how a part was put right, or that it never can be. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type PutRight = "remedied" | "mitigated" | "compensated" | "acknowledged" | "cannot_be_undone";
/** A member's statement of whether a part is addressed: yes or no; one of the offered words, or `null`; why; and what
 *  shows it. It is no share of anything. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type AddressedShown = {
  readonly addressed: boolean;
  readonly how: PutRight | null;
  readonly why: Written;
  readonly shownBy: readonly Evidence[];
  readonly by: Actor;
  readonly at: Instant;
};
/** One part of a consequence as it is read: what it states, the norm being `null`, and its portion, where it is
 *  withheld from the call, and whom it reached where that is a body or a person withheld, or a person whom a document
 *  names that the call may not see; whether the harm came of the act; whether it was put right, the latest statement
 *  first, none where nobody has said; what it replaced and what replaced it; whether what it comes from moved since;
 *  and whether something of it is withheld. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type ConsequenceShown = {
  readonly consequence: ConsequenceId;
  readonly determination: DeterminationId;
  readonly norm: NormId | null;
  readonly portion: PortionPath | null;
  readonly affected: Affected | null;
  readonly measure: Measure;
  readonly extent: Extent;
  readonly period: { readonly from: string | null; readonly to: string | null };
  readonly follows: Follows;
  readonly addressed: readonly AddressedShown[];
  readonly replaces: { readonly consequence: ConsequenceId; readonly why: Written } | null;
  readonly replacedBy: ConsequenceId | null;
  readonly stirred: readonly Extract<Stirred, "piece_moved" | "figure_moved" | "finding_reopened">[];
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** A part is said to be addressed and nothing shows it. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type AddressedUnshown = "addressed_unshown";
/** Takes a part, whether it is addressed, one of the offered words or `null`, why, and what shows it; and records the
 *  member's statement after any before it. Rung: reasoned. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:6yerxn — A member takes every act that commits the team
export const stateAddressed: Op<
  {
    readonly consequence: string;
    readonly addressed: boolean;
    readonly how: PutRight | null;
    readonly why: Wording;
    readonly shownBy: readonly EvidenceAsked[];
  },
  { readonly consequence: ConsequenceShown },
  ActRefused | ConsequenceUnknown | AlreadyRevised | AddressedUnshown | EvidenceRefused | TooMany,
  "authored"
> = stateAddressedImpl;

/** Amounts of one state and one measure added up, over the parts nobody replaced: from least to most, and how many
 *  parts it adds. Two measures are one only with the same unit or currency, or the same words for what is counted,
 *  letter for letter. A part the call may not read a value of, or whose figure has come to state another unit, is in
 *  none. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export type ConsequenceTotal = {
  readonly state: "computed" | "assessed";
  readonly measure: Measure;
  readonly least: string;
  readonly most: string;
  readonly parts: number;
};
/** Whether what a breach did was put right: the first of these that fits, over the parts nobody replaced, by the latest
 *  statement on each.
 *  - `none_recorded`: no part is recorded, which says nothing of whether there was harm.
 *  - `not_addressed`: a part is said not to be addressed; or nobody has said of one whose amount is known and not zero.
 *  - `undetermined`: a part's amount is undetermined or can't be read, or its cause is unproven, whatever was said.
 *  - `addressed`: every part is, one that measures zero needing no statement. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type AllAddressed = "addressed" | "not_addressed" | "undetermined" | "none_recorded";
/** Takes a determination, and answers what its breaches did: each part, the replaced ones with it; the totals, never
 *  over two states or measures; how many parts are undetermined and how many unproven, which no total counts
 *  as zero; and whether all was put right. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const consequencesOf: Op<
  { readonly determination: string },
  {
    readonly parts: readonly ConsequenceShown[];
    readonly totals: readonly ConsequenceTotal[];
    readonly undetermined: number;
    readonly unproven: number;
    readonly addressed: AllAddressed;
  },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = consequencesOfImpl;

// ---- what cured a breach ----

/** A cure as it is read: the breach, by its determination and norm; the determination that a later act complied; who
 *  linked them, when and why; when it was ended, with why, or `null`; and whether it stands: it was not ended, and the
 *  curing determination is live and still finds that the act complied. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type CureShown = {
  readonly cure: DeterminationActId;
  readonly breach: DeterminationId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly by: DeterminationId;
  readonly linkedBy: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly ended: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly stands: boolean;
};
/** The determination given as the cure does not find its act compliant with that norm, is of another office's act,
 *  or is of an act that did not come after the breach, or can't be told to have, its date or the breach's being
 *  uncertain; the refusal's items name which (`NotACureWhy`). A member who knows the order states it between the two
 *  events first. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type NotACure = "not_a_cure";
/** Why a determination is no cure of a breach. */
export type NotACureWhy = "not_compliant" | "another_office" | "not_later";
/** The breach has a cure standing for that norm. */
export type CureStands = "cure_stands";
/** Takes a breach, by its determination and norm, the determination of the later act that cured it, and why or `null`,
 *  and links the two. It ends no escalation and says nothing of the harm done. Rung: reversible. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const linkCure: Op<
  {
    readonly breach: string;
    readonly norm: string;
    readonly portion: string | null;
    readonly by: string;
    readonly why: Wording | null;
  },
  { readonly cure: CureShown },
  | ActRefused
  | DeterminationUnknown
  | DeterminationSuperseded
  | DeterminationUnsettled
  | NotABreach
  | NotACure
  | CureStands,
  "authored"
> = linkCureImpl;
/** No such cure stands that the call may see. */
export type CureUnknown = "cure_unknown";
/** Takes a cure and why, and ends the link. It stays readable as ended. Rung: reasoned. */
export const endCure: Op<
  { readonly cure: string; readonly why: Wording },
  { readonly cure: CureShown },
  ActRefused | CureUnknown,
  "authored"
> = endCureImpl;

// ---- what changed for the better ----

/** A success record, unchecked: the project; the one matter it is about, a determination, an event or a question; what
 *  changed, in the member's words, and on what day; what shows it; figures, each with a label, computed from the
 *  record and never typed; the order of events in words, or `null`; what brought it about with what shows that, or
 *  `null`; and the record it takes the place of, with why, or `null`. */
// canon:fnwdmj — Success record
// canon:m0pr7j — A success record may carry figures computed from cited sources
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type SuccessAsked = {
  readonly project: string;
  readonly matter: { readonly determination: string } | { readonly event: string } | { readonly question: string };
  readonly says: Wording;
  readonly on: string;
  readonly shownBy: readonly EvidenceAsked[];
  readonly figures: readonly { readonly label: Wording; readonly from: FigureFrom }[];
  readonly sequence: Wording | null;
  readonly cause: { readonly says: Wording; readonly shownBy: readonly EvidenceAsked[] } | null;
  readonly replaces: { readonly success: string; readonly why: Wording } | null;
};
/** Nothing shows what changed. */
// canon:fnwdmj — Success record
export type SuccessUnshown = "success_unshown";
/** Everything given to show what brought the change about is the team's own act, or nothing is given. A question is
 *  judged by what its standing answer rests on, through every question under it: one that rests on the team's own acts
 *  alone, or has no answer standing, shows nothing. The order of events may still be told, as `sequence`. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type CauseOwnActOnly = "cause_own_act_only";
/** Whether what is given is the team's own act can't be told now, since no reader of the team's acts is registered, or
 *  it or what a question rests on could not be read. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type OwnActsUnreadable = "own_acts_unreadable";
/** No success record has the id, or the call may not see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type SuccessUnknown = "success_unknown";
/** A success record as it is read. A sequence says that it is no cause. */
// canon:fnwdmj — Success record
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type SuccessShown = {
  readonly success: SuccessId;
  readonly project: Id<string>;
  readonly matter:
    | { readonly determination: DeterminationId }
    | { readonly event: EventId }
    | { readonly question: QuestionId }
    | null;
  readonly says: Written;
  readonly on: string;
  readonly shownBy: readonly Evidence[];
  readonly figures: readonly ({ readonly label: Written } & FigureRead)[];
  readonly sequence: Written | null;
  readonly cause: { readonly says: Written; readonly shownBy: readonly Evidence[] } | null;
  readonly replaces: { readonly success: SuccessId; readonly why: Written } | null;
  readonly replacedBy: SuccessId | null;
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes a success record and records it, alone or in place of an earlier one of the same project. It is no
 *  consequence, needs no determination, and rates nothing. Rung: reversible. */
// canon:fnwdmj — Success record
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
// canon:m0pr7j — A success record may carry figures computed from cited sources
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:6yerxn — A member takes every act that commits the team
export const recordSuccess: Op<
  SuccessAsked,
  { readonly success: SuccessShown },
  | ActRefused
  | DeterminationUnknown
  | EventUnknown
  | EvidenceRefused
  | CalculationUnknown
  | FactUnknown
  | DayMalformed
  | SuccessUnshown
  | CauseOwnActOnly
  | OwnActsUnreadable
  | SuccessUnknown
  | AlreadyRevised
  | TooMany,
  "authored"
> = recordSuccessImpl;
/** Takes a project or `null` for any, a determination, an event or a question it is about or `null`, a position (or
 *  `null`) and a limit, and answers the success records the call may see, newest first, the replaced ones left out. */
export const successRecords: Op<
  {
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  DeterminationsPage<SuccessShown>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = successRecordsImpl;
/** Takes a success record and answers it, a replaced one too. */
export const readSuccess: Op<
  { readonly success: string },
  { readonly success: SuccessShown },
  ArgumentsMalformed | SuccessUnknown,
  "look"
> = readSuccessImpl;

/** Answers, of things in the record by their ids, which are the team's own act: an action, something it sent, or the
 *  document of that; or `null` where it cannot be read. A question is never among them: determinations asks of what it
 *  rests on. It is asked whatever the caller may see, and its answer is told to nobody but as the refusal above. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type OwnActsReader = (of: readonly Id<string>[]) => readonly boolean[] | null;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, a success record
 *  that states a cause is refused. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export const registerOwnActs: (determinations: Determinations, reader: OwnActsReader) => Outcome<true, SlotFilled> =
  registerOwnActsImpl;

// ---- what goes with a case's next edition ----

/** What a member may carry into a case: a success record; what they said of a harm put right; or a cure. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export type OutcomeCarriedAsked =
  { readonly success: string } | { readonly addressed: string } | { readonly cure: string };
/** An outcome waiting for a case's next edition: the act that carried it; the case; what it is; its day, `onWhenSaid`
 *  telling that this is only the day a member said so, as of a harm put right, or of a cure by an act whose own day is
 *  not known; its words for a reader and what shows it; who carried it and when; and whether it still holds: `false`
 *  once it is one that `carryOutcome` would refuse, when it is shown as that and no edition may state it. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export type OutcomeCarried = {
  readonly carried: DeterminationActId;
  readonly case: Id<"CASE">;
  readonly what:
    | { readonly success: SuccessId }
    | { readonly addressed: ConsequenceId }
    | { readonly cure: DeterminationActId };
  readonly on: string;
  readonly onWhenSaid: boolean;
  readonly says: Written;
  readonly shownBy: readonly Evidence[];
  readonly by: Actor;
  readonly at: Instant;
  readonly holds: boolean;
};
/** The outcome waits for that case already. */
export type AlreadyCarried = "already_carried";
/** It is no outcome to publish: it is replaced; its cure does not stand; or the harm's latest statement says that it is
 *  not addressed, or the determination it belongs to is not live. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type NothingToCarry = "nothing_to_carry";
/** Takes an outcome, a published case of the same project, and the words a reader is to have, and carries it: it waits
 *  for the next edition, where `slice/case-preparation` puts it before the owner. Words that name a person are judged
 *  there, with the case's. Nothing is published by it. Rung: reversible. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
export const carryOutcome: Op<
  { readonly what: OutcomeCarriedAsked; readonly case: string; readonly says: Wording },
  { readonly carried: OutcomeCarried },
  ActRefused | SuccessUnknown | ConsequenceUnknown | CureUnknown | CaseUnknown | NothingToCarry | AlreadyCarried,
  "authored"
> = carryOutcomeImpl;
/** No such outcome waits that the call may see. */
export type CarriedUnknown = "carried_unknown";
/** Takes an outcome that waits and withdraws it. Rung: reversible. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const withdrawCarried: Op<
  { readonly carried: string },
  { readonly withdrawn: true },
  ActRefused | CarriedUnknown,
  "authored"
> = withdrawCarriedImpl;
/** Takes a case and answers the outcomes that wait for its next edition and that the call may see, those that no longer
 *  hold with them. One that a published edition states waits no more (`outcomesPublished`). */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomesCarried: Op<
  { readonly case: string },
  { readonly carried: readonly OutcomeCarried[] },
  ArgumentsMalformed | CaseUnknown,
  "look"
> = outcomesCarriedImpl;

/** Takes the handle, a project, outcomes it carried and the edition that states them, and records that they wait no
 *  more. Called through what `slice/case-preparation` is given (`registerDeterminations`) once the edition is in the
 *  published record, and again if it was stopped: a second call changes nothing. It refuses an edition not published,
 *  or an outcome not carried to that case. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomesPublished: (
  determinations: Determinations,
  project: Id<string>,
  carried: readonly DeterminationActId[],
  as: EditionRef,
) => Outcome<true, CarriedUnknown | EditionUnknown> = outcomesPublishedImpl;

// ---- removing what may not be held ----

/** Something named holds no words any more, or never did, or the caller may not see it; the items name each. */
export type NothingThere = "nothing_there";
/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes the acts that wrote what is to go, or a comparison held apart, with why it was set aside, the ground and why,
 *  and removes those words for good wherever they show in the project's records and comparisons, leaving a tombstone.
 *  Who did what and when stays, and so does every outcome. While a litigation hold covers the record or its project
 *  the confidential ground waits, and the other three go on. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFromDeterminations: Op<
  {
    readonly what: readonly ({ readonly act: string } | { readonly comparison: string })[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeFromDeterminationsImpl;

// ---- what members are told ----

/** What an item about a determination says: why it reads undetermined. */
export type LookAgainCode = Unsettled;
/** The kind of item determinations puts before members, for the composition root to bind to the catalog: a To-do for
 *  each determination that came to read undetermined, once for each time, to the member who made it or last looked
 *  at it again, and to the project's owners once that member has left the project. It is seen only by who may see
 *  the determination, and leaves by `reevaluate` or `supersede`. What only stirred is shown on the page and raises
 *  none. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DETERMINATIONS_ITEMS: readonly [ItemKind<LookAgainCode>] = DETERMINATIONS_ITEMSImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the determination, or refuses. It answers
 *  at once, so that it may be asked within a transaction; so what `slice/import` says of an accepted finding, which is
 *  known only by waiting, is `null` here (`RestsOn`'s `work`), and `readDetermination` or `acceptedWork` gives it. */
export const determinationOf: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Outcome<DeterminationShown, DeterminationUnknown> = determinationOfImpl;

/** Whether a determination can carry a claim that the office broke a norm: `live`, reading noncompliant with at least
 *  one, given by those norms; `undetermined`; `superseded`; or `no_breach`. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export type BreachStands =
  | { readonly is: "live"; readonly norms: readonly { readonly norm: NormId; readonly portion: PortionPath | null }[] }
  | { readonly is: "undetermined" | "superseded" | "no_breach" };
/** Takes the handle and a determination, and returns whether it carries a claim of a breach now, or `null` for none
 *  such. Internal: it applies no sight, for a package whose own record rests on it. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export const breachStands: (determinations: Determinations, determination: Id<string>) => BreachStands | null =
  breachStandsImpl;

/** Takes the handle and a determination, and returns whether each breach it found has a cure standing, and whether what
 *  the breaches did was all put right: the two things an escalation ends on. Internal: it applies no sight. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const breachEnded: (
  determinations: Determinations,
  determination: Id<string>,
) => { readonly cured: boolean; readonly addressed: AllAddressed } | null = breachEndedImpl;

/** A position in the feed of what happened here. Positions only increase. */
export type DeterminationsPosition = Branded<number, "DeterminationsPosition">;
/** Something that happened to a determination: what, which, its project and when. `unsettled` is that it came to read
 *  undetermined; `settled`, that it was looked at again; `republished`, that a held case it rests on was published;
 *  `consequence`, that a part was recorded, revised or said to be addressed. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type DeterminationsChanged = {
  readonly position: DeterminationsPosition;
  readonly determination: DeterminationId;
  readonly project: Id<string>;
  readonly did:
    | "made"
    | "superseded"
    | "unsettled"
    | "settled"
    | "republished"
    | "cured"
    | "cure_ended"
    | "consequence"
    | "expunged";
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order, for `slice/action`, `slice/escalation` and `slice/plans`. Internal: it applies no sight. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const determinationsChangedAfter: (
  determinations: Determinations,
  after: DeterminationsPosition | null,
  limit: number,
) => { readonly changes: readonly DeterminationsChanged[]; readonly next: DeterminationsPosition | null } =
  determinationsChangedAfterImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold covered the record, or could not be asked, in order, for the package that keeps the
 *  holds. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const determinationsExpungedUnderHold: (
  determinations: Determinations,
  after: DeterminationsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DeterminationsPosition;
    readonly project: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DeterminationsPosition | null;
} = determinationsExpungedUnderHoldImpl;

/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, every
 *  project's records here are read by those who may see its thinking alone. Once it answers `team` or `public` of a
 *  project, every op here that looks admits any member's session to its records; what would tell of a source the case
 *  withholds is then withheld from whoever takes no part in the project, and said to be. No act is opened by it. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const registerOpened: (determinations: Determinations, reader: OpenedReader) => Outcome<true, SlotFilled> =
  registerOpenedImpl;
