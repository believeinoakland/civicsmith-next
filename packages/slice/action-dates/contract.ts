// The contract of `slice/action-dates`: the dates an action runs under, and the page on which all of it is read. Each
// date is kept with the reason it is due, whoever's it is; the reminders members ask for; what is proposed for an
// action; and here the action, its correspondence, its dates and its litigation holds are shown together, listed, and
// given to a case's record of actions.
//
// A date is its basis: the day is worked out at each read by `substrate/calendar`, and is stored nowhere. Every date is
// a member's statement; one from a profile's rule, or from the assistant, is only proposed. That a date passed is a
// question and no finding. Nothing here sends anything, and no machine states, settles or takes up a date.
//
// What an action says, and every letter, is `slice/action`'s, which writes it, here within one commit where an act does
// both (`entryIn`, `receivedIn`, `changeIn`); this package writes neither. Whether a hold stands is
// `slice/litigation-holds`'. It lives in the meaning scope.
//
// A date is seen as its action is, and answers any other call exactly as one that does not exist; it is left out of
// every list, count and refusal. A reminder, and that one is set, is seen by the member who asked for it alone. Whoever
// sees a date and may not see something it names, a passage, an event or a step among it, is told that something is
// withheld (`withheld`), and not what or how many. What can't be told, a hold among it, is said to be so, and never
// read as "none".
//
// Rule: how a date stands. It is kept as open, met on a day, or waived. It reads as the first of these that fits, in
// the office's or the venue's own local day:
//
// | It reads | When |
// |---|---|
// | `taken_back` | the entry that carries it, or that states it for the other side, was taken back |
// | `waived` | a member waived it |
// | `met`, `met_late` | a member recorded the day; late only if that is after the latest day it may fall on, and never where its day is unfound |
// | `nothing_owed` | what it depended on was canceled |
// | `source_ended` | the law it rests on, or the portion of it, ended before it fell due (rule: a date whose law ended), and its day is not unfound |
// | `undetermined` | it can't be told, with why in `due`: its rule, its event or its calendar can't be read, or doesn't settle a day; an event that the call may not see can't be read; or its day wasn't found in the words cited for it, or these are gone (`isDueUnfound`), and its first day has passed, or its law ended before that |
// | `overdue` | the latest day it may fall on has passed |
// | `possibly_overdue` | the earliest has passed, and the latest hasn't |
// | `pending` | otherwise |
//
// `settleClock` takes an open one to met or waived, and either back to open. It is told as passed once, when it first
// reads `overdue`; again only where what it is counted from moved it later and that day passed too. While its action
// has ended none is told; reopened, one that passed meanwhile is told, once. Each call is told by the day it reads itself.
//
// Rule: a day that isn't in the words cited for it. Whether the passage that a date cites gives its day, or any paper the
// day of the event it goes by, is asked at each read; and that a cited passage didn't give it, as the date was stated or at
// a later look of the consumer's, whatever became of the date or of its action, is kept with the date, until a look finds
// that the passage gives it. The first date on an action of a passage and a day, whose text can't be read as it is stated,
// takes over what `registerDaysMissing` tells was found of them before. Where it is found that none does, or the
// record holds the paper that the date cites no more, so that nobody can look, the day stays, as a member entered it, and
// is marked; and nobody is told that it passed. That holds too of a day that the paper gave while it was held. Where that
// can't be told now of a paper still held, as while a scan holds the file, a date goes by what was kept; where nothing was,
// nothing changes.
//
// Rule: a date whose law ended. It is owed no more once that law's last day in force has passed, where the first day it may
// fall on comes after that; `ended` says which norm, which portion where that alone ended, and what day. What fell due by
// that day stays, as do a date that was met, though it is never called late, and whatever was sent. A date rests on the law it names, by the norm that the
// action's list holds for it; one that a law sets and that names none, on all the laws of the list, and goes once every
// one has ended; and where the list holds no norm for it, on what the adopted duties that are the same date rest on
// (`startedBy`), and goes once each has ended. A promise, a window, the other side's own day or a day before an event
// goes only where it names a law. Whether a norm has ended is told by `normEnded` of `substrate/obligations` alone, as
// the call sees the norm: a doubt, an amendment, a renewal or a supersession takes nothing away; and whoever may not see
// the end reads the date as without it, and is told when it passes.
//
// Rule: what is told of a law that ended. One item for each action that goes on and each norm that a law of its list
// names, or that a date of it went by; and one for each portion that a date went by, where the law itself goes
// on. It is worked out at each read, and nothing here keeps that it was told: what a member did with it is kept under its key, which is the action, the norm, the last day and the portion:
//
// | What happens | The item |
// |---|---|
// | the law's last day passes, or a member records an end that is past, one before the action was started too | comes, once, saying which dates it takes away, or that it takes none |
// | an action is started under a law that has ended, or one is put on its list | the same |
// | a member acknowledges it | is gone for them for good |
// | the action ends, or the law leaves its list | goes; the same one comes back with either, still acknowledged |
// | the end is corrected to another day | goes, and another comes, for what was told wasn't so |
// | the end turns out to be none | goes; its dates read as before it, and one that has passed is told as any is |
// | the law ends again on the same day | is the same one |
// | a date is stated later that goes by the same end | is the same one, and that date's own reading tells it |
//
// Rule: who tells of a date. One day gives a member one item. An adopted duty of which the date is an occurrence
// (`startedBy` of `substrate/obligations`) tells it to whoever may see that duty, unless the duty's own source ended
// before the day; else this package does, for a step's
// own day too where the action was started for the step. Whoever can't see the duty is told here, since they would be
// told by nobody. Who is told of an action's passed date is `toldOfAction` of `slice/action`.
//
// Rule: how a reminder stands. None; set for a day; come; answered, by a later day or by none, which is kept. It comes
// as asked, though its action has ended. It ends by itself once its date is settled or taken back, or its member no
// longer sees the action, and any that came is then gone from their queue. `null` is always accepted.
//
// Rule: how a proposal stands. Held; taken up, for good; or set aside, with who, when and why, until a member takes it up
// after all, which keeps both acts. One that names a thing since gone, or that the call may not see, is answered as
// unknown, whichever it is, and its words stay until a member removes them (`expungeFromAction`).
//
// Rule: how an act that writes in two packages is one. It judges, waits for what must be waited for, and opens one
// transaction in the meaning scope; `slice/action` writes the letter or the change in it, and this package the date,
// the proposal or the reminder. If either refuses, neither writes, and the member is told that code.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an
// action, an entry, a date, a proposal and a law by their ids; and as facts (`RefusalFact` of `kernel/ops`) which part
// of what was given is wrong (`field`), and a text's length and its bound (`size`, `bound`). What a package beneath
// told of its own refusal is passed on whole.

import type { DateTime, Jurisdiction, When } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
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
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  WouldRefuse,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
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
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
} from "@civicsmith/kernel-work";
import type {
  ActionAsked,
  ActionBrief,
  ActionDeed,
  ActionHeld,
  ActionId,
  ActionMoved,
  ActionPage,
  Actions,
  ActionsBy,
  ActionUnknown,
  ActRefused,
  Addressee,
  BasisShown,
  Bearing,
  ClaimUnknown,
  DayMalformed,
  DemandKindUnlisted,
  DisclosureHeld,
  EntryId,
  EntryShown,
  EntryUnknown,
  ForOfficeUntold,
  KindOffered,
  LawAsked,
  LawCited,
  LawKept,
  LawShown,
  LetterRefused,
  LevelUnknown,
  NotAReplyToComment,
  NotForThisKind,
  NothingChanged,
  NothingThere,
  PositionMalformed,
  Reason,
  ReceivedAsked,
  RegistrationRefused,
  ReplyRefused,
  ResponseRecorded,
  SeeksAsked,
  SentAsked,
  SlotFilled,
  StatedRefused,
  StatementShown,
  TextMalformed,
  TooMany,
  Wording,
  Written,
} from "@civicsmith/slice-action";
import type { CaseDraftId } from "@civicsmith/slice-case-drafts";
import type { OutwardAct, RiskTier } from "@civicsmith/slice-case-facts";
import type { Contents } from "@civicsmith/slice-content";
import type { Determinations, RestsOn } from "@civicsmith/slice-determinations";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { LitigationHolds, RemovedUnderHoldSource, SourceTaken } from "@civicsmith/slice-litigation-holds";
import type { DemandKindReader, ProjectStances } from "@civicsmith/slice-project-stances";
import type { ActionReader, StepId, Steps } from "@civicsmith/slice-steps";
import type { MarkableReader } from "@civicsmith/slice-watches";
import type {
  Calendar,
  DueAsk,
  DueDate,
  LiveDeadlineSource,
  ProgressionUnknown,
  RuleUnknown,
  StageUnknown,
  VenueUnknown,
} from "@civicsmith/substrate-calendar";
import type { AsJson, CitedPassage, Entities, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId, Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type { ObligationId, Obligations, OccurrenceKey, SourceEnded } from "@civicsmith/substrate-obligations";
import type { EventUnknown, Time } from "@civicsmith/substrate-time";

import {
  actionDeadlines as actionDeadlinesImpl,
  actionReader as actionReaderImpl,
  actionWhole as actionWholeImpl,
  clockOf as clockOfImpl,
  courseOf as courseOfImpl,
  datesChangedAfter as datesChangedAfterImpl,
  datesExpungedUnderHold as datesExpungedUnderHoldImpl,
  datesResting as datesRestingImpl,
  isDateUnfound as isDateUnfoundImpl,
  judgeClockBasis as judgeClockBasisImpl,
  markableActions as markableActionsImpl,
  openRequestsFor as openRequestsForImpl,
  outwardActs as outwardActsImpl,
  recordSentFor as recordSentForImpl,
  registerDayReader as registerDayReaderImpl,
  registerDaysMissing as registerDaysMissingImpl,
  registerOutwardActSource as registerOutwardActSourceImpl,
  registerReplyFollower as registerReplyFollowerImpl,
  takeReminder as takeReminderImpl,
} from "./src/bound.ts";
import {
  ACTION_DATES_PACKAGE as ACTION_DATES_PACKAGEImpl,
  ACTION_FREE_WORDS as ACTION_FREE_WORDSImpl,
  ACTION_WORK as ACTION_WORKImpl,
  acceptForAction as acceptForActionImpl,
  actionHistory as actionHistoryImpl,
  actionsAtAGlance as actionsAtAGlanceImpl,
  actions as actionsImpl,
  askAboutAction as askAboutActionImpl,
  beforeStarting as beforeStartingImpl,
  CLOCK_ID as CLOCK_IDImpl,
  clocks as clocksImpl,
  clocksProposed as clocksProposedImpl,
  deadlinesFile as deadlinesFileImpl,
  expungeFromAction as expungeFromActionImpl,
  openActionProposals as openActionProposalsImpl,
  proposeForAction as proposeForActionImpl,
  readAction as readActionImpl,
  recordReceived as recordReceivedImpl,
  recordSent as recordSentImpl,
  remindMe as remindMeImpl,
  setActionProposalAside as setActionProposalAsideImpl,
  settleClock as settleClockImpl,
  stateClock as stateClockImpl,
} from "./src/declare.ts";
import { ACTION_DATES_ITEMS as ACTION_DATES_ITEMSImpl } from "./src/items.ts";
import {
  ACTION_DATES_READINGS as ACTION_DATES_READINGSImpl,
  actionDatesRebuild as actionDatesRebuildImpl,
} from "./src/readings.ts";
import { repliesAfter as repliesAfterImpl } from "./src/replied.ts";
import { startActionDates as startActionDatesImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Dates and what was done to them leave with a copy of either kind, each marked with its project
 *  where it has one; reminders, proposals not taken up and the feed's positions never do. None asks who gave the
 *  team something, so none is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ACTION_DATES_PACKAGE: PackageDeclaration<MeaningScope> = ACTION_DATES_PACKAGEImpl;

/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACTION_DATES_READINGS: OwnerReadings = ACTION_DATES_READINGSImpl;

/** The id kind of one dated entry of an action's clock: prefix `CLOCK`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CLOCK_ID: IdKind<"CLOCK"> = CLOCK_IDImpl;

/** The id of a dated entry. */
export type ClockId = Id<"CLOCK">;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type ActionDates = Branded<object, "ActionDates">;

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound
 *  with `ACTION_WORK`, and items, bound with `ACTION_DATES_ITEMS`; the handles it reads by; authority's readers; the
 *  active profiles read as one; the team's jurisdiction, in whose zone a day is read where no office gives one; the
 *  kinds of lawful demand; the context of the scheduler's own calls, which sees every project, for what is so and is
 *  shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ActionDatesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly holds: LitigationHolds;
  readonly contents: Contents;
  readonly determinations: Determinations;
  readonly steps: Steps;
  readonly norms: Norms;
  readonly calendar: Calendar;
  readonly time: Time;
  readonly entities: Entities;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly stances: ProjectStances;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly counselMatter: CounselMatterReader;
  readonly activeMember: ActiveMemberReader;
  readonly profiles: JurisdictionReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler: `action-dates`. It notes once that a pending date passed, waking
 *  at the earliest that will; and it looks again, once a day at most and ever more seldom once nothing is to be told,
 *  while what an open date is counted by may move it with nobody told. Once a day it keeps of every date that cites a
 *  passage, also one told, met, waived or of an ended action, whether the passage gives its day, where that can be told:
 *  so a team that keeps one such date costs a wake a day, and each such passage is read once a day. It notes too what a case's record of actions
 *  takes from the profile, once that has changed. It decides nothing: whether a date is overdue is worked out at each
 *  read. It takes a bounded batch a firing, writes what it found before it moves its position, doubles nothing on a
 *  second run, and wants no wake with nothing to do. It makes no request to an outside host and asks no AI. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ActionDatesConsumer = "action-dates";

/** Takes what this package is given; fills `registerLawCites` of `slice/action`; registers its consumer and its
 *  producers of items; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, after `startLitigationHolds`.
 *
 *  Every op that looks admits a member's session and the assistant, but for a member's own reminders and calendar
 *  file, which admit a session alone. Every authored op admits whom those of `slice/action` admit (its rule: who may
 *  act); `remindMe` asks only that the member sees the action. */
// canon:trykz1 — Asking and asserting
// canon:6yerxn — A member takes every act that commits the team
export const startActionDates: (
  start: ActionDatesStart,
) => Outcome<
  ActionDates,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startActionDatesImpl;

/** Takes the handle, and returns what this package does over its own rows once a team's copy is put back: its feed
 *  goes on past the last position given, and a date whose passing its history holds is not told again. Reminders and
 *  proposals not taken up are lost. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const actionDatesRebuild: (dates: ActionDates) => OwnerRebuild = actionDatesRebuildImpl;

// ---- the dates an action runs under ----

/** Why a date is due. As `substrate/calendar` counts one: from a rule, by its key in a profile; as the very day that
 *  a law or an order states itself; by a body's own commitment; on the day that a report recommends or a contract
 *  states, which no law sets; by what it must come before; or in a window the team set itself. Or, for an action
 *  alone, the day the other side stated, with the entry that states it, which is never shown as one the law sets. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:dxvbx2 — Basis, of a deadline
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type ClockBasis = DueAsk | { readonly basis: "other_side"; readonly date: When; readonly said: EntryId };

/** Whose the deadline is: the other side's, or the team's own, as what a requester or a party owes a venue; or that
 *  it is not stated, which is never filled in. */
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
export type OwedBy = "them" | "us" | "undetermined";

/** A dated entry, unchecked: what is due, in words; its basis; whose it is; the entry of the correspondence that
 *  carries it, or `null`; the law of the action it cites, which a rule's date on a records request must name, and
 *  any day that a law or an order states itself; and the proposal it takes up, or `null` for one the member states
 *  by themself. The date is never given for a rule named by its key: it is worked out. A day that a law or an order
 *  states itself is given, as the basis' `anchor`. */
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

/** The basis is not of a shape above. A passage of a document that the call may not see is told so too, by the field
 *  `cites`, exactly as one that is no passage. A place that lies outside a document which the call may see is told so,
 *  with what it lies outside of (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type BasisMalformed = "basis_malformed";

/** The date rests on a rule, by its key or as a day a law states itself, and names no law, on a records request; or
 *  it is a day a law states itself, on any action, and names none; or the law it names is not on the action's list,
 *  where it is added first. Of a proposed list of laws: one that is to stay isn't on the action's. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawMissing = "law_missing";

/** The day is said to be one that a law or an order states itself, and the law named isn't one the record holds as a
 *  law or an order: it has no norm, or its norm is a policy, a contract or anything else. The member names the norm
 *  on the action's list first, or states the day as what it is: a commitment, a report's or a contract's. */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type DayNotOfLaw = "day_not_of_law";

/** Why a dated entry is refused. */
export type ClockRefused =
  | BasisMalformed
  | LawMissing
  | DayNotOfLaw
  | RuleUnknown
  | EventUnknown
  | EntityUnknown
  | VenueUnknown
  | EntryUnknown
  | ProposalUnknown;

/** Takes the handle, the call's context and a basis from outside, and returns it judged as `stateClock` judges one,
 *  but for the law it cites, or refuses. It answers at once, and is the one judge of a basis for the packages above
 *  too. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export const judgeClockBasis: (
  dates: ActionDates,
  ctx: CallContext,
  basis: unknown,
) => Outcome<
  ClockBasis,
  BasisMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | EntryUnknown,
  OffendingItems
> = judgeClockBasisImpl;

/** Takes the handle, the call's context and a basis, and answers at once whether its day was found missing from the words
 *  cited for it, or the paper that it cites is gone (rule: a day that isn't in the words cited for it): `false` too where
 *  that can't be told of a paper still held, and of a basis that cites nothing and goes by no event. `was`: whether
 *  the package above keeps that the passage was found not to give it, which holds where that can't be told now. A passage is
 *  judged whether or not the call may see it, which the caller asks first. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isDateUnfound: (dates: ActionDates, ctx: CallContext, basis: ClockBasis, was?: boolean) => boolean =
  isDateUnfoundImpl;

/** Takes an action, an entry of its correspondence or `null`, and a dated entry, and puts it on the action's clock
 *  as the member's statement. A day is taken as law's only where a rule of the profiles gives it, or where the
 *  member names a law of the action's list whose norm the record holds as a law or an order, and cites the passage
 *  of it that states the day: so a contract's date is never law's by itself. That the passage states that day is the
 *  member's to say, as of every citation. The law is read again as it is written, so that of a date that cites it
 *  and an act that takes it off the list the second is refused. Rung: reversible. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export const stateClock: Op<
  { readonly action: string; readonly entry: string | null; readonly states: ClockAsked },
  { readonly clock: ClockShown },
  ActRefused | ClockRefused,
  "authored"
> = stateClockImpl;

/** No such dated entry is held that the call may see. */
export type ClockUnknown = "clock_unknown";

/** The entry was met or waived already; it is to be open again and was not settled; or the letter that carries it, or
 *  that states it for the other side, was taken back. */
export type ClockSettled = "clock_settled";

/** Takes a dated entry and how it ended: met, on a day; waived, as no longer due or stated wrongly; or open again,
 *  one settled by mistake; with why or `null`, which the last two need. A date met late is recorded as met on its
 *  day, with as much care. Any reminder of it ends. Rung: reversible. */
// canon:fjz8my — A date that was met is shown with the same care as one that was missed
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const settleClock: Op<
  {
    readonly clock: string;
    readonly as: { readonly met: string } | { readonly waived: true } | { readonly open: true };
    readonly why: Reason | null;
  },
  { readonly clock: ClockShown },
  ActRefused | ClockUnknown | ClockSettled | DayMalformed,
  "authored"
> = settleClockImpl;

/** How a dated entry stands, worked out at each read (rule: how a date stands). */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
// canon:7m3k4f — Dates are computed in the office's local day
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export type ClockStands =
  | "pending"
  | "possibly_overdue"
  | "overdue"
  | "met"
  | "met_late"
  | "waived"
  | "nothing_owed"
  | "source_ended"
  | "taken_back"
  | "undetermined";

/** That the law a date rests on ended before the date fell due: its norm; `portion`, there only where the duty that
 *  the date is rests on a portion that ended while the rest of the law went on; the last day it was in force; and whether
 *  it is known to have been so on that day (`exact`); where it isn't, that is the latest day that may be. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export type DateSourceEnded = { readonly norm: NormId; readonly portion?: PortionPath } & SourceEnded;

/** A dated entry as it is read: what is due; its basis and the date worked out from it, with how it was counted and
 *  whether the calendar it was counted on was confirmed; whether the law sets it, as the due date itself says; whose it
 *  is; the law it cites; how it stands, that the law it rests on ended before its day (rule: a date whose law ended), or
 *  `null`, and on what day it was met; that a reply is recorded (`replied`); the step whose day it stands for, or `null`; the
 *  occurrence of an adopted obligation that is told in its place to this caller when the date passes, or `null` (rule:
 *  who tells of a date); who stated it and whether the machine or a rule proposed it; the day the caller asked to be
 *  reminded, theirs alone, or `null`; and whether anything of it is withheld from the call. Where that is the passage
 *  its basis cites, `basis` is `null`, and `due` gives the day, which a member stated, with a citation of `null`; where
 *  it is the event the date goes by, or that passage was found not to give the day or is gone, `due` is `null`
 *  as well, and the date, unless it is settled, reads `undetermined`: the two are answered alike.
 *
 *  `isDueUnfound` is there, beside a day, where that day, or the event's that it is counted from, wasn't found in the words
 *  cited for it, or these are gone (rule: a day that isn't in the words cited for it): `ended` is then `null`, and so is
 *  `step` until the date is met.
 *
 *  `removed` is what the call is told went of the event the date goes by, with a passage of a letter, or a document, removed since, and
 *  the day (`Event.removed` of `substrate/time`): the date may then be counted from an older day of it. It is empty for
 *  anybody else, for a date that goes by no event, and where the event is withheld; and nothing keeps it.
 *
 *  `replied` says, of a date that stands `overdue` and isn't the team's own, that a reply is recorded that may have
 *  brought what was due (rule: which replies come after a letter): one that may have come after the letter that carries the
 *  date and after the one that states it, and is neither. `on` is the day of the last, and `null` where the day of any of
 *  them isn't known, since that may be the last. Else it is `null`. It tells no more than the action's correspondence does to the
 *  same call, and says nothing of whether the reply brought it, which is a member's word (`settleClock`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:7gta01 — Clock
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
// canon:xenz0n — One date gives one reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
// canon:8ghvb1 — Undetermined is a first-class answer
export type ClockShown = {
  readonly clock: ClockId;
  readonly action: ActionId;
  readonly entry: EntryId | null;
  readonly says: Written;
  readonly basis: AsJson<ClockBasis> | null;
  readonly due: AsJson<DueDate> | null;
  readonly isDueUnfound?: true;
  readonly lawSets: boolean;
  readonly owedBy: OwedBy;
  readonly law: LawShown | null;
  readonly stands: ClockStands;
  readonly ended: DateSourceEnded | null;
  readonly metOn: string | null;
  readonly replied: { readonly on: string | null } | null;
  readonly why: Written | null;
  readonly step: StepId | null;
  readonly toldBy: { readonly obligation: ObligationId; readonly occurrence: OccurrenceKey } | null;
  readonly proposed: "rule" | "machine" | "member" | null;
  readonly statedBy: Actor;
  readonly at: Instant;
  readonly reminder: string | null;
  readonly removed: readonly RemovedNote[];
  readonly withheld: boolean;
};

/** Takes what to list by, each `null` for any: a project, an action, whose the date is, how it stands; a position (or
 *  `null`) and a limit; and answers the dated entries the call may see, the earliest due first and those with no date
 *  last. Those of an action that has ended are listed only where the action is named. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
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

/** What a date is counted from by a rule of a profile, named by its key. */
type RuleByKey = Extract<ClockBasis, { readonly rule: string }>;
/** That whether a rule's date is for the body that the action is judged by can't be told, with why (`ruleForOffice` of
 *  `slice/action`); and beside it what the date is if it is (`ifTheirs`), or the start it wants, so that a member learns
 *  how long the law would leave. It is never shown as that body's date. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type DueUntold = {
  readonly undetermined: true;
  readonly code: ForOfficeUntold;
  readonly ifTheirs: AsJson<DueDate>;
};

/** A date worked out from a profile's rule for an action's kind, kept apart until a member states it: the letter that it
 *  is counted from, or whose start isn't recorded, `null` where it goes by none; what would be stated; and the date as it is now, or that it can't be told to be the office's (`DueUntold`), when a member who knows
 *  that it is may state it. Where the rule counts from a start that nobody recorded, `anchor` is `null`, and `due` is
 *  undetermined and names the start it wants (that of `ifTheirs`, where it is untold); stated so, it is `basis_malformed`. `removed` is
 *  told of the event it is counted from, as `ClockShown` tells it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
// canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
export type ClockProposed = {
  readonly proposed: string;
  readonly entry: EntryId | null;
  readonly states: {
    readonly says: string;
    readonly basis: AsJson<ClockBasis> | (Omit<AsJson<RuleByKey>, "anchor"> & { readonly anchor: null });
    readonly owedBy: OwedBy;
  };
  readonly due: AsJson<DueDate> | DueUntold;
  readonly removed: readonly RemovedNote[];
};

/** Takes an action, and answers the dates the active profiles' rules give for its kind that nobody has stated or
 *  waived, but for one that would fall due after the end of every law the action goes under, counted from what its
 *  correspondence holds: of each request the team sent, or, where the rule is on the
 *  decision of an appeal, of each that asked to have an answer reconsidered. One whose start is not recorded is
 *  undetermined, and says which start it wants; so is one that counts from what no letter of the team's tells, as what
 *  was served on the team, or of which can't be told what it is about. A rule for other bodies than the
 *  one the action is judged by (`ruleForOffice` of `slice/action`) gives none; one of which that can't be told says so. It needs no AI and writes nothing. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:8mwfn6 — State a deadline with its legal basis
export const clocksProposed: Op<
  { readonly action: string },
  { readonly dates: readonly ClockProposed[] },
  ArgumentsMalformed | ActionUnknown,
  "look"
> = clocksProposedImpl;

/** Takes a dated entry, and the day the caller asks to be reminded of it, or `null` for none, in place of any day
 *  they had. It answers a reminder that came too: with a later day, or with none, which is never refused of a date
 *  the call may see (rule: how a reminder stands). It needs no capability, and is told to nobody. On the ground of
 *  the caller's own settings. */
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
 *  calendar file of their dates that are pending or possibly overdue, as text in the iCalendar form, which states
 *  the instant it was made. Each says in its own words what it is due by: the law, with its citation; the body's own
 *  commitment; what a report recommends or a contract states, never as the law's; what it must come before; the
 *  team's own window; or the day the other side stated, never as the law's. One whose day wasn't found in the words cited
 *  for it, or these are gone, says that, and the day then as nobody's: a rule is named as what it is counted by, and a law
 *  that was to state the day itself as what it was entered by, never as what sets it. One counted in business days says
 *  whether a member confirmed the calendar. An uncertain one stands over every day it may fall on, and says that it is
 *  uncertain and why, as where the law lets its time start later than the receipt it is counted from. It is a file the
 *  member saves: there is no address to subscribe to. */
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

// ---- sending and receiving, with the date of the next stage ----

/** What a member records of a sending: what `slice/action` keeps of it, and the date the next stage is due by, or
 *  `null`. */
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export type SentWithNext = SentAsked & { readonly next: ClockAsked | null };

/** Why a sending is refused. */
export type SentRefused = LetterRefused | ClockRefused;

/** Takes what a member sent, with the date of the next stage or `null`, and records both in one commit (rule: how an
 *  act that writes in two packages is one). It moves an action that has not ended to `awaiting` where a member said
 *  that a reply is owed; else the first moves it to `active`. Nothing refuses it for what was sent or to whom: it
 *  happened. Rung: reversible. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
// canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
export const recordSent: Op<SentWithNext, { readonly entry: EntryShown }, ActRefused | SentRefused, "authored"> =
  recordSentImpl;

/** What a member records of a reply: what `slice/action` keeps of it, and the date of the next stage, or `null`. A day
 *  that this very reply states for the other side has `said` as `null`, for "this reply", which has no id yet; it is
 *  kept with the reply's id. */
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export type ReceivedWithNext = ReceivedAsked & { readonly next: ClockAsked | null };

/** Takes what came back, with the date of the next stage or `null`, and records both in one commit, as evidence,
 *  whoever said it and wherever it was found (`receivedIn` of `slice/action`). A reply to a request that a step
 *  started is tied to the step. It changes no option, moves no finding and files nothing on a docket. Once it
 *  stands, and before this answers, `registerReplyFollower`'s follower is given it: by that the member's own act may
 *  start runs for options. Rung: reversible. */
// canon:j7jxx2 — A response is recorded wherever it is found
// canon:zs5006 — The body's response is evidence, and the team's own act never is
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const recordReceived: Op<
  ReceivedWithNext,
  { readonly entry: EntryShown },
  ActRefused | ReplyRefused | ClockRefused,
  "authored"
> = recordReceivedImpl;

// ---- reading an action ----

/** What everything prepared from an action says of what it rests on, whole: as `slice/action` answers it at once
 *  (`DisclosureHeld`); and that a finding is another team's, with whose and their stake. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type Disclosure =
  | Exclude<DisclosureHeld, { readonly discloses: "another_team" }>
  | { readonly discloses: "another_team"; readonly rests: AsData<Extract<RestsOn, { readonly from: "accepted" }>> };

/** An action as it is listed: what `slice/action` keeps of it; the dated entry that comes next or passed longest
 *  ago, one whose day can't be told only where no other has one, or `null` where no date runs; and whether a litigation
 *  hold that the call may see reaches it, `null` where that can't be told, which is shown so and never as none. */
// canon:mydh7q — Action
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:9egx2d — The Action dashboard
export type ActionListed = ActionBrief & {
  readonly next: ClockShown | null;
  readonly held: boolean | null;
};

/** An action as its page reads it: all that `slice/action` keeps of it, what everything prepared from it discloses
 *  with whose finding it rests on, and what a list shows. What a letter of thanks is for (`thanksFor`) names each norm that
 *  was followed, or broken by the act undone, with the part of it that this speaks of and what wasn't looked at. Of a determination it rests on, `removed` is what the call is
 *  told went of what that was worked out from (`BasisShown`). Its correspondence, its dates and its holds have reads of
 *  their own. */
// canon:xh9rrm — Action
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type ActionShown = Omit<ActionHeld, "discloses"> &
  Pick<ActionListed, "next" | "held"> & { readonly discloses: readonly Disclosure[] };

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
  ActionsBy & { readonly after: string | null; readonly limit: number },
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

/** One act in an action's history: its id, what was done, by whom, `null` for the system, when, and the member's
 *  words or `null`; with the entry or date it concerns, or `null`. What `slice/action` keeps of its own acts, and
 *  what was done to the dates, in one row of time. That a machine's proposal was expunged is told to whoever sees the
 *  project its run was over and may see all that the run had read, and to whoever did it; to whoever had said why they
 *  set it aside, without the reason; and to nobody else. That a date passed is told to who may see, or saw as it went,
 *  what gave its day then, here and by a mark (`markableActions`). Its litigation holds tell their own (`litigationHolds`). */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ActionAct = {
  readonly act: string;
  readonly did: ActionDeed["did"] | "date_stated" | "date_settled" | "date_passed";
  readonly what: ActionDeed["what"];
  readonly by: Actor | null;
  readonly at: Instant;
  readonly wrote: Written | null;
  readonly on: EntryId | ClockId | null;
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

/** Takes the handle, the call's context and an id from outside, and answers the action as `readAction` does, for the
 *  packages above, or refuses. What must be asked within a transaction is `actionOf` of `slice/action`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const actionWhole: (
  dates: ActionDates,
  ctx: CallContext,
  id: unknown,
) => Promise<Outcome<ActionShown, ActionUnknown>> = actionWholeImpl;

/** A dated entry as it can be answered at once: all of it but which duty tells of it in its place, which must be
 *  waited for. */
// canon:7gta01 — Clock
export type ClockHeld = Omit<ClockShown, "toldBy">;

/** Takes the entries of one action, in the order things happened, and one of them, a letter, or `null`; and returns the
 *  replies that stand and may have come after it, as far as their days tell, whichever letter each is said to answer; of
 *  no letter, or one that isn't among them, every reply (rule: which replies come after a letter).
 *
 *  Which replies come after a letter: one that answers it, by its own words or as `slice/action` tells it; one of the
 *  very same day that stands after it in the order given; and any other that may have come later than the first moment
 *  the letter may have been sent. One whose day isn't known may have. It is a reply whoever wrote it for the addressee,
 *  and where nobody can say whose words it holds; but what was found elsewhere as the words of somebody named who isn't
 *  the addressee is none. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export const repliesAfter: (entries: readonly EntryShown[], sending: EntryId | null) => readonly EntryShown[] =
  repliesAfterImpl;

/** Takes the handle, the call's context and a date's id from outside, and returns the date, or refuses. It answers
 *  at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const clockOf: (dates: ActionDates, ctx: CallContext, id: unknown) => Outcome<ClockHeld, ClockUnknown> =
  clockOfImpl;

/** Takes the handle, the call's context and an action from outside, and returns its whole correspondence and every
 *  date it runs under, each in the order things happened or fall due, those taken back with them, or refuses. It
 *  answers at once, so that within a transaction one can ask that no reply came. It is for `slice/escalation`; the
 *  letters alone are `entriesOf` of `slice/action`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const courseOf: (
  dates: ActionDates,
  ctx: CallContext,
  action: unknown,
) => Outcome<{ readonly entries: readonly EntryShown[]; readonly dates: readonly ClockHeld[] }, ActionUnknown> =
  courseOfImpl;

// ---- before starting one ----

/** Takes what an action states, and a day or an event with what it is the start of (`starts`), by the profile's word
 *  for what a rule counts from, as the `due` of a date that wants one names it, or `null` where the member names none;
 *  and answers what starting it would do, before anything is written, as `judgeStated` of `slice/action` judges it:
 *  everything it would be refused for, not the first alone, each with what it concerns and why, as the act itself would
 *  tell it (rule: what a refusal tells), so of a statement that can't go on it its determination and norm, and the
 *  reason; its kind, as it is offered for that office; each date a
 *  profile's rule would propose, counted from there where the rule counts from that start and else undetermined, which
 *  shows how long the law leaves, whether or not there is a statement of Civicsmith's to carry; how each thing it rests on
 *  stands, with what went of a determination's grounds since (`removed`); each statement it would carry, with the outcome
 *  that gives; what everything prepared from it would disclose; and the open actions with the same office. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:tnxf4b — The removal of cited material is never silent
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
// canon:xqks2a — Start and send
export const beforeStarting: Op<
  {
    readonly states: ActionAsked;
    readonly countedFrom:
      | { readonly starts: string; readonly at: When }
      | { readonly starts: string; readonly event: string }
      | null;
  },
  {
    readonly refusedFor: readonly WouldRefuse<StatedRefused>[];
    readonly kind: KindOffered | null;
    readonly dates: readonly ClockProposed[];
    readonly rests: readonly BasisShown[];
    readonly states: readonly StatementShown[];
    readonly discloses: readonly Disclosure[];
    readonly openWithOffice: readonly ActionId[];
  },
  ArgumentsMalformed | ActionUnknown | PositionCode | TextMalformed | EventUnknown,
  "look"
> = beforeStartingImpl;

// ---- what is proposed ----

/** What the machine proposes for an action, or a member who does the work asked for: the laws that govern it,
 *  the whole list, where one on it already stays by its key; its risk, with why; what a records request seeks; a dated
 *  entry; or how a reply bears on each claim. */
// canon:y3c7fr — The assistant, where the account's owner has enabled it, adds labeled proposals
// canon:edrpre — Who does what in Action: the member, the assistant and the system
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type ActionProposal = { readonly action: string } & (
  | {
      readonly propose: "laws";
      readonly laws: readonly (LawKept | (Omit<LawAsked, "citation"> & { readonly citation: string }))[];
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

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`, and the rule of its head): a law's
 *  citation, what a date is of and why it comes before another are the proposal itself; why, and a note on a claim, stand
 *  beside it, and may be a text of nothing. What a member left as it was in an edit is theirs to whoever sees all that this
 *  names. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const ACTION_FREE_WORDS: FreeWords = ACTION_FREE_WORDSImpl;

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
 *  changes by it. The assistant's is told, and decided on, only by a call that sees the project its run is over.
 *  Admitted to a member's session and to the assistant. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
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

/** Answers the proposals no member has decided on, or with `aside` those set aside, that name nothing the call may not
 *  see and nothing since gone, a machine's own words only where it may see all that their run had read
 *  (`ACTION_FREE_WORDS`); by `about`, those alone for an action of the projects named, or sent in a run over one
 *  or over a question named. One whose words were expunged is in neither. */
// canon:3c03sk — Proposal
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openActionProposals: Op<
  ProposalsAsked,
  readonly OpenProposal<ActionProposal>[],
  ArgumentsMalformed,
  "look"
> = openActionProposalsImpl;

/** The proposal is not held, was taken up already, or set aside where the act is to set it aside, or names something the
 *  call may not see; all alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal, set aside or not, how it is taken up, how its action read, and the member's own reason, which the laws and the
 *  risk need, else `null`, and does what the act for that thing does, as the member's, keeping that it was proposed
 *  and how it was taken up, all in one commit (rule: how an act that writes in two packages is one). A dated entry
 *  only adds, and is taken up though the action moved. Rung: reasoned. */
// canon:343836 — A write over a stale base is never silently applied
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export const acceptForAction: Op<
  Acceptance<ActionProposal> & { readonly seen: string; readonly reason: Reason | null },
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

/** Takes a proposal and why, or `null`, and sets it aside: it is open no more, and stands apart with who set it aside,
 *  when and why, until a member takes it up. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setActionProposalAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown,
  "authored"
> = setActionProposalAsideImpl;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, on an action, its entries or its dates, a proposal held apart, or an entry,
 *  whose quoted words and names go with it; the ground and why; and removes those words for good wherever they show,
 *  leaving a tombstone, in an approved text's file that prints them too (`registerWordsCopied` of `slice/action`),
 *  which goes first. With an entry goes whatever was proposed about it, open, set aside or taken up. Of what was proposed
 *  and names something since gone (rule: how a proposal stands) nobody is shown an id, so `proposalsOfGone` takes an action
 *  and names all of that at once. One that also names what is hidden from the caller, or a machine's whose run had read
 *  what they may not see, whether it says anything or not, stays, untold, for somebody who may see that; and where none
 *  goes there is nothing there, so that it is left out where the act is repeated. A proposal of which the caller is told
 *  no word, neither its own nor why it was set aside, is as one not there, whether none stands there or it is kept from
 *  them; and so it stays for them once its words are gone. That something was sent or came, and when, stays. A document
 *  goes by its own package's act, and pressure recorded outside any action, or a hold's words, by `expungeFromHolds` of
 *  `slice/litigation-holds`.
 *
 *  A litigation hold stops the confidential ground alone, and only where it covers the action, which it does
 *  only where everybody who sees the action may see the hold too (`slice/litigation-holds`; rule: what is covered, and what is
 *  locked), or that can't be told. Under any other the words are out of sight at once and, as a rule, a locked copy
 *  stays, which the answer doesn't say. A machine's own words in a proposal that no member made theirs, and why one
 *  was set aside, may rest on something else that its run had read, so for them the whole team's holds are asked: they
 *  go with the rest, and are locked with it. Where those can't be read they stay: the act is refused by that where the
 *  caller may be told all of them, whether they named the proposal or what was taken up from it; of any other what
 *  they were told goes, and nothing says that the rest stays; it goes once no hold stands (`LeftWordsTaker` of
 *  `kernel/work`). What is named of several actions goes action by action, each in one commit, and every hold is asked
 *  before anything goes; one placed after that stops what is left. What is gone already is passed over, so the act is
 *  repeated after an interruption. The act's own reason can't be cut later, so one that begins with a web address is
 *  `text_malformed`. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const expungeFromAction: Op<
  {
    readonly what: readonly (
      | { readonly act: string }
      | { readonly proposal: string }
      | { readonly entry: string }
      | { readonly proposalsOfGone: string }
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

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged
 *  words here while a litigation hold stood over the action, or could not be asked, in order, each once however many
 *  words it took, and then those by which a machine's own words went while any stood, by their name or since something
 *  that their run had read was expunged (`over` is `null`); in the shape `registerRemovedUnderHold` of `slice/litigation-holds` takes; and `next`, the
 *  position to read after: the one given where nothing followed. An act that took words of `slice/action` too is
 *  told by `actionsExpungedUnderHold` alone. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const datesExpungedUnderHold: (
  dates: ActionDates,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = datesExpungedUnderHoldImpl;

// ---- what members are told ----

/** What an item about a date that passed says: of one owed to the team, that no reply is recorded; or that one is, which
 *  may have brought what was due (`replied` of `ClockShown`), with `came`, the day of the last, or `_undated` where that can't be
 *  told; that something the team owed is not recorded as done; or that it passed, its owner not being stated. Each comes
 *  with `day`, the latest day it might have fallen on. */
export type DatePassedCode =
  ("no_reply_by" | "reply_recorded" | "reply_recorded_undated") | ("ours_not_done" | "date_passed");

/** How the item of a date that passed says the date was worked out, by its basis. Counted by a rule of the law, with
 *  `from`, the day or days it was counted from, and `citation`, the rule's; or before an event, with `from`, the day of
 *  that: each where business days were counted says whether a member confirmed the calendar. Else as somebody stated it:
 *  the law itself, a report, a contract, the body's own commitment, the team's own window, or the other side. These
 *  come with no value. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
export type DateWorkedOutCode =
  | "counted_by_law"
  | "counted_by_law_confirmed"
  | "counted_by_law_unconfirmed"
  | "before_event"
  | "before_event_confirmed"
  | "before_event_unconfirmed"
  | "stated_by_law"
  | "stated_by_report"
  | "stated_by_contract"
  | "own_commitment"
  | "own_window"
  | "stated_by_them";

/** What an item about a reminder says: that it is the one the member asked for. It comes with no value. */
export type ActionReminderCode = "reminder";

/** What an item about a member who left says: that dated entries were theirs to be told of. It comes with `member`, who
 *  that is, and `dates`, how many of theirs are still to come. */
export type MemberLeftCode = "dates_of_one_who_left";

/** What an item about a law that ended says: that it did, with `source`, the norm's citation, `day`, the last day it was in
 *  force, and `dates`, how many dates of the action are owed no more by that; `_by` where that day is the latest that may
 *  be; and `_no_date` where no date of the action changes, which comes without `dates`. `portion_`
 *  where a portion alone ended, which `portion` names by its path. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export type SourceEndedCode =
  | ("source_ended" | "source_ended_by" | "source_ended_no_date" | "source_ended_by_no_date")
  | ("portion_ended" | "portion_ended_by");

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who may see what it is about, and nothing is sent outside the queue.
 *
 *  A Noticed item for each dated entry whose date passed, once, as a question with how the date was worked out, to
 *  whoever is told of the action (`toldOfAction` of `slice/action`). None is raised where an adopted obligation's
 *  own item tells it to that member (rule: who tells of a date), for a date of an action that has ended, or where
 *  the date can't be told to them. It offers `recordReceived` and `settleClock`, and `recordNoResponse` and `askFromAction`
 *  of `slice/action`; where a reply is recorded (`replied` of `ClockShown`), `settleClock` first and no silence. It stands for a step's own day too, which is then told once.
 *
 *  A To-do for each reminder whose day has come, to the member who asked for it alone, though its action has ended.
 *  It leaves by `remindMe`, or by itself (rule: how a reminder stands).
 *
 *  A Status, once, to a project's owners when a member has left it, or the team, who was the contact or the starter
 *  of actions under way with pending dates; for actions of no project, to the administrators, when the member has
 *  left the team: it names those dates.
 *
 *  A Status, once, to whoever is told of an action that goes on, when a law it goes under, or a portion of one, has
 *  ended (rule: what is told of a law that ended): it names the dates that went. It offers `stateClock`, and `changeWithReason` and `moveAction` of
 *  `slice/action`: going on, changing or stopping stays a member's act. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:xenz0n — One date gives one reminder
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const ACTION_DATES_ITEMS: readonly [
  ItemKind<DatePassedCode | DateWorkedOutCode>,
  ItemKind<ActionReminderCode>,
  ItemKind<MemberLeftCode>,
  ItemKind<SourceEndedCode>,
] = ACTION_DATES_ITEMSImpl;

// ---- for the packages above ----

/** Takes the handle, an open transaction, the context of a member's own act and what a sending states, and records
 *  it as `recordSent` does, with the date of the next stage, so that a filing is marked sent in the commit that
 *  records it. It waits for nothing; a refusal, of the letter or of the date, has written nothing, and undoes the
 *  filing's with it. It is for `slice/filings`. */
// canon:edrpre — Who does what in Action: the member, the assistant and the system
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export const recordSentFor: (
  dates: ActionDates,
  tx: Transaction,
  ctx: CallContext,
  states: SentWithNext,
) => Outcome<EntryId, ActRefused | SentRefused, OffendingItems> = recordSentForImpl;

/** Takes the handle, an open transaction, an action, a day, a member and the day they asked to be reminded of what falls
 *  due then, and keeps that reminder on the action's entry due that day, still owed, the first stated where several
 *  are, as `remindMe` would; and returns the entry. A reminder they have there, or answered there with none, stands
 *  instead, and the entry is returned all the same. It returns `null`, and keeps nothing, where no such entry stands, or
 *  the member has not joined the action's project, or, of an action of none, is not active: of anybody else nothing
 *  tells whether they may see it, and the reminder stays where it was asked for. It is for `slice/plans`, which drops
 *  its own once an entry is returned. */
// canon:xenz0n — One date gives one reminder
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
export const takeReminder: (
  dates: ActionDates,
  tx: Transaction,
  asked: { readonly action: ActionId; readonly due: string; readonly member: Actor; readonly on: string },
) => ClockId | null = takeReminderImpl;

/** A position in the feed of what happened to dates. Positions only increase. */
export type DatesPosition = Branded<number, "DatesPosition">;

/** Something that happened to a date: what; which; its action, and that one's project or `null`; whether by a
 *  member's own act, as all but its passing is; and when. */
export type DateChanged = {
  readonly position: DatesPosition;
  readonly did: "date_stated" | "date_settled" | "date_passed" | "expunged";
  readonly clock: ClockId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly byMember: boolean;
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since,
 *  in order, and `next`, the position to read after: the one given where nothing followed, so that the end is never
 *  read as the start. It stands beside `actionsChangedAfter` of `slice/action`, for whoever reads that. Internal: it
 *  applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const datesChangedAfter: (
  dates: ActionDates,
  after: DatesPosition | null,
  limit: number,
) => { readonly changes: readonly DateChanged[]; readonly next: DatesPosition | null } = datesChangedAfterImpl;

// ---- slots a higher package fills ----

/** What is done within a member's act of recording a reply, once the reply stands: it is given that act's own context
 *  and the reply (`responseOf` of `slice/action`). The reply is recorded whatever comes of it: a follower that fails or
 *  throws undoes and refuses nothing, and is not called again for that reply. What it came to is told the member by its
 *  own package, by the entry (`startedByReply` of `slice/plan-replies`). */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type ReplyFollower = (ctx: CallContext, reply: ResponseRecorded) => Promise<void>;

/** Takes the handle and the follower, which is `slice/plan-replies`', and registers it; there is one. Until it is, recording a
 *  reply starts nothing. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export const registerReplyFollower: (dates: ActionDates, follower: ReplyFollower) => Outcome<true, SlotFilled> =
  registerReplyFollowerImpl;

/** Whether the text at a passage gives a date's day: `false` only where it was read whole and doesn't, and `null` where
 *  that can't be told, as where it fails. It answers at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type DayGiven = (ctx: CallContext, passage: CitedPassage, date: DateTime) => boolean | null;
/** Takes the handle and what tells that, which the composition root gives, and registers it; there is one. Until it is,
 *  it can't be told of any passage. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerDayReader: (dates: ActionDates, reader: DayGiven) => Outcome<true, SlotFilled> =
  registerDayReaderImpl;

/** The days that a passage was found not to give before its action had a date of them, each as the basis of a date that
 *  cites the passage: as the option that the action was started from keeps them. It answers at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type DaysMissing = (action: ActionId) => readonly ClockBasis[];
/** Takes the handle and what tells that, which is `slice/plans`', and registers it; there is one. It is asked as a date is
 *  stated whose text can't be read then, where the action has no date of that passage and day; never after, and nothing
 *  of it is told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerDaysMissing: (dates: ActionDates, reader: DaysMissing) => Outcome<true, SlotFilled> =
  registerDaysMissingImpl;

/** A team's outward acts of another package, for the record of actions of a project's case. `read` answers them as
 *  `outwardActs` gives this family's, each with the id of what it was done on, by which a draft cites it, or `null`
 *  where they can't be read. `sees` answers at once whether a call, or, for `null`, a reader outside the team, may be
 *  told of each such id, and no for one that isn't its own. `movedAfter` tells, after a position of
 *  its own (`null` for the start), whether anything `read` would give of the project has changed, though it was
 *  changed back; whether any words it gave were removed for good since (`expunged`); and the position to ask from
 *  next; or `null` where that can't be told, which is taken as moved. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type OutwardActSource = {
  readonly read: (
    ctx: CallContext,
    project: Id<string>,
  ) => readonly { readonly action: Id<string>; readonly act: OutwardAct }[] | null;
  readonly sees: (ctx: CallContext | null, project: Id<string>, acts: readonly Id<string>[]) => readonly boolean[];
  readonly movedAfter: (
    project: Id<string>,
    after: string | null,
  ) => { readonly moved: boolean; readonly expunged: boolean; readonly next: string } | null;
};

/** Takes the handle, a name and a source, and registers it: `slice/escalation`'s, whose openings, moves, attachments,
 *  ends, stops and reopenings are public and whose evaluations, declines and suspensions are not. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
export const registerOutwardActSource: (
  dates: ActionDates,
  name: string,
  source: OutwardActSource,
) => Outcome<true, SourceTaken> = registerOutwardActSourceImpl;

// ---- readers the root hands on ----

/** Takes the handle, and returns what `slice/case-checks` asks for a case (`registerOutwardActs`). `read` answers
 *  the project's outward acts, each with the id of its action: each sending, and each action's end as what the team
 *  closed it as, since a member picks that and shows nothing for it; with evidence-seeking ones that tell of no breach
 *  as context, those of every source registered, and the risk of its actions that tell of one, which carry a statement
 *  that gave `not_followed`, whatever it reads since. That is
 *  `not_without_counsel` where it governs (`TierShown`) one whose risk a member stated; else `undetermined` where
 *  there is none, or nobody stated the risk of one; else the strictest that governs any. No act is of an action that
 *  may not go out (`mayGoOut` of `slice/action`), or taken back, and no reporter's name, promise or pressure is in
 *  it. It is `null` where any part can't be read, and for a counsel matter. `sees` answers at once whether a call may see
 *  the action, or a source's own thing, by the id a draft cites it by; or, for `null`, whether a reader outside the
 *  team may be told of it, which is of one that `read` gives an act of. `movedAfter` tells, as
 *  `OutwardActSource` does, whether anything `read` would give has changed, the risk and every source registered
 *  among it, by which the check of a held case is void. This family gives no words that a member wrote, so `expunged` is a
 *  source's alone. Asked again of a project while it is answering, as by a
 *  prepared case that an action rests on by a determination, it can't tell, and answers `null`; nothing told here goes
 *  by what follows from that. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const outwardActs: (dates: ActionDates) => {
  readonly read: (
    ctx: CallContext,
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
  ) => {
    readonly acts: readonly { readonly action: Id<string>; readonly act: OutwardAct }[];
    readonly risk: RiskTier;
  } | null;
  readonly sees: (ctx: CallContext | null, project: Id<string>, acts: readonly Id<string>[]) => readonly boolean[];
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
    after: string | null,
  ) => { readonly moved: boolean; readonly expunged: boolean; readonly next: string } | null;
} = outwardActsImpl;

/** A request for comment still open, as the signer of a case is shown it, once: whom the team asked and when; when
 *  the time to answer ends, undetermined where one is stated whose day can't be told to the call, or `null` where none is
 *  stated; and each reply of whoever was asked, the oldest first, with when it came, which claims it answers and how, `null`
 *  where nobody has laid it out, and whether it may be quoted. It is no count and no score. */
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
  dates: ActionDates,
  ctx: CallContext,
  findings: readonly Id<string>[],
) => readonly OpenRequest[] | null = openRequestsForImpl;

/** Takes the handle, and returns the reader `slice/steps` asks (`registerActionReader`): whether the call may see an
 *  action, whether what it asked for came, and whether it holds a step's day in its own clock. */
// canon:xenz0n — One date gives one reminder
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const actionReader: (dates: ActionDates) => ActionReader = actionReaderImpl;

/** Takes the handle, and returns the source of deadlines `substrate/calendar` asks (`registerLiveDeadlines`, under
 *  `action_clocks`): the pending dated entries of open actions with their bases. One the other side stated rests on
 *  no rule and no calendar, and is left out. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const actionDeadlines: (dates: ActionDates) => LiveDeadlineSource = actionDeadlinesImpl;

/** Takes the handle, and returns the reader `slice/watches` asks of an action that members mark (`registerMarkable`,
 *  under `action`): its name, and what changed in it, its letters and its dates that the call may see; none of a
 *  reminder. */
// canon:yjtmcf — Watch mark
export const markableActions: (dates: ActionDates) => MarkableReader = markableActionsImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the dates, of actions seen by somebody outside those projects, whose
 *  basis cites a passage of one of the documents. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const datesResting: (dates: ActionDates) => RestingReader = datesRestingImpl;
