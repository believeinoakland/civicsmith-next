// The contract of `slice/question-reading`: what a question is worth, and what a member reads of it. What a leg may
// rest on, what it has earned from the record and what became of it; the strength that follows, worked out by
// `slice/basis`' method each time it is asked for, and what would change it; the chains between questions; every read
// of a question, its history and what rests on it; the search over questions; and the record's flag on one.
//
// The question itself is kept and written by `slice/question-keeping`, and this package neither keeps nor writes one.
// The acts that ask a question and change it as a whole are `slice/inquiry`'s, those on its evidence `slice/citing`'s.
// What a project makes of a question is `slice/project-stances`'; which findings a change reaches,
// `slice/reevaluation`'s. It lives in the meaning scope.
//
// A question the call may not see answers exactly as one that does not exist, in every item that takes a context, and
// is left out of every list and count. Two things are said of what a caller may not see, and no more. Of a leg:
// `withheld`, that the question rests on something they may not see, with no id, kind, role or number; the one strength
// everybody is given counts it all the same. Of a project: nothing, not even in a refusal. No answer depends on whether
// a hidden project draws on a question. Whether a leg's target is seen is told by `targetsSeen` of
// `slice/question-keeping` alone, and whether an act on a question is, by its `linesSeen` and `movesSeen`.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Audience } from "@civicsmith/intake-inbox";
import type { PurposeWordsReader } from "@civicsmith/intake-interpretation";
import type { AsideAct, Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { QuestionCheck } from "@civicsmith/kernel-credentials";
import type { DimensionHold, DimensionsReader, FindField } from "@civicsmith/kernel-dimension";
import type { Branded, GradeLetter, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import type {
  Author,
  Axis,
  Bound,
  ChainFacts,
  CreditLevel,
  CuttingLegInGround,
  FrozenStrength,
  GradingVersion,
  Ground,
  GroundEmpty,
  GroundLabelRefused,
  HunchGraded,
  Independence,
  InertWhy,
  LegKindUnknown,
  LegMalformed,
  LegNever,
  LegRole,
  LegTarget,
  LetterNotOnAxis,
  LetterWithoutReferent,
  LoweredBy,
  OriginKind,
  Support,
  UndeterminedWhy,
} from "@civicsmith/slice-basis";
import type {
  CitedReader,
  Contents,
  NotCitableNow,
  ObservationWithdrawn,
  PieceNamed,
  PlaceRefused,
} from "@civicsmith/slice-content";
import type { Drawing, Inquiries, VersionUnknown, WaitShown } from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import type {
  ActDone,
  AppliedHere,
  CitedReading,
  ConclusionMade,
  HeldBasis,
  HeldFlagEvent,
  HeldLeg,
  HeldQuestion,
  HeldQuestions,
  HeldVersion,
  HunchCleared,
  LegKey,
  LegStood,
  QuestionId,
  QuestionOrigin,
  QuestionState,
  QuestionUnknown,
  RestsOnLimited,
  Seen,
  Subject,
  SubjectAsked,
  WaitId,
} from "@civicsmith/slice-question-keeping";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import { chainOf as chainOfImpl, chainTold as chainToldImpl } from "./src/chain.ts";
import {
  drawingsOf as drawingsOfImpl,
  hunchesToClear as hunchesToClearImpl,
  INQUIRY_PAGE_MAX as INQUIRY_PAGE_MAXImpl,
  NAMING_MAX as NAMING_MAXImpl,
  QUESTION_READING_PACKAGE as QUESTION_READING_PACKAGEImpl,
  questionHistory as questionHistoryImpl,
  questions as questionsImpl,
  questionsNaming as questionsNamingImpl,
  readQuestion as readQuestionImpl,
  restingOn as restingOnImpl,
  strengthOf as strengthOfImpl,
  whatIf as whatIfImpl,
} from "./src/declare.ts";
import { INQUIRY_FIND_FIELDS as INQUIRY_FIND_FIELDSImpl } from "./src/find.ts";
import {
  flagOf as flagOfImpl,
  isFlagEventTold as isFlagEventToldImpl,
  movesOn as movesOnImpl,
  movesSeen as movesSeenImpl,
  settleFlag as settleFlagImpl,
} from "./src/flag.ts";
import { questionMarkable as questionMarkableImpl } from "./src/history.ts";
import {
  citableStill as citableStillImpl,
  judgeLeg as judgeLegImpl,
  lettersJudged as lettersJudgedImpl,
} from "./src/judge.ts";
import { questionReadingRebuild as questionReadingRebuildImpl } from "./src/letters.ts";
import { purposeWordsReader as purposeWordsReaderImpl, questionCheck as questionCheckImpl } from "./src/listed.ts";
import { originsMark as originsMarkImpl } from "./src/marks.ts";
import { QUESTION_READING_READINGS as QUESTION_READING_READINGSImpl } from "./src/readings.ts";
import {
  basesHeld as basesHeldImpl,
  citedReader as citedReaderImpl,
  evidenceOn as evidenceOnImpl,
  restingReader as restingReaderImpl,
} from "./src/resting.ts";
import { legRead as legReadImpl, underivedMoves as underivedMovesImpl } from "./src/show.ts";
import {
  registerAcceptedFindings as registerAcceptedFindingsImpl,
  registerSuggestedVersions as registerSuggestedVersionsImpl,
  startQuestionReading as startQuestionReadingImpl,
} from "./src/start.ts";
import {
  axesRead as axesReadImpl,
  basisRead as basisReadImpl,
  conclusionRead as conclusionReadImpl,
} from "./src/strength.ts";
import { wordsCited as wordsCitedImpl } from "./src/words-cited.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  It keeps the letters a search asks for, each with the instant it stood, from which no reading of strength
 *  answers, and how far its consumer has read. Neither leaves with a copy, and none is a source's. */
// canon:xndp3h — Strength is derived, never stated
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_READING_PACKAGE: PackageDeclaration<MeaningScope> = QUESTION_READING_PACKAGEImpl;
/** What its rows name, for an export: nothing, since none of them leaves. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_READING_READINGS: OwnerReadings = QUESTION_READING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type QuestionReading = Branded<object, "QuestionReading">;

/** What it is given at startup: its store handle; its holds on ops, the scheduler and the registry of dimensions, with
 *  that registry's reader, by which a cited connection is derived again; its hold on the record, for reading; the
 *  question as it is held, and inquiry's handle; the handles of the packages whose records a leg rests on or is judged
 *  by, that of what was read of a document among them, by which a text cleared is told, and provenance's, by which who
 *  issued a document is; authority's readers of what may be told of a project and of who may contribute; the team's
 *  jurisdiction, in whose zone a day is read; the clock and the randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started. That context sees the whole record, so that the letters of one question are the same whoever reads it;
 *  nothing is written under it but those kept for a search, and what is read under it is shown to nobody who may not
 *  see it. A body's lines are read through the registry of dimensions, since the ops of organisations refuse that
 *  context; its handle is asked for the mark of those lines alone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type QuestionReadingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly dimension: DimensionHold;
  readonly dimensions: DimensionsReader;
  readonly held: HeldQuestions;
  readonly inquiries: Inquiries;
  readonly contents: Contents;
  readonly text: TextKeeping;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly provenance: Provenance;
  readonly sources: Sources;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly money: Money;
  readonly time: Time;
  readonly analysis: Analysis;
  readonly fence: ProjectFence;
  readonly position: PositionReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what it is given; registers its dimension and its consumer; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after `slice/inquiry` and before
 *  `slice/citing`; it then gives the readers at the end of this contract to the packages that ask for them. Every op
 *  looks, and admits a member's session and the assistant; none admits a caller with no credential. What is offered
 *  to packages as a read answers any context by its sight, the scheduler's and that of a member who is away among
 *  them.
 *
 *  **Dimension.** Its record type is a question, whose bundles `slice/question-keeping` owns and which is answered
 *  to a search by `INQUIRY_FIND_FIELDS`, and its one relationship kind is a hunch: while a hunch is held, it joins
 *  the question to what the hunch leg names, and is walked only in that question. No other leg is walked.
 *
 *  **`question-letters`,** its consumer, works out anew the letters a search asks for of each question that changed
 *  or was flagged, and of each that comes to rest on it as deep as a reading goes, learning of both from the feed
 *  (`heldChangesAfter`). So a search may for a moment show the letters that stood before, with the instant they
 *  stood; no strength is read from them. It takes a bounded batch a firing, keeps its own position, does its work
 *  before it marks it done, and wants no wake with nothing to do. What has waited longer than a whole cadence goes
 *  first; the rest in the order of what each question serves (`servesNow`), and of those alike the longest waiting. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startQuestionReading: (
  start: QuestionReadingStart,
) => Outcome<
  QuestionReading,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startQuestionReadingImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: the
 *  letters a search asks for, which never leave, are owed again for every question, so that its consumer works them
 *  out; until it has, a search answers them as undetermined. The composition root registers it with the package that
 *  puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const questionReadingRebuild: (reading: QuestionReading) => OwnerRebuild = questionReadingRebuildImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const INQUIRY_PAGE_MAX: 200 = INQUIRY_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type InquiryPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- what a leg may rest on ----

/** What a leg is to rest on, as an act is given it: a place in a document or an observation, `null` for the whole of
 *  it; or a target of any kind, as `slice/basis` reads one, a passage's among them where it is already marked. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:t8dwf6 — A portion means only that portion
export type RestsAsked =
  { readonly document: string; readonly place: JsonValue | null } | { readonly target: JsonValue };

/** The letters a member states on a leg, each `null` for none. A letter may only be one the record earns there or
 *  weaker, with one exception: on connection a member may state D on a leg of any kind, on their own word that what it
 *  names bears on the question, and says how in the leg's note. Where the record earns no connection there, or cannot
 *  tell, that D is then the leg's one bound on connection, and counts. No letter is ever needed. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
// canon:55n1ah — Grade D rests on a person's word alone
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
export type LettersStated = { readonly capture: GradeLetter | null; readonly connection: GradeLetter | null };

/** What the leg names is not held, or not at the edition, portion or occurrence named; or the call may not see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TargetUnknown = "target_unknown";
/** What the leg names is retired, dismissed or divided, or is an edition the team has withdrawn, and nothing newly cites
 *  it. One replaced by a newer edition is cited all the same. */
// canon:qcd0r4 — Nothing the team has retired may be cited
// canon:1zq178 — A retired object is not citable by any path
export type TargetRetired = "target_retired";
/** The connection cited does not derive again by its method as of its date. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type ConnectionUnderived = "connection_underived";
/** No acceptance of the other team's finding at that edition is in force, or whether one is cannot be told. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type AcceptanceAbsent = "acceptance_absent";
/** The question would rest on itself. The items are the circle: the questions in order, beginning and ending with this
 *  one. A question on the way that the call may not see is left out of them. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export type CircleFound = "circle_found";
/** A letter is stated that is stronger than what the record earns there; or where it earns none or cannot tell, save
 *  the member's own D on connection. */
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export type LetterUnearned = "letter_unearned";
/** D is stated on connection with no note saying how what the leg names bears on the question. */
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export type BearingUnsaid = "bearing_unsaid";
/** What the leg names is limited to some projects, and the question is not. The items name it. The member decides: said
 *  again with `limited` as `true`, it is cited, and whoever may not see it is told that something is withheld. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type TargetLimited = "target_limited";

/** Why a leg cannot rest on what is named. A connection that says only that two things may conflict
 *  (`in_tension_with`) is a lead, and is refused as one (`leg_never`). What the refusal beneath tells goes with it,
 *  such as what a place lies `outside`; and of what is never a leg, a fact tells its `kind`. */
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export type TargetRefused =
  | LegMalformed
  | LegKindUnknown
  | LegNever
  | TargetUnknown
  | TargetRetired
  | TargetLimited
  | ConnectionUnderived
  | AcceptanceAbsent
  | RestsOnLimited
  | CircleFound
  | NotCitableNow
  | PlaceRefused
  | ObservationWithdrawn;
/** Why a leg cited before cannot be cited anew as it stands, by a version written or taken up again or a division:
 *  what it names is gone, retired, withdrawn or no longer accepted, or is limited to projects that the question is
 *  not, with the member not having said so (`limited`), or the question would rest on itself. Facts name each `leg`
 *  the call may see; for one it may not see the code is answered alone. An act made within another package's
 *  transaction, which can wait for nothing, judges an occurrence by its obligation alone (`substrate/obligations`'
 *  `obligationOf`, which answers at once). */
// canon:1zq178 — A retired object is not citable by any path
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export type LegUncitable =
  | TargetUnknown
  | TargetRetired
  | TargetLimited
  | ObservationWithdrawn
  | ConnectionUnderived
  | AcceptanceAbsent
  | RestsOnLimited
  | CircleFound;
/** Why a letter or a mark cannot stand on a leg. Facts tell the `axis` of the letter and, of one unearned, the
 *  letter `earned` there, `null` for none. */
export type LettersRefused = LetterWithoutReferent | HunchGraded | LetterNotOnAxis | LetterUnearned | BearingUnsaid;

/** No leg of that key is in the basis named, or it is one the call may not see. A fact names the `leg` where several
 *  were given. */
export type LegUnknown = "leg_unknown";

/** A leg to be judged, by `judgeLeg`: `cited`, one a member or a proposal cites now, by what it is to rest on;
 *  `carried`, one cited before, which is to be written again as it stands; or `standing`, one of the live basis
 *  whose role, letters, mark or note alone change. */
export type LegToJudge =
  | { readonly as: "cited"; readonly rests: RestsAsked; readonly role: LegRole }
  | { readonly as: "carried"; readonly leg: HeldLeg }
  | { readonly as: "standing"; readonly leg: HeldLeg };
/** A leg judged fit, opaque: what it rests on, what that has earned, and how it stands. It serves in the call it was
 *  made in, and in no other. */
export type LegJudged = Branded<object, "LegJudged">;
/** Takes the handle, the call's context, the question the leg is for, or for one not made yet to whom it will be
 *  limited and what it will be about, a leg, and whether something limited is cited knowingly; and judges whether
 *  the leg may rest there now, or refuses, the facts naming the `leg` where it is carried and the call may see it.
 *  It is the one judge of that, for a leg cited now and for one carried on: the first is refused by any code of
 *  `TargetRefused`, the second by those of `LegUncitable` alone. One `standing` cites nothing new and is never
 *  refused: what it earns now is judged. A `limited` that no words of the member's own said is never taken as said.
 *
 *  It is asked before the act opens its transaction, by every act that may wait, since four things can be read only
 *  by waiting: the cells of a register's kept file (`cite` of `slice/content`), an occurrence (`occurrenceAt` of
 *  `substrate/obligations`), a document's connections (`connectionsOf` of `substrate/ties`), and what one of them earns
 *  a passage (`portionEarns` of `slice/content`). All else answers at once and is read again by `citableStill`. A passage is made content here, before the leg is written. */
// canon:1zq178 — A retired object is not citable by any path
// canon:qcd0r4 — Nothing the team has retired may be cited
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
export const judgeLeg: <L extends LegToJudge>(
  reading: QuestionReading,
  ctx: CallContext,
  on: HeldQuestion | { readonly limitedTo: readonly Id<string>[] | null; readonly about: readonly Subject[] },
  leg: L,
  limited: boolean,
) => Promise<
  Outcome<
    LegJudged,
    L["as"] extends "standing" ? never : L["as"] extends "carried" ? LegUncitable : TargetRefused,
    OffendingItems
  >
> = judgeLegImpl;
/** Takes the handle, the open transaction of the act, the call's context, the question as that transaction holds it, or
 *  `null` for one it is about to make, and a leg judged, or one carried on by an act that can wait for nothing, with
 *  whether something limited is cited knowingly; and answers whether it may rest there now, with its target, its key
 *  and how it stands (`LegStood`), ready to be written, an occurrence being limited to those who may see its obligation
 *  and the event that started it; or refuses. It reads again all that can move meanwhile: whether the thing is held,
 *  retired, withdrawn, out of use or accepted; whom it is limited to, which refuses `target_limited` where it was
 *  limited since with nobody having said so knowingly; and the circle. It waits for nothing. A leg carried on is
 *  refused by `LegUncitable` alone, out of use or not; one `standing` isn't given here, and keeps how it stood. */
// canon:1zq178 — A retired object is not citable by any path
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const citableStill: (
  reading: QuestionReading,
  tx: Transaction,
  ctx: CallContext,
  question: HeldQuestion | null,
  judged: LegJudged | { readonly carried: HeldLeg; readonly limited: boolean },
) => Outcome<
  Pick<HeldLeg, "leg" | "target" | "role"> & { readonly stood: LegStood },
  LegUncitable | NotCitableNow,
  OffendingItems
> = citableStillImpl;
/** Takes a leg judged, the letters stated on it, whether it is a hunch and its note, and answers whether they may
 *  stand there, or refuses, the facts telling of a letter the `axis` and the letter `earned`, `null` for none. Pure. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
export const lettersJudged: (
  judged: LegJudged,
  stated: LettersStated,
  hunch: boolean,
  note: string | null,
) => Outcome<true, LettersRefused, OffendingItems> = lettersJudgedImpl;

// ---- hunches as they stand ----

/** A hunch a basis leans on: the question that holds it, and in which version, `null` for its live basis; the leg; who
 *  holds it and since when; and their note. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:bxd3z6 — Every ungraded leg is named
export type HunchHeld = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly leg: LegKey;
  readonly by: Author;
  readonly at: Instant;
  readonly note: string | null;
};

/** A hunch that was cleared: its leg, and what that rested on; how it was cleared, by whom, when and why, `null`
 *  once the reason was expunged, which the question's history says. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
export type HunchClearedShown = {
  readonly leg: LegKey;
  readonly target: AsData<LegTarget>;
  readonly how: HunchCleared;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
};

/** Takes a question and a version of it, or `null` for its live basis, and answers the hunches to clear: those of that
 *  basis, and of every question it comes to rest on, each at the version read there. `whole` is `false` where a leg was
 *  withheld, could not be read, or lies beyond the depth a reading reaches, so that an empty list is no word that there
 *  is none. It is a status shown where the work is, never a notice. */
// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:nf5j72 — Hunch debt
// canon:knbze0 — A hunch is never treated as an undetermined leg
export const hunchesToClear: Op<
  { readonly question: string; readonly version: string | null },
  { readonly hunches: readonly HunchHeld[]; readonly whole: boolean },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = hunchesToClearImpl;

// ---- legs grouped, as asked ----

/** A set of reasons as a member asserts it: its label, the supporting legs in it, why it is enough by itself, or
 *  `null`, and the mark of a machine's draft of that. */
// canon:qawp19 — Ground
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type GroundAsked = {
  readonly label: string;
  readonly legs: readonly string[];
  readonly statement: string | null;
  readonly drafted: DraftMark | null;
};
/** A leg is named in two sets of reasons. */
export type LegTwiceGrouped = "leg_twice_grouped";
/** Why a grouping cannot stand. Facts name the `leg` or the set of reasons (`ground`) concerned. */
export type GroupingRefused = LegUnknown | LegTwiceGrouped | CuttingLegInGround | GroundLabelRefused | GroundEmpty;

// ---- a leg as it is read ----

/** What a leg has earned on one axis: every bound the record sets there, what each is and its letter; the weakest of
 *  them, `null` where there is none or one cannot be told; and which of the three it is. The letter stated is a bound
 *  beside the record's, by kind of leg:
 *  - a passage: on capture, what `slice/content` answers; on connection, the edge (`ConnectedThrough`);
 *  - a law, policy or standard: on capture, its held text; on connection, none;
 *  - a calculation: on capture, its inputs; on connection, none;
 *  - an occurrence of an obligation: on capture, the held text of its rule, and its trigger: the record of its day, and,
 *    where its duty states limits for an amount, of the amounts held of the event and of the limits, how each figure was
 *    read and its document's capture; so undetermined where it can't be told whether the event lies within, or where
 *    one of them was read from a table, whose document isn't told here; on connection, none;
 *  - a derived connection: on capture, none; on connection, its assertion and its weaker end;
 *  - another question, or a finding of a published case or of another team: none on either, since it takes that
 *    finding's strength, which a letter stated on connection can only lower. */
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type Earning = {
  readonly state: "earned" | "none" | "undetermined";
  readonly letter: GradeLetter | null;
  readonly bounds: readonly Bound[];
};

/** What a passage's connection to the question was earned through: the subject; whether by a mention of it inside the
 *  passage, or by a connection of the passage's document to a document the question is about; and, for a subject that
 *  gave nothing, why: no mention is held, the mention is outside the passage, or it cannot be told. A passage of the
 *  very document the question is about is established at A by that document itself, since the one capture holds both
 *  ends. The strongest of those established counts. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
// canon:r5ex3z — Grade is improvable
export type ConnectedThrough = {
  readonly subject: Subject;
  readonly by: "mention" | "connection";
  readonly letter: GradeLetter | null;
  readonly why: "established" | "none_held" | "outside_the_passage" | "undetermined";
};

// Since when each condition stands, and by which owner's word. The code's own comment says what the leg then counts
// for. Several may stand at once: all are said, and the most severe decides, nothing or undetermined before counted.
// What already stood so when the leg was written is no condition (`LegStood.compared`).
//
//   condition                                  since
//   out_of_use                                 `outOfUseSince` of `intake/capture`
//   read_again                                 `Content.earlierSince` of `slice/content`, `null` again once it came back
//   text_cleared                               the same, since what clears a text leaves a passage on an earlier reading
//   account_withdrawn                          `ContentShown.withdrawn` of `slice/content`
//   gone                                       the deletion in the record's history of a bundle; of a row `null`; of an
//                                              occurrence the change recorded as `occurrence_moved` has it
//   set_aside, reopened                        the act in that question's history
//   concluded_anew                             that question's conclusion
//   superseded                                 when the next edition was published (`editionsOf` of `slice/publication`)
//   edition_withdrawn                          the stamp on the edition (`EditionStanding` of `slice/public-docket`)
//   acceptance_ended                           `AcceptedFinding.since`
//   norm_superseded                            when the norm that took its place was declared, where the call may see that
//   obligation_revised, obligation_withdrawn   the obligation's version; its withdrawal
//   occurrence_moved                           the last transition recorded for this call (`transitionsFor` of
//                                              `substrate/obligations` in its own sight), where that is after the leg's
//                                              occurrence was judged; `null` where none was yet
//   stale                                      when it became so to this call (`staleSince` of `substrate/analysis` in
//                                              its own sight); told where that is after the leg cited it
//   underived                                  `null`: its owner tells that it is so, and not since when; told where the
//                                              connection derives neither to the whole record nor to this call

/** What has become of what a leg names, a closed list, each with what the leg then counts for. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
export type LegConditionCode =
  /** Its document is out of use, so its bounds cannot be told: it counts for nothing, but for a D stated. */
  | "out_of_use"
  /** Its document was read again otherwise: it counts as cited. */
  | "read_again"
  /** The text of its document was cleared and none is held now, as where its file was found altered: it counts as
   *  cited. */
  | "text_cleared"
  /** Its author took the observation back: it counts for nothing. */
  | "account_withdrawn"
  /** What it names was removed or expunged, or cannot be read now: a passage counts for nothing, any other is
   *  undetermined. An occurrence is `gone` to a call that sees that nothing was ever due, as where the law had ended before the
   *  day that set it running; the leg is undetermined only where that is so to all who may read the question and it. */
  | "gone"
  /** The question it names was set aside, or divided into others (`set_aside` too), or was reopened since: it counts as
   *  that question's live basis does. */
  | "set_aside"
  | "reopened"
  /** The question it names stood concluded when the leg was written, and was concluded again since on another version:
   *  it counts as that version does. */
  | "concluded_anew"
  /** A newer edition was published, or the edition was withdrawn: it counts as the edition named froze it.
   *  One a document of which was destroyed alone stands, and a leg on it counts as before. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  | "superseded"
  | "edition_withdrawn"
  /** The acceptance of the other team's finding is no longer in force: it is undetermined. */
  | "acceptance_ended"
  /** Another law, policy or standard took the place of the one cited, a correction of it included: it counts as
   *  cited. */
  | "norm_superseded"
  /** The obligation was revised since: it counts as its occurrence now derives, and is `gone` where none does. */
  | "obligation_revised"
  /** The obligation was withdrawn: it is undetermined. */
  | "obligation_withdrawn"
  /** The occurrence stands otherwise to the call than when the leg was written, as one overdue that was then met: it counts
   *  as its rule and its trigger now earn. One whose event lies outside its duty's limits, as an amount read since says, is
   *  `gone`. */
  | "occurrence_moved"
  /** An input of the calculation changed, by papers that the call may see: it counts as computed. */
  | "stale"
  /** The connection no longer derives to the call; the leg is undetermined only where that is so to all who may read the
   *  question and both its ends. */
  | "underived";

/** One move of one thing under a leg, opaque: the same at every reading while no later move of that kind is known, and
 *  another after one; and the same in a team's copy put back, being made of stable ids and of instants that travel,
 *  never of a row's own number. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type LegMove = Branded<string, "LegMove">;

/** What has become of what a leg names since the leg was written: what; when it came about, or `null` where its owner
 *  cannot tell, when a move there and back between two readings is not known of either; and which move it was. The leg
 *  stays as it was written, and only a member's act moves it. A leg that counts for nothing or is undetermined says so
 *  in every strength, and each condition is said beside each strength that was read through it. One that would tell of
 *  something the call may not see, such as a later policy, is left out for that call; and that a calculation went stale,
 *  or that an occurrence stands otherwise or is gone, is told to each by what they may see and with the day on which it
 *  did for them, which its `move` too is made of, so that it may differ from one reader to another. So it does of a
 *  connection undone to some alone, which nobody is told to whom it derives still (`underivedMoves`). */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type LegCondition = {
  readonly what: LegConditionCode;
  readonly since: Instant | null;
  readonly move: LegMove;
};

/** A leg as it is read: its key; what it rests on; its role; its set of reasons, or `null`; whether it is a hunch; the
 *  letters stated; the author's note, with the mark of a machine's draft of it; who cited it, or changed it last, and
 *  when; what it earned on capture and connection, and whether it is a member's own account, which is testimony at D;
 *  what its connection was earned through, for a passage alone; for a leg on a finding, the strength it takes from it,
 *  with the version read, `null` where that cannot be read, and for one on a question of this team's how that question
 *  read when the leg was written, `null` for any other and for a leg older than that is kept; the bias statements
 *  recorded with it; what has become of what it names; and of its passage, as `ContentShown` of `slice/content` has
 *  both, `readInPart`, whether more stands there than was read, or may, and `wordsWider`, whether the words shown for
 *  it are those of a wider place, which no reader may take as the passage's own. A leg that counts for nothing is here
 *  like any other. No leg names who marked a passage, nor whose source or account is withheld.
 *
 *  `removed` is what the call is told went, with a passage of a letter, or a document, removed since, of what the leg is read by, and the
 *  day: of a passage, what its document names or is connected by, a mention that a member chose among them; of a law,
 *  anything held of it or stated beside it; of an occurrence, its duty, what set it running and what met it; of a
 *  calculation, whether its threshold was in force or its target binds, and the standing of its figures; and of a
 *  derived connection, what a document at either end names, or the event and the duty or power that stand there. Of a
 *  duty that is its words, whether they are in force and whether they bind. The leg is then read by what is left. Each
 *  owner says who is told (`RemovedNote` of `kernel/passages`); it is empty for anybody else. It is one call's: no
 *  write keeps it, and no chain or case has it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:cz5tcg — Leg
// canon:bxd3z6 — Every ungraded leg is named
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type LegShown = {
  readonly leg: LegKey;
  readonly target: AsData<LegTarget>;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly hunch: boolean;
  readonly stated: LettersStated;
  readonly note: string | null;
  readonly drafted: DraftMark | null;
  readonly by: Author;
  readonly at: Instant;
  readonly capture: Earning;
  readonly connection: Earning;
  readonly testimony: boolean;
  readonly through: readonly ConnectedThrough[];
  readonly inherits: { readonly version: string | null; readonly strength: FrozenStrength } | null;
  readonly cited: CitedReading | null;
  readonly applied: readonly AppliedHere[];
  readonly conditions: readonly LegCondition[];
  readonly readInPart: boolean;
  readonly wordsWider: boolean;
  readonly removed: readonly RemovedNote[];
};

/** A set of reasons as it is read, with the mark of a machine's draft of its statement. */
// canon:qawp19 — Ground
export type GroundShown = Ground & { readonly drafted: DraftMark | null };
/** A basis as it is read: its legs in order; its sets of reasons, one whose every leg is withheld left out; and
 *  whether something it rests on is withheld from the caller, which is all that is said of it. What was purged is
 *  withheld from every member, in a copy put back too. */
// canon:hkn67e — Basis
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type BasisShown = {
  readonly legs: readonly LegShown[];
  readonly grounds: readonly GroundShown[];
  readonly withheld: boolean;
};

// ---- reading strength ----

/** What a set of legs, all needed, is worth on an axis, with the leg that sets it and those that leave it undetermined;
 *  `setBy` is `null`, and `undeterminedAt` leaves the leg out, where the caller may not see it. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
export type SetShown = {
  readonly state: "graded" | "unrated" | "undetermined";
  readonly letter: GradeLetter | null;
  readonly setBy: LegKey | null;
  readonly undeterminedAt: readonly LegKey[];
};

/** One leg on one axis: counted at a letter, with what lowered it and the questions and legs beneath it that set it,
 *  down to the last the caller may see; or counted for nothing, with why; or undetermined, with why. `sourceWithheld`
 *  says that it is taken from a source a case would withhold, or rests on a finding whose letter is so marked, whether or
 *  not that lowered its letter, and never whose. */
// canon:bxd3z6 — Every ungraded leg is named
// canon:e4bb4x — A leg with no earned grade is inert, and where other legs are graded does not suspend the conclusion
export type LegReadingShown = { readonly leg: LegKey; readonly role: LegRole; readonly ground: string | null } & (
  | {
      readonly state: "counted";
      readonly letter: GradeLetter;
      readonly loweredBy: readonly LoweredBy[];
      readonly beneath: readonly { readonly question: QuestionId; readonly leg: LegKey }[];
    }
  | { readonly state: "inert"; readonly why: InertWhy }
  | { readonly state: "undetermined"; readonly why: UndeterminedWhy }
) & { readonly sourceWithheld: boolean };

/** One axis: its answer; the legs every reading needs, as one set, or `null` where there are none; each set of reasons;
 *  and every leg on it, those that cut against the claim beside the answer and in no part of it. The answer alone
 *  counts what is withheld from the caller. Its parts are worked out from the legs they may see, and a part with no
 *  such leg is left out, so they may read stronger than the answer: `withheld` says why. `sourceWithheld` is
 *  `slice/basis`' mark on the answer (`FrozenStrength`). */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
export type AxisShown = SetShown & {
  readonly needed: SetShown | null;
  readonly grounds: readonly { readonly label: string; readonly reading: SetShown }[];
  readonly legs: readonly LegReadingShown[];
  readonly sourceWithheld: boolean;
};

/** Whether the claim has anything for it that counts, worked out at each reading and kept nowhere (`supportOf` of
 *  `slice/basis`), and the legs that say so, of those the caller may see. `state` counts what is withheld from the
 *  caller, as the answer on each axis does. With `none_counts` the finding can't stand in a case as it is, whatever the
 *  bar, and `legs` are all that support it, each with why in `axes`; with `undetermined` that can't be told. It stops
 *  nobody from concluding: a grade may be earned after. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type SupportShown = { readonly state: Support["state"]; readonly legs: readonly LegKey[] };

/** Whether the sets of reasons share an origin, of those the caller may see a leg of: the answer, and for each pair that
 *  certainly does, the kinds of thing they share. A set the caller may see no leg of is left out of both, so nothing
 *  tells that there is one, and each other set is judged by all its legs. `not_told` stands for a kind that would tell
 *  the caller of something they may not see, or of who a source or an observation's author is. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type OriginsShown = {
  readonly state: Independence["state"];
  readonly shared: readonly {
    readonly first: string;
    readonly second: string;
    readonly through: readonly (OriginKind | "not_told")[];
  }[];
};

/** What a claim is worth: the question; the version read, `null` for the live basis; the method; one answer on each
 *  axis, side by side, and no figure that joins them; whether anything for it counts (`support`); how many hunches the
 *  caller may see were left out; the legs that count on no axis, of those they may see; whether the sets of reasons
 *  share an origin; whether anyone has said how the legs belong together, as whoever wrote a version did, since until
 *  then every one is taken as needed;
 *  what has become of what was read, at each leg the caller may see, here and beneath; whether it is a "what if",
 *  which is exploration and never the record's; and whether something the caller may not see is among what was read.
 *  The answer on each axis is read from everything the question rests on, whoever asks, so that two members are
 *  never given different letters for one question.
 *
 *  Whoever shows this to a member while the structure is `not_stated` first asks, for each supporting leg, whether
 *  their answer would still hold if it were wrong, and writes what they say with `groupLegs` of `slice/citing`; then
 *  the letters are shown.
 *
 *  `removed` is told of every leg that the strength was read through and the call may see, those beneath among them, as
 *  `LegShown` tells it of one; each letter once, with the last day. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:m3nb22 — A count is a disclosure
// canon:g7jjdn — Strength
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:xndp3h — Strength is derived, never stated
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type StrengthShown = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly method: GradingVersion;
  readonly axes: Readonly<Record<Axis, AxisShown>>;
  readonly support: SupportShown;
  readonly hunches: number;
  readonly ungraded: readonly LegKey[];
  readonly origins: OriginsShown;
  readonly structure: "stated" | "not_stated";
  readonly conditions: readonly {
    readonly question: QuestionId;
    readonly leg: LegKey;
    readonly conditions: readonly LegCondition[];
  }[];
  readonly exploration: boolean;
  readonly withheld: boolean;
  readonly removed: readonly RemovedNote[];
};

/** Takes a question, a version of it or `null` for the live basis, and whether to read it as a published case would,
 *  where a document from a source who may not be named counts lower unless it is shown independently to be genuine; and
 *  answers its strength. A leg on another question takes the strength of the version that question's own conclusion
 *  stands on, and of its live basis where it has none; the reading goes six questions deep, and past that is
 *  undetermined. It is worked out at each asking. */
// canon:xndp3h — Strength is derived, never stated
// canon:sj4p0p — How strength is read
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const strengthOf: Op<
  { readonly question: string; readonly version: string | null; readonly asPublished: boolean },
  StrengthShown,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = strengthOfImpl;

/** Nobody has said yet how the legs belong together, and other sets of reasons were to be tried: that is said first,
 *  with `groupLegs` of `slice/citing`, and changed after as often as a member judges. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export type StructureUnstated = "structure_unstated";
/** Takes a question, a version or `null`, legs to leave out, and sets of reasons in place of those it has, or `null` to
 *  keep them, and answers what the strength and the shared origins would be. It is how a member sees what is left of
 *  the answer if one leg were wrong, or, once the structure is stated, what another would come to. It is exploration,
 *  says so, and is kept nowhere. */
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export const whatIf: Op<
  {
    readonly question: string;
    readonly version: string | null;
    readonly without: readonly string[];
    readonly grounds: readonly Pick<GroundAsked, "label" | "legs">[] | null;
  },
  StrengthShown,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | StructureUnstated | GroupingRefused,
  "look"
> = whatIfImpl;

// ---- a question's own conclusion ----

/** A question's own conclusion as it is read: as it was made (`ConclusionMade` of `slice/question-keeping`), and,
 *  worked out at each reading, what has become of what its legs name, of those the caller may see, and whether anything
 *  for it counts, as `strengthOf` answers it of the version concluded on. Of one older than versions that can't be told,
 *  since nothing is known of its legs. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type OwnConclusion = ConclusionMade & {
  readonly conditions: readonly { readonly leg: LegKey; readonly conditions: readonly LegCondition[] }[];
  readonly support: SupportShown;
};

// ---- a question as it was just written, for `slice/citing` ----

/** Takes the handle, the call's context, a question as it is held and a leg's key, with the version it is in or
 *  `null`, and answers the leg as `readQuestion` shows it: what an act on one leg answers. A leg the question
 *  doesn't hold there, or that the call may not see, is a defect and throws. */
export const legRead: (
  reading: QuestionReading,
  ctx: CallContext,
  question: HeldQuestion,
  version: string | null,
  leg: LegKey,
) => Promise<LegShown> = legReadImpl;
/** Takes the handle, the call's context, a question as it is held and a basis of it, `live`, one of its versions or
 *  one not written, and answers that basis as it is read, and its strength: what is shown of a version, what a
 *  comparison sets side by side, and what the strength was before and after an act. It reads the question it is
 *  given, not the one held now. */
// canon:xndp3h — Strength is derived, never stated
export const basisRead: (
  reading: QuestionReading,
  ctx: CallContext,
  question: HeldQuestion,
  basis: "live" | HeldVersion | SuggestedAccount,
) => Promise<{ readonly basis: BasisShown; readonly strength: StrengthShown }> = basisReadImpl;
/** Takes the handle, the call's context and a question whose own conclusion stands, and answers that conclusion with
 *  what has become of its legs and whether anything for it counts; one with none is a defect and throws. */
export const conclusionRead: (
  reading: QuestionReading,
  ctx: CallContext,
  question: HeldQuestion,
) => Promise<OwnConclusion> = conclusionReadImpl;

/** Takes the handle, the call's context and what legs name, and returns, at once, the words of others that these legs
 *  give, each text by itself, in the order of the legs: of a passage of a document its words, as they are shown with the
 *  piece (`contentNamed` of `slice/content`); of a portion of a law, policy or standard the document's own words there.
 *  They are the texts a case quotes of the same legs. Nothing comes of any other: a document or a standard named whole,
 *  which a case quotes nothing of; a passage whose words aren't held or are kept from the call; a member's own account,
 *  which nobody else says; an occurrence, a calculation, a connection, a question, or another case. Nor is it told that
 *  one was passed over. */
// canon:gmhdxy — Everything a conclusion rests on must be presentable
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const wordsCited: (
  reading: QuestionReading,
  ctx: CallContext,
  targets: readonly LegTarget[],
) => readonly string[] = wordsCitedImpl;

/** An account the assistant suggested and nobody has taken up, set aside or not, as `slice/citing` holds it: its
 *  proposal's id; its claim, or `null`; and its legs, all needed, in no set of reasons. */
// canon:bce683 — A machine may only add a suggested version
export type SuggestedAccount = HeldBasis & { readonly proposal: WorkProposalId; readonly claim: string | null };
/** Answers the account suggested for a question under a proposal's id, one taken up after it was set aside too, since its
 *  line in the history is told by this; or `null`, alike, for one not held, any other taken up already, or that the call
 *  may not see: made in a run over a project whose thinking it may not read, or naming something it may not see. */
export type SuggestedVersionReader = (
  ctx: CallContext,
  question: QuestionId,
  proposal: string,
) => SuggestedAccount | null;
/** A reader of suggested accounts is already registered. */
export type SuggestedVersionsRegistered = "suggested_versions_registered";
/** Takes the handle and the reader `slice/citing` offers, and registers it; there is one. By it a strength, a "what
 *  if" and the hunches to clear can be asked of a suggestion, named as a version by its proposal's id. The reader is
 *  given the context of the very call that asks, and applies that call's sight. Until it is registered no suggestion
 *  is known, and such a name answers `version_unknown`, as one the call may not see does. A suggestion is read for
 *  whoever names it and for nobody else: no leg rests on one, no chain comes to one, and none is counted, listed or
 *  told of here, so that one that others can't see changes no strength they are given. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:bce683 — A machine may only add a suggested version
export const registerSuggestedVersions: (
  reading: QuestionReading,
  reader: SuggestedVersionReader,
) => Outcome<true, SuggestedVersionsRegistered> = registerSuggestedVersionsImpl;

// ---- projects that draw on a question ----

/** A project that draws on a question, as the caller may read it: the project; and what it makes of the question,
 *  `null` where they may learn of the project and not read its thinking. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export type DrawingShown = { readonly project: Id<string>; readonly drawing: Omit<Drawing, "draws"> | null };
/** Takes a question, a position (or `null`) and a limit, and answers the projects drawing on it that the caller may
 *  learn of. A project they may not learn of is left out, uncounted, and the answer is the same whether or not one
 *  draws. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:m3nb22 — A count is a disclosure
export const drawingsOf: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<DrawingShown>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = drawingsOfImpl;

// ---- reading questions ----

/** A question as it is listed: its id and words; its state; its origin; its asker; when it was asked or surfaced;
 *  whether it is limited to a project; what it is about; the claim of its own conclusion, or `null`; and whether it
 *  is a finding of a published case. It gives no strength, nor whether what the claim rests on changed: a read of
 *  the question does.
 *
 *  **The asker** is the member whose act asked it: who opened it, by this package or through another; for one the
 *  machine surfaced, who took it up, or, where its project was a member's own private matter, that member whoever
 *  takes it up; whoever concluded, divided or reopened it while nobody had asked it, with the same exception; and
 *  `null` until then; and for one made by dividing another, the asker of that one. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:5m4str — Question
// canon:9vqw6c — Finding
export type QuestionListed = {
  readonly question: QuestionId;
  readonly words: string;
  readonly state: QuestionState;
  readonly origin: QuestionOrigin;
  readonly askedBy: Actor | null;
  readonly at: Instant;
  readonly limited: boolean;
  readonly about: readonly Subject[];
  readonly claim: string | null;
  readonly published: boolean;
};

/** A question as its page reads it: what a list shows; how it stands (`seen`); the project it was asked in, `null`
 *  where there is none or the caller may not learn of it; the requirement it asks about, `null` likewise; the mark of
 *  a machine's draft on its words; its live basis; who last said how its legs belong together, by the newest such act
 *  that `questionHistory` answers this call, `null` where that is none; its own conclusion; why it was set aside,
 *  `null` once expunged, by whom and when, `by` being `null` where the system deferred it, whose reason is the code
 *  `NobodyActed` of `slice/inquiry`; the questions it was divided into; its waits; the documents captured for it that
 *  somebody set aside, whose asker may restore them; the editions it is published in; the hunches it holds; and those
 *  that were cleared, newest first. A hunch on what the caller may not see is in neither list. */
// canon:vcecev — Question
// canon:b2jv60 — Inquiry
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
export type QuestionShown = QuestionListed & {
  readonly seen: Seen;
  readonly askedIn: Id<string> | null;
  readonly requirement: { readonly norm: Id<"STD">; readonly portion: string | null } | null;
  readonly drafted: DraftMark | null;
  readonly basis: BasisShown;
  readonly structure: { readonly by: Actor; readonly at: Instant } | null;
  readonly conclusion: OwnConclusion | null;
  readonly aside: { readonly by: Actor | null; readonly at: Instant; readonly reason: string | null } | null;
  readonly dividedInto: readonly QuestionId[];
  readonly waits: readonly WaitShown[];
  readonly documentsAside: readonly AsideAct[];
  readonly publishedIn: readonly { readonly case: Id<"CASE">; readonly edition: number }[];
  readonly hunches: readonly LegKey[];
  readonly hunchesCleared: readonly HunchClearedShown[];
};

/** Takes a question, and answers it. */
// canon:vcecev — Question
export const readQuestion: Op<
  { readonly question: string },
  QuestionShown,
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = readQuestionImpl;

/** Takes states or `null` for any, a subject or `null`, a project or `null`, with whether what is asked for is the
 *  questions it draws on or those asked in it, a position (or `null`) and a limit, and answers the questions that meet
 *  all of it, newest first. A project whose thinking the call may not read answers as one that draws on none and in
 *  which none was asked. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export const questions: Op<
  {
    readonly states: readonly QuestionState[] | null;
    readonly about: SubjectAsked | null;
    readonly project: { readonly project: string; readonly how: "draws" | "asked_in" } | null;
    readonly after: string | null;
    readonly limit: number;
  },
  InquiryPage<QuestionListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = questionsImpl;

/** The most subjects `questionsNaming` is asked of at once. */
export const NAMING_MAX: 200 = NAMING_MAXImpl;
/** Takes at most `NAMING_MAX` subjects, and answers of each, in the order given, how many questions the call may see
 *  are about it, counted no further than 1,000, whether there are more, and when the newest of them was asked or
 *  surfaced, or `null`: what a directory of persons and bodies shows beside each. One that names nothing, or a
 *  document the call may not see, answers as one no question is about. */
// canon:m3nb22 — A count is a disclosure
// canon:3j471j — People
export const questionsNaming: Op<
  { readonly about: readonly SubjectAsked[] },
  readonly { readonly questions: number; readonly more: boolean; readonly newest: Instant | null }[],
  ArgumentsMalformed,
  "look"
> = questionsNamingImpl;

/** One act in a question's history: what was done; by whom, `null` for the system; when; why, `null` where the act
 *  asks for no reason or it was expunged; whether words, a reason or a name that stood here were expunged since
 *  (`removed`); for an expunging, its ground, else `null`; and the leg, the version, the earlier words, the wait or
 *  the document it concerns, each `null` where it concerns none. `target` is what that leg cites, and
 *  for a leg narrowed or moved to a newer copy what it cited before, so that the old citation stays readable. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
export type QuestionAct = {
  readonly did: ActDone;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly reason: string | null;
  readonly removed: boolean;
  readonly ground: AsData<ExpungeGround> | null;
  readonly leg: LegKey | null;
  readonly target: AsData<LegTarget> | null;
  readonly version: string | null;
  readonly words: string | null;
  readonly wait: WaitId | null;
  readonly document: Id<string> | null;
};
/** Takes a question, a position (or `null`) and a limit, and answers what was done to it, newest first. An act on a
 *  leg, a suggestion or a document the call may not see is left out, and so is one that names none and was on such
 *  legs or subjects alone, as a grouping may be (`linesSeen` of `slice/question-keeping`). Of an AI's words that the
 *  call may not be told nothing is told either: not what a question was first, nor why it was set aside while it stood
 *  so, nor that such words were removed (`actsTold` there). A reminder is no act on
 *  the question. No act names the project it was done from. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const questionHistory: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<QuestionAct>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = questionHistoryImpl;

/** A question's leg that rests on something asked about: the question; the version, `null` for its live basis; the leg;
 *  and whether it still counts as resting there, which one withdrawn, or in a version that is not accepted, does not. */
// canon:75741y — Severing an edge discharges support, never connection
export type RestingLeg = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly leg: LegKey;
  readonly role: LegRole;
  readonly live: boolean;
};
/** Takes the id of anything a leg may rest on, a position (or `null`) and a limit, and answers the legs that rest on it,
 *  or on any passage of it. A question the call may not see is left out, and so is a leg on what it may not see. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const restingOn: Op<
  { readonly on: string; readonly after: string | null; readonly limit: number },
  InquiryPage<RestingLeg>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = restingOnImpl;

/** The fields a search may ask of a question: its `state`; who it is `asked_by`; when it was `asked`; whether it is
 *  `surfaced` by the machine; whether it has a `claim`; how many `legs` it has; and its strength on `capture` and on
 *  `connection`, a letter, compared by its strength, or `undetermined`, as it stood when last worked out, with that
 *  instant, which may for a moment be before the question last changed, and which no reading of strength answers from.
 *  An axis with nothing on it is shown as `unrated`, which is no letter and is asked for by none. A question whose
 *  live basis has a leg the call may not see is left out whole, and nothing tells of it. The entities a question
 *  answers by are those it is about. The text searched is its words, and the claims and descriptions of its versions,
 *  never a note. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:xndp3h — Strength is derived, never stated
export const INQUIRY_FIND_FIELDS: readonly FindField[] = INQUIRY_FIND_FIELDSImpl;

// ---- for the packages above ----

/** An account of a question as a package that watches it is given it: the version's name and digest, both `null` for
 *  the live basis; whether it is hidden from the list, a matter of display alone; its claim, `null` where it states
 *  none and for the live basis; who wrote it, and when, which for the live basis is the newest act on it that
 *  `questionHistory` answers this call, or the question's opening where that is none; and its legs in order, each
 *  with what it rests on, its role, whether it is a hunch, how a question it rests on read when it was written
 *  (`LegShown.cited`), when it was cited or last changed (`LegShown.at`), and whether the call may see what it names. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type BasisHeld = {
  readonly version: string | null;
  readonly digest: Sha256Hex | null;
  readonly hidden: boolean;
  readonly claim: string | null;
  readonly by: Author;
  readonly at: Instant;
  readonly legs: readonly {
    readonly leg: LegKey;
    readonly target: LegTarget;
    readonly role: LegRole;
    readonly hunch: boolean;
    readonly cited: CitedReading | null;
    readonly at: Instant;
    readonly seen: boolean;
  }[];
};
/** Takes the handle, the call's context, a question, a position (or `null`) and a limit, and returns its live basis and
 *  then every accepted version, oldest first, for the packages that look for what moved under a finding or for claims
 *  that disagree; or refuses. Every leg is there, and whoever answers a caller from this leaves out each one not
 *  `seen`, as with `chainOf`. A question divided is answered like any other. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const basesHeld: (
  reading: QuestionReading,
  ctx: CallContext,
  question: Id<string>,
  after: string | null,
  limit: number,
) => Outcome<InquiryPage<BasisHeld>, QuestionUnknown | PositionMalformed> = basesHeldImpl;

/** One leg that a question holds or once held, and where: in its live basis (`basis`); in a version, whatever a member
 *  made of that since (`version`); withdrawn from the live basis and not put back (`withdrawn`); or a hunch taken out of
 *  it because the claim holds without it (`held_without`). `version`, `claim` and `state` are a version's, and `null` of
 *  the other three; the leg, with what it names, its role, whether it is a hunch and when it was cited or last changed;
 *  `went`, when it was taken out, `null` in the first two; and whether the call may see what it names. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type EvidenceHeld = Pick<BasisHeld["legs"][number], "leg" | "target" | "role" | "hunch" | "at" | "seen"> & {
  readonly from: "basis" | "version" | "withdrawn" | "held_without";
  readonly version: string | null;
  readonly claim: string | null;
  readonly state: "considering" | "accepted" | "rejected" | null;
  readonly went: Instant | null;
};
/** Takes the handle, the call's context and a question, and returns every leg that somebody ever connected to it and
 *  that is still kept, in the order of `EvidenceHeld`, or refuses: for `slice/case-checks`, which tells the owners what
 *  the record holds against a claim of a case and the case leaves out. One thing may be in several of them. A version
 *  expunged is gone with its legs. Every leg is there, and whoever answers a caller from this leaves out each one not
 *  `seen`. What an AI suggested and nobody took up is no evidence, and `slice/citing` has it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const evidenceOn: (
  reading: QuestionReading,
  ctx: CallContext,
  question: Id<string>,
) => Outcome<readonly EvidenceHeld[], QuestionUnknown> = evidenceOnImpl;

/** What a reading of a finding's strength is asked for: the question, and its version, `null` for the live basis; the
 *  version each question beneath is read at, where the asker's own choice differs from the question's own conclusion,
 *  as a project's stances do; for whom, since only for the public can an unnamed source lower a letter; and the level
 *  at which a passage's author or attester is credited, by the passage in its document, for a case being prepared. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export type ChainAsked = {
  readonly question: Id<string>;
  readonly version: string | null;
  readonly stands: ReadonlyMap<Id<string>, string>;
  readonly audience: Audience;
  readonly credits: readonly { readonly piece: PieceNamed; readonly level: CreditLevel }[];
};
/** One finding of a chain, resolved: the question and the version read; its legs in the order of its facts, with what
 *  has become of what each names; its sets of reasons; whether they share an origin, by kind and never by what is
 *  shared; and, for one made by dividing another, that one and the others, with whether the call may see all of those.
 *  `dutyGone`, of a leg on an occurrence or a derived connection, says whether there is none any more to all who may read
 *  the finding and it, by which the leg counts: to a call it may be none alone, as its `conditions` then say.
 *  `seen` says whether the call may see the question, and is led to it by legs it may see, or what the leg names; a set
 *  of reasons is seen where a leg in it is. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:7xjzw9 — A published child names its parent and its siblings
export type FindingResolved = {
  readonly question: QuestionId;
  readonly words: string;
  readonly version: string | null;
  readonly claim: string | null;
  readonly seen: boolean;
  readonly legs: readonly {
    readonly leg: LegKey;
    readonly target: LegTarget;
    readonly by: Author;
    readonly seen: boolean;
    readonly dutyGone: boolean;
    readonly conditions: readonly LegCondition[];
  }[];
  readonly grounds: readonly GroundShown[];
  readonly origins: OriginsShown;
  readonly dividedFrom: {
    readonly parent: QuestionId;
    readonly siblings: readonly QuestionId[];
    readonly seen: boolean;
  } | null;
};
/** A chain: the facts of the finding asked for and of every one it comes to rest on, by the question's id, ready for
 *  `gradeFinding`; each finding resolved, by the same key; the hunches it leans on, each with whether the call may see
 *  it; whether everything it rests on could be read (`whole`); and whether the call may see all of it (`seen`). */
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
export type Chain = {
  readonly facts: ChainFacts;
  readonly findings: ReadonlyMap<string, FindingResolved>;
  readonly hunches: readonly (HunchHeld & { readonly seen: boolean })[];
  readonly whole: boolean;
  readonly seen: boolean;
};
/** Takes the handle, the call's context and what is asked, and returns the chain, each fact read from its owner as
 *  things stand. It is the one place a leg's facts are resolved: `strengthOf` grades what this returns, and a project's
 *  reading under its own lens, a case being prepared and a determination do the same. It is given everything the
 *  question rests on, whatever the call may see, and says of each part whether the call may see it: whoever answers a
 *  caller from it leaves out every part not `seen`, by the rules `StrengthShown` states, and asks no owner again. No
 *  origin it compared is in the answer. */
// canon:xndp3h — Strength is derived, never stated
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
export const chainOf: (
  reading: QuestionReading,
  ctx: CallContext,
  asked: ChainAsked,
) => Promise<Outcome<Chain, QuestionUnknown | VersionUnknown>> = chainOfImpl;
/** A chain, and beside it what the call is told went of all it was read through, asked for only by whoever tells it: as
 *  `StrengthShown.removed` says it, less every leg that the asker keeps from its own reader (`keeps`, by what the leg
 *  names) and what that leg alone leads to. No chain has it, since cases are made from chains: it is one call's, and
 *  whoever is given it keeps it nowhere. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type ChainTold = {
  readonly chain: Chain;
  readonly removed: (keeps: (target: LegTarget) => boolean) => Promise<readonly RemovedNote[]>;
};
/** As `chainOf`, for whoever shows a member a strength worked out from the chain: a project's reading of a question. */
// canon:tnxf4b — The removal of cited material is never silent
export const chainTold: (
  reading: QuestionReading,
  ctx: CallContext,
  asked: ChainAsked,
) => Promise<Outcome<ChainTold, QuestionUnknown | VersionUnknown>> = chainToldImpl;

/** Takes a chain and a question in it, and answers each axis of that question as `strengthOf` answers the team's
 *  (`StrengthShown.axes`), from the facts and the `seen` that the chain given has: for a project, which puts its own lens
 *  on the facts `chainOf` answered, and takes from `seen` what it keeps from its reader besides. It reads nothing, and
 *  throws where the chain has no such question. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
export const axesRead: (chain: Chain, question: Id<string>) => StrengthShown["axes"] = axesReadImpl;

/** Takes the handle, a question and a version, with the version each question beneath is read at (`stands`, as
 *  `ChainAsked` has it), and answers at once a mark of which of its legs share an origin, opaque; `null` where that
 *  can't be told: where the question or the version isn't held, or a leg on an occurrence, which must be waited for, is
 *  among its legs or those beneath them that its sets of reasons are compared by. It is another once its sets of
 *  reasons share an origin otherwise than they did, or other legs are independent evidence beside each other, as
 *  `chainOf` finds both; and, though neither is so, once a document that one of these legs is taken from was said to
 *  have another issuer, a calculation came to stand otherwise (`standingMark` of `substrate/analysis`), or a line that
 *  puts the issuer of a law here, or a body above it, under another changed, or any line that led from such a body was
 *  expunged, since what is kept of one doesn't say its kind (`linesAboveMark` of `substrate/organisations`). Else it is
 *  the same. So one of these undone since leaves it another than it was at first. Not so where what changed was who
 *  gave a document or the version a question beneath stands on, of which the feeds of `intake/sources` and
 *  `slice/inquiry` tell: undone, it gives the first mark again. In a team's copy put back it may be another where a
 *  person gave a document, since who did is told there only once a member opens their part, or where the copy left out
 *  what is kept of the lines expunged.
 *
 *  With a call's context (`seenBy`) how a calculation stands and which lines there are is as that call sees them: so
 *  nothing that it may not see moves the mark but by which of the legs share an origin, and a line or a staleness that
 *  came and went since isn't told.
 *
 *  Internal: it applies no sight else, and is told to nobody; whoever holds one with the
 *  ids it is of could find by trial what it says, so a package that keeps one lets it leave in no export but the team's
 *  own copy. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
export const originsMark: (
  reading: QuestionReading,
  asked: Pick<ChainAsked, "question" | "stands"> & { readonly version: string },
  seenBy?: CallContext | null,
) => string | null = originsMarkImpl;

// ---- the record's flag on a question ----

/** A question's flag as it stood when it was read, opaque: another event under it makes another. */
// canon:343836 — A write over a stale base is never silently applied
export type FlagStamp = Branded<string, "FlagStamp">;
/** One event that set the record's flag on a question, or came while it stood (`HeldFlagEvent` of
 *  `slice/question-keeping`); the legs it reaches the question through, each with its version, one whose grade was
 *  read through the thing among them; and whether the call may be told of it: `false` where it may not see what it
 *  happened to, or every leg it reaches is withheld from the call, which is then left out of `through`; and where it
 *  is an act on another question of which `movesSeen` says `withheld`, or a moved day, a corrected participant or a withdrawn event of which
 *  `eventMovesSeen` of `substrate/time` does, with no leg in `through`. A move of an edition
 *  reaches the legs on that edition alone, and one superseded those on every edition before the new one. No leg is
 *  given where none is reached: every leg on the case names another edition, or none rests on the thing any longer. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type FlagEvent = HeldFlagEvent & {
  readonly through: readonly Omit<RestingLeg, "question">[];
  readonly seen: boolean;
};
/** A question's flag: its stamp, and every event under it, oldest first. */
export type QuestionFlag = { readonly stamp: FlagStamp; readonly events: readonly FlagEvent[] };
/** Takes the handle, the call's context and a question, and returns the record's flag on it, `null` where none stands,
 *  or refuses. It is for `slice/reevaluation`, which says what each event means for the finding and leaves out for its
 *  own caller every one not `seen`; and for `slice/case-checks`, which asks, in a project's own sight, whether what came
 *  under it may be told to all who read a case. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const flagOf: (
  reading: QuestionReading,
  ctx: CallContext,
  question: Id<string>,
) => Outcome<QuestionFlag | null, QuestionUnknown> = flagOfImpl;
/** Takes the handle, the call's context and an event that came under the flag on a question, and answers whether the call
 *  may be told that it happened: not where `movesSeen` says `withheld` of an act on another question, or `eventMovesSeen`
 *  of `substrate/time` of a moved day, a corrected participant or a withdrawn event. That the call sees what it happened to is for the asker.
 *  It is for what is kept of an event once the flag is gone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isFlagEventTold: (
  reading: QuestionReading,
  ctx: CallContext,
  event: Pick<HeldFlagEvent, "cause" | "source" | "at">,
) => boolean = isFlagEventToldImpl;
/** Takes the handle, the call's context, a question and what a leg of it names or named, and returns each move by which
 *  the call may be told that the connection was `underived`: that it was so to all who may read the question and both ends,
 *  always; and that it is so to some of them alone, as by a paper that not all may see, only where it is so now to the
 *  call. That the call sees the leg is for the asker. It is for what is kept of a cause once it was closed. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const underivedMoves: (
  reading: QuestionReading,
  ctx: CallContext,
  question: Id<string>,
  target: LegTarget,
) => readonly LegMove[] = underivedMovesImpl;
/** `movesSeen` of `slice/question-keeping`, by this handle, for the packages above that tell a member of a cascade over a
 *  question: takes the handle, the call's context, a question and the instants at which cascades of cause
 *  `source_status` over it were set off, and answers of each, in the order given, whether the call may be told of it.
 *  One brought to another scope by a replay is asked by `at` of its `CascadeSetOff`, never by the replay's instant. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const movesSeen: (
  reading: QuestionReading,
  ctx: CallContext,
  question: Id<string>,
  instants: readonly Instant[],
) => readonly ("seen" | "withheld")[] = movesSeenImpl;
/** `movesOn` of `slice/question-keeping`, by this handle: takes the handle, a question and instants as `movesSeen` does,
 *  and answers of each, in the order given, the ids of what the acts were on; none for an act on the question itself. It
 *  applies no sight, and is for a removal alone: no member is told what it answers. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const movesOn: (
  reading: QuestionReading,
  question: Id<string>,
  instants: readonly Instant[],
) => readonly (readonly Id<string>[])[] = movesOnImpl;
/** The question carries no flag any longer, or another event came under it since it was read. */
// canon:343836 — A write over a stale base is never silently applied
export type FlagMoved = "flag_moved";
/** Takes the handle, the open transaction of `slice/reevaluation`, for which alone it is, the context of a member's
 *  own act, a question, the stamp of the flag they answered whole, and that package's id of their re-evaluation, and
 *  clears the flag by recording the re-evaluation; or refuses. The record's note is that id and never the member's
 *  words, so that they are held, and expunged, in one place. It changes nothing else of the question, and what a
 *  member saw of it (`Seen` of `slice/question-keeping`) still stands. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const settleFlag: (
  reading: QuestionReading,
  tx: Transaction,
  ctx: CallContext,
  question: Id<string>,
  stamp: string,
  reevaluation: string,
) => Outcome<true, QuestionUnknown | FlagMoved | NotASession | CapabilityMissing> = settleFlagImpl;

// ---- the slots, and the readers others ask for ----

/** Another team's finding as this team accepted it: whether its acceptance is in force; since when it stands so, `null`
 *  where that cannot be told; the strength its edition froze; and its claim. */
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type AcceptedFinding = {
  readonly inForce: boolean;
  readonly since: Instant | null;
  readonly strength: FrozenStrength;
  readonly claim: string;
};
/** Answers an accepted finding by the other team's id, edition and finding, or `null` where none was accepted or it
 *  cannot be told. */
export type AcceptedFindingReader = (
  target: Extract<LegTarget, { readonly kind: "imported_finding" }>,
) => AcceptedFinding | null;
/** A reader of accepted findings is already registered. */
export type AcceptedFindingsRegistered = "accepted_findings_registered";
/** Takes the handle and the reader the package that keeps other teams' work offers (`slice/import`), and registers it;
 *  there is one. Until it is, no such leg is cited (`acceptance_absent`), and one already held is undetermined. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const registerAcceptedFindings: (
  reading: QuestionReading,
  reader: AcceptedFindingReader,
) => Outcome<true, AcceptedFindingsRegistered> = registerAcceptedFindingsImpl;

/** Takes the handle, and returns the reader `slice/content` asks whether a leg cites a passage (`registerCited`): of the
 *  legs of live bases and of versions not rejected, on questions the call may see. */
// canon:m3nb22 — A count is a disclosure
export const citedReader: (reading: QuestionReading) => CitedReader = citedReaderImpl;
/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the questions seen by somebody outside those projects that a member tied to one
 *  of them, by which their passages earn a connection. A leg is an edge of the record, which reads it for itself; what
 *  the machine only suggested rests on nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader: (reading: QuestionReading) => RestingReader = restingReaderImpl;
/** Takes the handle, and returns the reader `intake/interpretation` asks for a question's words
 *  (`registerPurposeWords`), which answers `null` for a project: the composition root joins it with
 *  `slice/projects`'. */
export const purposeWordsReader: (reading: QuestionReading) => PurposeWordsReader = purposeWordsReaderImpl;
/** Takes the handle, and returns the check `kernel/credentials` asks before a run over a question
 *  (`registerQuestionCheck`): whether the member may see it, and it is not limited to a project. A run over a question
 *  consults no project, so work on a limited one is a run over its project. For a run that explores it answers too in
 *  the context of a member who is away, or in the scheduler's where the team is the run's principal. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:388sqf — A run's context kind must match the item it names
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export const questionCheck: (reading: QuestionReading) => QuestionCheck = questionCheckImpl;
/** Takes the handle, and returns the reader `registerMarkable` of `slice/watches` asks of the kind `question`,
 *  marked by members or flagged by the team. `titled` answers its words; `item_unknown` is any id that `heldQuestion`
 *  refuses. `changes` answers the acts after an instant, the latest last, that moved its state, opened it to the
 *  team, reworded it, tied its subjects, wrote its live basis, an account, a statement on its conclusion or a wait, or
 *  expunged of it, words too (`parts_changed`). It tells no other act; none that `questionHistory` leaves out for the
 *  call; and, a move of state or expunging aside, none on a version that is gone or may be or has a leg the call
 *  may not see, or on subjects of which it sees none still tied. */
// canon:yjtmcf — Watch mark
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const questionMarkable: (reading: QuestionReading) => {
  readonly titled: (ctx: CallContext, id: Id<string>) => Outcome<string, "item_unknown">;
  readonly changes: (
    ctx: CallContext,
    id: Id<string>,
    since: Instant,
  ) => readonly { readonly at: Instant; readonly what: "state_moved" | "words_changed" | "parts_changed" }[];
} = questionMarkableImpl;
