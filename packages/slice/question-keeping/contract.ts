// The contract of `slice/question-keeping`: questions as they are held, and the one way to write them. A question's
// words, its state, whom it is limited to and who asked it; the legs it rests on with every mark on them; its accounts
// and how each stands; its own conclusion, its waits and its history. This package keeps them, says what may become of
// each, and sets off what a change sets off.
//
// It offers no op, and three packages alone are given its handles: `slice/inquiry`, by whose acts a question is asked,
// reworded, opened, set aside and waited on; `slice/question-reading`, which says what legs earn and answers every
// read; and `slice/citing`, by which its evidence, its accounts and its conclusion change. Every other package takes a
// question from those three, and what they pass on of this one from them.
//
// The form of a leg, a set of reasons, a version and a falsifier is `slice/basis`'. What a project makes of a question
// is `slice/projects`', and `slice/inquiry` keeps what it tells of that. It lives in the meaning scope.
//
// A question the call may not see answers exactly as one that does not exist, in every item that takes a context. An
// item said to apply no sight tells what is shown to nobody as it stands: whoever answers a caller leaves out what the
// call may not see, judged by `heldQuestion` and `targetsSeen`, and of an act by `linesSeen` and `movesSeen`, alone.
// Nothing here waits for anything: each item may be asked within an open transaction, and sees what that has written.

import type {
  ActiveMemberReader,
  EveryProjectReader,
  HiddenReader,
  ProjectFence,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RunId } from "@civicsmith/kernel-ops";
import type { DespiteHold, OutsideReader } from "@civicsmith/kernel-passages";
import type { BundleType, CascadeEvent, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark, FreeWords, MadeBy, Uptake, WorkHold, WorkProposalId } from "@civicsmith/kernel-work";
import type {
  AppliedStatement,
  BasisVersion,
  Falsifier,
  FrozenStrength,
  Ground,
  Leg,
  LegRole,
  LegTarget,
} from "@civicsmith/slice-basis";
import type { LensFingerprint, LensStamp, StatementRef } from "@civicsmith/slice-bias";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import { linesSeen as linesSeenImpl, movesOn as movesOnImpl, movesSeen as movesSeenImpl } from "./src/acts.ts";
import {
  INQUIRY_ID as INQUIRY_IDImpl,
  INQUIRY_TYPES as INQUIRY_TYPESImpl,
  QUESTION_KEEPING_PACKAGE as QUESTION_KEEPING_PACKAGEImpl,
  SUBJECTS_MAX as SUBJECTS_MAXImpl,
  TEXT_MAX as TEXT_MAXImpl,
  textJudged as textJudgedImpl,
} from "./src/declare.ts";
import { expungeHeld as expungeHeldImpl, suggestionGone as suggestionGoneImpl } from "./src/expunge.ts";
import { heldFlag as heldFlagImpl, settleHeldFlag as settleHeldFlagImpl } from "./src/flag.ts";
import {
  limitWhenMade as limitWhenMadeImpl,
  openHeld as openHeldImpl,
  subjectsOf as subjectsOfImpl,
} from "./src/open.ts";
import { personsHeld as personsHeldImpl } from "./src/persons.ts";
import {
  actsTold as actsToldImpl,
  countWork as countWorkImpl,
  holdsRunWords as holdsRunWordsImpl,
  isInRaisedWords as isInRaisedWordsImpl,
  QUESTION_FREE_WORDS as QUESTION_FREE_WORDSImpl,
  raisedWordsExpungedUnderHold as raisedWordsExpungedUnderHoldImpl,
  registerRaisedFor as registerRaisedForImpl,
  registerWorkReader as registerWorkReaderImpl,
  WORDS_REMOVED as WORDS_REMOVEDImpl,
} from "./src/raised.ts";
import {
  QUESTION_KEEPING_READINGS as QUESTION_KEEPING_READINGSImpl,
  questionKeepingRebuild as questionKeepingRebuildImpl,
} from "./src/readings.ts";
import {
  actsHeld as actsHeldImpl,
  circleThrough as circleThroughImpl,
  heldChangesAfter as heldChangesAfterImpl,
  heldQuestion as heldQuestionImpl,
  hunchOwed as hunchOwedImpl,
  legsNaming as legsNamingImpl,
  questionSeen as questionSeenImpl,
  questionsFrom as questionsFromImpl,
} from "./src/reads.ts";
import {
  armQuestions as armQuestionsImpl,
  registerQuestionWake as registerQuestionWakeImpl,
  startQuestionKeeping as startQuestionKeepingImpl,
} from "./src/start.ts";
import { versionRole as versionRoleImpl } from "./src/states.ts";
import {
  legKeyOf as legKeyOfImpl,
  legsLimit as legsLimitImpl,
  limitSeen as limitSeenImpl,
  seenByAll as seenByAllImpl,
  targetLimit as targetLimitImpl,
  targetsSeen as targetsSeenImpl,
} from "./src/targets.ts";
import { writeHeld as writeHeldImpl } from "./src/write.ts";

// ---- binding ----

/** What this package declares to the store: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. A question's document holds its words, legs and versions; the tables hold what is read across
 *  questions, such as the legs by what they rest on, what may not stand in a document every member may read, which
 *  is the project it was asked in, and how what a leg names stood when the leg was written. All of it leaves with a
 *  copy of either kind but the project a question was asked in, and what serves this installation alone, which is how
 *  far it has read each feed and the key `Seen` is made under: those never do. None asks who gave the team
 *  something, so none is a source's. */
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = QUESTION_KEEPING_PACKAGEImpl;
/** What its rows name, for an export: a question's own number for a version, never a name that may be expunged. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_KEEPING_READINGS: OwnerReadings = QUESTION_KEEPING_READINGSImpl;

/** A question's id kind: prefix `INQ`, opaque and with no slug, so that no gap or word tells of a question somebody may
 *  not see; an earlier id, sequential and with a slug, is still read. */
// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const INQUIRY_ID: IdKind<"INQ"> = INQUIRY_IDImpl;
/** A question's id, which stays its id once it is concluded: question and finding are one object. */
// canon:gt4ndz — Question and finding are one object
export type QuestionId = Id<"INQ">;

// What a question goes through, and one test walks it. To ask is to become its asker (`HeldQuestion.askedBy`), which
// that field alone tells, never the state or the origin, once the member was warned of the persons it names. The acts
// are those of `slice/inquiry` and `slice/citing`.
//
//   it stands                  what is done                                      it stands then
//   nowhere                    `openQuestion`; `openFor`, by a member's act      open, asked
//   nowhere                    `surfaceQuestion`; `openFor`, by the machine      surfaced
//   surfaced, or set aside     `takeUpQuestion`, `takeUpForTeam`,                open, asked
//     unasked                    `reopenQuestion`
//   surfaced                   30 days with no act of a member's on it           deferred, by the system
//   surfaced, open             `setQuestionAside`                                deferred or dismissed; its waits end
//   deferred, dismissed        `setQuestionAside`; `reopenQuestion`              the other of the two; open
//   surfaced, open             `concludeQuestion`, `concludeFor`                 concluded, asked if unasked; its waits end
//   concluded                  `reopenQuestion`                                  open; its conclusion stands no longer
//   surfaced, open, concluded  `divideQuestion`                                  divided, asked if unasked; its waits end,
//                                                                                  its conclusion stands no longer
//   open or concluded, in a    `reopenQuestion`                                  open; may be reworded, grouped and
//     published case                                                               divided until a later edition has it
//   divided                    an expunging; and what writes none of its         divided
//                                document: `keepCited`,
//                                `setAsideSuggestedVersion`, `handBack`
//
// Whether it is limited changes once, by `makeTeamQuestion`, or by `takeUpForTeam` while it is unasked. The 30 days
// count from its surfacing or a member's last act on it, never from an instance added. A wait that ended begins no
// more.

/** Where a question stands. `surfaced`: the machine raised it and no member has taken it up. `open`. `deferred` and
 *  `dismissed`: set aside by the team, and by no project. `concluded`: concluded outside any project; a project's
 *  conclusion moves nothing here. `divided`: closed for good, its legs carried on by other questions. An earlier
 *  document held as `published` is answered as `concluded`, and one held as `elevated` as `open`; no act writes either
 *  (`QuestionEarlier`). */
// canon:8tt2jx — An inquiry's states
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type QuestionState = "surfaced" | "open" | "deferred" | "dismissed" | "concluded" | "divided";
/** The question's bundle types, for the composition root to give to `bindRecordPackage`: `inquiry`, which every new
 *  question is; and `focus` and `problem`, its earlier spellings, read under the vocabulary they were written in and
 *  never written. A question enters at `surfaced`, the lowest state, or at `open`. From `surfaced` or `open` it goes
 *  to `deferred`, `dismissed`, `concluded` or `divided`, and from `surfaced` to `open`; from `deferred` and
 *  `dismissed` to `open` or to each other; from `concluded` to `open` or `divided`; from `divided` nowhere; the
 *  table at `QuestionState` has each move with its act. `dismissed` and `divided` are retired: nothing newly cites
 *  one, and the record refuses to enter one while a live edge the caller may see cites the question. What is about a
 *  question by no edge, as a plan is, holds back nothing. Every move binds, a member's alone, but `surfaced` to
 *  `deferred`, which the system makes when nobody has acted. `published` is read and never entered. */
// canon:8tt2jx — An inquiry's states
// canon:5w4jtp — A legacy `focus` document's states
// canon:c9dcdt — State and its transitions are legal for the type
// canon:1zq178 — A retired object is not citable by any path
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
export const INQUIRY_TYPES: readonly BundleType[] = INQUIRY_TYPESImpl;

/** Answers whether a project is a member's own private matter: hidden, and joined by nobody but its creator, ever. It
 *  asks no caller, and whoever holds it tells the answer to nobody who cannot see the project. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export type OwnMatterReader = (project: Id<string>) => boolean;

/** What it is given at startup: its store handle; its holds on the record, bound with `INQUIRY_TYPES`, on the
 *  scheduler, and on work, bound with no kind; the registries by which a person's public role is read; the published
 *  record's handle; the root's reader of how whatever the record names stands with whoever sees none of some projects
 *  (`standsOutside` of `kernel/passages`), and that of every project, by which it is told to whom a row is limited;
 *  authority's readers, with whether a project is hidden and whether it is a member's own matter; the clock and the
 *  randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started, which sees the whole record, so that a circle is found through any question, and under which nothing is
 *  written and nothing read is shown. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type QuestionKeepingStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly dimensions: DimensionsReader;
  readonly entities: Entities;
  readonly publication: Publication;
  readonly stands: OutsideReader;
  readonly everyProject: EveryProjectReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** The handle by which a question is read as it is held, given by the composition root to the three packages above
 *  alone. */
export type HeldQuestions = Branded<object, "HeldQuestions">;
/** The handle by which one is written, given to `slice/inquiry` and `slice/citing` alone. */
export type HeldQuestionsWriter = Branded<object, "HeldQuestionsWriter">;

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what it is given; registers with the record the checks of a question's document, the kinds of edge below,
 *  the reader of the project a question was asked in as its focus, which refuses in a copy put back that no longer
 *  knows which it was, and who may open a limited question; registers with work what removes the words an AI raised
 *  questions in (rule: a question in an AI's words); registers its consumer; and returns the two handles, or refuses.
 *  Called once by the composition root, at startup.
 *
 *  **Edges.** A question holds a `rests_on` edge to what each leg names, but an entity at an end of a derived
 *  connection, which is no object of the record: confirmed while the leg is in its live basis or in an accepted
 *  version, and severed otherwise, so that what was withdrawn holds nothing back and still hears of changes; a `relies_on` edge to each row a leg's grade was read through (an event, a money fact, a line,
 *  a resolution's document), which is never a leg; and a `divided_from` edge to the question it was divided from.
 *  The last two are severed from the start: they hear of changes and hold nothing back.
 *
 *  **Checks**, at every write whoever makes it: the document's basis is read whole (`readQuestionBasis`); no version
 *  it held has changed, save one emptied by an expunging, and a project's statements that came off as the question
 *  was opened to the team; and no question comes to rest on itself through any chain of live legs and of versions
 *  not rejected.
 *
 *  **`inquiry-cascades`,** its consumer, replays into the meaning scope every cascade set off in the corpus,
 *  whichever package's record it reaches there, so that no other package of the scope does; and sets off there one
 *  of its own for each published edition that was superseded or withdrawn. An edge names a case and no edition, so
 *  that flags every question with a leg on any edition of the case; it keeps which edition moved and how (`heldFlag`).
 *  One document of an edition destroyed alone sets off nothing, since the edition stands. Each question flagged is
 *  told of (`QuestionChanged`) in the commit that flags it. Once a day it marks what a purge cleared (`LegStood`). It
 *  takes a bounded batch a firing, in the order things happened, keeps its own position, does its work before it marks
 *  it done, and wants no wake with nothing to do. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:75741y — Severing an edge discharges support, never connection
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startQuestionKeeping: (
  start: QuestionKeepingStart,
) => Outcome<
  { readonly held: HeldQuestions; readonly writing: HeldQuestionsWriter },
  RegistrationRefused,
  { readonly package?: string; readonly packageCode?: string }
> = startQuestionKeepingImpl;

/** Takes the reading handle, one of the three packages above, and what arms the alarm for that one's consumers, and
 *  registers it, as each does at its start; a second for one package throws. */
export const registerQuestionWake: (held: HeldQuestions, owner: PackageName, wake: () => Promise<void>) => void =
  registerQuestionWakeImpl;
/** Takes the reading handle, and leaves the alarm armed at what the consumers want of this package and of those above
 *  it that read its feed (`registerQuestionWake`). Called, in no transaction, once one has committed that wrote a
 *  question. Work never armed for is still found at the next start, at the next firing, or at a request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armQuestions: (held: HeldQuestions) => Promise<void> = armQuestionsImpl;

/** Takes the reading handle, and returns what this package does over its own tables once a team's copy is put back:
 *  its feed starts past the last position it gave, which leaves with the copy, so that no reader's position is ever
 *  above it. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const questionKeepingRebuild: (held: HeldQuestions) => OwnerRebuild = questionKeepingRebuildImpl;

// ---- a question in an AI's words ----

// Rule: a question in an AI's words. The words an AI raises a question in are its own, and may draw on anything that its
// run had read by then (the rule "on what a machine's words rest" of `kernel/work`). They are what is proposed, and why it
// was raised stands beside.
//
//   it stands                             whoever may not see all that the run had read
//   nobody took it up or worded it        is answered as if there were no question, in every item that takes a context;
//     otherwise, whatever else members      a leg on it is withheld. So is a member who worked on it: a reader who judges
//     did on it                             by the call and then reads the words by none would else give them away
//   a member took it up as it stood, or   is told all of it: the words, and why, are the members'. Whoever becomes its
//     owners published it as a finding      asker by another act, as concluding it, takes it up by that
//   its words went, and no member gave    is told the question, with `WORDS_REMOVED` for its words, as everybody is: nothing
//     it others                             in it rests on what is hidden
//   a member worded it otherwise,         is told the question; and neither what it was first, nor why it was raised,
//     as they took it up or before          each `null` as where there is none
//
// Why a member set it aside before anybody took it up may quote the words, and is told as they are, and to who wrote it.
// The scheduler's own context is told all, since it answers nobody; whoever uses it to answer a call judges by that call.
// Where a package opened the question for the machine, why is that package's code, and is told to everybody.
//
// Once something that the run had read is expunged, the AI's words go for good: of a question that stands in them, the words
// themselves; of any, what was first, why, and why it was set aside. The question stays, with all that was done on it, where
// a member did work on it or for it, whatever they did but to set it aside (`countWork`, `WorkReader`), or where anything
// cites it; and goes whole
// where neither is so. So nothing of a member's goes with an AI's words but why they set such a question aside. While they
// are the AI's, the words stand in no document of the record, which keeps every state of one.

/** Where an AI's own words stand in what `surfaceQuestion` of `slice/inquiry` is sent: the question, which is what is
 *  proposed, and why. */
// canon:3c03sk — Proposal
export const QUESTION_FREE_WORDS: FreeWords = QUESTION_FREE_WORDSImpl;
/** What stands as a question's words once those an AI raised it in went, until a member gives it others: taking it up as it
 *  stands is refused to them as a text of nothing is, and so is removing it (`nothing_there`). One concluded or divided
 *  meanwhile keeps it, and no case is published with it (`question_unworded` of `slice/publication`). */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const WORDS_REMOVED: "These words were removed for good." = WORDS_REMOVEDImpl;
/** Takes the writing handle, the open transaction of the act, which it joins, and a question, for which a member who sees
 *  it does work that another package keeps: a step, a hypothesis, an account of its support, or a project that draws on
 *  it. The question then stays when an AI's words for it go; whose the words are, and who is told them, it leaves. */
export const countWork: (writing: HeldQuestionsWriter, open: Transaction, question: string) => void = countWorkImpl;
/** Answers whether a package keeps work of a member's on a question: anything a member did there that names it. It is asked
 *  within the removal's transaction, of any question, waits for nothing and applies no sight. */
export type WorkReader = (question: QuestionId) => boolean;
/** Takes the reading handle, a package above and its reader, and registers it, as that package does at its start; a second
 *  for one package throws. It is for a package whose work names a question by no edge and that can't join the question's
 *  transaction to say so (`countWork`): it is asked as an AI's words must go, and the question then stays too. */
export const registerWorkReader: (held: HeldQuestions, owner: PackageName, reader: WorkReader) => void =
  registerWorkReaderImpl;
/** Answers the member a run works for, where the call may see that run, and `null` otherwise, which withholds it, and for
 *  one of the team's, which no one member asked for. It is asked at each reading, and waits for nothing. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type RaisedFor = (ctx: CallContext, run: RunId) => { readonly member: Actor } | null;
/** Takes the reading handle and what answers whom a run works for, and registers it, as the composition root does once the
 *  assistant has started; a second throws. Until it is, `askedBy` of `MachineRaised` is `null`. */
export const registerRaisedFor: (held: HeldQuestions, reader: RaisedFor) => void = registerRaisedForImpl;
/** Takes the reading handle and a question, and returns whether the words it stands in are still an AI's, which rest on all
 *  that its run had read. It applies no sight: it is for who reads a question by no call and gives it out to readers that
 *  no call stands for, as to the public, which such words are kept from. */
export const isInRaisedWords: (held: HeldQuestions, question: string) => boolean = isInRaisedWordsImpl;
/** Takes the same, and returns whether anything held of how an AI raised the question is still its own: the words, why it
 *  raised it, or a line of the history that holds words of the run's or why they were set aside. Whoever expunges from the
 *  question asks the litigation hold of the whole team then (`expungeHeld`). It applies no sight. */
export const holdsRunWords: (held: HeldQuestions, question: string) => boolean = holdsRunWordsImpl;
/** Whose words something holds: the run's id, or the name of the call that sent them, and when they were held. */
export type RunWords = Pick<MadeBy, "by" | "at">;
/** A position in the feed of what went of the words that AIs raised questions in. */
export type RaisedWordsPosition = Branded<number, "RaisedWordsPosition">;
/** Takes the reading handle, a position to read after (`null` for the start) and a limit, and returns one entry for each
 *  question whose AI's words went while a litigation hold stood in the team, or could not be asked, as `despiteHold` of
 *  `kernel/passages` tells it. What a member expunges is told by `questionsExpungedUnderHold` of `slice/citing`.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const raisedWordsExpungedUnderHold: (
  held: HeldQuestions,
  after: RaisedWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<RaisedWordsPosition>[];
  readonly next: RaisedWordsPosition | null;
} = raisedWordsExpungedUnderHoldImpl;

// ---- why a question is not read or written ----

/** No question has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type QuestionUnknown = "question_unknown";
/** The question was divided: it is closed for good, and the questions made from it carry its legs on. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type QuestionDivided = "question_divided";
/** The question is held as an earlier Civicsmith left it: as a `focus` or a `problem`, as `published`, or with accounts
 *  written before each had its number here. It is read, and cited, as any other, and no act writes it. */
// canon:5w4jtp — A legacy `focus` document's states
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type QuestionEarlier = "question_earlier";
/** The question has changed since the member read it (`Seen`). Nothing is written: they read it again and judge
 *  afresh. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionMoved = "question_moved";
/** The question is set aside: it is reopened first. */
// canon:c9dcdt — State and its transitions are legal for the type
export type QuestionAside = "question_aside";
/** The question's own conclusion stands: it is reopened first. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export type ConclusionStands = "conclusion_stands";
/** The question is open, and is no finding of a published case or was reopened since it was last published. */
export type NothingToReopen = "nothing_to_reopen";
/** The question is in that state already. */
export type StateUnchanged = "state_unchanged";
/** The question is a finding of a published case, nobody has reopened it since that was last published, and the act
 *  would reword or divide it, or group its legs otherwise: taking a leg out of its set of reasons does. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export type InPublishedCase = "in_published_case";
/** The question is a finding of a published case, whether or not it was reopened since, and whatever became of the
 *  edition: what was published stays so. */
// canon:z7fmf4 — A published finding cannot be set down
export type PublishedFinding = "published_finding";
/** Something the member may see rests on it, and it was to be dismissed or divided: another question, or what a project
 *  holds that cites it, such as a selection or a status report; the items name each. One they may not see is not told
 *  of: the act goes on, and a question that rests on it unseen is flagged. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type RestedOn = "rested_on";
/** The question, or a version of it that is not rejected, rests on another that is limited to a project this one is
 *  not, or would not be, limited to, so that some who read it could not read that; the items name each. */
export type RestsOnLimited = "rests_on_limited";
/** The member is not the question's asker (`QuestionListed` of `slice/question-reading`), or, its asker having left,
 *  owns none of the projects it is limited to. */
export type NotTheAsker = "not_the_asker";
/** A text is blank, longer than its bound, on more than one line, or not one a document can carry. It is never cut.
 *  The refusal tells as facts which text (`field`) and, of one too long, its `size` and the `bound`. */
export type TextMalformed = "text_malformed";
/** The question's document would outgrow what the record holds of one: `legs_over` or `versions_over` to a member
 *  who adds a leg or a version, and this code to a member whose act makes it longer otherwise, by a note, a
 *  statement, a reason or other words. */
export type QuestionOver = "question_over";

/** The longest texts, in characters: a question's words; a note on a leg; what makes a set of reasons enough; an
 *  account's description; a claim; a falsifier; a reason. */
export const TEXT_MAX: {
  readonly question: 500;
  readonly note: 500;
  readonly statement: 500;
  readonly description: 500;
  readonly claim: 2000;
  readonly falsifier: 2000;
  readonly reason: 2000;
} = TEXT_MAXImpl;
/** Takes a text and which of `TEXT_MAX` bounds it, and returns it as a document will hold it, or refuses. It is the
 *  one judge of a text's length and form. Pure. */
export const textJudged: (
  text: string,
  field: keyof typeof TEXT_MAX,
) => Outcome<string, TextMalformed, OffendingItems> = textJudgedImpl;

/** A question as it stood when a member read it, opaque: given back with an act that judges the question as a whole, so
 *  that nobody groups, divides, clears or concludes over something they have not seen. It is of what the call that read
 *  it may see: what an act does in the live basis to a leg withheld from them, or to a document withheld that the
 *  question is about, leaves it as it was, but that whether any leg is withheld is part of it, as a page says it. A
 *  version is the question's own: one written or moved changes it, whatever its legs name. */
// canon:343836 — A write over a stale base is never silently applied
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type Seen = Branded<string, "Seen">;

// ---- what a question is about, and what it came of ----

/** Something a member has tied a question to: a person, body, office, place or anything else in the registry; or a
 *  document, such as the contract it is about. A passage earns its connection to the question through these. A
 *  document the call may not see is left out wherever a question's subjects are answered. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
// canon:npv4r3 — A member draws the legs for a conclusion
export type Subject = { readonly entity: EntityId } | { readonly document: Id<string> };
/** A subject named as an op is given it, unchecked. */
export type SubjectAsked = { readonly entity: string } | { readonly document: string };
/** The most subjects one question has. */
export const SUBJECTS_MAX: 50 = SUBJECTS_MAXImpl;
/** A subject named is not in the registry, or is no document the call may see, or is a document limited to some
 *  projects where the question is not; or there are too many. The items name each; of too many, a fact gives the
 *  `bound`. */
export type SubjectUnknown = "subject_unknown";
/** Takes the reading handle, the call's context, subjects, and of the question they are for whom it is limited to and
 *  those it is about beside them, and returns them as a question holds them, each once, less any beside them; or
 *  refuses. It is the one judge of what a question may be tied to. */
export const subjectsOf: (
  held: HeldQuestions,
  ctx: CallContext,
  asked: readonly SubjectAsked[],
  of: { readonly limitedTo: HeldQuestion["limitedTo"]; readonly beside: readonly Subject[] },
) => Outcome<readonly Subject[], SubjectUnknown, OffendingItems> = subjectsOfImpl;

/** A person whom a question's words or subjects may name and for whom the record holds no public role: their entry; a
 *  name of theirs; and `false` where the lines the call may see were read and give none, or `null` where they could not
 *  be read. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type PersonNamed = {
  readonly person: EntityId;
  readonly label: string;
  readonly publicRole: false | null;
};
/** The question names a person in no public role, and the member has not said that they mean to. The items name
 *  each, and `personsNamed` of `slice/inquiry` answers who they are. The member decides: said again with each
 *  acknowledged, it is written. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type PersonUnacknowledged = "person_unacknowledged";
/** Takes the reading handle, the call's context, a text and subjects, and returns the persons in no public role they
 *  may name, as `personsNamed` of `slice/inquiry` says of them. The warning of every act that asks a question is
 *  judged by it. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const personsHeld: (
  held: HeldQuestions,
  ctx: CallContext,
  text: string,
  subjects: readonly SubjectAsked[],
) => { readonly persons: readonly PersonNamed[]; readonly truncated: boolean } = personsHeldImpl;

/** What the machine raises a question from: what was found alike, by id, at least one and at most 200, each of which
 *  the call may see; and why, as a code of its owner's or in the assistant's words, a text of nothing where it gives
 *  none. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type SurfacedFrom = { readonly instances: readonly string[]; readonly why: string };
/** An instance named is not held, or the call may not see it. */
export type InstanceUnknown = "instance_unknown";

/** What the machine raised a question from, as whoever sees the question reads it: the run, or `null`; the
 *  instances, the newest 200 the call may see, and in `more` whether it may see others; why; and the member who took
 *  it up, when, and whether they reworded it, or `null` while nobody has. `run` and `why` are `null` where the
 *  caller may not learn of the project the run was over; and `why` alike where the caller may not be told it (rule: a
 *  question in an AI's words), none was given, or it was expunged.
 *
 *  `askedBy` is the member whom that run worked for. It is told to a member's own call alone, which may see the run, and
 *  only while the question stands in the AI's words. Once a member has taken it up or worded it otherwise, or its owners
 *  published it, or its words went, it is `null` for everybody, that member too. Otherwise whoever then sees a question of
 *  a hidden project's could tell by the missing name, beside one that has it, where it came from. While the words stand, a
 *  name missing tells of no such project: of its question there is nothing to see. It is missing too where the run is one
 *  that its member alone sees, as one over the whole record, where the team's own account explored, and where no run is
 *  known. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type MachineRaised = {
  readonly run: RunId | null;
  readonly askedBy: Actor | null;
  readonly instances: readonly Id<string>[];
  readonly more: boolean;
  readonly why: string | null;
  readonly takenUp: { readonly by: Actor; readonly at: Instant; readonly reworded: boolean } | null;
};
/** How a question came to be: a member asked it; the machine surfaced it, with how (`MachineRaised`); it was divided
 *  from another; or another package opened it, such as the one that keeps contradictions, and `raised` says how the
 *  machine raised it there, `null` where a member's act opened it. A question the call may not see is left out, the
 *  question divided being `null` then. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:7xjzw9 — A published child names its parent and its siblings
export type QuestionOrigin =
  | { readonly from: "member" }
  | ({ readonly from: "machine" } & MachineRaised)
  | { readonly from: "division"; readonly parent: QuestionId | null; readonly siblings: readonly QuestionId[] }
  | {
      readonly from: "package";
      readonly package: PackageName;
      readonly of: string;
      readonly raised: MachineRaised | null;
    };

// ---- a leg as it is held ----

/** A leg named: the digest of what it rests on and its role, so that it is the same leg in the live basis and in every
 *  version that holds it. A basis holds one leg for each target and role. */
export type LegKey = Branded<string, "LegKey">;
/** Takes a leg's target, as `readLegTarget` of `slice/basis` returns it, and its role, and returns the leg's key. A
 *  portion of a law is taken by its parsed path, another team's finding letter for letter. Pure. */
export const legKeyOf: (target: LegTarget, role: LegRole) => LegKey = legKeyOfImpl;

/** How the question a leg rests on read when the leg was written, here or in the version that holds it: the version
 *  its own conclusion stood on, `null` for its live basis, and `null` too, with `versionExpunged`, once that version
 *  was expunged; and its strength on each axis, by the method then in force. It is kept so that a later reading can
 *  be compared with it, and no strength is answered from it. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:xndp3h — Strength is derived, never stated
export type CitedReading = {
  readonly version: string | null;
  readonly versionExpunged: boolean;
  readonly strength: FrozenStrength;
};

/** A bias statement recorded with a leg or a claim: the statement; what it did; the project whose lens it was in force
 *  in, `null` for the team's; that lens' fingerprint; who applied it and when. Only a leg of a question limited to that
 *  project names one, so whoever reads it sees the project. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type AppliedHere = {
  readonly statement: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly project: Id<string> | null;
  readonly fingerprint: LensFingerprint;
  readonly by: Actor;
  readonly at: Instant;
};

/** To whom something is limited: the projects whose members alone may see it; `null`, that every member may; or
 *  `purged`, that a purge cleared it, so that no member may, whoever could before. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type TargetLimit = readonly Id<string>[] | "purged" | null;

/** How what a leg names stood when the leg was written, as `citableStill` of `slice/question-reading` gives it, kept
 *  beside the leg, in a version too, and written anew whenever the leg is cited, put back, carried on or moved to
 *  another place. A leg changed where it stands, or cleared as `evidenced`, keeps it, so that what became of the
 *  thing since is still told. It says: to whom it was limited; for an occurrence, the event that started it, else
 *  `null`; for a question, how it read, else `null`; the rows its grade was read through, each to have its edge; and
 *  what a later reading is compared with. That last is the other package's own, and nothing here reads it: codes,
 *  numbers and digests alone, never an id and never words, so that an export can say what each row names.
 *
 *  `limited` alone changes later, and to `purged` alone: once a day `purgedBundle` of `kernel/record` is asked of
 *  each target held no longer, and the word is kept, since it leaves with a copy and the record's own answer
 *  doesn't. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type LegStood = {
  readonly limited: TargetLimit;
  readonly startedBy: Id<string> | null;
  readonly cited: CitedReading | null;
  readonly through: readonly Id<string>[];
  readonly compared: JsonValue;
};

/** A leg as it is held, with every mark on it: what `slice/basis` holds of one, its mark as a hunch, its set of
 *  reasons, its letters, its note, and who cited or changed it last and when among it; its key; the mark of a
 *  machine's draft of its note; the statements recorded with it, less one that came off a version as the question
 *  was opened to the team; and how what it names stood, `null` for a leg older than that is kept. */
// canon:cz5tcg — Leg
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type HeldLeg = Omit<Leg, "applied"> & {
  readonly leg: LegKey;
  readonly drafted: DraftMark | null;
  readonly applied: readonly AppliedHere[];
  readonly stood: LegStood | null;
};
/** Legs in order, and their sets of reasons, each with the mark of a machine's draft of its statement. */
// canon:hkn67e — Basis
export type HeldBasis = {
  readonly legs: readonly HeldLeg[];
  readonly grounds: readonly (Ground & { readonly drafted: DraftMark | null })[];
};

/** Takes the reading handle, the call's context and targets, each with how it stood when it was cited, or `null` for
 *  one not cited yet, and answers of each, in the order given, whether the call may see it. It is the one place
 *  where that is told: every read that gives or counts legs, every refusal that names one and every act on one asks
 *  it, so that no two of them answer otherwise.
 *
 *  What is held is asked of its owner: an occurrence with the event that started it, which its target doesn't name;
 *  a derived connection by both its ends. What is held no longer its owner answers as unknown to everybody, and were
 *  that `withheld`, nobody could withdraw the leg or divide the question. So:
 *  - a bundle deleted or expunged is seen by whoever could see it as it went, whom `wholeRestriction` of
 *    `kernel/record` still names, in a copy put back too, its `null` then saying that everybody could;
 *  - a row, of which the record says nothing, is seen by whom the limit kept with the leg lets see it;
 *  - what was purged is withheld from every member. `purgedBundle` says so where the purge ran; in a copy put back
 *    the word kept with the leg does, and before it was written, that the record has no history at all of a bundle a
 *    leg names, which was held when it was cited. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const targetsSeen: (
  held: HeldQuestions,
  ctx: CallContext,
  targets: readonly { readonly target: LegTarget; readonly stood: LegStood | null }[],
) => readonly ("seen" | "withheld")[] = targetsSeenImpl;

/** Takes the reading handle and a target, and returns to whom it is limited now, for `LegStood` and for whether it
 *  is limited where a question is not. A row that is held no longer, or of which it can't be told, is answered as
 *  limited to no project at all, so that no member is shown by it what they might not have seen. It applies no
 *  sight. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const targetLimit: (held: HeldQuestions, target: LegTarget) => TargetLimit = targetLimitImpl;
/** Takes a call's context and to whom something is limited, and returns whether the call may see it, as of a confidence:
 *  its caller has joined one of the projects, and no call sees what was purged. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const limitSeen: (ctx: CallContext, limited: TargetLimit) => boolean = limitSeenImpl;
/** Takes the projects something is limited to, or `null`, and to whom another thing is limited, and returns whether
 *  everybody who may see the first may see the second. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const seenByAll: (readers: readonly Id<string>[] | null, limited: TargetLimit) => boolean = seenByAllImpl;
/** Takes the reading handle and the targets of legs, each with how it stood when it was cited, and returns to whom each
 *  thing they name is limited now, the event that started an occurrence among them, each limit once and none for what
 *  every member may see. Whoever may see what rests on all of them passes every one (`limitSeen`), which may be by
 *  different projects. A row held no longer is as limited as it was when it was cited. It applies no sight. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const legsLimit: (
  held: HeldQuestions,
  legs: readonly { readonly target: LegTarget; readonly stood: LegStood | null }[],
) => readonly TargetLimit[] = legsLimitImpl;

// ---- a version as it is held ----

// What a version goes through, and one test walks it. How it counts is told by its row (`versionRole`), and by no other
// test on its state.
//
//   it stands     what moves it                                         its legs' edges   closes a circle,   to stand on
//                                                                                         hears of moves
//   suggested     `acceptSuggestedVersion`: accepted; set aside:        none: it is no    no                 no
//                   rejected, until it is taken up                        part of it yet
//   considering   `moveVersion`: accepted or rejected                   severed           yes                no
//   accepted      `moveVersion`: considering or rejected                confirmed         yes                yes
//   rejected      `moveVersion`, its legs judged anew                   severed           no                 no
//   expunged      nothing                                               gone              no                 no
//
// The act that concludes on a version accepts it too. One concluded on is neither moved nor expunged until the question
// is reopened. Hidden is no state: it takes a version out of the list and ends its notices, and changes nothing else.

/** Where a version stands. One that was suggested begins at `suggested`; one a member writes begins at `considering`. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:bce683 — A machine may only add a suggested version
export type VersionState = "suggested" | "considering" | "accepted" | "rejected";
/** The question's own conclusion stands on the version, which is reopened first. */
export type VersionConcludedOn = "version_concluded_on";

/** A version as it is held: what `slice/basis` holds of one, `derivedFrom` being `null` too once that one was
 *  expunged; its digest, which is `compositionDigest` of `slice/basis` over the version with each statement recorded
 *  with a leg named as `<set>/<statement>`; its state, with who moved it there, when and why, or `null` where nobody
 *  has, the reason being `null` where none was given or it was expunged since; whether it is hidden; the mark of a
 *  machine's draft; whether a leg was left behind (`VersionListed` of `slice/citing`); and for one that was suggested,
 *  its proposal, its run, the project that run was over, or `null`, and how a member took it up. A suggestion nobody
 *  has taken up is no version yet, and is `slice/citing`'s. */
// canon:p99pbn — Basis version
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type HeldVersion = HeldBasis &
  Omit<BasisVersion, keyof HeldBasis> & {
    readonly digest: Sha256Hex;
    readonly state: Exclude<VersionState, "suggested">;
    readonly moved: { readonly by: Actor; readonly at: Instant; readonly reason: string | null } | null;
    readonly hidden: boolean;
    readonly drafted: DraftMark | null;
    readonly legLeftBehind: boolean;
    readonly suggested: {
      readonly proposal: WorkProposalId;
      readonly run: RunId | null;
      readonly over: Id<string> | null;
      readonly uptake: Uptake<JsonValue>["uptake"];
    } | null;
  };
/** Takes a version, and returns how it counts, by its row in the table at `VersionState`: whether it is a basis to
 *  stand on, its edges confirmed; whether it can close a circle and hears of moves; and whether it has notices,
 *  which one hidden has not. Pure. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
export const versionRole: (version: Pick<HeldVersion, "state" | "hidden">) => {
  readonly stands: boolean;
  readonly counts: boolean;
  readonly notices: boolean;
} = versionRoleImpl;

// ---- the question itself, as it is held ----

/** How a hunch is cleared. `evidenced`: what the leg names now shows the connection, so the mark comes off and the
 *  leg has whatever the record earns it, or no letter. It is the thing that is cleared: where the basis holds a
 *  hunch on it in both roles, both are cleared by the one act, either way. `holds_without`: the claim holds with the
 *  hunch taken out of the basis; it stays on the question, listed among the hunches cleared (`QuestionShown` of
 *  `slice/question-reading`). */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
export type HunchCleared = "evidenced" | "holds_without";
/** A question's own conclusion as it was made, outside any project: the version it stands on, with its digest; the
 *  claim adopted; what would overturn it, or that none was stated, with who accepted that and when, and the mark of
 *  a machine's draft of it; the statements applied to the claim; the lens it was made under, the team's always; who
 *  concluded it and when; and whether the version still states that claim, `null` for a conclusion older than versions.
 *  It says nothing of any project's, nor of what has become of its legs since, which can be answered only by waiting:
 *  `readQuestion` and `chainOf` of `slice/question-reading` say that. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
// canon:9b0gb8 — Every work product cites the manifest in force when it was made
export type ConclusionMade = {
  readonly version: string;
  readonly digest: Sha256Hex;
  readonly claim: string;
  readonly falsifier: Falsifier;
  readonly drafted: DraftMark | null;
  readonly applied: readonly AppliedHere[];
  readonly lens: LensStamp;
  readonly by: Actor;
  readonly at: Instant;
  readonly adopted: boolean | null;
};

/** A wait's id, opaque. */
export type WaitId = Branded<string, "WaitId">;
/** A wait as it is held: what is awaited, from whom, and by which local day; who set it, and in which project, `null`
 *  to a call that may not learn of it; the last look, with its note; and when it ended, or `null`. That it is due is
 *  read from the clock (`WaitState` of `slice/inquiry`). */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
export type HeldWait = {
  readonly wait: WaitId;
  readonly what: string;
  readonly from: string | null;
  readonly by: string;
  readonly setBy: Actor;
  readonly setIn: Id<string> | null;
  readonly looked: { readonly by: Actor; readonly at: Instant; readonly note: string | null } | null;
  readonly ended: Instant | null;
};

/** A question as it is held:
 *  - its words, or `WORDS_REMOVED`, with the mark of a machine's draft; its state; when it was asked or surfaced; its origin, as the
 *    call may see it; what it is about, with who tied each and when, and whether the call may see it, which of a
 *    document it may not; the requirement it asks about, or `null`;
 *  - `limitedTo`: every project it is limited to, or `null`; `ownMatter`: whether that was a member's own private
 *    matter as the question was made, asked once and never again; `askedIn`: the project it was asked in, or `null`,
 *    as it is to a call that may not learn of it;
 *  - `askedBy`: its asker, `null` while nobody has asked it. Whoever first asks it becomes that; but one surfaced in
 *    a member's own private matter has that member for its asker, whoever asks it;
 *  - `live`: its live basis; `structure`: who last said how its legs belong together, `null` while nobody has, with no
 *    sight applied: a call is told in its place, where it is not `null`, who did so by the newest line of a grouping
 *    that `linesSeen` lets it be told of, and otherwise that nobody has;
 *  - `withdrawn`: each leg withdrawn and not put back since, as it stood, with who withdrew it and when. One
 *    withdrawn as a hunch keeps that mark until what it names is cleared (`hunchOwed`);
 *  - `cleared`: each hunch cleared, as it stood, with how, by whom, when and why, `null` once that was expunged. One
 *    cleared as `holds_without` is no leg withdrawn;
 *  - its versions in the order written, less any expunged, and in `namesGone` the names of those that a
 *    version held was derived from, which are not given again: any other name goes with its version;
 *  - its own conclusion that stands, or `null`; and `concludedBy`: the package that alone concludes it, or `null`;
 *  - why it was set aside, `null` once that was expunged or where the call may not be told it, by whom, `null` for the
 *  system, and when; the questions it
 *    was divided into, with the legs each took; and its waits, oldest first;
 *  - `published`: whether it is a finding of a published case: `never`; `locked`; or `reopened` since the last
 *    edition that has it. Editions withdrawn count. It is told by which editions there were as it was
 *    reopened, and no two instants are compared;
 *  - and how it stands now (`seen`): its words, state, limit, live basis, subjects, versions and how they stand,
 *    conclusion and `published`; of a leg the call may not see that one is withheld, and of such a subject nothing.
 *    Waits, drawings, suggestions, instances and the record's flag are no part of that: they would tell of a hidden
 *    project, or have a member judge again for nothing. */
// canon:b2jv60 — Inquiry
// canon:343836 — A write over a stale base is never silently applied
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export type HeldQuestion = {
  readonly id: QuestionId;
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly state: QuestionState;
  readonly at: Instant;
  readonly origin: QuestionOrigin;
  readonly about: readonly {
    readonly subject: Subject;
    readonly by: Actor;
    readonly at: Instant;
    readonly seen: boolean;
  }[];
  readonly requirement: { readonly norm: Id<"STD">; readonly portion: string | null } | null;
  readonly limitedTo: readonly Id<string>[] | null;
  readonly ownMatter: boolean;
  readonly askedIn: Id<string> | null;
  readonly askedBy: Actor | null;
  readonly live: HeldBasis;
  readonly structure: { readonly by: Actor; readonly at: Instant } | null;
  readonly withdrawn: readonly { readonly leg: HeldLeg; readonly by: Actor; readonly at: Instant }[];
  readonly cleared: readonly {
    readonly leg: HeldLeg;
    readonly how: HunchCleared;
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string | null;
  }[];
  readonly versions: readonly HeldVersion[];
  readonly namesGone: readonly string[];
  readonly conclusion: ConclusionMade | null;
  readonly concludedBy: PackageName | null;
  readonly aside: { readonly by: Actor | null; readonly at: Instant; readonly reason: string | null } | null;
  readonly dividedInto: readonly { readonly question: QuestionId; readonly legs: readonly LegKey[] }[];
  readonly waits: readonly HeldWait[];
  readonly published: "never" | "locked" | "reopened";
  readonly seen: Seen;
};

/** Takes the reading handle, the call's context and an id from outside, and returns the question as it is held, or
 *  refuses. It is the one door to a question, and judges whether the call may see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const heldQuestion: (
  held: HeldQuestions,
  ctx: CallContext,
  id: unknown,
) => Outcome<HeldQuestion, QuestionUnknown> = heldQuestionImpl;
/** Takes the reading handle, the call's context and an id from outside, and returns whether it is a question that the
 *  call may see, as `heldQuestion` judges it, and reads nothing more of it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const questionSeen: (held: HeldQuestions, ctx: CallContext, id: unknown) => boolean = questionSeenImpl;

/** Takes a question and a target, and returns whether the question holds that thing as a hunch: whether a leg on it,
 *  in either role, in its live basis or withdrawn from it, has the mark. A thing is a hunch in both roles or in
 *  neither. So whatever is written on one that is owed is a hunch, with no letter; none becomes a hunch beside a
 *  live leg on it that is none (`HeldUnmarked` of `slice/citing`); and to clear it takes the mark off every leg on
 *  it, those withdrawn too, after which it is cited as anything else is. Pure. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export const hunchOwed: (question: HeldQuestion, target: LegTarget) => boolean = hunchOwedImpl;

/** Takes the reading handle, a question and another it would rest on, and returns the circle that would close, the
 *  questions in order, beginning and ending with the first, through live legs and versions that count; or `null` for
 *  none. It applies no sight. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export const circleThrough: (
  held: HeldQuestions,
  question: QuestionId,
  target: QuestionId,
) => readonly QuestionId[] | null = circleThroughImpl;

// ---- across questions ----

/** Takes the reading handle, an id, a place to read after (`null` for the start) and a limit, and returns the legs
 *  that name it or a passage of it, and those whose grade was read through it (`through`), oldest first: the
 *  question; the version, `null` for its live basis or a leg withdrawn; the leg, with what `targetsSeen` asks; and
 *  whether it still counts as resting there. It applies no sight, and `next` is a row's own number, which no reader
 *  is shown. */
// canon:75741y — Severing an edge discharges support, never connection
export const legsNaming: (
  held: HeldQuestions,
  id: Id<string>,
  after: number | null,
  limit: number,
) => {
  readonly legs: readonly ({
    readonly question: QuestionId;
    readonly version: string | null;
    readonly live: boolean;
    readonly through: boolean;
  } & Pick<HeldLeg, "leg" | "target" | "role" | "stood">)[];
  readonly next: number | null;
} = legsNamingImpl;

/** Takes the reading handle, what is asked, each `null` for any, a place to read after (`null` for the newest) and a
 *  limit, and returns the questions that meet all of it, newest first: their states; a subject; the project they
 *  were asked in; the norm of the requirement they ask about; what another package opened one for; and that a wait
 *  not ended comes by a day. It applies no sight, and `next` is a row's own number, which no reader is shown. */
export const questionsFrom: (
  held: HeldQuestions,
  asked: {
    readonly states: readonly QuestionState[] | null;
    readonly about: Subject | null;
    readonly askedIn: Id<string> | null;
    readonly norm: Id<string> | null;
    readonly opened: { readonly by: PackageName; readonly of: string } | null;
    readonly awaitedBy: string | null;
  },
  after: number | null,
  limit: number,
) => { readonly questions: readonly QuestionId[]; readonly next: number | null } = questionsFromImpl;

/** A position in the feed of what changed on questions. Positions only increase. */
export type QuestionPosition = Branded<number, "QuestionPosition">;
/** Something that changed on a question which what stands on it, in another scope, must hear of: its words; its
 *  state; its own conclusion; its live basis; its subjects, by which every passage earns its connection; a version's
 *  state; its waits, one set, answered or ended; that the record's flag was set on it, or another event came under
 *  it; or that a version was expunged, which names none where the name went too, so that whoever stands on a version
 *  of the question reads it again. What a project makes of it is never here, since whoever is told that the question
 *  changed would be told of a hidden project (`drawingsMovedAfter` of `slice/inquiry`). `basis`, `subjects` and
 *  `flagged` may come of an act on what only some of those who see the question may see, so it is for a package to look
 *  again by: a member is told that something moved, and when, only as `linesSeen` and `movesSeen` allow. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:m3nb22 — A count is a disclosure
export type QuestionChanged = {
  readonly position: QuestionPosition;
  readonly question: QuestionId;
  readonly what:
    | "words"
    | "state"
    | "conclusion"
    | "basis"
    | "subjects"
    | "version"
    | "waits"
    | "flagged"
    | "version_expunged";
  readonly version: string | null;
  readonly at: Instant;
};
/** Takes the reading handle, a position to read after (`null` for the start) and a limit, and returns the changes
 *  since, in order: what `questionsChangedAfter` of `slice/inquiry` answers, for the consumers of the packages
 *  above. It applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const heldChangesAfter: (
  held: HeldQuestions,
  after: QuestionPosition | null,
  limit: number,
) => { readonly changes: readonly QuestionChanged[]; readonly next: QuestionPosition | null } = heldChangesAfterImpl;

// ---- what was done to a question ----

/** What was done to a question, a closed list. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ActDone =
  | "asked"
  | "surfaced"
  | "taken_up"
  | "reworded"
  | "subjects_tied"
  | "made_team_question"
  | "leg_cited"
  | "leg_changed"
  | "leg_withdrawn"
  | "leg_restored"
  | "leg_narrowed"
  | "newer_copy_adopted"
  | "cited_copy_kept"
  | "statement_applied"
  | "hunch_cleared"
  | "legs_grouped"
  | "version_written"
  | "suggestion_taken_up"
  | "suggestion_set_aside"
  | "version_moved"
  | "version_hidden"
  | "concluded"
  | "reopened"
  | "set_aside"
  | "divided"
  | "wait_set"
  | "wait_answered"
  | "document_set_aside"
  | "document_restored"
  | "expunged";

/** What a line of a question's history says of an act, each `null` where the act has none: why; the leg it concerns,
 *  with its target and how that stood, by which `linesSeen` judges the line; the version; the earlier words; the
 *  wait; and the suggestion set aside or expunged. */
export type ActSaid = {
  readonly reason: string | null;
  readonly on: { readonly leg: LegKey; readonly target: LegTarget; readonly stood: LegStood | null } | null;
  readonly version: string | null;
  readonly words: string | null;
  readonly wait: WaitId | null;
  readonly suggestion: SuggestionActed | null;
};
/** An account suggested, as the line of the act that set it aside or expunged it keeps it, so that the line is told to
 *  whoever may see the account and to nobody else. None of it is ever shown. It is: its proposal's id; `over`, the project of the run it came of, where that alone sees it, else `null`; to whom each thing its legs
 *  name was limited (`legsLimit`), as it was set aside or, once it is gone, as it went; whether it `stands`: while
 *  `slice/citing` still holds it, that says who sees it now; and `made`, whose words it was, `null` for a member's. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type SuggestionActed = {
  readonly proposal: string;
  readonly over: Id<string> | null;
  readonly limited: readonly TargetLimit[];
  readonly stands: boolean;
  readonly made: RunWords | null;
};
/** A line of a question's history: its place; what was done, by whom, `null` for the system, and when; what is said
 *  of it; whether words, a reason or a name that stood in it were expunged since; for an expunging, its ground, else
 *  `null`; and `made`: the run whose words it holds or tells of beside the member's own, by which `actsTold` judges,
 *  else `null`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type HeldActDone = ActSaid & {
  readonly place: number;
  readonly did: ActDone;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly removed: boolean;
  readonly ground: ExpungeGround | null;
  readonly made: RunWords | null;
};
/** Takes the reading handle, a question, a place to read after (`null` for the newest) and a limit, and returns its
 *  history, newest first, with no sight applied: `linesSeen` says which lines a call is told, and `actsTold` what of
 *  them. What was done to a
 *  document captured for it isn't here: `asideActsOf` of `intake/review` tells that, oldest first. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const actsHeld: (
  held: HeldQuestions,
  question: QuestionId,
  after: number | null,
  limit: number,
) => readonly HeldActDone[] = actsHeldImpl;
/** Takes the reading handle, the call's context, a question and places in its history, and answers of each line, in
 *  the order given, whether the call may be told of it: neither what was done nor when of one `withheld`. A line that
 *  names a leg is seen by whoever sees what that leg names. One of an act that names none and was on some of the legs
 *  or subjects alone, as a grouping that moves one leg to another set, is seen by whoever sees one of the things it
 *  was on. Any other is on the question itself, and is seen by whoever sees that; so is an expunging of anything the
 *  question itself holds, a leg's note too: every earlier state and the reasons of past acts, which all could read, go
 *  with it, and it names no leg. It is judged as things stand now, so that what was done on a document released since
 *  is told then. Who sees a suggestion that a line keeps is `SuggestionActed`'s to say, and is not judged here. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const linesSeen: (
  held: HeldQuestions,
  ctx: CallContext,
  question: QuestionId,
  places: readonly number[],
) => readonly ("seen" | "withheld")[] = linesSeenImpl;

/** Takes the reading handle, the call's context and lines of a question's history that `linesSeen` lets it be told of,
 *  and returns them, in the order given, as the call is told them: without an AI's words that it may not be told, nor
 *  why another member set the question aside while it stood in these; and without a line of an act by which such words,
 *  or a suggestion in them, were removed, or set aside where that suggestion is gone since. Whoever did an act is told
 *  of it, and why they did it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
export const actsTold: (held: HeldQuestions, ctx: CallContext, acts: readonly HeldActDone[]) => readonly HeldActDone[] =
  actsToldImpl;

// ---- writing a question ----

// What each act sets off, which this package alone writes, in the act's own commit; no act tells anything by itself.
// "Told" is `QuestionChanged.what`; "flags" is whether the record's flag is set on each question that rests on this
// one, which is then told of as `flagged`. Every act has its line in the history but `handed_back`.
//
//   the act                                    what it changes                        told                     flags
//   asked, surfaced                            all of it, being new                   state                    no
//   taken_up                                   asker, state, words, limit;            state; words, if new;    if words are new,
//                                                statements, as beneath                 basis, as beneath        or as beneath
//   reworded                                   words                                  words                    yes
//   subjects_tied                              subjects                               subjects                 yes
//   made_team_question                         limit; a project's statements go       basis, if one went       if one went
//                                                off every leg
//   leg_cited, leg_changed, leg_withdrawn,     `live`, and of `withdrawn`,            basis                    unless it has a
//     leg_restored, leg_narrowed,                `cleared`, `structure` what goes                              conclusion of
//     newer_copy_adopted, hunch_cleared,         with it                                                       its own
//     legs_grouped, statement_applied
//   version_written, suggestion_taken_up,      one version more                       version                  no
//     and the two above, in a version
//   version_moved; version_hidden              one version's state; its `hidden`      version; nothing         no
//   statement_applied, to the claim            `conclusion`                           conclusion               yes
//   cited_copy_kept, suggestion_set_aside      nothing                                nothing                  no
//   concluded                                  state, `conclusion`, its version       state, conclusion,       yes
//                                                accepted, asker; waits end             version if moved
//   reopened                                   state, asker, `published`;             state, conclusion if     yes
//                                                `conclusion` goes                      one stood
//   set_aside                                  state, `aside`; waits end              state                    yes
//   divided                                    state, asker, `dividedInto`;           state, conclusion if     yes
//                                                `conclusion` goes; waits end           one stood
//   handed_back                                `concludedBy`                          nothing                  no
//   wait_set, wait_answered                    `waits`                                waits                    no
//   expunged                                   what was named, and every earlier      what it was, a version   no
//                                                state                                  as version_expunged
//
// The flag is set on whatever rests there, whoever may see what the act was on, and for whom it was set is answered by
// `movesSeen`: an act that flags by what is told of the basis or of the subjects was on the legs it wrote otherwise, or
// on the documents it tied or untied, and any other on the question itself.
//
// Where waits end, `waits` is told too. An act of the sixth row is the newest act on the live basis (`BasisHeld.at` of
// `slice/question-reading`), and what is told of the basis makes the letters a search reads stale.

/** What a question is to be otherwise: only what the act may change, by its row above, a field not given staying as
 *  it is. The asker, the state of the version concluded on, waits that end, the instant and author of an act,
 *  `published`, and, once a question is limited to nobody any more, the statements of a project's lens, which come
 *  off every leg it holds, those withdrawn, cleared or in a version among them, follow from the act, and are not
 *  given. */
export type HeldNext = Partial<
  Pick<
    HeldQuestion,
    | "words"
    | "drafted"
    | "state"
    | "about"
    | "limitedTo"
    | "live"
    | "structure"
    | "withdrawn"
    | "cleared"
    | "versions"
    | "conclusion"
    | "concludedBy"
    | "dividedInto"
    | "waits"
  >
>;
/** An act on a question that is held: which; what its line in the history says; and the persons in no public role
 *  the member means to name, for an act that asks the question or gives it other words or subjects. */
export type HeldAct = {
  readonly did:
    | Exclude<ActDone, "asked" | "surfaced" | "expunged" | "document_set_aside" | "document_restored">
    | "handed_back";
  readonly said: Partial<ActSaid>;
  readonly acknowledged: readonly string[];
};

/** Takes the writing handle, the open transaction of the act, which it joins, the act's context, the question as it
 *  was read, what it is to be otherwise and the act; and writes the question, its document, its edges, the rows read
 *  across questions, its line in the history and all that the act sets off, in that one commit; and returns it as it
 *  then stands, or refuses, having written nothing. It is the one way to write a question that is held. Where the
 *  caller's transaction throws or is undone, all of it is undone with it, and nobody was told anything.
 *
 *  It judges the move, by the tables at `QuestionState` and `VersionState` and the one above: that the question
 *  still is as it was read; that the act may be made in its state, and of a finding of a published case; that one
 *  opened to the team is opened by its asker, or once they have left by an owner of a project it is limited to, and
 *  rests on no question that the team may not read; that a version goes only where its table lets it, and one
 *  concluded on nowhere; that nothing the caller may see cites, by an edge that still supports, one that is
 *  dismissed or divided; and that the member meant to name each person it names.
 *
 *  Whether the caller may act at all, and whether a leg may rest on what it names, is judged before by whoever
 *  calls: `judgeLeg` and `citableStill` of `slice/question-reading`. What no act comes to is a defect and throws: a
 *  field that isn't the act's; a version that is otherwise in more than its state and `hidden`; a wait that is
 *  otherwise in what is awaited, from whom or in which project; a claim under a project's lens or statement; a
 *  division into fewer than two questions made as its parts, one of them with no leg or with others than it is said
 *  to take, or with a leg that none takes; two legs of one key in a basis, or one under another's key; a leg of the live basis, or of a version that the act writes, without its
 *  mark on what is owed as a hunch once the act is done (`hunchOwed`); a circle; a machine's version that no member
 *  took up. A version written before is never judged for a hunch here: whoever accepts it or concludes on it judges
 *  that. */
// canon:343836 — A write over a stale base is never silently applied
// canon:c9dcdt — State and its transitions are legal for the type
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const writeHeld: (
  writing: HeldQuestionsWriter,
  tx: Transaction,
  ctx: CallContext,
  before: HeldQuestion,
  next: HeldNext,
  act: HeldAct,
) => Outcome<HeldQuestion, WriteRefused, OffendingItems> = writeHeldImpl;
/** Why a question is not written. */
export type WriteRefused =
  | QuestionMoved
  | QuestionEarlier
  | QuestionDivided
  | QuestionAside
  | ConclusionStands
  | NothingToReopen
  | StateUnchanged
  | InPublishedCase
  | PublishedFinding
  | RestedOn
  | RestsOnLimited
  | NotTheAsker
  | VersionConcludedOn
  | PersonUnacknowledged
  | QuestionOver;

/** Takes the reading handle, a project or `null`, and whether the machine raises the question in a run over it, and
 *  returns to whom a question made there would be limited, as `openHeld` settles it: what its legs are judged by
 *  before it is made. It applies no sight. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export const limitWhenMade: (
  held: HeldQuestions,
  project: Id<string> | null,
  surfaced: boolean,
) => readonly Id<string>[] | null = limitWhenMadeImpl;

/** A question to be made: its words, with the mark of a machine's draft; what it is about; the requirement it asks
 *  about, or `null`, judged already; the persons in no public role the member means to name; the project it is asked
 *  in or its run is over, or `null`; the legs it opens with, each judged fit; what the machine raises it from, or
 *  `null` where the member asks it; the package that opens it for something of its own, which it calls `of`, and
 *  whether that package alone concludes it, or `null`; and the question it is a part of, or `null`. */
export type HeldOpening = {
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly about: readonly SubjectAsked[];
  readonly requirement: HeldQuestion["requirement"];
  readonly acknowledged: readonly string[];
  readonly project: Id<string> | null;
  readonly legs: readonly HeldLeg[];
  readonly surfaced: SurfacedFrom | null;
  readonly opened: { readonly by: PackageName; readonly of: string; readonly concludesItself: boolean } | null;
  readonly dividedFrom: HeldQuestion | null;
};
/** Takes the writing handle, the open transaction of the act, which it joins, the act's context and the question to
 *  be made, and makes it, with its limit, its edges, its line in the history and what is told; or refuses, having
 *  written nothing. It is the one way to make a question, and is undone with the caller's transaction.
 *
 *  Whom it is limited to, and whether that was a private matter, is settled here, as `openQuestion` and
 *  `surfaceQuestion` of `slice/inquiry` say. Of one the same package opened for the same `of` that the call may see,
 *  it answers that one, whomever it is limited to; and of one the machine raised in the same words, neither of them
 *  opened by a package, that the call may see, that one, where it is held as this one would be, and where a member has
 *  worded it otherwise since, only for a call that may be told the words it was raised in. The instances are added to
 *  it and nothing else changes; one that was divided is given none. A part of a division has the sight of the question
 *  divided and its asker, or, where nobody had asked that one, whom the division makes its asker
 *  (`HeldQuestion.askedBy`); the parts are made first, and `writeHeld` then divides the question in the same
 *  transaction, naming them all, by which each names its parent and the others. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export const openHeld: (
  writing: HeldQuestionsWriter,
  tx: Transaction,
  ctx: CallContext,
  opening: HeldOpening,
) => Outcome<
  { readonly question: HeldQuestion; readonly already: boolean },
  TextMalformed | SubjectUnknown | PersonUnacknowledged | InstanceUnknown,
  OffendingItems
> = openHeldImpl;

/** Something a question holds and shows now that no other act takes away, and so is expunged where it stands: a
 *  version, or a suggested one by its proposal's id, held or set aside; a wait, whole; why the machine surfaced the
 *  question; and, once the question is divided, its words, with those to stand in their place, a leg's note, or the
 *  statement of a set of reasons. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "version"; readonly version: string }
  | { readonly at: "wait"; readonly wait: string }
  | { readonly at: "surfaced_why" }
  | { readonly at: "words"; readonly instead: string }
  | { readonly at: "note"; readonly leg: string }
  | { readonly at: "ground"; readonly label: string };
/** The question holds nothing at a place named, or the call may not see it; facts name each: the `version`, `wait`,
 *  `leg` or `ground`, or the `part` that has no name. */
export type NothingThere = "nothing_there";
/** The question is not divided, so its words, notes and sets of reasons can still be changed: they are first, and
 *  this act then removes what they were. Facts name each, as `NothingThere` does. */
export type ChangedFirst = "changed_first";
/** Takes the writing handle, the open transaction of the act, which it joins, a question, and the proposal's id of a
 *  suggestion for it that is expunged in that act, or with what its AI had read, with to whom what it names is limited
 *  as it goes (`legsLimit`), and keeps that with every earlier line about it, since nothing says so once it is gone. A
 *  line that it was said of before stays as it is. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const suggestionGone: (
  writing: HeldQuestionsWriter,
  tx: Transaction,
  question: QuestionId,
  proposal: string,
  limited: readonly TargetLimit[],
) => void = suggestionGoneImpl;
/** Takes the writing handle, the open transaction of the act, which it joins, the act's context, the question as it
 *  was read, the places to empty, the ground, why, what the litigation hold's check answered, and `suggestion`, or `null`;
 *  and removes what stands there, with every earlier state of the question and the reasons, words and names of its
 *  past acts, leaving who acted and when and a tombstone for each table; or refuses, having written nothing. Why an AI
 *  raised the question goes only by who is told it, with a line that `actsTold` gives to nobody else; the line of what
 *  else goes in that act then has no reason. What of an AI's own words is held of how it raised the question
 *  (`holdsRunWords`) may rest on something else than the question: as confidential it goes only by an answer for the whole
 *  store. By one for the question alone it stays, untold, but for the reasons that the caller gave for their own past
 *  acts; and where it is named the call is refused as `hold_unknown`. A version goes from every place that names it,
 *  `CitedReading` of other questions among them, since each holds its number and looks its name up. It is undone with the
 *  caller's transaction.
 *
 *  A suggestion no member has taken up is `slice/citing`'s own, and is not among the places. For the removal of one
 *  that not everybody who sees the question may see, `suggestion` is what its line keeps of it, after
 *  `suggestionGone`: the call
 *  then has no places, writes a line that only those who could see it are told, and empties nothing but the reasons
 *  of past acts on it. An act that removes other things too makes a call for each such suggestion and another for the
 *  rest, each with what the one before answered, the last with `suggestion` as `null`, so that no line tells of
 *  another. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeHeld: (
  writing: HeldQuestionsWriter,
  tx: Transaction,
  ctx: CallContext,
  before: HeldQuestion,
  asked: {
    readonly places: readonly ExpungedPlace[];
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly hold: HoldAnswer;
    readonly suggestion: SuggestionActed | null;
  },
) => Outcome<
  HeldQuestion,
  | QuestionMoved
  | QuestionEarlier
  | NothingThere
  | ChangedFirst
  | VersionConcludedOn
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown,
  OffendingItems
> = expungeHeldImpl;

// ---- the record's flag on a question ----

/** One event under the record's flag on a question: its cause and what it happened to, as `kernel/record` keeps
 *  them; when; and for a move of an edition this team published, which edition and what became of it, `null` for any
 *  other. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type HeldFlagEvent = CascadeEvent & {
  readonly at: Instant;
  readonly edition: {
    readonly at: EditionRef;
    readonly became: "superseded" | "withdrawn";
  } | null;
};
/** Takes the reading handle and a question, and returns every event under the flag on it, oldest first; none where
 *  it carries no flag. It applies no sight: of an event of cause `source_status` whose source is a question,
 *  `movesSeen` says who is told. */
export const heldFlag: (held: HeldQuestions, question: QuestionId) => readonly HeldFlagEvent[] = heldFlagImpl;
/** Takes the reading handle, the call's context, a question, and the instants at which cascades of cause
 *  `source_status` over it were set off, and answers of each, in the order given, whether the call may be told of it:
 *  neither that the question moved nor when of one `withheld`, which still stands under the flag for whoever sees it.
 *  Only an act on a question sets off such a cascade; an event of another cause comes of none and is not asked here.
 *  Under a flag on what is held beside the questions (`heldFlag`), an event has that instant. One that a replay
 *  brought to another scope has the replay's own, so whoever replays keeps `at` of the `CascadeSetOff` with it and
 *  asks by that; an instant at which no act on the question set one off is `withheld` from everybody. An event is seen
 *  by whoever sees one of the legs or subjects that the act was on, or, where that was on the question itself, by
 *  whoever sees the question; of several acts at one instant, by whoever sees one. It is judged as things stand now,
 *  so that a move of a document released since is told then. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const movesSeen: (
  held: HeldQuestions,
  ctx: CallContext,
  question: Id<string>,
  instants: readonly Instant[],
) => readonly ("seen" | "withheld")[] = movesSeenImpl;
/** Takes the reading handle, a question and instants as `movesSeen` does, and answers of each, in the order given, the ids
 *  of everything that the acts which set a cascade off then were on, by which `movesSeen` judges them: none for an act on
 *  the question itself, for an instant at which none set one off, or once the question itself was purged. It applies no
 *  sight, and is for a removal alone, which finds by it the words that a purge left withheld from every member: no member
 *  is told what it answers. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const movesOn: (
  held: HeldQuestions,
  question: Id<string>,
  instants: readonly Instant[],
) => readonly (readonly Id<string>[])[] = movesOnImpl;
/** Takes the reading handle, the open transaction of the package that settles, which it joins, the context of a
 *  member's own act, a question, and that package's id of their re-evaluation, and clears the flag by recording it,
 *  since the record lets only the owner of a type do so. Of an event under it that wasn't told of yet,
 *  the feed tells first. Whether the flag is still the one the member answered, and
 *  whether they may, is judged by `settleFlag` of `slice/question-reading` in the same transaction; a question with
 *  no flag, or not held, is a defect and throws. It changes nothing else of the question. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const settleHeldFlag: (
  held: HeldQuestions,
  tx: Transaction,
  ctx: CallContext,
  question: QuestionId,
  reevaluation: string,
) => void = settleHeldFlagImpl;
