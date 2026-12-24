// The contract of `slice/action`: one outward engagement of the team, from its start to how it ended. An action says to
// which office, press, organization or audience the team speaks, what it asks and what it rests on, under which laws
// and with how much legal risk; keeps what was sent, what came back and what never came, in order; and holds each date
// it runs under with the reason that date is due. Here too stand the pressure put on the team, and the litigation holds
// that keep what a dispute may reach from being removed.
//
// Nothing here sends anything. A member sends by the venue's own means and records that they did; recording what
// happened is never refused for what it was. A date is worked out at each read from its basis and is stored nowhere.
// Nothing rates an ending, a reply or an office. The text of what is sent is `slice/filings`', pressing an office
// through stages `slice/escalation`'s, and choosing among options `slice/plans`'. It lives in the meaning scope.
//
// An action made in a project is seen by those who may see that project's thinking; one made in none, by every member.
// To any other call it answers exactly as one that does not exist, with its entries, dates and holds, and it is left
// out of every list, count and refusal. A member invited to the project who has not joined sees its actions in the
// short form of `projectActions` alone. Whoever sees an action and may not see something it names is told that
// something is withheld, and not what or how many. A reminder is seen by the member who asked for it alone.

import type { Jurisdiction, When } from "@civicsmith/found-civil-time";
import type { GuideState, LawLevel } from "@civicsmith/found-jurisdictions";
import type { InformationId, RestingReader } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  CustodyReader,
  JoinedReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectAbsent,
  ProjectReader,
} from "@civicsmith/kernel-authority";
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
  HoldCheck,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
} from "@civicsmith/kernel-work";
import type { OutwardAct, RiskTier } from "@civicsmith/slice-case-document";
import type { CaseDraftId, CaseDrafts } from "@civicsmith/slice-case-drafts";
import type {
  BreachStands,
  DeterminationId,
  Determinations,
  DeterminationUnknown,
  OwnActsReader,
  RestsOn,
  SuccessId,
  SuccessUnknown,
} from "@civicsmith/slice-determinations";
import type { Docket, FilingId, PressureKind } from "@civicsmith/slice-docket";
import type { TeamText } from "@civicsmith/slice-find";
import type { ActionKindReader, JurisdictionReader } from "@civicsmith/slice-guides";
import type {
  Inquiries,
  PersonUnacknowledged,
  QuestionId,
  QuestionOpener,
  QuestionUnknown,
} from "@civicsmith/slice-inquiry";
import type { DemandKindReader, NoneExistsReader, OpenedReader } from "@civicsmith/slice-projects";
import type { CaseUnknown } from "@civicsmith/slice-publication";
import type { ActionReader, StepId, StepNotStarted, Steps, StepUnknown } from "@civicsmith/slice-steps";
import type { PursuitSource } from "@civicsmith/slice-understanding";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId, Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type { ObligationId, Obligations, OccurrenceKey, TriggerSource } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { TextOriginCheck } from "@civicsmith/substrate-policies";
import type {
  DueAsk,
  DueDate,
  EventUnknown,
  LiveDeadlineSource,
  ProgressionKey,
  ProgressionUnknown,
  RuleUnknown,
  StageUnknown,
  Time,
  TimelineSource,
  VenueUnknown,
} from "@civicsmith/substrate-time";
import { holdCheck as holdCheckImpl, publicationHeld as publicationHeldImpl } from "./src/covering.ts";
import {
  ACTION_PACKAGE as ACTION_PACKAGEImpl,
  ACTION_WORK as ACTION_WORKImpl,
  acceptForAction as acceptForActionImpl,
  actionHistory as actionHistoryImpl,
  actionKinds as actionKindsImpl,
  actionsAtAGlance as actionsAtAGlanceImpl,
  actions as actionsImpl,
  askAboutAction as askAboutActionImpl,
  askFromAction as askFromActionImpl,
  beforeReleasing as beforeReleasingImpl,
  beforeStarting as beforeStartingImpl,
  changeAction as changeActionImpl,
  changeWithReason as changeWithReasonImpl,
  clocks as clocksImpl,
  clocksProposed as clocksProposedImpl,
  correspondence as correspondenceImpl,
  createAction as createActionImpl,
  deadlinesFile as deadlinesFileImpl,
  endPromise as endPromiseImpl,
  expungeFromAction as expungeFromActionImpl,
  layOutReply as layOutReplyImpl,
  linkArisen as linkArisenImpl,
  litigationHolds as litigationHoldsImpl,
  markActionPressure as markActionPressureImpl,
  moveAction as moveActionImpl,
  openActionProposals as openActionProposalsImpl,
  placeHold as placeHoldImpl,
  pressures as pressuresImpl,
  projectActions as projectActionsImpl,
  proposeForAction as proposeForActionImpl,
  readAction as readActionImpl,
  recordHoldNotice as recordHoldNoticeImpl,
  recordNoResponse as recordNoResponseImpl,
  recordPressure as recordPressureImpl,
  recordPromise as recordPromiseImpl,
  recordReceipt as recordReceiptImpl,
  recordReceived as recordReceivedImpl,
  recordSent as recordSentImpl,
  releaseLitigationHold as releaseLitigationHoldImpl,
  remindMe as remindMeImpl,
  responsesOf as responsesOfImpl,
  sayNoHoldNeeded as sayNoHoldNeededImpl,
  sayNotQuotable as sayNotQuotableImpl,
  setActionProposalAside as setActionProposalAsideImpl,
  settleClock as settleClockImpl,
  stateClock as stateClockImpl,
  suggestOffices as suggestOfficesImpl,
  takeBackEntry as takeBackEntryImpl,
} from "./src/declare.ts";
import { ACTION_TEAM_TEXTS as ACTION_TEAM_TEXTSImpl } from "./src/document.ts";
import { actionsExpungedUnderHold as actionsExpungedUnderHoldImpl } from "./src/expunging.ts";
import { actionsChangedAfter as actionsChangedAfterImpl, responsesAfter as responsesAfterImpl } from "./src/feeds.ts";
import {
  ACTION_ID as ACTION_IDImpl,
  ACTION_TYPES as ACTION_TYPESImpl,
  CLOCK_ID as CLOCK_IDImpl,
  ENTRY_ID as ENTRY_IDImpl,
  HOLD_ID as HOLD_IDImpl,
  PRESSURE_ID as PRESSURE_IDImpl,
} from "./src/ids.ts";
import { ACTION_ITEMS as ACTION_ITEMSImpl } from "./src/items.ts";
import {
  ACTION_MAX as ACTION_MAXImpl,
  ACTION_PAGE_MAX as ACTION_PAGE_MAXImpl,
  ACTION_TEXT_MAX as ACTION_TEXT_MAXImpl,
} from "./src/limits.ts";
import {
  actionDeadlines as actionDeadlinesImpl,
  actionKindReader as actionKindReaderImpl,
  actionOf as actionOfImpl,
  actionReader as actionReaderImpl,
  actionTimeline as actionTimelineImpl,
  createFor as createForImpl,
  linkMatter as linkMatterImpl,
  noneExistsReader as noneExistsReaderImpl,
  openRequestsFor as openRequestsForImpl,
  outwardActs as outwardActsImpl,
  ownActsReader as ownActsReaderImpl,
  ownSendingCheck as ownSendingCheckImpl,
  recordSentFor as recordSentForImpl,
  registerBundleAction as registerBundleActionImpl,
  registerOpened as registerOpenedImpl,
  registerOutwardActSource as registerOutwardActSourceImpl,
  registerRemovedUnderHold as registerRemovedUnderHoldImpl,
  registerReplyFollower as registerReplyFollowerImpl,
  requestsPursued as requestsPursuedImpl,
  requestsSent as requestsSentImpl,
  restingReader as restingReaderImpl,
  takeReminder as takeReminderImpl,
} from "./src/readers.ts";
import { ACTION_READINGS as ACTION_READINGSImpl } from "./src/readings.ts";
import { startActions as startActionsImpl } from "./src/start.ts";

// ---- binding ----

/** What action declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Actions, their entries, dates, promises, pressure and holds are exported, each marked with its
 *  project; reminders and proposals not yet taken up never are. A purge clears what belongs to the bundle purged. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ACTION_PACKAGE: PackageDeclaration<MeaningScope> = ACTION_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACTION_READINGS: OwnerReadings = ACTION_READINGSImpl;

/** An action's id kind: prefix `ACTN`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ACTION_ID: IdKind<"ACTN"> = ACTION_IDImpl;
/** An action's id. */
export type ActionId = Id<"ACTN">;
/** The id kind of one entry of an action's correspondence: prefix `CORR`, opaque. It is registered with the record as a
 *  kind of row, seen as its action is, so that an edge, a timeline or an obligation's trigger can name the entry. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dcw5xt — An id carries no count and is never issued again
export const ENTRY_ID: IdKind<"CORR"> = ENTRY_IDImpl;
/** The id of an entry of an action's correspondence. */
export type EntryId = Id<"CORR">;
/** The id kind of one dated entry of an action's clock: prefix `CLOCK`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CLOCK_ID: IdKind<"CLOCK"> = CLOCK_IDImpl;
/** The id of a dated entry. */
export type ClockId = Id<"CLOCK">;
/** The id kind of pressure recorded outside any action: prefix `PRSR`, opaque, and a kind of row as an entry is. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:dcw5xt — An id carries no count and is never issued again
export const PRESSURE_ID: IdKind<"PRSR"> = PRESSURE_IDImpl;
/** The id of pressure recorded outside any action. */
export type PressureId = Id<"PRSR">;
/** The id kind of a litigation hold: prefix `LHOLD`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const HOLD_ID: IdKind<"LHOLD"> = HOLD_IDImpl;
/** A litigation hold's id. */
export type LitigationHoldId = Id<"LHOLD">;

/** Where an action stands. `planned`: nothing was sent. `active`: it is under way, and the next move is the team's.
 *  `awaiting`: a reply is awaited. `resolved` and `abandoned` end it. Overdue is no state: it is a date's. */
// canon:59z3wa — An action's states
export type ActionState = "planned" | "active" | "awaiting" | "resolved" | "abandoned";
/** An action's bundle type, with those states. It moves from `planned` to `active` or `awaiting`, between those two
 *  either way, from any of the three to an end, from an end back to `active`, and back to `planned` when the one thing
 *  sent is taken back. */
// canon:59z3wa — An action's states
export const ACTION_TYPES: readonly BundleType[] = ACTION_TYPESImpl;

/** What of an action a search of the team's texts may find (`registerTeamText`): its name, what it asks and what
 *  came of it. An entry, a promise, a stake, a reporter's name and the words of a hold are read on their pages
 *  alone. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const ACTION_TEAM_TEXTS: readonly TeamText[] = ACTION_TEAM_TEXTSImpl;

/** Action's handle, given by the composition root to the packages that depend on it. */
export type Actions = Branded<object, "Actions">;

/** Answers the case an id names, with its project, where the call may see it, or `null`: one published, or one prepared
 *  for publication in the project named. The composition root makes it from `slice/publication`'s `publishedCases` and
 *  `slice/case-preparation`'s `preparedCaseSeen`. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CaseReader = (
  ctx: CallContext,
  project: unknown,
  id: unknown,
) => { readonly case: Id<"CASE">; readonly project: Id<string> } | null;

/** What action is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound with
 *  `ACTION_WORK`, and items, bound with `ACTION_ITEMS`; its hold on questions it opens; the handles it reads by; the
 *  reader of cases; authority's readers; the active profiles read as one; the team's jurisdiction, in whose zone a day
 *  is read where no office gives one; the kinds of lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ActionStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly determinations: Determinations;
  readonly inquiries: Inquiries;
  readonly steps: Steps;
  readonly docket: Docket;
  readonly norms: Norms;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly obligations: Obligations;
  readonly cases: CaseReader;
  readonly caseDrafts: CaseDrafts;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly counselMatter: CounselMatterReader;
  readonly profiles: JurisdictionReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What action registers with the scheduler. Each takes a bounded batch a firing, writes what it found before it moves
 *  its position, doubles nothing on a second run, and wants no wake with nothing to do. What has waited longer than a
 *  whole cadence goes first, then what has waited longest. None makes a request to an outside host or asks an AI. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ActionConsumer =
  /** Notes once that a pending entry's date passed, waking at the earliest that will. It decides nothing: whether an
   *  entry is overdue is worked out at each read. */
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  | "action-dates"
  /** Ties what came back to a records request to the step it was started for, again until `slice/steps` answers. */
  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  | "action-step-products"
  /** Reads what was expunged under a hold, from each source registered, and what the docket marked as pressure, and
   *  keeps what is owed of telling it. */
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  | "action-holds";

/** Takes what action is given; registers with the record its type, the edge kinds `action_basis`, `responds_to`,
 *  `references` and `arose_from`, its two kinds of row, the checks that no action claiming a breach is held without a
 *  ground or to anyone but an office, and the project each action names as the reader of its focus; gives
 *  `slice/case-drafts` its reader of holds (`registerDraftHolds`), which is `publicationHeld`; registers its
 *  consumers and its producers of items; provides every op below; and returns the handle, or refuses. Called once by
 *  the composition root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant, but for a member's own reminders and calendar
 *  file, which admit a session alone. Every authored op admits the session of a member who holds contribute and, for
 *  an action made in a project, has joined it; `remindMe` needs neither, and placing or releasing a hold asks only
 *  that the member may see what is held. None admits a caller with no credential. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:trykz1 — Asking and asserting
// canon:6yerxn — A member takes every act that commits the team
export const startActions: (
  start: ActionStart,
) => Outcome<
  Actions,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startActionsImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const ACTION_PAGE_MAX: 200 = ACTION_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type ActionPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** The longest texts, in characters: what an action asks for, a reason, an account of what was sent or came, a stake or
 *  an outcome; a name for an action, a note, a described audience, a promise or an office's words; a role, a means of
 *  sending or a law's citation. */
export const ACTION_TEXT_MAX: { readonly long: 2000; readonly note: 500; readonly name: 200 } = ACTION_TEXT_MAXImpl;
/** The most one action holds of each: offices copied; partners; laws; things it rests on; records it seeks; claims laid
 *  out for one reply. */
export const ACTION_MAX: {
  readonly copied: 20;
  readonly partners: 20;
  readonly laws: 12;
  readonly rests: 50;
  readonly seeks: 12;
  readonly claims: 50;
} = ACTION_MAXImpl;
/** One of those bounds is passed, or something is given twice; the detail names which. */
export type TooMany = "too_many";
/** A text is blank, longer than its bound, or not one a document can carry; or none is given where the act needs a
 *  reason. It is never cut. */
export type TextMalformed = "text_malformed";
/** A day is not a calendar day, `YYYY-MM-DD`, or lies on the wrong side of today for the act. */
export type DayMalformed = "day_malformed";

/** What a member writes, with the mark of the machine's draft it began as, `null` for none. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** The id of one act on an action, opaque. Everything a member wrote was written by an act, and is named by it. */
export type ActionActId = Branded<string, "ActionActId">;
/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the draft's mark. */
export type Written = { readonly act: ActionActId; readonly words: string | null; readonly drafted: DraftMark | null };

/** No action has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ActionUnknown = "action_unknown";
/** How an action read when a member looked at it, how its replies are laid out with it, opaque; given back with an act
 *  that puts something in the place of what stood. */
// canon:343836 — A write over a stale base is never silently applied
export type ActionSeen = Branded<string, "ActionSeen">;
/** The action changed since the member read it. Nothing is written: they read it again. An act that only adds an entry,
 *  a date or a promise asks nothing of this, so two members can record at once. */
// canon:343836 — A write over a stale base is never silently applied
export type ActionMoved = "action_moved";
/** What a refusal of any act on an action begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | ActionUnknown | PositionCode | TextMalformed;

/** What something is held as, unchecked: the document that holds it, which is captured first; or, where there is none,
 *  the member's own account of it. */
// canon:j7jxx2 — A response is recorded wherever it is found
export type HeldAsAsked = { readonly document: string } | { readonly account: Wording };
/** The same as it is read; the document is `null` where the call may not see it. */
export type HeldAs = { readonly document: InformationId | null } | { readonly account: Written };
/** The record holds no such document that the call may see. */
export type DocumentUnknown = "document_unknown";

// ---- whom it speaks to ----

/** Whom an action is addressed to, unchecked: an office, by its entity; a reporter, by their role and the outlet,
 *  whose name may be given and stays inside the team; an organization or another civic team, by a role in it; a
 *  described audience; or nobody yet, with why. No name is typed in the place of an office or an organization: it is
 *  registered as an entity first. A venue is no addressee: where a filing is delivered is the venue's own fact. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export type AddresseeAsked =
  | { readonly is: "office"; readonly office: string }
  | { readonly is: "press"; readonly role: string; readonly outlet: string; readonly name: string | null }
  | { readonly is: "organization" | "civic_team"; readonly role: string; readonly of: string }
  | { readonly is: "audience"; readonly described: Wording }
  | { readonly is: "undetermined"; readonly why: Wording };
/** The same as it is read, with whoever holds the office on the day asked, `null` where the record names nobody or the
 *  call may not see it. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
// canon:mfvt1j — Offices are addressed by their role, showing who holds the office that day, never a person
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export type Addressee =
  | { readonly is: "office"; readonly office: EntityId; readonly heldBy: EntityId | null }
  | { readonly is: "press"; readonly role: Written; readonly outlet: EntityId; readonly name: Written | null }
  | { readonly is: "organization" | "civic_team"; readonly role: Written; readonly of: EntityId }
  | { readonly is: "audience"; readonly described: Written }
  | { readonly is: "undetermined"; readonly why: Written };
/** What is named is not what its place takes: an office that is no office, an outlet or a partner that is a person,
 *  or a copied office that is the addressee. An action is never addressed to a private individual. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:gp7765 — Partners on a joint action are organizations by role
export type AddresseeRefused = "addressee_refused";
/** Something was sent and not taken back, so whom it is addressed to stands. Another office is another action. One
 *  still undetermined may be named all the same. */
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
export type AddresseeFixed = "addressee_fixed";

/** An office the record says keeps or answers for something, and the line that says so. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export type OfficeSuggested = {
  readonly office: EntityId;
  readonly because: "custodian_of" | "responsible_for" | "itself";
  readonly line: Id<string> | null;
};
/** Takes an entity, or something the record holds, and answers the offices that keep it or answer for it today, as
 *  suggestions; none says that the record names none. It chooses nobody. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export const suggestOffices: Op<
  { readonly about: string },
  { readonly offices: readonly OfficeSuggested[] },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = suggestOfficesImpl;

// ---- its kind, its risk and its laws ----

/** A kind of action, by its key: one of the product's own, or one an active profile gives. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type ActionKind = Branded<string, "ActionKind">;
/** The kinds whose rules this package keeps. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export type OwnActionKind = "records_request" | "request_for_comment" | "other";
/** No kind of that key is the product's or an active profile's. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type KindUnknown = "kind_unknown";

/** A kind a member can start: its key; its risk, as the profile has it, `undetermined` where it is silent or the
 *  profiles disagree; whether it seeks evidence, as the product's two requests do; whether the profile says that it
 *  thanks; its venue, or `null`; and whether a guide is held for it. It is a fact about the place, and recommends
 *  nothing. */
// canon:ws0537 — See what actions are available against an office
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export type KindShown = {
  readonly kind: ActionKind;
  readonly tier: RiskTier;
  readonly evidenceSeeking: boolean;
  readonly recognition: boolean;
  readonly venue: string | null;
  readonly guide: GuideState | null;
};
/** Takes an office or `null`, and answers the kinds of action a member can start, by risk, those the profiles give for
 *  that office first. */
// canon:ws0537 — See what actions are available against an office
export const actionKinds: Op<
  { readonly office: string | null },
  { readonly kinds: readonly KindShown[] },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = actionKindsImpl;

/** How much lasting harm a wrong filing could do: what the kind's profile says; what a member stated of this action,
 *  `undetermined` while nobody has; and what governs a filing: `not_without_counsel` where either says so, since
 *  nothing is stricter; else `undetermined` while the member's is; else the stricter of the two, the member's alone
 *  where the profile is silent. It is never read as the first tier for want of a statement. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
export type TierShown = {
  readonly ofKind: RiskTier;
  readonly stated: RiskTier;
  readonly governs: RiskTier;
};

/** A law that governs an action, unchecked: its level, its citation as the member writes it, and the norm the record
 *  holds of it, or `null`. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawAsked = { readonly level: LawLevel; readonly citation: Wording; readonly norm: string | null };
/** The same as it is read: with it, the key by which an entry names it. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawShown = {
  readonly law: LawKey;
  readonly level: LawLevel;
  readonly citation: Written;
  readonly norm: NormId | null;
};
/** A law's key within its action, the same for as long as the law is on it. */
export type LawKey = Branded<string, "LawKey">;
/** The level is not one of the levels a law is made at. */
export type LevelUnknown = "level_unknown";

// ---- what it rests on ----

/** One thing an action rests on or advances, unchecked: a determination, a success record, a question or a document. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export type BasisAsked = {
  readonly on:
    | { readonly determination: string }
    | { readonly success: string }
    | { readonly question: string }
    | { readonly document: string };
  readonly as: "rests_on" | "advances";
};
/** Why something it is to rest on is refused; the detail names it. */
export type BasisRefused = DeterminationUnknown | SuccessUnknown | QuestionUnknown | DocumentUnknown;
/** The same as it is read; a determination with whether it carries a claim of a breach now. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type BasisShown = {
  readonly on:
    | { readonly determination: DeterminationId; readonly breach: BreachStands }
    | { readonly success: SuccessId }
    | { readonly question: QuestionId }
    | { readonly document: InformationId };
  readonly as: "rests_on" | "advances";
};

/** Why an action claims a breach though no determination of one stands: a legal deadline that falls before one could be
 *  made, with its citation and day; or an act about to happen that can't be undone, with what and when. There is no
 *  third. Unchecked. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
// canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
export type OverrideGroundAsked =
  | { readonly ground: "legal_deadline"; readonly cites: Wording; readonly day: string }
  | { readonly ground: "irreversible_act"; readonly what: Wording; readonly when: Wording };
/** The same as it is read. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export type OverrideGround =
  | { readonly ground: "legal_deadline"; readonly cites: Written; readonly day: string }
  | { readonly ground: "irreversible_act"; readonly what: Written; readonly when: Written };
/** That ground with the member's reason, unchecked. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export type OverrideAsked = { readonly ground: OverrideGroundAsked; readonly reason: Wording };
/** The same as it is read: who, when, and whether a determination made since carries the claim, when it stays as
 *  history. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
export type OverrideShown = {
  readonly ground: OverrideGround;
  readonly reason: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly carriedSince: boolean;
};
/** The action would claim a breach, and rests on no determination that stands and finds one, and no ground is given;
 *  the detail names the two grounds. What it only asks, seeks or enforces of the team's own request is never held
 *  back: the member unticks the claim, waits for the determination, or gives a ground. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
// canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export type BreachUngrounded = "breach_ungrounded";
/** An action that claims a breach is addressed to an office. */
// canon:e75rf0 — An action asserting a breach is addressed to an office, and one about a person's statutory duty to the office that enforces it
export type BreachNeedsOffice = "breach_needs_office";

/** What everything prepared from an action says of what it rests on: the ground and reason of an override; that a
 *  finding was checked for publication on a day and is not yet published; or that a finding is another team's, with
 *  whose and their stake. Published findings of the team's own add none. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type Disclosure =
  | ({ readonly discloses: "override" } & OverrideShown)
  | { readonly discloses: "checked_not_published"; readonly checkedAt: Instant }
  | { readonly discloses: "another_team"; readonly rests: AsData<Extract<RestsOn, { readonly from: "accepted" }>> };

// ---- starting one ----

/** What a records request seeks that a flow the record follows is waiting for: the flow, its entity and its stage. An
 *  answer that no such record exists then meets the stage. */
export type SeeksAsked = { readonly progression: string; readonly of: string; readonly stage: string };
/** The same as it is read. */
export type Seeks = { readonly progression: ProgressionKey; readonly of: EntityId; readonly stage: string };

/** What an action states when it is started, unchecked: the project it is made in, or `null`; its kind; a name for it;
 *  what it asks, or `null`; its addressee; what it rests on; whether its text claims that a norm was broken, which one
 *  of any kind may, with the ground where no determination says so; whether whoever it is addressed to owes the team a
 *  reply, or `null` where the member doesn't say; the action, and the reply, it follows, or `null`; and the step it is
 *  started for, or `null`. Its risk is undetermined and its laws are none until a member states them. */
// canon:mydh7q — Action
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export type ActionAsked = {
  readonly project: string | null;
  readonly kind: string;
  readonly name: Wording;
  readonly asks: Wording | null;
  readonly to: AddresseeAsked;
  readonly rests: readonly BasisAsked[];
  readonly claimsBreach: boolean;
  readonly override: OverrideAsked | null;
  readonly replyOwed: boolean | null;
  readonly follows: { readonly action: string; readonly entry: string | null } | null;
  readonly forStep: string | null;
};
/** Why what an action states is refused. */
export type StatedRefused =
  | KindUnknown
  | EntityUnknown
  | AddresseeRefused
  | BasisRefused
  | BreachUngrounded
  | BreachNeedsOffice
  | DayMalformed
  | EntryUnknown
  | StepUnknown
  | StepNotStarted
  | TooMany;

/** Takes what an action states, and the day or the event the law's time counts from, or `null` where the member names
 *  none, and answers what starting it would do, before anything is written: every code it would be refused with, not
 *  the first alone; its kind; each date a profile's rule would propose, counted from there, which for a claim of a
 *  breach with no determination shows how long the law leaves, beside the quick way to one; how each thing it
 *  rests on stands; what everything prepared from it would disclose; and the open actions with the same office. */
// canon:c1m51v — Where the law's window is short, the refusal shows the window and a quick route to a determination
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export const beforeStarting: Op<
  {
    readonly states: ActionAsked;
    readonly countedFrom: { readonly at: When } | { readonly event: string } | null;
  },
  {
    readonly refusedFor: readonly StatedRefused[];
    readonly kind: KindShown | null;
    readonly dates: readonly ClockProposed[];
    readonly rests: readonly BasisShown[];
    readonly discloses: readonly Disclosure[];
    readonly openWithOffice: readonly ActionId[];
  },
  ArgumentsMalformed | ActionUnknown | PositionCode | TextMalformed | EventUnknown,
  "look"
> = beforeStartingImpl;

/** Takes what an action states and starts it, as `planned`. Seeking evidence is held back by nothing, before any case
 *  exists. It waits for no other member and sends nothing. Rung: reversible. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:6yerxn — A member takes every act that commits the team
export const createAction: Op<ActionAsked, { readonly action: ActionShown }, ActRefused | StatedRefused, "authored"> =
  createActionImpl;

// ---- changing what it says ----

/** One thing changed about an action that needs no reason. `asks`, `to`, `copied` (offices sent a copy), `partners`
 *  (organizations acting with the team, by a role in each), `contact` (the member who answers for it, which gives them
 *  nothing), `press` (the terms of a press action: whether on the record, until when it is held back, when it may be
 *  released), `seeks`, for a records request, `stake`, the team's stake in this matter beyond its usual one, `null` for
 *  none, and `rests`, the whole of what it rests on, by which one that lost its determination is given another. */
// canon:gp7765 — Partners on a joint action are organizations by role
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
// canon:0zcpjb — Press terms are noted on each press action
// canon:63yjks — No member is named spokesperson
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type ActionChange =
  | { readonly set: "name"; readonly name: Wording }
  | { readonly set: "asks"; readonly asks: Wording | null }
  | { readonly set: "to"; readonly to: AddresseeAsked }
  | { readonly set: "copied"; readonly copied: readonly string[] }
  | { readonly set: "partners"; readonly partners: readonly { readonly role: string; readonly of: string }[] }
  | { readonly set: "contact"; readonly contact: string | null }
  | {
      readonly set: "press";
      readonly terms: {
        readonly record: "on_record" | "background" | "off_record";
        readonly embargoUntil: string | null;
        readonly releaseAt: string | null;
      } | null;
    }
  | { readonly set: "seeks"; readonly seeks: readonly SeeksAsked[] }
  | { readonly set: "stake"; readonly stake: Wording | null }
  | { readonly set: "rests"; readonly rests: readonly BasisAsked[] };
/** The change is not one for this kind of action: press terms on one to no press, or what a records request seeks on
 *  another kind. */
export type NotForThisKind = "not_for_this_kind";
/** The member named as contact is no active member. */
export type ContactUnknown = "contact_unknown";
/** Takes an action, how it read and one change, and makes it, what stood before staying in the history. Rung:
 *  reversible. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:0zcpjb — Press terms are noted on each press action
export const changeAction: Op<
  { readonly action: string; readonly seen: string; readonly change: ActionChange },
  { readonly action: ActionShown },
  | ActRefused
  | ActionMoved
  | NotForThisKind
  | ContactUnknown
  | EntityUnknown
  | AddresseeRefused
  | AddresseeFixed
  | BasisRefused
  | BreachUngrounded
  | BreachNeedsOffice
  | ProgressionUnknown
  | StageUnknown
  | DayMalformed
  | TooMany,
  "authored"
> = changeActionImpl;

/** One thing changed about an action that needs the member's reason. `tier`, the risk they judge it to carry.
 *  `laws`, the whole list of those that govern it. `claims_breach`, whether its text says that a norm was broken,
 *  with a ground where no determination does. `confidential`, whether it is kept inside the team: it is then in
 *  nothing published from then on, and what was published stays. `reply_owed`, whether whoever it is addressed to
 *  owes the team a reply: until a member says that they do, their silence is never recorded as a refusal to answer. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type ReasonedChange =
  | { readonly set: "tier"; readonly tier: RiskTier }
  | { readonly set: "laws"; readonly laws: readonly LawAsked[] }
  | { readonly set: "claims_breach"; readonly claims: boolean; readonly ground: OverrideGroundAsked | null }
  | { readonly set: "confidential"; readonly confidential: boolean }
  | { readonly set: "reply_owed"; readonly owed: boolean };
/** It is so already. */
export type NothingChanged = "nothing_changed";
/** A date of the action cites the law, so it can't be taken off the list; the detail names the date. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawCited = "law_cited";
/** Takes an action, how it read, one change and why, and makes it, what stood before staying in the history with its
 *  reason. Rung: reasoned. */
// canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const changeWithReason: Op<
  { readonly action: string; readonly seen: string; readonly change: ReasonedChange; readonly reason: Wording },
  { readonly action: ActionShown },
  | ActRefused
  | ActionMoved
  | NothingChanged
  | LevelUnknown
  | NormUnknown
  | LawCited
  | BreachUngrounded
  | BreachNeedsOffice
  | DayMalformed
  | TooMany,
  "authored"
> = changeWithReasonImpl;

// ---- moving it ----

/** How an action ended: the office complied; it denied; the matter was escalated; the team withdrew it; or it was
 *  carried out, whatever anybody answered. It is no rating, and says nothing of what changed in the world, which a
 *  success record says and shows. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export type Resolution = "complied" | "denied" | "escalated" | "withdrawn" | "completed";
/** Where a member moves an action: to an end, with the resolution and what came of it in their words or `null`, or
 *  abandoned; or on, or back from an end that did not hold. */
// canon:59z3wa — An action's states
export type MoveAsked =
  | { readonly to: "resolved"; readonly as: Resolution; readonly outcome: Wording | null }
  | { readonly to: "active" | "awaiting" | "abandoned" };
/** The action does not move there from where it stands. */
// canon:c9dcdt — State and its transitions are legal for the type
export type MoveIllegal = "move_illegal";
/** Takes an action, how it read, where to and why, and moves it. Recording what was sent, or what came back, moves it
 *  between `active` and `awaiting` by itself, so this is for the rest; one that has ended moves by this alone. Ending
 *  it leaves its dates as they stand, and none that passes is told of; a member's own reminder still comes as they
 *  asked. Rung: reasoned. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:59z3wa — An action's states
// canon:6yerxn — A member takes every act that commits the team
export const moveAction: Op<
  { readonly action: string; readonly seen: string; readonly move: MoveAsked; readonly reason: Wording },
  { readonly action: ActionShown },
  ActRefused | ActionMoved | MoveIllegal,
  "authored"
> = moveActionImpl;

// ---- what was sent, what came back ----

/** No such entry stands that the call may see, or it is of another action than the act names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EntryUnknown = "entry_unknown";
/** The stage of a records request an entry is, `null` for one that is none: what the team sent, or what came back.
 *  Asking again of the same office is a stage of the same request; mediation, an ethics complaint and a petition to a
 *  court are actions of their own that follow it. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
export type SentStage = "request" | "fee_waiver_request" | "reconsideration";
/** The stage of a records request that a reply is. */
// canon:1j8n2m — A records request and its reply are one round trip
export type ReceivedStage =
  | "acknowledgment"
  | "fee_estimate"
  | "fee_waiver_decision"
  | "extension"
  | "production"
  | "denial"
  | "reconsideration_decision";
/** The stage is given on another kind of action, or the law the request goes under has no such stage. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type StageRefused = "stage_refused";
/** The document is given already as another entry of the action; the detail names it. */
export type EntryHeld = "entry_held";

/** Takes an action, the day or moment something was sent, by what means, what was sent, its stage or `null`, the member
 *  who spoke or signed for the team or `null`, the entry it answers or `null`, when it was received where the
 *  member knows, else `null`, and the date the next stage is due by, or
 *  `null`; and records that a member sent it. It moves an action that has not ended to `awaiting` where a member said
 *  that a reply is owed; else the first moves it to `active`. Nothing refuses it for what was sent or to whom: it
 *  happened. Rung: reversible. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
// canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
export const recordSent: Op<SentAsked, { readonly entry: EntryShown }, ActRefused | SentRefused, "authored"> =
  recordSentImpl;
/** What a sending states, unchecked. */
export type SentAsked = {
  readonly action: string;
  readonly at: When;
  readonly by: string;
  readonly held: HeldAsAsked;
  readonly stage: SentStage | null;
  readonly spokenBy: string | null;
  readonly answers: string | null;
  readonly receipt: ReceiptAsked | null;
  readonly next: ClockAsked | null;
};
/** When what was sent was received or served, unchecked: the moment; which; by what means; on whom, or `null`; and what
 *  shows it, which may be the member's own account. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
export type ReceiptAsked = {
  readonly at: When;
  readonly how: "received" | "served";
  readonly means: string;
  readonly on: string | null;
  readonly held: HeldAsAsked;
};
/** Why a sending is refused. */
export type SentRefused = DocumentUnknown | EntryHeld | StageRefused | ContactUnknown | DayMalformed | ClockRefused;

/** What an office decided, in the fixed words, with its own words beside; `none_stated` where it said nothing of it. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export type ReplyOutcome = "granted" | "denied" | "partial" | "reversed" | "affirmed" | "none_stated";
/** What a reply says it decided, unchecked: the outcome; the office's own words for how it stands; the profile's status
 *  for them, or `null`; the exemptions it claims, or `null`; and whether it says that no such record exists. */
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export type DecidedAsked = {
  readonly outcome: ReplyOutcome;
  readonly officeSays: string | null;
  readonly status: string | null;
  readonly exemptions: string | null;
  readonly noneExists: boolean;
};
/** No active profile lists that status for the kind of action. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type StatusUnknown = "status_unknown";
/** A fee an office quoted: the amount as an exact decimal and its currency by its three-letter code; how it was worked
 *  out, in its words; and the earlier quote it revises, or `null`. It is evidence of what was asked, and no fact that
 *  anything was paid. */
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export type FeeQuote = {
  readonly amount: string;
  readonly currency: string;
  readonly basis: string | null;
  readonly revises: EntryId | null;
};
/** The amount is no exact decimal, or the currency no code. */
export type AmountMalformed = "amount_malformed";

/** Whose words a reply is, unchecked: those of whoever the action is addressed to, a press quote of them included;
 *  somebody else's, by their entity; or that it can't be told, with why. */
// canon:jz96b0 — Response
// canon:8ghvb1 — Undetermined is a first-class answer
export type SaidByAsked = "addressee" | { readonly other: string } | { readonly undetermined: Wording };
/** The same as it is read, the entity `null` where the call may not see it. */
// canon:jz96b0 — Response
export type SaidBy = "addressee" | { readonly other: EntityId | null } | { readonly undetermined: Written };
/** What came back, unchecked: the action it answers; when it came; whose words it is; whether it came to the team or
 *  was found elsewhere, as in the press, a report or a decision; how it is held, which for one found elsewhere is a
 *  document; the entry it answers, or `null` for the last sent; its stage; what it decided, or `null`; a fee quoted, or
 *  `null`; whether it is pressure; and the date of the next stage, or `null`. */
// canon:jz96b0 — Response
// canon:j7jxx2 — A response is recorded wherever it is found
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export type ReceivedAsked = {
  readonly action: string;
  readonly at: When;
  readonly saidBy: SaidByAsked;
  readonly came: "to_us" | "found_elsewhere";
  readonly held: HeldAsAsked;
  readonly answers: string | null;
  readonly stage: ReceivedStage | null;
  readonly decided: DecidedAsked | null;
  readonly fee: {
    readonly amount: string;
    readonly currency: string;
    readonly basis: string | null;
    readonly revises: string | null;
  } | null;
  readonly pressure: PressureAsked | null;
  readonly next: ClockAsked | null;
};
/** Something found elsewhere is held as a document. */
export type DocumentMissing = "document_missing";
/** Takes what came back and records it as evidence, whoever said it and wherever it was found. A reply to a request
 *  that a step started is tied to the step. One by whoever the action is addressed to moves it from `awaiting` to
 *  `active`; an action that has ended stays so until a member moves it. It changes no option, and moves no finding:
 *  it is told to whoever re-examines (`responsesAfter`), and a member cites it, puts it on the docket or opens a
 *  question of it. Once it stands, and before this answers, `registerReplyFollower`'s follower is given it: by that
 *  the member's own act may start runs for options. Rung: reversible. */
// canon:j7jxx2 — A response is recorded wherever it is found
// canon:zs5006 — The body's response is evidence, and the team's own act never is
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const recordReceived: Op<
  ReceivedAsked,
  { readonly entry: EntryShown },
  | ActRefused
  | DocumentUnknown
  | DocumentMissing
  | EntryHeld
  | StageRefused
  | StatusUnknown
  | AmountMalformed
  | DayMalformed
  | ClockRefused,
  "authored"
> = recordReceivedImpl;

/** Whoever the action is addressed to owes the team no reply, or no member has said that they do, so their silence is
 *  not recorded as one refused. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type NoReplyOwed = "no_reply_owed";
/** Takes an action, the day of it, the sending nobody answered and a note or `null`, and records that no reply came. It
 *  is a fact, and no finding that anything was broken. Rung: reversible. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dsrz04 — A slow or unwelcome reply is not by itself an infraction; a missed date a rule sets may be determined noncompliant
export const recordNoResponse: Op<
  { readonly action: string; readonly on: string; readonly to: string; readonly note: Wording | null },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | NoReplyOwed | DayMalformed,
  "authored"
> = recordNoResponseImpl;
/** Takes a sending and its receipt, and records that as a fact, from which the law may count. A later
 *  one stands in place of an earlier. Rung: reversible. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const recordReceipt: Op<
  { readonly entry: string; readonly receipt: ReceiptAsked },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | DocumentUnknown | DayMalformed,
  "authored"
> = recordReceiptImpl;
/** Takes an entry recorded by mistake and why, and marks it so. It stays readable, and counts for nothing from then on:
 *  nothing published says it, and the dated entry it carries, or the day it states for the other side, reads
 *  `taken_back`. An action that has not ended stands as the entries left put it: `planned` again where nothing sent is
 *  left, when it may be addressed anew. Rung: reasoned. */
// canon:59z3wa — An action's states
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const takeBackEntry: Op<
  { readonly entry: string; readonly reason: Wording },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown,
  "authored"
> = takeBackEntryImpl;

/** How a request's own claim fares in a reply: new evidence on it; disputed without evidence; or not addressed. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type Bearing = "new_evidence" | "disputed_without_evidence" | "not_addressed";
/** One claim of a request for comment as a reply bears on it, unchecked: a question the action rests on or advances,
 *  how it fares, and a note or `null`. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type ClaimAsked = { readonly claim: string; readonly bearing: Bearing; readonly note: Wording | null };
/** The entry is no reply to a request for comment. */
export type NotAReplyToComment = "not_a_reply_to_comment";
/** A claim is not one of the questions the action rests on or advances. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type ClaimUnknown = "claim_unknown";
/** Takes a reply to a request for comment, how its action read, and each claim as the member finds it, and lays the
 *  reply out so, in place of any layout before. It rates nothing. Rung: reversible. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export const layOutReply: Op<
  { readonly entry: string; readonly seen: string; readonly claims: readonly ClaimAsked[] },
  { readonly entry: EntryShown },
  ActRefused | ActionMoved | EntryUnknown | NotAReplyToComment | ClaimUnknown | TooMany,
  "authored"
> = layOutReplyImpl;
/** Takes a reply to a request for comment, and the reply's own words that say it may not be quoted, or `null` that
 *  it may after all, and records that. A request says that its reply may be quoted unless it says otherwise. Rung:
 *  reversible. */
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
export const sayNotQuotable: Op<
  { readonly entry: string; readonly says: string | null },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | NotAReplyToComment,
  "authored"
> = sayNotQuotableImpl;

/** What arose from a reply: a project, or a question; or a matter of a plan, which `slice/plans` links. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export type ArisenAsked = { readonly project: string } | { readonly question: string };
/** Takes a reply and what arose from it, and links the two, read from either end by whoever may see both. A project so
 *  linked is re-examined with this one from then on. Rung: reversible. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export const linkArisen: Op<
  { readonly entry: string; readonly arisen: ArisenAsked },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | QuestionUnknown,
  "authored"
> = linkArisenImpl;
/** Takes an action with one entry of it or `null`, or pressure recorded outside any action, the words of a question,
 *  and the persons in no public role the member means to name, and opens it as a question of the same project, or of
 *  none, linked to the entry or the pressure, in one commit. It is how silence past a date, a reply that may break a
 *  norm itself, or pressure becomes something to look into. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const askFromAction: Op<
  {
    readonly from: { readonly action: string; readonly entry: string | null } | { readonly pressure: string };
    readonly asks: Wording;
    readonly acknowledged: readonly string[];
  },
  { readonly question: QuestionId },
  ActRefused | EntryUnknown | PressureUnknown | PersonUnacknowledged,
  "authored"
> = askFromActionImpl;

/** Whether an entry was sent by the team, was received, or says that nothing came. */
export type EntryIs = "sent" | "received" | "no_response";
/** One entry of an action's correspondence as it is read. `saidBy`, `came`, `decided`, `fee`, `pressure`, `claims` and
 *  `notQuotable` are of a reply; `receipt`, `spokenBy` and `by`, the means, of a sending; each `null` where it does not
 *  apply or nothing was stated. `next` is the dated entry it carries. `stands` is `false` for one taken back. Once
 *  `expunged`, every quoted word and name of it reads `null`, which then says that it was removed. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export type EntryShown = {
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly is: EntryIs;
  readonly at: AsJson<When>;
  readonly by: string | null;
  readonly held: HeldAs | null;
  readonly note: Written | null;
  readonly stage: SentStage | ReceivedStage | null;
  readonly stageInLaw: boolean | "undetermined" | null;
  readonly answers: EntryId | null;
  readonly spokenBy: Actor | null;
  readonly receipt: {
    readonly at: AsJson<When>;
    readonly how: "received" | "served";
    readonly means: string | null;
    readonly on: string | null;
    readonly held: HeldAs;
  } | null;
  readonly saidBy: SaidBy | null;
  readonly came: "to_us" | "found_elsewhere" | null;
  readonly decided: DecidedAsked | null;
  readonly fee: FeeQuote | null;
  readonly pressure: PressureShown | null;
  readonly claims:
    | readonly {
        readonly claim: QuestionId;
        readonly bearing: Bearing;
        readonly note: Written | null;
      }[]
    | null;
  readonly notQuotable: string | null;
  readonly arisen: readonly (
    | { readonly project: Id<string> }
    | { readonly question: QuestionId }
    | { readonly matter: Id<string> }
  )[];
  readonly next: ClockId | null;
  readonly stands: boolean;
  readonly takenBack: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly expunged: boolean;
  readonly recordedBy: Actor;
  readonly recordedAt: Instant;
};
/** Takes an action, a position (or `null`) and a limit, and answers its correspondence in the order things happened. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export const correspondence: Op<
  { readonly action: string; readonly after: string | null; readonly limit: number },
  ActionPage<EntryShown>,
  ArgumentsMalformed | ActionUnknown | PositionMalformed,
  "look"
> = correspondenceImpl;

/** One reply as it stands among those of an office: its entry and action, when the team asked and when it came, what it
 *  decided, the fee it quoted, and what arose from it. */
// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
export type ResponseShown = {
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly asked: AsJson<When> | null;
  readonly came: AsJson<When>;
  readonly decided: DecidedAsked | null;
  readonly fee: FeeQuote | null;
  readonly arisen: EntryShown["arisen"];
};
/** Takes an office, a position (or `null`) and a limit, and answers every reply to the team's actions in that office's
 *  own words that the call may see, newest first; with how many there are, how many replies to actions addressed to it
 *  are in words that can't be told to be its own, how many sendings still wait and how many were recorded as
 *  unanswered. They are facts: nothing says that they make a pattern, and what one reply led to is shown and not
 *  counted. A counsel matter's are answered to those who take part in it alone. */
// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export const responsesOf: Op<
  { readonly office: string; readonly after: string | null; readonly limit: number },
  ActionPage<ResponseShown> & {
    readonly replies: number;
    readonly speakerUndetermined: number;
    readonly waiting: number;
    readonly unanswered: number;
  },
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = responsesOfImpl;

// ---- the dates it runs under ----

/** Why a date is due. As `substrate/time` counts one: from a rule, by its key in a profile; by a body's own commitment;
 *  by what it must come before; or in a window the team set itself. Or, for an action alone, the day the other side
 *  stated, with the entry that states it, which is never shown as one the law sets. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:dxvbx2 — Basis, of a deadline
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
export type ClockBasis = DueAsk | { readonly basis: "other_side"; readonly date: When; readonly said: EntryId };
/** Whose the deadline is: the other side's, or the team's own, as what a requester or a party owes a venue; or that
 *  it is not stated, which is never filled in. */
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
export type OwedBy = "them" | "us" | "undetermined";
/** A dated entry, unchecked: what is due, in words; its basis; whose it is; the entry of the correspondence that
 *  carries it, or `null`; the law of the action it cites, which a rule's date on a records request must name; and
 *  the proposal it takes up, as `clocksProposed` names it, or `null` for one the member states by themself. The date is
 *  never given for a rule: it is worked out. One stated with an entry as it is recorded, on a day that entry itself
 *  states, leaves the entry's id empty (`said`), since it has none yet. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
export type ClockAsked = {
  readonly says: Wording;
  readonly basis: unknown;
  readonly owedBy: OwedBy;
  readonly law: string | null;
  readonly proposed: string | null;
};
/** The basis is not of a shape above. */
export type BasisMalformed = "basis_malformed";
/** The date is a records request's, rests on a rule and names no law; or the law it names is not on the action's list,
 *  where it is added first. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawMissing = "law_missing";
/** Why a dated entry is refused. */
export type ClockRefused =
  | BasisMalformed
  | LawMissing
  | RuleUnknown
  | EventUnknown
  | EntityUnknown
  | VenueUnknown
  | EntryUnknown
  | ProposalUnknown;

/** Takes an action, an entry of its correspondence or `null`, and a dated entry, and puts it on the action's clock as
 *  the member's statement. Rung: reversible. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export const stateClock: Op<
  { readonly action: string; readonly entry: string | null; readonly states: ClockAsked },
  { readonly clock: ClockShown },
  ActRefused | ClockRefused,
  "authored"
> = stateClockImpl;
/** No such dated entry is held that the call may see. */
export type ClockUnknown = "clock_unknown";
/** The entry was met or waived already, or it is to be open again and was not settled. */
export type ClockSettled = "clock_settled";
/** Takes a dated entry and how it ended: met, on a day; waived, as no longer due or stated wrongly; or open again, one
 *  settled by mistake; with why or `null`, which the last two need. A date met late is recorded as met on its day, with
 *  as much care. Rung: reversible. */
// canon:fjz8my — A date that was met is shown with the same care as one that was missed
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const settleClock: Op<
  {
    readonly clock: string;
    readonly as: { readonly met: string } | { readonly waived: true } | { readonly open: true };
    readonly why: Wording | null;
  },
  { readonly clock: ClockShown },
  ActRefused | ClockUnknown | ClockSettled | DayMalformed,
  "authored"
> = settleClockImpl;

/** How a dated entry stands, worked out at each read in the office's or the venue's own local day: it is pending;
 *  its date passed with nothing recorded, which is a question and no violation; it was met, or met late; it was
 *  waived; nothing is owed, since what it depended on was canceled; the correspondence that carries or states it was
 *  taken back; or its date can't be told, with why in `due`. Where the date is uncertain it is overdue only once the
 *  latest it may be has passed; from the earliest until then it is `possibly_overdue`, which can't be told, and `due`
 *  says why. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:7m3k4f — Dates are computed in the office's local day
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
export type ClockStands =
  | "pending"
  | "possibly_overdue"
  | "overdue"
  | "met"
  | "met_late"
  | "waived"
  | "nothing_owed"
  | "taken_back"
  | "undetermined";
/** A dated entry as it is read: what is due; its basis and the date worked out from it, with how it was counted and
 *  whether the calendar it was counted on was confirmed; whether the law sets it; whose it is; the law it cites; how
 *  it stands, and on what day it was met; the step whose day it stands for, or `null`; the occurrence of an adopted
 *  obligation that is told in its place when the date passes, or `null`; who stated it and whether the machine or a
 *  rule proposed it; and the day the caller asked to be reminded, theirs alone, or `null`. A document or an event that
 *  its basis names and the call may not see is left out of it, its id empty. */
// canon:7gta01 — Clock
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
// canon:xenz0n — One date gives one reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export type ClockShown = {
  readonly clock: ClockId;
  readonly action: ActionId;
  readonly entry: EntryId | null;
  readonly says: Written;
  readonly basis: AsJson<ClockBasis>;
  readonly due: AsJson<DueDate> | null;
  readonly lawSets: boolean;
  readonly owedBy: OwedBy;
  readonly law: LawShown | null;
  readonly stands: ClockStands;
  readonly metOn: string | null;
  readonly why: Written | null;
  readonly step: StepId | null;
  readonly toldBy: { readonly obligation: ObligationId; readonly occurrence: OccurrenceKey } | null;
  readonly proposed: "rule" | "machine" | "member" | null;
  readonly statedBy: Actor;
  readonly at: Instant;
  readonly reminder: string | null;
};
/** Takes what to list by, each `null` for any: a project, an action, whose the date is, how it stands; a position (or
 *  `null`) and a limit; and answers the dated entries the call may see, the earliest due first and those with no date
 *  last. Those of an action that has ended are listed only where the action is named. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:fjz8my — A date that was met is shown with the same care as one that was missed
export const clocks: Op<
  {
    readonly project: string | null;
    readonly action: string | null;
    readonly owedBy: OwedBy | null;
    readonly stands: ClockStands | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<ClockShown>,
  ArgumentsMalformed | ActionUnknown | PositionCode | PositionMalformed,
  "look"
> = clocksImpl;

/** A date worked out from a profile's rule for an action's kind, kept apart until a member states it: what would be
 *  stated, and the date as it is now. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
// canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
export type ClockProposed = {
  readonly proposed: string;
  readonly states: {
    readonly says: string;
    readonly basis: AsJson<ClockBasis>;
    readonly owedBy: OwedBy;
  };
  readonly due: AsJson<DueDate>;
};
/** Takes an action, and answers the dates the active profiles' rules give for its kind that nobody has stated or
 *  waived, counted from what its correspondence holds. One whose start is not recorded is undetermined, and says which
 *  start it wants. It needs no AI and writes nothing. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:8mwfn6 — State a deadline with its legal basis
export const clocksProposed: Op<
  { readonly action: string },
  { readonly dates: readonly ClockProposed[] },
  ArgumentsMalformed | ActionUnknown,
  "look"
> = clocksProposedImpl;

/** Takes a dated entry, and the day the caller asks to be reminded of it, or `null` for none, in place of any day they
 *  had. It answers a reminder that came too: with a later day, or with none. It needs no capability, and is told to
 *  nobody. On the ground of the caller's own settings. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:d8n9nr — Reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export const remindMe: Op<
  { readonly clock: string; readonly on: string | null },
  { readonly clock: ClockShown },
  ArgumentsMalformed | NotASession | ClockUnknown | ClockSettled | DayMalformed,
  "authored"
> = remindMeImpl;
/** Takes some actions, or `null` for those the caller started, answers for or set a reminder on, and answers one
 *  calendar file of their dates that are pending or possibly overdue, as text in the iCalendar form, which states the
 *  instant it was made. Each says in its own words what it is due by: the law, with its citation; the body's own
 *  commitment; what it must come before; the team's own window; or the day the other side stated, never as the law's.
 *  One counted in business days says whether a member confirmed the calendar. An uncertain one stands over every day it
 *  may fall on, and says that it is uncertain and why. It is a file the member saves: there is no address to subscribe
 *  to. */
// canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
export const deadlinesFile: Op<
  { readonly actions: readonly string[] | null },
  { readonly file: string; readonly asOf: Instant; readonly undated: number },
  ArgumentsMalformed | NotASession | ActionUnknown,
  "look"
> = deadlinesFileImpl;

// ---- what the team promised ----

/** What the team promised a person: to hold a story back, to keep a source unnamed, or something else. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export type PromiseKind = "embargo" | "anonymity" | "other";
/** A promise as everyone who sees the action sees it: its kind and words, who recorded it and when, and when it ended
 *  with why, or `null`. It is in nothing published. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export type PromiseShown = {
  readonly promise: ActionActId;
  readonly kind: PromiseKind;
  readonly says: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly ended: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
};
/** Takes an action, the kind of a promise and its words, and records it. Rung: reversible. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export const recordPromise: Op<
  { readonly action: string; readonly kind: PromiseKind; readonly says: Wording },
  { readonly promise: PromiseShown },
  ActRefused,
  "authored"
> = recordPromiseImpl;
/** No such promise stands on an action the call may see. */
export type PromiseUnknown = "promise_unknown";
/** Takes a promise and why it no longer binds, and ends it. Rung: reasoned. */
export const endPromise: Op<
  { readonly promise: string; readonly why: Wording },
  { readonly promise: PromiseShown },
  ActRefused | PromiseUnknown,
  "authored"
> = endPromiseImpl;

// ---- reading it ----

/** Whose move it is: the team's; the other side's; or nobody's, once it has ended. */
// canon:9egx2d — The Action dashboard
export type WhoseMove = "ours" | "theirs" | "nobody";
/** An action as it is listed: its id; its project, or `null`; its kind and name; whom it speaks to; how it stands
 *  and whose move it is; how it was resolved, or `null`; its risk; the dated entry that comes next or passed longest
 *  ago, or `null`; whether it is confidential; whether something it rests on, that the call may see, is undetermined,
 *  superseded or no longer finds a breach, of anything else `withheld` alone being said; whether a hold stands on it;
 *  whether any part is withheld; and who started it, and when. */
// canon:mydh7q — Action
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:9egx2d — The Action dashboard
export type ActionListed = {
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly kind: ActionKind;
  readonly name: Written;
  readonly to: Addressee;
  readonly state: ActionState;
  readonly move: WhoseMove;
  readonly resolution: Resolution | null;
  readonly tier: TierShown;
  readonly next: ClockShown | null;
  readonly confidential: boolean;
  readonly basisMoved: boolean;
  readonly held: boolean;
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** An action as its page reads it: what a list shows; what it asks; whom it copies, its partners, its contact and its
 *  press terms; its laws; what it rests on; whether it claims a breach, with the override or `null`; what everything
 *  prepared from it discloses; for a kind that thanks, whether it rests on a compliant determination, a success record
 *  or only what was promised; what a records request seeks; whether a reply is owed, `null` until a member says; its
 *  stake; the action it follows and those that follow it; the step it was started for; the plan and option it came
 *  from; its promises; what came of it, in words; and how it read. Its correspondence and dates have reads of their
 *  own. */
// canon:xh9rrm — Action
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:kcwkwe — Recognition is an action, resting on a compliant determination or a success record
export type ActionShown = ActionListed & {
  readonly asks: Written | null;
  readonly copied: readonly EntityId[];
  readonly partners: readonly { readonly role: Written; readonly of: EntityId }[];
  readonly contact: Actor | null;
  readonly press: Extract<ActionChange, { readonly set: "press" }>["terms"];
  readonly laws: readonly LawShown[];
  readonly rests: readonly BasisShown[];
  readonly claimsBreach: boolean;
  readonly override: OverrideShown | null;
  readonly discloses: readonly Disclosure[];
  readonly thanksFor: "compliant" | "success" | "promise_only" | null;
  readonly seeks: readonly Seeks[];
  readonly replyOwed: boolean | null;
  readonly stake: Written | null;
  readonly follows: { readonly action: ActionId; readonly entry: EntryId | null } | null;
  readonly followedBy: readonly ActionId[];
  readonly step: StepId | null;
  readonly from: { readonly plan: Id<string>; readonly option: string } | null;
  readonly promises: readonly PromiseShown[];
  readonly outcome: Written | null;
  readonly seen: ActionSeen;
};
/** Takes an action and answers it whole, as far as the call may see. */
// canon:xh9rrm — Action
export const readAction: Op<
  { readonly action: string },
  { readonly action: ActionShown },
  ArgumentsMalformed | ActionUnknown,
  "look"
> = readActionImpl;
/** Takes what to list by, each `null` for any: a project, a kind, a state, whose move it is, an office or
 *  organization it speaks to, something it rests on; whether only those whose basis moved; a position (or `null`)
 *  and a limit; and answers the actions the call may see, the newest first. The open ones with one office are found
 *  so. To list by something the call may not see answers none, as by an id that names nothing. */
// canon:9egx2d — The Action dashboard
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const actions: Op<
  {
    readonly project: string | null;
    readonly kind: string | null;
    readonly state: ActionState | null;
    readonly move: WhoseMove | null;
    readonly to: string | null;
    readonly restsOn: string | null;
    readonly basisMoved: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<ActionListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = actionsImpl;
/** Takes a project or `null` for all, and answers how the actions the call may see stand together: how many dated
 *  entries are pending or possibly overdue, by whose they are; how many open actions wait for each side; and how many
 *  have a reply as their last entry. */
// canon:9egx2d — The Action dashboard
// canon:m3nb22 — A count is a disclosure
export const actionsAtAGlance: Op<
  { readonly project: string | null },
  {
    readonly pending: { readonly them: number; readonly us: number; readonly undetermined: number };
    readonly ours: number;
    readonly theirs: number;
    readonly replied: number;
  },
  ArgumentsMalformed | PositionCode,
  "look"
> = actionsAtAGlanceImpl;
/** An action as a member who is invited to its project, and has not joined, sees it: its kind; the office, outlet or
 *  organization it speaks to, with no word a member wrote; and how it stands. */
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export type ActionOutline = {
  readonly action: ActionId;
  readonly kind: ActionKind;
  readonly to:
    | Extract<Addressee, { readonly is: "office" }>
    | { readonly is: "press" | "organization" | "civic_team"; readonly of: EntityId }
    | { readonly is: "audience" | "undetermined" };
  readonly state: Exclude<ActionState, "planned">;
};
/** Takes a project the caller is invited to or may read, a position (or `null`) and a limit, and answers the actions it
 *  initiated in that short form, each from the first thing sent under it: none that is confidential or a counsel
 *  matter's, and nothing prepared, weighed or planned. */
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const projectActions: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ActionPage<ActionOutline>,
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = projectActionsImpl;
/** One act in an action's history: its id, what was done, by whom, `null` for the system, when, and the member's
 *  words or `null`; with the entry, date or hold it concerns, or `null`. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ActionAct = {
  readonly act: ActionActId;
  readonly did:
    | "started"
    | "changed"
    | "moved"
    | "recorded"
    | "receipt_recorded"
    | "taken_back"
    | "reply_laid_out"
    | "linked"
    | "date_stated"
    | "date_settled"
    | "date_passed"
    | "promised"
    | "promise_ended"
    | "pressure_marked"
    | "held"
    | "hold_released"
    | "expunged";
  readonly what: ActionChange["set"] | ReasonedChange["set"] | ActionState | null;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly wrote: Written | null;
  readonly on: EntryId | ClockId | LitigationHoldId | null;
};
/** Takes an action, a position (or `null`) and a limit, and answers what was done to it, the newest first. A
 *  reminder is no act on it. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export const actionHistory: Op<
  { readonly action: string; readonly after: string | null; readonly limit: number },
  ActionPage<ActionAct>,
  ArgumentsMalformed | ActionUnknown | PositionMalformed,
  "look"
> = actionHistoryImpl;

// ---- what is proposed ----

/** What the machine proposes for an action, or a member who does the work asked for: the laws that govern it; its risk,
 *  with why; what a records request seeks; a dated entry; or how a reply bears on each claim. */
// canon:y3c7fr — The assistant, where the account's owner has enabled it, adds labeled proposals
// canon:edrpre — Who does what in Action: the member, the assistant and the system
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type ActionProposal = { readonly action: string } & (
  | {
      readonly propose: "laws";
      readonly laws: readonly (Omit<LawAsked, "citation"> & { readonly citation: string })[];
      readonly why: string;
    }
  | { readonly propose: "tier"; readonly tier: Exclude<RiskTier, "undetermined">; readonly why: string }
  | { readonly propose: "seeks"; readonly seeks: readonly SeeksAsked[]; readonly why: string }
  | {
      readonly propose: "clock";
      readonly entry: string | null;
      readonly says: string;
      readonly basis: AsJson<ClockBasis>;
      readonly owedBy: OwedBy;
      readonly law: string | null;
    }
  | {
      readonly propose: "layout";
      readonly entry: string;
      readonly claims: readonly { readonly claim: string; readonly bearing: Bearing; readonly note: string | null }[];
    }
);
/** The kind of work by which a member has an action looked at. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const ACTION_WORK: WorkKind<
  { readonly action: string; readonly about: ActionProposal["propose"] },
  ActionProposal
> = ACTION_WORKImpl;
/** Takes an action and what to look at, and asks for it: the request goes to the member, who may do it or hand it to
 *  the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askAboutAction: Op<
  { readonly action: string; readonly about: ActionProposal["propose"] },
  { readonly request: string },
  ActRefused | ForeignCode,
  "authored"
> = askAboutActionImpl;
/** Takes a proposal and holds it apart, labeled the machine's where the assistant sent it. Nothing about the action
 *  changes by it. Admitted to a member's session and to the assistant. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
export const proposeForAction: Op<
  Proposed<ActionProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | ActionUnknown
  | LevelUnknown
  | NormUnknown
  | ProgressionUnknown
  | StageUnknown
  | NotForThisKind
  | NotAReplyToComment
  | ClaimUnknown
  | ClockRefused
  | TextMalformed
  | TooMany,
  "propose"
> = proposeForActionImpl;
/** Answers the proposals no member has decided on that name nothing the call may not see. */
// canon:3c03sk — Proposal
export const openActionProposals: Op<
  OpenProposalsAsked,
  readonly OpenProposal<ActionProposal>[],
  ArgumentsMalformed,
  "look"
> = openActionProposalsImpl;
/** The proposal is not held, was decided on already, or names something the call may not see; all alike. */
export type ProposalUnknown = "proposal_unknown";
/** Takes a proposal, how it is taken up, how its action read, and the member's own reason, which the laws and the risk
 *  need, else `null`, and does what the act for that thing does, as the member's, keeping that it was proposed and how
 *  it was taken up. A dated entry only adds, and is taken up though the action moved. Rung: reasoned. */
// canon:343836 — A write over a stale base is never silently applied
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export const acceptForAction: Op<
  Acceptance<ActionProposal> & { readonly seen: string; readonly reason: Wording | null },
  { readonly action: ActionShown },
  | ActRefused
  | ActionMoved
  | NothingChanged
  | LevelUnknown
  | NormUnknown
  | LawCited
  | ProgressionUnknown
  | StageUnknown
  | NotForThisKind
  | NotAReplyToComment
  | ClaimUnknown
  | ClockRefused
  | TooMany,
  "authored"
> = acceptForActionImpl;
/** Takes a proposal and why, or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setActionProposalAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown,
  "authored"
> = setActionProposalAsideImpl;

// ---- pressure ----

/** What a member says of something as pressure, unchecked: its kind and a note. */
// canon:nvz8ed — Pressure
export type PressureAsked = { readonly kind: PressureKind; readonly note: Wording };
/** That something was marked or recorded as pressure: of what kind, with what note, who and when. */
// canon:nvz8ed — Pressure
export type PressureShown = {
  readonly kind: PressureKind;
  readonly note: Written;
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes a reply, or pressure recorded outside any action, and the kind of pressure it is with a note, or `null` that
 *  it is none after all, and marks it, in place of any mark before, which stays in the history. What came stays
 *  evidence as it was; one recorded outside any action is listed as pressure no more while it is said to be none, and
 *  may be marked again. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:2ch1t7 — Pressure is evidence
export const markActionPressure: Op<
  {
    readonly on: { readonly entry: string } | { readonly pressure: string };
    readonly pressure: PressureAsked | null;
  },
  { readonly marked: PressureShown | null },
  ActRefused | EntryUnknown | PressureUnknown,
  "authored"
> = markActionPressureImpl;
/** Takes a project the member has joined, or `null` for the whole team, the day, the kind, a note and how it is held,
 *  and records pressure that came outside any action, starting none to whoever put it. One recorded for a project is
 *  seen as its thinking is. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:z6r80t — Document pressure against supporters as evidence
export const recordPressure: Op<
  {
    readonly project: string | null;
    readonly on: string;
    readonly pressure: PressureAsked;
    readonly held: HeldAsAsked;
  },
  { readonly pressure: PressureId },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | DocumentUnknown | DayMalformed,
  "authored"
> = recordPressureImpl;

/** Where pressure came: a reply to an action; something filed for a case's docket; or outside any action. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export type PressureAt =
  | { readonly entry: EntryId; readonly action: ActionId }
  | { readonly filing: FilingId; readonly case: Id<"CASE"> }
  | { readonly pressure: PressureId; readonly held: HeldAs };
/** Pressure as it is listed: where it came; its kind, note, who said so and when; the marks it had before, newest
 *  first, `null` in the place of one that said it was none; the questions opened from it; its project, or `null`; and,
 *  for a legal threat, what a member did about a litigation hold: one stands, it was released, a member said that none
 *  is needed, or nobody has said. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:7vkb7r — Litigation hold
export type PressureListed = PressureShown & {
  readonly came: PressureAt;
  readonly before: readonly (PressureShown | null)[];
  readonly opened: readonly QuestionId[];
  readonly project: Id<string> | null;
  readonly hold: "stands" | "released" | "not_needed" | "nobody_said" | null;
};
/** Takes a project or an action or neither, whether only legal threats on which nobody has said anything of a hold, a
 *  position (or `null`) and a limit, and answers the pressure recorded wherever it came, newest first. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const pressures: Op<
  {
    readonly project: string | null;
    readonly action: string | null;
    readonly holdUnsaid: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<PressureListed>,
  ArgumentsMalformed | ActionUnknown | PositionCode | PositionMalformed,
  "look"
> = pressuresImpl;

// ---- litigation holds ----

/** What a member places a litigation hold on, unchecked: an action; one entry of it; a case published or prepared for
 *  publication, with its project; or a project. A case still being drafted has no id of its own: its project is held,
 *  which covers as much. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type HoldOnAsked =
  | { readonly action: string }
  | { readonly entry: string }
  | { readonly case: string; readonly project: string }
  | { readonly project: string };
/** The same as it is read. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type HoldOn =
  | { readonly action: ActionId }
  | { readonly entry: EntryId; readonly action: ActionId }
  | { readonly case: Id<"CASE">; readonly project: Id<string> }
  | { readonly project: Id<string> };
/** What prompted a hold, unchecked: pressure that a member marked or recorded, wherever it came. */
// canon:7vkb7r — Litigation hold
export type HoldFromAsked = { readonly entry: string } | { readonly filing: string } | { readonly pressure: string };
/** No such pressure is recorded that the call may see. */
export type PressureUnknown = "pressure_unknown";

/** A litigation hold as it is read: what it is on; why, by whom and since when; what prompted it, or `null`; each
 *  time a member said they sent the notice of what to keep outside Civicsmith; and, once released, by whom, when and
 *  why. Nothing says whether anybody received, read or followed a notice. */
// canon:pjm20w — Hold, in Action
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export type LitigationHold = {
  readonly hold: LitigationHoldId;
  readonly on: HoldOn;
  readonly why: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly from: PressureAt | null;
  readonly noticesSent: readonly { readonly by: Actor; readonly on: string; readonly held: HeldAs }[];
  readonly released: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
};

/** What a hold covers. On an action or an entry: the action whole, with every document its correspondence names. On a
 *  project: every record that names it as its focus, each of its actions as if it were held itself, all that is limited
 *  to it, and a policy captured from its confidential material. On a case: what a hold on its project covers, since
 *  nothing can tell apart what the case may come to rest on. Something of a counsel matter's is covered like any other.
 *  While it stands, nothing it covers is purged, no discarded item in the inbox is cleared, and nothing it covers is
 *  expunged as confidential; the other grounds go on, and the hold is written on the act. A hold on a project stops
 *  every edition of its cases set to publish at a time; a hold on a case stops that case's alone, since no other is
 *  named in it. While one stands on a case or its project, `slice/case-drafts` keeps each version of its draft that is
 *  written over.
 *
 *  Takes what to hold, why, and what prompted it or `null`, and places the hold, at once and alone. Any member who may
 *  see it may, in a project they have not joined too. Several may stand on one thing, each released by itself. Rung:
 *  reasoned. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const placeHold: Op<
  { readonly on: HoldOnAsked; readonly why: Wording; readonly from: HoldFromAsked | null },
  { readonly hold: LitigationHold },
  | ArgumentsMalformed
  | NotASession
  | ActionUnknown
  | EntryUnknown
  | CaseUnknown
  | ProjectAbsent
  | PressureUnknown
  | TextMalformed,
  "authored"
> = placeHoldImpl;
/** No such hold is held on anything the call may see. */
export type LitigationHoldUnknown = "hold_not_found";
/** The hold was released already. */
export type HoldReleased = "hold_released";
/** A kind of thing a hold keeps: actions with their correspondence; documents; determinations with what follows from
 *  them; what the project's own scope holds, its cases among it; policies; or anything else limited to the project. */
export type KeptByHold = "actions" | "documents" | "determinations" | "project_work" | "policies" | "other";
/** Takes a hold, and answers what releasing it would leave open to removal again, as far as the call may see: the kinds
 *  of thing it keeps that no other hold the call may see keeps; and whether discarded items in the inbox could be
 *  cleared, no other hold the call may see standing. That a hold the caller can't see may still keep some of it is said
 *  with every answer alike, and never whether one does. Any hold that stands is read so, to be released with open
 *  eyes. */
// canon:7vkb7r — Litigation hold
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const beforeReleasing: Op<
  { readonly hold: string },
  {
    readonly hold: LitigationHold;
    readonly frees: readonly KeptByHold[];
    readonly freesInbox: boolean;
  },
  ArgumentsMalformed | LitigationHoldUnknown | HoldReleased,
  "look"
> = beforeReleasingImpl;
/** Takes a hold and why, and releases it. Any member who may see what it is on may. Whoever placed it and the
 *  administrators are told once. Where it was on a project or a case, the versions of drafts kept for it alone go for
 *  good, at once (`slice/case-drafts`' `draftHoldReleased`), so it asks for the member's password again. Rung: terminal,
 *  since what it kept may then be removed for good. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const releaseLitigationHold: Op<
  { readonly hold: string; readonly why: Wording },
  { readonly hold: LitigationHold },
  ArgumentsMalformed | NotASession | LitigationHoldUnknown | HoldReleased | TextMalformed,
  "authored"
> = releaseLitigationHoldImpl;
/** The pressure is no legal threat, or a hold prompted by it stands. */
export type NoHoldToDecline = "no_hold_to_decline";
/** Takes a legal threat and why, and records that no hold is needed for it, so that nobody is asked again. A hold may
 *  still be placed later. Rung: reasoned. */
// canon:7vkb7r — Litigation hold
export const sayNoHoldNeeded: Op<
  { readonly from: HoldFromAsked; readonly why: Wording },
  { readonly said: true },
  ArgumentsMalformed | NotASession | PressureUnknown | NoHoldToDecline | TextMalformed,
  "authored"
> = sayNoHoldNeededImpl;
/** Takes something a hold may be on or `null` for everything, whether released ones are listed too, a position (or
 *  `null`) and a limit, and answers the holds on what the call may see, newest first. To an administrator `unseen` says
 *  who placed a hold that stands on something they may not see, so that they know whom to ask when a purge is refused,
 *  and nothing of what or why; to anyone else it is empty. */
// canon:7vkb7r — Litigation hold
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const litigationHolds: Op<
  {
    readonly on: HoldOnAsked | null;
    readonly released: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<LitigationHold> & { readonly unseen: readonly Actor[] },
  ArgumentsMalformed | ActionUnknown | EntryUnknown | CaseUnknown | ProjectAbsent | PositionMalformed,
  "look"
> = litigationHoldsImpl;
/** Takes a hold that stands, the day, and how what was sent is held, and records that the member sent the team's
 *  members the notice of what to keep outside Civicsmith. The member sends it, and nothing asks or records who read
 *  it. Rung: reversible. */
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
// canon:c0p1qh — Hold notice
export const recordHoldNotice: Op<
  { readonly hold: string; readonly on: string; readonly held: HeldAsAsked },
  { readonly hold: LitigationHold },
  | ArgumentsMalformed
  | NotASession
  | LitigationHoldUnknown
  | HoldReleased
  | DocumentUnknown
  | DayMalformed
  | TextMalformed,
  "authored"
> = recordHoldNoticeImpl;

/** Takes the handle, and returns the check the composition root registers with `kernel/store` (`registerHoldCheck`).
 *  Of the whole store: whether any hold stands. Of one bundle: whether a hold covers it, or the action it is for where
 *  it is another package's (`registerBundleAction`), or, while any stands, the projects it belongs to can't be told;
 *  `false` while none stands anywhere. It answers `null` where the holds can't
 *  be read, and every purge and every expunging of confidential material then waits. It asks no caller. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const holdCheck: (actions: Actions) => HoldCheck = holdCheckImpl;
/** Answers the action a bundle of another package is for, or `null` where it is for none or isn't that package's. It
 *  applies no sight. */
export type BundleActionSource = (bundle: Id<string>) => ActionId | null;
/** Takes the handle, a name and a source, and registers it: `slice/filings`' (`actionOfFiling`), so that a hold on an
 *  action keeps the drafts, approved texts and counsel packets made for it from a purge by themselves. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const registerBundleAction: (
  actions: Actions,
  name: string,
  source: BundleActionSource,
) => Outcome<true, SourceTaken> = registerBundleActionImpl;
/** Takes the handle, a project and a case of it, `null` for a draft whose case has no id yet, and returns whether a hold
 *  on either stands, or `null` where that can't be read, which the package that publishes at a set time, and the one that
 *  keeps the versions of a draft, take as standing. A hold on another case of the project is not one. Internal: it
 *  applies no sight. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const publicationHeld: (actions: Actions, project: Id<string>, of: Id<"CASE"> | null) => boolean | null =
  publicationHeldImpl;

/** One expunging that went on while a hold covered what it removed, or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type RemovedUnderHold = {
  readonly project: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};
/** Answers the expungings of one package that went on under a hold, after an opaque position (`null` for the start), in
 *  order. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type RemovedUnderHoldSource = (
  after: string | null,
  limit: number,
) => { readonly removed: readonly RemovedUnderHold[]; readonly next: string | null };
/** A source of that name is registered already, or the call came after startup. */
export type SourceTaken = "source_taken";
/** Takes the handle, a package's name and its source, and registers it. The composition root makes one from each
 *  package that tells of such expungings, going through every project for one that keeps them by project. A package
 *  with none registered is one whose removals nobody is told of. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerRemovedUnderHold: (
  actions: Actions,
  name: string,
  source: RemovedUnderHoldSource,
) => Outcome<true, SourceTaken> = registerRemovedUnderHoldImpl;

// ---- removing what may not be held ----

/** Something named holds no words any more, or never did, or the caller may not see it; the items name each. */
export type NothingThere = "nothing_there";
/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes the acts that wrote what is to go, a proposal held apart, an entry, whose quoted words and names go with
 *  it, or pressure recorded, the ground and why, and removes those words for good wherever they show, leaving a
 *  tombstone. That something was sent or came, and when, stays. A document goes by its own package's act. While a
 *  litigation hold covers the action, by itself, an entry or its project, or covers the pressure's project, the
 *  confidential ground waits, and the other three go on; for pressure recorded for the whole team it waits while any
 *  hold stands in the team. The words of a hold are never removed as confidential while it stands. Rung: terminal; it
 *  can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFromAction: Op<
  {
    readonly what: readonly (
      | { readonly act: string }
      | { readonly proposal: string }
      | { readonly entry: string }
      | { readonly pressure: string }
    )[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeFromActionImpl;

// ---- what members are told ----

/** What an item about a date that passed says: that no reply is recorded by it; that something the team owed is not
 *  recorded as done; or that it passed, its owner not being stated. */
export type DatePassedCode = "no_reply_by" | "ours_not_done" | "date_passed";
/** What an item about a reminder says: that it is the one the member asked for. */
export type ActionReminderCode = "reminder";
/** What an item about an action's basis says: that a determination it rests on reads undetermined, was superseded,
 *  or no longer finds a breach the action claims. */
export type BasisMovedCode = "basis_undetermined" | "basis_superseded" | "breach_not_found";
/** What an item about a legal threat says: that nobody has said whether a hold is needed. */
export type HoldUnsaidCode = "hold_unsaid";
/** What an item about a hold says: that it was released; or that something was removed while one stood, as unlawful to
 *  hold, by a member's own judgment. */
export type HoldToldCode = "hold_released" | "removed_under_hold";
/** What an item about a member who left says: that dated entries were theirs to be told of. */
export type MemberLeftCode = "dates_of_one_who_left";

/** The kinds of item action puts before members, for the composition root to bind to the catalog. Each is seen only by
 *  who may see what it is about, and nothing is sent outside the queue.
 *
 *  A Noticed item for each dated entry whose date passed, once, as a question with how the date was worked out: to the
 *  action's contact, else to whoever started it, else, where they have left, to the project's owners, or to all who see
 *  an action of no project. None is raised where an adopted obligation's own item tells it (`toldBy`), for an entry of
 *  an action that has ended, or where the date can't be told. It offers `recordReceived`, `recordNoResponse`,
 *  `settleClock` and `askFromAction`. It stands for a step's own day too, which is then told once.
 *
 *  A To-do for each reminder whose day has come, to the member who asked for it alone, though its action has ended. It
 *  leaves by `remindMe`.
 *
 *  A Status for an open action whose basis moved, to the same members as a date that passed, of those who may see what
 *  moved. It leaves by `changeAction`, `changeWithReason` or `moveAction`, or by itself once the determination reads as
 *  it did.
 *
 *  A To-do for each legal threat on which nobody has said anything of a hold, wherever it came, to whoever marked it
 *  and the project's owners. It leaves by `placeHold` or `sayNoHoldNeeded`.
 *
 *  A Status, once, for each hold released, and for each removal under a hold on the ground that the material is
 *  unlawful to hold: to whoever placed the hold and the administrators. One who may not see what was held is told only
 *  that it happened, by whom and when.
 *
 *  A Status, once, to a project's owners when a member has left it, or the team, who was the contact or the starter of
 *  open actions with pending dates; for actions of no project, to the administrators, when the member has left the
 *  team: it names those dates. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:xenz0n — One date gives one reminder
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:7vkb7r — Litigation hold
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const ACTION_ITEMS: readonly [
  ItemKind<DatePassedCode>,
  ItemKind<ActionReminderCode>,
  ItemKind<BasisMovedCode>,
  ItemKind<HoldUnsaidCode>,
  ItemKind<HoldToldCode>,
  ItemKind<MemberLeftCode>,
] = ACTION_ITEMSImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the action, or refuses. It answers at once,
 *  so that it may be asked within a transaction, and so leaves out the duty told in the place of its next date
 *  (`toldBy` is `null`), which `readAction` answers. */
export const actionOf: (actions: Actions, ctx: CallContext, id: unknown) => Outcome<ActionShown, ActionUnknown> =
  actionOfImpl;

/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of a member's
 *  own act, what an action states, and the plan and option it is started from, and starts it as `createAction` does, so
 *  that the option and its action land together. It is for `slice/plans`. */
// canon:99rc80 — How the parts of Action connect
export const createFor: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: ActionAsked,
  from: { readonly plan: Id<string>; readonly option: string },
) => Outcome<ActionId, ActRefused | StatedRefused> = createForImpl;
/** Takes the handle, an open transaction, the context of a member's own act and what a sending states, and records
 *  it as `recordSent` does, so that a filing is marked sent in the commit that records it. It is for
 *  `slice/filings`. */
// canon:edrpre — Who does what in Action: the member, the assistant and the system
export const recordSentFor: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: SentAsked,
) => Outcome<EntryId, ActRefused | SentRefused> = recordSentForImpl;
/** Takes the handle, an open transaction, the context of a member's own act, a reply and a matter of a plan, and links
 *  the matter as having arisen from the reply. It is for `slice/plans`. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const linkMatter: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  entry: Id<string>,
  matter: Id<string>,
) => Outcome<true, ActRefused | EntryUnknown> = linkMatterImpl;

/** Takes the handle, an open transaction, the context of the act it is part of, whose sight the dates are counted
 *  under, an action, a day, a member and the day they asked to be reminded of what falls due then, and keeps that reminder on the action's entry due that day, not yet settled, the first stated where several
 *  are, as `remindMe` would; and returns the entry. A reminder they have there, or answered there with none, stands
 *  instead, and the entry is returned all the same. It returns `null`, and keeps nothing, where no such entry stands or
 *  that member may not see the action. It is for `slice/plans`, which then drops its own. */
// canon:xenz0n — One date gives one reminder
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
export const takeReminder: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  asked: { readonly action: ActionId; readonly due: string; readonly member: Actor; readonly on: string },
) => ClockId | null = takeReminderImpl;

/** A position in the feed of what happened to actions. Positions only increase. */
export type ActionPosition = Branded<number, "ActionPosition">;
/** Something that happened to an action: what, which, its project or `null`, the entry it concerns or `null`, and
 *  when. */
export type ActionChanged = {
  readonly position: ActionPosition;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly did: Exclude<ActionAct["did"], "promised" | "promise_ended">;
  readonly entry: EntryId | null;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order, for `slice/filings`, `slice/escalation` and `slice/plans`. Internal: it applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const actionsChangedAfter: (
  actions: Actions,
  after: ActionPosition | null,
  limit: number,
) => { readonly changes: readonly ActionChanged[]; readonly next: ActionPosition | null } = actionsChangedAfterImpl;
/** A reply recorded, for whoever re-examines what was planned: the entry; its action; its project, or `null`; the
 *  projects linked to it by a reply either arose from; the member whose act recorded it, by whose account the assistant
 *  is paid where the project has none; and when. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export type ResponseRecorded = {
  readonly position: ActionPosition;
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly linked: readonly Id<string>[];
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the replies recorded
 *  since, in order, one taken back since left out, for `slice/plans`. Internal: it applies no sight, and names
 *  hidden projects. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const responsesAfter: (
  actions: Actions,
  after: ActionPosition | null,
  limit: number,
) => { readonly responses: readonly ResponseRecorded[]; readonly next: ActionPosition | null } = responsesAfterImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, as `RemovedUnderHoldSource` gives another's. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const actionsExpungedUnderHold: (
  actions: Actions,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = actionsExpungedUnderHoldImpl;

// ---- slots a higher package fills ----

/** What is done within a member's act of recording a reply, once the reply stands: it is given that act's own context
 *  and the reply. The reply is recorded whatever comes of it: a follower that fails or throws undoes and refuses
 *  nothing, and is not called again for that reply. What it came to is told the member by its own package, by the
 *  entry (`slice/plans`' `startedByReply`). */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type ReplyFollower = (ctx: CallContext, reply: ResponseRecorded) => Promise<void>;
/** Takes the handle and the follower, which is `slice/plans`', and registers it; there is one. Until it is, recording a
 *  reply starts nothing. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export const registerReplyFollower: (actions: Actions, follower: ReplyFollower) => Outcome<true, SlotFilled> =
  registerReplyFollowerImpl;

/** Answers a team's outward acts of another package for the record of actions of a project's case, as `outwardActs`
 *  gives this one's, or `null` where they can't be read. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export type OutwardActSource = (ctx: CallContext, project: Id<string>) => readonly OutwardAct[] | null;
/** Takes the handle, a name and a source, and registers it: `slice/escalation`'s, whose openings, moves, attachments,
 *  ends, stops and reopenings are public and whose evaluations, declines and suspensions are not. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
export const registerOutwardActSource: (
  actions: Actions,
  name: string,
  source: OutwardActSource,
) => Outcome<true, SourceTaken> = registerOutwardActSourceImpl;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, a
 *  project's actions are read by those who may see its thinking alone. Once it answers `team` or `public` of a
 *  project, every op here that looks admits any member's session to its actions, but for a counsel matter's and a
 *  member's own reminders; what would tell of a source the case withholds is then withheld, and said to be. No act
 *  is opened by it. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const registerOpened: (actions: Actions, reader: OpenedReader) => Outcome<true, SlotFilled> = registerOpenedImpl;

// ---- readers the root hands on ----

/** Takes the handle, and returns what `slice/case-preparation` asks for a case (`registerOutwardActs`): the
 *  project's outward acts, each sending and each action's end, with evidence-seeking ones that claim no breach as
 *  context, those of every source registered, and the risk of its actions that claim a breach. That is
 *  `not_without_counsel` where it governs (`TierShown`) one whose risk a member stated; else `undetermined` where there
 *  is none, or nobody stated the risk of one; else the strictest that governs any. No act is confidential, a counsel
 *  matter's, never sent, or taken back, and no reporter's name, promise or pressure is in it. It is `null` where any
 *  part can't be read, and for a counsel matter. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export const outwardActs: (
  actions: Actions,
) => (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
) => { readonly acts: readonly OutwardAct[]; readonly risk: RiskTier } | null = outwardActsImpl;

/** A request for comment still open, as the signer of a case is shown it, once: whom the team asked and when; when
 *  the time to answer ends, or `null` where none is stated; and each reply of whoever was asked, the oldest first, with
 *  when it came, which claims it answers and how, `null` where nobody has laid it out, and whether it may be quoted. It
 *  is no count and no score. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type OpenRequest = {
  readonly action: ActionId;
  readonly to: Addressee;
  readonly asked: AsJson<When>;
  readonly closes: AsJson<DueDate> | null;
  readonly replies: readonly {
    readonly entry: EntryId;
    readonly came: AsJson<When>;
    readonly answers: readonly { readonly claim: QuestionId; readonly bearing: Bearing }[] | null;
    readonly quotable: boolean;
  }[];
};
/** Takes the handle, the call's context and the questions a case states as findings, and returns the requests for
 *  comment sent on any of them that have not ended and that the call may see; or `null` where they can't be read. It
 *  is a line of fact for whoever signs, asks no reason and stops nothing. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export const openRequestsFor: (
  actions: Actions,
  ctx: CallContext,
  findings: readonly Id<string>[],
) => readonly OpenRequest[] | null = openRequestsForImpl;

/** Takes the handle, and returns the reader `slice/steps` asks (`registerActionReader`): whether the call may see an
 *  action, whether what it asked for came, and whether it holds a step's day in its own clock. */
// canon:xenz0n — One date gives one reminder
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const actionReader: (actions: Actions) => ActionReader = actionReaderImpl;
/** Takes the handle, and returns the reader `slice/projects` asks (`registerNoneExists`): the records requests that
 *  sought a stage of an entity's flow and were answered that no such record exists. */
export const noneExistsReader: (actions: Actions) => NoneExistsReader = noneExistsReaderImpl;
/** Takes the handle, and returns the source `slice/understanding` asks (`registerPursuitSource`, under `action`): the
 *  requests made by projects that pursue an aspiration. */
// canon:z0917b — Pursuit record
export const requestsPursued: (actions: Actions) => PursuitSource = requestsPursuedImpl;
/** Takes the handle, and returns the reader `slice/determinations` asks (`registerOwnActs`): which things of the record
 *  are the team's own act, an action, an entry of what it sent, or the document of one. A reply never is. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:zs5006 — The body's response is evidence, and the team's own act never is
export const ownActsReader: (actions: Actions) => OwnActsReader = ownActsReaderImpl;
/** Takes the handle, and returns the reader `slice/guides` is started with: the kinds of action a member can start. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export const actionKindReader: (actions: Actions) => ActionKindReader = actionKindReaderImpl;
/** Takes the handle, and returns the lane of the timeline (`registerTimelineSource`, under `team_acts`): each
 *  sending, reply and recorded silence of an action that concerns something asked for, by its addressee, what it
 *  rests on or what it seeks, among what the team did, on its own day and under the call's sight; none of an action
 *  never sent, a confidential one or a counsel matter's. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const actionTimeline: (actions: Actions) => TimelineSource = actionTimelineImpl;
/** Takes the handle, and returns the source of deadlines time asks (`registerLiveDeadlines`, under `action_clocks`):
 *  the pending dated entries of open actions with their bases. One the other side stated rests on no rule and no
 *  calendar, and is left out. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const actionDeadlines: (actions: Actions) => LiveDeadlineSource = actionDeadlinesImpl;
/** Takes the handle, and returns the source obligations asks (`registerTriggerSource`, under `requests_sent`): what
 *  the team sent to an obligation's obligor by an action of a kind its rule applies to, a records request where none
 *  is stated, on the day it was received or served as recorded, and with no day while no receipt is recorded, never
 *  the day it was sent in its place. Asked for one item it answers that one, whatever its day. */
// canon:yref5t — A body's duty to respond is triggered by the team's own request
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const requestsSent: (actions: Actions) => TriggerSource = requestsSentImpl;
/** Takes the handle, and returns the check policies asks (`registerTextOriginCheck`, as `team_sending`): `team_sending`
 *  for the document of something the team sent, else `null`. It answers whatever the call may see, since a narrower
 *  answer would let the team's own letter pass as the body's word; it names no action. */
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export const ownSendingCheck: (actions: Actions) => TextOriginCheck = ownSendingCheckImpl;
/** Takes the handle, and returns the reader the composition root gives capture (`registerRestingReader`) of what rests
 *  here on documents about to be limited to some projects: each action whose correspondence names one, each litigation
 *  hold whose notice is one, and pressure held as one, that somebody outside those projects sees. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (actions: Actions) => RestingReader = restingReaderImpl;
