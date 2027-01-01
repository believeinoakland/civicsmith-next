// The contract of `slice/inquiry`: questions, and what the team does with one as a whole. A question is asked by a
// member or raised by the machine, taken up, reworded, tied to what it is about, opened to the team, set aside and
// reopened here, and waited on; and here is kept which projects draw on it.
//
// The question itself is kept and written by `slice/question-keeping`, beneath, which no other package but the two
// above this one is given; its ids, its states and the refusals its writing makes are passed on here, for everybody
// else. What a leg may rest on, what it has earned, the strength that follows and every read of a question are
// `slice/question-reading`'s; the acts on its evidence, its accounts, concluding, dividing and expunging are
// `slice/citing`'s. What a project makes of a question is `slice/project-stances`'. It lives in the meaning scope.
//
// A question is the team's from the moment a member asks it, save one asked in a member's own private matter, which is
// limited to that project until the member opens it. One the assistant surfaced in a run over a hidden project has been
// asked by nobody, and is limited to that project until a member's act asks it of the team. A question the call may not
// see answers exactly as one that does not exist, in every item that takes a context. Of a project the caller may not
// learn of nothing is said, not even in a refusal, and no answer depends on whether one draws on a question.
//
// Other packages read a question by these packages and never as a bundle of `kernel/record`'s, which leaves nothing out
// of a question's own document.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { Serves } from "@civicsmith/slice-bias";
import type {
  ConclusionMade,
  ConclusionStands,
  HeldQuestions,
  HeldQuestionsWriter,
  InPublishedCase,
  InstanceUnknown,
  NothingToReopen,
  NotTheAsker,
  PersonNamed,
  PersonUnacknowledged,
  PublishedFinding,
  QuestionChanged,
  QuestionDivided,
  QuestionEarlier,
  QuestionId,
  QuestionMoved,
  QuestionOrigin,
  QuestionOver,
  QuestionPosition,
  QuestionState,
  QuestionUnknown,
  RestedOn,
  RestsOnLimited,
  Seen,
  StateUnchanged,
  Subject,
  SubjectAsked,
  SubjectUnknown,
  SurfacedFrom,
  TextMalformed,
  WaitId,
  WorkReader,
} from "@civicsmith/slice-question-keeping";
import type { Norms } from "@civicsmith/substrate-norms";
import { personsNamedIn as personsNamedInImpl } from "./src/asking.ts";
import {
  answerWait as answerWaitImpl,
  INQUIRY_PACKAGE as INQUIRY_PACKAGEImpl,
  makeTeamQuestion as makeTeamQuestionImpl,
  openQuestion as openQuestionImpl,
  personsNamed as personsNamedImpl,
  remindMeOfWait as remindMeOfWaitImpl,
  reopenQuestion as reopenQuestionImpl,
  rewordQuestion as rewordQuestionImpl,
  SURFACED_WAITS_DAYS as SURFACED_WAITS_DAYSImpl,
  setQuestionAside as setQuestionAsideImpl,
  setWait as setWaitImpl,
  surfaceQuestion as surfaceQuestionImpl,
  takeUpForTeam as takeUpForTeamImpl,
  takeUpQuestion as takeUpQuestionImpl,
  tieSubjects as tieSubjectsImpl,
} from "./src/declare.ts";
import {
  drawingsAllTold as drawingsAllToldImpl,
  drawingsMovedAfter as drawingsMovedAfterImpl,
  drawingsWillBeTold as drawingsWillBeToldImpl,
  inquiryRebuild as inquiryRebuildImpl,
  projectsDrawing as projectsDrawingImpl,
  questionBegun as questionBegunImpl,
  questionsDrawnOn as questionsDrawnOnImpl,
  receiveDrawings as receiveDrawingsImpl,
} from "./src/drawings.ts";
import { INQUIRY_ITEMS as INQUIRY_ITEMSImpl } from "./src/items.ts";
import { INQUIRY_READINGS as INQUIRY_READINGSImpl } from "./src/readings.ts";
import {
  questionInRaisedWords as questionInRaisedWordsImpl,
  questionOf as questionOfImpl,
  questionSeen as questionSeenImpl,
  questionsChangedAfter as questionsChangedAfterImpl,
  questionWorkedOn as questionWorkedOnImpl,
  registerWorkOrder as registerWorkOrderImpl,
  registerWorkReader as registerWorkReaderImpl,
  servesNow as servesNowImpl,
} from "./src/reads.ts";
import { startInquiry as startInquiryImpl } from "./src/start.ts";
import { waitsOf as waitsOfImpl } from "./src/waits.ts";

// ---- passed on from `slice/question-keeping` ----

export type {
  AppliedHere,
  CitedReading,
  ConclusionMade,
  ConclusionStands,
  HunchCleared,
  InPublishedCase,
  InstanceUnknown,
  LegKey,
  NothingToReopen,
  NotTheAsker,
  OwnMatterReader,
  PersonNamed,
  PersonUnacknowledged,
  PublishedFinding,
  QuestionAside,
  QuestionChanged,
  QuestionDivided,
  QuestionEarlier,
  QuestionId,
  QuestionMoved,
  QuestionOrigin,
  QuestionOver,
  QuestionPosition,
  QuestionState,
  QuestionUnknown,
  RestedOn,
  RestsOnLimited,
  Seen,
  StateUnchanged,
  Subject,
  SubjectAsked,
  SubjectUnknown,
  SurfacedFrom,
  TextMalformed,
  VersionConcludedOn,
  VersionState,
  WaitId,
} from "@civicsmith/slice-question-keeping";
export {
  INQUIRY_ID,
  INQUIRY_TYPES,
  QUESTION_FREE_WORDS,
  SUBJECTS_MAX,
  TEXT_MAX,
  WORDS_REMOVED,
} from "@civicsmith/slice-question-keeping";

// ---- binding ----

/** What inquiry declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. It
 *  keeps what the question's own keeper doesn't: the projects that draw on each question, as they last told of it,
 *  and the day on which a member asked to be reminded of a wait. Neither table ever leaves with a copy: the one is
 *  told anew, and the other is that member's alone. None is a source's. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INQUIRY_PACKAGE: PackageDeclaration<MeaningScope> = INQUIRY_PACKAGEImpl;
/** What inquiry's rows name, for an export: nothing. The last position that the feed of drawings gave is all that
 *  leaves (`inquiryRebuild`). */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INQUIRY_READINGS: OwnerReadings = INQUIRY_READINGSImpl;

/** Inquiry's handle, given by the composition root to the packages that depend on it. */
export type Inquiries = Branded<object, "Inquiries">;

/** Takes the handle, and returns what inquiry does over its own tables once a team's copy is put back. What projects
 *  make of questions never leaves: its feed starts past the last position it gave, which leaves with the copy, so
 *  that no reader's position is ever above it (`drawingsMovedAfter`), and where a package tells drawings
 *  (`drawingsWillBeTold`), no question is set aside until every one was told anew (`drawingsAllTold`). A reminder
 *  never leaves either, and is asked for again. The composition root registers it with the package that puts a copy
 *  back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const inquiryRebuild: (inquiries: Inquiries) => OwnerRebuild = inquiryRebuildImpl;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** Answers what one of the things a question was raised from is, for its item: its kind, and its title, `null` where it
 *  has none; or `null` where the call may see nothing of that id, which the item then leaves out. It answers for every
 *  kind of thing the record holds but a question, which inquiry names by its words. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export type InstanceNamer = (
  ctx: CallContext,
  id: string,
) => Promise<{ readonly kind: string; readonly title: string | null } | null>;

/** What inquiry is given at startup: its store handle; the two handles of `slice/question-keeping`; its holds on
 *  ops, the scheduler, and items, bound with `INQUIRY_ITEMS`; the handle by which a requirement is read; the reader of
 *  what a question was raised from; authority's readers, with whether a project is hidden; the team's jurisdiction, in whose zone a day is read; the clock and the randomness; and the scheduler's
 *  own context, admitted by the composition root once the whole Durable Object is started, under which nothing is
 *  written in a member's name. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InquiryStart = {
  readonly store: PackageStore;
  readonly held: HeldQuestions;
  readonly writing: HeldQuestionsWriter;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly norms: Norms;
  readonly named: InstanceNamer;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly activeMember: ActiveMemberReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** How long a question the machine surfaced waits for a member before it is deferred, in days. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
export const SURFACED_WAITS_DAYS: 30 = SURFACED_WAITS_DAYSImpl;

/** Why the system deferred a question: no member acted on it in `SURFACED_WAITS_DAYS`. Wherever a question set aside, or
 *  that line of its history, names nobody as its author, the reason is this code, and no member's words. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type NobodyActed = "no_member_acted";

/** Takes what inquiry is given; registers its producer of items and its consumer; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup, after `slice/question-keeping`
 *  and before `slice/question-reading` and `slice/citing`. `personsNamed` admits a member's session and the
 *  assistant; every authored op a session of a member who holds contribute, but for `remindMeOfWait`, which any
 *  member's session may call; and none a caller with no credential. What is offered to packages as a read answers
 *  any context by its sight, the scheduler's and that of a member who is away among them; what writes in a member's
 *  name asks for that member's session, and nothing is written or surfaced for one who is away. No act waits for
 *  anything within its transaction.
 *
 *  **`inquiry-ageing`,** its consumer, defers a surfaced question no member has acted on in `SURFACED_WAITS_DAYS`,
 *  saying that this is why (`NobodyActed`). That a project draws on it is a member's act too, and none is deferred
 *  while a project draws on it that everybody who sees the question may learn of; what any other project makes of it
 *  changes nothing. None is deferred while `drawings_untold` is answered. It loses nothing, and a member may still take it up. It reads the question again in the
 *  transaction that defers it, so that a member's act wins. It takes a bounded batch a firing, does its work before
 *  it marks it done, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first;
 *  the rest in the order of what each question serves (`registerWorkOrder`), and of those alike the longest waiting. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startInquiry: (
  start: InquiryStart,
) => Outcome<
  Inquiries,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startInquiryImpl;

// ---- codes shared by the acts ----

/** What an act on a question answers: the question. An act that takes no `seen` answers none, since others may have
 *  changed the question since the member read it: they read it again before they judge it as a whole. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionWritten = { readonly question: QuestionId };
/** What an act that takes `seen`, or that writes the question anew, answers: the question, and how it stands now, which
 *  is as the member saw it with their own act done. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionJudged = QuestionWritten & { readonly seen: Seen };

/** What a refusal of a member's own act on a question begins with; the last two where the question is in an earlier
 *  form, which no act writes, and where the act would make it longer than the record holds. */
type ActRefused =
  ArgumentsMalformed | NotASession | CapabilityMissing | QuestionUnknown | QuestionEarlier | QuestionOver;

/** The question has no version of that name, it was expunged, or the call may not see it. A version is named by its
 *  name; a suggestion no member has taken up only by its proposal's id, since its name is only proposed: another
 *  version may come to have it, and is never refused for it. A fact names the `version` where several were given. */
// canon:m3nb22 — A count is a disclosure
export type VersionUnknown = "version_unknown";

// ---- persons a question names ----

/** Takes a text not yet written and subjects, and answers the persons in no public role they may name: each subject that
 *  is a person, each person's id in the text, and each person a live name of whom is a run of its words; and whether
 *  more names were possible than were looked for. A public role is one held in, or done for, an office or public body,
 *  on any date. It refuses nothing and keeps nothing. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:jdbv4c — Officials are investigated in their official acts, and an investigation may concern anyone whose acts bear on a public body's act
export const personsNamed: Op<
  { readonly text: string; readonly subjects: readonly SubjectAsked[] },
  { readonly persons: readonly PersonNamed[]; readonly truncated: boolean },
  ArgumentsMalformed,
  "look"
> = personsNamedImpl;
/** Takes the handle, the call's context, a text and subjects, and returns what `personsNamed` answers, for the packages
 *  whose own words may name a person: an objective, a hypothesis, a note. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const personsNamedIn: (
  inquiries: Inquiries,
  ctx: CallContext,
  text: string,
  subjects: readonly SubjectAsked[],
) => Promise<{ readonly persons: readonly PersonNamed[]; readonly truncated: boolean }> = personsNamedInImpl;

// ---- asking a question ----

/** A requirement a question asks about: the norm, and the portion of it, or `null` for the whole. */
// canon:3k3wbp — A requirement can become a question, one question per requirement
export type RequirementAsked = { readonly norm: string; readonly portion: string | null };
/** The norm or portion is not held, or the call may not see it. */
export type RequirementUnknown = "requirement_unknown";
/** A question the member may see, and that was not divided, already asks about that requirement; the items name it.
 *  One they may not see is never told of, and theirs is written. */
// canon:3k3wbp — A requirement can become a question, one question per requirement
export type RequirementHeld = "requirement_held";

/** Takes a question in the member's words; the project they are working in, or `null`; what it is about; the requirement
 *  it asks about, or `null`; the persons in no public role they mean to name; and the mark of a machine's draft, or
 *  `null`; and opens it, answering whether it is limited to the project.
 *
 *  Any member may ask anything, whatever another project explores. Asked in a hidden project that nobody but its creator
 *  has ever joined, it is seen only there, with all it comes to rest on, until its asker makes it a team question. Asked
 *  anywhere else it is the team's at once, a hidden project's included, and says nothing of the project it was asked in
 *  to anyone who may not learn of it. Naming a project needs the member to have joined it. Rung: reversible, since it
 *  can be set aside. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:gs4p67 — A project does not own a line of inquiry
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const openQuestion: Op<
  {
    readonly question: string;
    readonly project: string | null;
    readonly about: readonly SubjectAsked[];
    readonly requirement: RequirementAsked | null;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
  QuestionJudged & { readonly limited: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | RequirementUnknown
  | RequirementHeld,
  "authored"
> = openQuestionImpl;

/** Takes a question in the assistant's words, what it is about and what it rose from, and surfaces it in the run,
 *  marked as the machine's: one question for everything one check found alike. It cites nothing, groups nothing and
 *  concludes nothing, and until a member takes it up it says that nobody has judged it worth asking. It may give no
 *  reason, a text of nothing.
 *
 *  Its words are the AI's own until a member takes it up or words it otherwise (`QUESTION_FREE_WORDS`): whoever may not
 *  see all that the run had read by then is told of no such question, by this package or any other of the family; and
 *  once something of that is expunged, its words go for good, and the question with them where no member did work on it
 *  and nothing cites it. Of one that a member worded otherwise they aren't
 *  told why it was raised, nor in what words (rule "a question in an AI's words" of `slice/question-keeping`).
 *
 *  One surfaced in a run over a hidden project is seen only in that project until a member's act opens it.
 *
 *  The same words raised again join the question already surfaced with them, where the call may see that one and it is
 *  held as this one would be: to the same project, or to none; and one that a member has worded otherwise since, only
 *  where it may be told the words it was raised in. Any other is not told of, and this one is surfaced beside it. The
 *  instances are added, however many there are, and move nothing: a question taken up, deferred, dismissed or concluded
 *  stays as a member left it, and one that was divided is answered and is given none. Admitted to the assistant alone,
 *  in a run. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export const surfaceQuestion: Op<
  { readonly question: string; readonly about: readonly SubjectAsked[]; readonly from: SurfacedFrom },
  { readonly question: QuestionId; readonly already: boolean },
  ArgumentsMalformed | TextMalformed | SubjectUnknown | InstanceUnknown,
  "propose"
> = surfaceQuestionImpl;

/** The question is not one the machine surfaced, or a member has already taken it up. */
export type NotSurfaced = "not_surfaced";
/** The question, or the account suggested, is held to a hidden project, and taking it up would show it to others for
 *  good: `takeUpForTeam` and `acceptSuggestedForTeam` of `slice/citing` do that. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export type OpensToTeam = "opens_to_team";
/** Takes a question the machine surfaced, whether or not it has been deferred for want of an act, the member's own
 *  words for it, or `null` to take it as it stands, and the persons they mean to name; and opens it as a question a
 *  member asks, keeping that the machine raised it, who took it up and whether they reworded it. One surfaced while its
 *  project was a member's own private matter stays limited to it. A finding of a published case is taken up as it
 *  stands, and in other words only once it is reopened. One whose words were removed (`WORDS_REMOVED` of
 *  `slice/question-keeping`) is taken up in the member's own alone: `null` is `text_malformed`. Rung: reversible. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
export const takeUpQuestion: Op<
  { readonly question: string; readonly words: string | null; readonly acknowledged: readonly string[] },
  QuestionWritten & { readonly limited: boolean },
  ActRefused | NotSurfaced | OpensToTeam | InPublishedCase | TextMalformed | PersonUnacknowledged,
  "authored"
> = takeUpQuestionImpl;
/** Takes a question the machine surfaced that is limited to a hidden project, how the member saw it, the member's own
 *  words for it or `null`, why, and the persons they mean to name; and takes it up as `takeUpQuestion` does and opens
 *  it to the whole team in the one act, with all that `makeTeamQuestion` says of opening. One surfaced in a member's
 *  own private matter is opened so by that member alone. Rung: reasoned; it can never be undone. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpForTeam: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly words: string | null;
    readonly reason: string;
    readonly acknowledged: readonly string[];
  },
  QuestionJudged,
  | ActRefused
  | NotSurfaced
  | NotLimited
  | InPublishedCase
  | NotTheAsker
  | RestsOnLimited
  | QuestionMoved
  | TextMalformed
  | PersonUnacknowledged,
  "authored"
> = takeUpForTeamImpl;

/** Takes a question, how the member saw it, its new words, why, the persons they mean to name and the mark of a
 *  machine's draft, and rewords it. The earlier words stay in its history with who changed them and why, and no account,
 *  claim or conclusion moves with them: whoever rests on the question or draws on it is told that its words changed.
 *  Refused once it is concluded or in a published case, until it is reopened. Rung: reasoned. */
// canon:nfz835 — One proposition has one falsifier
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const rewordQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly words: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | ConclusionStands
  | InPublishedCase
  | TextMalformed
  | PersonUnacknowledged,
  "authored"
> = rewordQuestionImpl;

/** Takes a question, subjects to tie to it and to untie from it, why, or `null`, and the persons the member means to
 *  name, and does both, keeping who tied each and when. What its legs earn is read by them from then on, in every
 *  version too, so what stands on the question is told; no published edition changes. Rung: reversible. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const tieSubjects: Op<
  {
    readonly question: string;
    readonly tie: readonly SubjectAsked[];
    readonly untie: readonly SubjectAsked[];
    readonly reason: string | null;
    readonly acknowledged: readonly string[];
  },
  QuestionWritten,
  ActRefused | QuestionDivided | SubjectUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = tieSubjectsImpl;

/** The question is seen by the whole team already; or the account suggested, by everybody who sees the question. */
export type NotLimited = "not_limited";
/** Takes a question limited to a project and why, and makes it a team question: its words, legs, notes, accounts and
 *  whole history are seen by every member from then on, and nothing undoes it. What it rests on keeps its own sight, so
 *  a document limited to the project stays so, and others are told only that something is withheld; a subject that is
 *  such a document is left out for them. The steps taken on it are seen with it, their notes and their doers' handles
 *  included. A bias statement recorded on it under the project's lens comes off, in its versions too, since only the
 *  team's stand on a shared question; a version keeps its digest. A member who wants to carry nothing of a private
 *  matter asks a new question instead. One that was divided isn't opened: each of its parts is, by itself. Admitted to
 *  its asker; once they have left, to an owner of its project; and to nobody while nobody has asked it, for
 *  `takeUpForTeam` asks one the machine surfaced as it opens it, and whoever concludes, divides or reopens one asks it
 *  by that. Rung: reasoned; it can never be undone. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const makeTeamQuestion: Op<
  { readonly question: string; readonly seen: string; readonly reason: string },
  QuestionJudged,
  ActRefused | QuestionDivided | NotLimited | NotTheAsker | RestsOnLimited | QuestionMoved | TextMalformed,
  "authored"
> = makeTeamQuestionImpl;

// ---- setting aside, and reopening ----

/** Takes a question, how the member saw it and why, and returns it to work: one concluded, whose own conclusion then no
 *  longer stands; one set aside; or a finding of a published case, whose edition stays as published while the question
 *  may again be reworded, grouped and divided. It says who reopened it, when and why, and flags what rests on it. It
 *  changes no project's stance. One the machine surfaced and nobody took up is asked by the member who reopens it, so
 *  it takes too the persons they mean to name, and warns of them as `takeUpQuestion` does; of any other question it
 *  warns of nobody. Rung: reasoned. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const reopenQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
  },
  QuestionJudged,
  ActRefused | QuestionDivided | QuestionMoved | NothingToReopen | PersonUnacknowledged | TextMalformed,
  "authored"
> = reopenQuestionImpl;

/** A project the member may learn of draws on the question, which is each project's own to set aside; the items name
 *  those projects. Whether a hidden project does is never said, and changes nothing. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export type DrawnOn = "drawn_on";
/** The team's copy was put back, and the projects haven't all told again what they make of questions, so that nobody
 *  can be told whether one they may learn of draws on this. It is answered of every question alike, until they have. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export type DrawingsUntold = "drawings_untold";

/** Takes a question, how the member saw it, whether to defer or dismiss it, and why, and sets it aside for the team
 *  as a question no project draws on. It deletes nothing, and any member may reopen it. A dismissed question is
 *  cited by nothing new. Setting it aside for one project is that project's own act. One that another question
 *  rests on, or that something in a project the member sees cites, such as its selection, is deferred and not
 *  dismissed; each reading of a question that rests on it then says so (`LegCondition` of `slice/question-reading`). Rung: reasoned. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:z7fmf4 — A published finding cannot be set down
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export const setQuestionAside: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly to: "deferred" | "dismissed";
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | StateUnchanged
  | ConclusionStands
  | DrawnOn
  | DrawingsUntold
  | RestedOn
  | PublishedFinding
  | TextMalformed,
  "authored"
> = setQuestionAsideImpl;

// ---- what a question waits for ----

// What a wait goes through, and one test walks it. That it is due is read from the clock, and written by nobody.
//
//   it stands               what is done                                          it stands then
//   nowhere                 `setWait`                                             waiting
//   waiting                 its day begins, in the team's zone                    due; whoever set it is told once
//   waiting                 a member looked, and nothing follows                  waiting; the look is kept
//   due                     a member looked, and nothing follows                  looked
//   waiting, due, looked    a member gives a new day                              waiting; told once more on that day
//   waiting, due, looked    it is over; or the question is concluded, set aside   ended, and every reminder with it
//                             or divided

/** Where a wait stands: before its day; from the start of that day, in the team's zone, until somebody looks; looked at
 *  since; or ended, because what was awaited came or no longer matters, or the question was concluded, set aside or
 *  divided. */
export type WaitState = "waiting" | "due" | "looked" | "ended";
/** A dated wait as whoever sees the question reads it: what is awaited, from whom, and by which local day; its
 *  state; who set it, and in which project, `null` where there is none or the caller may not learn of it; the last
 *  word on it; when it ended, or `null`; and the day on which the caller asked to be reminded of it, their own
 *  alone, or `null`. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export type WaitShown = {
  readonly wait: WaitId;
  readonly what: string;
  readonly from: string | null;
  readonly by: string;
  readonly state: WaitState;
  readonly setBy: Actor;
  readonly setIn: Id<string> | null;
  readonly looked: { readonly by: Actor; readonly at: Instant; readonly note: string | null } | null;
  readonly ended: Instant | null;
  readonly reminder: string | null;
};
/** The day is not a calendar day, `YYYY-MM-DD`, or lies in the past. */
export type DayMalformed = "day_malformed";
/** The question has no such wait. */
export type WaitUnknown = "wait_unknown";
/** The wait has ended. */
export type WaitEnded = "wait_ended";

/** Takes a question, what is awaited, from whom or `null`, the local day by which, and the project it is set in or
 *  `null`, and records the wait. What is awaited and from whom are each held to the length of a note (`TEXT_MAX`). The
 *  member who set it is told once, when the day comes. Rung: reversible. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const setWait: Op<
  {
    readonly question: string;
    readonly what: string;
    readonly from: string | null;
    readonly by: string;
    readonly project: string | null;
  },
  { readonly wait: WaitShown },
  ActRefused | QuestionDivided | PositionCode | DayMalformed | TextMalformed,
  "authored"
> = setWaitImpl;
/** Takes a question, a wait, what the member found, and what follows: a new day to wait until, that the wait is over,
 *  or `null` for neither; and records that they looked. Any member who may contribute answers a wait. Rung:
 *  reversible. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
export const answerWait: Op<
  {
    readonly question: string;
    readonly wait: string;
    readonly note: string | null;
    readonly then: { readonly until: string } | { readonly over: true } | null;
  },
  { readonly wait: WaitShown },
  ActRefused | WaitUnknown | WaitEnded | DayMalformed | TextMalformed,
  "authored"
> = answerWaitImpl;
/** Takes a question, a wait and the day on which the caller would be reminded of it, or `null` for no reminder. It is
 *  seen by them alone, changes nothing of the wait, and goes when the wait ends. It needs no capability. On the ground
 *  of the caller's own settings. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const remindMeOfWait: Op<
  { readonly question: string; readonly wait: string; readonly on: string | null },
  { readonly on: string | null },
  ArgumentsMalformed | NotASession | QuestionUnknown | WaitUnknown | WaitEnded | DayMalformed,
  "authored"
> = remindMeOfWaitImpl;
/** Takes the handle, the call's context and a question it may see, and returns its waits as this caller reads them,
 *  oldest first, for the page of the question. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const waitsOf: (
  inquiries: Inquiries,
  ctx: CallContext,
  question: Id<string>,
) => Outcome<readonly WaitShown[], QuestionUnknown> = waitsOfImpl;

// ---- projects that draw on a question ----

/** What a project makes of a question, as `slice/project-stances` tells it: whether it draws on it; the version it
 *  stands on, by name and digest, or `null`; and its conclusion that stands, or `null`, with the claim it adopted,
 *  `null` once that claim was expunged. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type Drawing = {
  readonly draws: boolean;
  readonly stands: { readonly version: string; readonly digest: Sha256Hex } | null;
  readonly concluded: { readonly claim: string | null; readonly by: Actor; readonly at: Instant } | null;
};
/** One change of one project's drawing: the message's own id; the project and question; a number of the project's own
 *  that rises with each change; and the drawing as it stands after it. */
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export type DrawingChanged = {
  readonly message: string;
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly order: number;
  readonly drawing: Drawing;
};
/** The call is not the scheduler's. */
export type NotTheScheduler = "not_the_scheduler";
/** Takes the handle, the context of the scheduler's own call and changes from the projects' feed, and keeps the latest
 *  of each project's drawing on each question, so that no question is read by opening projects. A change given again, or
 *  after a later one, changes nothing, and one that names a question not held is passed over. It is for
 *  `slice/project-stances` alone. An answer may lag a project's act, and has the same form while it does. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export const receiveDrawings: (
  inquiries: Inquiries,
  ctx: CallContext,
  changes: readonly DrawingChanged[],
) => Outcome<true, NotTheScheduler> = receiveDrawingsImpl;
/** Takes the handle, and takes note that a package tells what projects make of questions and will say, after a copy was
 *  put back, when it has told all (`drawingsAllTold`). `slice/project-stances` calls it, at startup. While nobody has,
 *  no project draws on anything, none is waited for, and nothing is refused as `drawings_untold`. */
export const drawingsWillBeTold: (inquiries: Inquiries) => void = drawingsWillBeToldImpl;
/** Takes the handle and the context of the scheduler's own call, and takes note that `receiveDrawings` has been given
 *  every drawing there is since a copy was put back, which ends `drawings_untold`. Called again, it changes nothing. It
 *  is for `slice/project-stances` alone. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const drawingsAllTold: (inquiries: Inquiries, ctx: CallContext) => Outcome<true, NotTheScheduler> =
  drawingsAllToldImpl;

/** Takes the handle and a question, and returns every project that draws on it, hidden ones included, with what each
 *  last told of its drawing (`receiveDrawings`), and since when it has drawn on it without a break, as this copy heard:
 *  one that stopped and draws again does so since then. Internal: it applies no sight, and serves to address what is told to
 *  each project's own members and to find where two projects' conclusions differ. Whoever holds it shows neither a
 *  project, nor what it concluded, nor their number to anybody who may not read them. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const projectsDrawing: (
  inquiries: Inquiries,
  question: Id<string>,
) => readonly {
  readonly project: Id<string>;
  readonly drawing: Omit<Drawing, "draws">;
  readonly since: Instant;
}[] = projectsDrawingImpl;
/** Takes the handle, a project, a place to read after (`null` for the newest) and a limit, and returns the questions
 *  it draws on, the newest question first. Internal: it applies no sight, and `next` is a row's own number, which no
 *  reader is shown. */
export const questionsDrawnOn: (
  inquiries: Inquiries,
  project: Id<string>,
  after: number | null,
  limit: number,
) => { readonly questions: readonly QuestionId[]; readonly next: number | null } = questionsDrawnOnImpl;

/** A position in the feed of what projects make of questions. Positions only increase. */
export type DrawingPosition = Branded<number, "DrawingPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the questions of which
 *  some project came to make something else since, in order, and never which project (`projectsDrawing`). Internal: it
 *  applies no sight, and serves to find where two projects' conclusions differ. Whoever holds it tells nobody that a
 *  question is in it. */
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:m3nb22 — A count is a disclosure
export const drawingsMovedAfter: (
  inquiries: Inquiries,
  after: DrawingPosition | null,
  limit: number,
) => {
  readonly changes: readonly {
    readonly position: DrawingPosition;
    readonly question: QuestionId;
    readonly at: Instant;
  }[];
  readonly next: DrawingPosition | null;
} = drawingsMovedAfterImpl;

// ---- what members are told ----

/** What an item about a surfaced question says: that the machine raised it; and that nobody has judged it, by `at_request`
 *  with the member whom its run worked for, where the question's origin tells the call (`askedBy` of `MachineRaised`). */
export type SurfacedCode = "surfaced" | "unjudged" | "at_request";
/** What an item about a wait says: that its day has come, or that it is the reminder the member asked for. */
export type WaitDueCode = "due" | "reminder";

/** The kinds of item inquiry puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see the question and all it names.
 *
 *  A Noticed item for each question the machine surfaced, one for all its instances, to all who see it, until a
 *  member takes it up or sets it aside, or it is deferred. A project may set it aside. It offers `takeUpQuestion`,
 *  or where that would open it to the team `takeUpForTeam`, and `setQuestionAside`.
 *
 *  A To-do for each wait whose day has come, to the member who set it alone, once; it leaves by `answerWait`. One
 *  for each reminder, to the member who asked for it alone, once; it leaves by `remindMeOfWait`, with a new day or
 *  none, or with the wait. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export const INQUIRY_ITEMS: readonly [ItemKind<SurfacedCode>, ItemKind<WaitDueCode>] = INQUIRY_ITEMSImpl;

// ---- for the packages above ----

/** A question as another package is given it: its id, words, state and origin; its own conclusion as it was made; the
 *  package that alone concludes it, as a contradiction's is concluded, or `null` for any other and once that package
 *  handed it back; what it is about; and the projects it is limited to that the call sees, or `null`. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export type Question = {
  readonly id: QuestionId;
  readonly words: string;
  readonly state: QuestionState;
  readonly origin: QuestionOrigin;
  readonly about: readonly Subject[];
  readonly conclusion: ConclusionMade | null;
  readonly concludedBy: PackageName | null;
  readonly limitedTo: readonly Id<string>[] | null;
};
/** Takes the handle, the call's context and an id from outside, and returns the question, or refuses. */
export const questionOf: (inquiries: Inquiries, ctx: CallContext, id: unknown) => Outcome<Question, QuestionUnknown> =
  questionOfImpl;
/** Takes the handle, the call's context and an id from outside, and returns whether it is a question that the call may
 *  see, as `questionOf` judges it, and reads nothing more of it. A package that names a question to a caller by its id
 *  asks this and not the record, which knows nothing of an AI's words (rule: a question in an AI's words). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const questionSeen: (inquiries: Inquiries, ctx: CallContext, id: unknown) => boolean = questionSeenImpl;

/** Takes the handle, the open transaction of a member's act, which it joins, and a question that the act judged they see,
 *  for which it keeps work of theirs, as a step, a hypothesis, or what they propose of either: the question then stays,
 *  with that work, when the words that an AI raised it in go (`countWork` of `slice/question-keeping`). Who is told those
 *  words it doesn't change. What a project draws on counts so by itself. */
export const questionWorkedOn: (inquiries: Inquiries, open: Transaction, question: string) => void =
  questionWorkedOnImpl;

/** Takes the handle, a package above and what says whether it keeps work of a member's on a question, and registers that,
 *  as the package does at its start (`registerWorkReader` of `slice/question-keeping`). It is for work that names a
 *  question by no edge and is written where `questionWorkedOn` can't be joined. */
export const registerWorkReader: (inquiries: Inquiries, owner: PackageName, reader: WorkReader) => void =
  registerWorkReaderImpl;

/** Takes the handle and a question, and returns whether it still stands in the words that an AI raised it in, which are kept
 *  from readers that no call stands for (`isInRaisedWords` of `slice/question-keeping`). Internal: it applies no sight. */
export const questionInRaisedWords: (inquiries: Inquiries, question: string) => boolean = questionInRaisedWordsImpl;

/** Takes the handle and a question, and returns when it was first written in this team's record, or `null` for one
 *  not held: what `slice/publication` asks (`QuestionBegun`). Internal: it applies no sight. */
export const questionBegun: (inquiries: Inquiries, question: Id<"INQ">) => Instant | null = questionBegunImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the changes since, in
 *  order. Internal: it applies no sight. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const questionsChangedAfter: (
  inquiries: Inquiries,
  after: QuestionPosition | null,
  limit: number,
) => { readonly changes: readonly QuestionChanged[]; readonly next: QuestionPosition | null } =
  questionsChangedAfterImpl;

// ---- the order of work ----

/** Answers what work over a question serves now, for the order of work alone: no answer here tells it. */
export type WorkOrder = (question: QuestionId) => Serves;
/** A reader of what work serves is already registered. */
export type WorkOrderRegistered = "work_order_registered";
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, no question serves either, and what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerWorkOrder: (inquiries: Inquiries, order: WorkOrder) => Outcome<true, WorkOrderRegistered> =
  registerWorkOrderImpl;
/** Takes the handle and a question, and returns what work over it serves now, for the consumers of
 *  `slice/question-reading`, `slice/citing`, `slice/understanding` and `slice/reevaluation`; as nothing where no reader
 *  is registered. No answer tells it. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const servesNow: (inquiries: Inquiries, question: QuestionId) => Serves = servesNowImpl;
