// The contract of `slice/plans`: a team's working material for deciding what to do about its matters. A plan holds the
// matters it is about, suspected or determined, and what the team wants of each; the options, written or adopted, and
// which were chosen, declined or done; the scenarios that lay the chosen ones out in phases, with checkpoints a member
// judges; and how the work is kept going: its reviews, preparation, comments and reports. What is proposed for a plan,
// the runs a reply starts and a plan's line of time are `slice/plan-replies`', above.
//
// A plan decides nothing and does nothing by itself. Choosing, starting, judging and closing are members' acts; what an
// option starts is `slice/action`'s, and a plan never moves an escalation. No act here takes an outcome: whether a norm
// was followed is what the evidence shows, read anew each time; of a suspected matter alone a member says whether it may
// be an infraction. The machine marks an option whose premise or date changed, and no more. Nothing here holds a cost, an
// assignee, hours, a priority or a score, nor is published or filed on a docket. It lives in the meaning scope.
//
// Rule: who sees a plan. A plan may name a project as its focus. `gate` of `slice/project-stances` alone says who reads
// that project's thinking, how far a published case opened it, and who may act in it.
//
// | Of its project `gate` answers | Of the plan and everything in it |
// |---|---|
// | `part` or `sees`; or the plan names no project | every look; and an act, by a member who holds contribute, where the gate lets them act |
// | `opened` | looks alone, none at a reminder, and none of a counsel matter's; what would tell of a source is withheld (`tellsOfSource`, asked of each act whose words would be shown, by its id, and of each thing named) |
// | a refusal | nothing: it answers exactly as one that does not exist, and no list, count, place on a page, item or refusal turns on it |
//
// Rule: what is withheld. A matter is seen by whoever sees its plan and its question, or its determination and norm.
// One the call may not see is left out whole, with each comment, mark, act, check and day on it, and its id everywhere.
// Anything else named that the call may not see is left out of a list, or reads `null`. The answer then
// says that something is withheld (`withheld`), and not what or how many. A word that turns on what is withheld, or
// can't be read, reads `undetermined` unless what is seen decides it. A cure that the call may not
// see (`cureOf` of `slice/breach-effects`) is alone as none, everywhere, and nothing tells of it: every word reads as without it, and a phase that started by it,
// with all after it, as not started and never judged.
//
// Who sees a determination may not be told how a norm of it reads (`NormShown.withheld`). The matter is shown to them, and
// says that this is withheld. While they aren't told how it reads now, its support and where it stands read
// `undetermined`, and it is offered what a matter that may be an infraction is, whatever it reads, so that no offer tells.
// Its escalation reads `null`, unless they may be told that the norm wasn't followed. A mark that the matter changed goes
// to nobody from whom anything of how it reads, or once read, is withheld.
//
// What the call may not see it doesn't change either. An act that writes an option or a scenario again leaves it as it
// was, where it is given `null` or left out, and is refused for nothing that it left so.
//
// Rule: one matter. It is its question; or its determination, norm and portion by its parsed path, a whole norm and a
// portion of it being two. It is live, one to plan for, unless its question was deferred, dismissed or divided or its
// determination superseded, whoever concluded the question. How it stands is read anew each time. No plan cites it by
// an edge of the record, so none holds a question back from being set aside or divided.
//
// | A matter | By | Comes to be |
// |---|---|---|
// | suspected; or determined, and superseded since | `matter_determined` | determined, by the determination given: it keeps its id, what is wanted, its options, started ones too, its reply and its watches |
// | determined, and suspected before | `matter_suspected` | suspected again, by its question, keeping the same: for a determination named in error |
// | either | `matter_removed` | taken off for good, the last one too, its options no longer showing it; added again it is another |
//
// Rule: what was done about a matter. It is read from the actions that this plan's options serving it started, its
// escalation, and the cures of its determination: an account drafted; one approved, the approval standing; a notice of
// the chance to fix sent; anything else sent; a cure that stands, of either kind (`CureShown.by`). A sending or an approval taken back counts for
// nothing, and so does where a member moved an action, or an action of another plan. Its escalation is, of those of its
// determination's line that pursue its very norm and portion (`EscalationListed.pursues`, which `slice/escalation` alone
// says), the one open or suspended, else the newest. No other is the matter's.
//
// Rule: how a phase starts. It starts on the later of the day it was laid out with that start and the day below, and
// once started stays so, unless the entry it rested on is taken back, the cure stands no more, or the judgment is
// replaced or counts no longer.
// A judgment counts while its phase is started, its scenario not set aside and its checkpoint's condition word for word
// the one judged; else it is history alone, and the checkpoint still to be judged. What hangs on something withheld
// reads `undetermined`, and so does all after it.
//
// | `starts` | The day |
// |---|---|
// | `start` | the day it was laid out so |
// | `after` another | the day that one's checkpoint was judged, either way; for one with none, the day the last of its options read done or declined; with neither, the day it started |
// | `judged` | the day of the judgment that stands, if it is that one |
// | `matter` | the first day it stood so, or its escalation was at that stage |
// | `occurrence` | the day the change to that state was recorded; of `null`, for the first occurrence whose trigger is not before the day the phase was laid out |
//
// An occurrence owed no more, its duty's source having ended before it was due, comes to none of those states, nor does a
// first one come after that end: the phase that waits for it says that the source ended, and on what day.
//
// Rule: the plan's own days. They are read in the team's zone, and undetermined where none is held. All end as the plan
// closes, and while it is paused only its day to look again is due.
//
// | Day | Due | Ends by |
// |---|---|---|
// | a checkpoint | so many days after its phase started, the scenario not set aside | `judgeCheckpoint`; the condition laid out in other words, which asks anew by the same day |
// | a review | once a day of the rhythm came since the later of the last review, the rhythm's setting and the plan's going on | `recordReview`, all that came at once |
// | to look again | on its day | going on, after which it may be paused anew |
// | preparation | on the day its member set, while it is wanted | done, dropped, or another day |
//
// Each goes to whoever took it up last, else to whoever laid it out or set it, while they take part in the plan's
// project, or for a plan of none are active in the team, and, where only some projects see what the day is on or hangs
// on, in one of those. Else it goes to those of the project's owners of whom that is so, or to nobody, and whoever sees
// it is then told that it is nobody's.
//
// Rule: how a mark stands. Every reply that reaches a plan has each option's dates and matters and each phase's start
// compared with how they stood when written or last compared, as the whole record has them; a change is marked once for
// each reply, option or phase, and what changed. A mark on an option stands until a member who was shown it decides on
// the option; `phase_opened`, until one records a review or the scenario is laid out again or set aside; `next_routes`,
// until such a review or a later reply that has any. It is gone where its reply is taken back. It is kept with what the
// change turned on, and given only to a call that may see its reply and all of that, on the plan, on an option and in
// the history alike; no act of any other settles it.
//
// Rule: whose words. What a member wrote is held once, under the act that wrote it (`Written`): the reason in a
// dependency's basis too, and the text of a proposal beside the option adopted from it, an AI's text there going without it too (`forgetsProposed`). Items, the history and the
// closing copy name the act and hold no words; what a search finds stands in the plan's document in the record too, each
// text by its act, and goes from there with it; another package's words are read from that package.
//
// Rule: acts that meet. An act judges, waiting for what it must, and in the transaction that writes reads
// again, without waiting, all it judged by. So of two plans of a project that take one matter the second
// is `matter_planned`, of two acts over one reading the second `plan_moved`, and an act on a plan closed meanwhile
// `plan_closed`; an option is started once, and what refuses its action leaves it as it was; and nothing writes back
// words expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`): the `field` at fault, a `size` and its `bound`, the `state` in the way, a `phase` or
// a `date` by its key. What a package beneath told of its own refusal is passed on whole. A thing hidden is refused as one
// not held.

import type { PortionPath } from "@civicsmith/found-passages";
import type { ListPart } from "@civicsmith/found-rule-questions";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  JoinedReader,
  JoinedSinceReader,
  KindOfWork,
  NotASession,
  PositionCode,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { LastDepartureReader } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DespiteHold, OutsideReader, RemovedNote } from "@civicsmith/kernel-passages";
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
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark, FreeWords, WordsForgetter, WorkProposalId } from "@civicsmith/kernel-work";
import type {
  ActionAsked,
  ActionId,
  Actions,
  ActionUnknown,
  AddresseeAsked,
  AddresseeRefused,
  DayMalformed,
  DemandKindUnlisted,
  EntryId,
  EntryUnknown,
  NothingThere,
  PositionMalformed,
  Reason,
  RegistrationRefused,
  StatedRefused,
  TextMalformed,
  TooMany,
  Wording,
} from "@civicsmith/slice-action";
import type { ActionDates, BasisMalformed, ClockBasis, ClockId, DateSourceEnded } from "@civicsmith/slice-action-dates";
import type { BreachEffects } from "@civicsmith/slice-breach-effects";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import type {
  DeterminationId,
  Determinations,
  DeterminationUnknown,
  NormShown,
  RestsOnHeld,
  Standing,
} from "@civicsmith/slice-determinations";
import type { EscalationEnding, EscalationId, EscalationState, Escalations, Stage } from "@civicsmith/slice-escalation";
import type { Filings } from "@civicsmith/slice-filings";
import type { TeamText } from "@civicsmith/slice-find";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { Inquiries, QuestionId, QuestionState, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { LitigationHoldId, LitigationHolds, RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { ProjectJournal } from "@civicsmith/slice-project-journal";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { MarkableReader, PlanReader, Watches, WatchLinkId } from "@civicsmith/slice-watches";
import type { Calendar, DueDate, RuleUnknown, VenueUnknown } from "@civicsmith/substrate-calendar";
import type { AsJson, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId, Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type {
  Obligations,
  ObligationUnknown,
  OccurrenceState,
  OccurrenceUnknown,
  OccurrenceUnread,
  SourceEnded,
} from "@civicsmith/substrate-obligations";
import type { EventUnknown, Time } from "@civicsmith/substrate-time";
import {
  beforeStartingOption as beforeStartingOptionImpl,
  changePlan as changePlanImpl,
  closePlan as closePlanImpl,
  commentOnPlan as commentOnPlanImpl,
  decideOptions as decideOptionsImpl,
  expungeFromPlan as expungeFromPlanImpl,
  judgeCheckpoint as judgeCheckpointImpl,
  layOutScenario as layOutScenarioImpl,
  MATTER_ID as MATTER_IDImpl,
  OPTION_ID as OPTION_IDImpl,
  openPlan as openPlanImpl,
  PLAN_ID as PLAN_IDImpl,
  PLANS_PACKAGE as PLANS_PACKAGEImpl,
  planHistory as planHistoryImpl,
  planNotes as planNotesImpl,
  plans as plansImpl,
  prepareOption as prepareOptionImpl,
  readActionPlan as readActionPlanImpl,
  recordReview as recordReviewImpl,
  remindMeOfOption as remindMeOfOptionImpl,
  SCENARIO_ID as SCENARIO_IDImpl,
  saveReport as saveReportImpl,
  setScenarioAside as setScenarioAsideImpl,
  startOption as startOptionImpl,
  takeUpItem as takeUpItemImpl,
  whereItStands as whereItStandsImpl,
  writeOption as writeOptionImpl,
} from "./src/declare.ts";
import { plansExpungedUnderHold as plansExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  forgetsProposed as forgetsProposedImpl,
  proposedWordsExpungedUnderHold as proposedWordsExpungedUnderHoldImpl,
} from "./src/forgetting.ts";
import { PLAN_ITEMS as PLAN_ITEMSImpl } from "./src/items.ts";
import { repliesThatMarked as repliesThatMarkedImpl } from "./src/marks.ts";
import { adoptInto as adoptIntoImpl, judgeOption as judgeOptionImpl } from "./src/options.ts";
import {
  adoptedProposal as adoptedProposalImpl,
  optionSeen as optionSeenImpl,
  plansResting as plansRestingImpl,
} from "./src/proposals.ts";
import { plansReached as plansReachedImpl } from "./src/reached.ts";
import { planWhole as planWholeImpl } from "./src/reading.ts";
import { PLANS_READINGS as PLANS_READINGSImpl } from "./src/readings.ts";
import { plansRebuild as plansRebuildImpl } from "./src/rebuild.ts";
import { planAt as planAtImpl } from "./src/sight.ts";
import {
  mattersOutside as mattersOutsideImpl,
  planMarkable as planMarkableImpl,
  planReader as planReaderImpl,
} from "./src/slots.ts";
import { startPlans as startPlansImpl } from "./src/start.ts";
import { PLAN_TEAM_TEXTS as PLAN_TEAM_TEXTSImpl, PLAN_TYPES as PLAN_TYPESImpl } from "./src/surface.ts";
import { PLAN_MAX as PLAN_MAXImpl, PLANS_PAGE_MAX as PLANS_PAGE_MAXImpl } from "./src/values.ts";

// ---- binding ----

/** What plans declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Plans, matters, options, scenarios, preparation, notes and every act on them, marked with their
 *  project, leave with a copy of either kind, and so does the text of a proposal that was adopted; reminders, the
 *  consumer's position and what it last compared, and the secret behind `PlanSeen` never do. No table is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const PLANS_PACKAGE: PackageDeclaration<MeaningScope> = PLANS_PACKAGEImpl;
/** What its rows name, for an export. */
export const PLANS_READINGS: OwnerReadings = PLANS_READINGSImpl;
/** A plan's id kind: prefix `PLAN`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const PLAN_ID: IdKind<"PLAN"> = PLAN_IDImpl;
/** A plan's id. */
export type PlanId = Id<"PLAN">;
/** The id kind of one matter of one plan: prefix `MATTER`, opaque. It is registered with the record as a kind of
 *  row, seen by whoever sees its plan and what it is about, so that a reply may be linked to the matter that arose
 *  from it. */
export const MATTER_ID: IdKind<"MATTER"> = MATTER_IDImpl;
/** The id of a matter of a plan. */
export type MatterId = Id<"MATTER">;
/** An option's id kind: prefix `OPTION`, opaque. */
export const OPTION_ID: IdKind<"OPTION"> = OPTION_IDImpl;
/** An option's id. */
export type OptionId = Id<"OPTION">;
/** A scenario's id kind: prefix `SCEN`, opaque. */
export const SCENARIO_ID: IdKind<"SCEN"> = SCENARIO_IDImpl;
/** A scenario's id. */
export type ScenarioId = Id<"SCEN">;
/** Whether a plan is open, paused or closed. */
// canon:wv4anf — An action plan's states
export type PlanState = "open" | "paused" | "closed";
/** A plan's bundle type, with those states: between `open` and `paused` either way, and from either to `closed`, which
 *  is the end. */
export const PLAN_TYPES: readonly BundleType[] = PLAN_TYPESImpl;
/** What of a plan a search of the team's texts may find (`registerTeamText`): its title, its options and its
 *  scenarios' names. Whoever sees the plan finds them, so what is wanted of a matter, which fewer may see, is not
 *  among them, nor is a comment, a review or a report. It finds as much as one document of the record holds, some 900
 *  KB: past that the longest-standing options' details are found no more, and stand on the plan's page alone. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const PLAN_TEAM_TEXTS: readonly TeamText[] = PLAN_TEAM_TEXTSImpl;
/** Answers whether a finding a determination rests on falls short of the evidence bar of a project, `false` where
 *  the project declares none, and `null` where the finding's strength or the bar can't be read in the call. The
 *  composition root makes it from the packages that keep findings and `barOf` of `slice/project-stances`. */
// canon:mfsxfm — Action plan
export type ShortReader = (ctx: CallContext, project: Id<string>, finding: RestsOnHeld) => Promise<boolean | null>;
/** Plans' handle, given by the composition root to the packages that fill their slots with it. */
export type Plans = Branded<object, "Plans">;
/** What plans is given at startup: its holds, that on items bound with `PLAN_ITEMS`; the handles and readers it reads by;
 *  `zone`, in which a plan's days are read; and `whole`, the context of the scheduler's own calls, which sees every project,
 *  its answers shown to nobody. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PlansStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly journal: ProjectJournal;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly effects: BreachEffects;
  readonly escalations: Escalations;
  readonly filings: Filings;
  readonly inquiries: Inquiries;
  readonly watches: Watches;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly counselMatter: CounselMatterReader;
  readonly joined: JoinedReader;
  readonly joinedSince: JoinedSinceReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly lastDeparture: LastDepartureReader;
  readonly short: ShortReader;
  readonly demandKinds: DemandKindReader;
  readonly zone: () => string | null;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** What plans registers with the scheduler. For each reply recorded (`responsesAfter` of `slice/action`), it compares
 *  every open or paused plan it reaches (`plansReached`) and marks what changed (rule: how a mark stands); one opened
 *  after the reply is passed over. Where an option's date stands on the action's clock too (`OptionDate.onClock`), it
 *  moves the reminders asked for here to that entry (`takeReminder`), so that one date holds one reminder: for each
 *  date stated (`datesChangedAfter` of `slice/action-dates`), and once a day for all still here, since an event or a
 *  rule corrected can make two dates one. Once a day too it asks `everyDutyMet` of `substrate/obligations` for the open
 *  plans under whose actions a reply holds a document, and notes of each matter since when every promise it rests on
 *  has been met, for `planReader`; and of each plan not closed whether the passages that its options' dates cite give
 *  their days, which holds where that can't be told later.
 *
 *  It marks, notes, moves those reminders, removes what an expunging left (`expungeFromPlan`), and changes nothing else; asks no AI and no outside host; takes a bounded
 *  batch a firing; writes what it found before it moves its position; marks nothing twice on a second run; and wants no
 *  wake with nothing to read or ask. What has waited longer than a whole cadence goes first. */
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
/** Takes what plans is given; registers with the packages beneath, provides every op below, and returns the handle, or
 *  refuses. Called once by the composition root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and, for a plan of a project, has joined it. */
// canon:6yerxn — A member takes every act that commits the team
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const startPlans: (
  start: PlansStart,
) => Outcome<
  Plans,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startPlansImpl;
/** Takes the handle, and returns what plans does over its own tables once a team's copy is put back: the consumer
 *  goes on from the end of each feed, what it compares with is made anew from how things stand, and what promises
 *  were met is asked again. Nothing is marked for a reply recorded before. */
export const plansRebuild: (plans: Plans) => OwnerRebuild = plansRebuildImpl;
/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const PLANS_PAGE_MAX: 200 = PLANS_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
export type PlansPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The most one plan holds of each: matters, counted as the call sees them; dates of one option; phases of one
 *  scenario; days from a phase's start to its checkpoint; and the longest texts, in characters: a title or an
 *  option's summary; a reason, a condition, a comment or what is wanted; an option's detail, what a review decided,
 *  a closing note or a report. A plan holds any number of options and scenarios. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
// canon:m3nb22 — A count is a disclosure
export const PLAN_MAX: {
  readonly matters: 50;
  readonly dates: 20;
  readonly phases: 50;
  readonly checkpointDays: 3650;
  readonly title: 200;
  readonly note: 2000;
  readonly long: 8000;
} = PLAN_MAXImpl;
/** The id of one act on a plan, opaque. Everything a member wrote was written by an act, and is named by it. */
export type PlanActId = Branded<string, "PlanActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept
 *  from a call that a published case alone let in, since they would tell of a source; and the draft's mark. */
export type Written = {
  readonly act: PlanActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};
/** No plan has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PlanUnknown = "plan_unknown";
/** The plan is closed, and stays as it was closed. */
export type PlanClosed = "plan_closed";
/** How a plan read when a member looked at it, opaque; given back with an act that puts something in the place of
 *  what stood. It stands for all that the call saw, but for what only adds or moves by itself: a day that passes, a
 *  note, preparation, or another package's facts. */
// canon:343836 — A write over a stale base is never silently applied
export type PlanSeen = Branded<string, "PlanSeen">;
/** What the act would change was changed since the member read it. Nothing is written: they read it again. An act that
 *  only adds asks nothing of this. */
export type PlanMoved = "plan_moved";
/** A reason is wanted and none is given. */
export type ReasonMissing = "reason_missing";
/** What a refusal to open a plan begins with. */
type OpenRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;
/** What a refusal of any act on a plan begins with. */
type ActRefused = OpenRefused | PlanUnknown | PlanClosed;

// ---- matters ----

/** What a plan is to address, unchecked: something suspected, by its question, and whether it may be an infraction, which
 *  says what the team looks into, and never that anybody broke a rule; or one norm of a determination; and the reply it
 *  arose from, or `null`. */
// canon:0pn2qs — Matter
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export type MatterAsked = {
  readonly about:
    | { readonly question: string; readonly infraction: boolean }
    | { readonly determination: string; readonly norm: string; readonly portion: string | null };
  readonly arose: string | null;
};
/** The matter is no longer one to plan for (rule: one matter); the items name what it is about. */
export type MatterNotLive = "matter_not_live";
/** Another plan of the same project, open or paused, has the matter; the items name it. A plan of another project
 *  may have it too. Plans of no project count together as those of one. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
export type MatterPlanned = "matter_planned";
/** The determination names no such norm and portion. */
export type OutcomeUnknown = "outcome_unknown";
/** A plan is opened with no matter; an option serves none, and none that the call may not see; or a matter is named
 *  twice. */
export type MattersMalformed = "matters_malformed";
/** Why a matter is refused; the detail names it. `ActionUnknown` is of the action whose reply it arose from. */
export type MatterRefused =
  | MattersMalformed
  | QuestionUnknown
  | DeterminationUnknown
  | OutcomeUnknown
  | EntryUnknown
  | ActionUnknown
  | MatterNotLive
  | MatterPlanned
  | TooMany;
/** No such matter is of the plan, or the call may not see it; the two answer alike. */
export type MatterUnknown = "matter_unknown";
/** Where a matter stands, plainly: the last of these that fits, never a share or a mark (rule: what was done about a
 *  matter). `nothing_yet`; `documented`, an account of it was approved; `fix_offered`, a notice of the chance to fix
 *  was sent; `acting`, something else was sent under an action of the plan; `stopped`, its escalation was stopped;
 *  `fixed`, a cure stands; `ended`, its escalation ended, whichever ending (`EscalationEnding`). A matter is told or
 *  counted as put right only where recognition is offered for it. `undetermined`, where what the call may not see, or
 *  can't be read, could make it another, but for a cure (rule: what is withheld). */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
// canon:8ghvb1 — Undetermined is a first-class answer
export type MatterStands =
  "undetermined" | "nothing_yet" | "documented" | "fix_offered" | "acting" | "stopped" | "fixed" | "ended";
/** How well a matter is borne out: `hypothetical`, only suspected, whoever concluded its question; `established`, the
 *  evidence shows how the act came out against the norm, whichever way; `short`, so too, but the determination rests on a
 *  finding below the evidence bar of the plan's project; or `undetermined`, where the norm reads undetermined, has no
 *  measure or nothing is stated of it, or that can't be told, as while a finding is withheld from the call. A plan of no
 *  project has no bar to be short of. */
// canon:mfsxfm — Action plan
export type MatterSupport = "established" | "short" | "undetermined" | "hypothetical";
/** What the plan offers for a matter that may be an infraction, worked out at each read, never kept and never
 *  withdrawn: to document it, first and as the default; and the chance to fix, before anything else and again after
 *  each later step, `after` being the last of those that the call may see, `null` for none; and recognition, while a
 *  cure of it stands that the call may see, and by nothing else: `cured` says by which kind, the norm followed later or
 *  the act undone, never the one as the other, and `part` which part of the norm was broken and what wasn't looked at,
 *  `null` for all of it. An option written from one names it. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:38x8md — The chance to fix is offered before any other step and after each later one, and never withdrawn
// canon:bgzrrs — When the violating party fixes the act, recognition is offered
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
export type StandingOffer =
  | { readonly offer: "document" }
  | { readonly offer: "chance_to_fix"; readonly after: Instant | null }
  | { readonly offer: "recognition"; readonly cured: "followed" | "undone"; readonly part: ListPart | null };
/** A matter as it is read. Suspected: its question, where that stands, and whether the plan's project concluded it,
 *  or the team did outside any project, which is not yet a determination; and the determinations made since that
 *  rest on a finding on it. Determined: which, its norm, how that reads now (`NormShown.reads`), `null` where nothing is
 *  stated of it, and on which part of the norm, with what wasn't looked at, `null` for all of it, without which no outcome
 *  is shown; whether anything of how it reads, or once read, is withheld from the call; how the determination stands;
 *  and the question it was suspected by, or `null`. Then its support; whether it may be an infraction, on which what
 *  is offered turns: of a suspected one, what a member said; of a determined one, that it may, unless the evidence shows
 *  that the norm was followed or asked nothing, on every part that once read as not followed, and nothing of how it reads is
 *  withheld from the call. Then whether it is still one to
 *  plan for; what the team wants of it, or `null`; where it stands; what is offered; its escalation (rule: what was
 *  done about a matter), `null` for none that the call may see, with which ending it was, `null` for one that hasn't ended
 *  (`state`) and where the call may not be told that; the reply it arose from, likewise; and who added it. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:m3nb22 — A count is a disclosure
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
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
        readonly reads: NormShown["reads"];
        readonly part: ListPart | null;
        readonly withheld: boolean;
        readonly standing: Standing;
        readonly was: QuestionId | null;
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
    readonly ended: EscalationEnding | null;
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
export const openPlan: Op<
  { readonly project: string | null; readonly title: Wording; readonly matters: readonly MatterAsked[] },
  { readonly plan: PlanShown },
  OpenRefused | MatterRefused,
  "authored"
> = openPlanImpl;
/** One thing changed about a plan: its title; a matter added; one taken off, which keeps the options that serve it;
 *  that one is from now on a norm of a determination, which a member names: a suspected one, of one on the same act;
 *  a superseded one, of the one that took its place (rule: one matter); that one is suspected again, the
 *  determination having been named in error; whether a suspected one may be an infraction; what the team wants of
 *  one, `null` for nothing said; the rhythm by which it is reviewed, as a rule of recurrence and its first day,
 *  `null` for none; or that it is paused, with a day to look again or `null`, or goes on. While it is paused what it
 *  set running goes on, and every act stays open. */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:99rc80 — How the parts of Action connect
export type PlanChange =
  | { readonly set: "title"; readonly title: Wording }
  | { readonly set: "matter_added"; readonly matter: MatterAsked }
  | {
      readonly set: "matter_determined";
      readonly matter: string;
      readonly determination: string;
      readonly norm: string;
      readonly portion: string | null;
    }
  | { readonly set: "matter_suspected"; readonly matter: string }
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
/** The matter is determined, so the evidence says whether it may be an infraction, and no member's word does. */
export type OutcomeSays = "outcome_says";
/** A determined matter becomes another determination's only where that one took its own one's place, whether at once
 *  or by others between; the items name the one given. Or it is to be suspected again, and never was. */
export type NotItsDetermination = "not_its_determination";
/** Takes a plan, how it read, one change and why, a reason in the member's own words, which taking a matter off, making it suspected again, pausing and
 *  resuming need, else `null`; and makes it, what stood before staying in the history. Rung: reasoned. */
// canon:wv4anf — An action plan's states
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const changePlan: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly change: PlanChange;
    readonly reason: Reason | null;
  },
  { readonly plan: PlanShown },
  | ActRefused
  | PlanMoved
  | ReasonMissing
  | MatterRefused
  | MatterUnknown
  | OutcomeSays
  | NotItsDetermination
  | RhythmMalformed
  | PauseNotSo
  | DayMalformed,
  "authored"
> = changePlanImpl;
/** Takes a plan, how it read, why it is closed, and what the team would do differently or `null`, and closes it for
 *  good, keeping where it stands (`WhereItStands`) as it was read at that moment. A plan never
 *  closes itself. Its actions, escalations and watches go on; whoever linked a watch is asked about it by
 *  `slice/watches`. Rung: terminal. */
// canon:wv4anf — An action plan's states
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const closePlan: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly reason: Reason;
    readonly differently: Wording | null;
  },
  { readonly plan: PlanShown },
  ActRefused | PlanMoved,
  "authored"
> = closePlanImpl;

// ---- options ----

/** The kinds of option, a closed list. */
// canon:agsbk4 — Option categories: mitigation, legal, awareness, journalistic, grassroots, other
export type OptionCategory = "mitigation" | "legal" | "awareness" | "journalistic" | "grassroots" | "other";
/** What an option states, unchecked: a summary; more, or `null`; the matters of the plan it serves; whom it would address, `null` for something the team does itself; the dates it hangs on, each by its key as it
 *  was read, `null` for a new one, with its basis, which is never typed for a rule, `null` leaving one as it was;
 *  for a legal one its risk, else `null`; whether it lobbies, `null` for no, and then the norm whose existing
 *  requirement it would restore or enforce, `null` for none named; and the standing offer it takes up, or `null`.
 *  Where one is written again, a part that was read `null` or short since the call may not see it is given back so,
 *  and stays as it was (rule: what is withheld). Whether it lobbies is said by whoever writes or proposes it, and
 *  never judged from its words. */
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
  readonly dates: readonly { readonly date: string | null; readonly says: Wording; readonly basis: unknown }[];
  readonly tier: RiskTier | null;
  readonly lobbies: { readonly restores: string | null } | null;
  readonly takesUp: StandingOffer["offer"] | null;
};
/** A risk is given for an option that is not legal. */
export type TierNotForThis = "tier_not_for_this";
/** The option lobbies, and names no existing requirement it would restore or enforce, nor has one that the call may
 *  not see. */
export type RequirementMissing = "requirement_missing";
/** The matters it serves have no such offer. One given back as it was read is not judged anew while the option serves all
 *  it served, or where the whole record has it, since what made it stand may be withheld from the call. */
export type OfferUnknown = "offer_unknown";
/** The key is none of the option's dates; a fact names it (`date`). */
export type OptionDateUnknown = "option_date_unknown";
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
  | OptionDateUnknown
  | TextMalformed
  | EntryUnknown
  | TooMany;
/** No such option is of the plan. */
export type OptionUnknown = "option_unknown";
/** The option was started, so what it states stands. */
export type OptionStarted = "option_started";
/** What the team does with an option: undecided; chosen; declined; done; or blocked. One nobody has decided is
 *  `open`. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
export type Disposition = "open" | "chosen" | "declined" | "done" | "blocked";
/** A date an option hangs on, as it is read: its key, the same however often the option is written again; what is
 *  due; its basis, `null` where the call may not see what it names or its words are gone, and the day worked out
 *  from it, `null` where the basis names an event withheld, or a passage withheld that was found not to give the day, or
 *  is gone, with `isDueUnfound` beside a day that wasn't found in the words cited for it, or these are gone, as `ClockShown`
 *  of `slice/action-dates` has it, which whoever shows the day says in place of whose it is;
 *  the entry of the option's action, not yet settled and seen by the call, that falls due the same day, both being certain, which is then the same date, the first stated
 *  where several do, or `null`; where there is none, and one of that day is owed no more since its law ended, that
 *  (`sourceEnded`), and else `null`: no check points at such a date, and no reminder of it comes; and the day the caller
 *  asked to be reminded of it, there or here, theirs alone, or `null`. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export type OptionDate = {
  readonly date: string;
  readonly says: Written;
  readonly basis: AsJson<ClockBasis> | null;
  readonly due: AsJson<DueDate> | null;
  readonly isDueUnfound?: true;
  readonly onClock: ClockId | null;
  readonly sourceEnded: DateSourceEnded | null;
  readonly reminder: string | null;
};
/** How a member took a proposal up: as it was proposed, edited, or in their own words in its place. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type OptionUptake = "as_proposed" | "edited" | "own_words";
/** Where an option came from: a member, with the proposal of a member's that they took up and how, or `null`; or a
 *  proposal of the assistant's, with its run, the versions of the instructions that run was told, `null` where they
 *  could not be read when it proposed, how it was taken up, by whom and when. The run and its instructions are kept
 *  here, for whoever reads the plan and may not read the run. That one is shown as the machine's for as long as the
 *  plan is read, and nothing that follows from it says so. */
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
export type OptionOrigin =
  | {
      readonly from: "member";
      readonly adopted: { readonly proposal: WorkProposalId; readonly uptake: OptionUptake } | null;
    }
  | {
      readonly from: "assistant";
      readonly proposal: WorkProposalId;
      readonly run: RunId | null;
      readonly instructions: readonly string[] | null;
      readonly uptake: OptionUptake;
      readonly adoptedBy: Actor;
      readonly adoptedAt: Instant;
    };
/** How what an option rests on stands: the weakest support among the matters it serves that are live and that the call
 *  may see, `hypothetical` the weakest, then `undetermined`, then `short`; or that there is none such. A hunch or a
 *  declared lens is never among it. */
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export type OptionSupport = MatterSupport | "none_live";
/** Whom an option would address, as it is read: `Addressee` of `slice/action`, in words that are this package's to
 *  expunge. */
export type OptionTo =
  | { readonly is: "office"; readonly office: EntityId; readonly heldBy: EntityId | null }
  | { readonly is: "press"; readonly role: Written; readonly outlet: EntityId; readonly name: Written | null }
  | { readonly is: "organization" | "civic_team"; readonly role: Written; readonly of: EntityId }
  | { readonly is: "audience"; readonly described: Written }
  | { readonly is: "undetermined"; readonly why: Written };
/** An option as it is read: `marks`, those on it that no member who was shown them has decided on; `by`, who wrote it as it
 *  now stands; and `withheld`, whether anything of it is (rule: what is withheld). A legal one whose risk nobody stated
 *  reads `undetermined`. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export type OptionShown = {
  readonly option: OptionId;
  readonly summary: Written;
  readonly detail: Written | null;
  readonly category: OptionCategory;
  readonly serves: readonly MatterId[];
  readonly to: OptionTo | null;
  readonly dates: readonly OptionDate[];
  readonly tier: RiskTier | null;
  readonly lobbies: { readonly restores: NormId | null } | null;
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
  readonly withheld: boolean;
};
/** Takes a plan, how it read, the option to write again or `null` for a new one, what it states, and why, which
 *  writing one again needs, else `null`; and keeps it, the earlier wording staying readable. A new one is undecided.
 *  One written again stays decided as it was, since writing it decides nothing, and its history says that its
 *  wording changed since. A date given by its key keeps its reminders and its marks; one left out keeps a reminder
 *  asked for, which comes with its last words and is taken off by its key. Rung: reversible. */
// canon:mqv3vn — What the team chose changes only by a member's act
export const writeOption: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly option: string | null;
    readonly states: OptionAsked;
    readonly reason: Reason | null;
  },
  { readonly option: OptionShown },
  ActRefused | PlanMoved | OptionUnknown | OptionStarted | ReasonMissing | OptionRefused,
  "authored"
> = writeOptionImpl;
/** A day to be reminded is given for a date that is none of the option's, or while the option is not chosen or the
 *  plan is closed, or of which nothing is owed any more (`sourceEnded`). To ask for none is refused for neither, nor for a date the option has no longer. */
export type ReminderRefused = "reminder_refused";
/** The date stands on the clock of the option's action (`OptionDate.onClock`): the items name the action, and a fact
 *  the entry (`clock`). A reminder of it is asked for there (`remindMe` of `slice/action-dates`). To ask for none
 *  here is not refused so. */
export type DateOnClock = "date_on_clock";
/** Takes a plan, how it read, some of its options, what the team does with them, why, which declining and blocking
 *  need, else `null`; and for a choice the days the member asks to be reminded of its dates; and decides them all,
 *  or none, settling the marks on them that the member was shown. Any may be decided anew, the same again too. One
 *  already started keeps its action, and starts no other. Rung: reasoned. */
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:6yerxn — A member takes every act that commits the team
export const decideOptions: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly options: readonly string[];
    readonly as: Disposition;
    readonly why: Reason | null;
    readonly remind: readonly { readonly option: string; readonly date: string; readonly on: string }[];
  },
  { readonly options: readonly OptionShown[] },
  ActRefused | PlanMoved | OptionUnknown | ReasonMissing | ReminderRefused | DateOnClock | DayMalformed,
  "authored"
> = decideOptionsImpl;
/** Takes an option's date, and the day the caller asks to be reminded of it, or `null` for none, in place of any
 *  they had; it answers a reminder that came too. A reminder is the member's own request and comes as they asked,
 *  though the option was decided otherwise since or the plan was closed: they take it off here, whatever became of
 *  either. It ends as they leave the plan's project, though they are back before anybody looked, and is told to nobody
 *  who doesn't see the plan. Once the date stands on the action's clock its reminder is kept, answered and taken off
 *  there, one asked for here before moving with it (`PlansConsumer`). It needs no capability, on the ground of the caller's own settings. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:xenz0n — One date gives one reminder
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export const remindMeOfOption: Op<
  { readonly plan: string; readonly option: string; readonly date: string; readonly on: string | null },
  { readonly date: OptionDate },
  ArgumentsMalformed | NotASession | PlanUnknown | OptionUnknown | ReminderRefused | DateOnClock | DayMalformed,
  "authored"
> = remindMeOfOptionImpl;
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
 *  complete: whom it speaks to and what it rests on, as far as the call may see; for one that speaks to an office and
 *  takes up no recognition, those of Civicsmith's statements that a live matter of it was not followed which an action may
 *  carry now (`judgeStated` of `slice/action`), of which the member takes off any; whether anything of it is
 *  withheld; and every code by which the plan would refuse it. An account to the public or the press carries none. What the action itself would do and refuse is
 *  `beforeStarting` of `slice/action-dates`, given the same. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export const beforeStartingOption: Op<
  { readonly plan: string; readonly option: string },
  {
    readonly states: Pick<ActionAsked, "to" | "rests" | "states">;
    readonly withheld: boolean;
    readonly refusedFor: readonly (StartRefused | PositionCode | PlanClosed)[];
  },
  ArgumentsMalformed | PlanUnknown | OptionUnknown,
  "look"
> = beforeStartingOptionImpl;
/** Takes a chosen option, how the plan read, what its action states but for the project, which is the plan's, and
 *  why it goes before documenting the matter, or `null`; and starts it, once, in one commit with the option
 *  (`createFor` of `slice/action`), or refuses as that does. The action shows the plan and the option, and never
 *  that the option was the assistant's; and that a norm was not followed stands in it only as those of Civicsmith's own
 *  statements that the member gives with it. The dates the option hangs on are
 *  not yet on the action's clock: the answer gives them, each to be stated there by the member. No escalation is opened,
 *  moved or ended by it. Rung: reversible. */
// canon:99rc80 — How the parts of Action connect
// canon:e7erc9 — The plan never moves an escalation
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const startOption: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly option: string;
    readonly states: Omit<ActionAsked, "project">;
    readonly whyFirst: Reason | null;
  },
  { readonly action: ActionId; readonly dates: readonly OptionDate[] },
  ActRefused | PlanMoved | StartRefused | StatedRefused | ActionUnknown,
  "authored"
> = startOptionImpl;
/** A mark the machine puts on a plan after a reply (rule: how a mark stands): an option's date changed; what it
 *  rests on changed; a phase's start now holds; or the routes the profile's guide gives next after such a reply, in
 *  its order. `because` is the reply after which the change was found, which need not have caused it. It decides
 *  nothing. */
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
/** When a phase starts, unchecked (rule: how a phase starts): with the scenario; after another phase; on one
 *  judgment of another's checkpoint; once a matter of the plan reaches a stage of its escalation or is `acting`,
 *  `stopped`, `fixed` or `ended`, whichever ending; or once a duty's occurrence, `null` for the first since the
 *  phase could start, stands in a state, so that an answer that did not come opens the next step. */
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
/** One phase, unchecked: the chosen options in it; when it starts, `null` leaving what the call
 *  may not see as it was; its checkpoint, so many days later, with its condition in words, or `null`; and whether it
 *  answers a hostile response: a refusal, obstruction or retaliation. */
export type PhaseAsked = {
  readonly key: string;
  readonly name: Wording;
  readonly options: readonly string[];
  readonly starts: PhaseStart | null;
  readonly checkpoint: { readonly afterDays: number; readonly condition: Wording } | null;
  readonly answersHostile: boolean;
};
/** A phase is not of that shape, two have one key, one names a phase or a judgment that is not there, one gives
 *  `null` for a start that the call was shown, or one could only start after itself. Facts name the `phase` by its
 *  key, and the `field`. */
export type PhaseMalformed = "phase_malformed";
/** An option newly put in a phase is not chosen. One that stands there already may stay, whatever became of it. */
export type PhaseOptionNotChosen = "phase_option_not_chosen";
/** No such scenario is of the plan. */
export type ScenarioUnknown = "scenario_unknown";
/** Takes a plan, how it read, the scenario to lay out again or `null` for a new one, its name and phases; and keeps
 *  it, an earlier layout staying readable, and what of it the call may not see staying as it was. A judgment goes on
 *  with its phase where that is still there, and counts by the rule (how a phase starts); any other stays with the
 *  earlier layout. Rung: reversible. */
// canon:ztvdcy — Scenario
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
export const layOutScenario: Op<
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
  | OccurrenceUnread
  | TooMany,
  "authored"
> = layOutScenarioImpl;
/** The scenario is set aside already, or is not. */
export type AsideNotSo = "aside_not_so";
/** Takes a scenario, whether it is set aside or restored, and why. One set aside is kept whole. Rung: reasoned. */
// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
export const setScenarioAside: Op<
  { readonly plan: string; readonly scenario: string; readonly aside: boolean; readonly reason: Reason },
  { readonly scenario: ScenarioShown },
  ActRefused | ScenarioUnknown | AsideNotSo,
  "authored"
> = setScenarioAsideImpl;
/** The scenario has no such phase, or it has no checkpoint. */
export type CheckpointUnknown = "checkpoint_unknown";
/** The phase has not started, its checkpoint's day has not come, or that can't be told by the call. */
export type CheckpointNotDue = "checkpoint_not_due";
/** Takes a phase's checkpoint, how the plan read, whether the member judges its condition met, and a note, `null` for
 *  none, which judging it again needs and which no machine drafts; and records that. A later judgment stands in place of an earlier, which stays in
 *  the history: what hangs on it starts by the one that stands, and what a member already did stays done. A
 *  condition not met says nothing of any public body. Rung: reversible. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:6yerxn — A member takes every act that commits the team
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const judgeCheckpoint: Op<
  {
    readonly plan: string;
    readonly seen: string;
    readonly scenario: string;
    readonly phase: string;
    readonly met: boolean;
    readonly note: Reason | null;
  },
  { readonly scenario: ScenarioShown },
  ActRefused | PlanMoved | ScenarioUnknown | CheckpointUnknown | CheckpointNotDue | ReasonMissing,
  "authored"
> = judgeCheckpointImpl;
/** A scenario as it is read: each phase with what its start hangs on, `null` where that is something the call may
 *  not see; whether that holds, `undetermined` where it can't be told or is withheld, worked out at each read; the
 *  day it started; where it waits for an occurrence of a duty that is owed no more, that the duty's source ended, and on
 *  what day, else `null`; its checkpoint, with its day and the judgment that counts, or `null`; and whether it is
 *  set aside, with why. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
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
    readonly sourceEnded: SourceEnded | null;
    readonly checkpoint: {
      readonly afterDays: number;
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
  readonly withheld: boolean;
};
/** What the plan points out of itself, worked out at each read in the plan's local day, which informs and never
 *  refuses: an option's regulated date has passed, or falls before the phase that holds it can start; it serves only
 *  matters no longer live, or, while it addresses somebody, only suspected ones; it lobbies for a norm since
 *  superseded; a judgment leads nowhere; or a scenario that addresses somebody has no phase answering a hostile
 *  response. `undetermined` says that it can't be told: so read a date that goes by a day that isn't found
 *  (`isDateUnfound` of `slice/action-dates`), and the checks over an option's matters
 *  wherever the plan withholds anything from the call, since one it may not see may read otherwise. Nothing is pointed out of a closed plan, a
 *  scenario set aside, or an option declined or done; and one that lobbies for no existing requirement is refused as it
 *  is written. */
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

/** Something an option needs prepared: who took it up, with the day they set themselves or `null`; and whether it is done
 *  or no longer needed. */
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
export const prepareOption: Op<
  { readonly plan: string } & (
    | { readonly option: string; readonly says: Wording }
    | { readonly item: string; readonly stands: Preparation["stands"] }
  ),
  { readonly preparation: Preparation },
  ActRefused | OptionUnknown | PreparationUnknown,
  "authored"
> = prepareOptionImpl;
/** Takes an item of preparation, a phase's checkpoint, before its day too, the plan's reviews or a paused plan's day
 *  to look again, and a day the caller sets themselves for preparation, else `null`; and routes what it asks for to
 *  the caller from now on. Each takes up for themselves: nobody can put another down. A dated entry of an action is
 *  taken up by becoming its contact (`slice/action`), and a proposed stage by `slice/escalation`'s own act. Rung:
 *  reversible. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// canon:nvzgn2 — The plan holds no costs, assignees or hours; it is not a project-management system
export const takeUpItem: Op<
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
> = takeUpItemImpl;
/** Takes a plan, how it read, and what the members decided as they looked it over, and keeps it as a review. Where the
 *  plan still reads so, it settles the marks on no option that the member was shown; where it was
 *  changed since, it is kept all the same and settles none. A review opens with what changed since the last:
 *  `planHistory` after that review's `historyAt`, or from the start where there is none. Rung: reversible. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export const recordReview: Op<
  { readonly plan: string; readonly seen: string; readonly decided: Wording },
  { readonly review: PlanNote },
  ActRefused,
  "authored"
> = recordReviewImpl;
/** Takes a plan, what in it a comment is on or `null` for the whole, and the words, and keeps it. Rung: reversible. */
// canon:vgdj5n — Notes and comments inside a plan are never published
export const commentOnPlan: Op<
  {
    readonly plan: string;
    readonly on: { readonly option: string } | { readonly scenario: string } | { readonly matter: string } | null;
    readonly says: Wording;
  },
  { readonly comment: PlanNote },
  ActRefused | OptionUnknown | ScenarioUnknown | MatterUnknown,
  "authored"
> = commentOnPlanImpl;
/** Takes a plan and a report of where it stands in the member's words, which may have begun as a draft of the
 *  assistant's, and keeps it with the plan. Nobody has to write one; it is never published, and holds no figure about a
 *  member. Rung: reversible. */
// canon:b63k4j — Status reports may be drafted from the record, and are never required and never published
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export const saveReport: Op<
  { readonly plan: string; readonly says: Wording },
  { readonly report: PlanNote },
  ActRefused,
  "authored"
> = saveReportImpl;
/** A review, a comment or a report as it is read: what it is on, `null` for the whole plan; and for a review the position
 *  in the plan's history at which it was made, which `planHistory` reads on from, `null` for the others. */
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
export const planNotes: Op<
  {
    readonly plan: string;
    readonly is: PlanNote["is"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanNote> & { readonly withheld: boolean },
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
> = planNotesImpl;

// ---- reading it ----

/** Where a plan stands, put together from the record with no words of the machine's: each matter with where it stands;
 *  each date awaited under its actions, with its basis and `isDueUnfound` as `OptionDate` has it, the earliest first; the checkpoints ahead; the litigation holds
 *  on its actions and project that the call may see, `null` where they can't be read, it being said beside every answer
 *  alike that there may be others (`holdsOver`); the options declined and the scenarios set aside; its escalations, with which ending it was; and the watches it set running, with their last day, `null` where
 *  they can't be read. It rates nothing.
 *
 *  The copy kept at closing holds what whoever closed the plan could see. Each word is kept with what it turned on,
 *  and reads `undetermined` to who may not see that, but for a cure (rule: what is withheld); a date is kept by its
 *  id and its day, its basis being read anew. A date owed no more to who closed the plan, its law having ended, and a
 *  checkpoint that waited for such, are told to who sees no such end as they read them. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export type WhereItStands = {
  readonly asOf: Instant;
  readonly matters: readonly { readonly matter: MatterId; readonly stands: MatterStands }[];
  readonly waits: readonly {
    readonly clock: ClockId;
    readonly action: ActionId;
    readonly basis: AsJson<ClockBasis> | null;
    readonly due: AsJson<DueDate> | null;
    readonly isDueUnfound?: true;
  }[];
  readonly checkpoints: readonly {
    readonly scenario: ScenarioId;
    readonly phase: PhaseKey;
    readonly day: string | null;
  }[];
  readonly holds: readonly LitigationHoldId[] | null;
  readonly declined: readonly OptionId[];
  readonly aside: readonly ScenarioId[];
  readonly escalations: readonly {
    readonly escalation: EscalationId;
    readonly stage: Stage;
    readonly state: EscalationState;
    readonly ended: EscalationEnding | null;
  }[];
  readonly watches: readonly { readonly link: WatchLinkId; readonly until: string | null }[] | null;
  readonly withheld: boolean;
};
/** A plan as it is listed: how many matters it has that the call may see; whether it rests on suspected matters alone,
 *  which is said at its head, `undetermined` where all that the call may see are and the plan withholds something from it;
 *  and, once closed, why, and what the team would do differently, which a run asked for options of the same project's
 *  later plan reads. */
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
/** A plan as its page reads it: what a list shows; the kinds of work its project declares, which shape suggestions
 *  and nothing else; the marks that stand on no one option; its pause, with whoever the day to look again is with; its
 *  rhythm, with the next review's day; where it stood when it closed, or `null`; what the call is told went, with a passage of a letter, or a document, removed
 *  since, of what the plan works out itself, each once with the last day: the events its options' dates are counted from,
 *  who holds the offices they address, and the duties its phases wait on; whether anything is withheld; and how it read. */
// canon:mfsxfm — Action plan
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
// canon:tnxf4b — The removal of cited material is never silent
export type PlanShown = PlanListed & {
  readonly kindsOfWork: readonly KindOfWork[];
  readonly about: readonly MatterShown[];
  readonly options: readonly OptionShown[];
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
  readonly removed: readonly RemovedNote[];
  readonly withheld: boolean;
  readonly seen: PlanSeen;
};
/** Takes a plan and answers it whole, as far as the call may see. */
export const readActionPlan: Op<
  { readonly plan: string },
  { readonly plan: PlanShown },
  ArgumentsMalformed | PlanUnknown,
  "look"
> = readActionPlanImpl;
/** Takes a project, a question or determination it is about, and a state, each `null` for any, a position (or `null`)
 *  and a limit, and answers the plans the call may see, newest first. To list by something the call may not see answers
 *  none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export const plans: Op<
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
> = plansImpl;
/** Takes a plan, and answers where it stands now. */
export const whereItStands: Op<{ readonly plan: string }, WhereItStands, ArgumentsMalformed | PlanUnknown, "look"> =
  whereItStandsImpl;
/** What a matter is about, by its ids: its question; or its determination, the norm and the portion. */
type MatterAbout =
  | { readonly question: QuestionId }
  | { readonly determination: DeterminationId; readonly norm: NormId; readonly portion: PortionPath | null };
/** What an act put in the place of what stood, as it was put, so that what stood before is read at the act that put it
 *  there: the plan's title; what a matter is about and was before (`null` for one added), whether it may be an infraction, what is wanted of it; the rhythm;
 *  the day to look again; how an option was decided, a checkpoint judged; what an option states; or a scenario's
 *  layout. What of it the call may not see is left out or `null`, as of the present. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type PutByAct =
  | { readonly title: Written }
  | { readonly about: MatterAbout | null; readonly was: MatterAbout | null }
  | { readonly infraction: boolean }
  | { readonly wants: Written | null }
  | { readonly rhythm: { readonly rule: string; readonly from: string } | null }
  | { readonly lookAgain: string | null }
  | { readonly as: Disposition }
  | { readonly phase: PhaseKey; readonly met: boolean }
  | {
      readonly option: Pick<
        OptionShown,
        "summary" | "detail" | "category" | "serves" | "tier" | "lobbies" | "takesUp"
      > & {
        readonly to:
          | Exclude<OptionTo, { readonly is: "office" }>
          | { readonly is: "office"; readonly office: EntityId }
          | null;
        readonly dates: readonly Pick<OptionDate, "date" | "says" | "basis">[];
      };
    }
  | {
      readonly name: Written;
      readonly phases: readonly (Pick<
        ScenarioShown["phases"][number],
        "key" | "name" | "options" | "starts" | "answersHostile"
      > & { readonly checkpoint: { readonly afterDays: number; readonly condition: Written } | null })[];
    };
/** One act in a plan's history: what it concerns, or `null`; whether it chose, declined or changed course; by whom, `null`
 *  for a mark of the machine's; the words given for it, or `null`; and what it put in the place of what stood, `null` for one
 *  that only adds. */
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
  readonly put: PutByAct | null;
};
/** Takes a plan, whether only its decisions, which make its log of them, a position (or `null`) and a limit, and
 *  answers what was done to it, oldest first. A reminder is no act on it. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export const planHistory: Op<
  {
    readonly plan: string;
    readonly decisions: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanAct> & { readonly withheld: boolean },
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
> = planHistoryImpl;

// ---- for the package above, and for the root ----

/** An option proposed for a plan (`slice/plan-replies`): what it would state, in plain words, but for why nobody is
 *  addressed yet and why a day before an event matters (a dependency), reasons that whoever takes it up writes; why; and what of the
 *  record it was reasoned from, by ids: a question, a determination, a norm, a consequence, or one of the project's
 *  earlier plans. */
// canon:t5hfra — Suggested options come from reasoning over the matter, the profile's routes and the team's earlier plans; there is no fixed catalog
export type OptionProposal = {
  readonly plan: string;
  readonly states: Omit<OptionAsked, "summary" | "detail" | "to" | "dates"> & {
    readonly to: Exclude<AddresseeAsked, { readonly is: "undetermined" }> | { readonly is: "undetermined" } | null;
    readonly summary: string;
    readonly detail: string | null;
    readonly dates: readonly {
      readonly says: string;
      readonly basis:
        | Exclude<AsJson<ClockBasis>, { readonly basis: "dependency" }>
        | Omit<Extract<AsJson<ClockBasis>, { readonly basis: "dependency" }>, "why">;
    }[];
  };
  readonly why: string;
  readonly from: readonly string[];
};
/** A plan as the package above asks for it: its project, or `null`; its state; whether the call sees it, or a
 *  published case alone lets it in; and whether the caller may act on it, or why not. */
export type PlanAt = {
  readonly plan: PlanId;
  readonly project: Id<string> | null;
  readonly state: PlanState;
  readonly reads: "sees" | "opened";
  readonly acts:
    | { readonly may: true }
    | { readonly may: false; readonly why: NotASession | CapabilityMissing | PositionCode };
};
/** Takes the handle, the call's context and an id from outside, and returns the plan, or refuses (rule: who sees a
 *  plan). It answers at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const planAt: (plans: Plans, ctx: CallContext, id: unknown) => Outcome<PlanAt, PlanUnknown> = planAtImpl;
/** Takes the handle and where a reply is, or would be, recorded: the action, its project or `null`, and the projects
 *  linked to that one by a reply (`linkedTo` of `slice/action`); and returns the open and paused plans it reaches:
 *  those of any of these projects; or, for an action of no project, the plan that action came from, and those of no
 *  project that share a matter with it. The one the action came from is first, then the newest. Internal: it applies
 *  no sight, and names hidden plans. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export const plansReached: (
  plans: Plans,
  reply: { readonly action: ActionId; readonly project: Id<string> | null; readonly linked: readonly Id<string>[] },
) => readonly PlanId[] = plansReachedImpl;
/** Takes the handle, the call's context, a position (or `null`) and a limit, and returns each reply that marked an
 *  open plan, once for each plan, with when, the newest first: while the reply stands, and the call is given at
 *  least one of its marks (rule: how a mark stands), or would be had it not been settled, or ended by a later reply,
 *  since. After a position that it never gave there is nothing. */
export const repliesThatMarked: (
  plans: Plans,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => PlansPage<{ readonly plan: PlanId; readonly reply: EntryId; readonly at: Instant }> = repliesThatMarkedImpl;
/** Takes the handle, the call's context, a plan and what an option would state, and returns that it may be written
 *  there, or refuses as `writeOption` would. It answers at once. */
export const judgeOption: (
  plans: Plans,
  ctx: CallContext,
  plan: PlanId,
  states: OptionAsked,
) => Outcome<true, OptionRefused, OffendingItems> = judgeOptionImpl;
/** Takes the same, with when it was stated, and returns whether the call may see everything that it names, one that was
 *  taken off the plan or is held no longer being no reason to say otherwise; an event by the id it had then, which one
 *  joined to another since isn't seen by alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const optionSeen: (
  plans: Plans,
  ctx: CallContext,
  plan: PlanId,
  states: OptionAsked,
  stated: Instant,
) => boolean = optionSeenImpl;
/** What an option was adopted from: the proposal, whole as it was proposed; whether the assistant proposed it, with
 *  its run and the versions of the instructions that run was told, each `null` where there is none or it could not
 *  be read; how it was taken up; when it was proposed; and `left`, of an edit, the places (`FreeWords` of `kernel/work`)
 *  at which the member left the words as they were proposed, which are theirs from then on. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type AdoptedFrom = {
  readonly proposal: WorkProposalId;
  readonly proposed: OptionProposal;
  readonly machine: boolean;
  readonly run: RunId | null;
  readonly instructions: readonly string[] | null;
  readonly uptake: OptionUptake;
  readonly at: Instant;
  readonly left: readonly string[];
};
/** Takes the handle, an open transaction of the package above, which it joins, the context of a member's own act, a
 *  plan, what the option states and what it was adopted from; and writes it, undecided, as `writeOption` writes a
 *  new one, keeping the proposal's text beside it from then on; or refuses. It waits for nothing, so how well its
 *  matters are borne out is noted by the consumer: whoever adopts arms the scheduler (`arm`) once that has landed, lest
 *  a change before the next firing go unmarked. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
export const adoptInto: (
  plans: Plans,
  tx: Transaction,
  ctx: CallContext,
  plan: PlanId,
  states: OptionAsked,
  from: AdoptedFrom,
) => Outcome<OptionId, ActRefused | OptionRefused, OffendingItems> = adoptIntoImpl;
/** Takes the handle, the call's context and a plan, and answers it as `readActionPlan` does. */
export const planWhole: (plans: Plans, ctx: CallContext, plan: PlanId) => Promise<Outcome<PlanShown, PlanUnknown>> =
  planWholeImpl;
/** Takes the handle, the call's context and an option, and returns what was proposed as it was, `gone` once it is
 *  expunged or while the call may not see all it names, or `null` for one adopted from no proposal, or that the call
 *  may not see; and how it was taken up, `left` empty unless the call sees all that the option named as it was adopted.
 *  Which of an AI's words may be told is judged by whoever asks (`slice/plan-replies`). */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const adoptedProposal: (
  plans: Plans,
  ctx: CallContext,
  option: OptionId,
) =>
  | (Pick<AdoptedFrom, "uptake" | "left"> &
      ({ readonly proposed: OptionProposal; readonly gone: null } | { readonly gone: "expunged" | "withheld" }))
  | null = adoptedProposalImpl;
/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the plans seen by somebody outside those projects of which an option's
 *  date, or one in the text of the proposal it was adopted from, cites one of the documents. */
export const plansResting: (plans: Plans) => RestingReader = plansRestingImpl;
/** Takes the handle, and returns how a matter stands with whoever sees none of some projects, for `standsOutside` of
 *  `kernel/passages`, under the prefix `MATTER`: as its plan and what it is about stand. Internal: it applies no
 *  sight. */
export const mattersOutside: (plans: Plans) => OutsideReader = mattersOutsideImpl;

// ---- removing what may not be held ----

/** Takes the handle and where the free words of a proposed option stand, and returns what removes those that one run
 *  proposed, beside the options adopted from them, as `WordsForgetter` has it, by the run's id: all but what a member took
 *  as proposed or left as it was. It finds them by the options' own origins, so in a copy put back too. */
// canon:2fvj3r — Expunging
export const forgetsProposed: (plans: Plans, free: FreeWords) => WordsForgetter = forgetsProposedImpl;
/** Takes the acts that wrote what is to go, the ground and why, and removes those words for good wherever they stand
 *  here (rule: whose words), a proposal's with its option's, leaving a tombstone. Who did what and when stays. A
 *  litigation hold stops the confidential ground alone, and only where it covers the plan (`slice/litigation-holds`), or
 *  that can't be told; under any other, as a rule, a locked copy stays. An AI's proposal that a member changed may rest on
 *  anything, so for it the whole team's holds are asked; where they can't be read it stays, told to nobody, and the
 *  consumer removes it within a day after. The answer says neither, since not everybody may know. What is of several plans goes plan by plan, each in
 *  one commit, once every hold is asked. What is gone already is passed over, so the act is repeated after a stop. A
 *  reason that begins with a web address can't be cut later, and is `text_malformed`. It asks for the password. Rung:
 *  terminal, never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFromPlan: Op<
  {
    readonly what: readonly { readonly act: string }[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  OpenRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeFromPlanImpl;

// ---- what members are told ----

/** What an item about a day of the plan's own says: that a checkpoint is to be judged; a review is due; a paused plan
 *  was to be looked at again; or an item of preparation reached the day its member set. */
export type PlanDueCode = "checkpoint_due" | "review_due" | "look_again" | "preparation_due";
/** What an item about a reminder says: that it is the one the member asked for. */
export type OptionReminderCode = "reminder";
/** What an item about a member who left says: that days of the plan were theirs to be told of, or milestones of the
 *  project. */
export type PlanMemberLeftCode = "plan_days_of_one_who_left" | "milestones_of_one_who_left";
/** What an item about a source that ended says: `source`, the citation of the norm or order; `day`, its last day in
 *  force, or with `_by` the latest that may be; and `phases`, how many wait for what is owed no more. `portion_` where the
 *  duty rests on a portion alone, which `portion` names by its path. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export type PlanSourceEndedCode = "source_ended" | "source_ended_by" | "portion_ended" | "portion_ended_by";
/** The kinds of item plans puts before members, for the composition root to bind to the catalog. One about a plan is
 *  seen only by who may see it and what the item is on, and nothing is sent outside the queue.
 *
 *  A To-do for each of an open plan's own days that has come, or a paused one's day to look again, once for the thing
 *  and the day, to whoever is named, and until it ends (rule: the plan's own days). It says nothing of a public body.
 *
 *  A To-do for each reminder whose day has come, to the member who asked for it alone, until it ends
 *  (`remindMeOfOption`). One date is one item: one that has moved to the action's clock (`PlansConsumer`) is
 *  `slice/action-dates`' to tell, and one still to move is not shown where the member has one on that entry.
 *
 *  A Status to a project's owners, once each time a member left it, or the team, and to whom a day of its plans,
 *  not ended yet, would still go had they stayed, or who had asked to be reminded of its milestones (`remindersLeft`
 *  of `slice/project-journal`), a project with no plan too. Who left is read in the owner's own call, from
 *  `projectHistory` and `participants` of `kernel/authority` and from who is active. For a plan of no project it
 *  goes to the administrators, when the member has left the team. It names those days that the owner may see. Dates
 *  under actions are `slice/action-dates`' to tell of.
 *
 *  A Status, once for a plan not closed, a source or its portion and the day it ended, where a phase waits for what is owed no more by
 *  that (`sourceEnded`), as the reader sees it: to whom their checkpoints go, if known to see it, else to all who do. */
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
// canon:xenz0n — One date gives one reminder
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const PLAN_ITEMS: readonly [
  ItemKind<PlanDueCode>,
  ItemKind<OptionReminderCode>,
  ItemKind<PlanMemberLeftCode>,
  ItemKind<PlanSourceEndedCode>,
] = PLAN_ITEMSImpl;

// ---- slots of others ----

/** Takes the handle, and returns the reader `slice/watches` asks (`registerPlanReader`): whether a call may see a
 *  plan, and which of its matters; its project, its matters, each with the projects by which it is seen, and
 *  closing; and since when every duty adopted from a reply to an action serving the matters given has been met, the
 *  latest of them, as last noted, `null` where one is not, none was adopted, or it can't be told. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:j806g1 — A body's promise in a response, or a report's required responses, may be adopted by a member as duties
export const planReader: (plans: Plans) => PlanReader = planReaderImpl;
/** Takes the handle, and returns the reader by which a member's watch mark follows a plan (`registerMarkable` of
 *  `slice/watches`, for the kind `plan`). */
// canon:yjtmcf — Watch mark
export const planMarkable: (plans: Plans) => MarkableReader = planMarkableImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, `over` being the plan, for `slice/litigation-holds`
 *  (`registerRemovedUnderHold`). Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const plansExpungedUnderHold: (
  plans: Plans,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = plansExpungedUnderHoldImpl;
/** The same of an AI's words beside options, which went since something that their run had read was expunged, or the
 *  option's own words were. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposedWordsExpungedUnderHold: (
  plans: Plans,
  after: number | null,
  limit: number,
) => { readonly expunged: readonly DespiteHold<number>[]; readonly next: number | null } =
  proposedWordsExpungedUnderHoldImpl;
