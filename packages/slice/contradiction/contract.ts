// The contract of `slice/contradiction`: where the record disagrees with itself. Two assertions worth comparing are
// brought together; whether they conflict is judged, by a member or as the machine's proposal; what may conflict is
// shown with both sides in the record's own words and marked wherever either side is shown; a member says how the two
// differ, that one is wrong, or takes the conflict up as a question; and what a case must disclose of one is answered.
//
// Two assertions are a pair until somebody judges them, and a candidate from then on. A candidate is a lead, which may
// be dismissed; a duty, which leaves only by resolution; or, between two projects' conclusions, plurality. Its weight,
// its state and every mark it puts on a side are worked out at each reading from what was judged and done, and none is
// written on a side. No act here edits, grades or removes what either side is.
//
// The question a candidate becomes is `slice/inquiry`'s, and its legs and its conclusion `slice/citing`'s. A notice to
// those whose finding rests on a side marked stale, and to the project of a published finding, is
// `slice/understanding`'s, from the feed here. A determination on an obligation against an act is
// `slice/determinations`'. Aspirations are never compared. It lives in the meaning scope.
//
// A pair or a candidate is answered only to a call that may see both sides; to any other it answers exactly as one that
// does not exist, and is left out of every list and count. There is one exception: a project is told of a conflict on
// its own side with a record its member may not see, and of the other side nothing (`unseenConflicts`, the marks
// `unseen` and `found_wrong_unseen`, and `conflictsToDisclose` for whoever publishes). A member's own private matter is
// a hidden project like any other here. What a run over a hidden project judged is that project's alone until a member
// acts on it (`proposeJudgment`).

import type { DateTime } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { ContestedReader } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type {
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { FalsifierMalformed, FalsifierUnaccounted } from "@civicsmith/slice-basis";
import type {
  Citing,
  ClaimMissing,
  HunchUncleared,
  QuestionOpener,
  VersionLegless,
  VersionNotAccepted,
} from "@civicsmith/slice-citing";
import type {
  Contents,
  NotCitableNow,
  ObservationWithdrawn,
  PieceAsked,
  PieceNamed,
  PlaceRefused,
  WordsAbsent,
} from "@civicsmith/slice-content";
import type {
  ConclusionMade,
  ConclusionStands,
  Inquiries,
  LegKey,
  PersonUnacknowledged,
  QuestionAside,
  QuestionDivided,
  QuestionId,
  QuestionMoved,
  QuestionOver,
  QuestionState,
  QuestionUnknown,
  Seen,
  SubjectAsked,
  SubjectUnknown,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type { LegUncitable, QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { ReconcileDimension } from "@civicsmith/substrate-money-sums";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { DatedFactKind } from "@civicsmith/substrate-time";
import {
  askForJudgments as askForJudgmentsImpl,
  askForRespects as askForRespectsImpl,
  askToResolve as askToResolveImpl,
  CONTRADICTION_PACKAGE as CONTRADICTION_PACKAGEImpl,
  CONTRADICTION_WORK as CONTRADICTION_WORKImpl,
  candidateHistory as candidateHistoryImpl,
  candidates as candidatesImpl,
  concludeCandidate as concludeCandidateImpl,
  conflictResponses as conflictResponsesImpl,
  contradictionQuestion as contradictionQuestionImpl,
  dismissLead as dismissLeadImpl,
  exploreRespect as exploreRespectImpl,
  expungeFromCandidate as expungeFromCandidateImpl,
  flagCandidate as flagCandidateImpl,
  howJudgmentsFared as howJudgmentsFaredImpl,
  JUDGMENT_WORK as JUDGMENT_WORKImpl,
  marksOn as marksOnImpl,
  openRecommendations as openRecommendationsImpl,
  pairsToCompare as pairsToCompareImpl,
  pairsToJudge as pairsToJudgeImpl,
  proposeJudgment as proposeJudgmentImpl,
  RECOMMENDATION_WORK as RECOMMENDATION_WORKImpl,
  readCandidate as readCandidateImpl,
  recommendRespects as recommendRespectsImpl,
  reopenCandidate as reopenCandidateImpl,
  respondToConflict as respondToConflictImpl,
  sayHowTheyDiffer as sayHowTheyDifferImpl,
  sayNoDifference as sayNoDifferenceImpl,
  sayOneIsWrong as sayOneIsWrongImpl,
  setAsideRecommendation as setAsideRecommendationImpl,
  takeUpCandidate as takeUpCandidateImpl,
  unseenConflicts as unseenConflictsImpl,
} from "./src/declare.ts";
import {
  conflictsToDisclose as conflictsToDiscloseImpl,
  contestedReader as contestedReaderImpl,
} from "./src/disclosing.ts";
import { contradictionsExpungedUnderHold as contradictionsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  contradictionsChangedAfter as contradictionsChangedAfterImpl,
  restingReader as restingReaderImpl,
} from "./src/handle.ts";
import { CANDIDATE_ID as CANDIDATE_IDImpl } from "./src/ids.ts";
import { MACHINE_INSTRUCTIONS as MACHINE_INSTRUCTIONSImpl } from "./src/instructions.ts";
import { CONTRADICTION_ITEMS as CONTRADICTION_ITEMSImpl } from "./src/items.ts";
import {
  CONTRADICTION_PAGE_MAX as CONTRADICTION_PAGE_MAXImpl,
  FALSE_CONFLICTS_MAX as FALSE_CONFLICTS_MAXImpl,
  MARKED_MAX as MARKED_MAXImpl,
  PAIRS_MAX as PAIRS_MAXImpl,
  RESPECTS_NAMED_MIN as RESPECTS_NAMED_MINImpl,
  TEXT_MAX as TEXT_MAXImpl,
} from "./src/limits.ts";
import { tensionsOn as tensionsOnImpl } from "./src/marks.ts";
import { registerMeasured as registerMeasuredImpl } from "./src/measured.ts";
import { contradictionOf as contradictionOfImpl } from "./src/questions.ts";
import {
  CONTRADICTION_READINGS as CONTRADICTION_READINGSImpl,
  CONTRADICTION_REBUILD as CONTRADICTION_REBUILDImpl,
} from "./src/readings.ts";
import { RESPECTS as RESPECTSImpl } from "./src/respects.ts";
import { KEYS_AWAITING_TEST as KEYS_AWAITING_TESTImpl, PAIRING_KEYS as PAIRING_KEYSImpl } from "./src/sides.ts";
import { startContradiction as startContradictionImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. The tables hold the candidates, what was done on each, the recommendations, what projects asked and
 *  answered, all only added to; and, to form pairs from, which assertions are held and what joins them, which can be
 *  worked out again. No table holds a copy of what a side says: a quoted part is kept as its place in the side. */
// canon:y69pab — A candidate is append-only
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const CONTRADICTION_PACKAGE: PackageDeclaration<MeaningScope> = CONTRADICTION_PACKAGEImpl;
/** What this package's rows name, for an export. The run a candidate came from is exported to administrators only,
 *  and what pairs are formed from as its rule. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_READINGS: OwnerReadings = CONTRADICTION_READINGSImpl;
/** What is done over this package's tables once a team's copy is put back: nothing, since how far each feed was read
 *  never leaves, so that `contradiction-sides` works out what pairs are formed from again from the feeds' start. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_REBUILD: OwnerRebuild = CONTRADICTION_REBUILDImpl;

/** A candidate's id kind: prefix `CTD`, opaque and drawn at random, so that an id told to a project that sees one
 *  side says nothing of the other. */
// canon:a7ncz0 — The id grammar
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export const CANDIDATE_ID: IdKind<"CTD"> = CANDIDATE_IDImpl;
/** A candidate's id. */
// canon:pxfcfh — Candidate
export type CandidateId = Id<"CTD">;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Contradictions = Branded<object, "Contradictions">;

/** Answers whether a project is a member's own private matter: hidden, and joined by nobody but its creator, ever.
 *  It asks no caller, and whoever holds it tells the answer to nobody who cannot see the project. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export type OwnMatterReader = (project: Id<string>) => boolean;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound
 *  with `CONTRADICTION_WORK`, items, bound with `CONTRADICTION_ITEMS`, and the registry of dimensions; its hold on
 *  the questions it opens and concludes; the handles of the packages whose records a side is, and of withholding,
 *  which tells of a document expunged; authority's readers, with whether a project is hidden and whether it is a
 *  member's own matter; the kinds of lawful demand; the scheduler's own context, admitted by the composition root once
 *  the whole Durable Object is started; the clock and the randomness. That context sees the whole record, so that where
 *  a conflict stands is the same whoever is told of it; nothing is written under it, and what is read under it is shown
 *  to nobody who may not see it. What a document is called and the dates it states are read through ops alone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContradictionStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly dimension: DimensionHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly money: Money;
  readonly norms: Norms;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly ownMatter: OwnMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with the record the resolver of its ids; registers its dimension, its
 *  producer of items and its consumer; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, which then gives `contestedReader` to `intake/review` and `restingReader` to
 *  `intake/withholding`. Every op that looks admits a member's session and the assistant, but for `unseenConflicts` and
 *  `conflictResponses`, which a session alone may call; both that propose admit the two; every authored op admits a
 *  session of a member who holds contribute; and none admits a caller with no credential.
 *
 *  **Dimension.** Its one relationship kind is `in_tension_with`, derived: it joins what the two sides are of (a
 *  question, a document, a norm, a money fact) for each candidate the call may see that is not dismissed and both of
 *  whose sides are held, but one between two conclusions on one question, which has one end. Its grade is
 *  undetermined, whoever raised it: that two things may conflict establishes nothing, and nothing rests on it.
 *
 *  **Consumer.** `contradiction-sides` keeps what pairs are formed from in step with what is held, in bounded
 *  batches, by the feeds of the packages the sides are of, keeping its own position in each and doing its work
 *  before it marks it done; and it puts in the feed here each candidate whose side came to be held no longer, or is
 *  held again, or which stands otherwise than was told, as where what showed a difference was reopened or withdrawn;
 *  once a day for what a passage, a rule or an amount is of, and for what was purged, whose owners tell of no such
 *  change. It wants no wake with nothing to do.
 *
 *  **A document expunged** (`intake/withholding`'s `documentsGone`): the consumer removes, on its ground and in the name of
 *  the member who expunged it, every candidate a side of which is a passage of it, an amount read from it or a rule whose
 *  words are its, with every reason, quotation, recommendation, asking and response on it, since any may repeat it; and
 *  it from what shows a difference, leaving a tombstone for each table. From the moment the document is gone nobody is
 *  answered any of it. Where it was confidential and a litigation hold stands by then, the removal waits for the hold's
 *  release. A document only withdrawn from use removes nothing: its candidates stay, the side held no longer. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const startContradiction: (
  start: ContradictionStart,
) => Outcome<
  Contradictions,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startContradictionImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const CONTRADICTION_PAGE_MAX: 50 = CONTRADICTION_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more
 *  that the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type ContradictionPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";
/** A text is blank, longer than its bound, on more than one line, or not one a document can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** The longest texts, in characters: a reason; how two sides differ; what is said of one side; a question's words;
 *  what a project says as it asks; a response. */
export const TEXT_MAX: {
  readonly reason: 2000;
  readonly explanation: 2000;
  readonly said: 200;
  readonly question: 500;
  readonly asking: 500;
  readonly response: 2000;
} = TEXT_MAXImpl;

// ---- the two sides ----

/** One side of a pair or a candidate, named so that it is the same words whenever it is read. What the team holds:
 *  the claim of an accepted version of a question, or the claim a project concluded on, at the version it stood on.
 *  What a source says: a passage of a document or of a member's account; what a law, a policy or another norm says
 *  at one of its portions; or an amount as a money fact records it. Nothing else is ever a side: no version that is
 *  not accepted, no words of a conclusion beside its claim, no note, no hypothesis, no aspiration, and no reading of
 *  a document that a machine wrote. */
// canon:sgy3p3 — Two kinds of assertion are compared: what the team holds and what a source says
// canon:7mtpmt — What is never compared
// canon:yhmvfc — A contradiction between aspirations is a different construct, and its rule is never carried over to claims
// canon:y69pab — A candidate is append-only
export type Side =
  | { readonly claim: { readonly question: QuestionId; readonly version: string } }
  | {
      readonly conclusion: {
        readonly question: QuestionId;
        readonly project: Id<string>;
        readonly version: string;
        readonly digest: Sha256Hex;
      };
    }
  | { readonly passage: PieceNamed }
  | { readonly rule: { readonly norm: NormId; readonly portion: PortionPath } }
  | { readonly amount: MoneyFactId };
/** A side as an op is given it, unchecked. A project's conclusion is asked for as it stands. */
export type SideAsked =
  | { readonly claim: { readonly question: string; readonly version: string } }
  | { readonly conclusion: { readonly question: string; readonly project: string } }
  | { readonly passage: PieceAsked }
  | { readonly rule: { readonly norm: string; readonly portion: string } }
  | { readonly amount: string };
/** Which of the two. Which side is `a` says nothing of either. */
export type SideName = "a" | "b";

/** No such side is held to be compared, or the call may not see it; the two answer alike. What is not held: a version
 *  that is not accepted or states no claim; a conclusion its project no longer stands on; an observation withdrawn; a
 *  document taken out of use; a norm held no longer; a money fact withdrawn. A version hidden from its question's list
 *  is held as before, since that is a matter of display alone. The items name each. */
// canon:7mtpmt — What is never compared
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export type SideUnknown = "side_unknown";
/** The two are one thing said once: the same side; a claim and a conclusion that stands on that version; two claims or
 *  conclusions in the same words; two passages of which one lies inside the other; an amount and the passage it was
 *  read from; or a rule and a passage of the text of its portion. Two passages that only overlap are two. */
// canon:qbpers — A contradiction is conditional: two assertions conflict only if they cannot both hold in the same respect
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
export type SidesOne = "sides_one";

/** Why something is not stated: nothing states it; the document holds several and none is marked as its own; or its
 *  text or profile has not been read. It is never guessed, and never taken from when the document was captured. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:8ghvb1 — Undetermined is a first-class answer
export type Unstated = { readonly undetermined: "not_stated" | "several" | "not_read" };

/** A side as a member meets it: the side; its words exactly as held, `null` with why where they cannot be given, and
 *  whether more stands there than was read, or may (`readInPart`), so that no such side is said to be empty or to
 *  agree; what the document it is in is called, and which it is, `null` for what is in none; the date the document
 *  states of itself, with what that date is of; the kind of document; and who holds it, for a claim or a conclusion,
 *  the member who concluded or wrote the version. Of a conclusion the project is named only here, to a call that may
 *  read its thinking. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export type SideShown = {
  readonly side: AsData<Side>;
  readonly words: string | null;
  readonly wordsAbsent: WordsAbsent | null;
  readonly readInPart: boolean;
  readonly document: { readonly id: Id<string>; readonly title: string | null } | null;
  readonly date: { readonly value: AsData<DateTime>; readonly of: DatedFactKind } | Unstated | null;
  readonly kind: { readonly value: string } | Unstated | null;
  readonly by: Actor | null;
};

// ---- pairing ----

/** Why two assertions were put side by side, a closed list to which a key is added and none is widened.
 *  - `opposite_roles`: two passages or rules one question rests on, one supporting its claim and one cutting against
 *    it.
 *  - `same_subject`: the claims of two questions tied to one person, body, office, place or other entry.
 *  - `same_passage`: the claims of two questions, each resting on one passage.
 *  - `same_entity`: two cited passages of two documents that both concern one entity, each by a resolution that is
 *    established, where the documents state that they are of different kinds or of different dates.
 *  - `same_question`: two projects' conclusions on one question, whose claims differ in their words.
 *  - `same_payment`: two money facts with the same payer and payee, of the same kind, phase and stage, in periods
 *    that overlap, whose amounts reconciling does not find consistent. */
// canon:2kffvd — Pairing and judging are separate
// canon:1b32rr — Pairing keys are added, never tuned
// canon:sgy3p3 — Two kinds of assertion are compared: what the team holds and what a source says
// canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export type PairingKey =
  "opposite_roles" | "same_subject" | "same_passage" | "same_entity" | "same_question" | "same_payment";
/** Every key, in the order they are run. */
// canon:1b32rr — Pairing keys are added, never tuned
export const PAIRING_KEYS: readonly PairingKey[] = PAIRING_KEYSImpl;
/** The keys whose pairs are formed and counted and are shown to nobody, until the test the machine's judgment must
 *  pass holds cases of that key: at first `same_question` and `same_payment`. A member may set such a pair side by
 *  side themselves meanwhile (`flagCandidate`). */
// canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export const KEYS_AWAITING_TEST: readonly PairingKey[] = KEYS_AWAITING_TESTImpl;

/** The most pairs one key forms for one asking. */
// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
export const PAIRS_MAX: 50 = PAIRS_MAXImpl;

/** What a key joined two sides by: the key; the question, entity or passage it joined them through; and, where the key
 *  is `opposite_roles`, the role of each side on that question, `null` for any other key. It is all that whoever
 *  judges them is shown beside the sides, and a member is shown it too. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
export type JoinedBy = {
  readonly key: PairingKey;
  readonly through:
    | { readonly question: QuestionId }
    | { readonly entity: EntityId }
    | { readonly passage: PieceNamed };
  readonly roles: { readonly a: SideRole; readonly b: SideRole } | null;
};
/** What a passage or a rule does for the claim of the question it is a leg of. */
export type SideRole = "supports" | "cuts_against";

/** A judgment that two assertions are no conflict: which; who gave it, the machine or a member by name; why; when;
 *  whether more stood at the place of a side then than was read, or may have (`readInPart`), so that it says nothing
 *  of the rest; and the id by which its words may be expunged, which no other op answers to. It is told here, beside
 *  the pair, and never as a conflict. One given on text read in part settles nothing: the pair is still to be judged,
 *  and once all of it is read a judgment given then stands before it. A member who thinks otherwise says so with
 *  `flagCandidate`. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
// canon:xx89t3 — Every authored act is attributed
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type JudgedNoConflict = {
  readonly judged: CandidateId;
  readonly label: "precision" | "unrelated";
  readonly by: "machine" | { readonly member: Actor };
  readonly reason: string | null;
  readonly at: Instant;
  readonly readInPart: boolean;
};

/** Two assertions put side by side, as they are held now: what joined them; the two sides; the candidate made of them
 *  already, `null` for none the call may see; and, where they were judged to be no conflict, that judgment, or
 *  `null`. */
// canon:2kffvd — Pairing and judging are separate
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
export type Pair = JoinedBy & {
  readonly a: SideShown;
  readonly b: SideShown;
  readonly candidate: CandidateId | null;
  readonly noConflict: JudgedNoConflict | null;
};

/** What one key found, worked out from what the call may see: whether it was asked to run; how many pairs it formed,
 *  at most `PAIRS_MAX`, and whether there were more; how many were not formed for want of what a document does not
 *  state, by what was wanting; how many of those formed have a side read only in part, or not at all, by whose silence
 *  nothing is said of it (`unread`); and, where none of its pairs is a candidate, why: `nothing_to_join`: the record
 *  holds nothing of the kind to bring together, which says that it is sparse there and never that it agrees;
 *  `not_formed`: only pairs that want a date or a kind; `awaiting_test`: pairs, of a key in `KEYS_AWAITING_TEST`;
 *  `not_judged`: pairs, of which some have been judged by nobody, or only on text read in part; `none_in_conflict`:
 *  pairs, each judged on all that stands at its two places, and none said to conflict; `not_run`. A call with no recognized viewer is refused before it is answered. */
// canon:6yqdpr — "No candidates" is never printed bare
// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
export type KeyReport = {
  readonly key: PairingKey;
  readonly ran: boolean;
  readonly formed: number;
  readonly truncated: boolean;
  readonly unstated: { readonly date: number; readonly kind: number; readonly order: number };
  readonly unread: number;
  readonly none:
    | "nothing_to_join"
    | "not_formed"
    | "awaiting_test"
    | "not_judged"
    | "none_in_conflict"
    | "not_run"
    | null;
};

/** What pairs or candidates are asked for: those with a side that is, or is of, a question, a document, a norm or a
 *  money fact; those with a side that is one passage; those joined through, or concerning, one entity; or those of
 *  what a project draws on. */
export type AboutAsked =
  | { readonly question: string }
  | { readonly document: string }
  | { readonly passage: PieceAsked }
  | { readonly norm: string }
  | { readonly amount: string }
  | { readonly entity: string }
  | { readonly project: string };
/** What was asked about is not held, or the call may not see it; a project answers so to a call that may not read
 *  its thinking. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AboutUnknown = "about_unknown";

/** Takes the keys to run (`null` for every one) and what the pairs must be of (`null` for the whole record), and
 *  answers the pairs, by key, with a report of every key. The same record and the same sight give the same pairs. It
 *  judges none of them, and no answer tells that something was not compared because the call may not see it. It may
 *  lag what is held by a moment, and has the same form while it does. */
// canon:2kffvd — Pairing and judging are separate
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
// canon:6yqdpr — "No candidates" is never printed bare
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export const pairsToCompare: Op<
  { readonly keys: readonly PairingKey[] | null; readonly about: AboutAsked | null },
  { readonly pairs: readonly Pair[]; readonly keys: readonly KeyReport[] },
  ArgumentsMalformed | AboutUnknown,
  "look"
> = pairsToCompareImpl;

// ---- judging a pair ----

/** What a judgment says of a pair, a closed list. `world`: the sources say what cannot both be so, or the team's
 *  claim and a source do. `record`: two things the team holds cannot both be so. `precision`: one fact at two
 *  precisions, which is no conflict. `unrelated`: they are not about the same matter. `undetermined`: it cannot be
 *  told, and that is never forced into one of the others. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
// canon:wb1wff — The two real cases share a detector, never an obligation
export type JudgmentLabel = "world" | "record" | "precision" | "unrelated" | "undetermined";

/** A pair as whoever judges it is shown it, and nothing more: the key, both sides' words, the date and the kind of
 *  each one's document, and the role of each where the key is `opposite_roles`; and what the key joined them
 *  through, in words: the question asked, the entity's name or the passage both rest on, `null` where its words can't
 *  be given; and `throughInPart` says that more stands at that passage's place than was read, or may. */
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
// canon:8ghvb1 — Undetermined is a first-class answer
export type PairToJudge = {
  readonly key: PairingKey;
  readonly a: JudgedSide;
  readonly b: JudgedSide;
  readonly through: string | null;
  readonly throughInPart?: true;
};
/** One side of it. What is not stated is left out, and never filled; and `inPart` says that more stands at its place
 *  than was read, or may, so that its silence says nothing. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export type JudgedSide = {
  readonly side: SideAsked;
  readonly words: string;
  readonly date?: string;
  readonly kind?: string;
  readonly role?: SideRole;
  readonly inPart?: true;
};

/** A pair named: its key and its two sides, in either order. */
export type PairAsked = { readonly key: PairingKey; readonly a: SideAsked; readonly b: SideAsked };
/** The key does not form that pair for the call now: a side is held no longer, or is not the call's to see, or
 *  nothing of that key joins the two, or the key awaits its test; or no words of a side can be given, as where nobody
 *  read what stands there, so that there is nothing to judge it by. Which it was is not told, and the items name
 *  nothing. */
// canon:y69pab — A candidate is append-only
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
export type PairUnformed = "pair_unformed";
/** More pairs than `PAIRS_MAX`, or none. */
export type PairsOver = "pairs_over";

/** Takes pairs, and answers each as it is to be judged, or `null` for one not formed for the call, or a side of which
 *  has no words that can be given. It is the one read that a judgment is made from. */
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
export const pairsToJudge: Op<
  { readonly pairs: readonly PairAsked[] },
  readonly (PairToJudge | null)[],
  ArgumentsMalformed | PairsOver,
  "look"
> = pairsToJudgeImpl;

/** What the machine is told when it judges pairs, and when it recommends in which respects two sides may differ:
 *  each text, and its digest. It is sent word for word: a result measured under another text measures another judge. */
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
export const MACHINE_INSTRUCTIONS: {
  readonly judgment: { readonly text: string; readonly digest: Sha256Hex };
  readonly recommendation: { readonly text: string; readonly digest: Sha256Hex };
} = MACHINE_INSTRUCTIONSImpl;

/** A judgment of one pair, as it is proposed: the pair; the label; the words of each side it goes by, word for word;
 *  and one sentence of reason. It says nothing of cause, of which side is wrong, or of what should be done. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:rdd7cd — The judgment never assigns cause, edits a side, grades or closes anything
export type JudgmentProposal = {
  readonly pair: PairAsked;
  readonly label: JudgmentLabel;
  readonly quoted: { readonly a: string; readonly b: string };
  readonly reason: string;
};

/** The label is `record`, and a side is not the team's own claim or conclusion; or it is `world`, and both are: only
 *  what the team itself asserts is a duty to put right, and there it always is. */
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
// canon:034d87 — Duty, in a contradiction
export type LabelMisplaced = "label_misplaced";
/** The words quoted are not in that side, word for word. The items name the side. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
export type QuoteAbsent = "quote_absent";
/** The AI of the run has not passed for this work, under these instructions, for this key, as `Measured` says what
 *  passing is. Nothing it sends is held, so none of it reaches a member. */
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type JudgeUntested = "judge_untested";

/** The kind of work by which pairs are judged: what is asked is the pairs, by name and never by their words. Its
 *  proposal vouches for nothing: what a candidate turns out to be is a member's later act. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:2kffvd — Pairing and judging are separate
export const JUDGMENT_WORK: WorkKind<{ readonly pairs: readonly PairAsked[] }, JudgmentProposal> = JUDGMENT_WORKImpl;

/** Takes pairs, and asks for them to be judged: the request goes to the member, who may do it or hand it to the
 *  assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForJudgments: Op<
  { readonly pairs: readonly PairAsked[] },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | PairsOver | PairUnformed | ForeignCode,
  "authored"
> = askForJudgmentsImpl;

/** Takes a judgment of one pair, and holds it as a candidate, marked as the machine's or as the member's who judged
 *  it. The candidate is what is held of the proposal, and the acts on a candidate decide it: no other act accepts
 *  one or sets it aside. Over two sides that a candidate already joins, by whichever key, nothing is written and
 *  that one is answered, with two exceptions, a member's alone: their judgment stands over one that shows nobody a
 *  conflict, and makes another beside it; and their `record` over a lead between two things the team holds makes that
 *  lead a duty, as `flagCandidate` does. When a side changes, what was judged of the two as they were stays, and the
 *  pair they make now is judged afresh. The assistant's is held only where its AI has passed the test.
 *
 *  What a run over a hidden project judged, a judgment of no conflict among it, is seen only by those who see that
 *  project as well as both sides, and marks, counts, is told of and is disclosed to nobody else, until a member does
 *  any act on it, an expunging among them, which asking for respects is not; the act says so first. From then on it is like any other. Until then everybody else is answered as if
 *  nobody had judged the two: judged or flagged by them, it is held as new, that one is everybody's, and the earlier
 *  gives way to it. */
// canon:2kffvd — Pairing and judging are separate
// canon:y69pab — A candidate is append-only
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:rdd7cd — The judgment never assigns cause, edits a side, grades or closes anything
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:034d87 — Duty, in a contradiction
export const proposeJudgment: Op<
  Proposed<JudgmentProposal>,
  ProposalHeld & { readonly candidate: CandidateId; readonly already: boolean },
  ArgumentsMalformed | CapabilityMissing | PairUnformed | LabelMisplaced | QuoteAbsent | TextMalformed | JudgeUntested,
  "propose"
> = proposeJudgmentImpl;

/** Takes two sides and why, and makes a candidate of them as the member's own: a duty where both are what the team
 *  holds, plurality where both are projects' conclusions on one question, and a lead otherwise. No key need join
 *  them, and no AI is needed. Where a candidate over the two is shown already, it is answered and nothing is
 *  written, but where it is an open lead between two things the team holds, which could not be told: then the member's
 *  word that they conflict is kept on it, with why, and it is a duty from then on. One dismissed is reopened first.
 *  Two judged to be no conflict are made a candidate beside that judgment, which stays. Rung: reasoned. */
// canon:njqjbe — Contradiction is something the system exists to find, drawn attention to and never "fixed"
// canon:qbpers — A contradiction is conditional: two assertions conflict only if they cannot both hold in the same respect
// canon:wb1wff — The two real cases share a detector, never an obligation
// canon:034d87 — Duty, in a contradiction
// canon:66rnpb — Lead, in a contradiction
// canon:kd939c — Tools are advisory, transparent and optional
export const flagCandidate: Op<
  { readonly a: SideAsked; readonly b: SideAsked; readonly reason: string },
  { readonly candidate: CandidateId; readonly already: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | SideUnknown | SidesOne | TextMalformed,
  "authored"
> = flagCandidateImpl;

// ---- whether the machine's work is measured ----

/** The most often a judge may call a pair a conflict that is none, as a share of such pairs. Zero, and provisional:
 *  it was set on a small invented corpus. */
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:nb602r — The over-strictness threshold is zero and provisional, and a corpus of real documents is the binding gap
export const FALSE_CONFLICTS_MAX: 0 = FALSE_CONFLICTS_MAXImpl;

/** The least share of pairs differing in a known respect for which an AI must have named it, for its recommendations
 *  to reach a member; `null` until that mark is set, after the first measuring run: then no AI passes, and none of its
 *  recommendations is held. A member's own are. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const RESPECTS_NAMED_MIN: number | null = RESPECTS_NAMED_MINImpl;

/** How an AI did at one kind of work here, for one key. At judging: of the pairs that are no conflict, how many it
 *  called one; and beside it always, of those that are, how many it found, since a judge that never answers passes
 *  the first. At recommending: of the pairs that differ in a known respect, for how many it named it.
 *
 *  An AI passes at judging where its false conflicts are no larger a share than `FALSE_CONFLICTS_MAX`, and at
 *  recommending where it named at least the share `RESPECTS_NAMED_MIN`. Measured over no pair at all (`of` is 0) in
 *  what decides, it passes neither. */
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export type Measured =
  | {
      readonly work: "judgment";
      readonly falseConflicts: { readonly count: number; readonly of: number };
      readonly found: { readonly count: number; readonly of: number };
    }
  | { readonly work: "recommendation"; readonly named: { readonly count: number; readonly of: number } };
/** Answers how the AI of a run did at a kind of work, for a key, under the instructions of that digest, or `null`
 *  where that was not measured or cannot be told. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export type MeasuredReader = (
  run: RunId,
  work: Measured["work"],
  instructions: Sha256Hex,
  key: PairingKey | null,
) => Measured | null;
/** A reader of what was measured is already registered. */
export type MeasuredRegistered = "measured_registered";
/** Takes the handle and the reader the package that runs the assistant offers (`slice/assistant`), and registers it;
 *  there is one. Until it is, no judgment and no recommendation of the assistant's is held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export const registerMeasured: (
  contradictions: Contradictions,
  reader: MeasuredReader,
) => Outcome<true, MeasuredRegistered> = registerMeasuredImpl;

// ---- a candidate, as it is shown ----

/** What a candidate asks of the team. `lead`: a conflict in the world, or one that could not be told; it is taken up
 *  or dismissed, and obliges nobody. One that could not be told, between two things the team holds, is a duty once a
 *  member says that they do conflict. `duty`: a conflict in what the team itself holds; it cannot be dismissed or
 *  muted, and leaves only by resolution. `plurality`: two projects' conclusions on one question, each attributed; it
 *  is a duty of both once a member finds no difference between them that lets both stand. One judged `precision` or
 *  `unrelated` has none: it is shown to nobody as a conflict, and is counted. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
export type Weight = "lead" | "duty" | "plurality";

/** Where a candidate stands, worked out at each reading. `open`: no act decides it. `explained`: a member said how the
 *  two differ and nothing shows it yet: the mark is softer and a duty stays. `taken_up`: a question that this package
 *  opened of it is at work. `resolved`: with its kind. `dismissed`: a lead alone.
 *
 *  What decides, in this order: the question, while it is open or concluded; the latest act. A question set aside or
 *  divided decides nothing, so a duty waits again. One the call may not see is passed over: to that call the candidate
 *  stands as if nobody had taken it up.
 *
 *  That a side is no longer held as it was compared changes none of this, and nothing else that happens to a side does:
 *  a duty leaves only by a member's act that resolves it. Where the team has moved on from a side, that act is one step
 *  (`sayOneIsWrong`). `CandidateShown` says which sides are held. */
// canon:y69pab — A candidate is append-only
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export type CandidateState = "open" | "explained" | "taken_up" | "resolved" | "dismissed";

/** Who raised a candidate. The machine: the label it gave, which is a proposal and is never put to a member as a
 *  verdict; and its reason, which stays the machine's, `null` once it was expunged, as a member's is. The run is told to nobody here, whatever it was over, since to
 *  leave it out for some alone would tell them that a hidden project looked. A member: who, and why. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:m3nb22 — A count is a disclosure
export type Raised = { readonly at: Instant; readonly reason: string | null; readonly quoted: AsData<Quoted> } & (
  | { readonly by: "machine"; readonly label: "world" | "record" | "undetermined" }
  | { readonly by: "member"; readonly member: Actor }
);
/** The words of each side that were gone by, as they stand there, or `null` where none were quoted or a side's words
 *  cannot be given now. */
export type Quoted = { readonly a: string; readonly b: string } | null;

/** A respect in which two assertions may differ and both be so. For any two but projects' conclusions: who or what
 *  they are of; when; how much of it; what the words mean; who looked, or how; how exactly; and, of two rules, to
 *  whom or to what each applies. For two projects' conclusions: the scope, the time, the standard gone by, the
 *  evidence taken in, or a weighing that is each project's own. That one was wrongly captured is no difference: it
 *  is that one is wrong. */
// canon:mb1ahy — Coordinate
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:pqp298 — A tension mark opens a short clarifier
export type Respect =
  | "subject"
  | "time_or_occasion"
  | "scope"
  | "meaning"
  | "observer_or_method"
  | "precision"
  | "applicability"
  | "standard"
  | "evidence"
  | "weighing";
/** The respects a member is offered for any two sides but projects' conclusions, and for two of those. */
// canon:pqp298 — A tension mark opens a short clarifier
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const RESPECTS: {
  readonly assertions: readonly Respect[];
  readonly conclusions: readonly Respect[];
} = RESPECTSImpl;

/** Something the record holds that bears on a respect: which respect; what it is; what it is on each side; whether
 *  the two are the same, `null` where that cannot be told; and what states it. It is the record's and never machine
 *  work, it is shown with its source, and it answers nothing for the member. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export type RespectFact = {
  readonly respect: Respect;
  readonly what: "document_date" | "document_kind" | "entities" | "project" | ReconcileDimension;
  readonly a: { readonly value: string; readonly from: string } | Unstated;
  readonly b: { readonly value: string; readonly from: string } | Unstated;
  readonly same: boolean | null;
};

/** What shows that two sides differ in a respect, as an op is given it: a passage; a question the team has
 *  concluded; or a fact the record fills in for that respect. */
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type EvidenceAsked =
  | { readonly passage: { readonly document: string; readonly place: JsonValue | null } }
  | { readonly question: string }
  | { readonly fact: RespectFact["what"] };
/** The same as it is kept; and, of a difference a question concluded, a leg of the version concluded on that rests on
 *  neither a passage nor a question. */
export type Evidence =
  | { readonly passage: PieceNamed }
  | { readonly question: QuestionId }
  | { readonly fact: RespectFact }
  | { readonly leg: LegKey };

/** A respect a member said the two differ in: which; the recommendation they took it from, or `null` where they
 *  chose it unaided; and what shows it, of which something the caller may not see is left out and said to be. With
 *  nothing that shows it the difference is a hypothesis. */
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type RespectSaid = {
  readonly respect: Respect;
  readonly accepted: WorkProposalId | null;
  readonly shownBy: readonly AsData<Evidence>[];
  readonly withheld: boolean;
};
/** How two sides differ, as a member said it: the respects; their own words, or `null` where they took every respect
 *  from a recommendation and gave none; what is to be said beside each side from now on, or `null`; whether it is
 *  shown; who said it and when. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
export type Difference = {
  readonly respects: readonly RespectSaid[];
  readonly words: string | null;
  readonly said: { readonly a: string | null; readonly b: string | null };
  readonly shown: boolean;
  readonly by: Actor;
  readonly at: Instant;
};

/** What reconciled two rules that conflict: the higher over the lower, the later over the earlier, the specific over
 *  the general, or a reading in which both apply. */
// canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
export type NormsReconciledBy = "higher" | "later" | "specific" | "harmonized";

/** What a conflict turned out to be, in three families.
 *
 *  Dissolved, and both sides stay: they differ in a respect, or are two attributed opinions, with what is to be said
 *  beside each, `null` for nothing. Corrected, and the wrong side is stale: which, why, `null` once that was expunged,
 *  and, where the conflict was taken up as a question, what kind of error it was, `null` where nobody was asked. Genuine, and both stay: a subject
 *  that said one thing and then another, which is a finding about it; an obligation and an act against it, with which
 *  side is the obligation, which is no determination; a conflict of norms, with what reconciled it, `null` where
 *  nothing does, which is itself a finding; or two sides well supported and irreconcilable, with no choice made. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:77cw21 — "One of them is wrong" names which side and a written reason
// canon:xqfg9k — Double-speak or reversal by a subject, resolved and recorded, is a finding about the subject
// canon:537qee — Obligation against act is routed to the determination
// canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
// canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
export type Resolution =
  | { readonly kind: "differ"; readonly difference: Difference }
  | { readonly kind: "two_opinions"; readonly said: { readonly a: string | null; readonly b: string | null } }
  | {
      readonly kind: "corrected";
      readonly wrong: SideName;
      readonly reason: string | null;
      readonly error: "misquoted" | "misread" | "superseded" | null;
    }
  | { readonly kind: "reversal" }
  | { readonly kind: "obligation_against_act"; readonly obligation: SideName }
  | { readonly kind: "conflict_of_norms"; readonly reconciledBy: NormsReconciledBy | null }
  | { readonly kind: "irreconcilable" };
/** A resolution as it is read: what it is; the member whose act it was and when; and the question whose conclusion
 *  it is, `null` for one made where the two sides stood. */
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export type Resolved = Resolution & {
  readonly by: Actor;
  readonly at: Instant;
  readonly question: QuestionId | null;
};

/** Why a lead was dismissed: the same fact at two precisions; not about the same matter; or a real conflict not
 *  pursued now. The first two say that the judgment was wrong, and the third never does. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export type DismissedAs = "same_fact" | "not_same_matter" | "real_not_pursued";

/** A recommendation that no member has decided on: its proposal, and for each respect in which the two may differ
 *  the machine's reason, which is never the member's. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export type RecommendationShown = {
  readonly proposal: WorkProposalId;
  readonly respects: readonly { readonly respect: Respect; readonly reason: string }[];
  readonly at: Instant;
};

/** A project the caller takes part in that holds a side of a candidate they see whole, a side of which not every member
 *  may see: what it asked, and what was asked by others, as `ConflictAsking` says. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export type AskingOf = { readonly project: Id<string> } & ConflictAsking;

/** A candidate as it is shown: its id; what joined the two, `null` where a member put them side by side, or what joined
 *  them is held no longer or is not the caller's to see, which are not told apart; who raised it; the member who said
 *  of a lead that could not be told that the two do conflict, when and why, or `null`; both sides, and whether each is
 *  held still as it was compared; its weight and state; how a member said the two differ, while that decides; its
 *  resolution; the question it was taken up as, with who did so and when, `null` where nobody has or the caller may
 *  not see it; why it was dismissed, by whom and when; the recommendations open on it; what the record holds that
 *  bears on each respect; and the projects a duty waits for that the caller may learn of, which says nothing of any
 *  other; and, for each of the caller's own projects that may ask the others to resolve it, how that asking stands. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type CandidateShown = {
  readonly candidate: CandidateId;
  readonly joined: JoinedBy | null;
  readonly raised: Raised;
  readonly saidToConflict: { readonly by: Actor; readonly at: Instant; readonly reason: string | null } | null;
  readonly a: SideShown;
  readonly b: SideShown;
  readonly held: { readonly a: boolean; readonly b: boolean };
  readonly weight: Weight;
  readonly state: CandidateState;
  readonly difference: Difference | null;
  readonly resolved: AsData<Resolved> | null;
  readonly takenUp: { readonly question: QuestionId; readonly by: Actor; readonly at: Instant } | null;
  readonly dismissed: {
    readonly as: DismissedAs;
    readonly words: string | null;
    readonly by: Actor;
    readonly at: Instant;
  } | null;
  readonly recommended: readonly RecommendationShown[];
  readonly facts: readonly RespectFact[];
  readonly waitsFor: readonly Id<string>[];
  readonly asking: readonly AskingOf[];
};

/** No candidate has the id, or the call may not see both its sides, or it is a hidden project's still, or it was judged
 *  to be no conflict; all answer alike. */
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type CandidateUnknown = "candidate_unknown";

/** Takes a candidate, and answers it. */
export const readCandidate: Op<
  { readonly candidate: string },
  CandidateShown,
  ArgumentsMalformed | CandidateUnknown,
  "look"
> = readCandidateImpl;

/** Why no candidate is answered: none was ever judged there, which `pairsToCompare` says more of; or some were, and
 *  each was found to be no conflict or was left out by the weights and states asked for. */
// canon:6yqdpr — "No candidates" is never printed bare
export type NoneShown = "none_judged" | "none_asked_for";

/** Takes what the candidates must be of (`null` for the whole record), weights and states or `null` for any, the
 *  order, a position (or `null`) and a limit, and answers the candidates that meet all of it, the newest first, or,
 *  to follow what was said over time, by the earlier of the two dates their documents state, those with none last;
 *  with how many there were judged to be one fact at two precisions and to be unrelated; and, where the first page
 *  is empty, why. */
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
// canon:6yqdpr — "No candidates" is never printed bare
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:m3nb22 — A count is a disclosure
export const candidates: Op<
  {
    readonly about: AboutAsked | null;
    readonly weights: readonly Weight[] | null;
    readonly states: readonly CandidateState[] | null;
    readonly order: "newest" | "stated_date";
    readonly after: string | null;
    readonly limit: number;
  },
  ContradictionPage<CandidateShown> & {
    readonly noConflict: { readonly precision: number; readonly unrelated: number };
    readonly none: NoneShown | null;
  },
  ArgumentsMalformed | AboutUnknown | PositionMalformed,
  "look"
> = candidatesImpl;

/** One thing done on a candidate: what; by whom; when; and the member's words, `null` where they gave none or the
 *  words were expunged. What it decided is in the candidate; this is what decided before, and what was undone. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export type CandidateAct = {
  readonly act: Sha256Hex;
  readonly did:
    | "raised"
    | "said_to_conflict"
    | "said_to_differ"
    | "one_said_wrong"
    | "no_difference_found"
    | "dismissed"
    | "taken_up"
    | "resolved_by_question"
    | "reopened"
    | "recommendation_set_aside"
    | "expunged";
  readonly by: Actor;
  readonly at: Instant;
  readonly words: string | null;
};
/** Takes a candidate, a position (or `null`) and a limit, and answers what was done on it, newest first. An act
 *  through a question the call may not see is left out, as is one on a recommendation it may not; an expunging of what
 *  such an act wrote is itself such an act. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:m3nb22 — A count is a disclosure
export const candidateHistory: Op<
  { readonly candidate: string; readonly after: string | null; readonly limit: number },
  ContradictionPage<CandidateAct>,
  ArgumentsMalformed | CandidateUnknown | PositionMalformed,
  "look"
> = candidateHistoryImpl;

// ---- the marks on a side ----

/** What is said beside a side wherever it is shown, each with its candidate. It is read here at each showing and never
 *  written on the side.
 *  - `in_tension`: it is a side of a duty that is open or taken up.
 *  - `explained`: a member said how the two differ, and nothing shows it yet.
 *  - `stale`: a member found it wrong, and why, `null` once that was expunged. It still reads, and nothing that rests on it moves.
 *  - `qualified`: both sides stand, with the respects they differ in, `null` where they are two attributed opinions,
 *    and what is to be said beside this one.
 *  - `held_irreconcilable`: both sides are held, with no choice made.
 *  - `lead`: it may conflict with another, and nobody has looked.
 *  - `plurality`: another project concluded otherwise.
 *  - `unseen`: it is in conflict with a record the caller may not see, told to a member taking part in a project
 *    that rests on it, with that project, and with nothing of the other side.
 *  - `found_wrong_unseen`: such a conflict ended with this side found wrong, told to the same members; who found it so
 *    and why is left out, since the reason speaks of both sides and only somebody who sees the other could give it.
 *
 *  The last two are for a member's own session, and are left out for the assistant, as `unseenConflicts` is refused to
 *  it. A side has its marks whether or not it is still held. A mark on a claim holds for each conclusion that stands on
 *  that version, whose words it is; one on a project's conclusion is that conclusion's alone, and is not put on the
 *  team's version, whose other readers are not a party to it. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
export type SideMark = { readonly candidate: CandidateId } & (
  | { readonly mark: "in_tension" | "lead" | "plurality" }
  | { readonly mark: "explained"; readonly difference: Difference; readonly said: string | null }
  | { readonly mark: "stale"; readonly reason: string | null; readonly by: Actor; readonly at: Instant }
  | { readonly mark: "qualified"; readonly difference: Difference | null; readonly said: string | null }
  | { readonly mark: "held_irreconcilable"; readonly question: QuestionId }
  | { readonly mark: "unseen" | "found_wrong_unseen"; readonly project: Id<string> }
);
/** The most sides one asking takes. */
export const MARKED_MAX: 200 = MARKED_MAXImpl;
/** More sides were given than `MARKED_MAX`. */
export type SidesOver = "sides_over";
/** The marks of one side: at most 20, those a duty makes first; and whether there are more. */
export type SideMarks = { readonly marks: readonly SideMark[]; readonly more: boolean };

/** Takes sides, and answers the marks of each, in the order given; none for one that has no mark, never was a side or
 *  may not be seen, which are not told apart. A passage has the marks of the passages it lies in and of those in it. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
// canon:nfpp2k — A contradiction is met inline by default; the dedicated screen is the escalation
// canon:2v9g0g — "In tension": a claim that conflicts with another in the team's record, opened to see both sides
export const marksOn: Op<
  { readonly sides: readonly SideAsked[] },
  readonly SideMarks[],
  ArgumentsMalformed | SidesOver,
  "look"
> = marksOnImpl;

// ---- what the machine recommends ----

/** The respects in which two sides may differ, as recommended: the candidate, and for each respect one sentence of
 *  reason. It has no place for which side is wrong, nor for whether the conflict is genuine. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
export type RecommendationProposal = {
  readonly candidate: string;
  readonly respects: readonly { readonly respect: Respect; readonly reason: string }[];
};
/** The kind of work by which respects are recommended; accepting one vouches for no statement. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const RECOMMENDATION_WORK: WorkKind<{ readonly candidate: string }, RecommendationProposal> =
  RECOMMENDATION_WORKImpl;
/** Both kinds of work this package asks for, for the composition root to bind. */
export const CONTRADICTION_WORK: readonly [typeof JUDGMENT_WORK, typeof RECOMMENDATION_WORK] = CONTRADICTION_WORKImpl;

/** A respect is none that is offered for these two sides, or is named twice, or none is named. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:pqp298 — A tension mark opens a short clarifier
export type RespectUnknown = "respect_unknown";
/** The candidate is dismissed or resolved. It stays as a member left it, unless one reopens it. */
export type CandidateClosed = "candidate_closed";
/** The candidate was taken up as a question, which the items name: it is resolved by that question's conclusion. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export type CandidateTakenUp = "candidate_taken_up";
/** A side is no longer held as it was compared, so there is nothing more to look into between the two. A duty stands
 *  until a member resolves it, by saying that side is wrong or how the two differ; a lead may be dismissed. The items
 *  name the side. */
// canon:y69pab — A candidate is append-only
export type SideNotHeld = "side_not_held";
/** Why an act finds nothing standing to act on. */
export type NotStanding = CandidateClosed | CandidateTakenUp;

/** Takes a candidate, and asks in which respects its sides may differ: the request goes to the member, who may hand
 *  it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForRespects: Op<
  { readonly candidate: string },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | CandidateUnknown | NotStanding | SideNotHeld | ForeignCode,
  "authored"
> = askForRespectsImpl;
/** Takes a recommendation, and holds it on its candidate until a member decides, marked as the machine's. The same
 *  respects recommended again for one candidate are held once. The assistant's is held only where its AI has
 *  passed the test for it. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const recommendRespects: Op<
  Proposed<RecommendationProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | CapabilityMissing
  | CandidateUnknown
  | NotStanding
  | SideNotHeld
  | RespectUnknown
  | TextMalformed
  | JudgeUntested,
  "propose"
> = recommendRespectsImpl;
/** Answers the recommendations no member has decided on, on candidates the call may see. One leaves when a member
 *  takes a respect from it, sets it aside, or closes or takes up its candidate, by an act the call may see. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openRecommendations: Op<
  OpenProposalsAsked,
  readonly OpenProposal<RecommendationProposal>[],
  ArgumentsMalformed,
  "look"
> = openRecommendationsImpl;
/** No open recommendation has that id, or not on this candidate, or the call may not see the candidate. */
export type RecommendationUnknown = "recommendation_unknown";
/** Takes a recommendation and the member's reason, or `null`, and sets it aside. The candidate stays as it was.
 *  Rung: terminal; it can never be undone. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideRecommendation: Op<
  SettingAside,
  AsData<ProposalSetAside>,
  ArgumentsMalformed | NotASession | CapabilityMissing | RecommendationUnknown,
  "authored"
> = setAsideRecommendationImpl;

/** How often members took what was recommended, for one respect, over the candidates the caller may see: how many
 *  times a member said how two sides differ while that respect was recommended; and of those, took it from the
 *  recommendation, chose it by themselves, or did not choose it. */
// canon:zhqat8 — The rate at which recommendations are accepted is reported per kind, with counts
// canon:m3nb22 — A count is a disclosure
export type RespectTaken = {
  readonly respect: Respect;
  readonly recommended: number;
  readonly taken: number;
  readonly chosenUnaided: number;
  readonly notChosen: number;
};
/** Takes an instant to count from, or `null`, and answers how often recommendations were taken, by respect, and how
 *  many of the machine's leads members dismissed, by key and by reason: counts, never a bare share, and of no member
 *  by name. A lead whose joining the caller may not see (`CandidateShown`) is counted under no key. */
// canon:zhqat8 — The rate at which recommendations are accepted is reported per kind, with counts
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:m3nb22 — A count is a disclosure
export const howJudgmentsFared: Op<
  { readonly since: string | null },
  {
    readonly recommendations: readonly RespectTaken[];
    readonly dismissals: readonly {
      readonly key: PairingKey;
      readonly judged: number;
      readonly dismissed: Readonly<Record<DismissedAs, number>>;
    }[];
  },
  ArgumentsMalformed,
  "look"
> = howJudgmentsFaredImpl;

// ---- what a member does with a candidate ----

/** What a refusal of a member's own act on a candidate begins with. Any member who sees both sides and may
 *  contribute may act: a conflict in what the team holds is no one project's. */
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | CandidateUnknown;

/** The candidate is a lead: it is taken up or dismissed, and there is nothing in what the team holds to put right. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
export type OnlyALead = "only_a_lead";
/** The member gave no words of their own, and took at least one respect from no recommendation. */
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
export type WordsMissing = "words_missing";
/** What was named to show a difference is not held, or the call may not see it; is a question with no conclusion of
 *  its own that stands, or the question one of the two sides is of; or is a fact the record does not state for both sides, or that is the same on both. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type ShowsNothing = "shows_nothing";

/** Takes a duty or a plurality; the respects in which the two differ, each with the recommendation it is taken from, or
 *  `null`, and what shows it, or nothing; the member's own words, or `null`; and what is to be said beside each side, or
 *  `null`. It records that the two differ so.
 *
 *  Where something shows every respect named, that resolves the candidate in this one act. Where something does not, it
 *  is explained and not yet shown: the mark is softer, and a duty stays. Two projects' conclusions are the exception: a
 *  difference named between them is said on both and clears the mark, since what each took in or how it weighed it is
 *  its own. If what showed a difference is removed later, the candidate is explained again.
 *
 *  Nothing is filled in for the member: every value kept is one they sent, and a respect counts as taken from a
 *  recommendation only where they named it. Rung: reasoned; `reopenCandidate` undoes it. */
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const sayHowTheyDiffer: Op<
  {
    readonly candidate: string;
    readonly respects: readonly {
      readonly respect: Respect;
      readonly accepted: string | null;
      readonly shownBy: readonly EvidenceAsked[];
    }[];
    readonly words: string | null;
    readonly said: { readonly a: string | null; readonly b: string | null };
  },
  CandidateShown,
  | ActRefused
  | NotStanding
  | OnlyALead
  | RespectUnknown
  | RecommendationUnknown
  | WordsMissing
  | ShowsNothing
  | NotCitableNow
  | PlaceRefused
  | ObservationWithdrawn
  | TextMalformed,
  "authored"
> = sayHowTheyDifferImpl;

/** The side named is a conclusion its project still stands on, and the other is a project's conclusion too: neither
 *  project is made to take the other's answer. One its project no longer stands on may be named. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export type NoWrongSide = "no_wrong_side";
/** Takes a duty, which side is wrong and why, in the member's own words, and resolves it: that side is stale wherever
 *  it is shown, with the reason, the member and when, and stays so when it is held no longer. It is not removed or
 *  changed, it asks for no kind of error, and nothing that rests on it moves. It is also how a duty is resolved whose
 *  side the team has since rejected, withdrawn or concluded otherwise. Rung: reasoned; `reopenCandidate` undoes it. */
// canon:77cw21 — "One of them is wrong" names which side and a written reason
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const sayOneIsWrong: Op<
  { readonly candidate: string; readonly wrong: SideName; readonly reason: string },
  CandidateShown,
  ActRefused | NotStanding | OnlyALead | NoWrongSide | TextMalformed,
  "authored"
> = sayOneIsWrongImpl;

/** The candidate is not between two projects' conclusions, or is a duty already. */
export type NotPlurality = "not_plurality";
/** Takes a plurality and why, and records that the member found no difference that lets both conclusions stand: from
 *  then on it is a duty of both projects. Rung: reasoned; `reopenCandidate` undoes it. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const sayNoDifference: Op<
  { readonly candidate: string; readonly reason: string },
  CandidateShown,
  ActRefused | NotStanding | SideNotHeld | NotPlurality | TextMalformed,
  "authored"
> = sayNoDifferenceImpl;

/** The candidate is a duty or a plurality, which is never dismissed. */
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export type NotALead = "not_a_lead";
/** The reason is `real_not_pursued`, and both sides are what the team holds: a real conflict there is a duty, which the
 *  member records with `flagCandidate`, and is never left. */
// canon:034d87 — Duty, in a contradiction
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export type RealInTheRecord = "real_in_the_record";
/** Takes a lead, one of the three reasons, and words or `null`, and dismisses it for the team. It is kept, and
 *  nothing raises the same two sides again. Rung: reasoned; `reopenCandidate` undoes it. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const dismissLead: Op<
  { readonly candidate: string; readonly as: DismissedAs; readonly words: string | null },
  CandidateShown,
  ActRefused | NotStanding | NotALead | RealInTheRecord | TextMalformed,
  "authored"
> = dismissLeadImpl;

/** No act on the candidate stands that this one undoes: nobody did anything on it, or it was resolved by a question,
 *  which is reopened as any question is. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export type NothingToReopen = "nothing_to_reopen";
/** Takes a candidate that was dismissed, explained or resolved where its sides stood, or a plurality or a lead a member
 *  made a duty, and why, and returns it to open as it was first judged, keeping what it undoes: a stale mark or a
 *  qualifier it made goes. A duty made of what could not be told is a lead again only so, by name. Only the latest act
 *  that stands is undone. Rung: reasoned. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const reopenCandidate: Op<
  { readonly candidate: string; readonly reason: string },
  CandidateShown,
  ActRefused | NothingToReopen | TextMalformed,
  "authored"
> = reopenCandidateImpl;

/** A side cannot be a leg as it stands: it is an amount read from no passage, or `slice/inquiry` refuses it. The
 *  items name the side. */
// canon:sxt8qr — What a leg may rest on, and nothing else
export type SideUncitable = "side_uncitable";
/** Takes a candidate; the side the question is asked around; the question in the member's words, with the mark of a
 *  machine's draft; the project it is asked in, or `null`; what it is about; the persons in no public role the member
 *  means to name; and whether something limited to a project is cited knowingly; and opens a question of it, both sides
 *  its legs: the side asked around supports, the other cuts against, and the note of each says which side it is. An
 *  amount is cited by the passage it was read from. Two conclusions on one question are cited as that question, once in
 *  each role.
 *
 *  This is where "they really conflict" and "not sure" lead, for a lead, a duty or a plurality alike. The question
 *  is one like any other, and owes all that a conclusion owes, but that it is concluded by `concludeCandidate`
 *  alone. Taken up already, that question is answered and nothing is written; where it was set aside or divided
 *  since, a new one is opened. Rung: reversible. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:pqp298 — A tension mark opens a short clarifier
// canon:76shbk — A contradiction in the world is one inquiry whose conclusion is the discrepancy
// canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const takeUpCandidate: Op<
  {
    readonly candidate: string;
    readonly around: SideName;
    readonly words: string;
    readonly drafted: DraftMark | null;
    readonly project: string | null;
    readonly about: readonly SubjectAsked[];
    readonly acknowledged: readonly string[];
    readonly limited: boolean;
  },
  { readonly question: QuestionId; readonly already: boolean },
  | ActRefused
  | CandidateClosed
  | SideNotHeld
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | SideUncitable,
  "authored"
> = takeUpCandidateImpl;

/** The question is not one that was opened of a candidate, or the call may not see it, or not both sides; all answer
 *  alike. */
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export type NotAContradiction = "not_a_contradiction";

/** Takes a question opened of a candidate, a respect in which its sides might differ, and a question in the member's
 *  words that explores whether they do; and opens that one, kept beside the respect. A respect has one open at a
 *  time: asked again, that one is answered. Once concluded it can be cited to the first, and show the difference.
 *  Rung: reversible. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const exploreRespect: Op<
  {
    readonly question: string;
    readonly respect: Respect;
    readonly words: string;
    readonly drafted: DraftMark | null;
    readonly project: string | null;
    readonly about: readonly SubjectAsked[];
    readonly acknowledged: readonly string[];
  },
  { readonly question: QuestionId; readonly already: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NotAContradiction
  | RespectUnknown
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged,
  "authored"
> = exploreRespectImpl;

/** What a conflict turned out to be, as a member concludes it. Of a difference, each respect names the legs of the
 *  version concluded on that show it, the two sides' own not among them; and `wrongSubject`, which of the two passages'
 *  documents was taken to concern what joined the two and does not, where the member can say. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export type TurnedOut =
  | {
      readonly kind: "differ";
      readonly respects: readonly {
        readonly respect: Respect;
        readonly accepted: string | null;
        readonly shownBy: readonly string[];
      }[];
      readonly said: { readonly a: string | null; readonly b: string | null };
      readonly wrongSubject: readonly SideName[];
    }
  | Exclude<Resolution, { readonly kind: "differ" | "corrected" }>
  | {
      readonly kind: "corrected";
      readonly wrong: SideName;
      readonly reason: string;
      readonly error: "misquoted" | "misread" | "superseded";
    };
/** A leg named to show a difference is not in the version, or is one of the two sides, or rests on the same as one. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type LegShowsNothing = "leg_shows_nothing";
/** The kind cannot be what these two sides are. `obligation_against_act`: the side named as the obligation is an
 *  amount, or the other is a rule. `conflict_of_norms`: a side is an amount. `reversal`: a side is a rule.
 *  `two_opinions`: a side is a rule or an amount. `differ`: a side named as of the wrong subject is no passage, or the
 *  two were joined through no entity. A claim or a passage may state any of these things, and which it states is the
 *  member's to judge. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:537qee — Obligation against act is routed to the determination
// canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
export type KindUnfit = "kind_unfit";

/** Takes a question opened of a candidate, how the member saw it, the version concluded on, what would overturn it or
 *  that nothing is stated, the mark of a machine's draft of that, the persons in no public role the member means to
 *  name and whether something limited to a project is cited knowingly, neither said where it is left out, and what the
 *  conflict turned out to be; and concludes the question by its own conclusion, the resolution landing with it or not
 *  at all: a refusal leaves both as they were, and tells what the question's own conclusion was refused for. Every
 *  obligation of a conclusion holds. No project's stance resolves a conflict, and no conclusion here does without its
 *  kind.
 *
 *  A version that has as evidence what the question now holds as a hunch is not concluded on: the member writes another
 *  from it, in which that is a hunch, and concludes on that one. Whoever asks a question is warned of the persons it
 *  names, so this act warns of them only where nobody had asked it yet.
 *
 *  A difference that no leg shows leaves the question concluded and the candidate explained, not resolved. A
 *  question reopened makes its candidate taken up again, and what followed from the resolution goes. An obligation
 *  against an act says nothing of compliance. A wrong subject is reported on that document's resolutions just after, as
 *  the member's, with the claim concluded as the reason, or, where that begins with a web address, which nothing could
 *  cut from a reason later, with words that name the question instead. A side that came to be held no longer meanwhile
 *  stops nothing: the conclusion says what became of the conflict. Rung: reasoned. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
// canon:537qee — Obligation against act is routed to the determination
// canon:xqfg9k — Double-speak or reversal by a subject, resolved and recorded, is a finding about the subject
// canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
export const concludeCandidate: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
    readonly acknowledged?: readonly string[];
    readonly limited?: boolean;
    readonly turnedOut: TurnedOut;
  },
  { readonly candidate: CandidateId; readonly seen: Seen; readonly conclusion: AsData<ConclusionMade> },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NotAContradiction
  | KindUnfit
  | RespectUnknown
  | RecommendationUnknown
  | LegShowsNothing
  | NoWrongSide
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | ConclusionStands
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | HunchUncleared
  | PersonUnacknowledged
  | FalsifierUnaccounted
  | FalsifierMalformed
  | QuestionOver
  | TextMalformed,
  "authored"
> = concludeCandidateImpl;

/** How far one respect has been looked into, for a question opened of a candidate: that a recommendation names it,
 *  with the machine's reason; that a member said the two differ in it, and whether that is shown; and the questions
 *  that explored it, newest first, each with where it stands and its claim. With none of these nobody has looked. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export type RespectLookedInto = {
  readonly respect: Respect;
  readonly recommended: readonly { readonly proposal: WorkProposalId; readonly reason: string }[];
  readonly said: { readonly shown: boolean; readonly by: Actor; readonly at: Instant } | null;
  readonly explored: readonly {
    readonly question: QuestionId;
    readonly state: QuestionState;
    readonly claim: string | null;
  }[];
};
/** Takes a question opened of a candidate, and answers the candidate, which leg each side is, and every respect
 *  offered for the two with how far it was looked into. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export const contradictionQuestion: Op<
  { readonly question: string },
  {
    readonly candidate: CandidateShown;
    readonly legs: { readonly a: LegKey; readonly b: LegKey };
    readonly respects: readonly RespectLookedInto[];
  },
  ArgumentsMalformed | NotAContradiction,
  "look"
> = contradictionQuestionImpl;

// ---- a conflict with a record the member may not see ----

/** What the projects holding the sides of a conflict have asked of each other, as one of them is told: who of the
 *  project asked to resolve it, when and in what words, or `null`; whether another project holding a side has asked,
 *  never which nor how many; the projects named: a project anybody may learn of whose own conclusion is the other side,
 *  and, once every project holding a side has asked, each of them; and whether that has happened. `everyoneAsked` is
 *  `true` only where another project asked too, so one that asks alone learns nothing of whether any other holds a
 *  side. Once named, projects stay named; one that comes to hold a side later is named when it asks.
 *
 *  A project holds a side where it draws on the question whose claim it is, or on one that rests on the passage, the
 *  rule or the amount; where the side is its own conclusion; or where what the side is of is limited to it. A member's
 *  own private matter holds a side as any hidden project does, and is named only if its member asks, but while it only
 *  rests on a side that others may see and has not asked, it is not waited for: nobody is told or kept waiting because
 *  a member looks at the team's own material alone. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
// canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:m3nb22 — A count is a disclosure
export type ConflictAsking = {
  readonly asked: { readonly by: Actor; readonly at: Instant; readonly words: string | null } | null;
  readonly askedByAnother: boolean;
  readonly named: readonly Id<string>[];
  readonly everyoneAsked: boolean;
};

/** Where a side lies in a project's own work: a question the project draws on that states or rests on it, and which
 *  leg, or `null` where the side is the question's claim or the project's conclusion on it. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export type LiesAt = { readonly question: QuestionId; readonly leg: LegKey | null };

/** A conflict as a project is told of it whose member sees one side: its id; the side it rests on; where that side lies
 *  in the project's own work, at most 20 places the member may see, and whether there are more; how it stands; and what
 *  was asked. It says nothing else of the other side, and nothing of the reason anybody gave, which speaks of both.
 *
 *  How it stands: `stands`; `side_found_wrong`: it ended with the project's own side found wrong; `ended`: it ended
 *  otherwise, and how is not told. One that ended stays in the answer, so that what was said between the projects can
 *  still be read.
 *
 *  A duty or a plurality is told so, and a lead never, but to a project that asked to resolve it while it was a duty:
 *  to that one it has `ended`. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export type UnseenConflict = ConflictAsking & {
  readonly candidate: CandidateId;
  readonly side: SideShown;
  readonly liesAt: readonly LiesAt[];
  readonly liesElsewhere: boolean;
  readonly standing: "stands" | "side_found_wrong" | "ended";
};
/** Takes a project the member takes part in, a position (or `null`) and a limit, and answers the conflicts of what
 *  it rests on with a record the member may not see, newest first. One whose both sides they see is `candidates`' to
 *  answer, with the same asking (`CandidateShown`). The answer is the same however many projects hold
 *  the other side, and whether or not one of them is hidden, but for what `UnseenConflict` says. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:m3nb22 — A count is a disclosure
// canon:4f53bk — Sight is asked before position
export const unseenConflicts: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ContradictionPage<UnseenConflict>,
  ArgumentsMalformed | NotASession | PositionCode | PositionMalformed,
  "look"
> = unseenConflictsImpl;

/** The conflict is not one that this project may ask the others about: the project holds no side the caller sees; or
 *  every member may see both sides, so that no project is kept from one; or it is a lead that the project never asked
 *  about; or there is none. All answer
 *  alike. A caller who sees both sides is answered as one who sees their project's alone. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type ConflictUnknown = "conflict_unknown";
/** The conflict no longer stands. What was asked and answered can still be read. */
export type ConflictEnded = "conflict_ended";
/** Takes a project the member takes part in, a conflict it holds a side of that not every member may see whole, and
 *  words for its own members, or `null`; and says for the project that it would like the conflict resolved. A member
 *  who sees both sides may ask as one who sees one does, for each of their projects by itself. The other projects learn
 *  that one has asked. When every project holding a side has, each is named to the members of the others, a hidden one
 *  among them, and nothing of what it holds is; the screen says so first. A project that has asked is answered as it
 *  did. Rung: terminal; it can never be undone, since what others were told cannot be. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const askToResolve: Op<
  { readonly project: string; readonly candidate: string; readonly words: string | null },
  ConflictAsking & { readonly already: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ConflictUnknown | ConflictEnded | TextMalformed,
  "authored"
> = askToResolveImpl;

/** The project has not asked to resolve the conflict. */
export type NotAsked = "not_asked";
/** What is given as a way to be reached is not one line of at most 254 characters. */
export type ReachMalformed = "reach_malformed";
/** Takes a project the member takes part in, a conflict it asked to resolve, what the member says to the others, and
 *  what of themselves they share, each `false` or `null` for nothing: their cover, as the administrators gave it,
 *  and a way to be reached, as they write it, which nobody checks. The others are given it once every project is
 *  named, never before, and are given the project and nothing else of who wrote it. Rung: terminal; it can never be
 *  undone. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const respondToConflict: Op<
  {
    readonly project: string;
    readonly candidate: string;
    readonly text: string;
    readonly share: { readonly cover: boolean; readonly reach: string | null };
  },
  { readonly given: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | ConflictUnknown
  | ConflictEnded
  | NotAsked
  | ReachMalformed
  | TextMalformed,
  "authored"
> = respondToConflictImpl;
/** A response, as a member of a project reads it: the project; the text, `null` once it was expunged; what was shared; when; and, of their own
 *  project alone, who wrote it. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export type ConflictResponse = {
  readonly project: Id<string>;
  readonly text: string | null;
  readonly cover: string | null;
  readonly reach: string | null;
  readonly at: Instant;
  readonly by: Actor | null;
};
/** Takes a project the member takes part in, a conflict, a position (or `null`) and a limit, and answers its own
 *  responses and, once every project is named, the others', newest first, the conflict ended or not. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export const conflictResponses: Op<
  {
    readonly project: string;
    readonly candidate: string;
    readonly after: string | null;
    readonly limit: number;
  },
  ContradictionPage<ConflictResponse>,
  ArgumentsMalformed | NotASession | PositionCode | ConflictUnknown | PositionMalformed,
  "look"
> = conflictResponsesImpl;

// ---- what members are told ----

/** What an item about a candidate says: that two things may conflict; that it could not be told; that two things the
 *  team holds conflict and are to be resolved; that no difference was found between two projects' conclusions; or, of
 *  what the machine raised, that no member has acted on it. */
export type CandidateCode = "may_conflict" | "cannot_tell" | "to_resolve" | "no_difference_found" | "no_member_acted";
/** What an item about a conflict with an unseen record says: that something the project rests on is in one; that
 *  another project asked to resolve it; that every project is named; or that another project responded. */
export type UnseenCode = "unseen_record" | "another_asked" | "projects_named" | "responded";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only
 *  what whoever reads it may see. A project that is told apart, below, is one a member takes part in; and where the
 *  member may learn of no project that draws on either side, the item is told to every member who sees both, whether or
 *  not a hidden one does. One that is a hidden project's still, from a run over it, is told in that project alone. Each
 *  item's own door leaves out an act that would be refused for its sides or where it stands.
 *
 *  Leads, a Noticed item each, one kind for the machine's and one for those a member raised: to the members taking part
 *  in a project that draws on either side. No project sets one aside: `takeUpCandidate` and `dismissLead` are its
 *  doors. It is told while both sides are held.
 *
 *  Duties, a To-do each, one kind for the machine's and one for those a member raised: to the same members, addressed
 *  to whoever takes it. It leaves only when the candidate is resolved, and its doors are `sayHowTheyDiffer`,
 *  `sayOneIsWrong`, but between two conclusions their projects stand on, and `takeUpCandidate`. Taken up, it stays
 *  until the question is concluded, and its door is the question. One a member made of a lead is of the second kind.
 *
 *  A conflict with a record the member may not see, a To-do each, to the members taking part in each project that
 *  `unseenConflicts` tells of it, addressed to whoever takes it. It can't be muted, and leaves only when the conflict
 *  ends. Its door is `askToResolve`, then `respondToConflict`, which are what the project can do towards that. A duty
 *  and a plurality are one kind here, since two would tell what the other side is.
 *
 *  A plurality both of whose sides the member sees is in no kind: it asks nothing of anybody, and is a mark beside each
 *  conclusion. */
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const CONTRADICTION_ITEMS: readonly [
  machineLeads: ItemKind<CandidateCode>,
  memberLeads: ItemKind<CandidateCode>,
  machineDuties: ItemKind<CandidateCode>,
  memberDuties: ItemKind<CandidateCode>,
  unseenConflicts: ItemKind<UnseenCode>,
] = CONTRADICTION_ITEMSImpl;

// ---- removing what may not be held ----

/** Something written here that may be expunged: the words of an act, by the act; the words of a recommendation, by its
 *  proposal; why the candidate was raised, or was judged no conflict; or what a project said as it asked, or a
 *  response, by its instant. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedWords =
  | { readonly act: string }
  | { readonly recommendation: string }
  | { readonly raised: true }
  | { readonly asked: { readonly project: string } }
  | { readonly response: { readonly project: string; readonly at: string } };
/** The candidate holds no such words, or the call may not see them; the items name each. */
export type NothingThere = "nothing_there";
/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a candidate, which words, the ground and why, and removes those words for good, with the same words wherever
 *  else an act on the candidate wrote them; what was done stays, by whom
 *  and when, and what it decided. Whoever could see the words is told that they were expunged and by whom, and why
 *  where it was those words the member named. What a side says is not here: it goes with the side. The words of a project's asking
 *  or response are removed only by a member taking part in it, who need see no more of the candidate than
 *  `conflictResponses` answers them, whether or not the conflict still stands. All other words need both sides seen;
 *  those of a judgment of no conflict are named by the id that judgment carries. Under a litigation hold the
 *  confidential ground waits. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const expungeFromCandidate: Op<
  {
    readonly candidate: string;
    readonly words: readonly ExpungedWords[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly candidate: CandidateId },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromCandidateImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold stood or could not be asked, in order: from which candidate, on what ground, by whom and
 *  when, and which of the two it was. It is for the package that keeps the holds, which owes whoever placed one word of
 *  it. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const contradictionsExpungedUnderHold: (
  contradictions: Contradictions,
  after: ContradictionPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ContradictionPosition;
    readonly candidate: CandidateId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ContradictionPosition | null;
} = contradictionsExpungedUnderHoldImpl;

// ---- for the packages above, and below ----

/** Takes the handle, the call's context and at most `MARKED_MAX` sides, and returns what `marksOn` answers, for a
 *  package that shows a side of its own; more than that is a defect and throws. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const tensionsOn: (
  contradictions: Contradictions,
  ctx: CallContext,
  sides: readonly Side[],
) => readonly SideMarks[] = tensionsOnImpl;

/** One conflict that a case resting on a finding must disclose, as whoever publishes may be told it: how it stands;
 *  the side the finding holds, which is its claim, the project's own conclusion or what a leg names, with which leg, or
 *  `null` for the first two; and the other side, how a member explained it and the question it was taken up as, or that
 *  the other side is one they may not see, and then nothing more. `otherLimited`: they see the other side and not every
 *  member may, so that the case states it as a record not shown, with nothing of what it is or whose. */
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:g2hjvc — The disclosure reaches one level, and says so
export type ToDisclose = {
  readonly candidate: CandidateId;
  readonly held: { readonly side: SideShown; readonly leg: LegKey | null };
} & (
  | {
      readonly standing: "in_tension" | "explained" | "held_irreconcilable";
      readonly other: SideShown;
      readonly otherLimited: boolean;
      readonly difference: Difference | null;
      readonly question: QuestionId | null;
    }
  | { readonly standing: "unseen" }
);
/** One page of a finding's conflicts, at most 200, each a duty not resolved or a conflict held irreconcilable; the
 *  position to read the next page after, or `null` at the end, so that their number never stops a case; and `whole`,
 *  `false` where any of this page could not be read. It is read again then: one that wasn't read is one not disclosed, so
 *  no case is signed until it is. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
export type Disclosures = ContradictionPage<ToDisclose> & { readonly whole: boolean };
/** Takes the handle, the context of the publishing member's call, the project that publishes, a question and the
 *  version its case pins, and a position or `null`, and returns what of it must be disclosed: conflicts with a side
 *  that is the version's claim, the conclusion of that project standing on it, or what one of its legs names. A leg on
 *  another question names the claim that question stands on, and the conclusion of that project on it. It reaches that
 *  one level and no deeper, which whoever publishes says. It goes by the pinned version, whether or not that is held
 *  still.
 *
 *  A conflict is in the answer though the member may not see its other side, in whatever hidden project that is, a
 *  member's own private matter among them, of which the answer tells nothing. One that only a run over a hidden project
 *  has judged is not. A side found wrong is in no conflict any more and is not here: `tensionsOn` says it, for whoever
 *  publishes to be shown beside this. It blocks nothing: a case is refused only for one it does not disclose. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:g2hjvc — The disclosure reaches one level, and says so
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const conflictsToDisclose: (
  contradictions: Contradictions,
  ctx: CallContext,
  finding: { readonly project: Id<string>; readonly question: Id<string>; readonly version: string },
  after: string | null,
) => Promise<Outcome<Disclosures, QuestionUnknown | VersionUnknown | PositionMalformed>> = conflictsToDiscloseImpl;

/** Takes the handle, the call's context and a question, and returns the candidate it was opened of, as
 *  `readCandidate` answers it, or `null` where it is no such question or the call may not see both sides; it is a
 *  promise, since what a side's document states is read only by waiting. A
 *  determination on an obligation against an act starts from it: the side named as the obligation is its criterion
 *  and the other its condition, each with its source; the resolution gives no cause and no outcome. */
// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
export const contradictionOf: (
  contradictions: Contradictions,
  ctx: CallContext,
  question: Id<string>,
) => Promise<CandidateShown | null> = contradictionOfImpl;

/** A position in the feed of what changed here. Positions only increase. */
export type ContradictionPosition = Branded<number, "ContradictionPosition">;
/** Something that changed between two sides: the candidate; both sides, and whether each is held still; its weight and
 *  where it stands now, as the whole record has it; the side found wrong, or `null`; and when. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export type ContradictionChanged = {
  readonly position: ContradictionPosition;
  readonly candidate: CandidateId;
  readonly a: Side;
  readonly b: Side;
  readonly held: { readonly a: boolean; readonly b: boolean };
  readonly weight: Weight;
  readonly state: CandidateState;
  readonly stale: SideName | null;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the changes since, in
 *  order, each as the candidate stands when it is read; an answer of none may still have a position to read on from:
 *  what `slice/understanding` tells those whose findings rest on a side, and the project of a finding published
 *  before the conflict was found, whose edition stays as it was signed. One judged to be no conflict is not in it, nor
 *  one that is a hidden project's still. Internal: it applies no sight, and whoever tells of a change asks here again,
 *  in the reader's own call, what they may be told. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const contradictionsChangedAfter: (
  contradictions: Contradictions,
  after: ContradictionPosition | null,
  limit: number,
) => { readonly changes: readonly ContradictionChanged[]; readonly next: ContradictionPosition | null } =
  contradictionsChangedAfterImpl;

/** Takes the handle, and returns the reader `intake/review` asks whether a document is contested
 *  (`registerContested`): whether a passage of it, or an amount read from one, is a side of a conflict that a member
 *  raised or took up and that nobody has resolved or dismissed. A lead that only a machine has seen makes no
 *  document contested. One the call may not see both sides of is not counted, unless the call is told of it as an
 *  unseen one; `null` where what is held cannot be read. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export const contestedReader: (contradictions: Contradictions) => ContestedReader = contestedReaderImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the conflicts seen by somebody outside those projects, a side of which is of one
 *  of them or whose difference one shows, that a member raised or did anything on. What only a machine found rests on
 *  nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (contradictions: Contradictions) => RestingReader = restingReaderImpl;
