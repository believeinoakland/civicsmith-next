// The contract of `slice/citing`: what members do with a question's evidence. A member cites a leg and withdraws it,
// says which sets of legs are enough by themselves, clears a hunch, applies a statement of bias, narrows a leg and moves
// it to a newer copy; writes and judges other accounts of the support, those the assistant suggests among them; and
// concludes a question outside any project, divides it, and removes what may not be held. Here too are the questions
// that other packages open.
//
// The question itself is kept and written by `slice/question-keeping`: every act here reads it, judges, and writes it
// by `writeHeld` or `openHeld` in its own transaction, whole or not at all. What a leg may rest on and has earned, and
// every read of a question, is `slice/question-reading`'s; asking a question, and setting it aside and reopening it,
// `slice/inquiry`'s. What a project makes of a question is `slice/project-stances`'; a member's own account
// `slice/content`'s; a contradiction `slice/contradiction`'s. It lives in the meaning scope.
//
// A question the call may not see answers exactly as one that does not exist, in every item that takes a context. Of a
// leg on what the caller may not see nothing is told but that something is withheld, and of a project they may not
// learn of nothing at all, not even in a refusal.
//
// `limited`, of an act, says that something limited is cited knowingly: `false`, or left out where it may be, no.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ContentAddress, Extent } from "@civicsmith/found-passages";
import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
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
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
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
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SetAside,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  AppliedStatement,
  Author,
  FalsifierMalformed,
  FalsifierUnaccounted,
  LegRole,
  LegTarget,
  VersionDifference,
  VersionNameRefused,
} from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint, StatementBearing } from "@civicsmith/slice-bias";
import type { Contents, NotCitableNow, PlaceRefused, Survival, UseLimit } from "@civicsmith/slice-content";
import type {
  DemandKindReader,
  Inquiries,
  NotLimited,
  OpensToTeam,
  QuestionJudged,
  QuestionWritten,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type {
  ChangedFirst,
  ConclusionMade,
  ConclusionStands,
  ExpungedPlace,
  HeldQuestions,
  HeldQuestionsWriter,
  HunchCleared,
  InPublishedCase,
  InstanceUnknown,
  LegKey,
  NothingThere,
  PersonUnacknowledged,
  QuestionAside,
  QuestionDivided,
  QuestionEarlier,
  QuestionId,
  QuestionMoved,
  QuestionOver,
  QuestionPosition,
  QuestionUnknown,
  RestedOn,
  Seen,
  Subject,
  SubjectAsked,
  SubjectUnknown,
  SurfacedFrom,
  TextMalformed,
  VersionConcludedOn,
  VersionState,
} from "@civicsmith/slice-question-keeping";
import type {
  BasisShown,
  GroundAsked,
  GroupingRefused,
  InquiryPage,
  LegShown,
  LegUncitable,
  LegUnknown,
  LettersRefused,
  LettersStated,
  OwnConclusion,
  PositionMalformed,
  QuestionReading,
  RestsAsked,
  StrengthShown,
  TargetLimited,
  TargetRefused,
} from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import { acceptOwnVersion as acceptOwnVersionImpl } from "./src/accounts.ts";
import {
  suggestionsAgainst as suggestionsAgainstImpl,
  undecidedAgainst as undecidedAgainstImpl,
} from "./src/against.ts";
import { judgeConclusionWords as judgeConclusionWordsImpl } from "./src/concluding.ts";
import {
  acceptSuggestedForTeam as acceptSuggestedForTeamImpl,
  acceptSuggestedVersion as acceptSuggestedVersionImpl,
  adoptNewerCopy as adoptNewerCopyImpl,
  applyStatement as applyStatementImpl,
  askForVersions as askForVersionsImpl,
  CITING_PACKAGE as CITING_PACKAGEImpl,
  changeLeg as changeLegImpl,
  citeLeg as citeLegImpl,
  clearHunch as clearHunchImpl,
  compareVersionsOf as compareVersionsOfImpl,
  concludeQuestion as concludeQuestionImpl,
  divideQuestion as divideQuestionImpl,
  expungeFromQuestion as expungeFromQuestionImpl,
  groupLegs as groupLegsImpl,
  hideVersion as hideVersionImpl,
  keepCited as keepCitedImpl,
  LEGS_MAX as LEGS_MAXImpl,
  moveVersion as moveVersionImpl,
  narrowerParts as narrowerPartsImpl,
  narrowLeg as narrowLegImpl,
  newerCopiesNoticed as newerCopiesNoticedImpl,
  openSuggestedVersions as openSuggestedVersionsImpl,
  readVersion as readVersionImpl,
  restoreLeg as restoreLegImpl,
  sayWhetherAgainst as sayWhetherAgainstImpl,
  setAsideSuggestedVersion as setAsideSuggestedVersionImpl,
  statementsBearing as statementsBearingImpl,
  suggestedAgainst as suggestedAgainstImpl,
  suggestVersion as suggestVersionImpl,
  VERSION_WORK as VERSION_WORKImpl,
  VERSIONS_MAX as VERSIONS_MAXImpl,
  versionsOf as versionsOfImpl,
  withdrawLeg as withdrawLegImpl,
  writeVersion as writeVersionImpl,
} from "./src/declare.ts";
import { questionsExpungedUnderHold as questionsExpungedUnderHoldImpl } from "./src/expunging.ts";
import { VERSION_FREE_WORDS as VERSION_FREE_WORDSImpl } from "./src/free-words.ts";
import { CITING_ITEMS as CITING_ITEMSImpl } from "./src/items.ts";
import {
  bindQuestionOpener as bindQuestionOpenerImpl,
  concludeFor as concludeForImpl,
  handBack as handBackImpl,
  openFor as openForImpl,
  readyLegs as readyLegsImpl,
} from "./src/openers.ts";
import { CITING_READINGS as CITING_READINGSImpl, citingRebuild as citingRebuildImpl } from "./src/readings.ts";
import { armCiting as armCitingImpl, startCiting as startCitingImpl } from "./src/start.ts";
import { versionStanding as versionStandingImpl } from "./src/versions.ts";

// ---- passed on from `slice/question-keeping` ----

export type { ChangedFirst, ExpungedPlace, NothingThere } from "@civicsmith/slice-question-keeping";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  It keeps the accounts suggested until a member takes one up, and those set aside, one taken up since among them,
 *  each with the project its run was over; what owners said of whether one speaks against a claim; the pairings of a leg
 *  and a newer copy, with what was answered; which citations are still to be interpreted; and what was removed under a
 *  litigation hold. All of it leaves with a copy of either kind but what is still to be interpreted. A suggestion held
 *  to a project that the copy doesn't name is then told to nobody. None is a source's. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = CITING_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CITING_READINGS: OwnerReadings = CITING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type Citing = Branded<object, "Citing">;

/** What it is given at startup: its store handle; its holds on ops, the scheduler, work, bound with `VERSION_WORK`,
 *  and items, bound with `CITING_ITEMS`; the handles of the three packages of a question beneath; the readers
 *  `FindsAgainstReader` and `ProposalsReadReader`, which may be bound after the start and are asked of only by a call;
 *  the handles by which a passage, a newer copy, a reading and a lens are read, and what is cited is interpreted;
 *  authority's readers, with whether a project is hidden; the kinds of lawful demand; the place by whose language a
 *  member's words are read (`accusingUnlessGiven` of `found/rule-questions`); the clock and the randomness; and the
 *  scheduler's own context, once the whole Durable Object is started, under which nothing is written in a member's name
 *  or shown to whoever may not see it. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CitingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly held: HeldQuestions;
  readonly writing: HeldQuestionsWriter;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly bias: Bias;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly finds: FindsAgainstReader;
  readonly proposalsRead: ProposalsReadReader;
  readonly hidden: HiddenReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what it is given; registers its producer of items, its consumers, what removes an AI's words and the reader of
 *  suggested accounts (`registerSuggestedVersions` of `slice/question-reading`); provides every op below; and returns
 *  the handle, or refuses. Called once by the composition root, at startup, after the three packages of its family.
 *  Every op that looks admits a member's session and the assistant, but for `newerCopiesNoticed`, which admits a
 *  session alone; every authored op a session of a member who holds contribute; and none a caller with no credential.
 *  What writes in a member's name asks for that member's session, and nothing is written or settled for one who is
 *  away. What can be read only by waiting is read before an act opens its transaction, and judged again within it,
 *  which waits for nothing.
 *
 *  **Consumers.** Each takes a bounded batch a firing, keeps its own position, does its work before it marks it
 *  done, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first; the rest in
 *  the order of what each question serves (`servesNow` of `slice/inquiry`), and of those alike the longest waiting.
 *  - `inquiry-citations` hands each part newly cited to `intake/interpretation` to be interpreted, until that
 *    answers: it is owed from the commit that cites it.
 *  - `inquiry-newer` works out, for each capture newer than one a leg cites, whether the passage stands there, and
 *    keeps only that its holder was told; of a passage whose own document was read again, or its text cleared, it does
 *    the same. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startCiting: (
  start: CitingStart,
) => Outcome<
  Citing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCitingImpl;

/** Takes the handle, and leaves the alarm armed at what the consumers want of the four packages of a question's family.
 *  Called, in no transaction, by a package whose own one has committed that `openFor`, `concludeFor`, `handBack` or
 *  `acceptOwnVersion` joined; an op here arms by itself. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armCiting: (citing: Citing) => Promise<void> = armCitingImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: every
 *  part a leg cites, in a live basis or a version that counts, is owed to `intake/interpretation` again, since what
 *  it still owed did not leave; one interpreted already is answered so, and nothing is done twice. The feed of what was
 *  removed under a hold starts past the last position it gave. The composition root registers it with the package that
 *  puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const citingRebuild: (citing: Citing) => OwnerRebuild = citingRebuildImpl;

/** What a refusal of a member's own act on a question begins with; the last two where the question is in an earlier
 *  form, which no act writes, and where the act would make it longer than the record holds. */
type ActRefused =
  ArgumentsMalformed | NotASession | CapabilityMissing | QuestionUnknown | QuestionEarlier | QuestionOver;

// ---- citing, and changing a leg ----

// What a leg carries when it is written again. One test walks each act over a leg that carries everything. "By F" is as
// a hunch, where the question owes one there (`hunchOwed` of `slice/question-keeping`), and a letter stated on a leg
// that becomes one so comes off. The statements recorded with a leg stay through a narrowing or an adoption, since a
// leg must not read stronger for being moved; a member takes one off by `applyStatement`.
//
//   the act                  set of reasons             letters       hunch          note, its mark  whose it is     statements
//   `restoreLeg`             none                       as withdrawn  by F           kept            this member's   if in force
//   `changeLeg`              kept; none if it now cuts  as given      as given       as given        this member's   kept
//                              against the claim
//   `clearHunch`, evidenced  kept                       none          off            kept            this member's   kept
//   `narrowLeg`,             kept                       off           kept, or by F  kept            this member's   kept
//     `adoptNewerCopy`
//   into a version           as asked                   kept          kept, or by F  kept            its author's    kept
//   taken up as proposed     none                       none          by F           a draft's, if   its proposer's  none
//                                                                                    the machine's
//   into a part of a         none                       kept          kept           kept            its author's    kept
//     question divided
//
// The set of reasons is the one the leg has at the write. A leg of the machine's that a member carries into a version
// of theirs is that member's. Its key changes with its role or its passage, and what is kept by the key moves with it.

/** The live basis holds a leg on the same thing in the same role. */
export type LegHeld = "leg_held";
/** The basis written to has a leg on the same thing in its other role, and of the two one would be a hunch and the other
 *  none. A thing is a hunch in both roles or in neither: that leg is changed or withdrawn first. A fact names the `leg`,
 *  where the call may see it. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
export type HeldUnmarked = "held_unmarked";
/** The basis has as many legs as it may (`LEGS_MAX`), or the question's document would outgrow what the record holds
 *  of one, which a question of many long notes and versions does sooner. A fact gives the `bound` where it is the
 *  first. */
export type LegsOver = "legs_over";
/** The most legs a basis or a version holds. */
export const LEGS_MAX: 500 = LEGS_MAXImpl;

/** Takes a question, what the leg rests on, whether it supports the claim or cuts against it, the letters stated,
 *  whether it is a hunch, a note or `null`, the mark of a machine's draft of the note, and `limited`; and adds the
 *  leg to the live basis, answering it with what it earned. The role is always the member's to say. The leg stands
 *  in no set of reasons, so that every reading needs it until a member groups it. An unearned leg is written, named
 *  as counting for nothing, and never refused for it. A leg on another question rests on what that question claims.
 *  What the question held as a hunch that was withdrawn and never cleared is cited again as a hunch, in either role.
 *
 *  A passage is made content first and the leg written after, so that a call stopped between them leaves a passage
 *  nobody cites. Nothing the assistant marked or read is part of the question until this act names it, and it loses
 *  nothing for who found it. Rung: reversible. */
// canon:npv4r3 — A member draws the legs for a conclusion
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:7k7bj2 — A leg attaches to the claim
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
// canon:2qck6y — A fact the AI found loses no strength for that
// canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
export const citeLeg: Op<
  {
    readonly question: string;
    readonly rests: RestsAsked;
    readonly role: LegRole;
    readonly stated: LettersStated;
    readonly hunch: boolean;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
    readonly limited: boolean;
  },
  QuestionWritten & { readonly leg: LegShown },
  | ActRefused
  | QuestionDivided
  | TargetRefused
  | LettersRefused
  | HunchUncleared
  | HeldUnmarked
  | LegHeld
  | LegsOver
  | TextMalformed,
  "authored"
> = citeLegImpl;

/** Taking the leg out would leave a set of reasons with no supporting leg; the member groups the legs anew first. */
export type GroundLeftEmpty = "ground_left_empty";
/** Takes a question, a leg of its live basis and why, and withdraws it: it supports nothing from then on, stays in the
 *  question's history with who withdrew it and why, and stands as it was in every version that holds it. It is still
 *  told of when what it named changes. Any member who may contribute withdraws any leg. Rung: reasoned. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:75741y — Severing an edge discharges support, never connection
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const withdrawLeg: Op<
  { readonly question: string; readonly leg: string; readonly reason: string },
  QuestionWritten,
  ActRefused | QuestionDivided | InPublishedCase | LegUnknown | GroundLeftEmpty | TextMalformed,
  "authored"
> = withdrawLegImpl;

/** Takes a question, a leg withdrawn from it, the role it is to have, `limited`, and why, and puts it back as a leg
 *  this member cites now, judged as a new one is, in no set of reasons. One withdrawn as a hunch comes back as one
 *  until what it names was cleared, and so does any on what the question has come to hold as a hunch, a letter
 *  stated on it coming off. Rung: reasoned. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1zq178 — A retired object is not citable by any path
export const restoreLeg: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly role: LegRole;
    readonly limited: boolean;
    readonly reason: string;
  },
  QuestionWritten & { readonly leg: LegShown },
  ActRefused | QuestionDivided | LegUnknown | TargetRefused | LettersRefused | LegHeld | LegsOver | TextMalformed,
  "authored"
> = restoreLegImpl;

/** The leg was changed since the member read it, or was last changed in the very instant of this act, so that which
 *  of the two came first cannot be told. Asked again, the second is judged as any. */
// canon:343836 — A write over a stale base is never silently applied
export type LegMoved = "leg_moved";
/** Takes a question, a leg of its live basis, the instant the leg carried when the member read it (`LegShown.at` of
 *  `slice/question-reading`), its role, letters, mark as a hunch and note as they are to be, with the mark of a
 *  machine's draft of the note, and why, and writes it so: how a member moves a leg to the other side, states or
 *  takes back a letter, holds an ordinary leg as a hunch, or rewords a hunch. A mark as a hunch comes off only by
 *  `clearHunch`. A leg moved to cut against the claim leaves its set of reasons. It cites nothing new, so a leg on
 *  what was since dismissed, removed or limited is changed as any is: its letters are judged by what the record
 *  earns there now, and what became of the thing is still told. The leg is this member's from then on, and what it
 *  was stays in the history. Rung: reasoned. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export const changeLeg: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly was: string;
    readonly role: LegRole;
    readonly stated: LettersStated;
    readonly hunch: boolean;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
    readonly reason: string;
  },
  QuestionWritten & { readonly leg: LegShown },
  | ActRefused
  | QuestionDivided
  | InPublishedCase
  | LegUnknown
  | LegMoved
  | LettersRefused
  | LegHeld
  | GroundLeftEmpty
  | HunchUncleared
  | HeldUnmarked
  | TextMalformed,
  "authored"
> = changeLegImpl;
/** The question holds what the leg names as a hunch, or withdrew it as one never cleared, and it is to be one no
 *  longer: it is held as a hunch, and `clearHunch` says how it is cleared. Or a version to be accepted or concluded
 *  on has such a leg as none, being older than the hunch: another is written from it (`writeVersion`), in which it
 *  is one. A fact names the `leg`, where the call may see it. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export type HunchUncleared = "hunch_uncleared";

// ---- clearing a hunch ----

// A hunch is held; or withdrawn, and still owed, since it was never cleared; or cleared as `evidenced`; or cleared as
// `holds_without`. From withdrawn it comes back only as a hunch. What was cleared may be cited anew as any leg may.

/** The leg is not a hunch. */
export type NotAHunch = "not_a_hunch";
/** Without the hunch no supporting leg is left in the basis, or none in its set of reasons, so the claim does not hold
 *  without it. */
export type NeedsTheHunch = "needs_the_hunch";
/** The record earns the leg no connection to the question, so nothing shows what the hunch supposed. */
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
export type HunchUnevidenced = "hunch_unevidenced";

/** Takes a question, how the member saw it, a hunch of its live basis, how it is cleared and why, and clears it
 *  there: with it goes the mark of every leg on the same thing, in its other role or withdrawn. A version is frozen
 *  and keeps a hunch it was written with, and what stands on that version still owes it: a member writes a version
 *  from the live basis and stands on that. A leg whose mark came off is this member's from then on. Rung: reasoned. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const clearHunch: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly leg: string;
    readonly how: HunchCleared;
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | LegUnknown
  | NotAHunch
  | NeedsTheHunch
  | HunchUnevidenced
  | TextMalformed,
  "authored"
> = clearHunchImpl;

// ---- sets of reasons ----

/** The legs were grouped before, or said to be all needed, and no reason is given for changing that. */
export type RegroupingUnexplained = "regrouping_unexplained";
/** Takes a question, how the member saw it, the sets of reasons they assert are each enough by themselves, and why the
 *  grouping changes, or `null` where nobody has said yet, and writes the grouping of the live basis whole. A supporting
 *  leg in no set is needed by every one. No set at all says that every leg is needed, and is a member's word on the
 *  structure as much as any other. A set unchanged keeps who asserted it and when; every other is this member's from
 *  now. A leg they may not see stays in its set where that set is kept, and is else needed by every reading. An act
 *  that takes a leg out of its set is a grouping too, by whoever did it. It answers the strength before and after, for
 *  the structure is said before the strength is shown, and may be changed after, attributed and never blocked. Rung:
 *  reasoned. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:31aev1 — A basis carries the relationship among its legs, not only the legs
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const groupLegs: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly grounds: readonly GroundAsked[];
    readonly reason: string | null;
  },
  QuestionJudged & { readonly before: StrengthShown; readonly after: StrengthShown },
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | GroupingRefused
  | RegroupingUnexplained
  | TextMalformed,
  "authored"
> = groupLegsImpl;

// ---- accounts of the support ----

/** A question has as many versions as it may (`VERSIONS_MAX`), or one more would have its document outgrow what the
 *  record holds of one; or for a suggestion, the call sees as many others not decided on. A fact gives the `bound`
 *  where it is the first. */
export type VersionsOver = "versions_over";
/** The most versions a question has; suggestions no member has taken up are not among them. */
export const VERSIONS_MAX: 200 = VERSIONS_MAXImpl;

/** A version as it is listed: its name; what this account is; its claim, or `null`; the version it was derived from,
 *  `null` where there is none or that one was expunged; who wrote it and when; its state, with who moved it there,
 *  when and why, `null` where nobody has, the reason being `null` where none was given or it was expunged since;
 *  whether it is hidden, which is a matter of display alone; that its legs were grouped otherwise than its origin's,
 *  by whom, when and why; the mark of a machine's draft; for one that was suggested, its proposal, the run that made
 *  it, `null` where there is none or the caller may not learn of its project, and how a member took it up, `null`
 *  while none has, and of a machine's what owners of projects whose work the call may read `said` of whether it
 *  speaks against a claim, oldest first (rule: another answer); whether a leg was left behind, here or in a version
 *  it comes from, because its author might not see it, said to everybody alike;
 *  the digest by which a project pins it; and the words of its claim and its sets of reasons for which nobody can
 *  conclude on it, as far as the call is shown them (rule: words that accuse). */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:p99pbn — Basis version
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type VersionListed = {
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly derivedFrom: string | null;
  readonly by: Author;
  readonly at: Instant;
  readonly state: VersionState;
  readonly moved: { readonly by: Actor; readonly at: Instant; readonly reason: string | null } | null;
  readonly hidden: boolean;
  readonly regrouped: { readonly by: Actor; readonly at: Instant; readonly why: string } | null;
  readonly drafted: DraftMark | null;
  readonly suggested: {
    readonly proposal: WorkProposalId;
    readonly run: RunId | null;
    readonly uptake: Uptake<JsonValue>["uptake"] | null;
    readonly said: readonly WhetherAgainst[];
  } | null;
  readonly legLeftBehind: boolean;
  readonly digest: Sha256Hex;
  readonly accuses: readonly { readonly in: "claim" | "reasons"; readonly words: string }[];
};

/** Takes a question, a position (or `null`) and a limit, and answers its versions, newest first, hidden and rejected
 *  ones among them. A suggestion that names something the call may not see is left out, and so, until a member takes it
 *  up, is one in an AI's words that the call may not be told (`VERSION_FREE_WORDS`), or made in a run over a hidden
 *  project it may not see. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export const versionsOf: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<VersionListed>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = versionsOfImpl;

/** Takes a question and the name of a version, and answers it with its basis. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const readVersion: Op<
  { readonly question: string; readonly version: string },
  VersionListed & { readonly basis: BasisShown },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = readVersionImpl;

/** Takes a question and two of its versions, either `null` for the live basis, and answers what differs from the first
 *  to the second, with the strength of each. `withheld` says that a leg the caller may not see is in one of them. */
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export const compareVersionsOf: Op<
  { readonly question: string; readonly first: string | null; readonly second: string | null },
  {
    readonly fields: VersionDifference["fields"];
    readonly onlyFirst: readonly LegKey[];
    readonly onlySecond: readonly LegKey[];
    readonly moved: readonly LegKey[];
    readonly strength: readonly [StrengthShown, StrengthShown];
    readonly withheld: boolean;
  },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = compareVersionsOfImpl;

/** The version holds no leg, or would hold none: an account of a claim's support has at least one. */
// canon:bs97ph — A conclusion requires a claim and at least one leg
export type VersionLegless = "version_legless";

/** Takes a question, how the member saw it, the version it is derived from, or `null` for the live basis, a name,
 *  what this account is and why it differs, its claim or `null`, the legs it takes from there, their sets of
 *  reasons, why they are grouped otherwise than there, or `null` where they are not, the mark of a machine's draft,
 *  and `limited`; and writes the version, at `considering`. It is frozen from then on, and a member who would change
 *  it writes another. Words that accuse (the rule) are told (`accuses`) and not refused. Each leg
 *  comes as it stands there, a hunch as a hunch, and is judged again as cited now. One on what the question holds as
 *  a hunch, or withdrew as one never cleared, is written as a hunch, a letter stated on it coming off. One taken
 *  from the machine's version becomes this member's, its role with it. What it takes word for word of what a machine
 *  drafted there keeps that mark, said or not. A leg they may not see is not taken, and `legLeftBehind` says so.
 *  Rung: reversible, since it can be rejected and hidden. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:jyf156 — A claim is a field of an inquiry, not an object and not a phase
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export const writeVersion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly derivedFrom: string | null;
    readonly name: string;
    readonly description: string;
    readonly claim: string | null;
    readonly legs: readonly string[];
    readonly grounds: readonly GroundAsked[];
    readonly regroupedWhy: string | null;
    readonly drafted: DraftMark | null;
    readonly limited?: boolean;
  },
  QuestionJudged & { readonly version: VersionListed },
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | VersionUnknown
  | VersionUndecided
  | VersionNameRefused
  | VersionLegless
  | LegUncitable
  | VersionsOver
  | GroupingRefused
  | RegroupingUnexplained
  | TextMalformed,
  "authored"
> = writeVersionImpl;

/** The version is in that state already. */
export type VersionUnmoved = "version_unmoved";
/** The version is a suggestion no member has decided on, and nothing is made of it until one has:
 *  `acceptSuggestedVersion` or `setAsideSuggestedVersion` decides. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type VersionUndecided = "version_undecided";
/** The version is a suggestion a member set aside, which `acceptSuggestedVersion` alone takes up. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type SuggestionSetAside = "suggestion_set_aside";

/** Takes a question, a version, the state it is to be in, why, or `null` where it is to be considered or accepted,
 *  and `limited`, and moves it, back and forth as often as members judge. A project that stands on it stays where it
 *  stands. One that comes back from `rejected`, or is accepted, has its legs judged again as cited now. None that
 *  has as evidence what the question holds as a hunch is accepted (`hunch_uncleared`). A suggestion is decided on by
 *  its own acts first. Rung: reversible. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const moveVersion: Op<
  {
    readonly question: string;
    readonly version: string;
    readonly to: Exclude<VersionState, "suggested">;
    readonly reason: string | null;
    readonly limited?: boolean;
  },
  QuestionWritten & { readonly version: VersionListed },
  | ActRefused
  | QuestionDivided
  | VersionUnknown
  | VersionUnmoved
  | VersionUndecided
  | SuggestionSetAside
  | VersionConcludedOn
  | LegUncitable
  | HunchUncleared
  | TextMalformed,
  "authored"
> = moveVersionImpl;

/** Takes a question, a version and whether it is hidden, and hides it from the list or shows it again. It changes
 *  nothing it says, and nothing that stands on it. Rung: reversible. */
// canon:bce683 — A machine may only add a suggested version
export const hideVersion: Op<
  { readonly question: string; readonly version: string; readonly hidden: boolean },
  QuestionWritten,
  ActRefused | QuestionDivided | VersionUnknown | VersionUnmoved,
  "authored"
> = hideVersionImpl;

// ---- versions the assistant suggests ----

/** A version as the assistant proposes it: the question; the version it is derived from, or `null`; a name; what this
 *  account is and why it differs; its claim, or `null`; and its legs, each with what it rests on, its role, a note, and
 *  whether what it names is limited where the question is not. Said by the assistant, `limited` only marks the leg for
 *  the member, who cites it knowingly by taking the version up. It groups nothing and states no letter. */
// canon:vdg7nx — A suggested version is among the kinds of proposal the machine may make
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export type VersionProposal = {
  readonly question: string;
  readonly derivedFrom: string | null;
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly legs: readonly {
    readonly rests: RestsAsked;
    readonly role: LegRole;
    readonly note: string | null;
    readonly limited: boolean;
  }[];
};

/** Where an AI's own words stand in a version it suggests: its name, what it is and its claim are the suggestion
 *  itself, and a leg's note, which may be a text of nothing, stands beside (rule "on what a machine's words rest" of
 *  `kernel/work`). So to whoever may not see all that the run had read by then there is no such suggestion, in any item
 *  here. What a member who took it up left as it was is theirs, a note to whoever sees its leg. Why another set it
 *  aside is told as the words are. Once something the run had read is expunged, what no member made theirs goes for
 *  good. */
// canon:3c03sk — Proposal
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const VERSION_FREE_WORDS: FreeWords = VERSION_FREE_WORDSImpl;

/** Why a version can't be proposed, or taken up, with what it holds. */
type AccountRefused =
  | QuestionDivided
  | QuestionEarlier
  | VersionUnknown
  | VersionNameRefused
  | VersionLegless
  | VersionsOver
  | TargetRefused
  | LegHeld
  | LegsOver
  | TextMalformed;

/** Takes a proposed version and holds it as a suggestion, listed among the question's versions at `suggested` and
 *  labeled the machine's, or as the member's who proposed it themselves, or refuses it whole. One made in a run over a
 *  hidden project is seen in that project alone until a member takes it up. It is apart from the question's document,
 *  and nothing rests on it, until then. Every leg is judged as a member's is. Admitted to a member's session and to the
 *  assistant. */
// canon:bce683 — A machine may only add a suggested version
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const suggestVersion: Op<
  Proposed<VersionProposal>,
  ProposalHeld,
  ArgumentsMalformed | QuestionUnknown | AccountRefused,
  "propose"
> = suggestVersionImpl;

/** The kind of work by which a member has alternative accounts of a question looked for: what is asked is the question.
 *  Taking one up vouches for nothing: a member vouches when they conclude. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const VERSION_WORK: WorkKind<{ readonly question: string }, VersionProposal> = VERSION_WORKImpl;

/** Takes a question, and asks for accounts of its support: the request goes to the member, who may do it or hand it to
 *  the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForVersions: Op<
  { readonly question: string },
  { readonly request: string },
  ActRefused | QuestionDivided | ForeignCode,
  "authored"
> = askForVersionsImpl;

/** Takes a question, or `null` for any, and what is asked of proposals, and answers those of its suggested versions that
 *  no member has decided on, or with `aside` those set aside, that the call may see, as `versionsOf` says. One set
 *  aside is left out once a document it names is expunged. `about` names projects that a run was over, and questions. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openSuggestedVersions: Op<
  ProposalsAsked & { readonly question: string | null },
  readonly OpenProposal<VersionProposal>[],
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = openSuggestedVersionsImpl;

/** The suggestion is not held, was taken up already or, to set aside, set aside already, or the call may not see it; all
 *  alike. */
export type SuggestionUnknown = "suggestion_unknown";

/** Takes a suggested version, one set aside too, and how it is taken up, and writes it to the question at
 *  `accepted`; of one set aside, that it was, by whom, when and why, stays kept beside who took it up. As proposed,
 *  the version stays its proposer's, the machine's marked so, accepted by this member; edited or in their own words,
 *  it is a version of this member's. Every leg is judged again as it now stands, and one on what the question holds
 *  as a hunch, or withdrew as one never cleared, is written as a hunch. A document limited since it was suggested is
 *  cited knowingly only where the content taken marks it so. What the machine wrote of it is marked as its draft,
 *  and stays so wherever a member carries it on. The record keeps how it was taken up, and whoever sees the question
 *  sees the version from then on, without the project its run was over. One held to a hidden project that fewer see
 *  than the question is refused (`opens_to_team`). Taken up without something
 *  that it said cuts against, and that the question doesn't hold so on its claim, the suggestion also stands as it
 *  stood, open or set aside, until that is decided on. Rung: reversible. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
export const acceptSuggestedVersion: Op<
  Acceptance<VersionProposal>,
  QuestionWritten & { readonly version: VersionListed },
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | OpensToTeam | AccountRefused,
  "authored"
> = acceptSuggestedVersionImpl;
/** Takes a suggested version seen only in the hidden project its run was over, how it is taken up, and why; and
 *  takes it up as `acceptSuggestedVersion` does, and by that opens all of it to everybody who sees the question, and
 *  nothing undoes it. It says nothing of the project, and what a leg names keeps its own sight. The reason is kept
 *  in the question's history. Rung: reasoned; it can never be undone. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const acceptSuggestedForTeam: Op<
  Acceptance<VersionProposal> & { readonly reason: string },
  QuestionWritten & { readonly version: VersionListed },
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | NotLimited | AccountRefused,
  "authored"
> = acceptSuggestedForTeamImpl;

/** Takes a suggested version and why, or `null`, and sets it aside: it is listed at `rejected`, still its proposer's,
 *  until it is taken up. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideSuggestedVersion: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | QuestionEarlier,
  "authored"
> = setAsideSuggestedVersionImpl;

// ---- what is suggested against a question's claim, and not connected to it ----

// Rule: suggested against a claim. What counts is a find that cuts against, or a suggested version with a leg that does
// and the finding's claim word for word (a member's also with none), where the question doesn't hold the thing so on
// that claim already: in its live basis, withdrawn from it, or in a version that states the claim; a find on a document
// is held where such a leg is on any part of it. A thing held as support alone doesn't end it. It is open while no
// member has decided on it, and then taken up, which ends it once the question holds each such leg so, or set aside. Of
// the open ones only an AI's are told, since a member's own holds nothing up. A question that the call may not see is
// left out, and so, untold, is a suggestion that rests on anything the call may not see: a thing it names, a hidden
// project it was made for, or what its AI had read or was at work on; and so is one that rests on a document expunged
// since, or was removed and a hold keeps it.
//
// Rule: another answer. A version that an AI suggested and nobody took up, open or set aside, is another answer than a
// finding's where its claim isn't word for word that of the version the finding stands on (one without a claim is
// another too), and what supports it isn't all held as cutting against that claim. What cuts against it says nothing of
// that claim. An owner of the case's project says whether it speaks against the claim (`sayWhetherAgainst`). Until one
// has, it is undecided, one set aside too. Said to, it is suggested against the claim: undecided while open, until what
// supports it is so held or it is set aside; and taken up, its evidence counts against the claim (`takenUp`). Said not
// to, it is in none of the three reads. The project's last word holds, for that claim in whichever version states it
// word for word; in another project or of another claim it is asked anew, and so once the version it was said of is
// expunged. A word of a project whose work the call may not read counts as not said.

/** What exploring found that cuts against a question, as its owner tells the call: the find; the question; the thing
 *  found; how it was judged, or `null` where those words went; what the AI had read as it judged it; whether something
 *  of this is missing, since it went or was not kept; when; and who set it aside, when and why, or `null`. One that
 *  rests on what the call may not see is not given. Given at the start. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type FindAgainst = {
  readonly find: string;
  readonly question: QuestionId;
  readonly found: Id<string>;
  readonly how: string | null;
  readonly read: readonly Id<string>[];
  readonly cut: boolean;
  readonly at: Instant;
  readonly aside: SetAside | null;
};
/** Answers the finds on these questions that cut against them. */
export type FindsAgainstReader = (ctx: CallContext, questions: readonly QuestionId[]) => readonly FindAgainst[];

/** Answers of each suggested version, by its proposal's id and in turn, all that its AI had read as it proposed it, with
 *  `cut` where that is not kept or some of it gave way since; or `null` where the call may not see all of it, or what
 *  that AI was at work on. Given as `FindsAgainstReader` is. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type ProposalsReadReader = (
  ctx: CallContext,
  proposals: readonly string[],
) => readonly ({ readonly read: readonly Id<string>[]; readonly cut: boolean } | null)[];

/** A finding of a case: its question, and the version whose claim the case makes. Of one not held, every answer is
 *  another. */
export type FindingAsked = { readonly question: string; readonly version: string };
/** What an owner said of another answer: whether it speaks against the claim of that version. It is for whoever may read
 *  the project's work and see all the answer rests on; no case tells of it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type WhetherAgainst = {
  readonly project: Id<string>;
  readonly version: string;
  readonly against: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** It isn't another answer (the rule of that name). */
export type NotAnotherAnswer = "not_another_answer";
/** The opposite was said in the project, which `instead` alone replaces. */
export type SaidOtherwise = "said_otherwise";
/** Takes a project, a version whose claim its case makes, another answer to that question, whether it speaks against the
 *  claim, and whether this replaces the opposite, not said where it is left out; keeps it as this owner's word, and
 *  answers the one that holds. The same said again writes nothing. One out of the caller's sight is
 *  `suggestion_unknown`, and so is one taken up of which nothing was said here. Rung: reversible. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const sayWhetherAgainst: Op<
  {
    readonly project: string;
    readonly version: string;
    readonly proposal: string;
    readonly against: boolean;
    readonly instead?: boolean;
  },
  WhetherAgainst,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | SuggestionUnknown
  | VersionUnknown
  | NotAnotherAnswer
  | SaidOtherwise,
  "authored"
> = sayWhetherAgainstImpl;

/** Which kind of suggestion it is: a suggested version, or a find. */
export type AgainstFrom = "suggested_version" | "exploring";
/** One thing that an AI suggested cuts against a question: from which kind of suggestion; the proposal's id or the
 *  find's, the same for each such leg of one version; the thing its page opens by (for a passage its document, for a
 *  derived connection the end it goes from) and the place in it, or `null`; the claim it was suggested against,
 *  `null` for the question's own; the note given with it, or `null`; when; and `cut`, as in `WholeSuggestion`, which
 *  an owner is told. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type SuggestionAgainst = {
  readonly from: AgainstFrom;
  readonly id: string;
  readonly opens: Id<string>;
  readonly place: ContentAddress | null;
  readonly claim: string | null;
  readonly note: string | null;
  readonly at: Instant;
  readonly cut: boolean;
};
/** Of a finding: what an AI suggested against it and no member has decided on, oldest first, the first 200; whether
 *  there is more; how many suggestions, an AI's or a member's, stand set aside, each counted once; and `others`,
 *  oldest first and the first 200, each other answer still undecided: whether it is set `aside`, so that the word
 *  alone is missing, and whether it was said to speak `against`, so that it is to be connected or set aside.
 *  `readVersion` answers one by its id. */
export type SuggestedAgainst = {
  readonly question: QuestionId;
  readonly open: readonly SuggestionAgainst[];
  readonly more: boolean;
  readonly setAside: Readonly<Record<AgainstFrom, number>>;
  readonly others: {
    readonly items: readonly (Pick<SuggestionAgainst, "id" | "claim" | "at" | "cut"> & {
      readonly aside: boolean;
      readonly against: boolean;
    })[];
    readonly more: boolean;
  };
};
/** Takes a project and 1 to 20 findings of its case, and answers of each, in the order given, what is suggested against
 *  it, for an owner to decide on before the case is signed, by the two rules above. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:m3nb22 — A count is a disclosure
export const suggestedAgainst: Op<
  { readonly project: string; readonly findings: readonly FindingAsked[] },
  readonly SuggestedAgainst[],
  ArgumentsMalformed,
  "look"
> = suggestedAgainstImpl;

/** A suggestion against a question, whole: from which kind; its id; its claim, `null` for the question's own;
 *  whether an AI made it, or a member; when; `against`, `false` for another answer of which nobody has said;
 *  `aside`, when and why it was set aside, or `null` while it is open; every leg it has, each with its side, its
 *  note and whether a member has connected the thing on that side, or for another answer as cutting against;
 *  `names`, the ids of what its legs name and of all that its AI had read, each document among them, any of which
 *  its claim, a note or the reason may quote; and `cut`, whether something of it went or was not kept, so that this
 *  is not all, and whether all it rests on is open to the caller can't be told. `cut` is for the owners alone,
 *  before they sign: a case's text says nothing of such a suggestion. */
export type WholeSuggestion = {
  readonly from: AgainstFrom;
  readonly id: string;
  readonly claim: string | null;
  readonly machine: boolean;
  readonly at: Instant;
  readonly against: boolean;
  readonly aside: Omit<SetAside, "by"> | null;
  readonly legs: readonly {
    readonly opens: Id<string>;
    readonly place: ContentAddress | null;
    readonly role: LegRole;
    readonly note: string | null;
    readonly connected: boolean;
  }[];
  readonly names: readonly Id<string>[];
  readonly cut: boolean;
};
/** Of a finding, every such suggestion that is an AI's and open, or that stands set aside, an AI's or a member's,
 *  and each other answer of which nobody has said, oldest first; a case names those alone that are set aside and
 *  `against`. `takenUp`: those said to speak against the claim and taken up since, as they were suggested: what their
 *  supporting legs rest on is evidence against it, in the case or named as left out. `mark` is one digest over those
 *  `against` and `takenUp`: another once one is added, by an owner's word too, set aside, taken up, connected in any
 *  leg, said not to be, expunged or out of sight; and the same as an answer comes of which nobody has said, or that
 *  is then said not to be. It is made of ids, instants and what is missing, and of no words. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type SuggestionsAgainst = {
  readonly question: QuestionId;
  readonly suggestions: readonly WholeSuggestion[];
  readonly takenUp: readonly WholeSuggestion[];
  readonly mark: Sha256Hex;
};
/** Takes the handle, a context, the case's project and its findings, and returns this of each the context sees: for
 *  `slice/case-checks`, which gives a context of the project's own sight, so that what a case names is the same
 *  whoever signs, and one known to rest on anything not open to the whole project is never among them; of one that
 *  is `cut` that can't be known. It doesn't say who set one aside. What of it may be published is for its caller to
 *  judge. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export const suggestionsAgainst: (
  citing: Citing,
  ctx: CallContext,
  project: Id<string>,
  findings: readonly FindingAsked[],
) => readonly SuggestionsAgainst[] = suggestionsAgainstImpl;

/** Takes the handle, the context of one owner, in a call of theirs or while they are away, the case's project and
 *  its findings, and returns whether one suggestion of an AI's that this owner may see is undecided (the two rules
 *  above), however many there are: while it is so, that owner can't agree to the edition. The answer is that owner's
 *  alone: others are told no more than that this agreement is awaited. One that no owner may see holds nothing up,
 *  and nothing tells of it. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:m3nb22 — A count is a disclosure
export const undecidedAgainst: (
  citing: Citing,
  ctx: CallContext,
  project: Id<string>,
  findings: readonly FindingAsked[],
) => boolean = undecidedAgainstImpl;

// ---- narrowing, and a newer copy ----

/** The leg does not rest on a passage of a document, so it has no part to narrow or to look for elsewhere. */
export type NoPassage = "no_passage";
/** The place is not strictly inside the one the leg cites, or it cannot be told. */
export type NotNarrower = "not_narrower";

/** Which basis an act on one leg writes to. In the live basis the leg is replaced, and what it was stays in the
 *  history. A version is frozen, so another is written beside it, derived from it and alike in all but that leg, by
 *  the name and description given here, at `considering`, its other legs judged again as cited now, each written as
 *  a hunch where the question owes one there, as `writeVersion` does; `limited` is of those others. */
export type LegIn =
  | { readonly in: "live" }
  | {
      readonly in: "version";
      readonly version: string;
      readonly name: string;
      readonly description: string;
      readonly limited?: boolean;
    };
/** Why the version beside cannot be written. */
type LegInRefused = VersionUnknown | VersionUndecided | VersionNameRefused | VersionsOver | LegUncitable;

/** A part of a cited passage that may be the one that matters: its place; its words; and what points at it: a mention
 *  of something the question is about, or a passage the assistant or a member marked; `readInPart`, whether more stands
 *  there than was read, or may; `wordsWider`, whether those words are of a wider place than the part; and what the
 *  document's words may be used for, `null` where nothing limits it. It is worked out as it is asked for, is labeled as
 *  the machine's work, and judges nothing. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
export type NarrowerPart = {
  readonly place: AsData<Extent>;
  readonly words: string | null;
  readonly because: "mention" | "marked_by_assistant" | "marked_by_member";
  readonly readInPart: boolean;
  readonly wordsWider: boolean;
  readonly useLimit: UseLimit | null;
};
/** Takes a question, a leg and the version it is in, or `null`, and answers the parts strictly inside its passage that
 *  the record points at, at most 50, whether there are more, and whether the document's text was read, without which
 *  none can be found. Where the passage lies in a text kept inside the team, or touches one, whose words go to no caller
 *  but a member, signed in or away (`keptFrom` of `intake/text`), `membersOnly` says so to any other: a part marked in
 *  that text has its place and no words, and a mention there is left out; where that leaves no part it is refused as
 *  `not_a_session`. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:ywz4qr — Specificity is worked for, not merely allowed
export const narrowerParts: Op<
  { readonly question: string; readonly version: string | null; readonly leg: string },
  {
    readonly parts: readonly NarrowerPart[];
    readonly truncated: boolean;
    readonly textRead: boolean;
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | LegUnknown | NoPassage | NotASession,
  "look"
> = narrowerPartsImpl;

/** Why a leg can't be moved to another place. */
type LegMoveRefused =
  | QuestionDivided
  | LegUnknown
  | NoPassage
  | LegInRefused
  | LegHeld
  | HeldUnmarked
  | NotCitableNow
  | PlaceRefused
  | TextMalformed;

/** Takes a question, a leg, where it is, a place strictly inside its passage, and `limited`, of the leg; and narrows
 *  the leg to it. The narrower leg states no letter and has only what its own words earn; it stays in its set of
 *  reasons, and a hunch stays a hunch, as does any on what the question holds as one. Rung: reversible; no machine
 *  narrows. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
// canon:k73qpv — Narrow
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
export const narrowLeg: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly where: LegIn;
    readonly place: JsonValue;
    readonly limited?: boolean;
  },
  QuestionWritten & { readonly leg: LegShown; readonly version: string | null },
  ActRefused | NotNarrower | LegMoveRefused,
  "authored"
> = narrowLegImpl;

// What a pairing of a leg and a newer copy goes through, and one test walks it. There is one for each leg and document,
// whatever versions hold the leg, and by it `inquiry-newer` works.
//
//   it stands      what is done                                              it stands then
//   nowhere        a newer copy comes in, or is the newest held as the       to be compared
//                    leg is cited, or the leg's own document was read again
//                    or its text cleared
//   to be          the passage stands there                                  unaffected; nobody is told
//   compared       it is changed or not found                                told, once
//                  it can't be told                                          told so, once, and compared again later
//                  every version with the leg is hidden or rejected          to be compared, once one is back
//   told           `adoptNewerCopy`, `keepCited`                             answered, for good, for later versions too
//                  its own document's text is cleared                        told so in the same notice, and compared again
//                                                                              once it is read anew
//   any            the leg is withdrawn                                      as it was, with no notice; told once it is back

/** The document is no newer copy of the leg's own that the call may see, nor that document itself read again. */
export type NotANewerCopy = "not_a_newer_copy";
/** Nothing newer was offered for that leg, or it was answered already. */
export type NothingToKeep = "nothing_to_keep";

/** Takes a question, a leg, where it is, a newer copy of its document (or its own document, read again since), the
 *  place there, and `limited`, and moves the leg to it: the earlier citation stays readable, any letter stated comes
 *  off, the leg stays in its set of reasons, and a hunch stays a hunch, as does any on what the question holds as
 *  one. It closes the notice of that pairing. Rung: reversible; no machine adopts. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const adoptNewerCopy: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly where: LegIn;
    readonly document: string;
    readonly place: JsonValue | null;
    readonly limited: boolean;
  },
  QuestionWritten & { readonly leg: LegShown; readonly version: string | null },
  ActRefused | NotANewerCopy | TargetLimited | LegMoveRefused,
  "authored"
> = adoptNewerCopyImpl;

/** Takes a question, a leg, the newer copy it was offered, and why, or `null`, and records that the leg stays on what it
 *  cites. It closes the notice of that pairing for good. Rung: reversible. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
export const keepCited: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly document: string;
    readonly reason: string | null;
  },
  QuestionWritten,
  ActRefused | LegUnknown | NoPassage | NothingToKeep | TextMalformed,
  "authored"
> = keepCitedImpl;

// ---- bias statements ----

/** The statement is not in force in the lens the leg or the claim is read under, or that cannot be told. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
export type StatementNotInForce = "statement_not_in_force";
/** The effect is not one that kind of statement has; or it would raise the letter had there with no statement counted.
 *  One that asks less than another recorded there is no such, since the strictest applies. */
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
export type EffectMalformed = "effect_malformed";

/** The question has no conclusion of its own that stands. */
export type NotConcluded = "not_concluded";

/** Takes a question, a leg of its live basis, or `null` for the claim of its own conclusion, a statement and what it
 *  does there, or `null` to take it off again, and records it with the leg or the conclusion. A shared question's legs
 *  are every project's, so only a statement in force for the team is recorded here; a statement of one project's lens
 *  is applied by that project to its own reading. The legs of a question limited to a project are read under that
 *  project's lens, and the claim of its own conclusion, as every question's, under the team's. Rung: reversible. */
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const applyStatement: Op<
  {
    readonly question: string;
    readonly leg: string | null;
    readonly statement: { readonly set: string; readonly statement: string };
    readonly effect: AppliedStatement["effect"] | null;
  },
  QuestionWritten & { readonly leg: LegShown | null },
  ActRefused | QuestionDivided | LegUnknown | NotConcluded | StatementNotInForce | EffectMalformed,
  "authored"
> = applyStatementImpl;

/** Takes a question, a version or `null`, and a project or `null` for the team, and answers the statements in force
 *  there that bear on what each leg rests on, with the lens' fingerprint; `null` where no lens is in force. `bearing` is
 *  `null` for a leg of which that can't be told: on a law, a calculation, an occurrence, a member's own account or
 *  another team's finding, whose attribution is not held, and on a passage that can't be read. It applies none. */
// canon:rjh0x2 — How the lens meets evaluation
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const statementsBearing: Op<
  { readonly question: string; readonly version: string | null; readonly project: string | null },
  {
    readonly fingerprint: LensFingerprint;
    readonly legs: readonly { readonly leg: LegKey; readonly bearing: readonly AsData<StatementBearing>[] | null }[];
  } | null,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | LensUntold,
  "look"
> = statementsBearingImpl;
/** The lens cannot be read now. */
export type LensUntold = "lens_untold";

// ---- what a conclusion's words never say ----

// A conclusion says what happened and what shows it. No member is asked, then or at any other time, whether it is a
// finding against an office, whether a rule applied or whether it was broken. The evidence decides that, and Civicsmith
// states what it shows, in a determination (`slice/determinations`); this package holds and says nothing of it. Why
// something came about, and what came of it, are questions of their own; what should be done is an action.
//
// Rule: words that accuse. A conclusion is refused while words that a member adopts or writes in it say that somebody
// broke or followed a rule, or call them a liar or the like (`accusingUnlessGiven` of
// `found/rule-questions`), by the words of the team's language; where none are held for it nothing is found. It is so
// whoever drafted them, and, on a rule, in a denial or question too.
//
//   words                                                    judged
//   the claim of the version concluded on, and the name and  yes
//     the statement of each of its sets of reasons
//   what would overturn it                                   yes
//   what is said beside it in the same act: a project's      yes: nobody can change them afterwards, and a case may
//     comment, and how the two sides of a conflict differ or   print them
//     why one is wrong
//   the question itself, which asks and says nothing         no
//   a version's description, a note on a leg, a hunch, and   no: they are thinking, and no part of a conclusion
//     the reason for any other act
//
// So whatever of a conclusion a case states is judged here as the case judges it (`words_accuse` of
// `slice/case-judging`), but that the case is asked once more, over what it quotes itself.
//
// Rule: what a conclusion quotes. Words in quotation marks aren't held against the member where they stand in what a
// leg of the version cites, of either role, as the call reads it: a passage of a document, or a portion of a law, a
// policy or a standard (`wordsCited` of `slice/question-reading`). A member's own account gives none; nor does anything
// that can't be read or is withheld from the caller, of which the refusal tells nothing.
//
// Rule: nobody is left with a version that can't be concluded on. One is never refused for its words, since writing it
// is thinking, and is frozen then. But each tells whoever reads it which of them stand in the way
// (`VersionListed.accuses`), in the answer of the very act that writes it. Another is written from it (`writeVersion`,
// `derivedFrom`) with its legs and other words, by any member who may write one, and concluded on.

/** Which words of a conclusion accuse: the claim; the name or the statement of a set of reasons; what would overturn it;
 *  or what is said beside it. */
export type AccusingIn = "claim" | "reasons" | "falsifier" | "beside";
/** Words of the conclusion accuse somebody, or say they followed a rule (rule: words that accuse). For each such
 *  stretch, in the order of `AccusingIn`, two facts tell it: `in`, which words they are in, and `words`, themselves. The
 *  member says what happened instead, or quotes a cited document that says it; whether the rule was followed is
 *  Civicsmith's own statement, in a determination. A claim is changed by writing another version. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:kg2pxq — That a rule was broken is stated only in a determination, which belongs to Action
export type WordsAccuse = "words_accuse";
/** A set of reasons whose legs are all withheld from the caller stands in the way: a case would state it, so it is judged
 *  too, by the version's withheld legs alone, so that a quotation the caller can't check doesn't stop them, and nothing
 *  they do with a leg they see changes the answer. They are told that something they can't see keeps this version from
 *  being concluded on, not what or why, and only where nothing they can see does. A version they write from this one is
 *  without that set, and can be concluded on; or somebody who sees all of it writes the other. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type ReasonsWithheld = "reasons_withheld";
/** What a package that concludes a version by its own act has a member say with it: what would overturn it, `null` where
 *  nothing is stated; and every other text of the same act. */
export type ConclusionWords = { readonly falsifier: string | null; readonly beside: readonly string[] };
/** Takes the handle, the call's context, a question, a version of it that is about to be concluded on, and what the
 *  member says with it; and returns whether these words, and the version's, may stand in a conclusion, or refuses. It
 *  waits for nothing and writes nothing. It is for `slice/project-stances`, which keeps a project's conclusion; what
 *  concludes here, `concludeFor` among it, asks it by itself. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const judgeConclusionWords: (
  citing: Citing,
  ctx: CallContext,
  question: Id<string>,
  version: string,
  said: ConclusionWords,
) => Outcome<true, QuestionUnknown | VersionUnknown | WordsAccuse | ReasonsWithheld, OffendingItems> =
  judgeConclusionWordsImpl;

// ---- concluding outside any project ----

/** The version is neither accepted nor the member's own. */
export type VersionNotAccepted = "version_not_accepted";
/** The version states no claim. */
// canon:bs97ph — A conclusion requires a claim and at least one leg
export type ClaimMissing = "claim_missing";
/** The question belongs to a package that concludes it by its own act, as a contradiction's does, until that package
 *  hands it back (`handBack`). */
export type ConcludedElsewhere = "concluded_elsewhere";

/** Why a question can't be concluded so. */
type ConclusionRefused =
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | ConclusionStands
  | ConcludedElsewhere
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | HunchUncleared
  | PersonUnacknowledged
  | FalsifierUnaccounted
  | FalsifierMalformed
  | WordsAccuse
  | ReasonsWithheld
  | TextMalformed;

/** Takes a question, how the member saw it, the version concluded on, what would overturn it, stated or said to be
 *  absent, the mark of a machine's draft of that, the persons they mean to name, or none where that is left out, and
 *  `limited`; and concludes the question outside any project, adopting that version's claim word for word. A version
 *  the member wrote themselves is accepted by the same act, its legs judged again as cited now. No strength, bar,
 *  hunch or project stands in the way: what is enough depends on its use. Only a version that has as evidence what
 *  the question holds as a hunch is refused (`hunch_uncleared`), accepted before or not, and one with words that
 *  accuse (`words_accuse`, `reasons_withheld`). The conclusion is answered with whether anything for it counts
 *  (`OwnConclusion.support`), since a finding with nothing that does can't stand in a case. It and a project's
 *  stance never move each other, and it never reverts by itself. A question nobody had asked is asked by the member
 *  who concludes it, who is warned of the persons it names as `takeUpQuestion` of `slice/inquiry` does. `againstOffice`
 *  is read by nobody and kept nowhere, and goes once nothing sends it.
 *  Rung: reversible, `reopenQuestion` of `slice/inquiry` undoing it; no machine concludes. */
// canon:pz65rc — Concluding
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
// canon:zfq540 — Claim and conclusion are never distinguished by how much evidence there is
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const concludeQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
    readonly againstOffice?: unknown;
    readonly acknowledged?: readonly string[];
    readonly limited?: boolean;
  },
  QuestionJudged & { readonly conclusion: OwnConclusion },
  ActRefused | ConclusionRefused,
  "authored"
> = concludeQuestionImpl;

// ---- dividing ----

/** One question to come of a division: its words, with the mark of a machine's draft of them, its subjects, and the
 *  legs of the divided question it takes. */
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
export type PartAsked = {
  readonly question: string;
  readonly drafted: DraftMark | null;
  readonly about: readonly SubjectAsked[];
  readonly legs: readonly string[];
};
/** Fewer than two questions are to come of it, or more than 20. */
export type PartsMiscounted = "parts_miscounted";
/** A question to come of it takes no leg. */
export type PartLegless = "part_legless";
/** A live leg is given to none of them, one that cuts against the claim included. A leg the member may not see is
 *  never named: they are told of it by this code alone. */
export type LegUnplaced = "leg_unplaced";

/** Takes a question, how the member saw it, why, the persons they mean to name, the questions it is really made of
 *  with the legs each takes, and `limited`, and divides it: the questions and the divided one land together or not
 *  at all. Each is open, seen by whom the divided one was, with its asker, who is whoever the division makes so
 *  where nobody had asked it (`QuestionListed` of `slice/question-reading`), and names it and the others; its legs
 *  come as they were cited, a hunch as a hunch, judged again as cited now, and as all needed, for how they belong
 *  together is another matter in another question. A leg may go to more than one. The divided question keeps its
 *  versions, records where every leg went, and is closed for good; a conclusion of its own stands no longer. A
 *  machine divides nothing. Rung: terminal. */
// canon:nk4zry — An inquiry can be divided into two or more
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const divideQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly reason: string;
    readonly parts: readonly PartAsked[];
    readonly acknowledged: readonly string[];
    readonly limited?: boolean;
  },
  QuestionJudged & { readonly parts: readonly QuestionId[] },
  | ActRefused
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | InPublishedCase
  | RestedOn
  | PartsMiscounted
  | PartLegless
  | LegUnknown
  | LegUnplaced
  | LegUncitable
  | SubjectUnknown
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = divideQuestionImpl;

// ---- removing what may not be held ----

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a question in any state, how the member saw it, what is to go of what it shows now, the ground and why, and
 *  removes that for good, with all that the question holds and shows no longer: every earlier state of its words,
 *  notes and reasons, a divided one's among them. With no place named, that alone goes, as what a question said before
 *  it was reworded. It leaves a tombstone that says which act, on what ground, by whom and when.
 *
 *  A version goes whole: no read answers it, and those derived from it stand unchanged and are answered as derived
 *  from none. The name of one that a version held was derived from stays held, and is not given again;
 *  where that name itself may not be held, the versions derived from it are named with it, and it goes too. A name
 *  that no version held was derived from goes with its version, and may be given again. A project that stood on one
 *  stands on nothing it can read, and is told. Under a litigation hold the confidential ground waits;
 *  of an AI's own words, under any in the team: beneath what is named they bar it if told the caller, else stay
 *  untold. No published
 *  edition changes. The removal of a suggestion that not everybody who sees the question
 *  may see, as of any in an AI's words, or of why an AI raised the question, is told in a line of the history that only
 *  those who could see it, and whoever removed it, are given; and where such suggestions alone are named, nothing else
 *  of the question goes, what it shows no longer included. Rung: terminal, never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly places: readonly ExpungedPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionMoved
  | NothingThere
  | ChangedFirst
  | VersionConcludedOn
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromQuestionImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the questions something
 *  was expunged from while a litigation hold covered them (`over`), or, of an AI's words, while any stood (`null`), or
 *  could not be asked, in order, with the ground and the member, for the package that keeps the holds. No sight applies. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const questionsExpungedUnderHold: (
  citing: Citing,
  after: QuestionPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: QuestionPosition;
    readonly question: QuestionId;
    readonly over: QuestionId | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: QuestionPosition | null;
} = questionsExpungedUnderHoldImpl;

// ---- what members are told ----

/** What an item about a cited passage says: that a newer copy of its document, or a new reading of it, no longer holds
 *  it, holds it changed, or cannot be told to hold it; that its document's text was cleared and none is held now; and
 *  how that was worked out. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export type CitationMovedCode =
  "changed" | "not_found" | "undetermined" | "newer_copy" | "read_again" | "text_cleared" | "by_comparison";

/** The kind of item this package puts before members, for the composition root to bind to the catalog. It is seen
 *  only by who may see the question and all it names.
 *
 *  A Noticed item for each pairing of a leg and a newer copy of its document, or its own document's new reading, or
 *  its text cleared, that leaves the passage changed, not found or undetermined, to one member, once: who cited it,
 *  or, for a leg of a version taken up as the machine proposed it, who took that up; where they have left the team,
 *  the question's asker; and where the asker has too, every member who sees the question. While the passage stands,
 *  nothing is said. Its doors are `adoptNewerCopy` and `keepCited`; of a text cleared the second alone, until the
 *  document is read anew. A leg is of the live basis or of a version neither rejected nor hidden. No published case
 *  is told of here. Of several newer copies held already as a leg is cited, the newest alone is paired with it, and
 *  so is each that comes in later. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
export const CITING_ITEMS: readonly [ItemKind<CitationMovedCode>] = CITING_ITEMSImpl;

/** Takes a question, a leg and the version it is in, or `null`, and answers each notice of a newer copy still open for
 *  it, with how the passage stands there, worked out afresh, or `null` where the two cannot be compared now, as while the
 *  document cited is held out of use. A version hidden or rejected has none open. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export const newerCopiesNoticed: Op<
  { readonly question: string; readonly version: string | null; readonly leg: string },
  readonly { readonly document: Id<string>; readonly survives: Survival | null }[],
  ArgumentsMalformed | NotASession | QuestionUnknown | VersionUnknown | LegUnknown | NoPassage,
  "look"
> = newerCopiesNoticedImpl;

// ---- accounts, for the packages above ----

/** A version as a project that would stand on it is given it: its state; who wrote it; its claim; how many legs it
 *  has that the call may see, and whether any is withheld from it; whether a leg was left behind (`VersionListed`);
 *  whether it has as evidence what the question now holds as a hunch (`unmarkedHunch`), when nothing is concluded on
 *  it; and the digest that pins it, by which a project knows that what it stands on is what it read. */
// canon:m3nb22 — A count is a disclosure
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type VersionStanding = {
  readonly state: VersionState;
  readonly by: Author;
  readonly claim: string | null;
  readonly legs: number;
  readonly withheld: boolean;
  readonly legLeftBehind: boolean;
  readonly unmarkedHunch: boolean;
  readonly digest: Sha256Hex;
};
/** Takes the handle, the call's context, a question and the name of a version, and returns it, or refuses. A suggestion
 *  no member has decided on is answered, and is nothing to stand on. */
export const versionStanding: (
  citing: Citing,
  ctx: CallContext,
  question: Id<string>,
  version: string,
) => Outcome<VersionStanding, QuestionUnknown | VersionUnknown> = versionStandingImpl;

/** Takes the handle, the open transaction of the package that acts, in the meaning scope, or `null` where the act is
 *  in another, the context of a member's own act, a question, one of its versions the member wrote, and `limited`,
 *  and accepts the version as that member's act, its legs judged again as cited now, so that one act of theirs both
 *  accepts and concludes; or refuses. One already accepted stays so, and is judged by `unmarkedHunch` of
 *  `VersionStanding`. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
export const acceptOwnVersion: (
  citing: Citing,
  tx: Transaction | null,
  ctx: CallContext,
  question: Id<string>,
  version: string,
  limited: boolean,
) => Outcome<
  VersionStanding,
  | QuestionUnknown
  | QuestionDivided
  | QuestionEarlier
  | VersionUnknown
  | VersionNotAccepted
  | LegUncitable
  | HunchUncleared
  | QuestionOver
  | NotASession
  | CapabilityMissing,
  OffendingItems
> = acceptOwnVersionImpl;

// ---- questions another package opens ----

/** A package's hold on the questions it opens and concludes by its own acts. Held by that package alone. */
export type QuestionOpener = Branded<object, "QuestionOpener">;
/** That package has its hold already. */
export type OpenerBound = "opener_bound";
/** Takes the handle and a package's name, and returns its hold, or refuses. Called by the composition root, at startup,
 *  for each package of the meaning scope that turns something of its own into a question. */
export const bindQuestionOpener: (citing: Citing, owner: PackageName) => Outcome<QuestionOpener, OpenerBound> =
  bindQuestionOpenerImpl;

/** A leg a question is to be opened with: what it rests on, a passage among them already marked; what the member says
 *  it does to the claim; a note, or `null`, with the mark of a machine's draft of it; and whether something limited is
 *  cited knowingly. It states no letter and is no hunch. */
// canon:npv4r3 — A member draws the legs for a conclusion
export type LegOpened = {
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly note: string | null;
  readonly drafted: DraftMark | null;
  readonly limited: boolean;
};
/** Legs judged fit to open a question with, opaque. */
export type LegsReady = Branded<object, "LegsReady">;
/** Takes a package's hold, the context of a member's own act, the project the question is to be asked in, or `null`,
 *  and its legs in order, and judges each as `citeLeg` would, answering them ready for `openFor` in the same call;
 *  or refuses, a fact naming each leg refused by its `place`, from 0. Legs given to `openFor` for another project,
 *  by another package's hold or in another call are a defect, and throw. It writes nothing. It is asked before the
 *  package opens its transaction, since some of what a leg may rest on is read only by waiting for it. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export const readyLegs: (
  opener: QuestionOpener,
  ctx: CallContext,
  project: Id<string> | null,
  legs: readonly LegOpened[],
) => Promise<
  Outcome<
    LegsReady,
    TargetRefused | LegHeld | LegsOver | TextMalformed | PositionCode | NotASession | CapabilityMissing,
    OffendingItems
  >
> = readyLegsImpl;

/** A question another package opens: its words, with the mark of a machine's draft of them, or `null`; the project it
 *  is asked in, or `null`; its subjects; the persons in no public role the member means to name; the package's own name
 *  for what it is about, by which it is found again; whether the machine raises it, to stand at `surfaced`, from what;
 *  the legs it opens with, made ready for the same project, or `null` for none, as for every question the machine
 *  raises; and whether only the package concludes it. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type OpenedFor = {
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly project: Id<string> | null;
  readonly about: readonly Subject[];
  readonly acknowledged: readonly string[];
  readonly of: string;
  readonly surfaced: SurfacedFrom | null;
  readonly legs: LegsReady | null;
  readonly concludesItself: boolean;
};
/** Takes a package's hold, its open transaction in the meaning scope, its call's context and the question, and opens
 *  it, or returns the one already opened for the same `of` that the call may see, adding its instances as
 *  `surfaceQuestion` of `slice/inquiry` does; or refuses. A question a member's act opens is opened as
 *  `openQuestion` of `slice/inquiry` opens one, and warns as it does, its legs landing with it, cited by that member
 *  in no set of reasons, or refused where what one names moved since it was made ready, was taken out of use or was
 *  limited to projects with nobody having said so knowingly; one the machine raises is surfaced as that act does.
 *  One already opened is given no legs. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:3k3wbp — A requirement can become a question, one question per requirement
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export const openFor: (
  opener: QuestionOpener,
  tx: Transaction,
  ctx: CallContext,
  asked: OpenedFor,
) => Outcome<
  { readonly question: QuestionId; readonly already: boolean },
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | InstanceUnknown
  | LegUncitable
  | NotCitableNow
  | TargetLimited
  | NotASession
  | CapabilityMissing,
  OffendingItems
> = openForImpl;
/** Takes a package's hold, its open transaction, the context of a member's own act, a question it opened to conclude
 *  itself, what `concludeQuestion` is given, and `beside`, every text the member says of the conclusion that the package
 *  keeps itself; and concludes it as that act does, so that what the package records of the conclusion lands with it,
 *  answering the conclusion and how the question now stands. Those texts are judged as the conclusion's own
 *  (`words_accuse`), and kept nowhere here. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const concludeFor: (
  opener: QuestionOpener,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly question: Id<string>;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
    readonly beside: readonly string[];
    readonly acknowledged?: readonly string[];
    readonly limited?: boolean;
  },
) => Outcome<
  { readonly seen: Seen; readonly conclusion: ConclusionMade },
  QuestionUnknown | QuestionOver | NotASession | CapabilityMissing | ConclusionRefused,
  OffendingItems
> = concludeForImpl;
/** Takes a package's hold, its open transaction, the context of its call, the scheduler's among them, and a question
 *  it opened to conclude itself, and hands the question back, once nobody is answered what the package kept of it:
 *  from then on `concludeQuestion` concludes it as any other. It says nothing of why, and is told nowhere. One handed
 *  back already, or divided since, stays as it is, and one concluded since keeps its conclusion, and is concluded as
 *  any other once it is reopened; one that package didn't open, or that isn't held, is unknown. No sight is asked,
 *  since the package opened it. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export const handBack: (
  opener: QuestionOpener,
  tx: Transaction,
  ctx: CallContext,
  question: Id<string>,
) => Outcome<true, QuestionUnknown> = handBackImpl;
