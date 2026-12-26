// The contract of `slice/plans`: a team's working material for deciding what to do about its matters. A plan holds the
// matters it is about, suspected or determined, and what the team wants of each; the options, proposed or written, and
// which were chosen, declined or done; the scenarios that lay the chosen ones out in phases, with checkpoints a member
// judges; and how the work is kept going: its reviews, preparation, comments and reports.
//
// A plan decides nothing and does nothing by itself. Choosing, starting, judging and closing are members' acts; what an
// option starts is `slice/action`'s, and a plan never moves an escalation. The machine marks an option whose premise or
// date changed, and proposes. Nothing here holds a cost, an assignee, hours, a priority or a score, and nothing here is
// ever published. It lives in the meaning scope.
//
// A plan may name a project as its focus, and is then seen by those who may see that project's thinking; one that names
// none, by every member. To any other call it answers exactly as one that does not exist, and no list, count or refusal
// turns on it. Whoever sees a plan and may not see something it names is told that something is withheld, and not what
// or how many: a matter, a mark, an act or a note on such a thing is left out whole, and its id wherever it would
// stand; and whatever is worked out over the matters counts those the call may see, so two members can read it
// differently. A reminder is seen by the member who asked for it alone.

import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
  KindOfWork,
  NotASession,
  PositionCode,
  PositionReader,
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
  RunId,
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
  Acceptance,
  DraftMark,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  ActionAsked,
  ActionId,
  Actions,
  ActionUnknown,
  Addressee,
  AddresseeAsked,
  AddresseeRefused,
  DayMalformed,
  DemandKindUnlisted,
  EntryId,
  EntryUnknown,
  NothingThere,
  PositionMalformed,
  RegistrationRefused,
  SlotFilled,
  StatedRefused,
  TextMalformed,
  TooMany,
  Wording,
} from "@civicsmith/slice-action";
import type {
  ActionDates,
  BasisMalformed,
  ClockBasis,
  ClockId,
  ProposalUnknown,
  ReplyFollower,
} from "@civicsmith/slice-action-dates";
import type { ActEstimate } from "@civicsmith/slice-ai-use";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import type {
  DeterminationId,
  Determinations,
  DeterminationUnknown,
  NormOutcome,
  RestsOn,
  Standing,
} from "@civicsmith/slice-determinations";
import type { EscalationId, EscalationState, Escalations, Stage } from "@civicsmith/slice-escalation";
import type { Filings } from "@civicsmith/slice-filings";
import type { TeamText } from "@civicsmith/slice-find";
import type { Following } from "@civicsmith/slice-following";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { Inquiries, QuestionId, QuestionState, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { LitigationHoldId, LitigationHolds, RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { ProjectJournal } from "@civicsmith/slice-project-journal";
import type { DemandKindReader, OpenedReader, ProjectStances } from "@civicsmith/slice-project-stances";
import type { MarkableReader, PlanReader, WatchLinkId } from "@civicsmith/slice-watches";
import type { DueDate, RuleUnknown, VenueUnknown } from "@civicsmith/substrate-calendar";
import type { AsJson, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId, Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type {
  Obligations,
  ObligationUnknown,
  OccurrenceState,
  OccurrenceUnknown,
} from "@civicsmith/substrate-obligations";
import type { EventUnknown, Time } from "@civicsmith/substrate-time";

// ---- binding ----

/** What plans declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Plans, options, scenarios, reviews, comments and reports are exported, marked with their project;
 *  reminders and proposals not yet taken up never are. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export declare const PLANS_PACKAGE: PackageDeclaration<MeaningScope>;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const PLANS_READINGS: OwnerReadings;

/** A plan's id kind: prefix `PLAN`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const PLAN_ID: IdKind<"PLAN">;
/** A plan's id. */
export type PlanId = Id<"PLAN">;
/** The id kind of one matter of one plan: prefix `MATTER`, opaque. It is registered with the record as a kind of row,
 *  seen as its plan is, so that a reply may be linked to the matter that arose from it. */
// canon:0pn2qs — Matter
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:dcw5xt — An id carries no count and is never issued again
export declare const MATTER_ID: IdKind<"MATTER">;
/** The id of a matter of a plan. */
export type MatterId = Id<"MATTER">;
/** An option's id kind: prefix `OPTION`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const OPTION_ID: IdKind<"OPTION">;
/** An option's id. */
export type OptionId = Id<"OPTION">;
/** A scenario's id kind: prefix `SCEN`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const SCENARIO_ID: IdKind<"SCEN">;
/** A scenario's id. */
export type ScenarioId = Id<"SCEN">;

/** Whether a plan is open, paused or closed. */
// canon:wv4anf — An action plan's states
export type PlanState = "open" | "paused" | "closed";
/** A plan's bundle type, with those states: between `open` and `paused` either way, and from either to `closed`, which
 *  is the end. */
// canon:wv4anf — An action plan's states
export declare const PLAN_TYPES: readonly BundleType[];
/** What of a plan a search of the team's texts may find (`registerTeamText`): its title, what is wanted of its matters,
 *  its options and its scenarios' names. What is wanted of a matter is found by those alone who may see the matter. A
 *  comment, a review and a report are read on the plan's page alone. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export declare const PLAN_TEAM_TEXTS: readonly TeamText[];

/** Answers whether a finding a determination rests on falls short of the evidence bar of a project, `false` where the
 *  project declares none, and `null` where the finding's strength or the bar can't be read in the call. The composition
 *  root makes it from the packages that keep findings and the bar of `slice/project-stances`. */
// canon:mfsxfm — Action plan
export type ShortReader = (ctx: CallContext, project: Id<string>, finding: RestsOn) => boolean | null;
/** Answers the versions of the instructions a run was told, in turn, or `null` for no such run. The composition root
 *  gives `slice/assistant`'s `runInstructions`. It asks no caller: plans keeps the answer with what the run proposed. */
// canon:mfsxfm — Action plan
export type InstructionsReader = (run: RunId) => readonly string[] | null;

/** Plans' handle, given by the composition root to the packages that fill their slots with it. */
export type Plans = Branded<object, "Plans">;

/** What plans is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound with
 *  `PLAN_WORK`, and items, bound with `PLAN_ITEMS`; the handles it reads by; the active
 *  profiles read as one; authority's readers; the two readers above; the kinds of lawful demand; the zone a plan's
 *  days are read in; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PlansStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly escalations: Escalations;
  readonly filings: Filings;
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly journal: ProjectJournal;
  readonly following: Following;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly time: Time;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly short: ShortReader;
  readonly instructions: InstructionsReader;
  readonly demandKinds: DemandKindReader;
  readonly zone: () => string | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What plans registers with the scheduler. For each reply recorded, it reads again every open or paused plan of the
 *  same project and of the projects linked to it by a reply, and marks what changed (`PlanMark`); and it notes since
 *  when every promise a matter rests on has been met (`substrate/obligations`' `everyDutyMet`), for `planReader`. A
 *  reply on an action of no project reaches the plan that action came from, and those of no project that share a matter
 *  with it. Where a date an option hangs on now stands on its action's clock too, it moves each reminder asked for on
 *  the option to that entry (`slice/action-dates`' `takeReminder`), so that one date holds one reminder, in one place.
 *  It changes no option, scenario, judgment or start, asks no AI and no outside host, takes a bounded batch a firing,
 *  writes what it found before it moves its position, marks nothing twice on a second run, and wants no wake with
 *  nothing to read. What has waited longer than a whole cadence goes first. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
// canon:xenz0n — One date gives one reminder
export type PlansConsumer = "plan-reexamination";

/** Takes what plans is given; registers with the record its type, its kind of row, its citing of the questions and
 *  determinations it is about, so that whatever moves one flags the plan, and the project each plan names as the reader
 *  of its focus; registers its consumer and its producer of items; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and, for a plan of a project, has joined it. */
// canon:6yerxn — A member takes every act that commits the team
// canon:ep10xh — A plan is the team's, never a person's, and may name a project as its focus
export declare const startPlans: (
  start: PlansStart,
) => Outcome<
  Plans,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const PLANS_PAGE_MAX: 200;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type PlansPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The most one plan holds of each: matters; dates of one option; phases of one scenario; days from a phase's start to
 *  its checkpoint; and the longest texts, in characters: a title or an option's summary; a reason, a condition, a
 *  comment or what is wanted; an option's detail, what a review decided, a closing note or a report. A plan holds any
 *  number of options and scenarios. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
export declare const PLAN_MAX: {
  readonly matters: 50;
  readonly dates: 20;
  readonly phases: 50;
  readonly checkpointDays: 3650;
  readonly title: 200;
  readonly note: 2000;
  readonly long: 8000;
};

/** The id of one act on a plan, opaque. Everything a member wrote was written by an act, and is named by it. */
export type PlanActId = Branded<string, "PlanActId">;
/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the draft's mark. */
export type Written = {
  readonly act: PlanActId;
  readonly words: string | null;
  readonly drafted: DraftMark | null;
};

/** No plan has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PlanUnknown = "plan_unknown";
/** The plan is closed, and stays as it was closed. */
// canon:wv4anf — An action plan's states
export type PlanClosed = "plan_closed";
/** How a plan read when a member looked at it, opaque; given back with an act that puts something in the place of what
 *  stood. */
// canon:343836 — A write over a stale base is never silently applied
export type PlanSeen = Branded<string, "PlanSeen">;
/** What the act would change was changed since the member read it. Nothing is written: they read it again. An act that
 *  only adds asks nothing of this. */
// canon:343836 — A write over a stale base is never silently applied
export type PlanMoved = "plan_moved";
/** A reason is wanted and none is given. */
export type ReasonMissing = "reason_missing";
/** What a refusal to open a plan begins with. */
type OpenRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;
/** What a refusal of any act on a plan begins with. */
type ActRefused = OpenRefused | PlanUnknown | PlanClosed;

// ---- matters ----

/** What a plan is to address, unchecked: something suspected, by its question, and whether the member takes it for a
 *  possible infraction; or one outcome of a determination, by its norm; and the reply it arose from, or `null`. */
// canon:0pn2qs — Matter
// canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export type MatterAsked = {
  readonly about:
    | { readonly question: string; readonly infraction: boolean }
    | { readonly determination: string; readonly norm: string; readonly portion: string | null };
  readonly arose: string | null;
};
/** The question was set aside or divided, or the determination was superseded: the matter is no longer one to plan for.
 *  A question somebody concluded is one still, suspected until a member determines. */
// canon:0pn2qs — Matter
// canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
export type MatterNotLive = "matter_not_live";
/** Another plan of the same project, open or paused, has the matter; the items name it. A plan of another project may
 *  have it too. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
export type MatterPlanned = "matter_planned";
/** The determination has no outcome for that norm. */
export type OutcomeUnknown = "outcome_unknown";
/** No matter is named, or one is named twice. */
export type MattersMalformed = "matters_malformed";
/** Why a matter is refused; the detail names it. */
export type MatterRefused =
  | MattersMalformed
  | QuestionUnknown
  | DeterminationUnknown
  | OutcomeUnknown
  | EntryUnknown
  | MatterNotLive
  | MatterPlanned
  | TooMany;
/** No such matter is of the plan, or the call may not see it; the two answer alike. */
export type MatterUnknown = "matter_unknown";

/** Where a matter stands, plainly: the last of these that fits, never a share or a mark. `nothing_yet`; `documented`,
 *  an account of it was approved; `fix_offered`, a notice of the chance to fix was sent; `acting`, something else was
 *  sent under an action of the plan; `stopped`, its escalation was stopped; `fixed`, a cure stands; `ended`, its
 *  escalation ended. An account whose approval was taken back is no account. */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export type MatterStands = "nothing_yet" | "documented" | "fix_offered" | "acting" | "stopped" | "fixed" | "ended";
/** How well a matter is borne out: `hypothetical`, only suspected, whoever concluded its question; `established`,
 *  determined; `short`, determined on a finding below the evidence bar of the plan's project; or `undetermined`, where
 *  that can't be told, as while a finding is withheld from the call. A plan of no project has no bar to be short of. */
// canon:mfsxfm — Action plan
// canon:8ghvb1 — Undetermined is a first-class answer
export type MatterSupport = "established" | "short" | "undetermined" | "hypothetical";
/** What the plan offers for a matter that may be an infraction, worked out at each read, never kept and never
 *  withdrawn: to document it, first and as the default; and the chance to fix, before anything else and again after
 *  each later step, `after` being the last of those, `null` for none; and recognition, once it is fixed. An option
 *  written from one names it. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:38x8md — The chance to fix is offered before any other step and after each later one, and never withdrawn
// canon:bgzrrs — When the violating party fixes the act, recognition is offered
export type StandingOffer =
  | { readonly offer: "document" }
  | { readonly offer: "chance_to_fix"; readonly after: Instant | null }
  | { readonly offer: "recognition" };
/** A matter as it is read. Suspected: its question, where that stands, and whether the plan's project concluded it, or
 *  the team did outside any project, which is not yet a determination; and the determinations of the same act made
 *  since. Determined: which, its norm, the outcome as it reads now and how the determination stands. Then its support;
 *  whether it may be an infraction, on which what is offered turns: of a suspected one, what a member said; of a
 *  determined one, that a member found the norm broken or the outcome unclear, though the determination read
 *  undetermined since. Then whether it is still one to plan for; what the team wants of it, or `null`; where it stands;
 *  what is offered; its escalation, `null` for none that the call may see; the reply it arose from, likewise; and who
 *  added it. One whose question or determination the call may not see is left out whole, and the plan says that
 *  something is withheld. */
// canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:99rc80 — How the parts of Action connect
// canon:m3nb22 — A count is a disclosure
export type MatterShown = {
  readonly matter: MatterId;
  readonly about:
    | {
        readonly question: QuestionId;
        readonly state: QuestionState;
        readonly concluded: boolean;
        readonly determinedSince: readonly DeterminationId[];
      }
    | {
        readonly determination: DeterminationId;
        readonly norm: NormId;
        readonly portion: PortionPath | null;
        readonly outcome: NormOutcome | "undetermined";
        readonly standing: Standing;
      };
  readonly support: MatterSupport;
  readonly infraction: boolean;
  readonly live: boolean;
  readonly wants: Written | null;
  readonly stands: MatterStands;
  readonly offers: readonly StandingOffer[];
  readonly escalation: {
    readonly escalation: EscalationId;
    readonly stage: Stage;
    readonly state: EscalationState;
  } | null;
  readonly arose: EntryId | null;
  readonly by: Actor;
  readonly at: Instant;
};

// ---- a plan as a whole ----

/** Takes a project or `null` for none, a title and what the plan is about, and opens it. It may be opened as soon as a
 *  question is, before anything is published or determined, and for a compliant or unclear determination too. A matter
 *  that arose from a reply is linked with it, both ways, in the same commit. Rung: reversible. */
// canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
// canon:ep10xh — A plan is the team's, never a person's, and may name a project as its focus
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export declare const openPlan: Op<
  { readonly project: string | null; readonly title: Wording; readonly matters: readonly MatterAsked[] },
  { readonly plan: PlanShown },
  OpenRefused | MatterRefused,
  "authored"
>;
/** One thing changed about a plan: its title; a matter added; one taken off, which keeps the options that serve it;
 *  whether a suspected one may be an infraction; what the team wants of one, `null` for nothing said; the rhythm by
 *  which it is reviewed, as a rule of recurrence and its first day, `null` for none; or that it is paused, with a day
 *  to look again or `null`, or goes on. While it is paused what it set running continues, and its own checkpoints and
 *  reviews are not due. */
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:wv4anf — An action plan's states
export type PlanChange =
  | { readonly set: "title"; readonly title: Wording }
  | { readonly set: "matter_added"; readonly matter: MatterAsked }
  | { readonly set: "matter_removed"; readonly matter: string }
  | { readonly set: "infraction"; readonly matter: string; readonly infraction: boolean }
  | { readonly set: "wants"; readonly matter: string; readonly wants: Wording | null }
  | { readonly set: "rhythm"; readonly rhythm: { readonly rule: string; readonly from: string } | null }
  | { readonly set: "paused"; readonly lookAgain: string | null }
  | { readonly set: "resumed" };
/** The rhythm is no rule of recurrence that `found/civil-time` expands. */
export type RhythmMalformed = "rhythm_malformed";
/** The plan is paused already, or is not; or, to take up its day to look again, no such day is set. */
// canon:c9dcdt — State and its transitions are legal for the type
export type PauseNotSo = "pause_not_so";
/** The matter is determined, so its outcome says whether it may be an infraction, and no member's word does. */
export type OutcomeSays = "outcome_says";
/** Takes a plan, how it read, one change and why, which taking a matter off, pausing and resuming need, else `null`;
 *  and makes it, what stood before staying in the history. Rung: reasoned. */
// canon:wv4anf — An action plan's states
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
export declare const changePlan: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly change: PlanChange;
    readonly reason: Wording | null;
  },
  { readonly plan: PlanShown },
  | ActRefused
  | PlanMoved
  | ReasonMissing
  | MatterRefused
  | MatterUnknown
  | OutcomeSays
  | RhythmMalformed
  | PauseNotSo
  | DayMalformed,
  "authored"
>;
/** Takes a plan, how it read, why it is closed, and what the team would do differently or `null`, and closes it for
 *  good, keeping where it stands (`WhereItStands`) as it was at that moment, just as it was read. A plan never closes
 *  itself. Its actions, escalations and watches go on; whoever linked a watch is asked about it by `slice/following`.
 *  Rung: terminal. */
// canon:wv4anf — An action plan's states
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export declare const closePlan: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly reason: Wording;
    readonly differently: Wording | null;
  },
  { readonly plan: PlanShown },
  ActRefused | PlanMoved,
  "authored"
>;

// ---- options ----

/** The kinds of option, a closed list. */
// canon:agsbk4 — Option categories: mitigation, legal, awareness, journalistic, grassroots, other
export type OptionCategory = "mitigation" | "legal" | "awareness" | "journalistic" | "grassroots" | "other";
/** What an option states, unchecked: a summary; more, or `null`; its category; the matters of the plan it serves; whom
 *  it would address, `null` for something the team does itself; the dates it hangs on, each with its basis, which is
 *  never typed for a rule; for a legal one its risk, else `null`; whether it lobbies, `null` for no, and then the norm
 *  whose existing requirement it would restore or enforce, `null` for none named; and the standing offer it takes up,
 *  or `null`. Whether it lobbies is said by whoever writes or proposes it, and never judged from its words. */
// canon:d5dve9 — Option
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:01a54q — An action is addressed to a role, never to a private individual
export type OptionAsked = {
  readonly summary: Wording;
  readonly detail: Wording | null;
  readonly category: OptionCategory;
  readonly serves: readonly string[];
  readonly to: AddresseeAsked | null;
  readonly dates: readonly { readonly says: Wording; readonly basis: unknown }[];
  readonly tier: RiskTier | null;
  readonly lobbies: { readonly restores: string | null } | null;
  readonly takesUp: StandingOffer["offer"] | null;
};
/** A risk is given for an option that is not legal. */
export type TierNotForThis = "tier_not_for_this";
/** The option lobbies, and names no existing requirement it would restore or enforce. */
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export type RequirementMissing = "requirement_missing";
/** The matters it serves have no such offer. */
export type OfferUnknown = "offer_unknown";
/** Why what an option states is refused. */
export type OptionRefused =
  | MattersMalformed
  | MatterUnknown
  | AddresseeRefused
  | EntityUnknown
  | BasisMalformed
  | RuleUnknown
  | EventUnknown
  | VenueUnknown
  | TierNotForThis
  | RequirementMissing
  | NormUnknown
  | OfferUnknown
  | TooMany;
/** No such option is of the plan. */
export type OptionUnknown = "option_unknown";
/** The option was started, so what it states stands. */
export type OptionStarted = "option_started";
/** What the team does with an option: undecided; chosen; declined; done; or blocked. One nobody has decided is
 *  `open`. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
export type Disposition = "open" | "chosen" | "declined" | "done" | "blocked";
/** A date an option hangs on, as it is read: its key in the option; what is due; its basis, and the day worked out from
 *  it; the entry of the option's action, not yet settled and seen by the call, that falls due the same day, which is
 *  then the same date, the first stated where several do, or `null`; and the day the caller asked to be reminded of it,
 *  there or here, theirs alone, or `null`. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
// canon:xenz0n — One date gives one reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export type OptionDate = {
  readonly date: string;
  readonly says: Written;
  readonly basis: AsJson<ClockBasis>;
  readonly due: AsJson<DueDate>;
  readonly onClock: ClockId | null;
  readonly reminder: string | null;
};
/** Where an option came from: a member; or a proposal of the assistant's, with its run, the versions of the
 *  instructions that run was told, `null` where they could not be read when it proposed, who adopted it and when. The
 *  run and its instructions are kept here, for whoever reads the plan and may not read the run. That one is shown as
 *  the machine's for as long as the plan is read, and nothing that follows from it says so. */
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
export type OptionOrigin =
  | { readonly from: "member" }
  | {
      readonly from: "assistant";
      readonly proposal: WorkProposalId;
      readonly run: RunId | null;
      readonly instructions: readonly string[] | null;
      readonly adoptedBy: Actor;
      readonly adoptedAt: Instant;
    };
/** How what an option rests on stands: the weakest support among the matters it serves that are live and that the call
 *  may see, `hypothetical` the weakest, then `undetermined`, then `short`; or that there is none such. A hunch or a
 *  declared lens is never among it. */
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export type OptionSupport = MatterSupport | "none_live";
/** An option as it is read: what it states; its support; what became of it, with who, when and why; where it came from;
 *  the action it started, or `null`; the marks on it that nobody has decided on since; its preparation; and who wrote
 *  it. A legal one whose risk nobody stated reads `undetermined`. */
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
export type OptionShown = {
  readonly option: OptionId;
  readonly summary: Written;
  readonly detail: Written | null;
  readonly category: OptionCategory;
  readonly serves: readonly MatterId[];
  readonly to: Addressee | null;
  readonly dates: readonly OptionDate[];
  readonly tier: RiskTier | null;
  readonly lobbies: { readonly restores: NormId } | null;
  readonly takesUp: StandingOffer["offer"] | null;
  readonly support: OptionSupport;
  readonly disposition: Disposition;
  readonly decided: { readonly by: Actor; readonly at: Instant; readonly why: Written | null } | null;
  readonly origin: OptionOrigin;
  readonly action: ActionId | null;
  readonly marks: readonly PlanMark[];
  readonly preparation: readonly Preparation[];
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes a plan, how it read, the option to write again or `null` for a new one, what it states, and why, which
 *  writing one again needs, else `null`; and keeps it, the earlier wording staying readable. A new one is undecided.
 *  One written again stays decided as it was, since writing it decides nothing, and its history says that its wording
 *  changed since. Rung: reversible. */
// canon:d5dve9 — Option
// canon:mqv3vn — What the team chose changes only by a member's act
export declare const writeOption: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly option: string | null;
    readonly states: OptionAsked;
    readonly reason: Wording | null;
  },
  { readonly option: OptionShown },
  ActRefused | PlanMoved | OptionUnknown | OptionStarted | ReasonMissing | OptionRefused,
  "authored"
>;
/** A day to be reminded is given for a date that is none of the option's, or while the option is not chosen or the
 *  plan is closed. To ask for none is refused for neither. */
export type ReminderRefused = "reminder_refused";
/** The date stands on the clock of the option's action (`OptionDate.onClock`), which the detail names, and a reminder
 *  of it is asked for there (`slice/action-dates`' `remindMe`). To ask for none here is not refused so. */
// canon:xenz0n — One date gives one reminder
export type DateOnClock = "date_on_clock";
/** Takes a plan, how it read, some of its options, what the team does with them, why, which declining and blocking
 *  need, else `null`; and for a choice the days the member asks to be reminded of its dates; and decides them all, or
 *  none. Rung: reasoned. */
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:6yerxn — A member takes every act that commits the team
export declare const decideOptions: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly options: readonly string[];
    readonly as: Disposition;
    readonly why: Wording | null;
    readonly remind: readonly { readonly option: string; readonly date: string; readonly on: string }[];
  },
  { readonly options: readonly OptionShown[] },
  ActRefused | PlanMoved | OptionUnknown | ReasonMissing | ReminderRefused | DateOnClock | DayMalformed,
  "authored"
>;
/** Takes an option's date, and the day the caller asks to be reminded of it, or `null` for none, in place of any they
 *  had; it answers a reminder that came too. A reminder is the member's own request and comes as they asked, though
 *  the option was decided otherwise since or the plan was closed: they take it off here, whatever became of either. Once
 *  the date stands on the action's clock its reminder is kept, answered and taken off there, one asked for here before
 *  moving with it (`PlansConsumer`). It needs no capability, and is told to nobody. On the ground of the caller's own
 *  settings. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:xenz0n — One date gives one reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export declare const remindMeOfOption: Op<
  { readonly plan: string; readonly option: string; readonly date: string; readonly on: string | null },
  { readonly date: OptionDate },
  ArgumentsMalformed | NotASession | PlanUnknown | OptionUnknown | ReminderRefused | DateOnClock | DayMalformed,
  "authored"
>;

/** The option is not chosen. */
export type OptionNotChosen = "option_not_chosen";
/** The option addresses nobody, so it starts no action: it is prepared, and marked done. */
export type OptionNotOutward = "option_not_outward";
/** The option serves a live matter, that the caller may see, that may be an infraction, nobody has begun to document
 *  it, and no reason is given for going first. It asks and never blocks: any words the member gives are taken, and
 *  nothing judges them. An option that takes up the offer to document is alone not asked; one that seeks evidence is.
 *  Documenting is begun once an account of the matter is drafted (`slice/filings`' `textsOfAction`), or an option that
 *  takes up that offer for it is started or done. */
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
export type DocumentingNotBegun = "documenting_not_begun";
/** Why an option is not started, beside what `slice/action` refuses. */
export type StartRefused = OptionUnknown | OptionNotChosen | OptionStarted | OptionNotOutward | DocumentingNotBegun;
/** Takes a chosen option, and answers what starting it would state, put together from the option for the member to
 *  complete: whom it speaks to and what it rests on, as far as the call may see; and every code by which the plan would
 *  refuse it. What the action itself would do and refuse is `slice/action-dates`' `beforeStarting`, given the same. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export declare const beforeStartingOption: Op<
  { readonly plan: string; readonly option: string },
  {
    readonly states: Pick<ActionAsked, "to" | "rests">;
    readonly refusedFor: readonly (StartRefused | PositionCode | PlanClosed)[];
  },
  ArgumentsMalformed | PlanUnknown | OptionUnknown,
  "look"
>;
/** Takes a chosen option, how the plan read, what its action states but for the project, which is the plan's, and why
 *  it goes before documenting the matter, or `null`; and starts it, once, in one commit with the option. The action
 *  shows the plan and the option, and never that the option was the assistant's. The dates the option hangs on are not
 *  yet on the action's clock: the answer gives them, each to be stated there by the member. No escalation is opened,
 *  moved or ended by it. Rung: reversible. */
// canon:99rc80 — How the parts of Action connect
// canon:e7erc9 — The plan never moves an escalation
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
export declare const startOption: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly option: string;
    readonly states: Omit<ActionAsked, "project">;
    readonly whyFirst: Wording | null;
  },
  { readonly action: ActionId; readonly dates: readonly OptionDate[] },
  ActRefused | PlanMoved | StartRefused | StatedRefused,
  "authored"
>;

/** A mark the machine puts on a plan after a reply, saying which reply: an option's date changed; what it rests on
 *  changed; a phase's start now holds; or the routes the profile's guide gives next after such a reply, in its order.
 *  It decides nothing. A call that may not see the reply is given no mark that came of it, on the plan, on an option or
 *  in the history. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PlanMark = {
  readonly because: EntryId;
  readonly at: Instant;
} & (
  | { readonly marks: "date_changed" | "premise_changed"; readonly option: OptionId }
  | { readonly marks: "phase_opened"; readonly scenario: ScenarioId; readonly phase: PhaseKey }
  | { readonly marks: "next_routes"; readonly routes: readonly string[] }
);

// ---- scenarios ----

/** A phase's key in its scenario, as the member's screen gave it, the same through every later version. */
export type PhaseKey = Branded<string, "PhaseKey">;
/** When a phase starts, unchecked: with the scenario; after another phase; on one judgment of another's checkpoint;
 *  once a matter of the plan reaches a stage of its escalation or is `acting`, `stopped`, `fixed` or `ended`; or once a
 *  duty's occurrence, `null` for the first since the phase could start, stands in a state, so that an answer that did
 *  not come opens the next step. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
export type PhaseStart =
  | { readonly on: "start" }
  | { readonly on: "after"; readonly phase: string }
  | { readonly on: "judged"; readonly phase: string; readonly met: boolean }
  | {
      readonly on: "matter";
      readonly matter: string;
      readonly reaches: Stage | Extract<MatterStands, "acting" | "stopped" | "fixed" | "ended">;
    }
  | {
      readonly on: "occurrence";
      readonly obligation: string;
      readonly occurrence: string | null;
      readonly state: Extract<OccurrenceState, "met" | "met_late" | "overdue" | "undetermined">;
    };
/** One phase, unchecked: its key; its name; the chosen options in it; when it starts; its checkpoint, so many days
 *  later, with its condition in words, or `null`; and whether it answers a hostile response: a refusal, obstruction or
 *  retaliation. */
// canon:ztvdcy — Scenario
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:dj0mga — Every plan is checked for a branch that answers a hostile response
export type PhaseAsked = {
  readonly key: string;
  readonly name: Wording;
  readonly options: readonly string[];
  readonly starts: PhaseStart;
  readonly checkpoint: { readonly afterDays: number; readonly condition: Wording } | null;
  readonly answersHostile: boolean;
};
/** A phase is not of that shape, two have one key, one names a phase or a judgment that is not there, or one could only
 *  start after itself; the detail names it. */
export type PhaseMalformed = "phase_malformed";
/** An option in a phase is not chosen. */
export type PhaseOptionNotChosen = "phase_option_not_chosen";
/** No such scenario is of the plan. */
export type ScenarioUnknown = "scenario_unknown";
/** Takes a plan, how it read, the scenario to lay out again or `null` for a new one, its name and phases; and keeps it,
 *  an earlier layout staying readable. A judgment stands on where its phase is still there and its checkpoint's
 *  condition is word for word the one judged; any other stays with the earlier layout, and its checkpoint is to be
 *  judged anew. Rung: reversible. */
// canon:ztvdcy — Scenario
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
export declare const layOutScenario: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly scenario: string | null;
    readonly name: Wording;
    readonly phases: readonly PhaseAsked[];
  },
  { readonly scenario: ScenarioShown },
  | ActRefused
  | PlanMoved
  | ScenarioUnknown
  | PhaseMalformed
  | PhaseOptionNotChosen
  | MatterUnknown
  | ObligationUnknown
  | OccurrenceUnknown
  | TooMany,
  "authored"
>;
/** The scenario is set aside already, or is not. */
export type AsideNotSo = "aside_not_so";
/** Takes a scenario, whether it is set aside or restored, and why. One set aside is kept whole, and its checkpoints are
 *  not due. Rung: reasoned. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
export declare const setScenarioAside: Op<
  { readonly plan: string; readonly scenario: string; readonly aside: boolean; readonly reason: Wording },
  { readonly scenario: ScenarioShown },
  ActRefused | ScenarioUnknown | AsideNotSo,
  "authored"
>;
/** The scenario has no such phase, or it has no checkpoint. */
export type CheckpointUnknown = "checkpoint_unknown";
/** The phase has not started, or its checkpoint's day has not come. */
export type CheckpointNotDue = "checkpoint_not_due";
/** Takes a phase's checkpoint, how the plan read, whether the member judges its condition met, and a note, `null` for
 *  none, which judging it again needs; and records that. A later judgment stands in place of an earlier, which stays in
 *  the history: what hangs on it starts by the one that stands, and what a member already did stays done. The
 *  condition is words, and only a member judges it; one not met says nothing of any public body. Rung: reversible. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:6yerxn — A member takes every act that commits the team
export declare const judgeCheckpoint: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly scenario: string;
    readonly phase: string;
    readonly met: boolean;
    readonly note: Wording | null;
  },
  { readonly scenario: ScenarioShown },
  ActRefused | PlanMoved | ScenarioUnknown | CheckpointUnknown | CheckpointNotDue | ReasonMissing,
  "authored"
>;
/** A scenario as it is read: each phase with what its start hangs on, `null` where that is something the call may not
 *  see; whether that holds, `undetermined` where it can't be told or is withheld, worked out at each read; the day it
 *  started; its checkpoint's day and the judgment, or `null`; and whether it is set aside, with why. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:8ghvb1 — Undetermined is a first-class answer
export type ScenarioShown = {
  readonly scenario: ScenarioId;
  readonly name: Written;
  readonly phases: readonly {
    readonly key: PhaseKey;
    readonly name: Written;
    readonly options: readonly OptionId[];
    readonly starts: PhaseStart | null;
    readonly started: boolean | "undetermined";
    readonly on: string | null;
    readonly checkpoint: {
      readonly condition: Written;
      readonly day: string | null;
      readonly with: Actor | null;
      readonly judged: {
        readonly met: boolean;
        readonly note: Written | null;
        readonly by: Actor;
        readonly at: Instant;
      } | null;
    } | null;
    readonly answersHostile: boolean;
  }[];
  readonly aside: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** What the plan points out of itself, worked out at each read in the plan's local day, which informs and never
 *  refuses: an option's regulated date has passed, or falls before the phase that holds it can start; it serves only
 *  matters no longer live, or, while it addresses somebody, only suspected ones; it lobbies for a norm since
 *  superseded; a judgment leads nowhere; or a scenario that addresses somebody has no phase answering a hostile
 *  response. `undetermined` says that it can't be told: so read the checks over an option's matters wherever the plan
 *  withholds anything from the call, since one it may not see may read otherwise. One that lobbies for no existing
 *  requirement is refused as it is written, and so is never among these. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
// canon:dj0mga — Every plan is checked for a branch that answers a hostile response
// canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export type PlanCheck = { readonly stands: "holds" | "undetermined" } & (
  | {
      readonly check:
        | "date_passed"
        | "date_before_phase"
        | "matters_not_live"
        | "outward_on_suspected"
        | "restores_superseded";
      readonly option: OptionId;
    }
  | { readonly check: "judgment_leads_nowhere"; readonly scenario: ScenarioId; readonly phase: PhaseKey }
  | { readonly check: "no_answer_to_hostility"; readonly scenario: ScenarioId }
);

// ---- keeping it going ----

/** Something an option needs prepared: its id; the option; what; who took it up, with the day they set themselves or
 *  `null`; and whether it is done or no longer needed. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export type Preparation = {
  readonly item: PlanActId;
  readonly option: OptionId;
  readonly says: Written;
  readonly with: { readonly member: Actor; readonly by: string | null } | null;
  readonly stands: "wanted" | "done" | "dropped";
  readonly by: Actor;
  readonly at: Instant;
};
/** No such item is of the plan. */
export type PreparationUnknown = "preparation_unknown";
/** Takes an option, and what it needs prepared, and lists it; or an item, and how it stands now. Rung: reversible. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export declare const prepareOption: Op<
  { readonly plan: string } & (
    | { readonly option: string; readonly says: Wording }
    | { readonly item: string; readonly stands: Preparation["stands"] }
  ),
  { readonly preparation: Preparation },
  ActRefused | OptionUnknown | PreparationUnknown,
  "authored"
>;
/** Takes an item of preparation, a phase's checkpoint, before its day too, the plan's reviews or a paused plan's day
 *  to look again, and a day the caller sets themselves for preparation, else `null`; and routes what it asks for to
 *  the caller from now on. Each takes up for themselves: nobody can put another down. A dated entry of an action is
 *  taken up by becoming its contact (`slice/action`), and a proposed stage by `slice/escalation`'s own act. Rung:
 *  reversible. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// canon:nvzgn2 — The plan holds no costs, assignees or hours; it is not a project-management system
export declare const takeUpItem: Op<
  {
    readonly plan: string;
    readonly item:
      | { readonly preparation: string }
      | { readonly scenario: string; readonly phase: string }
      | { readonly reviews: true }
      | { readonly lookAgain: true };
    readonly by: string | null;
  },
  { readonly taken: true },
  ActRefused | PreparationUnknown | ScenarioUnknown | CheckpointUnknown | PauseNotSo | DayMalformed,
  "authored"
>;

/** Takes a plan and what the members decided as they looked it over, and keeps it as a review of that moment. A review
 *  opens with what changed since the last: `planHistory` after that review's `historyAt`, or from the start where there
 *  is none. Rung: reversible. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export declare const recordReview: Op<
  { readonly plan: string; readonly decided: Wording },
  { readonly review: PlanNote },
  ActRefused,
  "authored"
>;
/** Takes a plan, what in it a comment is on or `null` for the whole, and the words, and keeps it. It is seen as the
 *  plan is, and is in nothing published. Rung: reversible. */
// canon:vgdj5n — Notes and comments inside a plan are never published
export declare const commentOnPlan: Op<
  {
    readonly plan: string;
    readonly on: { readonly option: string } | { readonly scenario: string } | { readonly matter: string } | null;
    readonly says: Wording;
  },
  { readonly comment: PlanNote },
  ActRefused | OptionUnknown | ScenarioUnknown | MatterUnknown,
  "authored"
>;
/** Takes a plan and a report of where it stands in the member's words, which may have begun as a draft of the
 *  assistant's, and keeps it with the plan. Nobody has to write one; it is never published, and holds no figure about a
 *  member. Rung: reversible. */
// canon:b63k4j — Status reports may be drafted from the record, and are never required and never published
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export declare const saveReport: Op<
  { readonly plan: string; readonly says: Wording },
  { readonly report: PlanNote },
  ActRefused,
  "authored"
>;
/** A review, a comment or a report as it is read: what it is on, `null` for the whole plan; its words; who wrote it,
 *  when; and for a review the position in the plan's history at which it was made, which `planHistory` reads on from,
 *  `null` for the others. */
export type PlanNote = {
  readonly is: "review" | "comment" | "report";
  readonly on: OptionId | ScenarioId | MatterId | null;
  readonly says: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly historyAt: string | null;
};
/** Takes a plan, whether its reviews, comments or reports, `null` for all, a position (or `null`) and a limit, and
 *  answers them, newest first. */
// canon:vgdj5n — Notes and comments inside a plan are never published
export declare const planNotes: Op<
  {
    readonly plan: string;
    readonly is: PlanNote["is"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanNote>,
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
>;

// ---- reading it ----

/** Where a plan stands, put together from the record with no words of the machine's: each matter with where it stands;
 *  each date awaited under its actions, with its basis, the earliest first; the checkpoints ahead; the litigation holds
 *  on its actions and project; the actions that went on the grounds of an override; the options declined and the
 *  scenarios set aside, whose reasons their reads give; its escalations; the watches it set running, with their last
 *  day, `null` where they can't be read; and whether anything is withheld. It rates nothing. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export type WhereItStands = {
  readonly asOf: Instant;
  readonly matters: readonly { readonly matter: MatterId; readonly stands: MatterStands }[];
  readonly waits: readonly {
    readonly clock: ClockId;
    readonly action: ActionId;
    readonly basis: AsJson<ClockBasis>;
    readonly due: AsJson<DueDate> | null;
  }[];
  readonly checkpoints: readonly {
    readonly scenario: ScenarioId;
    readonly phase: PhaseKey;
    readonly day: string | null;
  }[];
  readonly holds: readonly LitigationHoldId[];
  readonly overridden: readonly ActionId[];
  readonly declined: readonly OptionId[];
  readonly aside: readonly ScenarioId[];
  readonly escalations: readonly {
    readonly escalation: EscalationId;
    readonly stage: Stage;
    readonly state: EscalationState;
  }[];
  readonly watches: readonly { readonly link: WatchLinkId; readonly until: string | null }[] | null;
  readonly withheld: boolean;
};
/** A plan as it is listed: its id; its project, or `null`; its title and state; how many matters it has that the call
 *  may see; whether it rests on suspected matters alone, which is said at its head, `undetermined` where all that the
 *  call may see are and the plan withholds something from it; and, once closed, when, by whom, why, and what the team
 *  would do differently, which a run asked for options of the same project's later plan reads. */
// canon:ypnn56 — Action plan
// canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export type PlanListed = {
  readonly plan: PlanId;
  readonly project: Id<string> | null;
  readonly title: Written;
  readonly state: PlanState;
  readonly matters: number;
  readonly suspectedAlone: boolean | "undetermined";
  readonly closed: {
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
    readonly differently: Written | null;
  } | null;
  readonly by: Actor;
  readonly at: Instant;
};
/** What the active profiles hold of where a legal step is brought and who may help with one: the venues of their kinds
 *  of action, each with how it takes filings and its citation; and the legal organizations, with what each takes on.
 *  They are facts, in the profile's order, and recommend nobody. */
// canon:mfsxfm — Action plan
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type LegalBeside = {
  readonly venues: readonly {
    readonly kind: string;
    readonly name: string;
    readonly how: string;
    readonly citation: string;
  }[];
  readonly organizations: readonly {
    readonly name: string;
    readonly evaluates: readonly string[];
    readonly defends: boolean;
    readonly contacts: readonly { readonly how: string; readonly value: string }[];
    readonly citation: string;
  }[];
};
/** A plan as its page reads it: what a list shows; the kinds of work its project declares, which shape suggestions and
 *  nothing else; its matters; options; what stands beside the legal ones, `null` where there is none; scenarios;
 *  checks; the marks that are on no one option; its pause, with why, the day to look again and whoever that is with;
 *  its rhythm, with who set it and the next review's day; where it stood when it closed, or `null`; whether anything
 *  is withheld; and how it read. */
// canon:mfsxfm — Action plan
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
export type PlanShown = PlanListed & {
  readonly kindsOfWork: readonly KindOfWork[];
  readonly about: readonly MatterShown[];
  readonly options: readonly OptionShown[];
  readonly legal: LegalBeside | null;
  readonly scenarios: readonly ScenarioShown[];
  readonly checks: readonly PlanCheck[];
  readonly marks: readonly PlanMark[];
  readonly paused: {
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
    readonly lookAgain: string | null;
    readonly with: Actor | null;
  } | null;
  readonly rhythm: {
    readonly rule: string;
    readonly from: string;
    readonly by: Actor;
    readonly with: Actor | null;
    readonly next: string | null;
  } | null;
  readonly closing: WhereItStands | null;
  readonly withheld: boolean;
  readonly seen: PlanSeen;
};
/** Takes a plan and answers it whole, as far as the call may see. */
// canon:mfsxfm — Action plan
export declare const readPlan: Op<
  { readonly plan: string },
  { readonly plan: PlanShown },
  ArgumentsMalformed | PlanUnknown,
  "look"
>;
/** Takes a project, a question or determination it is about, and a state, each `null` for any, a position (or `null`)
 *  and a limit, and answers the plans the call may see, newest first. To list by something the call may not see answers
 *  none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export declare const plans: Op<
  {
    readonly project: string | null;
    readonly about: string | null;
    readonly state: PlanState | null;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;
/** Takes a plan, and answers where it stands now. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export declare const whereItStands: Op<
  { readonly plan: string },
  WhereItStands,
  ArgumentsMalformed | PlanUnknown,
  "look"
>;

/** One item of a plan's one line of time: what was done under it, a sending, a reply, silence recorded, or a move of an
 *  action or an escalation; or a day ahead, a date under an action, of the other side or the team's own, a phase's
 *  start, a checkpoint, a review, or a stage proposed. `when` is `null` where the day can't be told. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export type PlanMoment = {
  readonly when: string | null;
  readonly ahead: boolean;
  readonly is:
    | { readonly entry: EntryId; readonly action: ActionId }
    | { readonly clock: ClockId; readonly action: ActionId }
    | { readonly action: ActionId; readonly did: "started" | "ended" }
    | { readonly escalation: EscalationId; readonly stage: Stage; readonly proposed: boolean }
    | { readonly scenario: ScenarioId; readonly phase: PhaseKey; readonly at: "start" | "checkpoint" }
    | { readonly review: true };
};
/** Takes a plan, whether only what is ahead, a position (or `null`) and a limit, and answers its line of time: the days
 *  ahead soonest first, or everything oldest first. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export declare const planTimeline: Op<
  {
    readonly plan: string;
    readonly ahead: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanMoment>,
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
>;
/** One act in a plan's history: its id; what was done; what it concerns, or `null`; whether it chose, declined or
 *  changed course; by whom, `null` for a mark of the machine's; when; and the words given for it, or `null`. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type PlanAct = {
  readonly act: PlanActId;
  readonly did:
    | "opened"
    | PlanChange["set"]
    | "option_written"
    | "option_adopted"
    | "option_decided"
    | "option_started"
    | "scenario_laid_out"
    | "scenario_aside"
    | "scenario_restored"
    | "checkpoint_judged"
    | "preparation"
    | "taken_up"
    | "marked"
    | "reviewed"
    | "closed"
    | "expunged";
  readonly on: MatterId | OptionId | ScenarioId | ActionId | null;
  readonly decision: boolean;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly wrote: Written | null;
};
/** Takes a plan, whether only its decisions, which make its log of them, a position (or `null`) and a limit, and
 *  answers what was done to it, oldest first. A reminder is no act on it. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export declare const planHistory: Op<
  {
    readonly plan: string;
    readonly decisions: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanAct>,
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
>;

// ---- options proposed ----

/** An option proposed for a plan: what it would state, in plain words; why; and what of the record it was reasoned
 *  from, by ids: a question, a determination, a norm, a consequence, or one of the project's earlier plans. */
// canon:t5hfra — Suggested options come from reasoning over the matter, the profile's routes and the team's earlier plans; there is no fixed catalog
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
export type OptionProposal = {
  readonly plan: string;
  readonly states: Omit<OptionAsked, "summary" | "detail" | "dates"> & {
    readonly summary: string;
    readonly detail: string | null;
    readonly dates: readonly { readonly says: string; readonly basis: AsJson<ClockBasis> }[];
  };
  readonly why: string;
  readonly from: readonly string[];
};
/** The proposal rests on nothing named, or on something that is not held or the call may not see. */
export type SupportUnknown = "support_unknown";
/** What the proposal rests on includes a hunch or a declared lens, which support no option. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
export type SupportIsHunch = "support_is_hunch";
/** The kind of work by which a member has options looked for, one plan at a time: the plan; and the reply whose recording
 *  asked for it, by its action and its entry, or `null`. Whoever does the work reads that reply first, whether or not
 *  the plan is marked yet, and it stays with the request, and so with the run that takes it. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export declare const PLAN_WORK: WorkKind<
  { readonly plan: string; readonly reply: { readonly action: string; readonly entry: string } | null },
  OptionProposal
>;
/** Takes one plan, and asks for options: the request goes to the member, who may do it or hand it to the assistant by
 *  starting a run. It names no reply: the plan's marks name those that came. Beside this act, recording a reply alone
 *  starts one (`replyFollower`). Rung: reversible. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const askForOptions: Op<
  { readonly plan: string },
  { readonly request: string },
  ActRefused | ForeignCode,
  "authored"
>;
/** The owner of the account that would pay has not switched on starting runs as a reply is recorded, as none is until
 *  they do. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type ReplyRunsOff = "reply_runs_off";
/** A run for options for the plan has begun, whoever started it and however, and has not ended. One that still waits for
 *  its member to accept what it would take has not begun. */
export type RunGoing = "run_going";
/** Takes an action the caller could record a reply to, and answers what doing so would start: the plans for which a run
 *  for options would be started, in turn, and what those runs are estimated to take on the account that would pay; or,
 *  with no plan, why none would, for the first of them where the reasons differ, `null` where no plan is concerned or
 *  nothing starts such runs yet. The screen on which a reply is recorded shows it first. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export declare const beforeReply: Op<
  { readonly action: string },
  | { readonly plans: readonly PlanId[]; readonly takes: AsJson<ActEstimate> }
  | { readonly plans: readonly []; readonly none: ReplyRunsOff | RunGoing | ForeignCode | null },
  ArgumentsMalformed | ActionUnknown,
  "look"
>;
/** What recording a reply came to for one plan: the run it started; or that the run was refused, with why and the
 *  request that stays with the member; or why none was asked for. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export type ReplyRun = { readonly plan: PlanId } & (
  | { readonly run: RunId }
  | { readonly request: WorkRequestId; readonly refused: RunGoing | ForeignCode }
  | { readonly notAsked: RunGoing | ForeignCode }
);
/** Takes a reply the caller recorded, and answers what it came to for each plan it reached that they could ask options
 *  for, in turn: the receipt, which the screen shows as soon as the reply is recorded. It answers none where such runs
 *  are off, as `beforeReply` said, and to anybody but the member who recorded it. What a run cost is read on the run. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export declare const startedByReply: Op<
  { readonly entry: string },
  { readonly plans: readonly ReplyRun[] },
  ArgumentsMalformed | EntryUnknown,
  "look"
>;
/** Takes an option proposed for an open plan and holds it apart, labeled the machine's where the assistant sent it,
 *  with its run. It is no option until a member adopts it, and nothing here drafts a letter. Admitted to a member's
 *  session and to the assistant. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:px4gjz — In a planning run the assistant drafts no letter
// canon:9m5wf6 — Civicsmith's outputs never take or propose a policy position or a position on a vote
export declare const proposeOption: Op<
  Proposed<OptionProposal>,
  ProposalHeld,
  ArgumentsMalformed | PlanUnknown | PlanClosed | TextMalformed | OptionRefused | SupportUnknown | SupportIsHunch,
  "propose"
>;
/** A proposed option as a member reads it: the proposal; the run it came from, `null` for a member's, with the
 *  versions of the instructions it was told, `null` where they could not be read; whether it is the machine's; and
 *  what became of it, `null` while nobody has decided. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
export type OptionProposed = {
  readonly proposal: WorkProposalId;
  readonly states: OptionProposal;
  readonly run: RunId | null;
  readonly instructions: readonly string[] | null;
  readonly machine: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly became: { readonly option: OptionId } | "set_aside" | null;
};
/** Takes a plan and a run, or `null` for the latest and for what members proposed, and answers every proposal of it,
 *  none cut off, in the order sent, which for a run is strongest first and is the only sign of strength. One that
 *  names something the call may not see is left out, and `withheld` says that one is. With them, every run that
 *  proposed for the plan something the call may see, the latest first, so that no earlier one's proposals are lost to
 *  view. */
// canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
// canon:ne30sk — Relevance is published as an order, never as a score
export declare const optionProposals: Op<
  { readonly plan: string; readonly run: string | null },
  {
    readonly proposals: readonly OptionProposed[];
    readonly runs: readonly { readonly run: RunId; readonly at: Instant }[];
    readonly withheld: boolean;
  },
  ArgumentsMalformed | PlanUnknown,
  "look"
>;
/** Takes a proposal and how it is taken up, and makes it an option of the plan, undecided, keeping where it came from.
 *  Rung: reversible. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export declare const adoptOption: Op<
  Acceptance<OptionProposal>,
  { readonly option: OptionShown },
  ActRefused | ProposalUnknown | OptionRefused,
  "authored"
>;
/** Takes a proposal and why, or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export declare const setOptionProposalAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ProposalUnknown,
  "authored"
>;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, or a proposal held apart, the ground and why, and removes those words for
 *  good wherever they stand here, a closing summary among them, leaving a tombstone. Who did what and when stays. While
 *  a litigation hold covers the plan's project, or for a plan of no project while any stands in the team, the
 *  confidential ground waits, and the other three go on. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const expungeFromPlan: Op<
  {
    readonly what: readonly ({ readonly act: string } | { readonly proposal: string })[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  OpenRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
>;

// ---- what members are told ----

/** What an item about a day of the plan's own says: that a checkpoint is to be judged; a review is due; a paused plan
 *  was to be looked at again; or an item of preparation reached the day its member set. */
export type PlanDueCode = "checkpoint_due" | "review_due" | "look_again" | "preparation_due";
/** What an item about a reminder says: that it is the one the member asked for. */
export type OptionReminderCode = "reminder";
/** What an item after a reply says: that the plan was marked. */
export type PlanMarkedCode = "marked_after_reply";
/** What an item about a member who left says: that days of the plan were theirs to be told of, or milestones of the
 *  project. */
export type PlanMemberLeftCode = "plan_days_of_one_who_left" | "milestones_of_one_who_left";
/** The kinds of item plans puts before members, for the composition root to bind to the catalog. Each is seen only by
 *  who may see the plan, and nothing is sent outside the queue.
 *
 *  A To-do for each day of an open plan's own that has come, once: a checkpoint, a review or an item of preparation,
 *  to whoever took it up, else to whoever laid it out or set it; and for a paused plan its day to look again, to
 *  whoever took that up, else to whoever paused it. Where that member has left the project it goes to the project's
 *  owners, or for a plan of no project to nobody yet. It leaves by `judgeCheckpoint`, `recordReview`, `prepareOption`,
 *  `changePlan` or `closePlan`. It is the team's own day, and says nothing of any public body.
 *
 *  A To-do for each reminder whose day has come, to the member who asked for it alone, though the option was decided
 *  otherwise since or the plan was closed. It leaves by `remindMeOfOption`. One date is one item: a reminder that has
 *  moved to the action's clock (`PlansConsumer`) is `slice/action-dates`' to tell, and one still to move is not shown
 *  here where the member has one on that entry.
 *
 *  A Status, once for each reply that marked an open plan, to all who see both. It offers `readPlan`'s page and, where
 *  no run for options was started as the reply was recorded, `askForOptions`.
 *
 *  A Status, once, to a project's owners when a member has left it, or the team, to whom such days, or reminders of
 *  the project's milestones, were routed; for a plan of no project, to the administrators, when the member has left
 *  the team: it names them. Dates under actions are `slice/action-dates`' to tell of. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:xenz0n — One date gives one reminder
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export declare const PLAN_ITEMS: readonly [
  ItemKind<PlanDueCode>,
  ItemKind<OptionReminderCode>,
  ItemKind<PlanMarkedCode>,
  ItemKind<PlanMemberLeftCode>,
];

// ---- slots of others ----

/** What starts a run for options as a reply is recorded, which `slice/assistant` offers. All are asked in the call of
 *  the member who records it, and all but `stands` with the project of the action replied to, or `null`: the account
 *  that pays is that project's own, or the member's where it has none, whatever project the plan is of.
 *
 *  `on` answers whether the owner of that account has switched such runs on, and is asked before anything else. `stands`
 *  answers `ready`, or why no run may be opened for a plan: one is going; or, by a code of the assistant's own, its
 *  material is kept from AI, by the team, by the plan's own project or for what the plan is about. A limit reached or
 *  a provider that is down is no such reason: `start` refuses for those. `takes` answers what the runs for some plans
 *  are estimated to take, in all. `start` opens the run of one request, which names the plan and the reply
 *  (`PLAN_WORK`), and waits for no agreement to the estimate: the account's owner gave theirs by switching it on. It
 *  holds to the account's limits, to the AI settings of the team, of the project replied to and of the plan's own, and
 *  to every keep-away that binds what the run would read, whichever account pays; and it judges again what `on` and
 *  `stands` answered, so that two replies at one moment open one run. What an account's owners see of such a run names
 *  no plan and no project that they may not see. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:m3nb22 — A count is a disclosure
export type ReplyRuns = {
  readonly on: (ctx: CallContext, project: Id<string> | null) => Promise<boolean>;
  readonly stands: (ctx: CallContext, plan: PlanId) => Promise<"ready" | RunGoing | ForeignCode>;
  readonly takes: (
    ctx: CallContext,
    project: Id<string> | null,
    plans: readonly PlanId[],
  ) => Promise<Outcome<ActEstimate, ForeignCode>>;
  readonly start: (
    ctx: CallContext,
    project: Id<string> | null,
    request: WorkRequestId,
  ) => Promise<Outcome<RunId, ReplyRunsOff | RunGoing | ForeignCode>>;
};
/** Takes the handle and what starts such runs, and registers it; there is one. Until it is, recording a reply starts
 *  none. */
export declare const registerReplyRuns: (plans: Plans, runs: ReplyRuns) => Outcome<true, SlotFilled>;
/** Takes the handle, and returns what `slice/action-dates` calls within a member's act of recording a reply
 *  (`registerReplyFollower`). Where the owner of the account that would pay has not switched it on (`ReplyRuns.on`), it
 *  does nothing, and no request is made. Where they have, it takes each open plan the reply reaches (`PlansConsumer`)
 *  for which the member could themselves ask (`askForOptions`), the plan the action came from first, then the newest
 *  first; and for each that `stands` finds `ready` it asks for options, naming the reply (`PLAN_WORK`), and has one run
 *  started. For any other it asks nothing: where a run is going, no second is paid for, and the reply marks the plan
 *  as any does. What a run proposes is held apart as any proposal is, and changes nothing of the plan. Where `start`
 *  refuses, the reply is recorded all the same, the request stays with the member as one they asked, and no run is
 *  started for it later by itself. What it came to for each plan is kept for `startedByReply`. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:mqv3vn — What the team chose changes only by a member's act
export declare const replyFollower: (plans: Plans) => ReplyFollower;

/** Takes the handle, and returns the reader `slice/following` asks (`registerPlanReader`): whether a call may see a
 *  plan; its project, matters and closing; and since when every duty adopted from a reply to an action serving the
 *  matters given has been met, as last noted, `null` where one is not, none was adopted, or it can't be told. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:j806g1 — A body's promise in a response, or a report's required responses, may be adopted by a member as duties
export declare const planReader: (plans: Plans) => PlanReader;
/** Takes the handle, and returns the reader by which a member's watch mark follows a plan (`slice/following`'s
 *  `registerMarkable`, for the kind `plan`). */
// canon:yjtmcf — Watch mark
export declare const planMarkable: (plans: Plans) => MarkableReader;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const plansExpungedUnderHold: (
  plans: Plans,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource>;
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, a
 *  project's plans are read by those who may see its thinking alone. Once it answers `team` or `public` of a project,
 *  every op here that looks admits any member's session to its plans, but for a member's own reminders, and nobody
 *  outside the team; what would tell of a source the case withholds is then withheld, and said to be. No act is opened
 *  by it. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export declare const registerOpened: (plans: Plans, reader: OpenedReader) => Outcome<true, SlotFilled>;
