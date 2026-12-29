// The contract of `slice/contradiction`: where the record disagrees with itself. It keeps the candidate, two assertions
// that may conflict, with what was done on it; shows it with both sides in the record's own words; says what is marked
// beside a side wherever that is shown and what a case must disclose; and carries what projects ask of each other about
// a conflict with a record some may not see.
//
// Which assertions are put side by side, how a pair is judged and every act by which a member decides a candidate are
// `slice/contradiction-acts`'. By a hold that it alone is given it has a candidate raised, and an act on one kept, in
// its own transaction; what the candidate then is, this package works out from the rows.
//
// Two assertions are a pair until somebody judges them, and a candidate from then on. Its weight, its state and every
// mark it puts on a side are worked out at each reading from what was judged and done, and none is written on a side.
// No act here edits, grades or removes what either side is.
//
// A notice to those whose finding rests on a side marked stale, and to the project of a published finding, is
// `slice/reevaluation`'s, from the feed here; a determination on an obligation against an act `slice/determinations`'.
// Aspirations are never compared. It lives in the meaning scope.
//
// A candidate is answered only to a call that may see both sides; to any other it answers exactly as one that does not
// exist, and is left out of every list and count. There is one exception: a project is told of a conflict on its own
// side with a record its member may not see, and of the other side nothing (`unseenConflicts`, the marks `unseen` and
// `found_wrong_unseen`, and `conflictsToDisclose` for whoever publishes). A member's own private matter is a hidden
// project like any other here.
//
// What a refusal names is told in its facts, an id in its items, with what a package beneath told of it; and nothing in
// either tells of a thing hidden from the caller.

import type { FigureStanding } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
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
  OwnMatterReader,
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
  OffendingItems,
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
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { OpenProposal, OpenProposalsAsked, WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type { Citing } from "@civicsmith/slice-citing";
import type { Contents, PieceAsked, PieceNamed, WordsAbsent } from "@civicsmith/slice-content";
import type {
  DemandKindReader,
  Inquiries,
  LegKey,
  QuestionId,
  QuestionUnknown,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { TableSourcesReader } from "@civicsmith/substrate-datasets";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { BindingResolver, Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { ReconcileDimension } from "@civicsmith/substrate-money-sums";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { DatedFactKind } from "@civicsmith/substrate-time";
import {
  candidatesToTell as candidatesToTellImpl,
  candidateToActOn as candidateToActOnImpl,
  noteHandedBack as noteHandedBackImpl,
  questionsToHandBack as questionsToHandBackImpl,
} from "./src/acting.ts";
import {
  askToResolve as askToResolveImpl,
  CONTRADICTION_PACKAGE as CONTRADICTION_PACKAGEImpl,
  candidateHistory as candidateHistoryImpl,
  candidates as candidatesImpl,
  conflictResponses as conflictResponsesImpl,
  expungeFromCandidate as expungeFromCandidateImpl,
  marksOn as marksOnImpl,
  readCandidate as readCandidateImpl,
  respondToConflict as respondToConflictImpl,
  unseenConflicts as unseenConflictsImpl,
} from "./src/declare.ts";
import {
  conflictsToDisclose as conflictsToDiscloseImpl,
  contestedReader as contestedReaderImpl,
} from "./src/disclosing.ts";
import { contradictionsExpungedUnderHold as contradictionsExpungedUnderHoldImpl } from "./src/expunge.ts";
import { passagesNow as passagesNowImpl } from "./src/given-way.ts";
import { conflictsGone as conflictsGoneImpl } from "./src/gone.ts";
import {
  contradictionsChangedAfter as contradictionsChangedAfterImpl,
  restingReader as restingReaderImpl,
} from "./src/handle.ts";
import { CANDIDATE_ID as CANDIDATE_IDImpl } from "./src/ids.ts";
import { UNSEEN_ITEMS as UNSEEN_ITEMSImpl } from "./src/items.ts";
import { keepAct as keepActImpl, takenUpAs as takenUpAsImpl } from "./src/keeping.ts";
import {
  CONTRADICTION_PAGE_MAX as CONTRADICTION_PAGE_MAXImpl,
  MARKED_MAX as MARKED_MAXImpl,
  TEXT_MAX as TEXT_MAXImpl,
} from "./src/limits.ts";
import { tensionsOn as tensionsOnImpl } from "./src/marks.ts";
import {
  pairsStanding as pairsStandingImpl,
  raiseCandidate as raiseCandidateImpl,
  sidesShown as sidesShownImpl,
} from "./src/raising.ts";
import { CONTRADICTION_READINGS as CONTRADICTION_READINGSImpl } from "./src/readings.ts";
import {
  holdRecommendation as holdRecommendationImpl,
  recommendationsOpen as recommendationsOpenImpl,
} from "./src/recommendations.ts";
import { startContradiction as startContradictionImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. The tables hold the candidates, what was done on each, the recommendations, and what projects asked
 *  and answered, all only added to; and which questions are still to be handed back. No table holds a copy of what a
 *  side says: a quoted part is kept as its place in the side, with a digest. */
// canon:y69pab — A candidate is append-only
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const CONTRADICTION_PACKAGE: PackageDeclaration<MeaningScope> = CONTRADICTION_PACKAGEImpl;
/** What this package's rows name, for an export. What is kept of a candidate, and which questions are still to be
 *  handed back, go with a copy of either kind; the run it came from, and what is told where a document that is gone took
 *  a conflict, to administrators only; the feed below, how far others were read and what is still to be removed never
 *  leave. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_READINGS: OwnerReadings = CONTRADICTION_READINGSImpl;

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

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, items, bound
 *  with `UNSEEN_ITEMS`, and the registry of dimensions; the handles of the packages whose records a side is, or that
 *  tell what became of one; datasets' readers of what a table was read from; authority's readers; the kinds of lawful
 *  demand; the clock and the randomness; and the scheduler's own context, admitted by the composition root once the
 *  whole Durable Object is started. That one sees the whole record, so that a conflict stands alike whoever is told of
 *  it; nothing is written under it, and what is read under it is shown to nobody who may not see it. What a document
 *  is called and the dates it states are read through ops alone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContradictionStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly dimension: DimensionHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly money: Money;
  readonly norms: Norms;
  readonly bindings: BindingResolver;
  readonly tables: TableSourcesReader;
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
 *  producer of items and its consumer; provides every op below; and returns the handle and the hold, or refuses. Called
 *  once by the composition root, at startup. Every op that looks admits a member's session and the assistant, but for
 *  `unseenConflicts` and `conflictResponses`, which a session alone may call; every authored op admits a session of a
 *  member who holds contribute; and none admits a caller with no credential.
 *
 *  **Dimension.** Its one relationship kind is `in_tension_with`, derived: it joins what the two sides are of (a
 *  question, a document, a norm, a money fact) for each candidate the call may see that is not dismissed and both of
 *  whose sides are held, but one between two conclusions on one question, which has one end. Its grade is undetermined,
 *  whoever raised it: that two things may conflict establishes nothing, and nothing rests on it.
 *
 *  **Consumer.** `contradiction-sides` puts in the feed here each candidate whose side came to be held no longer, or is
 *  held again, or which stands otherwise than was told, as where what showed a difference was withdrawn. It hears of
 *  questions and what projects make of them from `slice/inquiry`; of money facts, norms and documents going out of use
 *  or coming back by `factsChangedAfter` of `substrate/money`, `normsChangedAfter` of `substrate/norms` and
 *  `useChangesAfter` of `intake/file-safety`; and of what was expunged as below. Once a day it looks again for what a
 *  purge cleared, of which nobody tells. It works in bounded batches, does its work before it marks it done, and wants
 *  no wake with nothing to do.
 *
 *  **A document or an observation expunged** (`documentsGone` of `intake/withholding`, `observationsChangedAfter` of
 *  `slice/content`): the consumer removes, on its ground and in the name of the member who expunged it, every candidate
 *  a side of which is a passage of it, an amount read from it, by any declaration of its table, or a rule whose words are its, with every reason,
 *  quotation, recommendation, asking and response on it, since any may repeat it; and it from what shows a difference;
 *  leaving a tombstone for each table, all in one transaction. Nobody is answered any of it from the
 *  moment the thing is gone; a member who saw both sides is told so at one that stands. Where it was confidential and a litigation hold
 *  stands by then, the removal waits for its release. A document taken out of use, or an observation only withdrawn,
 *  removes nothing: its candidates stay, the side held no longer.
 *
 *  **A letter that stays while its file gives way** (`originalsOf` of `kernel/record`): its candidates stay as they stood,
 *  with all that members did and wrote. What was read in the old file is told to nobody from that commit on, and
 *  `contradiction-expunged` removes it: the words quoted, what the machine wrote, what showed a difference, and the entity
 *  or passage by which it joined two sides. Such a side is held no longer, a passage's address being a digest under a
 *  secret, by which what cites the old one finds its marks, in a copy put back too. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const startContradiction: (
  start: ContradictionStart,
) => Outcome<
  { readonly contradictions: Contradictions; readonly acting: CandidatesHold },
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
/** A text is blank, longer than its bound, on more than one line, or not one a document can carry. It is never cut.
 *  Facts name the text (`field`), and of one too long its `size` and the `bound`. */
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
 *  is held as before, since that is a matter of display alone. A fact names each `side`. */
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
 *  text or profile has not been read, or nobody has looked there for it. It is never guessed, and never taken from when
 *  the document was captured. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:8ghvb1 — Undetermined is a first-class answer
export type Unstated = { readonly undetermined: "not_stated" | "several" | "not_read" };

/** A side as a member meets it: the side; its words exactly as held, an amount whose print is not given by its digits,
 *  after `~` where its source calls it approximate; `null` with why where they cannot be given, and
 *  whether more stands there than was read or is given, or may (`readInPart`), so that no such side is said to be
 *  empty or to agree; what the document it is in is called, and which it is, `null` for what is in none; the date the
 *  document states of itself, with what that date is of; the kind of document; how settled its source says that it is
 *  (`standing`), with the source's own words and their passage, `null` where that is the table's row an amount is
 *  from, and both `null` where a document's words are kept inside the team and the call is no member's; and who holds it, for a claim or a conclusion, the member who concluded or wrote the version. Of a conclusion
 *  the project is named only here, to a call that may read its thinking.
 *
 *  An amount's standing is as its money fact has it, a passage's or a rule's as its document says of what it holds,
 *  never read from a date or a kind; `null` for a claim or a conclusion, which has none. It is `not_stated` only where
 *  somebody who looked, or whoever recorded the amount, found that the source says nothing; and `not_read` where
 *  nobody is known to have, or the call may not see the passage that says it; `standingRemoved` is as `MoneyFact` has it,
 *  and left out of a `ToDisclose`. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type SideShown = {
  readonly side: AsData<Side>;
  readonly words: string | null;
  readonly wordsAbsent: WordsAbsent | null;
  readonly readInPart: boolean;
  readonly document: { readonly id: Id<string>; readonly title: string | null } | null;
  readonly date: { readonly value: AsData<DateTime>; readonly of: DatedFactKind } | Unstated | null;
  readonly kind: { readonly value: string } | Unstated | null;
  readonly standing:
    | {
        readonly value: Exclude<FigureStanding, "undetermined">;
        readonly words: string | null;
        readonly passage: { readonly document: Id<string>; readonly extent: JsonValue } | null;
      }
    | Unstated
    | null;
  readonly standingRemoved?: readonly RemovedNote[];
  readonly by: Actor | null;
};

// ---- what is compared, and how it is judged ----

/** Why two assertions were put side by side, a closed list to which a key is added and none is widened.
 *  - `opposite_roles`: two passages or rules one question rests on, one supporting its claim and one cutting against
 *    it.
 *  - `same_subject`: the claims of two questions tied to one person, body, office, place or other entry.
 *  - `same_passage`: the claims of two questions, each resting on one passage.
 *  - `same_entity`: two cited passages of two documents that both concern one entity, each by a resolution that is
 *    established, where the documents state that they are of different kinds or of different dates.
 *  - `same_question`: two projects' conclusions on one question, whose claims differ in their words.
 *  - `same_payment`: two money facts with the same payer and payee, of the same kind, phase and stage, in periods that
 *    overlap, whose amounts reconciling does not find consistent and nothing tells apart (`CandidateState`). */
// canon:2kffvd — Pairing and judging are separate
// canon:1b32rr — Pairing keys are added, never tuned
// canon:sgy3p3 — Two kinds of assertion are compared: what the team holds and what a source says
// canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export type PairingKey =
  "opposite_roles" | "same_subject" | "same_passage" | "same_entity" | "same_question" | "same_payment";

/** What a key joined two sides by: the key; what it joined them through; and, for `opposite_roles` alone, the role of
 *  each side on that question. It is all that whoever judges them is shown beside the sides, and a member is shown it
 *  too. */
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

/** A judgment that two assertions are no conflict: which; who gave it, the machine or a member; why; when;
 *  whether more stood at a side's place than was read, or may have (`readInPart`), and then it settles nothing: one
 *  given once all is read stands before it; and the id by which its words may be expunged, which no other op answers
 *  to. It is told here, beside the pair, and never as a conflict. A member who thinks otherwise says so with
 *  `flagCandidate` of `slice/contradiction-acts`. */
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

/** What pairs or candidates are asked for: those with a side that is, or is of, a question, a document, a norm or a
 *  money fact; those with a side that is one passage; those joined through, or concerning, one entity; or those of
 *  what a project draws on. To a caller that is no member a document concerns no entity by a text kept inside the team. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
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

/** What a judgment says of a pair. `world`: the sources say what cannot both be so, or the team's claim
 *  and a source do. `record`: two things the team holds cannot both be so. `precision`: one fact at two precisions, or
 *  in two states by what its sources say, as a preliminary count and the final one, which is no conflict. `unrelated`:
 *  they are not about the same matter. `undetermined`: it cannot be told, and that is never forced into one of the
 *  others. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
// canon:wb1wff — The two real cases share a detector, never an obligation
export type JudgmentLabel = "world" | "record" | "precision" | "unrelated" | "undetermined";

// ---- how a candidate stands ----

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

/** Where a candidate stands: each state; in brackets, its mark on the sides (`SideMark`); and what brings and ends it.
 *  An act marked * is kept for `slice/contradiction-acts` (`keepAct`, `takenUpAs`), and told in the same commit
 *  (`contradictionsChangedAfter`).
 *  - no candidate, nor a pair, unless a member flags them: two amounts for one payment (`same_payment`) that differ,
 *    where their sources give them different standings, or a member said in `substrate/money` that they are two
 *    payments, or that they are one and the sources' own dates say which is its later state. Any two others are a pair,
 *    and once judged to conflict a lead, with what is known of each side filled in (`RespectFact`): where nobody has
 *    said whether they are one payment or two, or they are one and neither standing nor date tells its states apart. So
 *    are two passages (`same_entity`), whatever the standing of their documents. What the call may not see of a
 *    standing, a date or what was said of the two counts as not there. Two amounts that are a candidate already stay
 *    one, and a pair, whatever is said or learned of them later: only an act below ends it.
 *  - `open` (`in_tension` for a duty, `plurality`, `lead`): no act decides it. Raised *; `reopened` *; or its question
 *    set aside or divided, with no older act standing. Until any act below.
 *  - `explained` (`explained`): a member said how the two differ (`said_to_differ` *), and some respect isn't shown, or
 *    what showed it was withdrawn, expunged or reopened. The mark is softer, and a duty stays. Until that is shown. One
 *    said where the two stood ends too as another act * decides, or it is reopened * or taken up *. One that its
 *    question concluded, which may be a lead's, ends otherwise only as that question is reopened, set aside or divided.
 *  - `taken_up` (as `open`, and nothing for a lead): its question is at work. `taken_up` *, or that question reopened.
 *    Until that is concluded, set aside or divided.
 *  - `resolved` (`qualified`; `stale`, on the wrong side alone; `held_irreconcilable`; or nothing): with its kind.
 *    `said_to_differ` *, every respect shown or of two projects' conclusions; `one_said_wrong` *; or
 *    `resolved_by_question` *. Until `reopened` *, or its question is.
 *  - `dismissed` (nothing): a lead alone, which a member set down. `dismissed` *. Until `reopened` *.
 *
 *  `said_to_conflict` * and `no_difference_found` * make a duty, until `reopened` *. A deciding act undoes the one
 *  before it, and `reopened` the latest that stands, bringing back none undone before; what a question concluded, only
 *  that question undoes.
 *
 *  What decides, in this order: the question, while it is open or concluded, the one it was last taken up as before any
 *  other; the latest act. A question set aside or divided decides nothing, so a duty waits again. One the call may not
 *  see is passed over: to that call the candidate stands as if nobody had taken it up. What an earlier question
 *  concludes meanwhile is kept, and decides once the later one gives way.
 *
 *  Nothing that happens to a side changes any of this, as that it is no longer held as it was compared, but an
 *  expunging or a purge, which removes the candidate: a duty leaves only by a member's act that resolves it. Where the
 *  team has moved on from a side, that act is one step (`sayOneIsWrong` of `slice/contradiction-acts`). */
// canon:y69pab — A candidate is append-only
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type CandidateState = "open" | "explained" | "taken_up" | "resolved" | "dismissed";

// ---- a candidate, as it is shown ----

/** Who raised a candidate. The machine: the label it gave, which is a proposal and is never put to a member as a
 *  verdict; and its reason, which stays the machine's, `null` once it was expunged, as a member's is. The run is told
 *  to nobody here, whatever it was over, since to leave it out for some alone would tell them that a hidden project
 *  looked. A member: who, and why. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:m3nb22 — A count is a disclosure
export type Raised = { readonly at: Instant; readonly reason: string | null; readonly quoted: AsData<Quoted> } & (
  | { readonly by: "machine"; readonly label: "world" | "record" | "undetermined" }
  | { readonly by: "member"; readonly member: Actor }
);
/** The words of each side that were gone by, as they stand there, or `null` where none were quoted, or where a side's
 *  words cannot be given now or no longer stand there. */
export type Quoted = { readonly a: string; readonly b: string } | null;

/** A respect in which two assertions may differ and both be so. For any two but projects' conclusions: who or what they
 *  are of; when; how much of it; what the words mean; who looked, or how; how exactly; how settled its source says it
 *  is (`standing`); and, of two rules, to whom or to what each applies. For two projects' conclusions: the scope, the
 *  time, the standard gone by, the evidence taken in, or a weighing that is each project's own. That one was wrongly
 *  captured is no difference: it is that one is wrong. That there is a newer figure or text is one, in `standing` or
 *  `time_or_occasion`, and the earlier is not wrong for being earlier. */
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
  | "standing"
  | "applicability"
  | "standard"
  | "evidence"
  | "weighing";

/** Something the record holds that bears on a respect: which respect; what it is; what it is on each side; whether the
 *  two are the same, `null` where that cannot be told; and what states it. `standing` is that of `SideShown`, by its
 *  code, so there is none of a claim or a conclusion. It is the record's and never machine work, it is shown with its
 *  source, and it answers nothing for the member. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export type RespectFact = {
  readonly respect: Respect;
  readonly what: "document_date" | "document_kind" | "entities" | "project" | "standing" | ReconcileDimension;
  readonly a: { readonly value: string; readonly from: string } | Unstated;
  readonly b: { readonly value: string; readonly from: string } | Unstated;
  readonly same: boolean | null;
};

/** What shows a respect, as it is kept: a passage; a question the team has concluded; a fact the record fills in for
 *  it; or, of a difference a question concluded, a leg of the version concluded on that rests on neither a passage nor
 *  a question. */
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
 *  and whether it was misquoted or misread, `null` where it was neither or nobody was asked. Genuine, and both stay: a
 *  subject that said one thing and then another, which is a finding about it; an obligation and an act against it,
 *  with which side is the obligation, which is no determination; a conflict of norms, with what reconciled it, `null`
 *  where nothing does, which is itself a finding; or two sides well supported and irreconcilable, with no choice made.
 *  */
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
      readonly error: "misquoted" | "misread" | null;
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

/** Why a lead was dismissed: the same fact at two precisions or in two states; not about the same matter; or a real
 *  conflict not pursued now. The first two say that the two are no conflict, so count as false ones, though what
 *  tells it may have come later; the third never does. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
export type DismissedAs = "same_fact" | "not_same_matter" | "real_not_pursued";

/** A recommendation that no member has decided on: its proposal, and for each respect in which the two may differ the
 *  machine's reason, which is never the member's; and whether taking a respect from it, as nothing else does, opens it
 *  to everybody who sees both sides (`takingOpens`), as of one from a run over a hidden project, answered until then
 *  only to those who see that project. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export type RecommendationShown = {
  readonly proposal: WorkProposalId;
  readonly respects: readonly { readonly respect: Respect; readonly reason: string }[];
  readonly takingOpens: boolean;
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
 *  resolution; the question it was taken up as, with who did so and when, `null` where nobody has or the caller may not
 *  see it; why it was dismissed, by whom and when; the recommendations open on it; what the record holds that bears on
 *  each respect; the projects a duty waits for that the caller may learn of, which says nothing of any other; for each
 *  of the caller's own projects that may ask the others to resolve it, how that asking stands; what the call is told
 *  went of what was read (`removed`; `removedNotes` of `kernel/passages`); and whether a member's
 *  first act on it opens it to everybody who sees both sides (`firstActOpens`), so that a screen says so first.
 *
 *  One that a run over a hidden project judged is answered only to those who see that project too, until one of these
 *  opens it: any act of a member that `candidateHistory` keeps, an expunging of its words, a recommendation set aside
 *  and its being taken up among them; or `askToResolve`. Reading it opens nothing, nor does a member's judgment or word
 *  that finds it there and writes nothing, a respect recommended, or asking for one.
 *
 *  Of a pair a side's document of which holds a text kept inside the team (`keptFrom` of `intake/text`), whatever is
 *  kept is for members alone: the candidate or judgment of no conflict, all on it, and what it came to. So it is of two
 *  claims that rest on one passage of such a document. To a caller that is no member none of it is there, in any answer,
 *  count, order or refusal, here or in `slice/contradiction-acts`, whether something open joins the two or not. Where
 *  what is asked about is in such a document, `membersOnly` says so, whether or not anything is kept of it; of any
 *  other nothing says that something may be left out. A pair kept so only by a document or a passage that the call may
 *  not see is answered as one with a side it may not see. */
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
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
  readonly removed: readonly RemovedNote[];
  readonly asking: readonly AskingOf[];
  readonly firstActOpens: boolean;
};

/** No candidate has the id, or the call may not see both its sides, or it is a hidden project's still or for members
 *  alone, or it was judged to be no conflict; all answer alike. */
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

/** Why no candidate is answered: none was ever judged there that the call may be told of, which `pairsToCompare` of
 *  `slice/contradiction-acts` says more of; or some were, and each was found to be no conflict or was left out by the weights and states asked for. */
// canon:6yqdpr — "No candidates" is never printed bare
export type NoneShown = "none_judged" | "none_asked_for";

/** Takes what the candidates must be of (`null` for the whole record), weights and states or `null` for any, the
 *  order, a position (or `null`) and a limit, and answers the candidates that meet all of it, the newest first, or,
 *  to follow what was said over time, by the earlier of the two dates their documents state, those with none last;
 *  with how many there were judged to be one fact, at two precisions or in two states, and to be unrelated; where the
 *  first page is empty, why; and `membersOnly`, as `CandidateShown` says, of a document, a passage or an amount asked
 *  about. */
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
    readonly membersOnly?: true;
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
// canon:m3nb22 — A count is a disclosure
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const candidateHistory: Op<
  { readonly candidate: string; readonly after: string | null; readonly limit: number },
  ContradictionPage<CandidateAct>,
  ArgumentsMalformed | CandidateUnknown | PositionMalformed,
  "look"
> = candidateHistoryImpl;

// ---- the marks on a side ----

/** What is said beside a side wherever it is shown, each with its candidate.
 *  - `in_tension`: it is a side of a duty that is open or taken up.
 *  - `explained`: a member said how the two differ, and nothing shows it yet.
 *  - `stale`: a member found it wrong, and why, `null` once that was expunged. It still reads, and nothing that rests
 *    on it moves.
 *  - `qualified`: both sides stand, with the respects they differ in, `null` where they are two attributed opinions,
 *    and what is to be said beside this one.
 *  - `held_irreconcilable`: both sides are held, with no choice made.
 *  - `lead`: it may conflict with another, and nobody has looked.
 *  - `plurality`: another project concluded otherwise.
 *  - `unseen`: it is in conflict with a record the caller may not see, told to a member taking part in a project that
 *    rests on it, with that project, and with nothing of the other side.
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
/** The marks of one side: at most 20, those a duty makes first; whether there are more; and `membersOnly`, as
 *  `CandidateShown` says, of a side in such a document, which has none for a caller that is no member. `removed` is what
 *  went of the conflicts marked, of any a passage that went may have rested on, and, for a member, of any mark that went
 *  with a document; left out where nothing did. */
// canon:tnxf4b — The removal of cited material is never silent
export type SideMarks = {
  readonly marks: readonly SideMark[];
  readonly more: boolean;
  readonly membersOnly?: true;
  readonly removed?: readonly RemovedNote[];
};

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

// ---- for `slice/contradiction-acts` alone ----

/** The hold by which `slice/contradiction-acts`, which alone is given it, raises a candidate, keeps an act on one and
 *  reads one as an act must. What it reads applies the call's sight, but where an item says that it is internal. What
 *  it writes joins the open transaction it is given, waits for nothing and lands in that one commit or not at all: the
 *  rows, their words and the line in `contradictionsChangedAfter`. Whoever opened the transaction arms the scheduler
 *  after it. What `CandidateState` has no way for is a defect and throws. */
export type CandidatesHold = Branded<object, "CandidatesHold">;

/** Takes the hold, the call's context and at most `MARKED_MAX` sides, and answers each as a member meets it, or `null`
 *  for one the call may not see; more than that is a defect and throws. */
export const sidesShown: (
  acting: CandidatesHold,
  ctx: CallContext,
  sides: readonly Side[],
) => Promise<readonly (SideShown | null)[]> = sidesShownImpl;

/** Two sides as they stand now, in the order given; whether a candidate, which keeps any two in one order, has them the
 *  other way round; the conflict over them and the judgment that they are none, each `null` where the call sees none;
 *  and `membersOnly` where neither would be told, as `CandidateShown` says, whether or not there is one. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type PairStanding = {
  readonly a: Side;
  readonly b: Side;
  readonly turned: boolean;
  readonly candidate: CandidateId | null;
  readonly noConflict: JudgedNoConflict | null;
  readonly membersOnly?: true;
};
/** Takes the hold, the call's context, what the pairs must be of (`null` for the whole record) and, in `forAnyone`,
 *  whether they must be pairs for a caller that is no member too; and returns what answers, within this one call, since
 *  it remembers what it read, how at most `MARKED_MAX` pairs stand, each given with what it was joined through, or
 *  `null`. Each is `null` that is no pair for the call, without saying why: a side is not held or not the call's to
 *  see, or what joined them is not; the entity that joined two passages is named by one of their documents only in a
 *  text kept from the call, or by a naming that is disputed or stale; the two are one thing (`SidesOne`); or they are of
 *  something else than was asked about. So is one, to a caller that is no member or `forAnyone`, a side of which is a
 *  rule whose words are kept inside the team, or that is for members alone by what the call may not see. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
export const pairsStanding: (
  acting: CandidatesHold,
  ctx: CallContext,
  about: AboutAsked | null,
  forAnyone?: boolean,
) => Outcome<
  (
    pairs: readonly { readonly a: SideAsked; readonly b: SideAsked; readonly through: JoinedBy["through"] | null }[],
  ) => readonly (PairStanding | null)[],
  AboutUnknown
> = pairsStandingImpl;

/** The words quoted are not in that side, word for word. A fact names each `side`. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
export type QuoteAbsent = "quote_absent";
/** What a judgment or a word over two sides came to: the candidate, the proposal it came as, and whether it was there
 *  already; or that this isn't told, the same whether it was or was not. */
export type CandidateRaised =
  | { readonly candidate: CandidateId; readonly proposal: WorkProposalId | null; readonly already: boolean }
  | { readonly candidate: null; readonly proposal: null; readonly already: null; readonly membersOnly: true };
/** Takes the hold, the open transaction, the act's context, two sides in either order, what joined them (`null` where a
 *  member put them side by side), the judgment, with the words of each side it goes by and the proposal it came as, or
 *  `null` for a member's own word that the two conflict, and the reason; and writes the candidate, each quotation as
 *  its place in the side, and answers it; or refuses. Who raised it, and in which run, the context says.
 *
 *  Where the call sees a conflict over the two already, nothing is written and that one is answered, with its proposal;
 *  so is a judgment that they are none, but to a member who says that they are one, whose candidate stands beside it.
 *  One that is a hidden project's still, which the call may not see, is told of to nobody, and gives way to one that
 *  everybody may see. Of a pair that is for members alone (`CandidateShown`) the answer to a caller that is none is
 *  `membersOnly` and nothing else, one there already found all the same. `record` is for two things the team itself
 *  asserts, and `world` for any others. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const raiseCandidate: (
  acting: CandidatesHold,
  tx: Transaction,
  ctx: CallContext,
  raised: {
    readonly a: SideAsked;
    readonly b: SideAsked;
    readonly joined: JoinedBy | null;
    readonly judged: {
      readonly label: JudgmentLabel;
      readonly quoted: NonNullable<Quoted>;
      readonly proposal: WorkProposalId;
    } | null;
    readonly reason: string;
  },
) => Outcome<CandidateRaised, SideUnknown | SidesOne | QuoteAbsent | TextMalformed, OffendingItems> =
  raiseCandidateImpl;

/** One time that a member said how two sides differ, where they stood or as a question's conclusion: each respect, with
 *  the recommendation it was taken from; the respects recommended then that the call may see; whether it is shown now;
 *  whether it was undone since; by whom and when. */
export type DifferenceSaid = Pick<Difference, "shown" | "by" | "at"> & {
  readonly respects: readonly Pick<RespectSaid, "respect" | "accepted">[];
  readonly recommended: readonly Respect[];
  readonly undone: boolean;
};
/** One side of a candidate: whether it is held as it was compared, and its words, `null` where they can't be given. */
export type SideStanding = { readonly side: Side; readonly held: boolean; readonly words: string | null };
/** A candidate as an act on it is judged, from the rows alone, as the call sees it: both sides; what joined them, as
 *  `CandidateShown` has it; whether the machine raised it, the label (`null` for a member's own word), and when; its
 *  weight and state; the question that decides it; how often it was taken up, by a question the call may not see too,
 *  which is told to nobody; the act that made it a duty; why it was dismissed; whether an act stands that `reopened`
 *  would undo, none while a question decides; whether a member did anything on it; how members said that the two
 *  differ, newest first; the recommendations open on it, taken up or not; and whether an item tells the caller of it
 *  (`told`): as one taking part in a project that draws on a side, or, where they may learn of none, as anybody who
 *  sees both; but one that is a hidden project's still, in that project alone. */
// canon:m3nb22 — A count is a disclosure
export type CandidateToActOn = {
  readonly candidate: CandidateId;
  readonly a: SideStanding;
  readonly b: SideStanding;
  readonly joined: JoinedBy | null;
  readonly raised: { readonly machine: boolean; readonly label: JudgmentLabel | null; readonly at: Instant };
  readonly weight: Weight;
  readonly state: CandidateState;
  readonly takenUp: TakenUpAs | null;
  readonly timesTakenUp: number;
  readonly madeDuty: Pick<CandidateAct, "act" | "did" | "at"> | null;
  readonly dismissedAs: DismissedAs | null;
  readonly undoable: boolean;
  readonly touched: boolean;
  readonly differences: readonly DifferenceSaid[];
  readonly recommended: readonly RecommendationShown[];
  readonly told: boolean;
};
/** Takes the hold, the call's context and a candidate, by its id, by any question it was taken up as, which `takenUp`
 *  then is, or by a recommendation open on it; and returns it as it stands, after the writes before in an open
 *  transaction, or `null` where the call doesn't see it whole, with what it was named by; or, with `forAnyone`, where
 *  it isn't there for a caller that is no member. */
export const candidateToActOn: (
  acting: CandidatesHold,
  ctx: CallContext,
  of:
    | { readonly candidate: string; readonly forAnyone?: true }
    | { readonly question: string }
    | { readonly recommendation: string },
) => CandidateToActOn | null = candidateToActOnImpl;
/** Takes the hold, the call's context, a position (or `null`) and a limit, and returns the conflicts the call sees
 *  whole, newest first, for the items and the counts made of them. */
export const candidatesToTell: (
  acting: CandidatesHold,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<ContradictionPage<CandidateToActOn>, PositionMalformed> = candidatesToTellImpl;

/** How two sides differ, to be kept: each respect, with the open recommendation it is taken from, and what shows it,
 *  found to be held and the member's to see; and what is to be said beside each side. */
export type DifferenceToKeep = {
  readonly respects: readonly (Pick<RespectSaid, "respect" | "accepted"> & { readonly shownBy: readonly Evidence[] })[];
  readonly said: Difference["said"];
  /** When what shows it was read, where the act waited since. */
  readonly asOf?: Instant;
};
/** What shows a difference is of a file or a document that went since it was read. */
export type EvidenceGone = "evidence_gone";
/** What was done on a candidate, to be kept, by the names of `CandidateAct`, with what it decided and the member's
 *  words. What a question concluded that something doesn't show is kept as `said_to_differ`. */
export type ActToKeep =
  | { readonly did: "said_to_conflict" | "no_difference_found" | "reopened"; readonly words: string }
  | ({ readonly did: "said_to_differ"; readonly words: string | null } & DifferenceToKeep)
  | { readonly did: "one_said_wrong"; readonly wrong: SideName; readonly words: string }
  | { readonly did: "dismissed"; readonly as: DismissedAs; readonly words: string | null }
  | {
      readonly did: "recommendation_set_aside";
      readonly recommendation: WorkProposalId;
      readonly words: string | null;
    }
  | {
      readonly did: "resolved_by_question";
      readonly question: QuestionId;
      readonly turnedOut:
        | ({ readonly kind: "differ" } & DifferenceToKeep)
        | Exclude<Resolution, { readonly kind: "differ" }>;
    };
/** Takes the hold, the open transaction, the context of the member's act, a candidate and what was done, and keeps it
 *  as that member's: the act, its words, what shows each respect, and which recommendations were open then; and answers
 *  it; or refuses, where the call sees no such candidate, a text can't be held or what shows a respect went. Which act
 *  gives way is read from the rows, by `CandidateState`; how the candidate then stands, `candidateToActOn` answers.
 *  Whether the act may be made is judged by whoever calls, in the same transaction. */
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const keepAct: (
  acting: CandidatesHold,
  tx: Transaction,
  ctx: CallContext,
  candidate: CandidateId,
  act: ActToKeep,
) => Outcome<
  { readonly act: Sha256Hex; readonly at: Instant },
  CandidateUnknown | TextMalformed | EvidenceGone,
  OffendingItems
> = keepActImpl;
/** A question a candidate was taken up as, and which of its legs each side is. */
export type TakenUpAs = {
  readonly question: QuestionId;
  readonly legs: { readonly a: LegKey; readonly b: LegKey };
};
/** Takes the hold, the open transaction in which a question was opened of a candidate, the context of the member's act,
 *  the candidate and the question, and keeps, as `keepAct` does, that it was taken up as that; or refuses. From then on
 *  the question's own state decides. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export const takenUpAs: (
  acting: CandidatesHold,
  tx: Transaction,
  ctx: CallContext,
  candidate: CandidateId,
  as: TakenUpAs,
) => Outcome<true, CandidateUnknown> = takenUpAsImpl;

/** Takes the hold, the open transaction, the call's context, a new proposal's id, the request it answers, or `null`, a
 *  candidate, and for each respect one sentence of reason; and holds them until a member decides, marked as the
 *  machine's or the member's who sent them; or refuses. The same respects again are held once, and the first proposal
 *  answered. It is no act on the candidate, opens it to nobody and is in no feed. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
export const holdRecommendation: (
  acting: CandidatesHold,
  tx: Transaction,
  ctx: CallContext,
  recommended: {
    readonly proposal: WorkProposalId;
    readonly request: WorkRequestId | null;
    readonly candidate: CandidateId;
    readonly respects: RecommendationShown["respects"];
  },
) => Outcome<{ readonly proposal: WorkProposalId }, CandidateUnknown | TextMalformed, OffendingItems> =
  holdRecommendationImpl;
/** Takes the hold, the call's context and what is asked of open proposals, and returns the recommendations no member
 *  has decided on, in the order made, on candidates the call may see that are neither closed nor taken up. */
export const recommendationsOpen: (
  acting: CandidatesHold,
  ctx: CallContext,
  asked: OpenProposalsAsked,
) => readonly OpenProposal<{
  readonly candidate: CandidateId;
  readonly respects: RecommendationShown["respects"];
}>[] = recommendationsOpenImpl;

/** Takes the hold and a limit, and returns the questions to be handed back by `handBack` of `slice/citing`, since a
 *  side of the candidate each was taken up as was expunged or purged, so that nobody is answered it again: listed from
 *  the turn that hears of it, though the candidate's removal waits for a litigation hold, and until noted, so that a
 *  turn which was stopped loses none. Until then nobody can conclude it. Internal: it applies no sight. */
export const questionsToHandBack: (acting: CandidatesHold, limit: number) => readonly QuestionId[] =
  questionsToHandBackImpl;
/** Takes the hold, the open transaction in which a question was handed back, or was found to be held no longer, and the
 *  question, and notes it. */
export const noteHandedBack: (acting: CandidatesHold, tx: Transaction, question: QuestionId) => void =
  noteHandedBackImpl;

// ---- a conflict with a record the member may not see ----

/** One time that a project's own words were expunged: by whom, when and why, `null` once that was expunged too. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type WordsExpunged = { readonly by: Actor; readonly at: Instant; readonly reason: string | null };

/** What the projects holding the sides of a conflict have asked of each other, as one of them is told: who of the
 *  project asked to resolve it, when and in what words, with each time these were expunged, or `null`; whether another
 *  project holding a side has asked, never which nor how many; the projects named: a project anybody may learn of
 *  whose own conclusion is the other side, and, once every project holding a side has asked, each of them; and whether
 *  that has happened. `everyoneAsked` is `true` only where another project asked too, so one that asks alone learns
 *  nothing of whether any other holds a side. Once named, projects stay named; one that comes to hold a side later is
 *  named when it asks.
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
  readonly asked: {
    readonly by: Actor;
    readonly at: Instant;
    readonly words: string | null;
    readonly expunged: readonly WordsExpunged[];
  } | null;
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
 *  it rests on with a record the member may not see, newest first. One whose both sides they see `candidates` answers,
 *  with the same asking. The answer is the same however many projects hold the other side, hidden or not, but for what
 *  `UnseenConflict` says. */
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
 *  about; or there is none. All answer alike.
 *  A caller who sees both sides is answered as one who sees their project's alone. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type ConflictUnknown = "conflict_unknown";
/** The conflict no longer stands, as the caller may see it. What was asked and answered can still be read. */
export type ConflictEnded = "conflict_ended";
/** Takes a project the member takes part in, a conflict it holds a side of that not every member may see whole, and
 *  words for its own members, or `null`; and says for the project that it would like the conflict resolved. A member
 *  who sees both sides may ask as one who sees one does, for each of their projects by itself. The other projects learn
 *  that one has asked. When every project holding a side has, each is named to the members of the others, a hidden one
 *  among them, and nothing of what it holds is; the screen says so first. A project that has asked is answered as it
 *  did. Rung: terminal; it can never be undone. */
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
/** A response, as a member of a project reads it: the project; the text, `null` once it was expunged; what was shared;
 *  when; and, of their own project alone, who wrote it and each time it was expunged, the latest first. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export type ConflictResponse = {
  readonly project: Id<string>;
  readonly text: string | null;
  readonly cover: string | null;
  readonly reach: string | null;
  readonly at: Instant;
  readonly by: Actor | null;
  readonly expunged: readonly WordsExpunged[];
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

/** What an item about a conflict with an unseen record says: that something the project rests on is in one; that
 *  another project asked to resolve it; that every project is named; or that another project responded. */
export type UnseenCode = "unseen_record" | "another_asked" | "projects_named" | "responded";

/** The kind of item this package puts before members, for the composition root to bind to the catalog: a conflict with
 *  a record the member may not see, a To-do each, to the members taking part in each project that `unseenConflicts`
 *  tells of it, addressed to whoever takes it. It can't be muted, and leaves only when the conflict ends. Its door is
 *  `askToResolve`, then `respondToConflict`, which are what the project can do towards that. A duty and a plurality are
 *  one kind here, since two would tell what the other side is. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:csg1xb — Noticed item, To-do and Status item
export const UNSEEN_ITEMS: readonly [unseenConflicts: ItemKind<UnseenCode>] = UNSEEN_ITEMSImpl;

// ---- removing what may not be held ----

/** Something written here that may be expunged: the words of an act, by the act; the words of a recommendation, by its
 *  proposal; why the candidate was raised, or was judged no conflict; or what a project said as it asked, or a
 *  response, by its instant, or, once that is gone, why it went. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedWords =
  | { readonly act: string }
  | { readonly recommendation: string }
  | { readonly raised: true }
  | { readonly asked: { readonly project: string } }
  | { readonly response: { readonly project: string; readonly at: string } };
/** The candidate holds no such words, or the call may not see them; a fact names each, as `words`, by what it was asked
 *  for. */
export type NothingThere = "nothing_there";
/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a candidate, which words, the ground and why, and removes those words for good, with the same words wherever
 *  else an act on the candidate wrote them; what was done stays, by whom and when, and what it decided. Whoever could
 *  see the words is told that they were expunged and by whom, and why where it was those words the member named; of a
 *  response, the other projects only that it was. What a side says is not here: it goes with the side. The words of a
 *  project's asking or response are removed only by a member taking part in it, who need see no more of the candidate
 *  than `conflictResponses` answers them, whether or not the conflict still stands. All other words need both sides
 *  seen; those of a judgment of no conflict are named by the id that judgment carries. Under a litigation hold the
 *  confidential ground waits; of one project's own words alone that is a hold on the project, and otherwise any in the
 *  team. It asks for the password. Rung: terminal; it can never be undone. */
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
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | CandidateUnknown
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromCandidateImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold stood or could not be asked, in order: from which candidate, what the hold was asked of
 *  (`over`: the project, of its own words alone; `null` where any hold in the team covers them), by which its placers
 *  are found, on what ground, by whom and when, and which of the two it was. It is for the package that keeps the
 *  holds, which owes whoever placed one word of it. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const contradictionsExpungedUnderHold: (
  contradictions: Contradictions,
  after: ContradictionPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ContradictionPosition;
    readonly candidate: CandidateId;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ContradictionPosition | null;
} = contradictionsExpungedUnderHoldImpl;

// ---- for the packages above, and below ----

/** What a leg names, as its marks are asked for: a side, or the whole of a norm, whose `portion` is `null`. */
export type SideRestedOn = Side | { readonly rule: { readonly norm: NormId; readonly portion: null } };
/** Takes the handle, the call's context and at most `MARKED_MAX` things that legs name, and returns what `marksOn`
 *  answers of each, and what lies in it beside: of a passage, the marks of the amounts read from it too; of a whole norm,
 *  those of every portion of it that is a side. The scheduler's own context, which sees the whole record, is given every
 *  mark of a side, and never `more`. It is for a package that shows or weighs what a leg rests on; more than that many
 *  things is a defect and throws. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const tensionsOn: (
  contradictions: Contradictions,
  ctx: CallContext,
  sides: readonly SideRestedOn[],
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
 *  `false` where any of this page could not be read. It is read again then: one that wasn't read is one not disclosed,
 *  so no case is signed until it is. `removed` is what went of these conflicts, or, on the first page, of one that a leg's
 *  passage is found to be in no more: for whoever prepares, and never in a case. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
export type Disclosures = ContradictionPage<ToDisclose> & {
  readonly whole: boolean;
  readonly removed?: readonly RemovedNote[];
};
/** Takes the handle, the context of the publishing member's call, the project that publishes, a question and the
 *  version its case pins, and a position or `null`, and returns what of it must be disclosed: conflicts with a side
 *  that is the version's claim, the conclusion of that project standing on it, or what one of its legs names. A leg on
 *  another question names the claim that question stands on, and the conclusion of that project on it. It reaches that
 *  one level and no deeper, which whoever publishes says. It goes by the pinned version, whether or not that is held
 *  still.
 *
 *  A conflict is in the answer though the member may not see its other side, in whatever hidden project that is, a
 *  member's own private matter among them, of which the answer tells nothing. One that only a run over a hidden project
 *  has judged is not, nor, to a caller that is no member, one that is for members alone (`CandidateShown`). A side
 *  found wrong is in no conflict any more and is not here: `tensionsOn` says it, for whoever
 *  publishes to be shown beside this. It blocks nothing: a case is refused only for one it does not disclose.
 *
 *  It may be asked in the system's own context too, by what tells nobody of a conflict they may not see: each whose two
 *  sides are held is then `in_tension`, `explained` or `held_irreconcilable`, and none `unseen`; and of a side's document
 *  the title is `null` and the date `not_read`, since ops alone tell them. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:g2hjvc — The disclosure reaches one level, and says so
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
export const conflictsToDisclose: (
  contradictions: Contradictions,
  ctx: CallContext,
  finding: { readonly project: Id<string>; readonly question: Id<string>; readonly version: string },
  after: string | null,
) => Promise<Outcome<Disclosures, QuestionUnknown | VersionUnknown | PositionMalformed>> = conflictsToDiscloseImpl;

/** A position in the feed of what changed here. Positions only increase. */
export type ContradictionPosition = Branded<number, "ContradictionPosition">;
/** Something that changed between two sides: the candidate; both sides, and whether each is held still; the documents an
 *  amount was read from (`readFrom`), by which whoever cites a passage rests on it, several where its table was declared
 *  from several, and none for any other side; its weight and where it stands now, as the whole record has it; the side
 *  found wrong, or `null`; when the candidate was raised; and when this changed. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export type ContradictionChanged = {
  readonly position: ContradictionPosition;
  readonly candidate: CandidateId;
  readonly a: Side;
  readonly b: Side;
  readonly held: { readonly a: boolean; readonly b: boolean };
  readonly readFrom: { readonly a: readonly Id<string>[]; readonly b: readonly Id<string>[] };
  readonly weight: Weight;
  readonly state: CandidateState;
  readonly stale: SideName | null;
  readonly raised: Instant;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the changes since, in
 *  order, each as the candidate stands when it is read; an answer of none may still have a position to read on from.
 *  A finding published before the conflict was found is told of by it too, and its edition stays as it was signed.
 *  One judged to be no conflict is not in it, nor one that is a hidden project's still, which no case must disclose
 *  either: the act that opens one is told, so a case held back by this feed misses nothing that signing would refuse.
 *  Internal: it applies no sight, and whoever tells of a change asks here again, in the reader's own call, what they
 *  may be told. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const contradictionsChangedAfter: (
  contradictions: Contradictions,
  after: ContradictionPosition | null,
  limit: number,
) => { readonly changes: readonly ContradictionChanged[]; readonly next: ContradictionPosition | null } =
  contradictionsChangedAfterImpl;

/** Takes the handle and a passage that a leg or an edition cites, and returns every name by which a side at it is told
 *  here: that one, and another once its letter's file gave way. Internal: it applies no sight. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
export const passagesNow: (contradictions: Contradictions, passage: PieceNamed) => readonly PieceNamed[] =
  passagesNowImpl;

/** What a side is known by to whoever cites it: itself, a conclusion by its project, question and version; or what it is
 *  in: the document of a passage; a document that an amount was read from; or the norm of a rule, or the document that
 *  states it. */
export type SideNamed =
  | Exclude<Side, { readonly conclusion: unknown }>
  | { readonly conclusion: Omit<Extract<Side, { readonly conclusion: unknown }>["conclusion"], "digest"> }
  | { readonly in: Id<string>; readonly what: "passage" | "amount" | "rule" };
/** A conflict that is answered to nobody any more: the names given that each of its sides is known by; every change that
 *  was put in the feed of it, in order; whether a case had to disclose it from the last of these until it went, `null`
 *  where that can't be told; when it was raised; and when this package knew it gone, `null` where it doesn't yet. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export type ConflictGone = {
  readonly a: readonly SideNamed[];
  readonly b: readonly SideNamed[];
  readonly changes: readonly { readonly position: ContradictionPosition; readonly at: Instant }[];
  readonly wasOwed: boolean | null;
  readonly raised: Instant;
  readonly went: Instant | null;
};
/** Takes the handle and names that a case has, and returns each conflict of which a side is known by one of them and that
 *  went since what a side is of was purged or expunged. No other is told of, nor which it was, nor anything of a side
 *  that isn't among the names; its removal leaves digests of these alone. One that no case ever had to disclose is left
 *  out, as is one that `contradictionsChangedAfter` never tells. In a copy put back it says nothing of what went before.
 *  Internal: that something was purged is told to nobody. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const conflictsGone: (contradictions: Contradictions, named: readonly SideNamed[]) => readonly ConflictGone[] =
  conflictsGoneImpl;

/** Takes the handle, and returns the reader `intake/review` asks whether a document is contested
 *  (`registerContested`): whether a passage of it, or an amount read from one, is a side of a conflict that a member
 *  raised or took up and that nobody has resolved or dismissed. A lead that only a machine has seen makes no
 *  document contested. One the call may not see both sides of is not counted, unless the call is told of it as an
 *  unseen one; `null` where what is held cannot be read, and, to a caller that is no member, of every document that
 *  holds a text kept inside the team. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const contestedReader: (contradictions: Contradictions) => ContestedReader = contestedReaderImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the conflicts seen by somebody outside those projects, a side of which is
 *  of one of them or whose difference one shows, that a member raised or did anything on. What only a machine found
 *  rests on nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader: (contradictions: Contradictions) => RestingReader = restingReaderImpl;
