// The contract of `substrate/obligations`: the obligations dimension. It holds the one obligation object: a duty, a
// prohibition or a power, with what `ObligationFields` says of it. An obligation is held only by a member's act, adopting
// it from its source (one of six kinds, `ObligationSource`) and naming the clause. Occurrences are derived on read, as of a
// date the caller names; each change of an occurrence's state is recorded, append-only, in this package's own scope.
// It reads organisations for the obligor, the norms core for authority, `substrate/norm-binding` for whom a norm binds,
// contracts for clauses, time for events, the calendar for due dates, and money for the facts a pay obligation cites,
// each through what they publish; measured evidence, the proceedings `substrate/judgments` registers and the team's own
// triggers reach it only through the slots below. Team-wide, in the meaning scope.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { PositionReader } from "@civicsmith/kernel-authority";
import type { DimensionHold, Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { despiteHold, OutsideReader, RemovedNote, RestingReader } from "@civicsmith/kernel-passages";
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
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Calendar, LiveDeadlineSource } from "@civicsmith/substrate-calendar";
import type { Contracts } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  CitedPassage,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { CommitmentsReader, BindingRead as NormBinding, NormBindings } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, NormId, Norms, ProposalId } from "@civicsmith/substrate-norms";
import type {
  ArgumentsMalformed,
  DateMalformed,
  DueInText,
  DueRead,
  EventOutside,
  HeldUse,
  InForceRead,
  Match,
  MatchTakenBack,
  Matter,
  MeasuredEvidence,
  Modality,
  NotOwed,
  ObligationFields,
  ObligationId,
  ObligationSource,
  Occurrence,
  OccurrenceKey,
  Occurrences,
  OccurrenceTrigger,
  SourceEnded,
  SourceKind,
  SourceUnread,
  TextMalformed,
  Transition,
  VocabularyUnknown,
} from "@civicsmith/substrate-obligation-forms";
import type { BindingReader, Organisations } from "@civicsmith/substrate-organisations";
import type { DayReader, EventId, LimitedTo, Time } from "@civicsmith/substrate-time";
import {
  acceptObligationsProposal as acceptObligationsProposalImpl,
  arisingIn as arisingInImpl,
  declareObligation as declareObligationImpl,
  linkUse as linkUseImpl,
  matchOccurrence as matchOccurrenceImpl,
  namesOfObligations as namesOfObligationsImpl,
  OBLIGATION_ID as OBLIGATION_IDImpl,
  OBLIGATIONS_FREE_WORDS as OBLIGATIONS_FREE_WORDSImpl,
  OBLIGATIONS_PACKAGE as OBLIGATIONS_PACKAGEImpl,
  OBLIGATIONS_WORK_KINDS as OBLIGATIONS_WORK_KINDSImpl,
  obligationsOf as obligationsOfImpl,
  occurrencesOf as occurrencesOfImpl,
  openObligationsProposals as openObligationsProposalsImpl,
  powersOf as powersOfImpl,
  proposeFromRule as proposeFromRuleImpl,
  proposeToObligations as proposeToObligationsImpl,
  readObligation as readObligationImpl,
  reviseObligation as reviseObligationImpl,
  setAgainst as setAgainstImpl,
  setAsideObligationsProposal as setAsideObligationsProposalImpl,
  startedByEvent as startedByEventImpl,
  transitionsOf as transitionsOfImpl,
  usesOfPower as usesOfPowerImpl,
  withdrawObligation as withdrawObligationImpl,
} from "./src/declare.ts";
import { obligationsExpungedUnderHold as obligationsExpungedUnderHoldImpl } from "./src/expunged.ts";
import { obligationsChangedAfter as obligationsChangedAfterImpl } from "./src/feed.ts";
import {
  bindingReader as bindingReaderImpl,
  changeLimits as changeLimitsImpl,
  changeSeen as changeSeenImpl,
  changesAt as changesAtImpl,
  commitmentsReader as commitmentsReaderImpl,
  dutiesEnded as dutiesEndedImpl,
  dutyEnded as dutyEndedImpl,
  everyDutyMet as everyDutyMetImpl,
  heldUses as heldUsesImpl,
  keySeen as keySeenImpl,
  liveDeadlines as liveDeadlinesImpl,
  normEnded as normEndedImpl,
  obligationKinds as obligationKindsImpl,
  obligationOf as obligationOfImpl,
  obligationRests as obligationRestsImpl,
  occurrenceAt as occurrenceAtImpl,
  occurrencesFor as occurrencesForImpl,
  overdueNoticed as overdueNoticedImpl,
  overdueNow as overdueNowImpl,
  registerDayReader as registerDayReaderImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerOccurrenceEvidence as registerOccurrenceEvidenceImpl,
  registerProceedingReader as registerProceedingReaderImpl,
  registerTextReader as registerTextReaderImpl,
  registerTriggerSource as registerTriggerSourceImpl,
  ruleStands as ruleStandsImpl,
  standsOn as standsOnImpl,
  startedBy as startedByImpl,
  stateKnownOn as stateKnownOnImpl,
  transitionsFor as transitionsForImpl,
} from "./src/handle.ts";
import { OBLIGATIONS_READINGS as OBLIGATIONS_READINGSImpl } from "./src/readings.ts";
import { dutiesOutside as dutiesOutsideImpl, dutiesResting as dutiesRestingImpl } from "./src/resting.ts";
import { startObligations as startObligationsImpl } from "./src/start.ts";

// ---- passed on from `substrate/obligation-forms` ----

export type {
  ArgumentsMalformed,
  ConditionLimit,
  ConditionUndetermined,
  DateMalformed,
  Derivation,
  DueBasis,
  DueInText,
  DueRead,
  EventOutside,
  HeldUse,
  InForceRead,
  Match,
  MatchTakenBack,
  Matter,
  MeasuredEvidence,
  Modality,
  NotOwed,
  ObligationException,
  ObligationFields,
  ObligationId,
  ObligationSource,
  Occurrence,
  OccurrenceKey,
  OccurrenceState,
  Occurrences,
  OccurrenceTrigger,
  Performance,
  ReportedStatus,
  SourceEnded,
  SourceKind,
  SourceUnread,
  TextMalformed,
  Transition,
  TransitionCause,
  Trigger,
  TriggerCondition,
  TriggerKind,
  UndeterminedReason,
  VocabularyUnknown,
} from "@civicsmith/substrate-obligation-forms";
export {
  CONDITION_UNDETERMINED,
  MODALITIES,
  OCCURRENCE_STATES,
  SOURCE_KINDS,
  TRANSITION_CAUSES,
} from "@civicsmith/substrate-obligation-forms";

// ---- ids ----

/** An obligation's id kind: prefix `DUT`, opaque, so a counter tells nothing of the obligations resting on material a
 *  caller may not see. A power takes this kind too. */
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
export const OBLIGATION_ID: IdKind<"DUT"> = OBLIGATION_IDImpl;

// ---- binding ----

/** What obligations declares to the store and to ops. */
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
// canon:0nh3w2 — An obligation is held where investigation can read it, not in the action layer
export const OBLIGATIONS_PACKAGE: PackageDeclaration<MeaningScope> = OBLIGATIONS_PACKAGEImpl;

/** What obligations' rows name, for an export, by table: each obligation's versions, as its history, and the one it
 *  stands at; and no file or text. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const OBLIGATIONS_READINGS: OwnerReadings = OBLIGATIONS_READINGSImpl;

/** Obligations' handle: given by the composition root to the packages above, and through which the slots are filled. */
export type Obligations = Branded<object, "Obligations">;

/** What obligations is given at startup. `position` reads a caller's position in a project, and alone says who has joined
 *  one (`positionReader` of `kernel/authority`). */
// canon:8djv71 — What obligations need first from other dimensions
// canon:dhg5qm — What each dimension supplies to an obligation
export type ObligationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly contracts: Contracts;
  readonly jurisdiction: JurisdictionReader;
  readonly position: PositionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what obligations is given; registers its relationship kinds with `kernel/dimension` (`owes`, `owed_to` and
 *  `holds_power`, evidenced and graded; `met_by` and `used_in`, derived, each re-derived on request; hub bound 1,000)
 *  and its read, so an office's powers are walked by the one exploration, and with its record type, `obligation`, what
 *  it answers to a search under its own sight, over each obligation's current version: the fields it declares there;
 *  the words of the act, the clause named, the source and the exceptions; the entities it names; the documents it rests
 *  on, its source's among them; the days it stands, from its adoption to its withdrawal, a withdrawn one answered with
 *  that date; and which obligations cite a passage in their own right. One look goes through at most 1,000 obligations
 *  the call may see, and says so where it was cut; registers its obligations with `kernel/record` as a row kind, held
 *  to a call only where the call may see what it rests on, and keeps the record's rules at its one write site, since a
 *  row never passes the gate; registers the consumer `obligation-transitions` with
 *  `kernel/scheduler` (it derives each adopted obligation's occurrences as of the firing's instant, those of triggers
 *  still ahead too where the due date can come before its trigger, one counted back from two years before it falls and
 *  one stated by itself from two years before its trigger, and each once recorded for as long as the obligation gives
 *  it, and appends a transition only where the state differs from the last recorded, at most 200 instances a firing; what is no
 *  occurrence, its source not in force or its event outside its trigger's condition, gets one only where it was recorded
 *  as one before, once, as `discharged`, and is recorded anew once it is one again; while the days of an event that
 *  changes turned on are worked out again, nothing more is recorded beside them; an event not come to yet, or that could
 *  not be read, gets no transition, no "Noticed" and no live deadline, while members' reads derive it, and
 *  `occurrencesOf` says so as `transitions` unread) and `obligations-expunged` (once a document is expunged, it takes
 *  out what was read from it: of an obligation that cites it, by a passage or its matter, all but who did what to it, when and why; and each recorded change with a day read there. The same goes, and
 *  is shown to nobody from then on, of what was read in a file of the document that gave way to a copy without a
 *  passage: an obligation that names the document as its matter alone stays, as does what is read in the copy. Where the document is the text that the obligation was adopted from, its clause's or
 *  that of a norm it names, what a member adopted stays, in the words it has, with what was matched to it and recorded
 *  of it, and only where the passages cited there stood goes: `ObligationVersion`); registers its work kinds (a
 *  proposed obligation, a proposed power) and what removes an AI's words with `kernel/work`; provides every op below; and returns the handle, or
 *  refuses. Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:7sqce2 — An office's powers are among what the one exploration walks, each hop cited and graded
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:6jqt37 — Whether an obligation is in force is derived, never stored
export const startObligations: (
  start: ObligationsStart,
) => Outcome<
  Obligations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startObligationsImpl;

/** A position in what `obligationsExpungedUnderHold` tells. */
export type ObligationsUnderHold = Branded<number, "ObligationsUnderHold">;

/** What so went though a hold stood: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const obligationsExpungedUnderHold: (
  obligations: Obligations,
  after: ObligationsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<ObligationsUnderHold>> = obligationsExpungedUnderHoldImpl;

// ---- the slots obligations declares ----

/** A slot was filled after obligations served its first call, or a one-filler slot was filled twice. */
export type SlotClosed = "slot_closed";

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** What a measured-evidence source is asked: the obligation, the version its occurrences are derived from, the
 *  occurrence's key, its trigger, its due date as derived, and the duty's own rule with the body that owes it (`null` where
 *  no law or order is its source), by which alone a calculation meets it. With `only`, one calculation is asked about, and
 *  the source may leave every other out. */
export type EvidenceAsk = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly occurrence: OccurrenceKey;
  readonly trigger: OccurrenceTrigger;
  readonly due: AsJson<DueRead>;
  readonly rule: { readonly norm: NormId; readonly path: PortionPath | null; readonly body: EntityId } | null;
  readonly only?: Id<string>;
};

/** What a source of measured evidence answers: the evidence, and what the call is told went of evidence that it held, read
 *  in a letter that stays, a passage of which was removed, or in a document since gone. */
// canon:tnxf4b — The removal of cited material is never silent
export type EvidenceRead = {
  readonly evidence: readonly MeasuredEvidence[];
  readonly removed: readonly RemovedNote[];
};

/** Answers the evidence that a source holds for an occurrence, or refuses with its owner's code. Asked of every occurrence of an obligation (`null`), it answers no
 *  evidence, and what went of any of theirs. */
export type OccurrenceEvidence = (
  ctx: CallContext,
  ask: EvidenceAsk | { readonly obligation: ObligationId; readonly occurrence: null },
) => Outcome<EvidenceRead, ForeignCode>;
/** Has a source ask and keep anew by what a calculation is stale. */
export type EvidenceAgain = (ctx: CallContext, calculation: Id<string>) => void;

/** Takes the handle, a source's name and the source, and adds it to what an occurrence reads as measured evidence;
 *  one per name; the root gives `substrate/analysis`' `occurrenceEvidence`, as `analysis`. It counts only where no
 *  member's match governs: as a match where it meets the duty's own rule; where that can't be told, what would be overdue
 *  is undetermined (`measure_not_judged`, or `event_withdrawn`). `again` is asked of stale evidence before a change is kept. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:dhg5qm — What each dimension supplies to an obligation
export const registerOccurrenceEvidence: (
  obligations: Obligations,
  name: string,
  source: OccurrenceEvidence,
  again?: EvidenceAgain,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerOccurrenceEvidenceImpl;

/** What a trigger source is asked: the obligation; the inclusive local days of the window derived over; and, where a
 *  recorded change of an occurrence's state is judged or the occurrences of one item are read (`startedBy`), that
 *  item's reference (`null` otherwise). Asked for one item, the source answers that item whatever its date is now, or
 *  none where it holds no such item or the call may not see it, and the window, which is then every day, narrows
 *  nothing: an item's date may have moved since a change was recorded from it. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
export type TriggerAsk = {
  readonly obligation: ObligationId;
  readonly from: string;
  readonly to: string;
  readonly ref: Id<string> | null;
};

/** One item of a trigger source that sets an occurrence running: its id (the source's own), its date (`null` when
 *  placed nowhere), its label and, where the source states one, the grade of how that date was established. `documents`
 *  names each document that the date or the label was read from, left out only where there is none: a change recorded
 *  with them goes once one of these is expunged, or its file gives way. */
export type TriggerItem = {
  readonly ref: Id<string>;
  readonly when: AsJson<DateTime> | null;
  readonly label: string | null;
  readonly grade?: Grade;
  readonly documents?: readonly Id<string>[];
};

/** Answers its items in the window, or the one item asked for, or refuses with its owner's code. */
export type TriggerSource = (ctx: CallContext, ask: TriggerAsk) => Outcome<readonly TriggerItem[], ForeignCode>;

/** Takes the handle, a source's name and the source, and adds it to what a trigger of kind `source` reads; one per
 *  name. The slices' sources fill it, among them `slice/action`'s requests the team sent, which start a body's duty to respond. Until the named source is filled, an obligation triggered by
 *  it derives no occurrence, and its read says the source is not registered. */
// canon:yref5t — A body's duty to respond is triggered by the team's own request
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
export const registerTriggerSource: (
  obligations: Obligations,
  name: string,
  source: TriggerSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerTriggerSourceImpl;

/** Whether a proceeding is registered with its facet and the call's sight may see it: `substrate/judgments`'
 *  judgment, which obligations holds no table of. `false` for an entity that is no registered proceeding. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export type ProceedingReader = (ctx: CallContext, proceeding: EntityId) => boolean;

/** Takes the handle and the reader, one over `substrate/judgments`' `proceedingOf`, and registers it; there is one. Until
 *  it is filled, an obligation or a read naming a proceeding as its matter is refused
 *  (`ProceedingsUnreadable`); one naming a document is not. */
export const registerProceedingReader: (
  obligations: Obligations,
  reader: ProceedingReader,
) => Outcome<true, SlotClosed> = registerProceedingReaderImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which obligations holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one, `slice/understanding`'s, which judges an id by its form alone. An obligation, a match, a
 *  transition or a use's link naming a hypothesis anywhere is refused (`HypothesisCited`); until the test is filled,
 *  every such write is refused (`HypothesesUnreadable`). */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (obligations: Obligations, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Whether the text at some passages, read together, holds words, however it writes them: `false` only where it was read
 *  whole, by no machine, and hasn't them. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextReader = (
  ctx: CallContext,
  passages: readonly CitedPassage[],
  words: string,
) => Promise<boolean | null>;

/** Registers the reader; there is one. Until it is, that can be told of no clause (`Adoption.inText`). */
export const registerTextReader: (obligations: Obligations, reader: TextReader) => Outcome<true, SlotClosed> =
  registerTextReaderImpl;

/** The same of the reader of days, by which a due date's stated day is held against its passage (`DueInText`). */
export const registerDayReader: (obligations: Obligations, reader: DayReader) => Outcome<true, SlotClosed> =
  registerDayReaderImpl;

// ---- what obligations offers the slots of lower packages ----

/** Takes the handle, and answers the reader `substrate/people`'s `registerBindingReader` is filled with: the
 *  adopted obligations binding a person on a date, as obligor or obligee, each whose source is in force for that date
 *  or undetermined, as the call's sight allows. One the person owes under a law or an order `substrate/norm-binding`
 *  answers does not bind them on that date (a benchmark) is left out; one whose binding of them is undetermined is
 *  answered. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
export const bindingReader: (obligations: Obligations) => BindingReader = bindingReaderImpl;

/** Takes the handle, and answers the reader `substrate/norm-binding`'s `registerCommitmentsReader` is filled with:
 *  for a norm, each standing obligation whose source is a contract's clause and which commits its obligor to that norm,
 *  as a commitment under the contract (the contract, the clause, the obligor as the party, the clause's passage), never
 *  as the norm binding the party; a clause of an instrument unpublished at source is answered with that instrument,
 *  which names its contract. */
// canon:dmshf0 — An obligation under a contract's clause binds the parties as a commitment under the contract, and a failure is never presented as unlawful unless a law or order makes it so
export const commitmentsReader: (obligations: Obligations) => CommitmentsReader = commitmentsReaderImpl;

/** Takes the handle, and answers the source `substrate/calendar`'s `registerLiveDeadlines` is filled with, under the
 *  name `obligations`: each occurrence of an adopted obligation the call may see whose last recorded transition that it
 *  sees leaves it pending, overdue or undetermined, keyed by its occurrence's key, with what its due date is counted from (the
 *  obligation's basis applied to the occurrence's trigger as it stands now, as its derivation asks calendar's
 *  `dueDate`). A prohibition, which nobody owes by a day, gives none. One that can come before its trigger is listed as far ahead as `startObligations` says. An occurrence
 *  whose basis has nothing to count from (no date stated and a trigger placed nowhere) is no live deadline, nor is one
 *  of a person's obligation under a law `substrate/norm-binding` answers is a benchmark for them on the day read, nor
 *  one whose trigger the obligation no longer gives, or whose event was merged into another. Which they are is read
 *  from the recorded transitions, never by deriving every occurrence afresh. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
export const liveDeadlines: (obligations: Obligations) => LiveDeadlineSource = liveDeadlinesImpl;

// ---- what an obligation holds ----

/** A passage admitted though the record could not tell, when it was cited, whether it lies within its document: the
 *  passage, and that this is undetermined, at which level, and why. Never read as lying within, nor as not. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8ghvb1 — Undetermined is a first-class answer
export type PassageUndetermined = { readonly passage: CitedPassage } & UncheckedBound;

/** One version of an obligation: its number (1 is its adoption), its fields, those of the passages it cites that the
 *  record could not place when each was first cited (none where it could place every one), with, on the first version
 *  of one adopted from a proposal, the passage the proposal was read from where it could not be placed, each only where
 *  the call may see its document; the reason for a revision (`null` for the first), who made it and when; and, only where its
 *  due date states a day and cites a passage for it, `dueInText`. Every version is kept. A passage in the text that the obligation was adopted from, its clause's or that of a norm it names, once
 *  the record holds that document no more, or the file it was read in gave way, names it whole (an extent of kind
 *  `document`), to who could see it or sees it; a revision that keeps such a passage, that document as its matter, or a
 *  clause or a money fact that stood there, is refused as one that names any not held; of a document held still, only
 *  the clause and the fact are, and the passage is kept as naming it whole. */
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
export type ObligationVersion = {
  readonly version: number;
  readonly fields: ObligationFields;
  readonly passagesUndetermined: readonly PassageUndetermined[];
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly dueInText?: DueInText;
};

/** How an obligation was adopted: the member, when, and the clause they named, as they gave it. `inText`: whether the
 *  text it was adopted from had these words then: the portion's where its source names one, else the norm's, the contract
 *  clause's, or that of the passages cited; `null` where that can't be told. A clause not found is the member's word, and
 *  is never told as the source's own. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:8ghvb1 — Undetermined is a first-class answer
export type Adoption = {
  readonly by: Actor;
  readonly at: Instant;
  readonly clause: string;
  readonly inText: boolean | null;
};

/** A withdrawal: who, when and why. */
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** An obligation as read on a date: its id; its current version and fields; every version, oldest first; how it was
 *  adopted; the proposal it was adopted from, labeled the machine's or a member's (`null` for a member's own
 *  declaration), with why it was proposed, or `null` where none was given, where the call may not see the passage it was
 *  read from, or where it is an AI's that the member who took it up didn't keep, and the call may not be told it;
 *  its withdrawal, or `null`; whether it is in force on the date; for a person named obligor under a law or an order,
 *  whether that law binds them on the date as `substrate/norm-binding` answers it (`binds`, or `undetermined` with why,
 *  the obligation held all the same), derived on the read, and `null` for any other obligor; and, for a power, how many
 *  held uses the call may see. Of what was read in a letter a passage of which was removed since, whoever may see the
 *  letter is told that it went, and the day, and of what was read in a document since gone, whoever could see that
 *  (`removedNotes` of `kernel/passages`): by `passagesRemoved`, a place that a
 *  version cites, which it names whole then, or the clause it was adopted from; by `proposedBy.whyRemoved`, why it was
 *  proposed; by `usesRemoved`, an event linked to a power as its use; and by the binding's own `removed`. Each is empty for anybody else, and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:kv68j0 — Obligation
// canon:8ghvb1 — Undetermined is a first-class answer
export type Obligation = {
  readonly id: ObligationId;
  readonly version: number;
  readonly fields: ObligationFields;
  readonly versions: readonly ObligationVersion[];
  readonly passagesRemoved: readonly RemovedNote[];
  readonly adoption: Adoption;
  readonly proposedBy: {
    readonly by: Actor;
    readonly machine: boolean;
    readonly why: string | null;
    readonly whyRemoved: readonly RemovedNote[];
  } | null;
  readonly withdrawn: Withdrawal | null;
  readonly inForce: InForceRead;
  readonly obligorBinding: NormBinding | null;
  readonly uses: number | null;
  readonly usesRemoved: readonly RemovedNote[];
};

// ---- codes ----

/** An entity named is unknown, or the call's sight may not see it. */
export type EntityUnknown = "entity_unknown";
/** The obligor may not owe this obligation: it is not an office or a body; a person is named under a source that is
 *  not a held law or order, or under one `substrate/norm-binding` answers does not bind them (a benchmark declared for
 *  them), on a revision too, whatever it changes;
 *  or an organisation outside government is named with no line or source tying it
 *  to the public body it acts for, or its own policy is the source; or it isn't recorded whether an organisation is
 *  government; the detail says which. */
// canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:tc1fjg — An organization's own policy is tracked as an obligation only where it acts for a public body; otherwise it is a norm, measured on its own terms
export type ObligorRefused = "obligor_refused";
/** An obligation owed by an organisation outside government names no enforcer. */
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
export type EnforcerMissing = "enforcer_missing";
/** A norm named is not held, the call's sight may not see it, or a court's source names a norm of a kind other than
 *  `court` or `agency`. */
export type NormUnknown = "norm_unknown";
/** No portion is held at the path named. */
export type PortionUnknown = "portion_unknown";
/** No clause is held at the reference, or it is not the named contract's. */
export type ClauseUnknown = "clause_unknown";
/** A norm committed to is named for a source other than a contract's clause. */
export type CommitmentRefused = "commitment_refused";
/** A passage lies in no document the call's sight may see; or its document does not hold it, and then the detail names
 *  the document, and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageUnknown = "passage_unknown";
/** A document newly cited, for a passage or as the matter, is not released for use, or no passage of it can be cited
 *  now; the detail names it, and why (`heldFor`). What was cited before its release was withdrawn stays held and read,
 *  and a revision may keep it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";
/** No passage can be judged yet: the record has no passage reader. */
export type PassagesUnreadable = "passages_unreadable";
/** An event named is unknown, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";
/** A money fact cited is not held, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";
/** A field holds an amount; the detail names it. A pay obligation cites money facts instead. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export type AmountHeld = "amount_held";
/** A limit of the trigger's condition can't be judged by: its money fact states no single exact figure with a currency, or
 *  is withdrawn or an adjustment; the two limits differ in currency; no amount lies between them; or the stage asked for is
 *  one that no amount of that kind or phase has, so that none would ever be held. The detail names the facts (`items`),
 *  none for a stage. A revision that leaves the condition as it stands is not judged by this again. */
export type ConditionRefused = "condition_refused";
/** A recurrence is not one `found/civil-time` expands; the detail carries its code. */
export type RecurrenceMalformed = "recurrence_malformed";
/** A due date's rule is not in the jurisdiction's deadlines. */
export type RuleUnknown = "rule_unknown";
/** A due date is said to be a day that a law or an order states, and the norm named as stating it, or the obligation's
 *  source where none is named, is no held law or order; or one that a report recommends, and the source is no
 *  recommendation; or one that a contract states, and the source is no clause (`DueBasis`). */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type StatedDayRefused = "stated_day_refused";
/** A reported status is not in the jurisdiction's response vocabulary. */
export type StatusUnknown = "status_unknown";
/** The matter named is neither a proceeding the proceeding reader finds nor a held document. */
export type MatterUnknown = "matter_unknown";
/** A proceeding is named as a matter and the proceeding reader is not registered yet. */
export type ProceedingsUnreadable = "proceedings_unreadable";
/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";
/** A project named as focus is one the caller has not joined, whether they see it, as custody or its directory may
 *  show it to them, or not. A revision that leaves the focus as it stands names none. */
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
// canon:9vkpjy — Every act on a project checks the actor's own position
export type FocusRefused = "focus_refused";
/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";
/** The caller is not a member acting in their own session; a machine is refused here. */
export type NotAMember = "not_a_member";
/** No obligation has that id, or the call's sight may not see it. */
export type ObligationUnknown = "obligation_unknown";
/** The obligation is withdrawn. */
export type ObligationWithdrawn = "obligation_withdrawn";

// ---- acts on obligations ----

/** What every act that holds an obligation's fields may refuse with. */
type FieldsRefused =
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | VocabularyUnknown
  | DateMalformed
  | EntityUnknown
  | ObligorRefused
  | EnforcerMissing
  | NormUnknown
  | PortionUnknown
  | ClauseUnknown
  | CommitmentRefused
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | FactUnknown
  | AmountHeld
  | ConditionRefused
  | RecurrenceMalformed
  | RuleUnknown
  | StatedDayRefused
  | StatusUnknown
  | MatterUnknown
  | ProceedingsUnreadable
  | HypothesisCited
  | FocusRefused
  | HypothesesUnreadable;

/** Takes the fields of an obligation and the clause the member names as its ground, and holds it, adopted by the caller
 *  in the same act as their own declaration: version 1, with who, when and the clause. Its source is checked to be held
 *  (a norm at its version, a portion at its path, a clause at its key, version and path through `substrate/contracts`'
 *  `clauseAt`), its obligor to be one who may owe it (an office or a body, a body acting for one through a line
 *  `substrate/organisations` holds or a source its public body issued, a person only under a held law or order, unless
 *  `substrate/norm-binding` answers that it does not bind them; where it answers undetermined, the default for a law,
 *  the obligation is held, and its reads state that binding with why), its trigger to be readable, and no field to hold an amount. Each passage it cites is asked of the record: its
 *  document must be released for use and hold it, and one the record cannot place is admitted and said to be so
 *  (`ObligationVersion.passagesUndetermined`). The answer's `removed`, on a revision and an acceptance too, tells what
 *  the call is told went, with a passage or a document removed since, of what the obligor was judged by: a later sector
 *  act of theirs or of the public body's, a line of theirs where none ties them to it, or what bore on whether the law
 *  binds them; `obligor_refused` and `enforcer_missing` tell the same, for each as the facts
 *  `removed_from`, its id, and `removed_on`, the day. Of what went as confidential only whoever could see the document
 *  removed is told; nothing keeps it. Rung: reversible, by `withdrawObligation`. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
// canon:t9agf2 — Law, courts and time attach to an obligation without a new object; money and events supply facts it cites or is matched to
// canon:am0kr5 — A contractor's breach is routed to the office that enforces the contract
export const declareObligation: Op<
  { readonly fields: unknown; readonly clause: string },
  { readonly obligation: ObligationId; readonly version: 1; readonly removed: readonly RemovedNote[] },
  FieldsRefused,
  "authored"
> = declareObligationImpl;

/** Takes an obligation, the fields that change and a reason, and holds its next version, as the caller's act; the
 *  whole is checked again as at its declaration, and every earlier version is kept. The obligor is judged again on
 *  the day of the revision too, so a person's obligation under a law `substrate/norm-binding` has since answered is a
 *  benchmark for them is refused `obligor_refused` whatever the revision changes; it can be withdrawn, or revised to
 *  name another obligor. A passage or a matter's document the version before cites already is not asked of the record
 *  again: only a new citation is. Nor is an answer quoted (its status and its citation), or a due date's rule, that the
 *  version before holds already asked of the jurisdiction's lists again: one they have dropped since is kept by a
 *  revision, and only a new one is refused `status_unknown` or `rule_unknown`. Why something is a dependency, where the
 *  version before says it in the same words, isn't refused for beginning with a web address. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export const reviseObligation: Op<
  { readonly obligation: string; readonly changes: unknown; readonly reason: string },
  { readonly obligation: ObligationId; readonly version: number; readonly removed: readonly RemovedNote[] },
  FieldsRefused | ObligationUnknown | ObligationWithdrawn,
  "authored"
> = reviseObligationImpl;

/** Takes an obligation and a reason, and withdraws it, as the caller's act: it stays, shown withdrawn with who, when
 *  and why, and derives no occurrence triggered after its withdrawal, but one whose due date had come by then. One
 *  triggered before and not yet due then never comes overdue (`Occurrence`). */
export const withdrawObligation: Op<
  { readonly obligation: string; readonly reason: string },
  { readonly obligation: ObligationId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | ObligationUnknown | ObligationWithdrawn,
  "authored"
> = withdrawObligationImpl;

/** A generic obligation proposed from a deadline in the jurisdiction's profile: the fields the rule gives (the office
 *  addressed as obligor, the held norm the rule comes from as source, a trigger through a registered source, the rule
 *  as the due date's basis), for a member to adopt with `declareObligation`. */
export type RuleProposal = { readonly fields: ObligationFields; readonly rule: string };

/** Takes an office, a rule's key in the jurisdiction's deadlines, the held norm it comes from and the trigger source
 *  that starts it, and answers the generic obligation the rule gives; it writes nothing and invents no deadline. */
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
export const proposeFromRule: Op<
  { readonly office: string; readonly rule: string; readonly norm: string; readonly source: string },
  RuleProposal,
  ArgumentsMalformed | EntityUnknown | RuleUnknown | NormUnknown,
  "look"
> = proposeFromRuleImpl;

// ---- reads of obligations ----

/** Takes an obligation and a calendar date, and answers it as read on that date, as the call's sight allows: an
 *  obligation follows its source's visibility. */
// canon:kv68j0 — Obligation
export const readObligation: Op<
  { readonly obligation: string; readonly at: string },
  Obligation,
  ArgumentsMalformed | DateMalformed | ObligationUnknown,
  "look"
> = readObligationImpl;

/** The place an entity has in the obligations listed. */
export type Place = "obligor" | "obligee" | "enforcer";

/** Takes an entity, its place, modalities (`null` for all), a calendar date, whether withdrawn obligations are listed,
 *  a position and a limit (at most 500), and answers a page of obligations as read on that date; and as `removed`, on
 *  every page and whatever modalities are asked for, what the call is told went from the entity's standing obligations
 *  in that place (`removedNotes` of `kernel/passages`): that one was read in a letter a passage of which was removed
 *  since, or in a document that is gone, and the day, whatever is read again. Since it is told of an entity, what went as confidential is told only to
 *  whoever could see the document that was removed too. It is empty for anybody else, and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const obligationsOf: Op<
  {
    readonly entity: string;
    readonly as: string;
    readonly modalities: readonly string[] | null;
    readonly at: string;
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Obligation> & { readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | VocabularyUnknown | DateMalformed | EntityUnknown | PositionMalformed,
  "look"
> = obligationsOfImpl;

/** Takes the handle, the call's context, an obligation's id from outside and a calendar date, and answers the
 *  obligation as read then, or refuses. Read by `substrate/analysis` to check what a calculation names as evidence and
 *  by the slices. */
export const obligationOf: (
  obligations: Obligations,
  ctx: CallContext,
  id: unknown,
  at: string,
) => Outcome<Obligation, ArgumentsMalformed | DateMalformed | ObligationUnknown> = obligationOfImpl;

/** Takes the handle, the call's context, of any class, and an obligation's id from outside, and answers in the same
 *  turn what an obligation is seen by, over all its versions; or refuses as `obligationOf` does. `on` holds each once,
 *  in id order: the norm of its source and those named beside it; the document of each passage, of its matter and of
 *  its clause; and each money fact, a limit of its trigger's condition among them. Behind a norm or a fact, its own package is asked. `all` is `false` where a
 *  version's source is a dependency, or practice that cites no passage: either is a member's word, and nothing the
 *  record holds. A withdrawn obligation is answered as a standing one. Not in it: the entities it names, and what was
 *  done with it (matches, uses, the proposal it was adopted from). Read by `substrate/analysis`. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const obligationRests: (
  obligations: Obligations,
  ctx: CallContext,
  id: unknown,
) => Outcome<{ readonly on: readonly Id<string>[]; readonly all: boolean }, ArgumentsMalformed | ObligationUnknown> =
  obligationRestsImpl;

/** What a short name of an obligation is made of, by its current version: its modality, who owes it (or holds the
 *  power), what is owed in the version's own words (`Performance.act`), its source's kind, and whether it was
 *  withdrawn. It is data and never a sentence: the words of a name are the interface's, and the obligor's name is
 *  `substrate/entities`'. */
export type ObligationName = {
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly act: string;
  readonly source: SourceKind;
  readonly withdrawn: boolean;
};

/** Takes up to 500 ids of any kind, more being malformed, and answers for each, in the order given and as often as it
 *  is given, what a short name of the obligation is made of; or `null` for an id that names no obligation the call may
 *  see, one hidden and one that is none told alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const namesOfObligations: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly name: ObligationName | null }[],
  ArgumentsMalformed,
  "look"
> = namesOfObligationsImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave obligations' kinds. */
export const obligationKinds: (obligations: Obligations) => {
  readonly owes: RelationshipKindName;
  readonly owedTo: RelationshipKindName;
  readonly holdsPower: RelationshipKindName;
  readonly metBy: RelationshipKindName;
  readonly usedIn: RelationshipKindName;
} = obligationKindsImpl;

// ---- occurrences ----

/** Takes an obligation, the instant it is read as of (required: nothing reads "now" for itself) and the window's
 *  inclusive local days (each `null` for the default: from a year before its adoption, to the instant's day or, where
 *  the due date can come before its trigger, to the last trigger whose due date has come by then, `Occurrences.to`
 *  saying which day that is; for a recurrence from no more than two years before the last day given, or the instant's,
 *  or one where two hold over 500 instances), and answers its occurrences, derived on the read. An event trigger's
 *  occurrence is started only by an event the call sees naming the trigger's entity, through a participant or a concern
 *  it may see. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export const occurrencesOf: Op<
  { readonly obligation: string; readonly asOf: string; readonly from: string | null; readonly to: string | null },
  Occurrences,
  ArgumentsMalformed | DateMalformed | ObligationUnknown,
  "look"
> = occurrencesOfImpl;

/** Takes the handle, the call's context and what `occurrencesOf` takes, and answers as that does, whatever the call's
 *  class. Internal: read by packages that look by themselves for whether an occurrence came. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export const occurrencesFor: (
  obligations: Obligations,
  ctx: CallContext,
  ask: { readonly obligation: string; readonly asOf: string; readonly from: string | null; readonly to: string | null },
) => Promise<Outcome<Occurrences, ArgumentsMalformed | DateMalformed | ObligationUnknown>> = occurrencesForImpl;

/** The occurrence named is not one the obligation derives. */
export type OccurrenceUnknown = "occurrence_unknown";
/** The occurrence named was not found, and may be the obligation's, since what starts them could not all be read;
 *  `occurrenceAt`'s detail says what (`unread`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type OccurrenceUnread = "occurrence_unread";

/** What one side of an occurrence rests on: the grade held of how it was established, its letter `null` where that is not
 *  held here; and the passages that state it, whose own capture's grade bounds this no less. A letter `null` with no
 *  passage is undetermined. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type OccurrenceGround = { readonly grade: Grade; readonly passages: readonly CitedPassage[] };

/** One occurrence read by its key, for whatever cites it: the obligation and the version read; the instant; the
 *  occurrence; what its trigger's date rests on; what its obligation's source rests on; and what could not be read
 *  while it was derived.
 *
 *  `trigger` is, for an event, the grade of the attestation that governs its day, with the passage of the dated fact it
 *  cites (none for a source's row or a member's testimony); for a registered source's item, the grade that source
 *  states; and `null` for a date or a recurrence the obligation itself states, which rests on its source alone.
 *
 *  `source` is, for a norm or an order, the passage of the portion named, or those its held text is in, its letter being
 *  those passages' own; for a contract's clause its passage, read once and so C; for a recommendation or practice the
 *  passages cited; and for a dependency, which no text states, the testimony of the member who wrote the version. */
// canon:sxt8qr — What a leg may rest on, and nothing else
export type OccurrenceRead = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly asOf: Instant;
  readonly occurrence: Occurrence;
  readonly trigger: OccurrenceGround | null;
  readonly source: OccurrenceGround;
  readonly unread: readonly SourceUnread[];
};

/** Takes the handle, the call's context, an obligation's id, an occurrence's key and the instant it is read as of, and
 *  answers that one occurrence as `occurrencesOf` derives it, whatever window it lies in and whatever the call's class,
 *  with what a finding citing it is graded by; or refuses. The key that an event's occurrence had before the event was
 *  joined into another leads to the occurrence of the one that stands, for whoever sees something of the joined one; to
 *  anybody else it is unknown. One whose trigger the obligation's current version no longer
 *  gives, or the call may not see, is unknown; so is one whose event lies outside the trigger's condition by what the
 *  amounts say now, which the detail then has (`outside`); so is one of a recurrence further after that instant than two
 *  years, or than `startObligations` says; and so is one of a day on which the source is known not to have been in force,
 *  whose detail says what was recorded of it (`notOwed`), and has it though nothing was. Of one that is both the detail
 *  has `outside` alone. Read by the package that keeps questions, for a leg resting on an occurrence, and by
 *  `substrate/datasets`, for a table of a duty's acts. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export const occurrenceAt: (
  obligations: Obligations,
  ctx: CallContext,
  ask: { readonly obligation: string; readonly occurrence: string; readonly asOf: string },
) => Promise<
  Outcome<
    OccurrenceRead,
    DateMalformed | ObligationUnknown | OccurrenceUnknown | OccurrenceUnread,
    { readonly unread?: readonly SourceUnread[]; readonly outside?: EventOutside; readonly notOwed?: NotOwed }
  >
> = occurrenceAtImpl;

/** What only some must see (`standsOn`): whoever sees all of `seeing` reads otherwise without all of `needs`, and
 *  whoever lacks one of `seeing` reads the same. */
export type SeenWith = { readonly seeing: readonly Id<string>[]; readonly needs: readonly Id<string>[] };

/** Takes an obligation, the inclusive local days its source is asked of (`null` at an end left open) and one of its
 *  occurrences as this call was just answered it (`null` for none), or, with none, an event that sets none running
 *  (`event`), as one outside its condition or of a day on which its source wasn't in force; and answers in the same
 *  turn, each once in order, what must be seen to be told the source's answer for those days (`sourceInForce`) and that
 *  occurrence's state, or why that event sets none running: `on` by everybody, `beside` by some (`SeenWith`). Each is
 *  an id, or a key that `keySeen` answers. Not in it: what the obligation itself is seen by (`obligationRests`), nor
 *  that the event names the trigger's entity. Of an obligation that the call may not see its own id is answered, and
 *  `null`. A new kind of thing beneath doesn't compile till it is in `StandsBehind`; a new rule by which one of a known
 *  kind is passed over shows in no type. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
export const standsOn: (
  obligations: Obligations,
  ctx: CallContext,
  ask: {
    readonly obligation: ObligationId;
    readonly days: { readonly earliest: string | null; readonly latest: string | null };
    readonly occurrence: Occurrence | null;
    readonly event?: EventId | null;
  },
) => {
  readonly on: readonly Id<string>[];
  readonly beside: readonly SeenWith[];
  readonly sourceInForce: InForceRead | null;
} = standsOnImpl;

/** Whether the call is one of those that a key of `standsOn` is for: to whom a payment's figures could be read as they
 *  were matched, or a calculation is stale by the same. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const keySeen: (obligations: Obligations, ctx: CallContext, key: string) => boolean = keySeenImpl;

/** The occurrences one item of a trigger source started, one for each obligation it set running, in the order of the
 *  obligations' ids: the obligation, the version read, and the occurrence; and what could not be read while they were
 *  derived. With anything unread, an item that starts nothing here isn't said to start nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type StartedOccurrences = {
  readonly asOf: Instant;
  readonly started: readonly {
    readonly obligation: ObligationId;
    readonly version: number;
    readonly occurrence: Occurrence;
  }[];
  readonly unread: readonly SourceUnread[];
};

/** Takes the handle, the call's context, the name a trigger source is registered under, the source's own id of one item
 *  (`TriggerItem.ref`) and the instant it is read as of, and answers at once, for each obligation the call may see whose
 *  current version that source sets running, the occurrence the item started, derived as `occurrenceAt` derives it; or
 *  refuses. Internal: read by `slice/action-dates`, which asks which adopted duty tells of a date, and whether what that
 *  rests on has ended.
 *
 *  The source is asked for the item as `TriggerAsk.ref` has it, whatever its date is now, once for each of those
 *  obligations, and not at all where there are none. An item it doesn't answer to this call, held or not, starts
 *  nothing. A source not registered, or one that refuses, is in `unread`, never read as an item that started nothing.
 *
 *  An obligation withdrawn is left out where the item's date is after its withdrawal and no due date had come by then,
 *  and answered otherwise, as `occurrenceAt` does; whether it stands, `obligationOf` tells. One the call may not see is
 *  neither answered, counted nor told of, in `unread` either. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const startedBy: (
  obligations: Obligations,
  ctx: CallContext,
  source: string,
  item: Id<string>,
  asOf: string,
) => Outcome<StartedOccurrences, DateMalformed> = startedByImpl;

/** Takes an event and an instant, and answers what it started as of then, as `occurrenceAt` derives it, of each
 *  obligation that the call may see: what that requires, the occurrence, and whether it is overdue or the last change
 *  told of it says so. Of any other it tells nothing. Read by `ui/subjects` before an event is withdrawn. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const startedByEvent: Op<
  { readonly event: string; readonly asOf: string },
  readonly {
    readonly obligation: ObligationId;
    readonly act: string;
    readonly occurrence: OccurrenceKey;
    readonly overdue: boolean;
  }[],
  ArgumentsMalformed | DateMalformed | EventUnknown,
  "look"
> = startedByEventImpl;

/** Takes the handle, the call's context, a held norm, the first day that something resting on the whole of it may be due, and
 *  the day it is asked on, both local days (YYYY-MM-DD), and answers at once whether the norm had ended before that due day
 *  and has by the day of asking: with the last day it was in force, exactly as `Derivation.sourceEnded` has it of a duty;
 *  or `null` where it had not, that can't be told, or the call may not see the norm. It is the one judge of this, for
 *  whoever above rests a day on a norm that no duty names. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
// canon:8ghvb1 — Undetermined is a first-class answer
export const normEnded: (
  obligations: Obligations,
  ctx: CallContext,
  norm: NormId,
  due: string,
  today: string,
) => SourceEnded | null = normEndedImpl;

/** Takes the handle, the call's context, a held norm, a body and the first and last local day of a time, and answers at
 *  once whether the norm, as the whole rule by which the body is judged, stood for it on the last (`answer`), as a duty's
 *  source is asked (`Derivation.sourceInForce`): an override counts only by a norm that binds the body, and what was done
 *  to a part leaves the whole not known. So does a norm declared in its place, unless that surely starts later and corrects
 *  nothing. `throughout`: on every day before, it surely stood and bound the body. `on` is what must be seen to be told so
 *  beside the norm's own bounds, empty where nothing else bears; with `wide`, all by which any of it, or whether the norm
 *  binds the body, may be read otherwise. `null` where the call may not see the norm. Read by `substrate/analysis`. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:8ghvb1 — Undetermined is a first-class answer
export const ruleStands: (
  obligations: Obligations,
  ctx: CallContext,
  ask: {
    readonly norm: NormId;
    readonly body: EntityId;
    readonly first: string;
    readonly last: string;
    readonly wide?: true;
  },
) => { readonly answer: InForceAnswer; readonly throughout: boolean; readonly on: readonly Id<string>[] } | null =
  ruleStandsImpl;

/** Takes the handle, the call's context, an obligation and a local day (YYYY-MM-DD), and answers at once whether the norm or
 *  order it rests on, or the portion alone where it names one, was over by that day, as `Derivation.sourceEnded` has it, for
 *  one with no occurrence to say so; or `null` where it was not, that can't be told, the obligation rests on no norm or is
 *  withdrawn, or the call may not see it. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const dutyEnded: (
  obligations: Obligations,
  ctx: CallContext,
  obligation: string,
  today: string,
) => SourceEnded | null = dutyEndedImpl;

/** Takes the handle, the call's context, the name a trigger source is registered under, and a local day (YYYY-MM-DD), and
 *  answers at once the obligations the call may see, not withdrawn, whose current version that source sets running and
 *  whose norm or order was over by that day: those of which alone an occurrence of `startedBy` can say `sourceEnded`. It
 *  derives nothing and asks the source nothing, so that whoever reads many items asks `startedBy` only where one is
 *  answered. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export const dutiesEnded: (
  obligations: Obligations,
  ctx: CallContext,
  source: string,
  today: string,
) => readonly ObligationId[] = dutiesEndedImpl;

/** The exception named is not one the obligation's current version holds. */
export type ExceptionUnknown = "exception_unknown";
/** Money facts are matched to an occurrence of an obligation whose performance cites none. */
export type NotAPayObligation = "not_a_pay_obligation";
/** No match governs that the call sees, so there is none to take back. */
export type NothingMatched = "nothing_matched";

/** Takes an obligation, an occurrence's key, one of an event, a held exception of the current version (by its index)
 *  or the money facts that pay it, and a reason, and records the caller's match with the current version; a later
 *  match governs, the earlier kept (`Match` says how it is once two events were joined). With none of the three it takes back the one that the caller sees govern, answers
 *  `MatchTakenBack`, and is `nothing_matched` where they see none, whatever others see. The occurrence is found as
 *  `occurrenceAt` finds it at the present, and refused as it refuses it: one not found while something went unread is
 *  `occurrence_unread`, and what went unread is `occurrenceAt`'s to say. Only a member matches; the machine proposes no match. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:y4pe10 — From a clause to a question
export const matchOccurrence: Op<
  {
    readonly obligation: string;
    readonly occurrence: string;
    readonly event: string | null;
    readonly exception: number | null;
    readonly payment: readonly string[] | null;
    readonly reason: string;
  },
  Match | MatchTakenBack,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | ObligationUnknown
  | OccurrenceUnknown
  | OccurrenceUnread
  | EventUnknown
  | ExceptionUnknown
  | FactUnknown
  | NotAPayObligation
  | NothingMatched
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = matchOccurrenceImpl;

/** Takes an obligation (or `null` for every one the call may see), an occurrence's key (or `null`), a calendar day (or
 *  `null` for every one), a position and a limit (at most 500), and answers a page of transitions recorded on or before
 *  that day, in the order recorded. A position is what the last transition answered says of itself, and one naming none
 *  the call may see is refused as one never made. A transition is answered only to a call that may see all it rests on:
 *  the obligation, the occurrence's trigger (for an event, the event, the attestation that governed the when recorded,
 *  and its naming the trigger's entity), the lines by which the calendar of its due date was found (one recorded before
 *  they were kept: every line above its office), the governing match's event or money facts, with the attestations that
 *  date it, and the measured evidence that counted; confidential material or a project's own thinking withholds it, never
 *  a public document that a hidden project captured. Each caller is told what the occurrence comes to by the day, the
 *  status, these lines, the source, the amounts, the match and the evidence that they see, once each, and nothing of what others are told: a change that says what the last told
 *  them says is left out, and its cause is one that they see. Who is told a change is settled as it is
 *  recorded: no later correction of the source takes it from them, and whoever comes to be in other projects is told
 *  what those in them were, as is whoever comes to see a match or a calculation, neither of which may tell whom it is limited to. One that was told to some alone goes from each whose answer turned on a document purged since.
 *  Where the documents are limited to more than four projects, whoever is in some of them and not in all goes by the
 *  first four alone, and may miss a change, never told by a document they can't see, nor against what they see that a duty
 *  is late or is met by a calculation. Whoever may not see what an answer turned on is told beside the change what they
 *  read of the source, a contract's period and the amounts themselves. The same holds for `stateKnownOn`, `overdueNoticed`,
 *  `liveDeadlines` and an occurrence's `transitions`. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const transitionsOf: Op<
  {
    readonly obligation: string | null;
    readonly occurrence: string | null;
    readonly knownOn: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Transition>,
  ArgumentsMalformed | DateMalformed | ObligationUnknown | PositionMalformed,
  "look"
> = transitionsOfImpl;

/** Takes the handle, the call's context and what `transitionsOf` takes, and answers as that does, whatever the call's
 *  class: only what that call may see. What was recorded of an occurrence is answered though the obligation, rewritten
 *  since, no longer gives it, when `occurrenceAt` answers it as unknown. Internal: read by packages that look by
 *  themselves for when an occurrence's state changed. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const transitionsFor: (
  obligations: Obligations,
  ctx: CallContext,
  ask: {
    readonly obligation: string | null;
    readonly occurrence: string | null;
    readonly knownOn: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) => Promise<Outcome<Page<Transition>, ArgumentsMalformed | DateMalformed | ObligationUnknown | PositionMalformed>> =
  transitionsForImpl;

/** Takes the handle, the call's context, an obligation, an occurrence's key and a calendar day, and answers the state
 *  recorded as known on that day (the latest transition recorded on or before it that the call may see), or `null`
 *  when none was recorded. A plan step in a project can wait on it by date; no write crosses scopes. */
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
export const stateKnownOn: (
  obligations: Obligations,
  ctx: CallContext,
  obligation: ObligationId,
  occurrence: OccurrenceKey,
  day: string,
) => Outcome<Transition | null, DateMalformed | ObligationUnknown | OccurrenceUnknown> = stateKnownOnImpl;

/** Takes the handle, the call's context and one recorded change, by its obligation, its occurrence, the state it came to
 *  and the instant that was derived as of, and answers whether the call may see it, by all it rests on as `transitionsOf`
 *  says. One never recorded, or gone since, answers as one the call may not see. It answers at once, whatever the call's
 *  class. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const changeSeen: (
  obligations: Obligations,
  ctx: CallContext,
  change: Pick<Transition, "obligation" | "occurrence" | "state" | "asOf">,
) => boolean = changeSeenImpl;

/** Takes the handle, an obligation and an occurrence's key, and answers at once every instant at which a change of its state
 *  was recorded, whoever is told of it, in order. For a consumer that keeps where to look: a member is shown none of them but
 *  their own (`transitionsFor`). */
// canon:m3nb22 — A count is a disclosure
export const changesAt: (obligations: Obligations, obligation: string, occurrence: string) => readonly Instant[] =
  changesAtImpl;

/** Who may see a recorded change of state: `limitedTo`, by all it rests on that this package can ask about; and `item`, the
 *  item of a trigger source that set its occurrence running, `null` for a trigger of another kind. Who sees that item is
 *  its own package's to say, and whoever may not see it may not see the change. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type ChangeLimits = { readonly limitedTo: LimitedTo; readonly item: Id<string> | null };
/** Takes the handle, the context of the scheduler's own calls and one recorded change, as `changeSeen` does, and answers
 *  who may see it, for a package that chooses whom something goes to: shown to nobody. It never names as let in who may
 *  not see it, that `item` aside, nor who would read in it what they were told last, and may leave out who may: an event
 *  counts as limited by each of its attestations, and as seen by nobody a change that rests on measured evidence or on a
 *  money fact of a table, that isn't told to everybody who sees more than one it is told to, or that isn't recorded. A
 *  matter's proceeding limits nobody: every member sees an entity. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const changeLimits: (
  obligations: Obligations,
  whole: CallContext,
  change: Pick<Transition, "obligation" | "occurrence" | "state" | "asOf">,
) => ChangeLimits = changeLimitsImpl;

/** A position in the feed of overdue occurrences: what the last change read says of itself, telling nothing of how many
 *  were recorded before it. Made only by `overdueNoticed`. */
// canon:m3nb22 — A count is a disclosure
export type OverduePosition = Branded<string, "OverduePosition">;

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit (1 to 500), and answers the
 *  transitions to overdue of adopted obligations recorded after it that the call may see, each once, with the
 *  position to read after. A position this package did not make for a call that may see it is refused, as is a limit
 *  out of range. An obligation withdrawn is no longer adopted, and its transitions leave the feed; so do those of a prohibition, of a duty
 *  that a revision made a power, and of a person's obligation under a law that is a benchmark for them on the day read.
 *  Whoever can't see what a member matched is told by what they see. A position naming a change that isn't told to the
 *  call any more is refused, and whoever reads begins again, showing none twice. Read by the slice that shows
 *  "Noticed". */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
export const overdueNoticed: (
  obligations: Obligations,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
) => Outcome<
  { readonly items: readonly Transition[]; readonly next: OverduePosition | null },
  ArgumentsMalformed | PositionMalformed
> = overdueNoticedImpl;

/** An occurrence that stands overdue: its obligation and the version read, the occurrence as `occurrenceAt` derives it,
 *  and since when: the end of its due date, or of the latest day that may be. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export type OverdueOccurrence = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly occurrence: Occurrence;
  readonly since: Instant;
};
/** A page of the occurrences that stand overdue, the instant it is as of, and what could not be read as they were looked
 *  for, by which one may be missing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type OverdueNow = Page<OverdueOccurrence> & {
  readonly asOf: Instant;
  readonly unread: readonly SourceUnread[];
};

/** Takes the handle, the call's context, an obligation or `null` for every one, a position (or `null`) and a limit (at
 *  most 500), and answers the occurrences of adopted obligations, or of the one named, that stand overdue as of the
 *  call and that it may see, the latest to become so first (`OverdueOccurrence.since`). Each is worked out at the read,
 *  and not by what `overdueNoticed` told, so one met since is gone and one not recorded yet is there.
 *  They are looked for in the days `occurrencesOf` reads by default, and as far ahead as `startObligations` says. What
 *  `overdueNoticed` leaves out is left out here. Past some hundreds of the instances that start occurrences a
 *  call answers what it is sure of, so a page may hold fewer than the limit, or none, and still give a position to go
 *  on from: all is read once that is `null`. An obligation of which nothing is sure before its end, as where all it
 *  starts is due at one moment, is gone through whole. The position holds though the last occurrence answered was met
 *  since, and is refused where it is not of this form or its obligation is not the call's to see. Read by
 *  `slice/understanding`, for what it shows as "Noticed". */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const overdueNow: (
  obligations: Obligations,
  ctx: CallContext,
  ask: { readonly obligation: ObligationId | null; readonly after: string | null; readonly limit: number },
) => Promise<Outcome<OverdueNow, ArgumentsMalformed | ObligationUnknown | PositionMalformed>> = overdueNowImpl;

/** A position in the feed of what was done to obligations. Positions only increase, and those given to what is done
 *  follow the clock, so that a team's copy put back goes on past every position read before. */
export type ObligationPosition = Branded<number, "ObligationPosition">;

/** What was done to an obligation, and when: it was revised or withdrawn, or a change of an occurrence's state was
 *  recorded, `occurrence` being that occurrence's key and else `null`. One that nobody is answered any more, since
 *  something it rests on is held no more, or was read in a file that gave way, is told once as withdrawn, whether or
 *  not it was withdrawn before; and an occurrence as a change recorded, where one recorded before went with such a
 *  file, or with a document that was expunged. */
export type ObligationChanged = {
  readonly position: ObligationPosition;
  readonly obligation: ObligationId;
  readonly occurrence: OccurrenceKey | null;
  readonly did: "revised" | "withdrawn" | "state_recorded";
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and returns
 *  in order what was done to obligations: revised, or withdrawn; and each change recorded of an occurrence's state, by
 *  the obligation and the occurrence's key; and `next`, the position to read after: the one given where nothing
 *  followed. What was done before the feed was kept comes first in it, once the consumer's next pass begins or the next
 *  act is told; of that, what was done in one second comes in an order that stays, which need not be the one it was done
 *  in. Internal: it applies no sight. Read by `slice/reevaluation`. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
export const obligationsChangedAfter: (
  obligations: Obligations,
  after: ObligationPosition | null,
  limit: number,
) => { readonly changes: readonly ObligationChanged[]; readonly next: ObligationPosition | null } =
  obligationsChangedAfterImpl;

/** One obligation arising in a matter, with `dueInText` of its last version, where that has one (`ObligationVersion`); its
 *  occurrences as of the instant, as `Occurrence` has each and says what is shown with its state; and what could not be
 *  read while they were derived. */
export type Arising = {
  readonly obligation: ObligationId;
  readonly matter: Matter;
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly dueInText?: DueInText;
  readonly occurrences: readonly (Pick<
    Occurrence,
    "key" | "trigger" | "triggerRemoved" | "matchRemoved" | "due" | "isDueUnfound" | "state" | "reason"
  > &
    Pick<Occurrence["derivation"], "sourceInForce" | "sourceEnded">)[];
  readonly unread: readonly SourceUnread[];
};

/** More matters than one call takes (200). */
export type MattersOver = "matters_over";

/** Takes up to 200 matters (documents or proceedings) and an instant, and answers the standing obligations arising in
 *  them that the call may see, with their occurrences as of the instant: those whose trigger's day has come or, where
 *  it can come first, whose due date has. One the call may not see is neither answered, counted nor told of, so no
 *  answer here says that all are met (`everyDutyMet`). Read by `ui/subjects`. */
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
export const arisingIn: Op<
  { readonly matters: readonly unknown[]; readonly asOf: string },
  { readonly obligations: readonly Arising[] },
  ArgumentsMalformed | DateMalformed | MattersOver | MatterUnknown | ProceedingsUnreadable,
  "look"
> = arisingInImpl;

/** The caller's sight is not every project, so an obligation it may not see may not be met. */
export type SightNotWhole = "sight_not_whole";

/** Takes the handle, the call's context, up to 200 matters and an instant, and answers whether every standing
 *  duty or prohibition arising in them (a power owes nothing, and is passed over) has at least one occurrence, as `arisingIn` tells them, and all are met or met late, as
 *  of the instant; or refuses. An event canceled owes nothing, nor does what a source that ended would have had due later,
 *  so such an occurrence is not among them, while that of an event put off is, and is not met, as is one that can't be told to lie within a condition, and one of a prohibition, of which nothing shows whether it was kept. It is not said where an occurrence of one may have been left out unread, nor where none arises.
 *  It is the system's own question, asked from the scheduler, whose sight is every project. Read by `slice/plans`. */
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
export const everyDutyMet: (
  obligations: Obligations,
  ctx: CallContext,
  ask: { readonly matters: readonly Matter[]; readonly asOf: Instant },
) => Promise<
  Outcome<
    { readonly allMet: boolean },
    SightNotWhole | ArgumentsMalformed | DateMalformed | MattersOver | MatterUnknown | ProceedingsUnreadable
  >
> = everyDutyMetImpl;

// ---- setting money against an obligation ----

/** One money fact set against the term a prohibition or a threshold cites: the entity reached, the fact, the term's
 *  fact, and the comparison of their figures as a labeled computed fact (lower, equal, higher, or undetermined). A
 *  question, never a violation and never "overpaid". */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
export type SetAgainst = {
  readonly entity: EntityId;
  readonly fact: MoneyFactId;
  readonly term: MoneyFactId;
  readonly comparison: "lower" | "equal" | "higher" | "undetermined";
};

/** The obligation is not a prohibition or a threshold whose terms cite money facts and name what they reach. */
export type NotSetAgainst = "not_set_against";

/** Takes an obligation and an accounting period (or `null`), and answers the money facts of what it reaches in that
 *  period, each set against each term it cites, but for one dated (`Match`) while the source is known not to have been in
 *  force, with the entities whose facts could not all be read; and as `removed`,
 *  whatever period is asked for, what the call is told went of the facts of those it reaches (`factsWent` of
 *  `substrate/money`), so that fewer are set against a term, or none. */
// canon:tnxf4b — The removal of cited material is never silent
export const setAgainst: Op<
  { readonly obligation: string; readonly period: unknown },
  {
    readonly items: readonly SetAgainst[];
    readonly unread: readonly EntityId[];
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | ObligationUnknown | NotSetAgainst | DateMalformed,
  "look"
> = setAgainstImpl;

// ---- powers ----

/** A power as read on a date: the obligation, what it allows, the instrument that grants it (its source) and any
 *  instrument of delegation held, its in-force answer, and how many held uses the call may see, with what it is told
 *  went of the events of others. Never whether an act was within it. It gives no occurrence, whatever its trigger and due
 *  date, so it is never due, overdue or a live deadline; nor is what was recorded of a duty that a revision made a power. */
// canon:a1s848 — Power
// canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
// canon:hsx9r2 — The system never answers "within powers" or "not within powers"
export type PowerRead = {
  readonly obligation: ObligationId;
  readonly act: string;
  readonly instrument: ObligationSource;
  readonly delegation: { readonly norm: NormId; readonly path: PortionPath | null } | null;
  readonly inForce: InForceRead;
  readonly uses: number;
  readonly usesRemoved: readonly RemovedNote[];
};

/** The entity is not an office. */
export type NotAnOffice = "not_an_office";

/** Takes an office and a calendar date, and answers the powers it holds on that date, with those whose instrument's
 *  force is undetermined apart; one whose instrument is not in force, or is overridden by a norm that binds the office, on that date is not held then. Read from the powers held with that office as obligor, never by walking reporting
 *  lines as if they were delegation. */
// canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
// canon:yjypnv — Powers are never read by walking reporting lines as if they were delegation
export const powersOf: Op<
  { readonly office: string; readonly at: string },
  { readonly powers: readonly PowerRead[]; readonly undetermined: readonly PowerRead[] },
  ArgumentsMalformed | DateMalformed | EntityUnknown | NotAnOffice,
  "look"
> = powersOfImpl;

/** A use of a power: the event (of kind discretion, waiver or assessment) and the member's latest act linking it, with
 *  the earlier acts kept. */
// canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
export type PowerUse = {
  readonly event: EventId;
  readonly linked: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** The obligation is not a power. */
export type NotAPower = "not_a_power";
/** The event is not of a kind that uses a power (discretion, waiver, assessment). */
export type NotAUse = "not_a_use";
/** The event's latest act on the power is already the one asked. */
export type ActStanding = "act_standing";

/** Takes a power, the inclusive local days to read (each `null` for open), a position and a limit (at most 500), and
 *  answers a page of the held uses linked to it that the call may see, with those placed nowhere, whatever the days:
 *  one with no date, put off with its new day not known, or canceled (`substrate/time`'s `dateGiven`). `removed` is of
 *  every use, whatever the days, and stands on each page. */
export const usesOfPower: Op<
  {
    readonly obligation: string;
    readonly from: string | null;
    readonly to: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<PowerUse> & { readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | DateMalformed | ObligationUnknown | NotAPower | PositionMalformed,
  "look"
> = usesOfPowerImpl;

/** Takes a power, an event, whether it is linked or unlinked, and a reason, and records the caller's act; an unlink
 *  keeps the link, shown unlinked with who, when and why. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export const linkUse: Op<
  { readonly obligation: string; readonly event: string; readonly linked: boolean; readonly reason: string },
  PowerUse,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | ObligationUnknown
  | NotAPower
  | EventUnknown
  | NotAUse
  | ActStanding
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = linkUseImpl;

/** Takes the handle, the call's context, an office (or `null` for every one), the powers asked for (left out for every
 *  one; one that is no power the call may see has no uses, and isn't told of), the inclusive local days (each `null` for
 *  open) and a limit (at most 5,000), and answers the held uses of powers the call may see, oldest first, those placed
 *  nowhere last and answered whatever the days, as `usesOfPower` does, with whether more were held. An act is one use
 *  of a power, though events since merged were each linked to it. Read by `substrate/datasets` when a member freezes
 *  them into a table, by `substrate/patterns`, and by `substrate/office-acts`, by power. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
export const heldUses: (
  obligations: Obligations,
  ctx: CallContext,
  ask: {
    readonly office: EntityId | null;
    readonly powers?: readonly ObligationId[];
    readonly from: string | null;
    readonly to: string | null;
    readonly limit: number;
  },
) => Outcome<{ readonly uses: readonly HeldUse[]; readonly more: boolean }, DateMalformed | EntityUnknown> =
  heldUsesImpl;

// ---- what the assistant proposes ----

/** A proposal's source: one an obligation holds, or a norm still a proposal in `substrate/norm-binding`, by that
 *  proposal (`substrate/norms`' `ProposalId`, of a proposed norm) and the portion's path, or `null` for the whole. */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export type ProposedSource =
  | ObligationSource
  | { readonly kind: "norm_proposal"; readonly proposal: ProposalId; readonly path: PortionPath | null };

/** What the assistant proposes in obligations, labeled as its own until a member adopts it: an obligation or a power
 *  read from a charter, a code, a contract, an order or a budget, the clause it names, the passage it was read from and
 *  why. A proposal is never an obligation until a member adopts it, naming the clause as their own or as edited. */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export type ObligationsProposal = {
  readonly fields: Omit<ObligationFields, "source"> & { readonly source: ProposedSource };
  readonly clause: string;
  readonly from: CitedPassage;
  readonly why: string;
};

/** Where an AI's own words stand in what it proposes (`FreeWords` of `kernel/work`): why, beside it; every other text is
 *  what is proposed. */
export const OBLIGATIONS_FREE_WORDS: FreeWords = OBLIGATIONS_FREE_WORDSImpl;

/** An obligations proposal as it is held: what a read of proposals says of every one, and those of the passages it
 *  cites or was read from that the record could not place when it was sent (none where it could place every one). */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type OpenObligationsProposal = OpenProposal<ObligationsProposal> & {
  readonly passagesUndetermined: readonly PassageUndetermined[];
};

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. A project it names as focus is one the proposer has joined, and is shown, and taken up,
 *  only to who may see it. An AI's is told, taken up and set aside only by a call that sees the project its run is over
 *  and all that it had read by then; it may give no reason, and one that a member rewrote stays judged so. A source still a proposal in the norms is held only as a proposal here, and its uptake
 *  takes the norm that proposal was adopted as, or is refused while it is still a proposal. A day said to be law's
 *  (`DueBasis`) is judged under such a source by the kind of norm proposed, where it states one, and again by the norm
 *  adopted. The passages it cites are asked of the record as a declaration's are, one it cannot place stated with the
 *  open proposal, and again when it is taken up. A reason of a member's that begins with a web address, why it is proposed
 *  or why something is a dependency, is `text_malformed`; any other text that isn't taken is `arguments_malformed`. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToObligations: Op<
  Proposed<ObligationsProposal>,
  { readonly proposal: WorkProposalId },
  | ArgumentsMalformed
  | TextMalformed
  | PassageUnknown
  | DocumentNotInUse
  | PassagesUnreadable
  | NormUnknown
  | ClauseUnknown
  | EntityUnknown
  | StatedDayRefused
  | FocusRefused,
  "propose"
> = proposeToObligationsImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, oldest first, each labeled with who proposed
 *  it and whether it is machine work; one that names anything the call may not see is neither listed nor counted. By
 *  `about`, those alone of runs over ids named. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openObligationsProposals: Op<
  ProposalsAsked,
  Page<OpenObligationsProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openObligationsProposalsImpl;

/** No proposal of that id is held, it is already taken up, or set aside where the act is to set it aside, or it names
 *  something the caller may not see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal, set aside or not (as proposed, edited, or in the member's own words), and adopts
 *  the obligation as the member's own, checked as `declareObligation` checks it and refused with its codes,
 *  `passage_unknown` where the passage named in an edit is not one the member may see, the proposal kept beside it; the
 *  uptake is judged by `kernel/work`'s `judgeUptake`. A reason that begins with a web address, why it was proposed or
 *  why something is a dependency, is taken where it stands as it was proposed, and is `text_malformed` where the member
 *  wrote it in an edit or in their own words. Adoption is never routed to the machine. Rung: reversible, by
 *  `withdrawObligation`. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export const acceptObligationsProposal: Op<
  Acceptance<ObligationsProposal>,
  { readonly obligation: ObligationId; readonly removed: readonly RemovedNote[] },
  FieldsRefused | ProposalUnknown,
  "authored"
> = acceptObligationsProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open, and it is kept apart with who set it
 *  aside, when and why, until a member takes it up. Refused, as its acceptance is, where it is not held, is already
 *  taken up or set aside, or names something the caller may not see. A reason that begins with a web address is
 *  `text_malformed`; any other that isn't taken is `arguments_malformed`. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideObligationsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | TextMalformed | NotAMember | ProposalUnknown,
  "authored"
> = setAsideObligationsProposalImpl;

/** The two kinds of work obligations asks for, each received by `proposeToObligations`: a proposed obligation (a duty or
 *  a prohibition) and a proposed power. Taking one up never has a member vouch for words the adoption does not judge.
 *  `startObligations` is given a `WorkHold` already bound, so the composition root binds these. */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export const OBLIGATIONS_WORK_KINDS: readonly [
  WorkKind<JsonValue, ObligationsProposal>,
  WorkKind<JsonValue, ObligationsProposal>,
] = OBLIGATIONS_WORK_KINDSImpl;

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told what
 *  here rests on documents that are about to be limited to some projects, by no edge of the record. An obligation is seen
 *  only with every norm, clause, passage, money fact and document each of its versions names, so one that names those
 *  documents alone goes with them, and rests on them only where something outside those projects cites it. Any other
 *  standing obligation counts that names one of them, or a money fact that goes with them, or whose member matched an
 *  occurrence of it to an event or a payment that goes, or linked such an event to a power, or that was adopted from a
 *  proposal read from one of the documents, since why it was proposed goes with that one. So does what cites, outside
 *  those projects, an obligation with a recorded occurrence that such an event set off, since a citation doesn't say
 *  which occurrence it is of. It answers `null` where a standing obligation rests on a money fact from a table whose
 *  binding names no document. The context, which sees the whole record, only asks where a clause and a table are from.
 *  The composition root gives the reader to `intake/withholding`'s `registerRestingReader`, and names this package among
 *  `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const dutiesResting: (obligations: Obligations, whole: () => CallContext) => RestingReader = dutiesRestingImpl;

/** Takes the handle and that function, and returns the reader of how an obligation stands with whoever sees none of the
 *  projects named once the documents asked are limited to them, by everything each of its versions names: a withdrawn one
 *  as a standing one, one not held `apart`, and `null` where that turns on a money fact whose table names no document.
 *  For the packages above, whose own records name obligations. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const dutiesOutside: (obligations: Obligations, whole: () => CallContext) => OutsideReader = dutiesOutsideImpl;
