// The contract of `slice/steps`: the work members and the system do toward an answer. A step says what is to be done,
// where it was taken and who does it; what it looked for and what it brought into the record; what it waits for, by
// which day, and what it costs; and, for each question it serves, whether it helped or was a dead end. Here a member
// looks for a step that already does the work before planning another, hands one to the assistant, and is told when
// something a step looked for in vain is found later. Here too each member chooses which questions they follow.
//
// A step is no evidence, no leg and no action, and it keeps no purpose of its own: its purposes are the questions it
// serves. What it finds is held by the package that keeps such things, and a step only names it. What a project makes
// of its steps (its milestones, and whether anything is left to try) is `slice/projects`'; a records request a step
// needs is `slice/action`'s; the run in which the assistant works is `slice/assistant`'s. It lives in the meaning
// scope.
//
// Who sees a step follows from where it was taken, worked out at every read and never chosen: on questions, whoever
// sees one of them; in a project, whoever sees that project's thinking; for the team, every member. A step the call
// may not see answers exactly as one that does not exist, in every item that takes a context, and is left out of every
// list and count. A question, a find or a wait the call may not see is left out of a step it does see, unsaid, and no
// answer or refusal turns on one. A step on questions, or for the team, that was taken in a hidden project answers as
// one taken in none, whoever asks.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  JoinedReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectFence,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, InstantMalformed, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  CallerRun,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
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
  Uptake,
  WorkHold,
  WorkKind,
} from "@civicsmith/kernel-work";
import type { Contents, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type {
  DemandKindReader,
  Inquiries,
  QuestionDivided,
  QuestionId,
  QuestionUnknown,
  WorkOrder,
} from "@civicsmith/slice-inquiry";
import type {
  LeadId,
  Look,
  LookAhead,
  LookId,
  LookRefused,
  LookState,
  Looks,
  LookUnknown,
  ResultUnknown,
  StateUnknown,
  SubjectSeen,
} from "@civicsmith/slice-looks";
import type { Entities } from "@civicsmith/substrate-entities";
import type { TimelineSource } from "@civicsmith/substrate-time";
import {
  acceptStep as acceptStepImpl,
  addStepCost as addStepCostImpl,
  alikeSteps as alikeStepsImpl,
  askForSteps as askForStepsImpl,
  declineStep as declineStepImpl,
  deleteStep as deleteStepImpl,
  endStep as endStepImpl,
  endStepWait as endStepWaitImpl,
  expungeFromStep as expungeFromStepImpl,
  expungeStepProposal as expungeStepProposalImpl,
  followChoices as followChoicesImpl,
  followQuestion as followQuestionImpl,
  judgeOutcome as judgeOutcomeImpl,
  openStepProposals as openStepProposalsImpl,
  planStep as planStepImpl,
  proposeStep as proposeStepImpl,
  readStep as readStepImpl,
  recordStepLook as recordStepLookImpl,
  referStep as referStepImpl,
  remindMeOfStep as remindMeOfStepImpl,
  removeStepCost as removeStepCostImpl,
  rewordStep as rewordStepImpl,
  STEP_WORK as STEP_WORKImpl,
  STEPS_PACKAGE as STEPS_PACKAGEImpl,
  setStepAside as setStepAsideImpl,
  setStepDay as setStepDayImpl,
  setStepWait as setStepWaitImpl,
  sharedCosts as sharedCostsImpl,
  startStep as startStepImpl,
  stepFinds as stepFindsImpl,
  stepHistory as stepHistoryImpl,
  stepsBehind as stepsBehindImpl,
  steps as stepsImpl,
  tieProduct as tieProductImpl,
  unreferStep as unreferStepImpl,
  untieProduct as untieProductImpl,
  writeToSharers as writeToSharersImpl,
} from "./src/declare.ts";
import { handToRun as handToRunImpl, runLeft as runLeftImpl } from "./src/doing.ts";
import { stepsExpungedUnderHold as stepsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  productWithdrawn as productWithdrawnImpl,
  recordProduct as recordProductImpl,
  recordRunLook as recordRunLookImpl,
} from "./src/finds.ts";
import { toldOfFinds as toldOfFindsImpl } from "./src/following.ts";
import { STEP_FREE_WORDS as STEP_FREE_WORDSImpl } from "./src/free-words.ts";
import {
  registerActionReader as registerActionReaderImpl,
  registerStepOrder as registerStepOrderImpl,
  restingReader as restingReaderImpl,
  stepOf as stepOfImpl,
  stepReader as stepReaderImpl,
  stepsChangedAfter as stepsChangedAfterImpl,
  stepTimeline as stepTimelineImpl,
  workLeft as workLeftImpl,
} from "./src/handle.ts";
import { STEP_ID as STEP_IDImpl } from "./src/ids.ts";
import { STEPS_ITEMS as STEPS_ITEMSImpl } from "./src/items.ts";
import {
  ALIKE_MAX as ALIKE_MAXImpl,
  STEP_NEARS_DAYS as STEP_NEARS_DAYSImpl,
  STEP_QUESTIONS_MAX as STEP_QUESTIONS_MAXImpl,
  STEP_TEXT_MAX as STEP_TEXT_MAXImpl,
  STEP_WAITS_MAX as STEP_WAITS_MAXImpl,
  STEPS_PAGE_MAX as STEPS_PAGE_MAXImpl,
} from "./src/limits.ts";
import { STEPS_READINGS as STEPS_READINGSImpl } from "./src/readings.ts";
import { startSteps as startStepsImpl } from "./src/start.ts";

// ---- binding ----

/** What steps declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. A step is rows and no bundle, since who sees it follows its questions, which open to the team by
 *  another package's act. A purge of a project clears the steps placed in it; a step on questions, or for the team,
 *  that was taken in it stays, and then names no project. A purge of a question clears what names it on each step: its
 *  reference, its outcome and the acts about it. A step on questions left with none is seen by nobody from then on, and
 *  `steps-orphans` removes the rest of it. Steps, their questions, outcomes, finds, waits, costs and acts are exported,
 *  a project's own marked with it. The project a step on questions was taken in, reminders, what each member follows,
 *  owners' messages about a cost and proposals not yet taken up never are. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export const STEPS_PACKAGE: PackageDeclaration<MeaningScope> = STEPS_PACKAGEImpl;
/** What the rows of steps name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const STEPS_READINGS: OwnerReadings = STEPS_READINGSImpl;

/** A step's id kind: prefix `STEP`, opaque, so that no gap tells of a step somebody may not see. It is registered with
 *  the record as a kind of row, so that a milestone's edge to a step resolves for whoever sees the step. It is no kind
 *  a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:g46wna — A step is not an action, and it is never evidence or a leg
export const STEP_ID: IdKind<"STEP"> = STEP_IDImpl;
/** A step's id. */
export type StepId = Id<"STEP">;

/** Steps' handle, given by the composition root to the packages that depend on it. */
export type Steps = Branded<object, "Steps">;

/** What steps is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound with
 *  `STEP_WORK`, and items, bound with `STEPS_ITEMS`; the handles of inquiry, the log of looks and the registry of
 *  entities, by which it is told whether the call may see one a look names; authority's readers,
 *  with its fence, by which a project kept from the assistant is not named to it; the kinds of lawful demand; the team's
 *  jurisdiction, in whose zone a day is read; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type StepsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly fence: ProjectFence;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What steps registers with the scheduler. Each takes a bounded batch a firing, keeps its own position, writes what
 *  it found before it moves that position, leaves nothing a second run would double, and wants no wake with nothing to
 *  do. What has waited longer than a whole cadence goes first, then what serves a project's open gap, then an
 *  aspiration (`registerStepOrder`), then what has waited longest. None makes a request to an outside host or asks an
 *  AI, so none costs a team more than the reading of its own rows. A step's day and a reminder need no consumer: both
 *  are worked out from the day when they are read. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type StepsConsumer =
  /** Hands to the log each look recorded on a step, until the log has taken it; and reads which looks made for a step
   *  were answered by a later one, keeping the find with the step, whichever of the answer and the look's place on the
   *  step was recorded first. */
  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  | "steps-looks"
  /** Removes what is left of each step on questions whose every question was purged. A question's reference never ends
   *  otherwise while it is the step's last, so such a step is known by having none. Likewise a proposal that named
   *  something purged, or whose run was over a hidden project that was, and an expunging that took words said of a
   *  question that was. */
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  | "steps-orphans"
  /** Works out, once a day for each step with a cost, whom to tell of it, and keeps what is told. */
  // canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
  | "steps-costs";

/** Takes what steps is given; registers with the record the kind of a step's row and with the log of looks who may see
 *  a step (`stepReader`); registers its consumers and its producers of items; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after inquiry and the log.
 *
 *  Every op that looks admits a member's session and the assistant, but for those that answer a member's own choices or
 *  an owner's costs, which admit a session alone. Every authored op admits a session of a member who holds contribute,
 *  but for `remindMeOfStep` and `followQuestion`, which any member's session may call. None admits a caller with no
 *  credential. */
export const startSteps: (
  start: StepsStart,
) => Outcome<
  Steps,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startStepsImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const STEPS_PAGE_MAX: 200 = STEPS_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type StepsPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** No step has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type StepUnknown = "step_unknown";
/** A text is blank, longer than its bound, or not one a document can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** The day is not a calendar day, `YYYY-MM-DD`, or lies in the past. */
export type DayMalformed = "day_malformed";
/** What the act replaces has changed since the member read it (`was`). Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type StepMoved = "step_moved";
/** Nobody has started the step. */
export type StepNotStarted = "step_not_started";

/** The longest texts, in characters: a step's work; a note or a reason; what a wait or a cost is for; a message to the
 *  owners who share a cost. */
export const STEP_TEXT_MAX: {
  readonly work: 500;
  readonly note: 2000;
  readonly what: 500;
  readonly message: 2000;
} = STEP_TEXT_MAXImpl;

/** What a refusal of a member's own act on a step begins with. The codes of position are for a step in a project, whose
 *  acts are those of members who have joined it. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | StepUnknown | PositionCode;

/** The id of one act on a step, opaque. Everything a member wrote on a step was written by an act, and is named by
 *  it. */
export type StepActId = Branded<string, "StepActId">;
/** Something a member wrote on a step: the act that wrote it, and the words, `null` once they are expunged. */
export type Written = { readonly act: StepActId; readonly words: string | null };

// ---- what a step is ----

/** Where a step was taken, fixed when it is planned: on questions, which it may come to serve more of; in a project,
 *  such as the intake interview; or for the team. Nobody chooses who sees it. Of the questions, those the call may see
 *  are answered. A step for the team may come to serve questions too, and is still seen by every member. */
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export type StepPlace =
  | { readonly on: "questions"; readonly questions: readonly QuestionId[] }
  | { readonly on: "project"; readonly project: Id<string> }
  | { readonly on: "team"; readonly questions: readonly QuestionId[] };
/** A place named as an op is given it, unchecked: at least one question, or a project, or the team. */
export type StepPlaceAsked =
  | { readonly on: "questions"; readonly questions: readonly string[] }
  | { readonly on: "project"; readonly project: string }
  | { readonly on: "team" };
/** The most questions one step serves. */
export const STEP_QUESTIONS_MAX: 50 = STEP_QUESTIONS_MAXImpl;
/** The caller sees the step serve that many already. */
export type QuestionsOver = "questions_over";
/** The questions would show the work done in a member's own matter, or in a project, to others. They are neither all
 *  the team's nor all limited to the same projects; or the question is limited and the step is the team's; or the step
 *  is a project's own, which serves no question. Each is given a step of its own, or the limited question is opened to
 *  the team first. It is judged by the questions the caller may see alone.
 *
 *  A step on limited questions, one of which is opened to the team, is from then on seen by every member, through that
 *  one. Its other questions stay limited, and are left out for whoever may not see them. A question of the team's may
 *  then refer to it, and another limited one may not. */
// canon:qyq0pc — What a shared step finds is available to every question that refers to it, and each project concludes for itself
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export type SeenApart = "seen_apart";

/** Who does a step: a member, by handle; or the system, in a run a member started, with that member. The run itself is
 *  named to nobody here, whatever it was over: one named for some runs and not for others would tell of a hidden
 *  project. Whoever may see the run finds it from the looks it made for the step. */
// canon:ysgr1e — A member or the system may do a step, and its record says which
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type StepDoer =
  { readonly by: "member"; readonly member: Actor } | { readonly by: "system"; readonly startedBy: Actor };

/** Where a step stands: nobody has started it; it is under way; it has ended, whatever came of it; or it was set
 *  aside. Only one that ended is done. Any of the last three may be started again. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export type StepState = "planned" | "under_way" | "ended" | "set_aside";

/** What a step did for one question: it helped, or it was a dead end. */
// canon:x75mph — Outcome
export type StepOutcome = "helped" | "dead_end";
/** What a step's outcome is for one of its questions that the call may see: the outcome, or `null`, which says that
 *  nobody has judged it yet; who judged it, when and why, `null` where nobody has or none was given; and whether
 *  something the step looked for has been found since it was judged that the call may see. A step that serves no
 *  question has no outcome. */
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
// canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
export type OutcomeShown = {
  readonly question: QuestionId;
  readonly outcome: StepOutcome | null;
  readonly judged: { readonly by: Actor; readonly at: Instant; readonly note: Written | null } | null;
  readonly foundSince: boolean;
};

/** How many days before its day a step reads as near. */
export const STEP_NEARS_DAYS: 7 = STEP_NEARS_DAYSImpl;
/** The day by which a step is wanted: a day of the team's own, never a deadline of government; why, or `null`; who set
 *  it; whether it is ahead, near or past, in the team's zone, which changes only how the step looks, `null` for a step
 *  that has ended or was set aside; and whether an action the call may see holds the same day in its own clock, which
 *  then reminds in the step's place. */
// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
// canon:xenz0n — One date gives one reminder
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
export type StepDay = {
  readonly day: string;
  readonly why: Written | null;
  readonly setBy: Actor;
  readonly stands: "ahead" | "near" | "past" | null;
  readonly heldByAction: boolean;
};

/** What a step has cost, or will: one amount, as an exact decimal, its currency by its three-letter code, what it is
 *  for, and who recorded it. It is the team's own working figure: no fact about money, in no total but the step's.
 *  What the AI used is never one. */
// canon:np08vw — A step's cost is the team's working figure, never a money fact, and AI use is not counted in it
export type StepCost = {
  readonly cost: StepActId;
  readonly amount: string;
  readonly currency: string;
  readonly what: Written;
  readonly by: Actor;
  readonly at: Instant;
};
/** Amounts added up, one for each currency, in order of its code; none is turned into another. */
export type CostTotals = readonly { readonly currency: string; readonly amount: string }[];

/** A step as it is listed: its id; its work; where it was taken; the project it was taken in, `null` where there is
 *  none or it is hidden, whoever asks; who planned it; for one that was proposed, whether the machine proposed it, and
 *  not a member, and how it was taken up, else `null`; who does it, `null` until it is started; where it stands, and
 *  whether any of its waits that the call may see is not met; its day, or `null`; its outcomes; when something it
 *  looked for in vain was last found that the call may see, or `null`; when it was planned; and when it ended or was
 *  set aside, `null` for one planned or under way, one started again among them. */
// canon:ytmrem — Step
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:tqbqjb — Everything a step finds is already in the record as data, and a step keeps no purpose of its own
export type StepListed = {
  readonly step: StepId;
  readonly work: Written;
  readonly place: StepPlace;
  readonly takenIn: Id<string> | null;
  readonly plannedBy: Actor;
  readonly proposed: { readonly machine: boolean; readonly taken: Uptake<never>["uptake"] } | null;
  readonly doer: StepDoer | null;
  readonly state: StepState;
  readonly waiting: boolean;
  readonly day: StepDay | null;
  readonly outcomes: readonly OutcomeShown[];
  readonly foundLater: Instant | null;
  readonly at: Instant;
  readonly ended: Instant | null;
};
/** A step as its page reads it: what a list shows; why it ended or was set aside, by whom, `null` for the system, and
 *  when (`ended`), with the code of what stopped a run or `null`; what it waits for; its costs and their totals; and the day on
 *  which the caller asked to be reminded of it, theirs alone, or `null`. */
export type StepShown = StepListed & {
  readonly closed: {
    readonly by: Actor | null;
    readonly at: Instant;
    readonly note: Written | null;
    readonly stopped: ForeignCode | null;
  } | null;
  readonly waits: readonly StepWaitShown[];
  readonly costs: readonly StepCost[];
  readonly totals: CostTotals;
  readonly reminder: string | null;
};

// ---- planning a step ----

/** A step that does the same work as one described, or work like it: the step, and whether its words are the same. */
export type AlikeStep = { readonly step: StepListed; readonly same: boolean };
/** The most alike steps one look answers. */
export const ALIKE_MAX: 50 = ALIKE_MAXImpl;
/** Takes the words of a step not yet planned, and answers the steps doing that work or work like it that the caller may
 *  see, on any question, in any state, the likest first, and whether there are more. Words are compared with case,
 *  accents and punctuation dropped: the same when all are, alike when at least half of the different words of the two
 *  are common to both. It keeps nothing. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
export const alikeSteps: Op<
  { readonly work: string },
  { readonly steps: readonly AlikeStep[]; readonly more: boolean },
  ArgumentsMalformed,
  "look"
> = alikeStepsImpl;
/** Steps that `alikeSteps` answers do this work or work like it, and the member has not said that theirs is another.
 *  The items name each. The member refers the question to one of them instead (`referStep`), or says it again with each
 *  named in `apart`, and it is written. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
export type AlikeUnweighed = "alike_unweighed";

/** Takes the work in the member's words; where it is taken; the project they are working in, or `null`; the day by
 *  which it is wanted, or `null`; the steps like it that they have looked at and found to be other work; and whether
 *  they start it now; and plans it. Taken in a project, or naming one, it needs the member to have joined that project.
 *  Naming one tells nobody of a hidden project. Rung: reversible, since a step nobody worked on is deleted. */
// canon:ytmrem — Step
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export const planStep: Op<
  {
    readonly work: string;
    readonly place: StepPlaceAsked;
    readonly project: string | null;
    readonly day: string | null;
    readonly apart: readonly string[];
    readonly start: boolean;
  },
  { readonly step: StepListed },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | QuestionsOver
  | SeenApart
  | TextMalformed
  | DayMalformed
  | AlikeUnweighed,
  "authored"
> = planStepImpl;

/** Takes a step on questions or for the team, and a question, and has the question refer to the step: what the step has
 *  found and will find is then there for it too, with an outcome of its own to be judged. A question that refers to it
 *  already is answered as it stands. Rung: reversible. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
// canon:qyq0pc — What a shared step finds is available to every question that refers to it, and each project concludes for itself
export const referStep: Op<
  { readonly step: string; readonly question: string },
  { readonly step: StepListed },
  ActRefused | QuestionUnknown | QuestionDivided | QuestionsOver | SeenApart,
  "authored"
> = referStepImpl;

/** The step does not serve that question, or the call may not see the question; the two answer alike. Likewise none
 *  was named for a step on questions. */
export type NotServed = "not_served";
/** It is the last question the caller can see the step on, and the step is not the team's. */
export type LastQuestion = "last_question";
/** A member has judged the outcome for that question. */
export type OutcomeStands = "outcome_stands";
/** Takes a step and one of its questions, and ends the question's reference to it, for one referred to it by mistake.
 *  The step keeps its record on the others. Rung: reversible. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
export const unreferStep: Op<
  { readonly step: string; readonly question: string },
  { readonly step: StepListed },
  ActRefused | NotServed | LastQuestion | OutcomeStands,
  "authored"
> = unreferStepImpl;

/** The step was worked on: it was started, or a cost was recorded on it, which whoever sees the step can read there. It
 *  keeps its record, and is set aside instead. Nothing found is recorded on a step before somebody has started it. */
// canon:tq4y33 — A step nobody started can be deleted; one that was worked on keeps its record
export type StepWorkedOn = "step_worked_on";
/** Questions still refer to a step for the team; the items name each. Their references are taken off first. */
export type StillReferred = "still_referred";
/** Takes a step nobody has worked on and the question it is deleted from, `null` for a step in a project or for the
 *  team as such; and deletes it from there. With other questions still referring to it, or a step for the team, only
 *  the question's reference goes; for a step on questions the answer is the same, and does not say whether others
 *  remain. Otherwise nothing of the step stays, and a wait for it goes with it: no read shows that wait again. Rung:
 *  terminal. */
// canon:tq4y33 — A step nobody started can be deleted; one that was worked on keeps its record
// canon:m3nb22 — A count is a disclosure
export const deleteStep: Op<
  { readonly step: string; readonly question: string | null },
  { readonly deleted: StepId },
  ActRefused | NotServed | StepWorkedOn | StillReferred,
  "authored"
> = deleteStepImpl;

/** Takes a step, its new words and the act that wrote those the member read, and rewords it, its earlier words staying
 *  in its history. Rung: reversible. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:343836 — A write over a stale base is never silently applied
export const rewordStep: Op<
  { readonly step: string; readonly work: string; readonly was: string },
  { readonly step: StepListed },
  ActRefused | TextMalformed | StepMoved,
  "authored"
> = rewordStepImpl;

// ---- doing it ----

/** Somebody is doing the step already; the step's own read names who. */
export type StepUnderWay = "step_under_way";
/** Takes a step, and whether the member takes it over from whoever is doing it, and starts it, or starts it again where
 *  it had ended or was set aside, with the member as its doer. A step that still waits for something may be started:
 *  its waits stand beside it. Rung: reversible. */
// canon:ysgr1e — A member or the system may do a step, and its record says which
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export const startStep: Op<
  { readonly step: string; readonly takeOver: boolean },
  { readonly step: StepShown },
  ActRefused | StepUnderWay,
  "authored"
> = startStepImpl;

/** The step has ended or was set aside already. */
export type StepClosed = "step_closed";
/** Takes a step under way and a note or `null`, and ends it. It is then done, whatever came of it, and each of its
 *  questions reads "not yet judged" until a member judges it. Any member who may act on the step may end it. Rung:
 *  reversible. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
export const endStep: Op<
  { readonly step: string; readonly note: string | null },
  { readonly step: StepShown },
  ActRefused | StepNotStarted | StepClosed | TextMalformed,
  "authored"
> = endStepImpl;
/** Takes a step planned or under way and why, or `null`, and sets it aside. It is not done, and a milestone that waits
 *  for it is stuck. What it found stays. Rung: reversible. */
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
export const setStepAside: Op<
  { readonly step: string; readonly reason: string | null },
  { readonly step: StepShown },
  ActRefused | StepClosed | TextMalformed,
  "authored"
> = setStepAsideImpl;

/** Takes a step somebody has started, one of its questions, what the step did for it or `null` to return it to "not yet
 *  judged", a note or `null`, and the instant of the judgment the member read, `null` where there was none; and records
 *  it as their judgment, the earlier ones staying in the history. Whoever contributes and sees the question works on
 *  it. It moves no other question's outcome, and nothing on the question itself. Rung: reversible. */
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
// canon:x75mph — Outcome
// canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
export const judgeOutcome: Op<
  {
    readonly step: string;
    readonly question: string;
    readonly outcome: StepOutcome | null;
    readonly note: string | null;
    readonly was: string | null;
  },
  { readonly outcome: OutcomeShown },
  ActRefused | NotServed | StepNotStarted | StepMoved | TextMalformed,
  "authored"
> = judgeOutcomeImpl;

// ---- what it looked for and what it found ----

/** The id of a look recorded on a step, opaque: the step's own, given before the log has taken the look. */
export type StepLookId = Branded<string, "StepLookId">;
/** A look made for a step: at which level, for what, and what came of it; when; the looker's note, or `null`; the look
 *  as the log holds it, `null` only until the log has taken it, which it does with every look recorded here; and, where
 *  it found nothing or could not tell, the later look that found the same thing, `null` while there is none that the
 *  call may see. The earlier look stays as it was. A look a run made for the step is here too (`recordRunLook`), its
 *  note `null`.
 *
 *  Once the log has the look the step keeps no copy of it: it is answered as the log answers it to the call, and is left
 *  out where the log withholds it. Its words, or an address, read `null` there once they are gone for good, and, with
 *  `withheld`, only while the document they were taken from is out of use: such a one is never said to be expunged.
 *
 *  A reference whose document has a text kept inside the team reads `null`, with `membersOnly`, to every caller but a
 *  member, signed in or away, and the scheduler's own call, and its `later` is `null` to them whether or not there is
 *  one, here and in all that counts later finds (`StepListed.foundLater`, `OutcomeShown`, the history). Until the log
 *  has the look nothing tells whether a document has such a text, so each reference reads so to them till then. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:e67qcz — Absence is recorded
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type StepLook = {
  readonly found: "look";
  readonly look: StepLookId;
  readonly level: SearchLevel;
  readonly subject: AsData<SubjectSeen>;
  readonly state: LookState;
  readonly at: Instant;
  readonly note: Written | null;
  readonly logged: AsData<Look> | null;
  readonly later: AsData<Look> | null;
};
/** Something a step brought: a thing the record holds, by its id, a document among them; a piece of a document; or a
 *  lead. A connection worked out from what the record holds is nothing kept, so none is named here. */
// canon:tqbqjb — Everything a step finds is already in the record as data, and a step keeps no purpose of its own
export type Product = { readonly record: Id<string> } | { readonly piece: PieceNamed } | { readonly lead: LeadId };
/** A product named as an op is given it, unchecked. */
export type ProductAsked = { readonly record: string } | { readonly piece: PieceAsked } | { readonly lead: string };
/** How a tie of a product was made: by a member's own hand, as with a chance find; or by the act that brought it, a run
 *  or a reply to an action, which said which step it was for. */
export type TieMade = "by_hand" | "by_act";
/** One tie of a product to a step: the act on the step that made it, as its history has it; who did, `null` for the
 *  system; when; and how. Which run or reply brought the product is named to nobody. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type ProductTie = {
  readonly tied: StepActId;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly made: TieMade;
};
/** A product of a step: what it is, and every tie that stands, the oldest first. A step has a product once, however
 *  many tied it, for as long as one tie stands. A member has one tie by hand for a thing, and each act that brought it
 *  one of its own. */
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export type ProductShown = {
  readonly found: "product";
  readonly product: Product;
  readonly ties: readonly ProductTie[];
};

/** The look is dated before the step was planned: what somebody looked for before is no look of the step's. */
// canon:7mz2pk — An absence with no authority behind it is not recordable
export type LookEarly = "look_early";
/** The level is not one of the four. */
export type LevelUnknown = "level_unknown";
/** What was looked for is not a subject the log takes, or names something the call may not see, or a place that its
 *  document, as it is read now, doesn't have. */
export type SubjectRefused = "subject_refused";
/** Takes a step somebody has started; when the member looked, or `null` for now; at which level and for what; what came
 *  of it, what was found or `null`, and a note or `null`; and records the look as theirs, under the step. A place that
 *  the document found doesn't have, as it is read now, is refused (`ResultUnknown`); of one not read nothing can be told,
 *  and it is taken. It is how a
 *  member says that they looked and it is not there. The log takes it a moment later: what the log would refuse is
 *  refused here. Nothing a member searches for or reads is recorded without this act. Weight: an observation. */
// canon:e67qcz — Absence is recorded
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:7mz2pk — An absence with no authority behind it is not recordable
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:m8ym60 — A look recorded as present names what it found, or is refused
export const recordStepLook: Op<
  {
    readonly step: string;
    readonly at: string | null;
    readonly level: string;
    readonly subject: unknown;
    readonly state: string;
    readonly result: unknown;
    readonly note: string | null;
  },
  { readonly look: StepLook },
  | ActRefused
  | StepNotStarted
  | InstantMalformed
  | LookAhead
  | LookEarly
  | LevelUnknown
  | SubjectRefused
  | StateUnknown
  | ResultUnknown
  | TextMalformed
  | Extract<LookRefused, "present_unnamed" | "absent_named">,
  "authored"
> = recordStepLookImpl;

/** Nothing is held under that name that the call may see. */
export type ProductUnknown = "product_unknown";
/** Takes a step somebody has started and something the record holds, and ties it to the step as what the step brought,
 *  or as a chance find that helped it. It makes nothing evidence: a member cites it, or it stays what it is. What
 *  another member or an act has tied already gets the caller's tie beside theirs, and what the caller has tied by hand
 *  already is answered as it stands. Rung: reversible. */
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
// canon:g46wna — A step is not an action, and it is never evidence or a leg
export const tieProduct: Op<
  { readonly step: string; readonly product: ProductAsked },
  { readonly product: ProductShown },
  ActRefused | StepNotStarted | ProductUnknown,
  "authored"
> = tieProductImpl;
/** The caller has made no such tie by hand on the step that stands, or may not see what it ties; all alike. */
export type ProductNotTied = "product_not_tied";
/** Takes a step and a tie the caller made by hand (`ProductTie.tied`), and takes it back, whoever and whatever else has
 *  tied the same product. The product stays the step's by the ties that are left, and leaves it with the last; it stays
 *  in the record either way. Another member's tie is theirs to take back, and an act's its package's
 *  (`productWithdrawn`). Rung: reversible. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:5awp35 — Why a document is held is read from the record, never written separately
export const untieProduct: Op<
  { readonly step: string; readonly tied: string },
  { readonly untied: true },
  ActRefused | ProductNotTied,
  "authored"
> = untieProductImpl;

/** Takes a step, a position (or `null`) and a limit, and answers its looks and its products, the oldest first, a
 *  product where it was first tied. What the call may not see is left out, uncounted. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:tqbqjb — Everything a step finds is already in the record as data, and a step keeps no purpose of its own
// canon:m3nb22 — A count is a disclosure
export const stepFinds: Op<
  { readonly step: string; readonly after: string | null; readonly limit: number },
  StepsPage<StepLook | ProductShown>,
  ArgumentsMalformed | StepUnknown | PositionMalformed,
  "look"
> = stepFindsImpl;

/** Takes something the record holds, a position (or `null`) and a limit, and answers the steps that brought it or were
 *  helped by it, each with its questions, by which a member reads why it is held. None says that it came without a step
 *  the call may see: its own arrival then says who brought it and from where. */
// canon:5awp35 — Why a document is held is read from the record, never written separately
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export const stepsBehind: Op<
  { readonly product: ProductAsked; readonly after: string | null; readonly limit: number },
  StepsPage<{ readonly step: StepListed; readonly tie: ProductShown }>,
  ArgumentsMalformed | ProductUnknown | PositionMalformed,
  "look"
> = stepsBehindImpl;

// ---- what it waits for ----

/** What a step waits for: another step; a document, in the member's words, at an address where there is one; the answer
 *  to an action, such as a records request; or a day. */
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export type AwaitedAsked =
  | { readonly on: "step"; readonly step: string }
  | { readonly on: "document"; readonly what: string; readonly address: string | null }
  | { readonly on: "action"; readonly action: string }
  | { readonly on: "day"; readonly day: string };
/** What a step waits for, as it is read. */
export type Awaited =
  | { readonly on: "step"; readonly step: StepId }
  | { readonly on: "document"; readonly what: Written; readonly address: string | null }
  | { readonly on: "action"; readonly action: Id<string> }
  | { readonly on: "day"; readonly day: string };
/** Where a wait stands, worked out when it is read. `waiting`. `met`: the step awaited has ended; a document the call
 *  may see has come from that address since the wait was set, or a member said that it came; the action's answer came;
 *  or the day began in the team's zone. `stuck`: it will not be met by itself, since the step awaited was set aside, or
 *  waits for this one, directly or through waits the call may see. `undetermined`: whether an action was answered, or a
 *  document came, cannot be read; it is never met by that. */
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export type StepWaitState = "waiting" | "met" | "stuck" | "undetermined";
/** A wait as it is read: the act that set it, what is awaited, how it stands, who set it and when, and the project it
 *  was set in, `null` where there is none or it is hidden, whoever asks. A wait for a step or an action the call may
 *  not see is left out, from every list, count and act, as one that was never set. */
// canon:m3nb22 — A count is a disclosure
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
export type StepWaitShown = {
  readonly wait: StepActId;
  readonly awaited: Awaited;
  readonly state: StepWaitState;
  readonly setBy: Actor;
  readonly setIn: Id<string> | null;
  readonly at: Instant;
};
/** The most waits a step has at a time that one member may see. */
export const STEP_WAITS_MAX: 50 = STEP_WAITS_MAXImpl;
/** The caller sees that many on the step. */
export type WaitsOver = "waits_over";
/** The step awaited waits for this one, directly or through others, by waits the caller may see. The items name the
 *  steps of the circle, in order. A circle closed by a wait they may not see is not told of: it is written, and reads
 *  `stuck` to whoever may see it whole. */
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export type WaitCircle = "wait_circle";
/** What is awaited is not held, or the call may not see it; or its address is none; or it is an action, and no reader
 *  of actions is registered. */
export type AwaitedUnknown = "awaited_unknown";
/** Takes a step that has not ended, what it is to wait for, and the project it is set in or `null`, and records the
 *  wait. It holds nothing back: it says why the step has not moved, to whoever may see what is awaited. Naming a
 *  project needs the member to have joined it, and tells nobody of a hidden one. A question's own wait, for a reply due
 *  by a day, is `slice/inquiry`'s. Rung: reversible. */
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export const setStepWait: Op<
  { readonly step: string; readonly awaited: AwaitedAsked; readonly project: string | null },
  { readonly step: StepShown },
  ActRefused | StepClosed | WaitsOver | WaitCircle | AwaitedUnknown | DayMalformed | TextMalformed,
  "authored"
> = setStepWaitImpl;
/** The step has no such wait that the caller may see. */
export type StepWaitUnknown = "step_wait_unknown";
/** Takes a step, one of its waits and whether what was awaited came, and ends the wait. That a document came is said so
 *  where no address tells it. Rung: reversible. */
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export const endStepWait: Op<
  { readonly step: string; readonly wait: string; readonly came: boolean },
  { readonly step: StepShown },
  ActRefused | StepWaitUnknown,
  "authored"
> = endStepWaitImpl;

// ---- its day, and reminders ----

/** Takes a step that has not ended, the day by which it is wanted or `null` for none, why or `null`, and the day the
 *  member read, `null` where there was none; and sets it. Rung: reversible. */
// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
// canon:343836 — A write over a stale base is never silently applied
export const setStepDay: Op<
  {
    readonly step: string;
    readonly day: string | null;
    readonly why: string | null;
    readonly was: string | null;
  },
  { readonly step: StepShown },
  ActRefused | StepClosed | DayMalformed | TextMalformed | StepMoved,
  "authored"
> = setStepDayImpl;
/** Takes a step and the day on which the caller would be reminded of it, or `null` for no reminder. It is seen by them
 *  alone and changes nothing of the step. It needs no capability, and in a project's step no more than sight of it. On
 *  the ground of the caller's own settings. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export const remindMeOfStep: Op<
  { readonly step: string; readonly on: string | null },
  { readonly on: string | null },
  ArgumentsMalformed | NotASession | StepUnknown | DayMalformed,
  "authored"
> = remindMeOfStepImpl;

// ---- what it costs ----

/** The amount is not an exact decimal above zero, or the currency not a three-letter code. */
export type CostMalformed = "cost_malformed";
/** Takes a step, an amount, its currency and what it is for, and records the cost. Rung: reversible. */
// canon:np08vw — A step's cost is the team's working figure, never a money fact, and AI use is not counted in it
export const addStepCost: Op<
  { readonly step: string; readonly amount: string; readonly currency: string; readonly what: string },
  { readonly step: StepShown },
  ActRefused | CostMalformed | TextMalformed,
  "authored"
> = addStepCostImpl;
/** The step has no such cost. */
export type CostUnknown = "cost_unknown";
/** Takes a step and one of its costs, and takes the cost off, its history keeping it. Rung: reversible. */
// canon:np08vw — A step's cost is the team's working figure, never a money fact, and AI use is not counted in it
export const removeStepCost: Op<
  { readonly step: string; readonly cost: string },
  { readonly step: StepShown },
  ActRefused | CostUnknown,
  "authored"
> = removeStepCostImpl;

/** A step's cost as the owners of the projects that share it are told it: the step; the totals; the projects that share
 *  the interest, each drawing on one of the step's questions or the one the step was taken in; when they were told; and
 *  what the owners wrote to each other about it, the oldest first. The system divides nothing and records no payment.
 *
 *  It is told once for each change of the totals or of the projects, to the active owners of each project, while two or
 *  more share the step and none is hidden. With a hidden one among them nobody is told. What was told is answered only
 *  while every project named in it still shares the step and none of them is hidden: when one stops sharing or is made
 *  hidden, it is withdrawn whole, messages and all, from everybody alike, and does not come back if that project shares
 *  the step again: its owners are told anew. What nobody can read again is cleared within a day; under a litigation
 *  hold a locked copy of it stays, and where the holds can't be read it waits. A hidden project that joins afterwards
 *  changes nothing of it. */
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
export type SharedCost = {
  readonly step: StepId;
  readonly totals: CostTotals;
  readonly projects: readonly Id<string>[];
  readonly told: Instant;
  readonly messages: readonly { readonly by: Actor; readonly at: Instant; readonly text: Written }[];
};
/** Takes a step or `null` for every one, a position (or `null`) and a limit, and answers the shared costs told to the
 *  caller as an owner now of one of their projects, the last told first. An empty answer never says why. */
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
// canon:m3nb22 — A count is a disclosure
export const sharedCosts: Op<
  { readonly step: string | null; readonly after: string | null; readonly limit: number },
  StepsPage<SharedCost>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = sharedCostsImpl;
/** No cost of that step is told to the caller now (`SharedCost`). It does not say why. */
export type CostUntold = "cost_untold";
/** Takes a step whose shared cost is told to the caller now, and a message, and passes it once to the owners of the
 *  other projects named in it, under the writer's handle. It names no project unless they write one. Rung:
 *  reversible. */
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
export const writeToSharers: Op<
  { readonly step: string; readonly text: string },
  { readonly written: StepActId },
  ArgumentsMalformed | NotASession | CapabilityMissing | CostUntold | TextMalformed,
  "authored"
> = writeToSharersImpl;

// ---- reading ----

/** Takes a step, and answers it. */
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export const readStep: Op<{ readonly step: string }, StepShown, ArgumentsMalformed | StepUnknown, "look"> =
  readStepImpl;

/** Which steps are asked for: those that serve a question, the work done on it; a project's, being those placed in it
 *  and those whose `takenIn` names it, so that while it is hidden only its own are answered, to its members too; or the
 *  team's. */
// canon:aqb9q2 — What is saved, searched and used later is the question, with its work, evidence and answer
export type StepsOf =
  | { readonly of: "question"; readonly question: string }
  | { readonly of: "project"; readonly project: string }
  | { readonly of: "team" };
/** Takes which steps are asked for, states or `null` for any, a position (or `null`) and a limit, and answers them, the
 *  newest first. A project whose thinking the call may not read answers as one with no step. A search of the record
 *  finds a question and never a step: this is how the work is read from it. */
// canon:aqb9q2 — What is saved, searched and used later is the question, with its work, evidence and answer
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
// canon:m3nb22 — A count is a disclosure
export const steps: Op<
  {
    readonly which: StepsOf;
    readonly states: readonly StepState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  StepsPage<StepListed>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = stepsImpl;

/** What an act on a step said or changed, beside its words: an outcome as judged, `null` for "not yet judged"; a day
 *  set, `null` for none; a cost added or taken off, by the act that added it; what is awaited, by the act that set the
 *  wait, and, for one that ended it, whether it came; a product tied or untied, with the act that made that tie and how
 *  it was made; or a look, or what answered it. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type StepActSaid =
  | { readonly outcome: StepOutcome | null }
  | { readonly day: string | null }
  | { readonly cost: StepActId; readonly amount: string; readonly currency: string }
  | { readonly wait: StepActId; readonly awaited: Awaited; readonly came: boolean | null }
  | { readonly product: Product; readonly tie: StepActId; readonly made: TieMade }
  | { readonly look: StepLookId };
/** One act in a step's history: its id; what was done; by whom, `null` for the system; when; what they wrote, or
 *  `null`; the question it concerns, or `null`; and what else it said, `null` for an act that says no more. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type StepAct = {
  readonly act: StepActId;
  readonly did:
    | "planned"
    | "referred"
    | "unreferred"
    | "reworded"
    | "started"
    | "taken_over"
    | "handed_to_run"
    | "ended"
    | "set_aside"
    | "outcome_judged"
    | "look_recorded"
    | "product_tied"
    | "product_untied"
    | "found_later"
    | "wait_set"
    | "wait_ended"
    | "day_set"
    | "cost_added"
    | "cost_removed"
    | "expunged";
  readonly by: Actor | null;
  readonly at: Instant;
  readonly wrote: Written | null;
  readonly question: QuestionId | null;
  readonly said: StepActSaid | null;
};
/** Takes a step, a position (or `null`) and a limit, and answers what was done to it, the newest first: of its products
 *  every tie made and every tie withdrawn, one that leaves the product tied by others too. An act about a question, a
 *  find or something awaited that the call may not see, or that is no longer there, is left out, and so is an expunging
 *  of what any such act wrote. A reminder, and an owner's message or its expunging, are no act on the step. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:m3nb22 — A count is a disclosure
export const stepHistory: Op<
  { readonly step: string; readonly after: string | null; readonly limit: number },
  StepsPage<StepAct>,
  ArgumentsMalformed | StepUnknown | PositionMalformed,
  "look"
> = stepHistoryImpl;

// ---- following a question ----

/** Takes a question, and whether the caller follows it, or `null` to leave it to what is so without a choice: a member
 *  who has joined a project that draws on the question follows it, and nobody else does. Whoever follows it is told
 *  what is found for it, once each. The choice is the caller's alone: nobody is told who follows, or how many. It needs
 *  no capability. On the ground of the caller's own settings. */
// canon:0ffgc0 — Each member may stop following a question, or start following one
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
export const followQuestion: Op<
  { readonly question: string; readonly follow: boolean | null },
  { readonly follows: boolean },
  ArgumentsMalformed | NotASession | QuestionUnknown,
  "authored"
> = followQuestionImpl;
/** Takes a position (or `null`) and a limit, and answers the questions the caller has chosen to follow or to stop
 *  following. One they may no longer see is left out, and the choice stands again if they come to see it. */
// canon:0ffgc0 — Each member may stop following a question, or start following one
export const followChoices: Op<
  { readonly after: string | null; readonly limit: number },
  StepsPage<{ readonly question: QuestionId; readonly follow: boolean }>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = followChoicesImpl;

// ---- steps that are proposed ----

/** What the machine proposes, or a member who does the work asked for: a step, with its work and its place; or that a
 *  question refer to a step that does the work already; and why, in the proposer's own words. */
// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
export type StepProposal =
  | { readonly propose: "step"; readonly work: string; readonly place: StepPlaceAsked; readonly why: string }
  | { readonly propose: "refer"; readonly step: string; readonly question: string; readonly why: string };
/** Where an AI's own words stand in what it proposes: the work is the step itself, and why, which may be a text of
 *  nothing, stands beside (rule "on what a machine's words rest" of `kernel/work`). So to whoever may not see all that
 *  its run had read by then no such step is proposed, in any item here; and that a question refer to a step is told
 *  without why. What a member who took one up was told and left as it was is theirs, to whoever sees all that their
 *  edit names, and the step that it became has words of its own. Why another member set one aside is told as why it
 *  was proposed is. Once something the run had read is expunged, what no member made theirs goes for good. */
// canon:3c03sk — Proposal
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const STEP_FREE_WORDS: FreeWords = STEP_FREE_WORDSImpl;
/** A step with the same words, not ended or set aside, serves one of the questions already; the items name it. What
 *  is proposed instead is that the question refer to it, or it is used. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
export type StepHeld = "step_held";
/** Takes a proposal and holds it apart, labeled the machine's where the assistant sent it, and a member's where one did
 *  in their own session: it is no step, and nobody does it, until a member takes it up. One made in a run over a hidden
 *  project is seen in that project alone until then. Admitted to a member's session and to the assistant, as every op
 *  that receives work is. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeStep: Op<
  Proposed<StepProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | StepUnknown
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | QuestionsOver
  | SeenApart
  | TextMalformed
  | StepHeld,
  "propose"
> = proposeStepImpl;
/** The kind of work by which a member has steps toward an answer looked for: what is asked is the question or the
 *  project. Taking one up vouches for nothing. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const STEP_WORK: WorkKind<{ readonly over: "question" | "project"; readonly id: string }, StepProposal> =
  STEP_WORKImpl;
/** Takes a question, or a project the member has joined, and asks what could be done next: the request goes to the
 *  member, who may do it or hand it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForSteps: Op<
  { readonly over: "question" | "project"; readonly id: string },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | QuestionUnknown | QuestionDivided | ForeignCode,
  "authored"
> = askForStepsImpl;
/** Takes a question, or `null` for any place, and what is asked of open proposals, and answers those that no member has
 *  decided on, or with `aside` those set aside, and that name nothing the call may not see and are told to it
 *  (`STEP_FREE_WORDS`); by `about`, those alone on
 *  questions or for projects named, a hidden one that a run was over among them. That one made in a run over a hidden
 *  project was set aside is told in that project alone, once it is taken up too. Of a question, it answers the steps to
 *  be taken on it, on others too it may be, and that it refer to a step there is. */
// canon:3c03sk — Proposal
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const openStepProposals: Op<
  ProposalsAsked & { readonly question: string | null },
  readonly OpenProposal<StepProposal>[],
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = openStepProposalsImpl;
/** The proposal is not held, was taken up already, or set aside where the act is to set it aside, names something the
 *  call may not see, or is not told to it; all alike. */
export type ProposalUnknown = "proposal_unknown";
/** Takes a proposal, set aside or not, how it is taken up, the steps like it the member found to be other work, and the
 *  project the member is working in, or `null`; and plans the step as `planStep` does, taken in that project, or has
 *  the question refer as `referStep` does, where the project is passed over. The project is the accepting member's to
 *  say, never the run's. The member planned the step, and its record keeps whether the machine proposed it and how it
 *  was taken up. It is started, or handed to a run, by another act. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export const acceptStep: Op<
  Acceptance<StepProposal> & { readonly apart: readonly string[]; readonly project: string | null },
  { readonly step: StepListed },
  | ActRefused
  | ProposalUnknown
  | QuestionUnknown
  | QuestionDivided
  | QuestionsOver
  | SeenApart
  | TextMalformed
  | AlikeUnweighed,
  "authored"
> = acceptStepImpl;
/** Takes a proposal and why, or `null`, and sets it aside: it is no longer open, and it is kept apart with who set it
 *  aside, when and why, until a member takes it up. Rung: reversible, by `acceptStep`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const declineStep: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown,
  "authored"
> = declineStepImpl;

// ---- removing what may not be held ----

/** Something named holds no words any more, or never did, or the caller may not see it; the items name each. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a step, what is to go, each by the act that wrote it, by an owner's message the caller may read or wrote, or by
 *  a look recorded on the step that the log has not taken yet, the ground and why, and removes those words for good wherever
 *  they show, a proposal the step came from among them, leaving a tombstone. Who did what and when stays. The present
 *  words of the work may go so: the step then has none until a member rewords it. A look named loses its subject's
 *  words and its note, and is never handed to the log. The words of a look the log has taken go by the log's own act
 *  (`expungeWords`), and then show here no more. The history keeps why; where an owner's message is among what goes, which
 *  is no act on the step, it does not.
 *
 *  A litigation hold stops the confidential ground alone, and only where it covers the project the step is placed in,
 *  which it does only where everybody who sees the step may see the hold too (`slice/litigation-holds`; rule: what is covered,
 *  and what is locked), or the holds can't be read. Under any other, and for a step placed in none, the words are out
 *  of sight at once and, as a rule, a locked copy stays, which the answer doesn't say. Why an AI proposed the step,
 *  which no member made theirs, with why that was set aside, goes with the rest and is locked with it; beneath words
 *  named, where the holds can't be read, it bars the act where the caller is told it.
 *  Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFromStep: Op<
  {
    readonly step: string;
    readonly what: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromStepImpl;

/** Takes a proposal of a step in any state, still open, taken up or set aside, of which the caller is told some word,
 *  the ground and why, and removes its words for good: the work and why it was proposed, and the reason given for
 *  setting it aside. It leaves a tombstone, and an open one is open no more. Why is held to its bounds and not kept,
 *  since no read shows it and nobody could take it away again. A step it became keeps its own words, which go by
 *  `expungeFromStep`. While a litigation hold stands a locked copy of them stays, which the answer doesn't say; where the
 *  holds can't be read the confidential ground is refused, and the other three go on. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeStepProposal: Op<
  { readonly proposal: string; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeStepProposalImpl;

// ---- what members are told ----

/** What an item about a step's day says: that the day has passed and the step has not ended. */
export type StepOverdueCode = "overdue";
/** What an item about a reminder says: that it is the one the member asked for. */
export type StepReminderCode = "reminder";
/** What an item about a later find says: `found_later`, its summary, that something looked for in vain is there now;
 *  and `same_subject`, its derivation, that this is known by a later look for the same thing, which found it. */
export type FoundLaterCode = "found_later" | "same_subject";
/** What an item about a shared cost says: that projects share it; or that another owner wrote about it. */
export type SharedCostCode = "shared" | "message";

/** The kinds of item steps puts before members, for the composition root to bind to the catalog. Each is seen only by
 *  who may see the step and all it names, and nothing is sent outside the queue.
 *
 *  A Status item for a step planned or under way whose day has passed: once for each day set, to who set the day and to
 *  the member doing the step; where neither can be told any more, having left the team or, for a step seen in a project
 *  alone, that project, to all who see it. It offers `setStepDay`, `setStepAside` and, for a step under way, `endStep`.
 *  It is not told to a reader who may see an action whose own clock holds that day; to every other it is told as though there were none.
 *
 *  A To-do for each reminder whose day has come, to the member who asked for it alone, once. It leaves by
 *  `remindMeOfStep`, with a later day or none.
 *
 *  A Noticed item for each find that answers what steps looked for in vain, once to each member, however many earlier
 *  looks, steps or questions it answers: its instances are those of the steps that the reader may see. It goes to
 *  whoever is to be told of a find on one of a step's questions (`toldOfFinds`), and to the member who did a step, but
 *  for one who chose to stop following every question of it that they may see; for a step in a project, to those who
 *  have joined it. It is told only to who may see both the step and the later look, is quieted by their own mute, and
 *  is no project's to set aside. It offers `judgeOutcome` on each step, and changes no outcome.
 *
 *  A Status item for each shared cost told (`SharedCost`), and for each message about one, to the owners of the
 *  projects told, but for the writer. It offers `writeToSharers`. */
// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
// canon:xenz0n — One date gives one reminder
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:0ffgc0 — Each member may stop following a question, or start following one
// canon:rj5yxh — Civicsmith sends no email
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const STEPS_ITEMS: readonly [
  ItemKind<StepOverdueCode>,
  ItemKind<StepReminderCode>,
  ItemKind<FoundLaterCode>,
  ItemKind<SharedCostCode>,
] = STEPS_ITEMSImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the step, or refuses. It answers at once,
 *  so that it may be asked within a transaction, and so leaves out whether the step waits, which `readStep` answers. */
export const stepOf: (
  steps: Steps,
  ctx: CallContext,
  id: unknown,
) => Outcome<Omit<StepListed, "waiting">, StepUnknown> = stepOfImpl;

/** What is left to do, on questions and in a project, of what the call may see: whether a step is planned or under way,
 *  and whether such a step waits for something (`StepListed`). */
export type WorkLeft = { readonly open: boolean; readonly awaited: boolean };
/** Takes the handle, the call's context, a project and the questions it draws on, and returns what is left, by which
 *  `slice/projects` shows once where the evidence stands when nothing is. A question the call may not see counts for
 *  nothing. */
export const workLeft: (
  steps: Steps,
  ctx: CallContext,
  project: Id<string>,
  questions: readonly Id<string>[],
) => Promise<WorkLeft> = workLeftImpl;

/** Takes the handle, the call's context and a question, and returns whether what is found for the question is told to
 *  the caller: `true` for a member, in their own session, who sees the question and follows it, by choice or by having
 *  joined a project that draws on it. It is asked by the package that raises a find, for the reader of the queue alone,
 *  so that nobody works out who follows. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:0ffgc0 — Each member may stop following a question, or start following one
export const toldOfFinds: (steps: Steps, ctx: CallContext, question: Id<string>) => boolean = toldOfFindsImpl;

/** The run is not one the step can be done in: it is over a question the step does not serve, or over a project where
 *  the step is another project's, or over the team's record alone, which serves no step. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunApart = "run_apart";
/** Takes the handle, the open transaction of the package that acts where it is in the meaning scope, or `null`, the
 *  context of the member's own act that starts a run, a step and the run, and makes the system the step's doer, in that
 *  run, starting it; or refuses. It is for `slice/assistant`. No look of the run is the step's by this alone: the
 *  assistant says which are (`recordRunLook`). */
// canon:ysgr1e — A member or the system may do a step, and its record says which
// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
export const handToRun: (
  steps: Steps,
  tx: Transaction | null,
  ctx: CallContext,
  step: Id<string>,
  run: CallerRun,
) => Outcome<StepId, StepUnknown | StepUnderWay | RunApart | NotASession | CapabilityMissing | PositionCode> =
  handToRunImpl;
/** The system never did the step in that run. */
export type RunNotDoing = "run_not_doing";
/** Takes the handle, the context of the assistant's call, or of the scheduler's for what a run asked for, a step, the
 *  run and a look the log holds under it, and records that the look was made for the step, where it stays whatever
 *  becomes of the run or the step; or refuses. It is for `slice/assistant`, which says it of each step a look was made
 *  for, and of no other step of the run; and of none asked for after a member took the step over. Given again it
 *  answers the same, so it is repeated after an interruption. A revisit the log only counted has no look to give.
 *  Whoever may not see the look in the log is not shown it on the step. It throws in a call made for a member who is
 *  away. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const recordRunLook: (
  steps: Steps,
  ctx: CallContext,
  step: Id<string>,
  run: RunId,
  look: LookId,
) => Outcome<StepLookId, StepUnknown | RunNotDoing | LookUnknown> = recordRunLookImpl;
/** How a run left the step it did: it did what it was asked; or something stopped it, a limit or a refusal, by its
 *  code. */
export type RunLeft = { readonly ended: true } | { readonly stopped: ForeignCode };
/** Takes the handle, a run that has ended and how, and ends each step the system was doing in it, or sets it aside with
 *  the code of what stopped it. It judges no outcome. A step a member has taken over since, and a run given again, are
 *  left as they stand. */
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
// canon:ysgr1e — A member or the system may do a step, and its record says which
export const runLeft: (steps: Steps, run: RunId, how: RunLeft) => void = runLeftImpl;

/** What brought something for a step, by the id its package keeps it under, which nothing else has: a run, or an entry of
 *  an action's correspondence. No read names it. */
export type BroughtBy = RunId | Id<string>;
/** Takes the handle, the context of the act that brought something in, a step somebody has started, what was brought and
 *  what brought it, and ties it as what that act made for the step; or refuses. Given again it ties nothing more, and
 *  answers the product as it stands, so it is repeated after an interruption. What is tied already keeps its ties, and
 *  has this act's beside them until the act is withdrawn (`productWithdrawn`). It is for `slice/assistant`, for what a
 *  run brought, and for `slice/action`, for what came back to a records request a step needed. It throws in a call made
 *  for a member who is away. */
// canon:5awp35 — Why a document is held is read from the record, never written separately
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const recordProduct: (
  steps: Steps,
  ctx: CallContext,
  step: Id<string>,
  product: Product,
  broughtBy: BroughtBy,
) => Promise<Outcome<ProductShown, StepUnknown | StepNotStarted | ProductUnknown>> = recordProductImpl;
/** Takes the handle, the context of the act that takes something back, a step, a product and what had brought it, as
 *  they were given to `recordProduct`, and withdraws that act's tie, as where a reply was recorded by mistake. It is for
 *  the package whose act tied it, and for no other.
 *
 *  The ties of other acts and of members stay as they are, and so does the product while there is one. With the last it
 *  leaves the step. The history says who withdrew the tie, `null` for the system, beside the act that had made it. The
 *  product itself stays in the record.
 *
 *  Neither a step that has ended nor a step or a product the call may no longer see is any hindrance. It answers nothing,
 *  and so tells of nothing: where there is no such step or no such tie, it changes nothing and is done, so it is
 *  repeated after an interruption. Recorded again afterwards, the product is tied anew. It throws in a call made for a
 *  member who is away. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const productWithdrawn: (
  steps: Steps,
  ctx: CallContext,
  step: Id<string>,
  product: Product,
  broughtBy: BroughtBy,
) => void = productWithdrawnImpl;

/** A position in the feed of what was done on steps. Positions only increase. */
export type StepPosition = Branded<number, "StepPosition">;
/** Something done on a step: what, by whom, `null` for the system; whether by a member's own act; when; how the step
 *  stands after it; the project the step was taken in, hidden or not, or `null`; and its questions. A step deleted is
 *  the last said of it. */
export type StepChanged = {
  readonly position: StepPosition;
  readonly step: StepId;
  readonly did: StepAct["did"] | "deleted";
  readonly by: Actor | null;
  readonly byMember: boolean;
  readonly at: Instant;
  readonly state: StepState;
  readonly project: Id<string> | null;
  readonly questions: readonly QuestionId[];
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was done since, in
 *  order, and `next`, the position to read after: the one given where nothing followed, so that the end is never read
 *  as the start. It is for `slice/projects`, which says when a project's work went quiet, and for whoever counts the
 *  weeks in which a project's members worked. Internal: it applies no sight, and names hidden projects; a project or a
 *  question purged since is named no more. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const stepsChangedAfter: (
  steps: Steps,
  after: StepPosition | null,
  limit: number,
) => { readonly changes: readonly StepChanged[]; readonly next: StepPosition | null } = stepsChangedAfterImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the steps something was
 *  expunged from while a litigation hold covered them, or could not be asked, in order, for the package that keeps the
 *  holds, which tells the hold's placer and the administrators; and `next`, the position to read after: the one given
 *  where nothing followed, so that the end is never read as the start. Where it was a proposal's words that went, `step`
 *  is `null`. `over` is what the hold was asked of, by which its placers are found: the project the step was placed in,
 *  or `null` for the whole store. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const stepsExpungedUnderHold: (
  steps: Steps,
  after: StepPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: StepPosition;
    readonly step: StepId | null;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: StepPosition | null;
} = stepsExpungedUnderHoldImpl;

// ---- the slots, and the readers others ask for ----

/** What steps asks of the package that keeps actions. `seen`: whether the call may see an action. `answered`: whether
 *  what the action asked for came, or `null` where that cannot be told; it is asked only of an action the call may see.
 *  `holdsDay`: whether an action the call may see holds that day for that step in its own clock. */
// canon:m3nb22 — A count is a disclosure
// canon:xenz0n — One date gives one reminder
// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export type ActionReader = {
  readonly seen: (ctx: CallContext, action: Id<string>) => boolean;
  readonly answered: (action: Id<string>) => boolean | null;
  readonly holdsDay: (ctx: CallContext, step: StepId, day: string) => boolean;
};
/** A reader of actions is already registered. */
export type ActionReaderRegistered = "action_reader_registered";
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, no step can be
 *  set to wait for an action, a wait for one set before is left out, and every step's day is its own to report. A
 *  reader that throws answers as one that cannot tell. */
// canon:xenz0n — One date gives one reminder
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const registerActionReader: (steps: Steps, reader: ActionReader) => Outcome<true, ActionReaderRegistered> =
  registerActionReaderImpl;

/** A reader of what work serves is already registered. */
export type StepOrderRegistered = "step_order_registered";
/** Takes the handle and the reader of what work over a question serves, the one `slice/inquiry` takes, and registers
 *  it; there is one. Until it is, what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerStepOrder: (steps: Steps, order: WorkOrder) => Outcome<true, StepOrderRegistered> =
  registerStepOrderImpl;

/** Takes the handle, and returns whether a call may see a step, as steps registers it with the log of looks for the
 *  authority `step`. The composition root gives it to any other package that keeps something under a step. */
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export const stepReader: (steps: Steps) => ActReader = stepReaderImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the steps seen by somebody outside those projects to which a member tied one of
 *  the documents, or a piece of one, by hand, as what helped them, for as long as one such tie stands. A tie that an act
 *  made says where the document came from, and rests on nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader: (steps: Steps) => RestingReader = restingReaderImpl;

/** Takes the handle, and returns the steps lane of the timeline (`registerTimelineSource`, under the name `steps`): for
 *  entities, each start and end of a step on a question about one of them, on its local day, among what the team did,
 *  under the call's own sight. It cites nothing. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
export const stepTimeline: (steps: Steps) => TimelineSource = stepTimelineImpl;
