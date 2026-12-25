// The contract of `substrate/obligations`: the obligations dimension. It holds the one obligation object: a duty, a
// prohibition or a power, who owes it and to whom, what it owes, the authority it rests on at its version, what sets
// it running, its due date's basis, its exceptions, its enforcer and observers, the matter it arises in and the
// statuses others reported for it. An obligation is held only by a member's act, adopting it from its source and
// naming the clause; its source is one of six kinds: a held norm, a court's source, a grand jury's or an audit's
// recommendation, measured practice, a dependency, or a contract's clause, cited by instrument key, version and section
// path. Occurrences are derived on read, as of a
// date the caller names; each change of an occurrence's state is recorded, append-only, in this package's own scope.
// It reads organisations for the obligor, the norms core for authority, `substrate/norm-binding` for whom a norm binds,
// contracts for clauses, time for events, the calendar for due dates, and money for the facts a pay obligation cites,
// each through what they publish; measured evidence, the proceedings `substrate/judgments` registers and the team's own
// triggers reach it only through the slots below. Team-wide, in the meaning scope.

import type { DateTime, Lead, StatedBy } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { PositionReader } from "@civicsmith/kernel-authority";
import type { DimensionHold, Grade, RelationshipKindName, SearchLevel } from "@civicsmith/kernel-dimension";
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
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Calendar, DueDate, LiveDeadlineSource } from "@civicsmith/substrate-calendar";
import type { ClauseRef, Period as ContractPeriod, Contracts } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { CommitmentsReader, Binding as NormBinding, NormBindings } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, NormId, Norms, ProposalId } from "@civicsmith/substrate-norms";
import type { BindingReader, Organisations } from "@civicsmith/substrate-organisations";
import type { EventId, EventKind, Time } from "@civicsmith/substrate-time";
import {
  acceptObligationsProposal as acceptObligationsProposalImpl,
  arisingIn as arisingInImpl,
  declareObligation as declareObligationImpl,
  linkUse as linkUseImpl,
  MODALITIES as MODALITIESImpl,
  matchOccurrence as matchOccurrenceImpl,
  namesOfObligations as namesOfObligationsImpl,
  OBLIGATION_ID as OBLIGATION_IDImpl,
  OBLIGATIONS_PACKAGE as OBLIGATIONS_PACKAGEImpl,
  OBLIGATIONS_WORK_KINDS as OBLIGATIONS_WORK_KINDSImpl,
  OCCURRENCE_STATES as OCCURRENCE_STATESImpl,
  obligationsOf as obligationsOfImpl,
  occurrencesOf as occurrencesOfImpl,
  openObligationsProposals as openObligationsProposalsImpl,
  powersOf as powersOfImpl,
  proposeFromRule as proposeFromRuleImpl,
  proposeToObligations as proposeToObligationsImpl,
  readObligation as readObligationImpl,
  reviseObligation as reviseObligationImpl,
  SOURCE_KINDS as SOURCE_KINDSImpl,
  setAgainst as setAgainstImpl,
  setAsideObligationsProposal as setAsideObligationsProposalImpl,
  TRANSITION_CAUSES as TRANSITION_CAUSESImpl,
  transitionsOf as transitionsOfImpl,
  usesOfPower as usesOfPowerImpl,
  withdrawObligation as withdrawObligationImpl,
} from "./src/declare.ts";
import { obligationsChangedAfter as obligationsChangedAfterImpl } from "./src/feed.ts";
import {
  bindingReader as bindingReaderImpl,
  commitmentsReader as commitmentsReaderImpl,
  everyDutyMet as everyDutyMetImpl,
  heldUses as heldUsesImpl,
  liveDeadlines as liveDeadlinesImpl,
  obligationKinds as obligationKindsImpl,
  obligationOf as obligationOfImpl,
  occurrenceAt as occurrenceAtImpl,
  overdueNoticed as overdueNoticedImpl,
  overdueNow as overdueNowImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerOccurrenceEvidence as registerOccurrenceEvidenceImpl,
  registerProceedingReader as registerProceedingReaderImpl,
  registerTriggerSource as registerTriggerSourceImpl,
  startedBy as startedByImpl,
  stateKnownOn as stateKnownOnImpl,
} from "./src/handle.ts";
import { OBLIGATIONS_READINGS as OBLIGATIONS_READINGSImpl } from "./src/readings.ts";
import { dutiesOutside as dutiesOutsideImpl, dutiesResting as dutiesRestingImpl } from "./src/resting.ts";
import { startObligations as startObligationsImpl } from "./src/start.ts";

// ---- ids ----

/** An obligation's id kind: prefix `DUT`, opaque, so a counter tells nothing of the obligations resting on material a
 *  caller may not see. A power takes this kind too. */
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
export const OBLIGATION_ID: IdKind<"DUT"> = OBLIGATION_IDImpl;

/** An obligation's id. */
export type ObligationId = Id<"DUT">;

/** An occurrence's key: `OCC-` and 32 lower-case hexadecimal digits, derived from the obligation and the trigger
 *  instance (its kind and reference), never from the obligation's version, so the same occurrence keeps its key on
 *  every read and across every revision, and its matches and transitions stay attached to it. A revision whose
 *  trigger no longer gives an instance derives no occurrence for it; what was recorded against that key is kept and
 *  read by `transitionsOf`. Made only by this package. */
export type OccurrenceKey = Branded<string, "OccurrenceKey">;

// ---- binding ----

/** What obligations declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. */
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
// canon:0nh3w2 — An obligation is held where investigation can read it, not in the action layer
export const OBLIGATIONS_PACKAGE: PackageDeclaration<MeaningScope> = OBLIGATIONS_PACKAGEImpl;

/** What obligations' rows name, for an export, stated for each table: each obligation's versions, as its history,
 *  and the one it stands at; and no file or text. The composition root registers it with the package that exports
 *  the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const OBLIGATIONS_READINGS: OwnerReadings = OBLIGATIONS_READINGSImpl;

/** Obligations' handle: given by the composition root to the packages that depend on obligations
 *  (`substrate/datasets`, the slices), and through which the slots below are filled. */
export type Obligations = Branded<object, "Obligations">;

/** What obligations is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of entities, time, calendar, money, organisations, the norms core,
 *  `substrate/norm-binding` and contracts; the jurisdiction reader; the reader of a caller's position in a project,
 *  which alone says who has joined one (`kernel/authority`'s `positionReader`); and the clock. */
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
 *  to a call only where the call may see what it rests on, and keeps at its one write site the rules the record's gate
 *  keeps for a bundle (one home for an obligation, no amount held on one, a transition never rewritten, "in force"
 *  never stored), since a row never passes the gate; registers the consumer `obligation-transitions` with
 *  `kernel/scheduler` (it derives each adopted obligation's occurrences as of the firing's instant, those of triggers
 *  still ahead too where the due date can come before its trigger, one counted back from two years before it falls and
 *  one stated by itself from two years before its trigger, and each once recorded for as long as the obligation gives
 *  it, and appends a transition only where the state differs from the last recorded, idempotently, going through at
 *  most 200 instances of their triggers a firing, within its budget, and on from there at the next, so that a pass over
 *  any number of events is whole and no firing is long; an event it has not come to yet, or could not read, gets no
 *  transition, no "Noticed" and no live deadline until it does, while members' reads still derive it, and
 *  `occurrencesOf` says so as `transitions` unread); registers its work kinds (a proposed obligation, a proposed power)
 *  with `kernel/work`; provides every op below; and returns the handle, or refuses. Called once, at startup. */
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

// ---- the slots obligations declares ----

/** A slot was filled after obligations served its first call, or a one-filler slot was filled twice; registration is
 *  closed. */
export type SlotClosed = "slot_closed";

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** What sets one occurrence running: the trigger's kind, the instance's reference (an event's id, a recurrence's
 *  date, the trigger date, or a source's own item id), its date (`null` when placed nowhere, as is an event with no
 *  date, put off with no new day known, or canceled: `substrate/time`'s `dateGiven`) and the source's label, or
 *  `null`. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type OccurrenceTrigger = {
  readonly kind: TriggerKind;
  readonly ref: string;
  readonly when: AsJson<DateTime> | null;
  readonly label: string | null;
};

/** What a measured-evidence source is asked: the obligation, the version its occurrences are derived from, the
 *  occurrence's key, its trigger and its due date as derived. */
export type EvidenceAsk = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly occurrence: OccurrenceKey;
  readonly trigger: OccurrenceTrigger;
  readonly due: AsJson<DueRead>;
};

/** One calculation registered as measured evidence of an occurrence: its id, which obligations holds opaque; the date
 *  its terms state it measures, read as the match's date (`null` when they state none, and then it matches nothing);
 *  its grade on the capture scale; and whether it is current or stale. Only an accepted calculation the call may see
 *  whole is answered; one with any input out of view is answered as absent. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export type MeasuredEvidence = {
  readonly calculation: Id<string>;
  readonly when: AsJson<DateTime> | null;
  readonly grade: Grade;
  readonly current: boolean;
};

/** A source of measured evidence: takes the call's context and what is asked, and answers the evidence it holds for
 *  that occurrence, or refuses with its owner's code. */
export type OccurrenceEvidence = (
  ctx: CallContext,
  ask: EvidenceAsk,
) => Outcome<readonly MeasuredEvidence[], ForeignCode>;

/** Takes the handle, a source's name and the source, and adds it to what an occurrence reads as measured evidence;
 *  one per name. Filled once at startup by the composition root with `substrate/analysis`' `occurrenceEvidence`,
 *  under the name `analysis`; obligations imports not analysis. Evidence counts as a match only where no member's
 *  match governs. Until one is filled, no measured evidence is read, and each derivation lists the sources it read. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:dhg5qm — What each dimension supplies to an obligation
export const registerOccurrenceEvidence: (
  obligations: Obligations,
  name: string,
  source: OccurrenceEvidence,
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
 *  placed nowhere), its label and, where the source states one, the grade of how that date was established. */
export type TriggerItem = {
  readonly ref: Id<string>;
  readonly when: AsJson<DateTime> | null;
  readonly label: string | null;
  readonly grade?: Grade;
};

/** A source of triggers: takes the call's context and what is asked, and answers its items in the window, or the one
 *  item asked for, or refuses with its owner's code. */
export type TriggerSource = (ctx: CallContext, ask: TriggerAsk) => Outcome<readonly TriggerItem[], ForeignCode>;

/** Takes the handle, a source's name and the source, and adds it to what a trigger of kind `source` reads; one per
 *  name. Filled at startup by the composition root with the slices' sources, among them `slice/action`'s requests
 *  the team sent, which start a body's duty to respond. Until the named source is filled, an obligation triggered by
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

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with a reader over `substrate/judgments`' `proceedingOf`; obligations imports not judgments, which sits beside it
 *  at level 4. Until it is filled, an obligation or a read naming a proceeding as its matter is refused
 *  (`ProceedingsUnreadable`); one naming a document is not. */
export const registerProceedingReader: (
  obligations: Obligations,
  reader: ProceedingReader,
) => Outcome<true, SlotClosed> = registerProceedingReaderImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which obligations holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. An obligation, a match, a
 *  transition or a use's link naming a hypothesis anywhere is refused (`HypothesisCited`); until the test is filled,
 *  every such write is refused (`HypothesesUnreadable`). */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (obligations: Obligations, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

// ---- what obligations offers the slots of lower packages ----

/** Takes the handle, and answers the reader `substrate/organisations`' `registerBindingReader` is filled with: the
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
 *  name `obligations`: each occurrence of an adopted obligation the call may see whose last recorded transition leaves
 *  it pending, overdue or undetermined, keyed by its occurrence's key, with what its due date is counted from (the
 *  obligation's basis applied to the occurrence's trigger as it stands now, as its derivation asks calendar's
 *  `dueDate`). One that can come before its trigger is listed as far ahead as `startObligations` says. An occurrence
 *  whose basis has nothing to count from (no date stated and a trigger placed nowhere) is no live deadline, nor is one
 *  of a person's obligation under a law `substrate/norm-binding` answers is a benchmark for them on the day read, nor
 *  one whose trigger the obligation no longer gives, or whose event was merged into another. Which they are is read
 *  from the recorded transitions, never by deriving every occurrence afresh. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
export const liveDeadlines: (obligations: Obligations) => LiveDeadlineSource = liveDeadlinesImpl;

// ---- what an obligation holds ----

/** Which of three an obligation is. Members see "obligation" for a duty or a prohibition and "power" for what an
 *  office may do; those words are the interface's. */
// canon:75wxfn — Modality, of an obligation
// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
export type Modality = "duty" | "prohibition" | "power";

/** The modalities, in the order above. */
export const MODALITIES: readonly Modality[] = MODALITIESImpl;

/** The kind of an obligation's source: a held norm at its version; a court's source, either a paragraph of a court's
 *  or an agency's order, decision or ruling held as a judgment, a norm of kind `court` or `agency` (`court`), or a grand jury's or an audit's
 *  recommendation cited from its report, which is evidence and not a norm (`recommendation`); measured practice; a
 *  dependency; or a contract's clause. */
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
export type SourceKind = "norm" | "court" | "recommendation" | "practice" | "dependency" | "clause";

/** The source kinds, in the order above. */
export const SOURCE_KINDS: readonly SourceKind[] = SOURCE_KINDSImpl;

/** The authority an obligation rests on, at its version: a held norm, or a court's or agency's order held as a
 *  judgment (a norm of kind `court` or `agency`), by the norm's id (one version of its instrument) and the portion's path, or `null` for the whole; a
 *  recommendation, by the passage of the report that makes it and the body that made it; practice, by what was
 *  measured and the passages it rests on, labeled practice and never law; a dependency, with why it must precede its
 *  event; or a contract's clause, by its instrument key, version and section path, with the contract it belongs to. A
 *  debt instrument's covenants are obligations under its clauses, as any contract's. */
// canon:h6gqt9 — Source, of an obligation
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
// canon:0r5d1h — An obligation from practice or a dependency is always labeled as such
// canon:1gj7km — A contract an obligation arises under is held in the contracts dimension, and the obligation cites it
// canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
// canon:yzqey6 — A body's own commitment is a policy, and may be an obligation's source as a held norm, its stated date a due date of the commitment kind
// canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
export type ObligationSource =
  | { readonly kind: "norm"; readonly norm: NormId; readonly path: PortionPath | null }
  | { readonly kind: "court"; readonly norm: NormId; readonly path: PortionPath | null }
  | { readonly kind: "recommendation"; readonly cites: CitedPassage; readonly by: EntityId | null }
  | { readonly kind: "practice"; readonly statement: string; readonly cites: readonly CitedPassage[] }
  | { readonly kind: "dependency"; readonly why: string }
  | { readonly kind: "clause"; readonly clause: ClauseRef; readonly contract: EntityId };

/** What sets an obligation running: an event of a kind concerning an entity; a recurrence; a date; or a registered
 *  trigger source's items. */
// canon:j6qqy8 — Trigger, of an obligation
export type TriggerKind = "event" | "recurrence" | "date" | "source";

/** A trigger as held: an event kind and the entity its events concern; a recurrence (RFC 5545, expanded within
 *  `found/civil-time`'s bounds) from its start in a zone; a date; or a registered source's name. */
// canon:j6qqy8 — Trigger, of an obligation
export type Trigger =
  | { readonly kind: "event"; readonly eventKind: EventKind; readonly entity: EntityId }
  | { readonly kind: "recurrence"; readonly rrule: string; readonly start: AsJson<DateTime>; readonly zone: string }
  | { readonly kind: "date"; readonly date: AsJson<DateTime> }
  | { readonly kind: "source"; readonly source: string };

/** How each occurrence's due date is counted, one of the four basis kinds a duty takes, from the occurrence's trigger:
 *  a rule of the jurisdiction's deadlines (by its key) counted on an office's calendar, or the trigger's office when
 *  `null`; a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends or that a contract states, with its
 *  citation, told as the report's or the contract's and set by no law (`statedBy` is `report` or `contract`); the
 *  team's own date; or a lead before the trigger's event, with why. A stated date of `null` is the trigger's own. The
 *  other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only where a held norm that is a law or an order (a statute, a regulation, an ordinance, or a
 *  court's or an agency's) states it: the obligation's source, where `norm` is `null`; else the norm that `norm` names,
 *  whatever the source, as where a law makes a contract's deadline a legal one or sets the day by which a report's
 *  recommendation is answered. So a contract's clause alone sets no legal deadline. A day is taken as a report's only of
 *  an obligation whose source is a recommendation, and as a contract's only of one whose source is a clause
 *  (`StatedDayRefused`). That the passage cited states the day is the member's to say, as of every citation. The day
 *  stands though the law or order is no longer in force, which `InForceRead` says beside it of a source, and
 *  `substrate/norms` of a norm named here. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type DueBasis =
  | { readonly basis: "rule"; readonly rule: string; readonly office: EntityId | null }
  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly norm: NormId | null;
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly date: AsJson<DateTime> | null; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "window"; readonly date: AsJson<DateTime> | null }
  | { readonly basis: "dependency"; readonly lead: AsJson<Lead>; readonly why: string };

/** What an obligation owes: the act, in words; for a pay obligation, the money facts it cites (an obligation never
 *  holds an amount); and, for a prohibition or a threshold set against money, the funds and entities it reaches. */
// canon:cd5rbn — Performance, of an obligation
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export type Performance = {
  readonly act: string;
  readonly moneyFacts: readonly MoneyFactId[];
  readonly reaches: readonly EntityId[];
};

/** An exception that lawfully discharges the obligation without performance: its words and the passage that states
 *  it. */
// canon:gbzqr2 — Exception, to an obligation
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
export type ObligationException = { readonly words: string; readonly cites: CitedPassage };

/** A status another reported for the obligation, quoted: the status, a code of the jurisdiction's response vocabulary,
 *  and the passage that reports it. */
export type ReportedStatus = { readonly status: string; readonly cites: CitedPassage };

/** The matter an obligation arises in: a proceeding (an entity of kind `proceeding`), or the captured document its
 *  source item rests on. */
export type Matter = { readonly proceeding: EntityId } | { readonly document: DocumentId };

/** An obligation's fields at one version: its modality; obligor; obligee (`null` where none is owed one); for an
 *  obligor outside government, the public body it acts for; performance; source; for a clause's obligation, the norm
 *  it commits the obligor to (`null` otherwise); trigger; due date's basis; exceptions; enforcer; who observes it; the
 *  matter it arises in; the statuses others reported; for a power, the instrument of delegation held (`null`
 *  otherwise); for the body's own review of a policy, the policy reviewed (`null` otherwise); and the project it names
 *  as its focus, one whoever names it has joined, shown only to who may see the project, and kept as it is by a
 *  revision of one who may not. */
// canon:0kgfp0 — An obligation holds its modality, obligor, obligee, performance, source, trigger, exceptions, enforcer, observers, matter and reported statuses
// canon:ye4epm — Obligor
// canon:v7cjrj — Obligee
// canon:d2b3ze — Enforcer
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
// canon:qv4qky — A private body acting for government may owe a duty
// canon:nj4mbd — A policy's own review date and owner are held as the body's own commitment, and an overdue review is "Noticed", never a violation
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export type ObligationFields = {
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly obligee: EntityId | null;
  readonly actingFor: EntityId | null;
  readonly performance: Performance;
  readonly source: ObligationSource;
  readonly commitsTo: NormId | null;
  readonly trigger: Trigger;
  readonly due: DueBasis;
  readonly exceptions: readonly ObligationException[];
  readonly enforcer: EntityId | null;
  readonly observers: readonly EntityId[];
  readonly matter: Matter | null;
  readonly reported: readonly ReportedStatus[];
  readonly delegation: { readonly norm: NormId; readonly path: PortionPath | null } | null;
  readonly reviews: NormId | null;
  readonly focus: Id<string> | null;
};

/** A passage admitted though the record could not tell, when it was cited, whether it lies within its document: the
 *  passage, and that this is undetermined, at which level, and why. Never read as lying within, nor as not. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8ghvb1 — Undetermined is a first-class answer
export type PassageUndetermined = { readonly passage: CitedPassage } & UncheckedBound;

/** One version of an obligation: its number (1 is its adoption), its fields, those of the passages it cites that the
 *  record could not place when each was first cited (none where it could place every one), with, on the first version of
 *  one adopted from a proposal, the passage the proposal was read from where it could not be placed; the reason for a
 *  revision (`null` for the first), who made it and when. Every version is kept. */
export type ObligationVersion = {
  readonly version: number;
  readonly fields: ObligationFields;
  readonly passagesUndetermined: readonly PassageUndetermined[];
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** How an obligation was adopted: the member, when, and the clause they named. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export type Adoption = { readonly by: Actor; readonly at: Instant; readonly clause: string };

/** A withdrawal: who, when and why. */
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** Whether an obligation is in force on a date, derived on every read: for a held norm or a court's source, that
 *  source's in-force answer on the date, with its reason; for practice or a dependency, held as such and never a law's
 *  answer; for a recommendation, held as a recommendation; for a contract's clause, held under the contract, with the
 *  contract's period beside it, which a reader takes as of the date only through its `term` and `extended`, read for
 *  any caller through `substrate/contracts`' `periodOf` with the call's sight (a bound citing a clause it may not see
 *  is withheld); the period is `null` only where contracts holds no record of the contract. */
// canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:6jqt37 — Whether an obligation is in force is derived, never stored
export type InForceRead =
  | { readonly source: "norm" | "court"; readonly answer: InForceAnswer }
  | {
      readonly source: "practice" | "dependency" | "recommendation";
      readonly heldAs: "practice" | "dependency" | "recommendation";
    }
  | { readonly source: "clause"; readonly heldAs: "clause"; readonly period: ContractPeriod | null };

/** An obligation as read on a date: its id; its current version and fields; every version, oldest first; how it was
 *  adopted; the proposal it was adopted from, labeled the machine's or a member's (`null` for a member's own
 *  declaration), with why it was proposed, or `null` where the call may not see the passage it was read from; its
 *  withdrawal, or `null`; whether it is in force on the date; for a person named obligor under a law or an order,
 *  whether that law binds them on the date as `substrate/norm-binding` answers it (`binds`, or `undetermined` with why,
 *  the obligation held all the same), derived on the read, and `null` for any other obligor; and, for a power, how many
 *  held uses the call may see. */
// canon:kv68j0 — Obligation
// canon:8ghvb1 — Undetermined is a first-class answer
export type Obligation = {
  readonly id: ObligationId;
  readonly version: number;
  readonly fields: ObligationFields;
  readonly versions: readonly ObligationVersion[];
  readonly adoption: Adoption;
  readonly proposedBy: { readonly by: Actor; readonly machine: boolean; readonly why: string | null } | null;
  readonly withdrawn: Withdrawal | null;
  readonly inForce: InForceRead;
  readonly obligorBinding: NormBinding | null;
  readonly uses: number | null;
};

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A reason, a clause's naming, an act's words or a statement is blank or past its limit; the detail names it. */
export type TextMalformed = "text_malformed";
/** A modality, source kind, trigger kind, basis kind, state or place is not one of its list; the detail names the
 *  list. */
export type VocabularyUnknown = "vocabulary_unknown";
/** A date is not a real calendar date or date-time at its precision, or an instant is not `YYYY-MM-DDTHH:MM:SSZ`. */
export type DateMalformed = "date_malformed";
/** An entity named is unknown, or the call's sight may not see it. */
export type EntityUnknown = "entity_unknown";
/** The obligor may not owe this obligation: it is not an office or a body; a person is named under a source that is
 *  not a held law or order, or under one `substrate/norm-binding` answers does not bind them (a benchmark declared for
 *  them), on a revision too, whatever it changes;
 *  or an organisation outside government is named with no line or source tying it
 *  to the public body it acts for, or its own policy is the source; the detail says which. */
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

/** Takes the fields of an obligation and the clause the member names as its ground, and holds it, adopted by the caller
 *  in the same act as their own declaration: version 1, with who, when and the clause. Its source is checked to be held
 *  (a norm at its version, a portion at its path, a clause at its key, version and path through `substrate/contracts`'
 *  `clauseAt`), its obligor to be one who may owe it (an office or a body, a body acting for one through a line
 *  `substrate/organisations` holds or a source its public body issued, a person only under a held law or order, unless
 *  `substrate/norm-binding` answers that it does not bind them; where it answers undetermined, the default for a law,
 *  the obligation is held, and its reads (`readObligation`, `obligationsOf`, `obligationOf`) state that binding with
 *  why), its trigger to be readable, and no field to hold an amount. Each passage it cites is asked of the record: its
 *  document must be released for use and hold it, and one the record cannot place is admitted and said to be so
 *  (`ObligationVersion.passagesUndetermined`). Written at one site, checked at the record's gate. Rung: reversible, by
 *  `withdrawObligation`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
// canon:t9agf2 — Law, courts and time attach to an obligation without a new object; money and events supply facts it cites or is matched to
// canon:am0kr5 — A contractor's breach is routed to the office that enforces the contract
export const declareObligation: Op<
  { readonly fields: unknown; readonly clause: string },
  { readonly obligation: ObligationId; readonly version: 1 },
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
  | RecurrenceMalformed
  | RuleUnknown
  | StatedDayRefused
  | StatusUnknown
  | MatterUnknown
  | ProceedingsUnreadable
  | HypothesisCited
  | FocusRefused
  | HypothesesUnreadable,
  "authored"
> = declareObligationImpl;

/** Takes an obligation, the fields that change and a reason, and holds its next version, as the caller's act; the
 *  whole is checked again as at its declaration, and every earlier version is kept. The obligor is judged again on
 *  the day of the revision too, so a person's obligation under a law `substrate/norm-binding` has since answered is a
 *  benchmark for them is refused `obligor_refused` whatever the revision changes; it can be withdrawn, or revised to
 *  name another obligor. A passage or a matter's document the version before cites already is not asked of the record
 *  again: only a new citation is. Nor is an answer quoted (its status and its citation), or a due date's rule, that the
 *  version before holds already asked of the jurisdiction's lists again: one they have dropped since is kept by a
 *  revision, and only a new one is refused `status_unknown` or `rule_unknown`. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export const reviseObligation: Op<
  { readonly obligation: string; readonly changes: unknown; readonly reason: string },
  { readonly obligation: ObligationId; readonly version: number },
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | ObligationUnknown
  | ObligationWithdrawn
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
  | RecurrenceMalformed
  | RuleUnknown
  | StatedDayRefused
  | StatusUnknown
  | MatterUnknown
  | ProceedingsUnreadable
  | HypothesisCited
  | FocusRefused
  | HypothesesUnreadable,
  "authored"
> = reviseObligationImpl;

/** Takes an obligation and a reason, and withdraws it, as the caller's act: it stays, shown withdrawn with who, when
 *  and why, and derives no occurrence triggered after its withdrawal, but one whose due date had come by then. */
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
 *  a position and a limit (at most 500), and answers a page of obligations as read on that date. */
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
  Page<Obligation>,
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

/** Where an occurrence stands, a closed list. `discharged`: nothing is owed, a member having matched it to a held
 *  exception, or the event that set it running having been canceled, as its due date then says (`nothingOwed`). */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:tkkqcg — State, of an occurrence
export type OccurrenceState = "met" | "met_late" | "overdue" | "pending" | "discharged" | "undetermined";

/** The states, in the order above. */
export const OCCURRENCE_STATES: readonly OccurrenceState[] = OCCURRENCE_STATESImpl;

/** Why an occurrence is undetermined, a closed list a member reads in words: its trigger has no date; the event it is
 *  timed from was put off, and its new day is not known (`substrate/time`'s `Event.putOff`); the rule is not
 *  in the jurisdiction's deadlines; the due date could not be counted; the date asked falls between the due date's
 *  candidate days ("possibly overdue"); the matching event or evidence has no date that settles it; the order of the
 *  match and the due date is not settled; or a trigger or evidence source could not be read. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export type UndeterminedReason =
  | "trigger_undated"
  | "trigger_postponed"
  | "deadline_not_held"
  | "due_not_computed"
  | "due_between_days"
  | "match_undated"
  | "order_unsettled"
  | "source_unread";

/** An occurrence's due date as derived on the read, by `substrate/calendar`'s `dueDate`: the due date with its basis kind,
 *  its trace and whether law sets it (only a rule does), or undetermined with why, or nothing owed. Never stored. */
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
export type DueRead = AsJson<DueDate>;

/** A member's match of an occurrence, one of three: to the event that discharges or misses it; to a held exception,
 *  by its index among the exceptions of the version named, which a later revision never re-points; or, for a pay
 *  obligation, to the money facts that discharge it, which records the discharge and dates it by the facts' own
 *  dates. With the obligation's version current when it was made, the reason, who and when. A later match corrects an
 *  earlier one, which is kept.
 *
 *  An event put off with no new day known, or canceled (`substrate/time`'s `dateGiven`), meets nothing on the day it
 *  still holds: the occurrence it matches reads undetermined (`match_undated`) until its new day is known, or a member
 *  matches it otherwise.
 *
 *  A money fact is dated by the first dated event it concerns, and by no date while that event is put off or once it is
 *  canceled, else by its own accounting period. Its limit: where money holds that period undetermined
 *  (`MoneyFact.period.period` is `null`) and it concerns no dated event, the payment is placed nowhere, and the
 *  occurrence it matches reads undetermined for want of a date (`match_undated`). A debt fact on no dated event has no
 *  row in a debt instrument's schedule, and `substrate/contracts` offers no list of such facts, so nothing here dates
 *  it from a schedule. */
// canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type Match = {
  readonly occurrence: OccurrenceKey;
  readonly version: number;
  readonly event: EventId | null;
  readonly exception: number | null;
  readonly payment: readonly MoneyFactId[] | null;
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** What changed an occurrence's state, a closed list the interface words: the first state derived for it; its due
 *  date passed unmet; a member's match came to govern; measured evidence came to count; or its source, its in-force
 *  answer or its obligation's version changed what is derived. */
export type TransitionCause = "first_derived" | "due_passed" | "matched" | "evidence_read" | "source_changed";

/** The causes, in the order above. */
export const TRANSITION_CAUSES: readonly TransitionCause[] = TRANSITION_CAUSESImpl;

/** A recorded change of an occurrence's state: the obligation and occurrence, the state, the instant it was derived as
 *  of, when it was recorded, its cause, the derivation it was recorded with, and the system actor of the scheduler's
 *  consumer that recorded it. Only the system records a change of state; a member's say on an occurrence is a match.
 *  Never rewritten by a later capture, correction or rule change. */
// canon:35b01g — Transition, of an occurrence
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export type Transition = {
  readonly obligation: ObligationId;
  readonly occurrence: OccurrenceKey;
  readonly state: OccurrenceState;
  readonly asOf: Instant;
  readonly at: Instant;
  readonly cause: TransitionCause;
  readonly derivation: Derivation;
  readonly by: Actor;
};

/** The derivation an occurrence is shown with, a met one too: the source's in-force answer, the trigger's date, the
 *  due date (`null` when undetermined), what sets it as the due date itself says (its basis kind, whether law sets it,
 *  and, for a date stated and not counted, whose it is), the level searched for a match, and the evidence sources
 *  read. */
// canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
// canon:3aaev4 — "No reply came" is an occurrence's state with its search level, never stored as an event
export type Derivation = {
  readonly sourceInForce: InForceRead;
  readonly triggerDate: AsJson<DateTime> | null;
  readonly dueDate: AsJson<DateTime> | null;
  readonly basis: DueBasis["basis"];
  readonly lawSet: boolean;
  readonly statedBy?: StatedBy;
  readonly level: SearchLevel;
  readonly evidenceRead: readonly string[];
};

/** One occurrence as of the instant asked, shaped as a milestone of the open contracting standard: its key; its
 *  trigger; its due date; its state, with the reason when undetermined; the date it was met (`null` unless met or met
 *  late); the governing match as known then, or `null`; the measured evidence read; its derivation; and its recorded
 *  transitions, in the order recorded. "Overdue" reaches members as "Noticed" with its derivation, never a violation;
 *  those words are the interface's. */
// canon:q8wtsn — Occurrence
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
// canon:c9ynpx — Occurrences take the shape of a milestone in the open contracting standard, so an export of an obligation register is a rendering, not a conversion
export type Occurrence = {
  readonly key: OccurrenceKey;
  readonly trigger: OccurrenceTrigger;
  readonly due: DueRead;
  readonly state: OccurrenceState;
  readonly reason: UndeterminedReason | null;
  readonly met: AsJson<DateTime> | null;
  readonly match: Match | null;
  readonly evidence: readonly ({ readonly source: string } & MeasuredEvidence)[];
  readonly derivation: Derivation;
  readonly transitions: readonly Transition[];
};

/** What a trigger or evidence source could not answer while occurrences were derived: its name and why. The source
 *  `transitions` is the consumer's pass, `truncated` while it has gone through a part of the obligation's events alone
 *  and `refused` where one could not be read, stated where the call derives an event's occurrence with no recorded
 *  change it may see. */
export type SourceUnread = {
  readonly source: string;
  readonly why: "unregistered" | "truncated" | "refused";
  readonly code: ForeignCode | null;
};

/** The occurrences of an obligation in a window, as of an instant; and apart from them those started by an event the
 *  call sees that gives no date, which may lie in the window or not: one with none is undetermined, as is what is timed
 *  from one put off, and for one canceled nothing is owed. None is passed over. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Occurrences = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly asOf: Instant;
  readonly from: string;
  readonly to: string;
  readonly occurrences: readonly Occurrence[];
  readonly undated: readonly Occurrence[];
  readonly unread: readonly SourceUnread[];
};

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

/** The occurrence named is not one the obligation derives. */
export type OccurrenceUnknown = "occurrence_unknown";
/** The occurrence named was not found, and it cannot be said to be none of the obligation's, since what starts them could
 *  not all be read; `occurrenceAt`'s detail says what (`unread`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type OccurrenceUnread = "occurrence_unread";

/** What one side of an occurrence rests on: the grade held of how it was established, its letter `null` where that is not
 *  held here; and the passages that state it, whose own capture is graded by the package that keeps captures and bounds
 *  this no less. A letter `null` with no passage is undetermined. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type OccurrenceGround = { readonly grade: Grade; readonly passages: readonly CitedPassage[] };

/** One occurrence read by its key, for whatever cites it: the obligation and the version read; the instant; the
 *  occurrence; what its trigger's date rests on; what its obligation's source rests on; and what could not be read
 *  while it was derived.
 *
 *  `trigger` is, for an event, the grade of the attestation that governs its day, with the passage of the dated fact it
 *  cites (none for a source's row or a member's testimony); for a registered source's item, the grade that source
 *  states; and `null` for a date or a recurrence the obligation itself states, which rests on the obligation's source
 *  and on nothing beside it.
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
 *  with what a finding citing it is graded by; or refuses. One whose trigger the obligation's current version no longer
 *  gives, or whose trigger the call may not see, is unknown; so is one of a recurrence further after that instant than
 *  two years, or than `startObligations` says. Read by the package that keeps questions, for a leg resting on an
 *  occurrence. */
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
    { readonly unread?: readonly SourceUnread[] }
  >
> = occurrenceAtImpl;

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
 *  (`TriggerItem.ref`) and the instant it is read as of, and answers, for each obligation the call may see whose
 *  current version that source sets running, the occurrence the item started, derived as `occurrenceAt` derives it, so
 *  that both say the same of one occurrence; or refuses. Internal: read by `slice/action`, which asks which adopted
 *  duty tells of a date.
 *
 *  The source is asked for the item as `TriggerAsk.ref` has it, whatever the item's date is now, once for each of those
 *  obligations. An item it doesn't answer to this call starts nothing, whether the source holds none or the call may
 *  not see it. A source not registered, or one that refuses, is in `unread`, never read as an item that started
 *  nothing. One registered that sets no obligation running that the call may see isn't asked.
 *
 *  An obligation withdrawn is left out where the item's date is after its withdrawal and no due date had come by then,
 *  and answered otherwise, as `occurrenceAt` does; so what tells whether it stands is the obligation's own read
 *  (`obligationOf`). One whose current version has another trigger is left out, though an earlier version had this one.
 *  One the call may not see is neither answered, counted nor told of, in `unread` either. */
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
) => Promise<Outcome<StartedOccurrences, DateMalformed>> = startedByImpl;

/** The exception named is not one the obligation's current version holds. */
export type ExceptionUnknown = "exception_unknown";
/** Money facts are matched to an occurrence of an obligation whose performance cites none. */
export type NotAPayObligation = "not_a_pay_obligation";

/** Takes an obligation, an occurrence's key, one of an event, a held exception of the current version (by its index)
 *  or the money facts that pay it, and a reason, and records the caller's match with the current version; a later
 *  match governs, the earlier kept. The occurrence is found as `occurrenceAt` finds it at the present, and refused as
 *  it refuses it: one not found while something went unread is `occurrence_unread`, and what went unread is
 *  `occurrenceAt`'s to say. Only a member matches; the machine proposes no match. */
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
  Match,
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
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = matchOccurrenceImpl;

/** Takes an obligation (or `null` for every one the call may see), an occurrence's key (or `null`), a calendar day (or
 *  `null` for every one), a position and a limit (at most 500), and answers a page of transitions recorded on or before
 *  that day, in the order recorded. A position is what the last transition answered says of itself, and one naming none
 *  the call may see is refused as one never made. A transition is answered only to a call that may see all it rests on:
 *  the obligation, the occurrence's trigger (for an event, the event, the attestation that governed the when recorded,
 *  and its naming the trigger's entity), the governing match's event or money facts, with the attestations
 *  that dated it or say that its event is put off or canceled, the measured evidence that counted, the events and norms
 *  its source's in-force answer names, and the clauses a contract's period beside it cites; the consumer derives with
 *  every project in sight, and what rests on confidential material or a project's own thinking is withheld, never a
 *  public document because a hidden project captured it. The same holds for `stateKnownOn`, `overdueNoticed`,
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

/** Takes the handle, the call's context, an obligation, an occurrence's key and a calendar day, and answers the state
 *  recorded as known on that day (the latest transition recorded on or before it that the call may see), or `null`
 *  when none was recorded, an occurrence just derived included.
 *  Read by `slice/plans`, whose plan step in a project waits on it by date; no write crosses scopes. */
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
export const stateKnownOn: (
  obligations: Obligations,
  ctx: CallContext,
  obligation: ObligationId,
  occurrence: OccurrenceKey,
  day: string,
) => Outcome<Transition | null, DateMalformed | ObligationUnknown | OccurrenceUnknown> = stateKnownOnImpl;

/** A position in the feed of overdue occurrences: what the last change read says of itself, telling nothing of how many
 *  were recorded before it. Made only by `overdueNoticed`. */
// canon:m3nb22 — A count is a disclosure
export type OverduePosition = Branded<string, "OverduePosition">;

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit (1 to 500), and answers the
 *  transitions to overdue of adopted obligations recorded after it that the call may see, each once, with the
 *  position to read after. A position this package did not make for a call that may see it is refused, as is a limit
 *  out of range. An obligation withdrawn is no longer adopted, and its transitions leave the feed; so do those of a
 *  person's obligation under a law `substrate/norm-binding` answers is a benchmark for them on the day read, as the
 *  binding reader leaves it out. Read by the slice that shows "Noticed". */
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
 *  and none is taken from what `overdueNoticed` once told, so one met since is gone and one not recorded yet is there.
 *  They are looked for in the days `occurrencesOf` reads by default, and as far ahead as `startObligations` says where
 *  the due date can come before its trigger. An obligation withdrawn, and a person's under a law that is a benchmark
 *  for them, are left out as `overdueNoticed` leaves them. A call that has gone through some hundreds of the instances
 *  that start occurrences answers what it is then sure of, so a page may hold fewer than the limit, or none, and still
 *  give a position to go on from: all is read once that is `null`. An obligation of which nothing is sure before its
 *  end, since all it starts is due at one moment or no day tells when that is due, is gone through whole, as
 *  `occurrencesOf` goes through it. The position is what the last occurrence answered says of itself, or the moment
 *  looked back to: it holds though that one was met since, and is refused where it is not of this form or its
 *  obligation is not the call's to see. Read by `slice/understanding`, for what it shows as "Noticed". */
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
 *  recorded, `occurrence` being that occurrence's key and else `null`. */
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

/** One obligation arising in a matter, with each occurrence's key, trigger, due date and state as of the instant, and
 *  what could not be read while they were derived, as `Occurrences` states it. */
export type Arising = {
  readonly obligation: ObligationId;
  readonly matter: Matter;
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly occurrences: readonly {
    readonly key: OccurrenceKey;
    readonly trigger: OccurrenceTrigger;
    readonly due: DueRead;
    readonly state: OccurrenceState;
  }[];
  readonly unread: readonly SourceUnread[];
};

/** More matters than one call takes (200). */
export type MattersOver = "matters_over";

/** Takes up to 200 matters (documents or proceedings) and an instant, and answers the standing obligations arising in
 *  them that the call may see, with their occurrences as of the instant: those whose trigger's day has come or, where
 *  it can come first, whose due date has. One the call may not see is neither answered, counted nor told of, so no
 *  answer here says that all are met (`everyDutyMet`). Read by `slice/plans`. */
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
 *  obligation arising in them has at least one occurrence, as `arisingIn` tells them, and all are met or met late, as
 *  of the instant; or refuses. An event canceled owes nothing, so its occurrence is not among them, while one put off
 *  is, and is not met. It is not said where an occurrence of one may have been left out unread, nor where none arises.
 *  It is the system's own question, asked from the scheduler, whose sight is every project; what a member is then shown
 *  says no more than their own `arisingIn` tells them. Read by `slice/plans`. */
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
 *  period, each set against each term it cites, with the entities whose facts could not all be read. */
export const setAgainst: Op<
  { readonly obligation: string; readonly period: unknown },
  { readonly items: readonly SetAgainst[]; readonly unread: readonly EntityId[] },
  ArgumentsMalformed | ObligationUnknown | NotSetAgainst | DateMalformed,
  "look"
> = setAgainstImpl;

// ---- powers ----

/** A power as read on a date: the obligation, what it allows, the instrument that grants it (its source) and any
 *  instrument of delegation held, its in-force answer, and how many held uses the call may see. Never whether an act
 *  was within it. */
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
};

/** The entity is not an office. */
export type NotAnOffice = "not_an_office";

/** Takes an office and a calendar date, and answers the powers it holds on that date, with those whose instrument's
 *  force is undetermined apart; one whose instrument is not in force or is overridden on that date is not held then. Read from the powers held with that office as obligor, never by walking reporting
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
 *  one with no date, put off with its new day not known, or canceled (`substrate/time`'s `dateGiven`). */
export const usesOfPower: Op<
  {
    readonly obligation: string;
    readonly from: string | null;
    readonly to: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<PowerUse>,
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

/** One held use of a power, as `substrate/datasets` freezes it into a table: the power, its office, the event, and
 *  the event's kind. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see into a table, one row per act; a machine never does
export type HeldUse = {
  readonly power: ObligationId;
  readonly office: EntityId;
  readonly event: EventId;
  readonly kind: EventKind;
};

/** Takes the handle, the call's context, an office (or `null` for every one), the inclusive local days (each `null` for
 *  open) and a limit (at most 5,000), and answers the held uses of powers the call may see, oldest first, those placed
 *  nowhere last and answered whatever the days, as `usesOfPower` does, with whether more were held. An act is one use
 *  of a power, though events since merged were each linked to it. Read by `substrate/datasets` when a member freezes
 *  them into a table, and by `substrate/patterns`. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see into a table, one row per act; a machine never does
export const heldUses: (
  obligations: Obligations,
  ctx: CallContext,
  ask: {
    readonly office: EntityId | null;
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

/** An obligations proposal held and not yet decided: what every open proposal says, and those of the passages it cites or
 *  was read from that the record could not place when it was sent (none where it could place every one). */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type OpenObligationsProposal = OpenProposal<ObligationsProposal> & {
  readonly passagesUndetermined: readonly PassageUndetermined[];
};

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. A project it names as focus is one the proposer has joined, and is shown, and taken up,
 *  only to who may see it. A source still a proposal in the norms is held only as a proposal here, and its uptake
 *  takes the norm that proposal was adopted as, or is refused while it is still a proposal. A day said to be law's
 *  (`DueBasis`) is judged under such a source by the kind of norm proposed, where it states one, and again by the norm
 *  adopted. The passages it cites are asked of the record as a declaration's are, one it cannot place stated with the
 *  open proposal, and again when it is taken up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToObligations: Op<
  Proposed<ObligationsProposal>,
  { readonly proposal: WorkProposalId },
  | ArgumentsMalformed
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
 *  of the proposals not yet decided, oldest first, each labeled with who proposed it and whether it is machine work; one
 *  that names anything the call may not see is neither listed nor counted. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openObligationsProposals: Op<
  OpenProposalsAsked,
  Page<OpenObligationsProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openObligationsProposalsImpl;

/** No proposal of that id is held, it is already taken up or set aside, or it names something the caller may not
 *  see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words), and adopts the obligation as
 *  the member's own, checked as `declareObligation` checks it and refused with its codes, `passage_unknown` where the
 *  passage named in an edit is not one the member may see, the proposal kept beside it; the uptake is judged by
 *  `kernel/work`'s `judgeUptake`. Adoption is never routed to the machine. Rung: reversible, by
 *  `withdrawObligation`. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export const acceptObligationsProposal: Op<
  Acceptance<ObligationsProposal>,
  { readonly obligation: ObligationId },
  | ArgumentsMalformed
  | ProposalUnknown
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
  | RecurrenceMalformed
  | RuleUnknown
  | StatedDayRefused
  | StatusUnknown
  | MatterUnknown
  | ProceedingsUnreadable
  | HypothesisCited
  | FocusRefused
  | HypothesesUnreadable,
  "authored"
> = acceptObligationsProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open and is never taken up, and it is kept
 *  with who set it aside, when and why. Refused, as its acceptance is, where it is not held, is already taken up or set
 *  aside, or names something the caller may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideObligationsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | ProposalUnknown,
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const dutiesResting: (obligations: Obligations, whole: () => CallContext) => RestingReader = dutiesRestingImpl;

/** Takes the handle and that function, and returns the reader of how an obligation stands with whoever sees none of the
 *  projects named once the documents asked are limited to them, by everything each of its versions names: a withdrawn one
 *  as a standing one, one not held `apart`, and `null` where that turns on a money fact whose table names no document.
 *  For the packages above, whose own records name obligations. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const dutiesOutside: (obligations: Obligations, whole: () => CallContext) => OutsideReader = dutiesOutsideImpl;
