// The contract of `slice/project-journal`: what a project's members gather and write down for it, and the dates they
// set. Its selection holds by reference the material that bears on its work; a milestone waits for questions and steps,
// and is no finding about anybody; a status report is a member's dated account; an interview, a claim to find and a
// shared note are what members recall, kept in their own words. Here too a member keeps, for themself alone, words of
// their own that were checked; and here is told what a project is left with if a member goes.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or a stance. How a project stands on a
// question, and who may read a project and act in it, is `slice/project-stances`'; the draft of a report, and whether
// the project is open, `slice/projects`'. What a member saw or heard firsthand is recorded as testimony by
// `slice/content`, a private note is `slice/understanding`'s until its author shares it, and a step is `slice/steps`'.
// It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Every act and read asks the gate (`gate` of `slice/project-stances`) and judges nothing of it again, and every read,
// count and refusal asks `thingsSeen` there of each thing named. What the selection holds, or a milestone, a report, an
// interview or a claim names, and the call may not see is left out, and the answer says that something is, never what,
// how many or how it stands: whatever it could decide then reads as not told, whether or not it does decide it.
//
// Rule: a member's own words that were checked. They are given to their writer alone, by `ownWords`, while the writer
// is in the project, and whoever else asks is answered in everything exactly as if there were none: no list, count,
// refusal, item, feed, search or export tells of them, neither whether a project is empty, what a member who leaves
// leaves behind, nor what was not brought into another project. One thing alone is told besides, since whoever placed a
// litigation hold and the administrators must hear of it: that words were removed from the project as unlawful to hold
// while the hold stood, and never which (`journalExpungedUnderHold`).
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. So of two acts
// on one milestone the second is `moved`, while two on two milestones both land, though one document holds both, and so
// do two changes of the selection, the second over what the first left. A claim quoted from an account that was
// withdrawn meanwhile is refused; one quoted before it is withdrawn with it. No act writes back a text it read before
// that transaction, so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (`RefusalFact` of `kernel/ops`): the `act` that stands where one was moved, the `milestone`, the `field` of a text or
// a day at fault, with its `size` and `bound` where it is too long. What a package beneath told of its refusal is
// passed on whole, the checker's of a member's own words among it. Nothing in either tells of a thing hidden from the
// caller.
//
// The bound of a page is `PROJECTS_PAGE_MAX`, and those of a text `TEXT_MAX`, of `slice/project-stances`.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  JoinedReader,
  JoinedSinceReader,
  LastJoinedReader,
  NotAnOwner,
  NotAParticipant,
  NotASession,
  OwnMatterReader,
  PauseKind,
  ProjectAbsent,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Contents, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { Finding, SelectionUnknown, TeamText } from "@civicsmith/slice-find";
import type { Inquiries, PersonUnacknowledged, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type {
  ActId,
  CauseWithheld,
  DayMalformed,
  FlagStands,
  KeptWords,
  Moved,
  NotBrought,
  NotDrawnOn,
  NotFlaggedHere,
  NotForYou,
  PositionMalformed,
  ProjectStances,
  ProjectsPage,
  ReasonMissing,
  SlotFilled,
  TextMalformed,
  ThingUnknown,
  TooMany,
  Wording,
  WordsAsked,
  WordsNamed,
  Written,
} from "@civicsmith/slice-project-stances";
import type { StandingActs } from "@civicsmith/slice-standing-acts";
import type { StepId, StepState, Steps, StepUnknown } from "@civicsmith/slice-steps";
import type { Understanding } from "@civicsmith/slice-understanding";
import type { Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { TimelineSource } from "@civicsmith/substrate-time";
import { bringJournal as bringJournalImpl } from "./src/bringing.ts";
import {
  PROJECT_JOURNAL_READINGS as PROJECT_JOURNAL_READINGSImpl,
  projectJournalRebuild as projectJournalRebuildImpl,
} from "./src/copy.ts";
import {
  ACCOUNT_ID as ACCOUNT_IDImpl,
  accounts as accountsImpl,
  changeSelection as changeSelectionImpl,
  INTERVIEW_QUESTIONS as INTERVIEW_QUESTIONSImpl,
  ifTheyLeave as ifTheyLeaveImpl,
  keepInterview as keepInterviewImpl,
  keepOwnWords as keepOwnWordsImpl,
  keepReport as keepReportImpl,
  milestones as milestonesImpl,
  ownWords as ownWordsImpl,
  PROJECT_JOURNAL_PACKAGE as PROJECT_JOURNAL_PACKAGEImpl,
  PROJECT_JOURNAL_TYPES as PROJECT_JOURNAL_TYPESImpl,
  PROJECT_MILESTONES_ID as PROJECT_MILESTONES_IDImpl,
  PROJECT_SELECTION_ID as PROJECT_SELECTION_IDImpl,
  projectSkeleton as projectSkeletonImpl,
  recordClaim as recordClaimImpl,
  remindMeOfMilestone as remindMeOfMilestoneImpl,
  reports as reportsImpl,
  selectionHistory as selectionHistoryImpl,
  selection as selectionImpl,
  setMilestone as setMilestoneImpl,
  shareNote as shareNoteImpl,
  takeOffMilestone as takeOffMilestoneImpl,
  tieToClaim as tieToClaimImpl,
  undoSelection as undoSelectionImpl,
  withdrawAccount as withdrawAccountImpl,
} from "./src/declare.ts";
import { PROJECT_JOURNAL_ITEMS as PROJECT_JOURNAL_ITEMSImpl } from "./src/items.ts";
import { milestonesNow as milestonesNowImpl, selectedNow as selectedNowImpl } from "./src/joined.ts";
import {
  MILESTONE_NEARS_DAYS as MILESTONE_NEARS_DAYSImpl,
  MILESTONES_MAX as MILESTONES_MAXImpl,
} from "./src/milestones.ts";
import { remindersLeft as remindersLeftImpl } from "./src/reminders.ts";
import { SELECTION_MAX as SELECTION_MAXImpl } from "./src/selection.ts";
import {
  journalFlags as journalFlagsImpl,
  lookAtJournalFlag as lookAtJournalFlagImpl,
  registerConfidential as registerConfidentialImpl,
  registerOwnWordsChecker as registerOwnWordsCheckerImpl,
  startProjectJournal as startProjectJournalImpl,
} from "./src/start.ts";
import {
  journalChangedAfter as journalChangedAfterImpl,
  journalChangedSince as journalChangedSinceImpl,
  journalEmpty as journalEmptyImpl,
  journalExpungedUnderHold as journalExpungedUnderHoldImpl,
  lastReport as lastReportImpl,
  PROJECT_JOURNAL_TEAM_TEXTS as PROJECT_JOURNAL_TEAM_TEXTSImpl,
  projectsTimeline as projectsTimelineImpl,
} from "./src/told.ts";
import {
  askJournalWords as askJournalWordsImpl,
  expungeJournalWords as expungeJournalWordsImpl,
  journalWords as journalWordsImpl,
} from "./src/words.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member writes for the project is a bundle's, so that its history, its edges and the week in
 *  which it was done are the record's; the tables hold positions, reminders, and a member's own words that were
 *  checked, of which the record so tells nothing. A purge of a project clears all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const PROJECT_JOURNAL_PACKAGE: PackageDeclaration<ProjectScope> = PROJECT_JOURNAL_PACKAGEImpl;

/** What this package's rows name, for an export. Milestones and accounts go with a copy of either kind, with the
 *  record's own tables, a withdrawn account's words among them. Of this package's none leaves: a member's own words
 *  that were checked, reminders and positions. That the first are left behind is said in every copy alike, by the
 *  table's name. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECT_JOURNAL_READINGS: OwnerReadings = PROJECT_JOURNAL_READINGSImpl;

/** The id kinds of its three bundle types: `PMILE`, a project's milestones; `PSEL`, its selection; `PACCT`, an account
 *  a member gave. Each is opaque, and none is a kind a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
export const PROJECT_MILESTONES_ID: IdKind<"PMILE"> = PROJECT_MILESTONES_IDImpl;
/** As `PROJECT_MILESTONES_ID` says. */
export const PROJECT_SELECTION_ID: IdKind<"PSEL"> = PROJECT_SELECTION_IDImpl;
/** As `PROJECT_MILESTONES_ID` says. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export const ACCOUNT_ID: IdKind<"PACCT"> = ACCOUNT_IDImpl;
/** An account's id: a status report's, an interview's, a shared note's or a claim's. */
export type AccountId = Id<"PACCT">;

/** The bundle types, for the composition root to give to `bindRecordPackage`. Each bundle is created by the first act
 *  that needs it, and every move of a state binds, so a member alone makes it.
 *  - `project_selection`, one for each project, with no states but the one: it cites each thing selected.
 *  - `project_milestones`, one for each project, with no states but the one: it holds every milestone, those taken off
 *    among them, and cites each question and step they wait for.
 *  - `project_account`: `kept`, or `withdrawn`, which a shared note, a claim and an interview may become. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const PROJECT_JOURNAL_TYPES: readonly BundleType[] = PROJECT_JOURNAL_TYPESImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type ProjectJournal = Branded<object, "ProjectJournal">;

/** The hold by which `slice/projects` makes one act and one page of what the three packages of a project keep. The
 *  composition root gives it to that package and to no other. */
export type JournalForProjects = Branded<object, "JournalForProjects">;

/** What this package is given at startup: its store handle and its hold on the record, neither of which names a project
 *  yet; its holds on ops, the scheduler and items, bound with `PROJECT_JOURNAL_ITEMS`; the handles of the packages it reads;
 *  authority's readers, by which it is told who has joined and since when, or had as they left, and whether a project is a member's own
 *  matter; the team's jurisdiction, in whose zone a day is read; the clock and the
 *  randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started, by which this package reads its own documents, whose showing `gate` judges, and every place of a step that
 *  a milestone waits for, which is shown to nobody. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectJournalStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly steps: Steps;
  readonly understanding: Understanding;
  readonly contents: Contents;
  readonly finding: Finding;
  readonly entities: Entities;
  readonly acts: StandingActs;
  readonly contribute: ContributeReader;
  readonly joined: JoinedReader;
  readonly joinedSince: JoinedSinceReader;
  readonly lastJoined: LastJoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly everyProject: EveryProjectReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package registers with the scheduler. It goes through the projects, hidden ones included, a bounded batch a
 *  firing, what has waited longest first, and wants no wake while no flag stands. It asks no outside host and no AI.
 *  What it reads with sight of everything reaches no member. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
export type ProjectJournalConsumer =
  /** Once a day it reads the record's flags on what this package keeps. Where nothing is left under one but events that
   *  a look settled and those that nobody can be told of any more, as once what they were on was purged, or the flag is
   *  on a report whose question was purged, it clears the flag by a re-evaluation that says so, since no
   *  member is shown it and none could look. */
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "project-journal-flags";

/** Takes what this package is given; registers with the record the kinds of edge below; registers its
 *  consumer and its producer of items; provides every op below; and returns the handle, with the hold for `slice/projects`, or refuses. Called once
 *  by the composition root, at startup, after `slice/project-stances` and before `slice/projects`. Whatever it
 *  tells is worked out when it is asked.
 *
 *  Every op that looks admits whoever the gate lets read, but for those said to admit a session alone. Every authored
 *  op admits whom the gate lets act and who holds contribute, but for `remindMeOfMilestone` and `withdrawAccount`,
 *  which need no capability. No op here proposes. None is refused because the project is closed.
 *
 *  **Edges.** `selects`, from the selection to each thing in it; `milestones_name`, from the milestones to each
 *  question and step one waits for, severed once none that stands does; `says_found`, from a claim to what was found;
 *  `recounts`, from an account to what else it names: what a report rests on, the question it is on, the step an
 *  interview was done as, the steps taken for a claim and the body it is about. None is a leg or evidence. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:75741y — Severing an edge discharges support, never connection
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const startProjectJournal: (
  start: ProjectJournalStart,
) => Outcome<
  { readonly journal: ProjectJournal; readonly joining: JournalForProjects },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startProjectJournalImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: the feed
 *  below goes on past its last position. Reminders and a member's own words don't come back, and nothing says for whom
 *  there were any. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const projectJournalRebuild: (journal: ProjectJournal) => OwnerRebuild = projectJournalRebuildImpl;
/** What a refusal of a joined member's act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | NotForYou;

// ---- the selection ----

/** Something a project selected: a document, a finding or question, an entry of the registry, a fact or any other thing
 *  the record holds, by its id; or a passage. What another project alone keeps, or was retired, can be named by nothing
 *  new, here or in a report or a claim, and is refused as unknown. */
// canon:1zq178 — A retired object is not citable by any path
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export type Selected = { readonly record: Id<string> } | { readonly piece: PieceNamed };
/** A thing selected as an op is given it, unchecked. */
export type SelectedAsked = { readonly record: string } | { readonly piece: PieceAsked };
/** The most things one selection holds, of what whoever adds to it may see, and the most one act adds or removes. Where
 *  the record itself holds no more, `too_many` comes without a bound. */
// canon:m3nb22 — A count is a disclosure
export const SELECTION_MAX: { readonly held: 5000; readonly atOnce: 500 } = SELECTION_MAXImpl;
/** A held set of `slice/find`'s changed since the member saw it, or that cannot be told, and they did not say to go on.
 *  Nothing is selected. */
export type SetMoved = "set_moved";
/** One change of a selection: what was added and what was removed, of what the caller may see; by whom, when, and why,
 *  or `null`; and the change it undid, or `null`. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export type SelectionChange = {
  readonly act: ActId;
  readonly added: readonly Selected[];
  readonly removed: readonly Selected[];
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly undid: ActId | null;
};
/** Takes a project; things to add, named one by one or as a set `slice/find` holds, with whether to go on though that
 *  set has moved; things to remove; and why, or `null`; and changes what the project selected. It holds each by
 *  reference. What is there already, or not there, is passed over. That something was selected is told nowhere outside
 *  the project, nor to whoever brought it in. Admitted to any joined member who holds contribute. Rung: reversible. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
// canon:fycvfs — A project's interest in material is a property of the project
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
export const changeSelection: Op<
  {
    readonly project: string;
    readonly add: readonly SelectedAsked[] | { readonly held: string; readonly thoughMoved: boolean };
    readonly remove: readonly SelectedAsked[];
    readonly why: string | null;
  },
  { readonly change: SelectionChange | null },
  ActRefused | ThingUnknown | SelectionUnknown | SetMoved | TooMany | TextMalformed,
  "authored"
> = changeSelectionImpl;
/** There is no such change, or nothing of it is left to undo. */
export type NothingToUndo = "nothing_to_undo";
/** Takes a project and a change of its selection, and undoes it by a change of its own: what it added goes and what it
 *  removed comes back, as far as nobody changed the same thing since. Rung: reversible. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export const undoSelection: Op<
  { readonly project: string; readonly change: string },
  { readonly change: SelectionChange },
  ActRefused | NothingToUndo | TooMany,
  "authored"
> = undoSelectionImpl;
/** Takes a project, a position (or `null`) and a limit, and answers what it selected, the newest first, with who chose
 *  each and when. A thing the record holds no longer is given with `gone`. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const selection: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<{
    readonly selected: Selected;
    readonly by: Actor;
    readonly at: Instant;
    readonly gone: boolean;
  }>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = selectionImpl;
/** Takes a project, a position (or `null`) and a limit, and answers each change of its selection, newest first. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export const selectionHistory: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<SelectionChange>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = selectionHistoryImpl;

/** Takes a project the caller was invited to and has not joined, or sees in full, a position (or `null`) and a limit,
 *  and answers what an invited member may see of it here: the questions it draws on, by their words, and the documents
 *  it selected, one of which it selected a passage among them, each once, of those the caller may see in the shared
 *  record. It gives no passage, no stance, no selection of anything else, no objective and no name of a member, and says
 *  of nothing that it was left out. The actions the project initiates, the skeleton's third part, are `slice/action`'s
 *  to answer. Admitted to a session alone. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const projectSkeleton: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly items: readonly (
      | { readonly question: QuestionId; readonly words: string }
      | { readonly document: Id<string> }
    )[];
    readonly next: string | null;
  },
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | PositionMalformed,
  "look"
> = projectSkeletonImpl;

// ---- milestones ----

// A milestone. It has no states of its own: how it stands is worked out at each reading, of what the reader may see.
//
//   what it waits for               reads       and the milestone
//   concluded by this project       done        `met` once all are
//   an ended step                   done
//   any other                       not yet     `open`
//   a question set aside or left    stuck       `stuck`, whatever else stands
//   a step set aside or deleted     stuck
//   withheld from the reader        not given   `undetermined`, where nothing shown is stuck
//
// One taken off whole waits for nothing and reads `taken_off`, whatever it had waited for. Every change of it is an act
// (`setMilestone`, `takeOffMilestone`), and nothing leads back from "taken off". A step's place is kept beside it, so
// that a step deleted is still told to whoever could see it there, and to nobody else.
//
// A reminder is set for a day; it is due once, from that day; and it ends when its member sets another or none, or
// leaves the project. It is kept with since when they had then been in the project without a break, so that it has
// ended once they left, though they were back before anybody looked.

/** A milestone's name within its project, given when it is set. */
export type MilestoneKey = Branded<string, "MilestoneKey">;
/** Something a milestone waits for. */
// canon:twv1mv — Milestone
export type WaitsFor = { readonly question: QuestionId } | { readonly step: StepId };
/** Something a milestone waits for, unchecked. */
export type WaitsForAsked = { readonly question: string } | { readonly step: string };
/** The most milestones of a project that stand at once, and the most things one waits for. */
export const MILESTONES_MAX: { readonly standing: 100; readonly items: 100 } = MILESTONES_MAXImpl;
/** How many local days before its day a milestone reads `nearing`. */
export const MILESTONE_NEARS_DAYS: 7 = MILESTONE_NEARS_DAYSImpl;
/** How one thing waited for stands: done; not yet; or stuck, since the project deferred, dismissed or left the
 *  question, or the step was set aside or deleted, which is told of one to whoever could see it where it was taken. A
 *  question is done once this project stands concluded on it, and a step once it has ended, whatever came of it. */
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
export type WaitsForShown = WaitsFor & { readonly stands: "done" | "not_yet" | "stuck" };
/** A milestone: its name; the last act on it, which the next one names (`Moved` of `slice/project-stances`); what the
 *  project calls it, its day; what it waits for, of what the caller may see; how it stands; how its day looks; who set
 *  it and when; what was taken off it, by whom, when and why, of what the caller may see; and whether something it
 *  waits for, or that was taken off, is withheld from the caller. It is `stuck` where anything shown is; else
 *  `undetermined` where something is withheld, however that stands; else `met` when all is done, and `open` when not.
 *  Its day reads `overdue` only while something shown is not done, and `looks` is `null` once it is met, or its day is
 *  past and nothing shown is left to do. One taken off whole is `taken_off`, whatever it waited for, waits for nothing,
 *  and has no `looks`; what it waited for is in what was taken off it. It is the project's own date and says nothing of
 *  any public body. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:twv1mv — Milestone
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export type Milestone = {
  readonly milestone: MilestoneKey;
  readonly act: ActId;
  readonly name: Written;
  readonly day: string;
  readonly waitsFor: readonly WaitsForShown[];
  readonly stands: "met" | "open" | "stuck" | "undetermined" | "taken_off";
  readonly looks: "ahead" | "nearing" | "overdue" | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly takenOff: readonly {
    readonly item: WaitsFor;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
  }[];
  readonly remindMe: string | null;
  readonly withheld: boolean;
};
/** The project has no milestone of that name. */
export type MilestoneUnknown = "milestone_unknown";
/** A milestone waits for nothing, or nothing would be left for it to wait for. */
export type WaitsForNothing = "waits_for_nothing";
/** Takes a project, a milestone it revises or `null` for a new one, what to call it, its day, what it waits for, why,
 *  `null` only for a new one, and the act they saw last on it; and sets it. It waits for questions the project draws on
 *  and steps the member may see; one that was dismissed for the team meanwhile is refused as `question_unknown`, unless
 *  it was waited for already. Whatever it waited for that the new list leaves out is taken off, on the record, with
 *  that reason (`takenOff`), as `takeOffMilestone` does; what is withheld from the member stays, and the answer says
 *  that something is, and the bound counts only what they give. Rung: reversible. */
// canon:twv1mv — Milestone
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export const setMilestone: Op<
  {
    readonly project: string;
    readonly milestone: string | null;
    readonly name: Wording;
    readonly day: string;
    readonly waitsFor: readonly WaitsForAsked[];
    readonly reason: string | null;
    readonly was: string | null;
  },
  { readonly milestone: Milestone },
  | ActRefused
  | MilestoneUnknown
  | Moved
  | ReasonMissing
  | QuestionUnknown
  | NotDrawnOn
  | StepUnknown
  | WaitsForNothing
  | TooMany
  | DayMalformed
  | TextMalformed,
  "authored"
> = setMilestoneImpl;
/** Takes a project, a milestone, something it waits for, or `null` for the whole milestone, why, and the act they saw
 *  last on it; and takes it off, on the record. What is left decides how the milestone stands, and what was taken off
 *  stays beside it, so that one met without it says so. Its last item is not taken off but with the milestone. Rung:
 *  reasoned. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export const takeOffMilestone: Op<
  {
    readonly project: string;
    readonly milestone: string;
    readonly item: WaitsForAsked | null;
    readonly reason: string;
    readonly was: string;
  },
  { readonly milestone: Milestone | null },
  ActRefused | MilestoneUnknown | Moved | ThingUnknown | WaitsForNothing | TextMalformed,
  "authored"
> = takeOffMilestoneImpl;
/** Takes a project, a milestone and the day on which the caller would be reminded of it, or `null` for none. It is seen
 *  by them alone while they are in the project, and ends when they leave it: the owners are then told once which
 *  milestones had one (`remindersLeft`). It needs no capability. */
export const remindMeOfMilestone: Op<
  { readonly project: string; readonly milestone: string; readonly on: string | null },
  { readonly milestone: Milestone },
  ArgumentsMalformed | NotASession | NotForYou | MilestoneUnknown | DayMalformed,
  "authored"
> = remindMeOfMilestoneImpl;
/** Takes a project, a position (or `null`) and a limit, and answers its milestones, those that stand first and by their
 *  day, then those taken off. */
// canon:twv1mv — Milestone
export const milestones: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<Milestone>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = milestonesImpl;

// ---- status reports ----

/** A status report as a member kept it: on the project, or on one of its questions; its words, which are never changed;
 *  what it rests on, of what the caller may see, each with whether the record holds it no longer; whether anything it
 *  rests on is withheld from them; the report it corrects, or `null`, and those that correct it; by whom and when. A
 *  document removed under it takes none of its words and flags it (`flagsOn` of `slice/projects`), and a member judges
 *  whether they may still be held. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:e2q1k0 — Status report
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export type StatusReport = {
  readonly report: AccountId;
  readonly question: QuestionId | null;
  readonly text: Written;
  readonly rests: readonly { readonly record: Id<string>; readonly gone: boolean }[];
  readonly withheld: boolean;
  readonly corrects: AccountId | null;
  readonly correctedBy: readonly AccountId[];
  readonly by: Actor;
  readonly at: Instant;
};
/** No account of that kind has the id in this project. */
export type AccountUnknown = "account_unknown";
/** Takes a project, a question or `null`, the report's words, what it rests on, and the report it corrects or `null`;
 *  and keeps it as the member's dated account. None is ever asked for, due or reminded of, and none is published. Rung:
 *  reversible. */
// canon:e2q1k0 — Status report
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export const keepReport: Op<
  {
    readonly project: string;
    readonly question: string | null;
    readonly text: Wording;
    readonly rests: readonly string[];
    readonly corrects: string | null;
  },
  { readonly report: StatusReport },
  ActRefused | QuestionUnknown | NotDrawnOn | AccountUnknown | ThingUnknown | TooMany | TextMalformed,
  "authored"
> = keepReportImpl;
/** Takes a project, a question or `null` for all, a position (or `null`) and a limit, and answers the reports kept,
 *  newest first. */
// canon:e2q1k0 — Status report
export const reports: Op<
  {
    readonly project: string;
    readonly question: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<StatusReport>,
  ArgumentsMalformed | NotForYou | QuestionUnknown | PositionMalformed,
  "look"
> = reportsImpl;

// ---- what members recall: the interview, claims to find, shared notes ----

// An account is kept, or withdrawn by its author, or its words are expunged, whichever of the two came. Withdrawing one
// withdraws in the same commit every claim quoted from it, whoever recorded that, and nothing else of the claim.
//
// A claim is as recalled, whether anybody has looked being told by its steps: none taken, one planned or under way,
// each ended or set aside. It is found once a member ties what was found, and as recalled again once a member says that
// it isn't found after all. Neither moves its words.

/** The questions of the intake interview, in order: what happened; which public body, and where; since when; what was
 *  promised or expected, and by whom; what the member already has; and what they want to come of it. A member who fills
 *  in the page and one who speaks with the assistant are asked these and no others. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
export const INTERVIEW_QUESTIONS: readonly [
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
] = INTERVIEW_QUESTIONSImpl;
/** One of them. */
export type InterviewQuestion = (typeof INTERVIEW_QUESTIONS)[number];
/** An interview as a member kept it: their answers, each in their own words, one not given left out; the step it was
 *  done as, or `null`; whether that step is withheld from the caller, `null` in its place; the one it corrects, and
 *  whether it was withdrawn since. It is narrative: it says where to look, and is never evidence, a leg or what a
 *  public body said. What the member saw or heard firsthand is evidence once they record it as testimony, by
 *  `slice/content`'s `recordObservation`, which a screen offers beside such an answer; the observation is then what a
 *  leg cites, and may be tied to a claim as what was found. */
// canon:9xnnhg — What a member saw or heard firsthand may be recorded as testimony
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type Interview = {
  readonly interview: AccountId;
  readonly is: "as_recalled";
  readonly answers: readonly { readonly to: InterviewQuestion; readonly answer: Written }[];
  readonly step: StepId | null;
  readonly withheld: boolean;
  readonly corrects: AccountId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes a project, the member's answers, which they have checked, the step it was done as or `null`, the interview it
 *  corrects or `null`, and the persons in no public role they mean to name; and keeps it. Nothing is made a question, a
 *  step or an objective by it. Rung: reversible. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const keepInterview: Op<
  {
    readonly project: string;
    readonly answers: readonly { readonly to: InterviewQuestion; readonly answer: Wording }[];
    readonly step: string | null;
    readonly corrects: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly interview: Interview },
  ActRefused | StepUnknown | AccountUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = keepInterviewImpl;

/** A private note a member shared with the project: its words as they were then, `null` once withdrawn or expunged; that
 *  it is narrative; who shared it and when; and who withdrew it and when, or `null`. A change of the author's own note
 *  never reaches it. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export type SharedNote = {
  readonly note: AccountId;
  readonly is: "narrative";
  readonly text: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** The caller keeps no note of that name. */
export type NoteUnknown = "note_unknown";
/** Takes a project, one of the caller's own private notes and the persons in no public role they mean to name; and keeps
 *  a copy for the project's members to read, saying that it was shared. It is never evidence and never published. The
 *  note itself stays as private as it was. Rung: reversible. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const shareNote: Op<
  { readonly project: string; readonly note: string; readonly acknowledged: readonly string[] },
  { readonly shared: SharedNote },
  ActRefused | NoteUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = shareNoteImpl;
/** The account is another member's, who alone may withdraw it, still here or not; or is of a kind nobody withdraws. */
export type NotYoursToWithdraw = "not_yours_to_withdraw";
/** The account was withdrawn already. */
export type WithdrawnAlready = "withdrawn_already";
/** Takes a project and a shared note, an interview or a claim, and withdraws it: its words are shown to nobody from
 *  then on, nor are they in any claim quoted from it, whoever recorded that, which stands without them from the same
 *  commit on, and is found by them in no search; and the project's record says that it was given and withdrawn, by whom
 *  and when. Its author alone may: no owner and no administrator does, and once the author has left the team or the
 *  project nobody does. It needs no capability. Withdrawing destroys nothing: what may not be held is expunged
 *  (`expungeFromProject` of `slice/projects`), whoever wrote it. Rung: reversible, since its author may give it again.
 */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const withdrawAccount: Op<
  { readonly project: string; readonly account: string },
  { readonly withdrawn: { readonly by: Actor; readonly at: Instant } },
  ArgumentsMalformed | NotASession | NotForYou | AccountUnknown | NotYoursToWithdraw | WithdrawnAlready,
  "authored"
> = withdrawAccountImpl;

/** A claim in what a member recalls, about what a public body said or did: its words, in the member's own; the
 *  interview or shared note it is quoted from, or `null`, whose words they then stay, gone when those go; which body,
 *  or `null`; and how it stands. `as_recalled` until a member ties what was found, whatever a step came upon: then
 *  whether anyone has looked, by the steps taken to find it, and what they found at the last: `looking` where a step
 *  shown is planned or under way, whatever else there is, and `undetermined` where none is and a step is withheld,
 *  however that stands. `found`: what the record holds of it, `null` where the caller may not see that, by whom it was
 *  tied and when; the claim stays the member's words, and what is found speaks for itself. `withheld` says that the
 *  body, a step or what was found is withheld from the caller, which `null` in the place of one doesn't tell apart from
 *  none. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
// canon:2gckj4 — In an answer, each baseline names what it rests on, and whether anyone has looked
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type RecalledClaim = {
  readonly claim: AccountId;
  readonly text: Written;
  readonly from: AccountId | null;
  readonly body: EntityId | null;
  readonly steps: readonly { readonly step: StepId; readonly state: StepState }[];
  readonly stands:
    | { readonly is: "as_recalled"; readonly looked: "not_yet" | "looking" | "looked_not_found" | "undetermined" }
    | { readonly is: "found"; readonly found: Selected | null; readonly by: Actor; readonly at: Instant };
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** The words are not in the account they are said to be from, or that was withdrawn or expunged and holds none. */
export type NotInAccount = "not_in_account";
/** Takes a project, a claim in the member's words, the account it is quoted from or `null`, the body it is about or
 *  `null`, and the persons in no public role they mean to name; and keeps it as something to find. Words quoted from an
 *  account are given with it, and stay under its author's say (`withdrawAccount`). Rung: reversible. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const recordClaim: Op<
  {
    readonly project: string;
    readonly text: Wording;
    readonly from: string | null;
    readonly body: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly claim: RecalledClaim },
  ActRefused | AccountUnknown | NotInAccount | EntityUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = recordClaimImpl;
/** Takes a project, a claim, and a step taken to find it, or what was found, or `null` to say that it is not found after
 *  all; and ties it. It judges nothing of the claim and makes nothing evidence. Rung: reversible. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const tieToClaim: Op<
  {
    readonly project: string;
    readonly claim: string;
    readonly tie: { readonly step: string } | { readonly found: SelectedAsked | null };
  },
  { readonly claim: RecalledClaim },
  ActRefused | AccountUnknown | StepUnknown | ThingUnknown,
  "authored"
> = tieToClaimImpl;
/** Takes a project, the kinds asked for or `null` for all, a position (or `null`) and a limit, and answers what its
 *  members recalled and shared, newest first, one withdrawn without its words. */
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const accounts: Op<
  {
    readonly project: string;
    readonly kinds: readonly ("interview" | "shared_note" | "claim")[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<Interview | SharedNote | RecalledClaim>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = accountsImpl;

// ---- a member's own words, checked and kept for them alone ----

/** What the member says of one sentence of their own words, named by its words exactly as the text has them, unchecked:
 *  how it is stated, and what it cites, in the form that the package which checks them takes (`slice/filings`'
 *  `SentenceMark`). */
export type OwnMark = {
  readonly sentence: string;
  readonly as: OwnSentence["as"];
  readonly cites: readonly JsonValue[];
};
/** One sentence of a member's own words with its check: its words; how the member states it; what it cites, as the
 *  package that checks them reads it; what the record does not bear out in it or contradicts, each by its code with the
 *  words it is of, or `null`; and how the claim or position in it stands to the record. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnSentence = {
  readonly words: string;
  readonly as: "fact" | "opinion" | "question" | "own_doing";
  readonly cites: readonly JsonValue[];
  readonly faults: readonly { readonly code: string; readonly said: string | null }[];
  readonly stands: "supported" | "not_supported" | "contradicted";
};
/** The project is not a member's own matter: hidden now, and joined by nobody but its creator, ever (`OwnMatterReader`
 *  of `kernel/authority`). */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type NotOwnHidden = "not_own_hidden";
/** Nothing here can check the words (`registerOwnWordsChecker`), so they are not kept. */
export type OwnWordsUnchecked = "own_words_unchecked";
/** Words a member keeps with their check: the act that kept them; the words, their language and the check, `null` once
 *  expunged, with whether something they cite is withheld from their writer now, and so left out; and when. The check
 *  is as it stood then, and is never made again by itself. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnWords = {
  readonly act: ActId;
  readonly kept: {
    readonly words: string;
    readonly language: string;
    readonly sentences: readonly OwnSentence[];
    readonly withheld: boolean;
  } | null;
  readonly at: Instant;
};
/** Takes the caller's own hidden project, words of their own, what they say of each sentence and the language, a tag;
 *  has the words checked against the record, and keeps the two together. A check is never taken from the caller. The
 *  words are at most `TEXT_MAX.account` long; a mark or a language that the checking refuses is refused by its own
 *  code.
 *
 *  They are the member's and never the team's act. They are read by `ownWords` alone, by their writer alone, also once
 *  somebody else joins the project or it is made discoverable or opened (`registerOpened` of `slice/project-stances`),
 *  and by nobody once the writer has left it. No case, search, export, item, count or other read of this package holds
 *  or tells of them, but that some words, never that they were these, were removed under a hold
 *  (`journalExpungedUnderHold`). So this package tells the one that limits a document nothing of a text that cites it,
 *  though one may: that would tell of the words. Every id in a cite is asked of `thingsSeen` at each reading in its
 *  place, and a cite with one that is withheld or untold is left out. What may not be held is removed by
 *  `expungeFromProject` of `slice/projects`, at their writer's own act alone. Rung: reversible: it commits nobody to
 *  anything. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const keepOwnWords: Op<
  {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly OwnMark[];
    readonly language: string;
  },
  { readonly own: OwnWords },
  ActRefused | NotOwnHidden | OwnWordsUnchecked | TextMalformed | ForeignCode,
  "authored"
> = keepOwnWordsImpl;
/** Takes a project, a position (or `null`) and a limit, and answers the caller's own words kept there, newest first.
 *  That somebody else kept any is told to nobody. A caller the gate lets in who takes no part in the project, a writer
 *  who has left it among them, is answered none. Admitted to a session alone. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const ownWords: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  { readonly items: readonly OwnWords[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | NotForYou | PositionMalformed,
  "look"
> = ownWordsImpl;

/** Checks words a member wrote, for the project given, by the rules `slice/filings`' `checkOwnWords` has, and answers
 *  every sentence of them in order; or refuses, `not_own_hidden` or a code of its own. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnWordsChecker = (
  ctx: CallContext,
  asked: {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly OwnMark[];
    readonly language: string;
  },
) => Promise<Outcome<readonly OwnSentence[], NotOwnHidden | ForeignCode>>;
/** Takes the handle and the checker `slice/filings` offers, and registers it; there is one. Until it is, no member's own
 *  words are kept. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const registerOwnWordsChecker: (journal: ProjectJournal, checker: OwnWordsChecker) => Outcome<true, SlotFilled> =
  registerOwnWordsCheckerImpl;

// ---- when a member leaves ----

/** Answers how many pieces of confidential material limited to a project a member alone can open further, or `null`
 *  where it cannot be read. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type ConfidentialReader = (project: Id<string>, member: Actor) => number | null;
/** Takes the handle and the reader of the package that keeps who limited what, and registers it; there is one. Until it
 *  is, `ifTheyLeave` says that the count cannot be told. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const registerConfidential: (journal: ProjectJournal, reader: ConfidentialReader) => Outcome<true, SlotFilled> =
  registerConfidentialImpl;

/** What a project is left with if a member goes, from it or from the team: whether they are its only active owner; how
 *  many accounts of theirs still stand that they alone may withdraw, and nobody could once they are gone, their own
 *  words that were checked being told to nobody (rule: a member's own words that were checked); which of the project's
 *  watches, named requests and sweeps present as them, a request under the kind `watch`, as authority names the two;
 *  and how many pieces of confidential material limited to this project they alone can open, as a count, for them to
 *  hand to another of its members first. The last two are `null` where they cannot be read, which is said and never
 *  taken for none.
 *
 *  Leaving the team pauses each of those that present as them, until another member takes it over
 *  (`slice/standing-acts`' `takeOverAct`). Leaving the project alone pauses none: each goes on presenting as them, who
 *  are still a member of the team, until another takes it over by the same act. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:2v5tcg — A project always has an owner
export type IfTheyLeave = {
  readonly onlyOwner: boolean;
  readonly accounts: number;
  readonly behind: readonly { readonly kind: PauseKind; readonly ref: Id<string> }[] | null;
  readonly confidential: number | null;
};
/** The member has not joined the project. */
export type MemberNotJoined = "member_not_joined";
/** Takes a project and a member who has joined it, or `null` for the caller, and answers what it is left with if they
 *  go. It stops nobody from leaving and nobody from removing them.
 *
 *  Nothing kept here, in `slice/project-stances` or in `slice/projects` changes when a member leaves the team or the
 *  project. What they wrote stays, under their handle; a conclusion, a bar, a milestone or a closing of theirs stands
 *  until somebody still there changes it. Their reminders end (`remindersLeft`). What only they could withdraw, nobody
 *  does from then on. No item here is told to owners alone, so a project with no active owner is told all that another
 *  is. Admitted to the member themself, and to an owner of the project about another, in a session. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:r8gy5z — Only an owner removes a participant
export const ifTheyLeave: Op<
  { readonly project: string; readonly member: string | null },
  IfTheyLeave,
  ArgumentsMalformed | NotASession | NotForYou | NotAnOwner | MemberNotJoined,
  "look"
> = ifTheyLeaveImpl;

// ---- what members are told ----

/** What an item about a milestone says: that its day has passed with something still to do; that something it waits for
 *  is stuck besides; or that it is the reminder the member asked for. With each come `milestone`, what the project calls
 *  it, and its `day`; once the name was expunged each is said by its code that ends in `_unnamed`, with the day alone. */
export type MilestoneCode =
  "overdue" | "overdue_and_stuck" | "overdue_unnamed" | "overdue_and_stuck_unnamed" | ReminderCode;
/** Those of a reminder. */
export type ReminderCode = "reminder" | "reminder_unnamed";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told
 *  only to members who have joined the project, in their own queue. It is worked out under its reader's own sight when
 *  it is answered: that it is there, its code and its dates are what that reader's own `milestones` says. So one that
 *  rests on what a reader may not see is not there for them, and nothing tells them that it is for a colleague.
 *
 *  *A milestone overdue,* a Status item, once for each day set, to all who have joined. It offers `setMilestone` and
 *  `takeOffMilestone`, and leaves once the milestone is met, moved or taken off. It is not told of a project that is
 *  closed, nor while that can't be told (`lifeOf` of `slice/project-stances`).
 *
 *  *A reminder of a milestone,* a To-do, to the member who asked for it alone, once, in a closed project too. It leaves
 *  by `remindMeOfMilestone`. */
// canon:twv1mv — Milestone
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:rj5yxh — Civicsmith sends no email
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:m3nb22 — A count is a disclosure
export const PROJECT_JOURNAL_ITEMS: readonly [
  milestoneOverdue: ItemKind<Exclude<MilestoneCode, ReminderCode>>,
  milestoneReminder: ItemKind<ReminderCode>,
] = PROJECT_JOURNAL_ITEMSImpl;

// ---- one act and one page of three packages, for `slice/projects` alone ----

/** Takes the hold, the call's context, a project the caller may read, a position (or `null`) and a limit, and returns
 *  what the project selected, of what is held and the call may see, the newest first, and nothing of what was passed
 *  over. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const selectedNow: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => { readonly selected: readonly Selected[]; readonly next: string | null } = selectedNowImpl;

/** Takes the hold, the call's context and a project the caller may read, and returns its milestones that stand, as
 *  `milestones` reads them for that caller, by their day, and whether anything is withheld: for the draft of a report.
 */
export const milestonesNow: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
) => Promise<{ readonly milestones: readonly Milestone[]; readonly withheld: boolean }> = milestonesNowImpl;

/** Takes the hold, a project and one of its questions, or `null` for all its work, and returns when the last report was
 *  kept on just that, or `null` where none was. */
export const lastReport: (
  joining: JournalForProjects,
  project: Id<string>,
  question: Id<string> | null,
) => Instant | null = lastReportImpl;

/** Takes the hold, the call's context, a project the caller may read, a position (or `null`) and a limit, and returns
 *  the flags on what this package keeps: on the selection, on the milestones, and on each account. Of each,
 *  what nobody looked at yet. One whose every cause is withheld from the caller is left out, and `withheld` says so, or
 *  `sourceWithheld` where it would tell of a source, as `stanceFlags` of `slice/project-stances` answers. One under
 *  which only acts stand that the caller may not be told of (`flagEventsSeen` there) is left out unsaid. */
// canon:tnxf4b — The removal of cited material is never silent
export const journalFlags: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly flags: readonly (FlagStands & { readonly on: "selection" | "milestones" | AccountId })[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
} = journalFlagsImpl;

/** Takes the hold, the context of a member's own act, a project, one of those flags, what they found and the stamp
 *  they were shown (`FlagStands`), and records it, as `lookedAtFlag` of `slice/projects` promises of this package's,
 *  clearing no other package's flag; or refuses, `moved`, where they would be told now of anything that is not in that
 *  stamp. What they were shown is told no more, and the record's flag is cleared once everything under it was looked at
 *  so or can be told to nobody any more: `cleared` says the first alone. The record's own note is a fixed sentence and never the member's words. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookAtJournalFlag: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  on: "selection" | "milestones" | AccountId,
  note: Wording,
  seen: string,
) => Outcome<
  { readonly cleared: true },
  NotForYou | NotASession | CapabilityMissing | NotFlaggedHere | CauseWithheld | Moved | TextMalformed,
  OffendingItems
> = lookAtJournalFlagImpl;

/** Takes the hold, the call's context, a project the caller may read, a position (or `null`) and a limit, and returns
 *  every text members wrote in what this package keeps for the project, those replaced among them, newest first. A
 *  withdrawn account's words are not given, and can still be expunged by its act. A text on a question that is withheld
 *  from the caller is left out, and `withheld` says so, or `sourceWithheld` where it would tell of a source. What
 *  was written on looking at a flag is left out unsaid where they may be told of nothing that was looked at
 *  (`flagLookSeen` and `thingsSeen` of `slice/project-stances`), and so from everybody once all of that was purged.
 *  Of a member's own words that were checked it tells nothing. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const journalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly words: readonly KeptWords<
    "selection" | "milestone" | "report" | "interview" | "shared_note" | "claim" | "flag"
  >[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
} = journalWordsImpl;

/** Takes the hold, the context of a member's own act, a project, which words and a ground, and answers which of them
 *  this package holds, or held, having asked the litigation hold of each bundle that has them, every claim quoted from
 *  an account named among them; or refuses. It removes nothing. The act of the caller's own words that were checked is
 *  answered too, any hold in the team being asked of it, since it is of no bundle; that of another member's is in
 *  neither list, as one that names nothing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askJournalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  words: WordsNamed,
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked, HoldInPlace | HoldUnknown, OffendingItems>> = askJournalWordsImpl;

/** Takes the same with why, and the acts answered as held, and removes their words, as `expungeStanceWords` of
 *  `slice/project-stances` does of its own: a claim quoted from an account goes before the account, so that a stop
 *  between leaves no quotation of what is gone. That a member's own words went is recorded in the store's own
 *  tombstone, and told only as `journalExpungedUnderHold` says. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungeJournalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  acts: readonly ActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>> = expungeJournalWordsImpl;

/** Takes the hold and a project, and answers whether nothing was ever written for it in what this package keeps. A
 *  reminder, and a member's own words that were checked, are not counted. */
export const journalEmpty: (joining: JournalForProjects, project: Id<string>) => boolean = journalEmptyImpl;

/** Takes the hold, a project and an instant, and answers whether an act was done here after it, those two and a look
 *  at a flag, of which not everybody may be told, not counted. */
export const journalChangedSince: (joining: JournalForProjects, project: Id<string>, since: Instant) => boolean =
  journalChangedSinceImpl;

/** Takes the hold, the context of an owner's own act, a project, another they have joined, and why, and brings from
 *  the second into the first, each in one commit, its selection, and the milestones that stand there, with their names
 *  and days, each waiting for what it waited for of the questions the first draws on by now and of the steps; and
 *  answers what was not brought. Where what members wrote meanwhile leaves no room for it all under `SELECTION_MAX`
 *  and `MILESTONES_MAX`, it brings what there is room for, of the selection the newest first and of the milestones by
 *  their day, and says so (`noRoom`): neither bound is passed, and nothing of theirs is taken off. A milestone of
 *  which nothing it waits for can be brought stays behind, and so does what is selected and held no longer or can't be
 *  named in the first; the answer says so (`stayed`), also of something that a milestone brought doesn't wait for
 *  here. It is a part of `startFrom` of `slice/projects`, which says what is brought and what isn't, and what was
 *  brought once it doesn't bring again. */
// canon:8q1yq0 — A fork does not disclose the original
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
export const bringJournal: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  from: Id<string>,
  reason: string,
) => Promise<Outcome<NotBrought, NotForYou | NotAnOwner | NotASession, OffendingItems>> = bringJournalImpl;

// ---- for the packages below ----

/** The types of what is written here as a search is told of them, for the composition root to give to `slice/find`
 *  (`registerTeamText`): milestones' names, reports on the whole project, interviews, claims and shared notes. A search
 *  finds each only in its project. What was withdrawn or expunged is found by none, and neither is what names a thing
 *  by an id a colleague may not see: what a milestone waits for or a report rests on is not said. No report on one
 *  question is found: a colleague may not see the question, and a search asks only whether they see the project. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const PROJECT_JOURNAL_TEAM_TEXTS: readonly TeamText[] = PROJECT_JOURNAL_TEAM_TEXTSImpl;
/** What an item of the projects' lane is (`TimelineItem.kind`): `project_concluded`, a conclusion that stands;
 *  `project_conclusion_over`, one that the project has since taken back or replaced; `project_milestone`, a milestone. */
export type ProjectsLaneKind = "project_concluded" | "project_conclusion_over" | "project_milestone";
/** Takes the handle, and returns the projects' lane of the timeline (`substrate/time`'s `registerTimelineSource`): for
 *  entities, each conclusion on a question about one of them, one taken back or replaced since among them, and each
 *  milestone of a project about one, on its day, among what the team did, for a call that the gate lets read the
 *  project and that may see the question. The conclusions are those of `stancesNow` of `slice/project-stances`
 *  (`StanceNow.everConcluded`). A milestone's day is never beside a public body's own. Each item's `kind` is a
 *  `ProjectsLaneKind`, and its `source` is `projects`, the name the root registers the lane under. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export const projectsTimeline: (journal: ProjectJournal) => TimelineSource = projectsTimelineImpl;

// ---- for the packages above ----

/** Takes the handle, a project and a member who has left it, or the team, and returns the milestones of which they had
 *  asked to be reminded when they left, for `slice/plans`, which tells the project's owners once which dated items
 *  routed their to-dos to somebody who left. It is empty for one who is still there, whose reminders are theirs alone.
 *  For one who left the project and is back none of before stands, nor is told of when they leave again; one who left the
 *  team alone and is back has theirs as before, and they are told of when their member next leaves. Internal: it applies no sight. */
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
export const remindersLeft: (journal: ProjectJournal, project: Id<string>, member: Actor) => readonly MilestoneKey[] =
  remindersLeftImpl;

/** A position in one project's feed of what was done here. Positions only increase. */
export type JournalPosition = Branded<number, "JournalPosition">;

/** Something done in a project here: what; by whom; when; and the question it concerns, or `null`. A reminder is not
 *  told, nor anything of a member's own words. */
export type JournalChanged = {
  readonly position: JournalPosition;
  readonly did:
    | "selection_changed"
    | "milestone_changed"
    | "account_kept"
    | "claim_tied"
    | "account_withdrawn"
    | "flag_looked_at"
    | "expunged";
  readonly question: QuestionId | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns what was done
 *  here in it since, in order: for a package above whose work rests on it, as a plan on a milestone's day. Internal: it
 *  applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const journalChangedAfter: (
  journal: ProjectJournal,
  project: Id<string>,
  after: JournalPosition | null,
  limit: number,
) => { readonly changes: readonly JournalChanged[]; readonly next: JournalPosition | null } = journalChangedAfterImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  of words kept here in it that went on while a litigation hold covered them, or could not be asked, in order, for the
 *  package that keeps the holds, which tells the hold's placer and the administrators. `over` is what the hold was
 *  asked of, by which its placers are found: the project. Words of a member's own that were checked are among them
 *  where they went as unlawful to hold, the one ground of which somebody is told, and nothing in the entry says that
 *  they were such words; on any other ground the hold's answer stands on the store's tombstone alone. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const journalExpungedUnderHold: (
  journal: ProjectJournal,
  project: Id<string>,
  after: JournalPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: JournalPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: JournalPosition | null;
} = journalExpungedUnderHoldImpl;
