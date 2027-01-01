// The contract of `slice/reevaluation`: what moved under a finding. When something a finding rests on changes, the
// findings it reaches are named, each with why, and a member records that they looked again, which alone closes a
// cause. Whether a cause stands is worked out at each reading; who is told of it, and since when, is kept here.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion, or points a reference
// elsewhere. Each fact is asked of its one holder and judged by nobody again here: what became of a leg and how a
// question reads now, of `slice/question-reading`; a conflict and its two sides, of `slice/contradiction`; which
// conflicts a published finding doesn't disclose, of `slice/docket-signing`. That a cited passage has a newer copy is
// `slice/citing`'s to tell, and what a project makes of a moved finding `slice/project-stances`'. It lives in the
// meaning scope.
//
// A question the call may not see answers exactly as one that does not exist, and is in no list and no count. The
// causes on a question are worked out from everything it rests on, whoever asks, and then left out for the call one by
// one: a cause reached only through what the call may not see is not there, standing or closed, and nothing says so.
// What a project concluded is told only to a call that may read that project's thinking, whether it is hidden or not.
//
// Rule: two acts that meet. An act judges the causes it is given, and in the transaction that writes, which waits for
// nothing, sees again that none was closed and how the record's flag stands. So of two members who close one cause the
// second is refused, and where a thing moves again as its cause is closed, the closing stands for the move that was
// looked at, and the new move is a cause of its own.
//
// Rule: what a refusal tells. What has an id is in the refusal's items; a cause or an act is told as a fact
// (`RefusalFact` of `kernel/ops`). What a package beneath told of its refusal is passed on whole. Nothing in either
// tells of a thing hidden from the caller.
//
// The bounds of a page and of a text are `UNDERSTANDING_PAGE_MAX` and `TEXT_MAX` of `slice/understanding`.

import type { AsData } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAParticipant,
  NotASession,
  NotJoined,
  PositionReader,
  ProjectAbsent,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
} from "@civicsmith/kernel-store";
import type { Axis, FrozenStrength, LegRole, LegTarget } from "@civicsmith/slice-basis";
import type { Contents } from "@civicsmith/slice-content";
import type { CandidateId, Contradictions } from "@civicsmith/slice-contradiction";
import type { Docket, FilingId } from "@civicsmith/slice-docket";
import type { DocketSigning } from "@civicsmith/slice-docket-signing";
import type { Importing } from "@civicsmith/slice-import";
import type { Inquiries, LegKey, QuestionDivided, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { EditionRef, PublicDocket } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { FlagEvent, QuestionReading } from "@civicsmith/slice-question-reading";
import type { Steps } from "@civicsmith/slice-steps";
import type {
  DemandKindReader,
  DemandKindUnlisted,
  NothingThere,
  PositionMalformed,
  TextMalformed,
  UnderstandingPage,
  Wording,
  Written,
} from "@civicsmith/slice-understanding";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import {
  expungeFromReevaluations as expungeFromReevaluationsImpl,
  REEVALUATION_PACKAGE as REEVALUATION_PACKAGEImpl,
  reachedFrom as reachedFromImpl,
  recordReevaluation as recordReevaluationImpl,
  reevaluationOf as reevaluationOfImpl,
  reevaluations as reevaluationsImpl,
  reevaluationWords as reevaluationWordsImpl,
} from "./src/declare.ts";
import { REEVALUATION_ITEMS as REEVALUATION_ITEMSImpl, UNJUDGED_DAYS as UNJUDGED_DAYSImpl } from "./src/items.ts";
import {
  REEVALUATION_READINGS as REEVALUATION_READINGSImpl,
  reevaluationRebuild as reevaluationRebuildImpl,
} from "./src/readings.ts";
import {
  causesOnEach as causesOnEachImpl,
  causesOn as causesOnImpl,
  causesStanding as causesStandingImpl,
} from "./src/reads.ts";
import { startReevaluation as startReevaluationImpl } from "./src/start.ts";
import {
  reevaluationChangedAfter as reevaluationChangedAfterImpl,
  reevaluationExpungedUnderHold as reevaluationExpungedUnderHoldImpl,
} from "./src/telling.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  Everything here is rows and no bundle. The re-evaluations are only ever added to; what the consumer keeps, to find
 *  its way and to say since when, is written over. A purge of a question clears what is kept on it. */
export const REEVALUATION_PACKAGE: PackageDeclaration<MeaningScope> = REEVALUATION_PACKAGEImpl;

/** What this package's rows name, for an export. Re-evaluations, the causes they closed, and when each cause was first
 *  met and each fall of a strength counted go with a copy of either kind, so that what was closed stays closed in it;
 *  so do, to administrators alone, the names drawn for the causes that end in `_unseen`, each with the instant it is of.
 *  Which questions rest on what, when each was last looked at, the feeds and how far the consumer has read never leave.
 *  None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const REEVALUATION_READINGS: OwnerReadings = REEVALUATION_READINGSImpl;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Reevaluating = Branded<object, "Reevaluating">;

/** What this package is given at startup: its store handle; its holds on ops, the record, for reading, the scheduler,
 *  and items, bound with `REEVALUATION_ITEMS`; the handles of the packages that say what moved and what it means; the
 *  public docket, by which an edition says how it stands; authority's readers; the kinds of lawful demand; the context
 *  that sees the whole record, by which a published finding is read as everybody is given it; the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ReevaluationStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contradictions: Contradictions;
  readonly steps: Steps;
  readonly publication: Publication;
  readonly published: PublicDocket;
  readonly docket: Docket;
  readonly signing: DocketSigning;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers its producer of items and its consumer; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup. Every op that looks admits a
 *  member's session and the assistant; every authored op a session of a member who holds contribute; none admits a
 *  caller with no credential.
 *
 *  **`reevaluation-moves`,** its consumer, keeps which things the legs of each question name (`basesHeld` of
 *  `slice/question-reading`), reads the feeds that the table of causes names, and looks whole at each finding a change
 *  reaches. What no feed tells of it comes round to: it looks whole at each finding once a day, the one looked at
 *  longest ago first. From each look it keeps when it first met a cause, each fall of a strength, and when it looked,
 *  for the items and for `reevaluations`; whether a cause stands is worked out at each reading and never taken from
 *  here, but for how many falls there were, and for what stands on a question that the call may not see. Where
 *  something under a published finding moved, it reads that finding's strength again.
 *
 *  It takes a bounded batch a firing, keeps its own position in each feed, writes what it found before it moves that
 *  position, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then by what
 *  work on the question serves (`servesNow` of `slice/inquiry`). It asks no outside host and no AI, so it costs a team
 *  no more than the reading of its own rows.
 *
 *  **A document expunged** (`documentsGone` of `intake/withholding`; this package lives in another scope, and is no
 *  forgetter of a document): the consumer removes, on its ground and in the name of the member who expunged it, the
 *  words of every re-evaluation of a cause that the document or a passage of it was the target of, since any may repeat
 *  it, leaving a tombstone for each, written last. From the moment the document is gone nobody is answered any of those
 *  words, since every read asks the record. Where it was confidential and a litigation hold stands by then, the removal
 *  waits for the hold's release. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export const startReevaluation: (
  start: ReevaluationStart,
) => Outcome<
  Reevaluating,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startReevaluationImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: every
 *  finding is to be looked at whole, and until each was, `reevaluations` says so (`asOf`); both feeds below go on past
 *  the last position given; and the consumer reads the others from the start. A cause closed before the copy was taken
 *  is closed in it. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const reevaluationRebuild: (reevaluating: Reevaluating) => OwnerRebuild = reevaluationRebuildImpl;

/** What a refusal of a member's own act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;

// ---- what a finding rests on has moved ----

// Every cause: where it is read; what one move of it is, a later one being another cause; and which feed has the
// consumer look, "in turn" where none tells. Each ends by itself, unclosed, once what is read says so no longer;
// `rests_on_weaker` and `weakened` once the letter is again what it was, or stronger.
//
//   a condition of a leg (`chainOf`), one move being its `LegMove`     told by
//     set_aside, reopened, concluded_anew                              `questionsChangedAfter`
//     out_of_use, gone                                                 `flagged`; `documentsGone`; a purge in turn
//     account_withdrawn                                                `observationsChangedAfter`
//     norm_superseded                                                  `normsChangedAfter`
//     calculation_stale (`stale`), to each from the day on which it
//       went stale for them, so that one move may be two causes      how each stands (`standingMark` of
//                                                                      `substrate/analysis`), at each firing
//     later_edition (`superseded`), edition_withdrawn                  `movesAfter`, `importChangesAfter`
//     acceptance_ended                                                 `importChangesAfter`
//     obligation_revised, _withdrawn, occurrence_moved, and gone of
//       a duty, the last two to each by the change told to them         `obligationsChangedAfter`
//     underived                                                        in turn
//   what else is read, and what one move is
//     flagged: the open flags on the edition; the flag                 `importChangesAfter`
//     source_moved, annotated, date_moved, participant_corrected,
//       record_flagged: the events under the record's flag; the event  `questionsChangedAfter`, `flagged`
//     rests_on_weaker, weakened: the letters now, against those kept
//       as the leg was cited or frozen; each fall, counted             whatever moved beneath
//     found_wrong, _unseen: the marks on the side (`tensionsOn`),
//       the leg being unread where there are more than it gives;
//       the candidate, each time it is found wrong                     `contradictionsChangedAfter`
//     conflict_found, _unseen: `undisclosedOf`; the candidate, each
//       time it begins                                                 the same, and `movesAfter`
//     contested: the filing, where the call may see it
//       (`readFiling`); the filing, each time it begins to contest     `docketMovedAfter`
//
// A leg's `read_again` or `text_cleared` is no cause. All are read one step down, over the live basis and every
// accepted version. An event under the record's flag is the cause above that tells of the same thing moving in the same
// way, and `record_flagged` only where there is none. Once every event is a cause that was closed and the flag still
// stands, the newest is `record_flagged` again, since nothing could clear the flag else.

/** The id of a cause, opaque: the same move of the same thing under the same question has the same id at every reading,
 *  and a later move has another. It is made of the question, the code, the thing and the move, never of a leg, a
 *  version or a role, so that one move reached by three legs is one cause; and it is the same whoever asks, since whether
 *  a call is told of a cause is judged by what it may see, and the id never is. Only a calculation may be stale, or a
 *  duty stand otherwise or be none any more, to one reader from another day than to another, by papers that not both may
 *  see: each is then told a cause of their own, and
 *  an act that closes one leaves the other standing. For a strength, each fall is counted by
 *  the letters everybody is given, as `reevaluation-moves` meets it; one that came and went between two of its looks
 *  isn't known. Of the two causes that end in `_unseen` the move is a name drawn at random for it, so that by its id
 *  nobody finds, by trying, when or how often a conflict began whose other side they may not see. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type CauseId = Branded<string, "CauseId">;

/** Why a finding is to be looked at again: what became of something it rests on, or of itself, a closed list. What a
 *  newer copy of a cited document, or a new reading of it, changes is no cause here: `slice/citing` tells whoever cited
 *  it, and `slice/question-reading` says it of the leg. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type Cause = {
  readonly cause: CauseId;
  /** The legs through which it is reached, each with the version it is in, `null` for the live basis; none where the
   *  cause is about the finding itself. */
  readonly through: readonly { readonly leg: LegKey; readonly version: string | null; readonly role: LegRole }[];
  /** What moved, or `null` where the cause is about the finding itself. */
  readonly target: AsData<LegTarget> | null;
  /** When it moved, or `null` where its owner cannot tell. */
  readonly since: Instant | null;
  /** Of a calculation that is gone or stale while the cause stands: a document, or a passage of a letter, was removed since in which
   *  something was read that it was made from, or that said how a figure or a threshold of it stands: which, and the
   *  day (`removedNotes` of `kernel/passages`). It is this call's alone, absent where nothing is told, and nothing
   *  that is kept, published or compared may hold it. */
  // canon:tnxf4b — The removal of cited material is never silent
  readonly removed?: readonly RemovedNote[];
} & (
  | {
      readonly why: /** The question it rests on was deferred or dismissed. */
        | "set_aside"
        /** That question was reopened. */
        | "reopened"
        /** That question was concluded again, on another account. */
        | "concluded_anew"
        /** The document was taken out of use. */
        | "out_of_use"
        /** What was cited was removed or expunged. */
        | "gone"
        /** The member whose account it was took it back. */
        | "account_withdrawn"
        /** Its publisher, or the record, said something new of the source, or who the source is became firmer. */
        | "source_moved"
        /** A note on what was cited was answered with a change of substance. */
        | "annotated"
        /** An event it rests on is now placed at another time. */
        | "date_moved"
        /** A participant of such an event was resolved to somebody else. */
        | "participant_corrected"
        /** Another law, policy or standard took the place of the one cited, as a correction of it does too. */
        | "norm_superseded"
        /** The obligation was revised since. */
        | "obligation_revised"
        /** The obligation was withdrawn. */
        | "obligation_withdrawn"
        /** The occurrence of the obligation stands otherwise than when it was cited, as one overdue that was then met. */
        | "occurrence_moved"
        /** An input of the calculation changed, by papers that the call may see. */
        | "calculation_stale"
        /** The connection no longer derives. */
        | "underived"
        /** The acceptance of another team's finding is no longer in force. */
        | "acceptance_ended"
        /** A member flagged an issue in another team's case, and the flag is open. It is told only where the call may
         *  see a leg that cites that case's edition; to any other the flag is not there, standing or closed. */
        // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
        | "flagged";
    }
  /** The question it rests on reads weaker on an axis than when the leg was cited, and no cause by which it may read so
   *  stands on that question which is newer than the last act of a member there on its basis, its conclusion or a
   *  cause. Until then what moved beneath that question is its own to look at first. A cause whose date isn't known
   *  counts as newer until it is closed.
   *
   *  The causes by which it may read so are those that leave a leg counting for nothing, undetermined or as something
   *  reads now: `set_aside`, `reopened`, `concluded_anew`, `out_of_use`, `gone`, `account_withdrawn`,
   *  `acceptance_ended`, `obligation_revised`, `obligation_withdrawn`,
   *  `occurrence_moved`, `underived`, and `rests_on_weaker` itself; and those that may move a grade read through the
   *  thing: `source_moved`, `annotated`, `date_moved` and `participant_corrected`. They count whether or not the call
   *  may see them, so that this is told to all alike. No other counts, since each leaves the leg as it was cited,
   *  frozen or computed, or tells of something else than a strength. */
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:byg757 — A cascade goes one hop
  | {
      readonly why: "rests_on_weaker";
      readonly axis: Axis;
      readonly cited: AsData<FrozenStrength[Axis]>;
      readonly now: AsData<FrozenStrength[Axis]>;
    }
  /** A published case it cites, the team's own or another's, has a later edition, which `latest` names. */
  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  | { readonly why: "later_edition"; readonly cited: number; readonly latest: number }
  /** The edition cited was withdrawn. */
  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  | { readonly why: "edition_withdrawn"; readonly cited: number }
  /** The record flagged the question for something that is none of the other causes: another edition of a case it cites
   *  moved, what moved was under a leg withdrawn since, or it has gone back since. It is told so that a member can
   *  close it, since nothing else clears the record's flag; only where the call may see what it happened to; and of the
   *  question alone, so `causesOn` leaves it out. */
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  | { readonly why: "record_flagged"; readonly event: Pick<FlagEvent, "cause" | "source" | "edition"> }
  /** A side of a conflict that it rests on was found wrong: in which conflict, by whom and why, `null` where those
   *  words were expunged; or, where a member's own session may not see the other side, only that it was, with the
   *  project of theirs that is told of it. */
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | { readonly why: "found_wrong"; readonly candidate: CandidateId; readonly by: Actor; readonly reason: string | null }
  | { readonly why: "found_wrong_unseen"; readonly project: Id<string> }
  /** The finding is published, and its strength on an axis now reads weaker than the edition froze it. Both are
   *  named, and neither is altered. This and the conflicts below are told of the newest edition of each case that has
   *  the finding, unless it was withdrawn. */
  // canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
  | {
      readonly why: "weakened";
      readonly edition: EditionRef;
      readonly axis: Axis;
      readonly frozen: AsData<FrozenStrength[Axis]>;
      readonly now: AsData<FrozenStrength[Axis]>;
    }
  /** The finding is published, and what somebody outside answered to that edition contests it, by the word of the
   *  member who filed it: which filing. It stands while the filing is marked as contesting, and only where the call may
   *  see the filing; to any other such a cause is not there, standing or closed. */
  // canon:3r4djs — How responses are found and placed after publication
  | { readonly why: "contested"; readonly edition: EditionRef; readonly filing: FilingId }
  /** The finding is published, and a conflict was found since that neither the edition nor an entry of its case's
   *  docket discloses (`undisclosedOf` of `slice/docket-signing`): which, where the call may see both sides; or, where
   *  it may not see the other, only that there is one, with the project of theirs that rests on this side. */
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | { readonly why: "conflict_found"; readonly edition: EditionRef; readonly candidate: CandidateId }
  | { readonly why: "conflict_found_unseen"; readonly edition: EditionRef; readonly project: Id<string> }
);
/** Why a cause stands, as its code alone. The two that end in `_unseen` are told as `slice/contradiction` tells
 *  them: to the session of a member taking part in the project named, and to nobody else, the assistant included. To
 *  any other call such a cause is not there, standing or closed. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:m3nb22 — A count is a disclosure
export type CauseCode = Cause["why"];

/** A cause a member closed: with who, when and what they noted. It stays closed until what it is about moves again. It
 *  is told only to a call that would be told of every cause which that re-evaluation closed, had they stood, since the
 *  note may speak of them all. That a calculation went stale is so told to whoever closed it, and to whoever sees now
 *  all that it was marked by on that day (`markedStale` of `substrate/analysis`), though it reads as before again; and
 *  that a duty moved, or is none any more, to whoever closed it and to whoever is told of that change of it
 *  (`transitionsFor` of `substrate/obligations`). That an event's date moved, a participant was corrected or an act was
 *  done on a question is told, of those who see what it happened to, to whoever closed it and to whoever is told of that
 *  move (`flagMovesSeen` of `slice/question-reading`). Words of a member's in a cause, as why a side was found wrong, are read
 *  where they are kept at each reading, so that once expunged they are here no more. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type CauseClosed = {
  readonly cause: Cause;
  readonly by: Actor;
  readonly at: Instant;
  readonly note: Written;
};
/** Something that could not be read, so that whether it moved is undetermined: what a leg names, with the leg; or, of a
 *  published finding, what was found or answered since its edition, with the edition. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export type Unread = { readonly leg: LegKey; readonly target: AsData<LegTarget> } | { readonly edition: EditionRef };
/** What is to be looked at again in one question: the causes that stand, the newest first; and what could not be read.
 *  With both empty, everything the call may see was read, and none of the causes here stands. That says nothing of a
 *  cited passage that a newer copy or a new reading of its document changed or lost: `slice/citing` tells of those, and
 *  whoever says from this that a finding is unaffected asks it too. A cause reached only through what the call may not
 *  see, a later norm it may not see among them, is left out, unsaid. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:zj8j2j — The obligation is derived on read from facts about the target
export type Reevaluation = {
  readonly question: QuestionId;
  readonly causes: readonly Cause[];
  readonly unread: readonly Unread[];
};

/** Takes a question that was not divided, and answers what of it is to be looked at again, worked out now from what
 *  each of its legs names, one step down and no further; and the causes closed, newest first, at most 200. It covers
 *  the live basis and every accepted version. It changes nothing. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:d2jny2 — Re-evaluate findings when what they rest on changes
export const reevaluationOf: Op<
  { readonly question: string },
  Reevaluation & { readonly closed: readonly CauseClosed[] },
  ArgumentsMalformed | QuestionUnknown | QuestionDivided,
  "look"
> = reevaluationOfImpl;
/** Takes a project whose drawings are asked for, or `null` for any, a position (or `null`) and a limit, and answers the
 *  findings with a cause that stands or something unread, the newest move first. A finding here is a question concluded
 *  on its own, one published, or one that a project whose thinking the call may read has concluded on. A project named
 *  whose thinking it may not read is refused, never answered as one where nothing moved.
 *
 *  `asOf` is as of when the answer is whole: the earliest time at which any finding the call may see was last looked at
 *  whole in its turn, once a day, so that it tells nobody that one was looked at for what they may not see; now where it
 *  may see none, and `null` while one was not looked at yet. What a feed tells of (the table of causes) is here sooner,
 *  for the 200 findings that something moved under latest and as each of the others is looked at. So an empty answer says
 *  that nothing had moved then, and no more. One that moved for the call since the last look at it, and is none of these
 *  200, may come at the end. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const reevaluations: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Reevaluation> & { readonly asOf: Instant | null },
  ArgumentsMalformed | ProjectAbsent | NotAParticipant | NotJoined | PositionMalformed,
  "look"
> = reevaluationsImpl;
/** Takes the id of anything a leg may rest on, a position (or `null`) and a limit, and answers the questions that
 *  rest on it, each with the causes that come from it alone: which findings its moves reach, and how. What rests on it
 *  is asked at each reading of `slice/question-reading` (`restingOn`), and never taken from what the consumer keeps, so
 *  that an empty answer says that no question the call may see rests on it now, in a copy just put back too. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const reachedFrom: Op<
  { readonly target: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Reevaluation>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = reachedFromImpl;

/** A cause named does not stand on the question: it never did, it was closed, what it is about moved again since, or
 *  the call may not see it. A fact names each `cause`. */
export type CauseUnknown = "cause_unknown";
/** Takes a question, the causes the member looked at, at least one, and what they found, and records it as their
 *  re-evaluation: each cause is closed for the team until what it is about moves again. It moves nothing else: no leg
 *  is pointed elsewhere, no strength changes and no conclusion is withdrawn; where one should, the member does that by
 *  its own act. The record's own flag on the question is cleared with it once every event under the flag is a cause
 *  that was closed, those the member may not see among them; while one is not, theirs are closed and the flag stands
 *  for whoever sees that one, as it does where another event came meanwhile. An event withheld from everybody, since
 *  everything it happened to was purged, holds no flag back, and is told to nobody; one that is an act on another
 *  question, of which only what that act was on was purged, from the next look of `reevaluation-moves`, for which a
 *  purge wakes it. Any contributing member who sees the question may. Rung: reasoned. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const recordReevaluation: Op<
  { readonly question: string; readonly causes: readonly string[]; readonly note: Wording },
  { readonly closed: readonly CauseId[] },
  ActRefused | QuestionUnknown | QuestionDivided | CauseUnknown | TextMalformed,
  "authored"
> = recordReevaluationImpl;

// ---- what members are told ----

/** What an item about a finding to be looked at again says: which cause stands; or that one has stood for
 *  `UNJUDGED_DAYS` with nobody recording that they looked. Every code comes with `causes`, how many stand for the
 *  reader; one on an edition cited, with its number as `cited`, and the later one's as `latest`; `nobody_looked`, with
 *  `days`, which is `UNJUDGED_DAYS`. */
export type FindingMovedCode = CauseCode | "nobody_looked";
/** After how many days a cause nobody closed says that nobody has looked: from when it moved, or, where that isn't
 *  known, from when the consumer first met it. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export const UNJUDGED_DAYS: 30 = UNJUDGED_DAYSImpl;

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only
 *  what whoever reads it may see.
 *
 *  *A finding to be looked at again*, a Noticed item, one for each finding with every cause as an instance, so that ten
 *  moves are one item: to whoever is told of finds on the question (`slice/steps`' `toldOfFinds`), and to the member
 *  who concluded it on its own, or, where nobody has, asked it; to every member who sees it once that one has left. Its
 *  door is `recordReevaluation`. No project sets it aside, since only a recorded re-evaluation clears it; each member
 *  may mute it.
 *
 *  *A published finding to be looked at again*, a Noticed item to the owners of the project that published it, and to
 *  nobody else: it now reads weaker, a conflict was found since, or something it rests on moved. The edition stays as
 *  it was signed. The same door. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:92rbqw — A flag older than the policy age is a surfaced finding
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const REEVALUATION_ITEMS: readonly [
  findingMoved: ItemKind<FindingMovedCode>,
  publishedMoved: ItemKind<FindingMovedCode>,
] = REEVALUATION_ITEMSImpl;

// ---- every note kept, and removing what may not be held ----

/** What a member wrote as they recorded a re-evaluation: the words, with the act that wrote them; by whom and when. */
export type ReevaluationWordsKept = { readonly written: Written; readonly by: Actor; readonly at: Instant };

/** Takes a question, a position (or `null`) and a limit, and answers the note of every re-evaluation recorded on it,
 *  newest first, one that closed a cause which the call may not be told of left out, unsaid. By it whoever finds words
 *  that may not be held names the act to expunge. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const reevaluationWords: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<ReevaluationWordsKept>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = reevaluationWordsImpl;

/** Takes the acts whose notes are to go, or else the id of something purged; the ground; and why; and removes those
 *  words for good wherever they show, leaving that the act was done, by whom and when, and a tombstone. The causes it
 *  closed stay closed. While any litigation hold stands in the team the confidential ground waits, since a question
 *  belongs to no project, and the other three go on. It asks for the password. The reason is kept where nothing can cut
 *  it later, so one that begins with a web address is `text_malformed`. Rung: terminal; it can never be undone.
 *
 *  By something purged goes the note of every re-evaluation that closed a cause reached through it, which is withheld
 *  from every member since. Nobody can be shown one, so the thing is named instead, and any contributing member may,
 *  whoever could see the notes before. It reaches no note on causes of what is still held alone. The answer is
 *  `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the call or names
 *  nothing: that there was nothing there, or that a hold keeps the words, is not told, and where nothing was removed no
 *  tombstone is left. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromReevaluations: Op<
  {
    readonly what: { readonly acts: readonly string[] } | { readonly purged: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true | "not_said" },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromReevaluationsImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context, a question and one of its versions, or `null` for its live basis, and
 *  returns what of that alone is to be looked at again, as `reevaluationOf` answers it. It is for
 *  `slice/project-stances`, which keeps a project's stance on one version, and for whoever prepares a case or acts on a
 *  finding. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const causesOn: (
  reevaluating: Reevaluating,
  ctx: CallContext,
  question: Id<string>,
  version: string | null,
) => Promise<Outcome<Reevaluation, QuestionUnknown | QuestionDivided>> = causesOnImpl;

/** Takes the handle, the call's context and any questions, and returns of each, in their order, what `causesOn` answers of
 *  its live basis, `null` where it refuses. It is for a list, which asks for a page at once: one reading serves them
 *  all, so that what several rest on is read once, and it takes as long as their legs are many. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const causesOnEach: (
  reevaluating: Reevaluating,
  ctx: CallContext,
  questions: readonly Id<string>[],
) => Promise<readonly (Reevaluation | null)[]> = causesOnEachImpl;

/** Takes the handle, the scheduler's context and any questions, and returns of each, in their order, the ids of the
 *  causes that stand on its live basis, whoever may be told of them: a side found wrong by both ids, that for who sees
 *  both sides and that for who sees one. It is for a package that names a finding, to know what stood by then. A flag on
 *  another team's edition isn't among them, since the scheduler is told of none; nor is that a calculation went stale to
 *  some from another day than to the scheduler, which `Cause.since` tells them. Internal: it applies no sight. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const causesStanding: (
  reevaluating: Reevaluating,
  ctx: CallContext,
  questions: readonly Id<string>[],
) => Promise<readonly (readonly CauseId[])[]> = causesStandingImpl;

/** A position in the feeds below. Positions only increase. */
export type ReevaluationPosition = Branded<number, "ReevaluationPosition">;

/** Something that happened here on a question: something under it moved, as the consumer met it; or a member looked at
 *  it again. With by whom, `null` for the system, and when. */
export type ReevaluationChanged = {
  readonly position: ReevaluationPosition;
  readonly did: "finding_moved" | "reevaluated";
  readonly question: QuestionId;
  readonly by: Actor | null;
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order: for `slice/project-stances`, since a project's stance may rest on what moved, and for a check held over a
 *  finding. Internal: it applies no sight, and says of no change what moved, so whoever tells of one asks `causesOn` in
 *  the reader's own call. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const reevaluationChangedAfter: (
  reevaluating: Reevaluating,
  after: ReevaluationPosition | null,
  limit: number,
) => { readonly changes: readonly ReevaluationChanged[]; readonly next: ReevaluationPosition | null } =
  reevaluationChangedAfterImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which
 *  tells the hold's placer and the administrators: what an expunged document left among them. `over` is what the hold
 *  was asked of, by which its placers are found: `null`, any hold in the team. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const reevaluationExpungedUnderHold: (
  reevaluating: Reevaluating,
  after: ReevaluationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ReevaluationPosition;
    readonly over: null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ReevaluationPosition | null;
} = reevaluationExpungedUnderHoldImpl;
