// The contract of `slice/standing`: standing questions. A member asks Civicsmith to keep asking a question for them
// until a day they choose. Its search is made again on a schedule, by no machine reader, as that member would make it
// then; and they are told once when something new turns up. Where they allowed it, the assistant then reads what is new,
// through a slot `slice/assistant` fills: a team with no AI has standing questions all the same.
//
// A standing question is its member's own. Nobody else is shown that there is one, an administrator included, and what
// it finds is told to that member alone. It looks in what the record holds and nowhere else: it asks no outside host,
// writes nothing to the record or to the log of looks, and nothing it finds is a fact until a member records it.
//
// Like `intake/source-parts`, it is given what looks for a member who is away
// (`kernel/credentials`' `awayCredentials`). It looks for a member only at what that member asked for, by the search
// they kept, and tells what is found to nobody else.
// What the assistant answered is never kept here. It lives in the corpus, beside the index it asks.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ActiveMemberReader, ArgumentsMalformed, NotASession, PositionReader } from "@civicsmith/kernel-authority";
import type {
  AwayCredentials,
  ContextAbsent,
  NotJoinedParticipant,
  QuestionCheck,
  RunContext,
} from "@civicsmith/kernel-credentials";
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
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  HoldUnknown,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { WorkOrder } from "@civicsmith/slice-bias";
import type { Contents } from "@civicsmith/slice-content";
import type {
  FindAsk,
  Finding,
  FindKind,
  FindRefused,
  Held,
  Lane,
  LaneNotSearched,
  MatchKey,
  PositionMalformed,
  ReadAsk,
  SearchRefused,
} from "@civicsmith/slice-find";
import type { StandingQuestions } from "@civicsmith/slice-watches";
import {
  askStanding as askStandingImpl,
  changeStanding as changeStandingImpl,
  clearStanding as clearStandingImpl,
  readStanding as readStandingImpl,
  STANDING_PACKAGE as STANDING_PACKAGEImpl,
  standingNews as standingNewsImpl,
  standingQuestions as standingQuestionsImpl,
  stopStanding as stopStandingImpl,
} from "./src/declare.ts";
import {
  STANDING_FOUND as STANDING_FOUNDImpl,
  STANDING_ITEMS as STANDING_ITEMSImpl,
  STANDING_NEEDS as STANDING_NEEDSImpl,
  STANDING_READ as STANDING_READImpl,
} from "./src/items.ts";
import {
  STANDING_NEWS_ID as STANDING_NEWS_IDImpl,
  STANDING_QUESTION_ID as STANDING_QUESTION_IDImpl,
} from "./src/names.ts";
import {
  registerStandingReader as registerStandingReaderImpl,
  startStanding as startStandingImpl,
} from "./src/start.ts";
import { STANDING_KEPT_DAYS as STANDING_KEPT_DAYSImpl, STANDING_LIMITS as STANDING_LIMITSImpl } from "./src/values.ts";
import { standingWatches as standingWatchesImpl } from "./src/watches.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, its id kinds and its
 *  dependencies. No table of it is exported, to an administrator either: a standing question and what it found are its
 *  member's alone. None keeps a word of a document, only ids, places and keys. */
// canon:yzad1w — The member stops it at any time
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const STANDING_PACKAGE: PackageDeclaration<CorpusScope> = STANDING_PACKAGEImpl;

/** A standing question's id kind: prefix `STQ`, opaque, so that no gap tells one member of another's. */
// canon:dcw5xt — An id carries no count and is never issued again
export const STANDING_QUESTION_ID: IdKind<"STQ"> = STANDING_QUESTION_IDImpl;
/** The id kind of what one look found new: prefix `STN`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const STANDING_NEWS_ID: IdKind<"STN"> = STANDING_NEWS_IDImpl;
/** A standing question's id. */
export type StandingQuestionId = Id<"STQ">;
/** The id of what one look found new. */
export type StandingNewsId = Id<"STN">;

/** The handle, given by the composition root to whoever fills the slot below or reads by it. */
export type Standing = Branded<object, "Standing">;

/** What this package is given at startup: its holds; the handles of `slice/find`, and of `intake/withholding`, by which
 *  it forgets a document expunged, and of `slice/content`, by which it forgets a member's observation; what looks for a
 *  member who is away; the check of a question's id and the reader of a caller's position in a project, by which what a
 *  question is asked over is judged; the reader of who is active; the team's jurisdiction, in whose zone a day is read;
 *  what work serves; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type StandingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly finding: Finding;
  readonly withholding: WithholdingActs;
  readonly contents: Contents;
  readonly away: AwayCredentials;
  readonly questions: QuestionCheck;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly serves: WorkOrder;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler. Each takes a bounded batch, claims what it takes by a claim that
 *  expires by itself, writes what it did before the mark that it is done, and wants no wake with nothing to do. What has
 *  waited longer than a whole cadence of its own goes first, then what is over a project's open gap, then an aspiration
 *  (`StandingStart.serves`), then what has waited longest.
 *
 *  A question's last day holds by the clock and not by which consumer wakes first. Once that day is over in the team's
 *  zone, no look is made for it or gone on with, no news of it is handed to the assistant, and it answers as ended,
 *  though `standing-upkeep` has not come to it: each step judges the day for itself, just before it. News no reading
 *  had begun on is then told as a list.
 *
 *  **What each costs a team.** `standing-search`: for each question at its turn, daily at most, one search of the record
 *  with no request to any outside host and no AI; what the assistant then reads is charged to the account that serves
 *  the member. `standing-upkeep`: once a day, a read of its own rows. A team with no standing question wakes neither. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type StandingConsumer =
  /** Makes each question's search again on its day, at the start of that day in the team's zone, and goes on with one
   *  that was not looked through whole. One that could not be made is tried again the next day, whatever the cadence. It
   *  then hands what is new to the assistant, where it reads for the question. */
  // canon:bk8xbg — Civicsmith re-runs the search on schedule, without the assistant
  // canon:s7qamn — Only when something new turns up does the assistant read it
  | "standing-search"
  /** Settles each question whose last day has passed: closes its reading, asking again where that failed. Clears those
   *  that ended `STANDING_KEPT_DAYS` ago or that their members cleared, but for what a litigation hold keeps, of which
   *  it asks again each day (`clearStanding`). */
  | "standing-upkeep";

/** A registration with another package was refused; the detail names the package and carries its code
 *  (`packageCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers its consumers, the producers of `STANDING_ITEMS`, and with
 *  `intake/withholding` what removes all it holds of a document expunged (`registerDocumentForgetter`), and with
 *  `slice/content` the same of an observation (`registerObservationForgetter`): every key, id and place of it, in what a
 *  question knows, in what it told and in what it was asked to look in; provides every op below; and returns the handle,
 *  or refuses. Called once by the composition root, at startup, which names this package among those that must forget
 *  either (`WithholdingStart.forgetters`, `ContentStart.forgetters`).
 *
 *  Every op admits a member's session alone, and answers of that member's own questions alone: another member's is
 *  answered as one that never was. The assistant reaches none. */
// canon:yzad1w — The member stops it at any time
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startStanding: (
  start: StandingStart,
) => Outcome<
  Standing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startStandingImpl;

// ---- a standing question ----

/** What is asked again: a search, by the one reading the member was shown, so that a look by all of the words never
 *  turns into one by any of them; or "find in this" of some documents. Neither may look in a selection, which ends
 *  within minutes: at most `DOCUMENTS_NAMED_MAX` documents are named in its place. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:rzdr0g — The member asks a question and sees the search behind it
export type StandingAsk = { readonly search: ReadAsk } | { readonly findInThis: FindAsk };

/** How often it is asked: each day, on the same day of each week, or on the same day of each month, the last day of a
 *  month that has no such day. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export type StandingCadence = "daily" | "weekly" | "monthly";

/** The bounds: the longest words, in characters; the most questions one member has running; the most things one question
 *  knows, past which a match is neither known nor told, then or later, though something it knew is expunged; and the
 *  most things one piece of news names, the rest being counted. */
export const STANDING_LIMITS: {
  readonly words: 2_000;
  readonly running: 50;
  readonly known: 10_000;
  readonly news: 500;
} = STANDING_LIMITSImpl;
/** How many days what ended is kept before its words, its search and what it told are cleared. It is how long they are
 *  kept, and no bound on what a member may do. */
export const STANDING_KEPT_DAYS: 30 = STANDING_KEPT_DAYSImpl;

/** Where a question stands: running, with the day it is next asked, or `null` where it has no turn left by its last day,
 *  so that it is not asked again unless either is changed; waiting, since its member is not active, and going
 *  on by itself if they are again before its last day; or ended, when, and whether its member or its last day ended it.
 *  One that ended is never started again. */
// canon:yzad1w — The member stops it at any time
export type StandingState =
  | { readonly state: "running"; readonly next: string | null }
  | { readonly state: "member_inactive" }
  | { readonly state: "ended"; readonly at: Instant; readonly by: "member" | "last_day" };

/** Why a question's search was not made at its last turn: what `slice/find` refused it by, as where the member no longer
 *  sees the project it looks in; or that a lane it asks could not be read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotLooked = SearchRefused | FindRefused | LaneNotSearched | ForeignCode;

/** A question's last look: when; and whether everything in its reach was looked at, without which "nothing new" is of
 *  what was looked at alone; or why it was not made. In its reach is what the record holds: a document whose text is
 *  still to be read, is out of use or could not be read whole was not looked at whole, while one of which no bytes are
 *  held is no part of it, nor are the records of a package that answers no search (`SearchAnswer`'s `notSearched`). Of
 *  a look that was not made nothing is known or told. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
// canon:8ghvb1 — Undetermined is a first-class answer
export type StandingLook = { readonly at: Instant } & (
  | { readonly looked: true; readonly whole: boolean }
  | { readonly looked: false; readonly why: NotLooked }
);

/** Whether the assistant reads what is new: not asked to; reading, by which run; or asked to and not reading, and why,
 *  by the code of whoever answers for it, or that they broke off. */
// canon:s7qamn — Only when something new turns up does the assistant read it
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export type ReadingAllowed =
  | { readonly reads: "off" }
  | { readonly reads: "on"; readonly run: RunId }
  | { readonly reads: "unable"; readonly why: ReaderAbsent | ReaderFailed | ForeignCode };

/** A standing question as its member reads it: its id; the question in their words, `null` for none; what is asked
 *  again; what the member asked it over; how often, and until which day, `YYYY-MM-DD` in the team's zone, that day
 *  included; every earlier last day, with when it was changed; when it was asked; where it stands; its last look, `null`
 *  before the first; whether the assistant reads; and whether it knows as many things as it may, and so tells of no
 *  others. */
export type StandingShown = {
  readonly question: StandingQuestionId;
  readonly words: string | null;
  readonly ask: StandingAsk;
  readonly over: RunContext;
  readonly every: StandingCadence;
  readonly until: string;
  readonly untilBefore: readonly { readonly day: string; readonly at: Instant }[];
  readonly asked: Instant;
  readonly state: StandingState;
  readonly look: StandingLook | null;
  readonly reading: ReadingAllowed;
  readonly full: boolean;
};

/** No standing question of that id is the caller's: none was asked, it is another member's, it was cleared, or it ended
 *  `STANDING_KEPT_DAYS` ago. The cases answer alike. */
export type StandingUnknown = "standing_unknown";
/** The question has ended, by its member or its last day: another is asked in its place. */
export type StandingEnded = "standing_ended";
/** The day is no calendar day, or is not after today in the team's zone. */
// canon:a54gxs — Choose how often to check, and until when
export type StandingDayRefused = "standing_day_refused";
/** The words are over `STANDING_LIMITS`, blank or hold what is no text; or are left out where the assistant is to read
 *  for the question. */
export type StandingWordsMalformed = "standing_words_malformed";
/** What is asked looks in a selection. */
export type SelectionPasses = "selection_passes";
/** The member has as many questions running as they may. */
export type StandingFull = "standing_full";

/** Takes a question in the member's words (or `null`), what is asked again, what it is over, how often, its last day,
 *  and whether the assistant is to read what is new; and keeps it, answering it. The last day is required. The search is
 *  made once by this very act, going on by the alarm where it was not looked through whole: what that first look finds
 *  is what the record held, and is not news. A search that `slice/find` refuses now is refused here by its code. A
 *  question asked so seldom that it has no turn by its last day is kept, and the answer says so (`StandingState`).
 *
 *  What it is over is judged as for a run: a project the caller has joined, or a question they see that is not kept to
 *  a project; one they cannot see is refused as one that never was, whatever holds stand on it.
 *
 *  Where the assistant is to read, it is asked to within this act (`StandingReader.allow`); where it cannot, the
 *  question is kept all the same and says why. Any member may ask one, with no capability. It carries no rung, on the
 *  ground of the caller's own settings. */
// canon:84jpq6 — Asking a standing question
// canon:388sqf — A run's context kind must match the item it names
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
// canon:a54gxs — Choose how often to check, and until when
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const askStanding: Op<
  {
    readonly words: string | null;
    readonly ask: StandingAsk;
    readonly over: RunContext;
    readonly every: StandingCadence;
    readonly until: string;
    readonly read: boolean;
  },
  StandingShown,
  | ArgumentsMalformed
  | NotASession
  | StandingWordsMalformed
  | StandingDayRefused
  | SelectionPasses
  | StandingFull
  | ContextAbsent
  | NotJoinedParticipant
  | SearchRefused
  | FindRefused,
  "authored"
> = askStandingImpl;

/** Takes a question of the caller's that runs, how often it is to be asked and its last day, each `null` to leave it,
 *  and changes them, answering it. The last day given stands from now on, for the assistant's reading too. It carries
 *  no rung, on the ground of the caller's own settings. */
// canon:a54gxs — Choose how often to check, and until when
export const changeStanding: Op<
  { readonly question: string; readonly every: StandingCadence | null; readonly until: string | null },
  StandingShown,
  ArgumentsMalformed | NotASession | StandingUnknown | StandingEnded | StandingDayRefused,
  "authored"
> = changeStandingImpl;

/** Takes a question of the caller's that runs and whether the assistant is to read what is new, and has it do so, or no
 *  longer. Where it cannot, the question goes on without and says why. Allowing it again is also how the reading goes on
 *  once its credential has ended. It carries no rung, on the ground of the caller's own settings. */
// canon:s7qamn — Only when something new turns up does the assistant read it
export const readStanding: Op<
  { readonly question: string; readonly read: boolean },
  StandingShown,
  ArgumentsMalformed | NotASession | StandingUnknown | StandingEnded | StandingWordsMalformed,
  "authored"
> = readStandingImpl;

/** Takes a question of the caller's and ends it, at once and for good: nothing further is looked for or read. What it
 *  told stays to be read until it is cleared. One that had ended is answered as it stands. It carries no rung, on the
 *  ground of the caller's own settings. */
// canon:yzad1w — The member stops it at any time
// canon:wa2jxe — Stop it any time
export const stopStanding: Op<
  { readonly question: string },
  StandingShown,
  ArgumentsMalformed | NotASession | StandingUnknown,
  "authored"
> = stopStandingImpl;

/** Takes a question of the caller's, ends it if it runs, and clears its words, its search and what it told, now and for
 *  good, as happens by itself `STANDING_KEPT_DAYS` after it ended. From then on it answers its member as one that never
 *  was, and nobody reads anything of it.
 *
 *  What a litigation hold covers, or may cover where that cannot be asked, is kept all the same, and cleared by
 *  `standing-upkeep` once no hold does: a question over a project, while a hold covers that project; one over a question
 *  or over the record, which belongs to no project, while any hold stands in the team. The answer is the same, since
 *  one of its own would tell the member of a hold on what they may not see; the act's words say beforehand, of every
 *  question alike, that something may have to be kept a while. Where locks are registered (`registerLocks` of
 *  `kernel/store`) this is so of one over a project alone. Any other goes on its day, and leaves a locked copy where its
 *  member was told of a dispute; while the holds can't be read it is kept unsaid. `hold_unknown` refuses to clear it
 *  before its member said whether it bears on that dispute, or while the holds can't be read. One over a project they no
 *  longer see is refused as over one that never was. Rung: terminal; it can never be undone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const clearStanding: Op<
  { readonly question: string },
  { readonly cleared: true },
  ArgumentsMalformed | NotASession | StandingUnknown | ContextAbsent | HoldUnknown,
  "authored"
> = clearStandingImpl;

/** A page of a read: its items, and the position to read the next page after, `null` when nothing more follows. A limit
 *  is held to 100, and one that is no positive whole number is read as 1. */
export type StandingPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** Takes whether only those that run are asked for, a position (or `null`) and a limit, and answers the caller's own
 *  questions, the last asked first. */
export const standingQuestions: Op<
  { readonly running: boolean; readonly after: string | null; readonly limit: number },
  StandingPage<StandingShown>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = standingQuestionsImpl;

// ---- what turned up ----

/** One thing that turned up: its key; where it was found, a lane of a search or a kind of "find in this"; what it is,
 *  a thing by its id or a passage by its place; and whether something asked was undetermined of it, so that it may not
 *  match. It holds none of its words: they are read where the thing is. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:8ghvb1 — Undetermined is a first-class answer
export type NewThing = {
  readonly key: MatchKey;
  readonly found: { readonly lane: Lane } | { readonly kind: FindKind };
  readonly thing: Held;
  readonly undetermined: boolean;
};

/** Whether the assistant read some news: it was not asked to; it is to, since when; it did, when and by which run; or it
 *  did not, and why, by its own code or as for the question (`ReadingAllowed`). What it answered is read from the run (`slice/assistant`'s `runProgress`), whose
 *  copy goes once the member's device has it, or a day after the reading. */
// canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
// canon:7z23py — Transcripts are internal notes, never in the record
export type NewsRead =
  | { readonly read: "not_asked" }
  | { readonly read: "waiting"; readonly since: Instant }
  | { readonly read: "yes"; readonly at: Instant; readonly run: RunId }
  | { readonly read: "no"; readonly why: ReaderAbsent | ReaderFailed | ForeignCode };

/** What one look found new: its id; the question; when; the things, those alone that the call may still see and at most
 *  `STANDING_LIMITS`' of them; whether more turned up than are named; and whether the assistant read it. A thing is new
 *  that no earlier look of the question found: one that went and came back is not, and neither is one that changed. */
// canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export type StandingNews = {
  readonly news: StandingNewsId;
  readonly question: StandingQuestionId;
  readonly at: Instant;
  readonly things: readonly NewThing[];
  readonly more: boolean;
  readonly read: NewsRead;
};

/** Takes a question of the caller's, or `null` for all of them, a position (or `null`) and a limit, and answers what
 *  turned up, the latest first. News of which the caller may see nothing any more is left out. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export const standingNews: Op<
  { readonly question: string | null; readonly after: string | null; readonly limit: number },
  StandingPage<StandingNews>,
  ArgumentsMalformed | NotASession | StandingUnknown | PositionMalformed,
  "look"
> = standingNewsImpl;

// ---- the slot the assistant fills ----

/** This copy has no assistant to read for a question. */
export type ReaderAbsent = "reader_absent";
/** The reader broke off without an answer as it was asked to read for the question. */
export type ReaderFailed = "reader_failed";
/** What reads what is new, as `slice/assistant` offers it. Every code is its own, passed on as it is.
 *
 *  `allow` takes the context of the member's own act, a question, what it is over, its words and its last day, and
 *  answers the run that will read for it until then; asked again for the same question it answers the run there is, with
 *  the last day now given, or opens another where that one's credential has ended. `read` takes a question, the news and
 *  its things, and has that run read them, at once or when what it waits for has come: given again for the same news it
 *  reads once. It begins no reading after the last day given, news that waits to be read included, and tells so by
 *  `ended`. `ended` is given once, when the reader is registered, what is told as each reading ends: that the news
 *  was read, by which run, or why not, and never what was answered. A reading that ended before it answered is told as
 *  `reading_ended`, which says nothing of the next; by any other code, from `read` or `ended`, the assistant no longer
 *  reads for the question, until news is read again or its member allows it anew. `end` closes the question's run, and answers once it
 *  is closed; given again, or where there is none, it changes nothing and answers the same. The question ends whatever
 *  it answers, and a close that was refused or failed is asked again by `standing-upkeep`. Whatever the run does it only
 *  reads. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:s7qamn — Only when something new turns up does the assistant read it
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type StandingReader = {
  readonly allow: (
    ctx: CallContext,
    asked: {
      readonly question: StandingQuestionId;
      readonly over: RunContext;
      readonly words: string;
      readonly until: string;
    },
  ) => Promise<Outcome<{ readonly run: RunId }, ForeignCode>>;
  readonly read: (
    question: StandingQuestionId,
    news: StandingNewsId,
    things: readonly Held[],
  ) => Promise<Outcome<true, ForeignCode>>;
  readonly ended: (
    tell: (
      question: StandingQuestionId,
      news: StandingNewsId,
      came: { readonly read: true; readonly run: RunId } | { readonly read: false; readonly why: ForeignCode },
    ) => Promise<void>,
  ) => void;
  readonly end: (question: StandingQuestionId) => Promise<Outcome<true, ForeignCode>>;
};
/** A reader is already registered. */
export type StandingReaderRegistered = "standing_reader_registered";
/** Takes the handle and the reader, and registers it; there is one. Until it is, every question runs without, and one
 *  asked to be read for says `reader_absent`. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export const registerStandingReader: (
  standing: Standing,
  reader: StandingReader,
) => Outcome<true, StandingReaderRegistered> = registerStandingReaderImpl;

// ---- what it fills for others ----

/** Takes the handle, and returns what `slice/following` asks of standing questions (`registerStandingQuestions`), so
 *  that one may be linked to the plan that set it running: a question to its own member's call alone; its last day set,
 *  or it ended, as that member's own act in the call given. */
// canon:6qdt0r — Watch
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const standingWatches: (standing: Standing) => StandingQuestions = standingWatchesImpl;

// ---- what its member is told ----

/** What an item that something turned up says: how many things, or at least how many where more did than are named. */
export type StandingFoundCode = "turned_up" | "turned_up_at_least";
/** What an item that the assistant read what turned up says: the same, and that its answer is there for a day at most
 *  unless the member's device takes it. */
export type StandingReadCode = "read_what_turned_up" | "read_part_of_it";
/** What an item about a question that needs its member says: that its search could not be made at its last turn; that it
 *  knows as many things as it may and tells of no others; or that the assistant no longer reads for it. */
export type StandingNeedsCode = "not_looked" | "knows_all_it_may" | "no_longer_read";

/** Something turned up, as a list found by a search and read by no machine: a Noticed item to the question's member
 *  alone, once for each news. Where the assistant is to read it, this waits until it did, and is then not raised but
 *  `STANDING_READ` is; or until it is known that it will not, or a day has passed, and is then raised. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:ctk11w — The answer reaches your queue once
// canon:yhdy2t — One check across many instances is one item with many instances
export const STANDING_FOUND: ItemKind<StandingFoundCode> = STANDING_FOUNDImpl;
/** The assistant read what turned up: a Noticed item to the question's member alone, labeled as machine work, in place
 *  of `STANDING_FOUND` and never beside it. It leads to the run, where the answer is, and to the things. A reading that
 *  ends after `STANDING_FOUND` was raised raises none, and is shown on the news. */
// canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const STANDING_READ: ItemKind<StandingReadCode> = STANDING_READImpl;
/** A question needs its member: a Status item to them alone, which offers `readStanding`, `changeStanding` and
 *  `stopStanding`, and leaves once it no longer holds. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const STANDING_NEEDS: ItemKind<StandingNeedsCode> = STANDING_NEEDSImpl;

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each counts and
 *  names only what its member may see when it is read, none is raised of news of which they may see nothing, and none
 *  goes by email. No project and no colleague can set one aside. */
// canon:m3nb22 — A count is a disclosure
// canon:rj5yxh — Civicsmith sends no email
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const STANDING_ITEMS: readonly [typeof STANDING_FOUND, typeof STANDING_READ, typeof STANDING_NEEDS] =
  STANDING_ITEMSImpl;
