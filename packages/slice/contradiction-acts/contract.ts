// The contract of `slice/contradiction-acts`: what is done with two assertions that may conflict. Which are put side by
// side, by fixed keys; how a pair is judged, and what an AI must have shown before its judgments and recommendations
// count; and every act by which a member decides a candidate, or takes it up as a question and concludes that.
//
// What a candidate is, how it stands, what is shown of it and marked, what a case must disclose and what projects ask
// of each other are `slice/contradiction`'s. Each act here judges whether it may be made, and has it kept there in its
// own transaction, by the hold that this package alone is given, so that a question opened or concluded and what that
// says of the conflict land together or not at all. This package keeps no copy of a candidate, of what a side says or of who
// may see either. The question itself is `slice/inquiry`'s and `slice/citing`'s. No act here edits, grades or removes
// what either side is, and no machine decides a conflict. It lives in the meaning scope.
//
// A pair, a candidate or a question opened of one is answered only to a call that may see both sides; to any other it
// answers exactly as one that does not exist, and is left out of every list and count.
//
// Why a machine judged a pair as it did, or recommended a respect, is its own words: told only to a call that may see all
// that its run had read, and gone once something of that is expunged (rule: on what a machine's words rest, of
// `kernel/work`). `slice/contradiction` keeps them, and alone judges it, wherever one is answered here: to any other call
// a text of nothing stands there, as where the machine gave none.
//
// What a refusal names is told in its facts, an id in its items; what a package beneath told of a refusal is passed on
// with it; and nothing in either tells of a thing hidden from the caller.

import type { FigureStanding } from "@civicsmith/found-calc";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  DraftMark,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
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
  ReasonsWithheld,
  VersionLegless,
  VersionNotAccepted,
  WordsAccuse,
} from "@civicsmith/slice-citing";
import type { Contents, NotCitableNow, ObservationWithdrawn, PlaceRefused } from "@civicsmith/slice-content";
import type {
  AboutAsked,
  AboutUnknown,
  CandidateId,
  CandidateRaised,
  CandidateShown,
  CandidatesHold,
  CandidateUnknown,
  DismissedAs,
  JoinedBy,
  JudgedNoConflict,
  JudgmentLabel,
  PairingKey,
  QuoteAbsent,
  Resolution,
  Respect,
  RespectFact,
  SideAsked,
  SideName,
  SideRole,
  SideShown,
  SidesOne,
  SideUnknown,
  TextMalformed,
} from "@civicsmith/slice-contradiction";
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
  Seen,
  SubjectAsked,
  SubjectUnknown,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type { LegUncitable, QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";

import {
  askForJudgments as askForJudgmentsImpl,
  askForRespects as askForRespectsImpl,
  CONTRADICTION_ACTS_PACKAGE as CONTRADICTION_ACTS_PACKAGEImpl,
  CONTRADICTION_WORK as CONTRADICTION_WORKImpl,
  concludeCandidate as concludeCandidateImpl,
  contradictionQuestion as contradictionQuestionImpl,
  dismissLead as dismissLeadImpl,
  exploreRespect as exploreRespectImpl,
  flagCandidate as flagCandidateImpl,
  howJudgmentsFared as howJudgmentsFaredImpl,
  JUDGMENT_FREE_WORDS as JUDGMENT_FREE_WORDSImpl,
  JUDGMENT_WORK as JUDGMENT_WORKImpl,
  openRecommendations as openRecommendationsImpl,
  pairsToCompare as pairsToCompareImpl,
  pairsToJudge as pairsToJudgeImpl,
  proposeJudgment as proposeJudgmentImpl,
  RECOMMENDATION_FREE_WORDS as RECOMMENDATION_FREE_WORDSImpl,
  RECOMMENDATION_WORK as RECOMMENDATION_WORKImpl,
  recommendRespects as recommendRespectsImpl,
  reopenCandidate as reopenCandidateImpl,
  sayHowTheyDiffer as sayHowTheyDifferImpl,
  sayNoDifference as sayNoDifferenceImpl,
  sayOneIsWrong as sayOneIsWrongImpl,
  setAsideRecommendation as setAsideRecommendationImpl,
  takeUpCandidate as takeUpCandidateImpl,
} from "./src/declare.ts";
import { MACHINE_INSTRUCTIONS as MACHINE_INSTRUCTIONSImpl } from "./src/instructions.ts";
import { CONTRADICTION_ITEMS as CONTRADICTION_ITEMSImpl } from "./src/items.ts";
import { mayHandOver as mayHandOverImpl } from "./src/judging.ts";
import { KEYS_AWAITING_TEST as KEYS_AWAITING_TESTImpl, PAIRING_KEYS as PAIRING_KEYSImpl } from "./src/keys.ts";
import {
  FALSE_CONFLICTS_MAX as FALSE_CONFLICTS_MAXImpl,
  PAIRS_MAX as PAIRS_MAXImpl,
  RESPECTS_NAMED_MIN as RESPECTS_NAMED_MINImpl,
} from "./src/limits.ts";
import { registerMeasured as registerMeasuredImpl } from "./src/measured.ts";
import { contradictionOf as contradictionOfImpl } from "./src/questions.ts";
import {
  CONTRADICTION_ACTS_READINGS as CONTRADICTION_ACTS_READINGSImpl,
  CONTRADICTION_REBUILD as CONTRADICTION_REBUILDImpl,
} from "./src/readings.ts";
import { RESPECTS as RESPECTSImpl } from "./src/respects.ts";
import { startContradictionActs as startContradictionActsImpl } from "./src/start.ts";

export type { JudgedNoConflict, QuoteAbsent } from "@civicsmith/slice-contradiction";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  The tables hold what pairs are formed from, that is which assertions are held and what joins them, by ids and
 *  digests and by no word a side says; and which questions explored a respect, for which question. What names a
 *  question goes with a purge of that question, whichever of the two it is. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const CONTRADICTION_ACTS_PACKAGE: PackageDeclaration<MeaningScope> = CONTRADICTION_ACTS_PACKAGEImpl;
/** What this package's rows name, for an export. Which questions explored a respect goes with a copy of either kind,
 *  and what pairs are formed from as its rule. None of it is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_ACTS_READINGS: OwnerReadings = CONTRADICTION_ACTS_READINGSImpl;

/** What is done over this package's tables once a team's copy is put back: nothing, since how far each feed was read
 *  never leaves, so that `contradiction-pairs` works out what pairs are formed from again from the feeds' start. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_REBUILD: OwnerRebuild = CONTRADICTION_REBUILDImpl;

/** The handle, given by the composition root to the packages that depend on this one. */
export type ContradictionActs = Branded<object, "ContradictionActs">;

/** What this package is given at startup: its store handle; its holds on ops, the scheduler, work, bound with
 *  `CONTRADICTION_WORK`, and items, bound with `CONTRADICTION_ITEMS`; its hold on candidates, which no other package
 *  gets; its hold on the questions it opens and concludes, and citing's handle, by which what follows of one is armed
 *  for; the handles of the packages that tell what pairs are formed
 *  from, or by which what shows a difference is found; authority's readers of who may contribute and of where a member
 *  stands in a project; the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started, under which what pairs are formed from is read and nothing is shown; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContradictionActsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly acting: CandidatesHold;
  readonly opener: QuestionOpener;
  readonly citing: Citing;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly entities: Entities;
  readonly money: Money;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Takes what this package is given; registers its producer of items and its consumers; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup, after `startContradiction` of
 *  `slice/contradiction`. Every op that looks admits a member's session and the assistant; both that propose admit the
 *  two; every authored op admits a session of a member who holds contribute; and none admits a caller with no
 *  credential.
 *
 *  **Consumer.** `contradiction-pairs` keeps what pairs are formed from in step with what is held, in bounded batches,
 *  by the feeds of the packages the sides are of: questions and what projects make of them, whom a document concerns,
 *  money facts (`factsChangedAfter` of `substrate/money`), and documents and observations expunged (`documentsGone` of
 *  `intake/withholding`, `observationsChangedAfter` of `slice/content`), of which it drops every row.
 *  `contradiction-pairs-expunged` makes anew each row made from a letter whose file gave way, so that none keeps what
 *  was read in the old one. It keeps its own position in each, does its work before it marks it done, and wants no wake
 *  with nothing to do. It looks at nothing once a day: a pair is judged as its sides stand when it is asked for, so
 *  what no feed tells can make it miss a pair for a while, and never show a wrong one. It hands back each question that
 *  `questionsToHandBack` of `slice/contradiction` lists, and drops what was explored for it, noting it in the same
 *  transaction; one that `handBack` doesn't know, since it was purged, is noted all the same. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
export const startContradictionActs: (
  start: ContradictionActsStart,
) => Outcome<
  ContradictionActs,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startContradictionActsImpl;

// ---- pairing ----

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

/** Two assertions put side by side, as they are held now: what joined them; the two sides; the candidate made of them
 *  already, `null` for none the call may see; where they were judged to be no conflict, that judgment, or `null`; and
 *  `membersOnly` where neither would be told, since what is kept of the pair is for members alone (`CandidateShown` of
 *  `slice/contradiction`), whether or not there is one. `removed` is what went of all that may tell two amounts apart
 *  (`StatesHeld` and the standing of `substrate/money`), left out where nothing did. `yearUnfound`, left out where it is
 *  so of neither: each of two amounts whose year or day wasn't found in the words cited for it, or for the figure that it
 *  rests on in the end (`MoneyFact.inText`, `beneath`), so that it is what a member entered and the two may be of
 *  different years. They stay a pair, since nothing says that they are. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:tnxf4b — The removal of cited material is never silent
// canon:2kffvd — Pairing and judging are separate
// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
export type Pair = JoinedBy & {
  readonly a: SideShown;
  readonly b: SideShown;
  readonly candidate: CandidateId | null;
  readonly noConflict: JudgedNoConflict | null;
  readonly membersOnly?: true;
  readonly removed?: readonly RemovedNote[];
  readonly yearUnfound?: readonly ("a" | "b")[];
};

/** What one key found, worked out from what the call may see: whether it was asked to run; how many pairs it formed, at
 *  most `PAIRS_MAX`, and whether there were more; how many were not formed for want of what a document does not state,
 *  by what was wanting; how many of those formed have a side read only in part, or not at all, by whose silence nothing
 *  is said of it (`unread`); how many pairs of amounts that differ it set aside, since something tells the two apart
 *  (`toldApart`), as `CandidateState` of `slice/contradiction` says; and, where none of its pairs is a candidate, why:
 *  `nothing_to_join`: the record holds nothing of the kind to bring together, which says that it is sparse there, and
 *  never that it agrees, or, to a caller that is no member, nothing but what `pairsToCompare` keeps from it;
 *  `told_apart`: only pairs it set aside so; `not_formed`: only pairs that want a date or a kind; `awaiting_test`:
 *  pairs, of a key in `KEYS_AWAITING_TEST`; `not_judged`: pairs, of which some have been judged by nobody, or only on
 *  text read in part, or are `membersOnly`; `none_in_conflict`: pairs, each judged on all that stands at its two
 *  places, and none said to conflict; `not_run`. `removed` is as `Pair` has it, of the pairs formed, shown or not; and
 *  `yearUnfound` is how many of these have a side of which that is so, left out for none. A call with no recognized viewer is refused before it is answered. */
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
  readonly toldApart: number;
  readonly yearUnfound?: number;
  readonly none:
    | "nothing_to_join"
    | "told_apart"
    | "not_formed"
    | "awaiting_test"
    | "not_judged"
    | "none_in_conflict"
    | "not_run"
    | null;
  readonly removed?: readonly RemovedNote[];
};

/** Takes the keys to run (`null` for every one) and what the pairs must be of (`null` for the whole record), and
 *  answers the pairs, by key, with a report of every key. The same record and the same sight give the same pairs, but
 *  that a caller that is no member, the assistant with its member's sight too, is given none that one entity joins
 *  where a side's document names it only in a text kept inside the team, nor any count of one. It judges none of them,
 *  and no answer tells that something was not compared because the call may not see it or isn't told of it. It may lag
 *  what is held by a moment, and has the same form while it does. */
// canon:2kffvd — Pairing and judging are separate
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
// canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
// canon:6yqdpr — "No candidates" is never printed bare
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const pairsToCompare: Op<
  { readonly keys: readonly PairingKey[] | null; readonly about: AboutAsked | null },
  { readonly pairs: readonly Pair[]; readonly keys: readonly KeyReport[] },
  ArgumentsMalformed | AboutUnknown,
  "look"
> = pairsToCompareImpl;

// ---- judging a pair ----

/** A pair as whoever judges it is shown it, and nothing more: the key, both sides' words, the date and the kind of each
 *  one's document, how settled its source says it is, and the role of each where the key is `opposite_roles`; and what
 *  the key joined them through, in words: the question asked, the entity's name or the passage both rest on, `null`
 *  where its words can't be given; and `throughInPart` says that more stands at that passage's place than was read, or
 *  may. */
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
  readonly standing?: Exclude<FigureStanding, "undetermined">;
  readonly role?: SideRole;
  readonly inPart?: true;
};

/** A pair named: its key and its two sides, in either order. */
export type PairAsked = { readonly key: PairingKey; readonly a: SideAsked; readonly b: SideAsked };
/** The key does not form that pair for the call now: a side is held no longer, or is not the call's to see, or nothing
 *  of that key joins the two, or the key awaits its test; or no words of a side can be given, as where nobody read what
 *  stands there, so that there is nothing to judge it by. Which it was is not told. */
// canon:y69pab — A candidate is append-only
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
export type PairUnformed = "pair_unformed";
/** What joins the two is named only in a text kept inside the team, or the two are else no pair for a caller that is no
 *  member (`pairsStanding` of `slice/contradiction`), or what is kept of the candidate is for members alone
 *  (`CandidateShown` there): a request that names it may be handed to the assistant, which would learn
 *  of that. A member judges by `proposeJudgment`, or recommends by `recommendRespects`, with no request. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type PairMembersOnly = "pair_members_only";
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
 *  and one sentence of reason, or a text of nothing from a machine that gives none. It says nothing of cause, of which
 *  side is wrong, or of what should be done. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:rdd7cd — The judgment never assigns cause, edits a side, grades or closes anything
export type JudgmentProposal = {
  readonly pair: PairAsked;
  readonly label: JudgmentLabel;
  readonly quoted: { readonly a: string; readonly b: string };
  readonly reason: string;
};
/** Where a machine's own words stand in a judgment that it proposes (`FreeWords` of `kernel/work`): its reason, beside what
 *  is proposed. The words that it quotes are the sides'. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const JUDGMENT_FREE_WORDS: FreeWords = JUDGMENT_FREE_WORDSImpl;

/** The label is `record`, and a side is not the team's own claim or conclusion; or it is `world`, and both are: only
 *  what the team itself asserts is a duty to put right, and there it always is. */
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
// canon:034d87 — Duty, in a contradiction
export type LabelMisplaced = "label_misplaced";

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
 *  assistant by starting a run, so that none is asked for that a caller that is no member is not given. Where one asked
 *  for is so since, the assistant is answered as of a pair that was never formed: `pairsToJudge` gives `null`, and its
 *  judgment is refused as `pair_unformed`. The request itself, which names the pair and its key, is as it was made:
 *  whoever hands it on asks `mayHandOver` at that moment, and hands none on that it says no of. It concerns the first
 *  project that the member has joined in which alone all the pairs can be seen whole, and none where they can be in
 *  none, or where no one project is enough: no run then sees them all, and the member does it. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const askForJudgments: Op<
  { readonly pairs: readonly PairAsked[] },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | PairsOver | PairUnformed | PairMembersOnly | ForeignCode,
  "authored"
> = askForJudgmentsImpl;

/** Takes a judgment of one pair, and holds it as a candidate, marked as the machine's or as the member's who judged it.
 *  The candidate is what is held of the proposal, and the acts on a candidate decide it: no other act accepts one or
 *  sets it aside. Over two sides that a candidate already joins, by whichever key, nothing is written and that one is
 *  answered, with two exceptions, a member's alone: their judgment stands over one that shows nobody a conflict, and
 *  makes another beside it; and their `record` over a lead between two things the team holds makes that lead a duty, as
 *  `flagCandidate` does. When a side changes, what was judged of the two as they were stays, and the pair they make now
 *  is judged afresh. The assistant's is held only where its AI has passed the test. Of a pair that is for members alone
 *  it is answered `membersOnly` and nothing else, whether one was there already or not.
 *
 *  What a run over a hidden project judged, a judgment of no conflict among it, is seen only by those who see that
 *  project as well as both sides, and marks, counts, is told of and is disclosed to nobody else, until a member does
 *  any act on it, an expunging among them, which asking for respects is not; the act says so first. From then on it is
 *  like any other. Until then everybody else is answered as if nobody had judged the two: judged or flagged by them,
 *  it is held as new, that one is everybody's, and the earlier gives way to it. */
// canon:2kffvd — Pairing and judging are separate
// canon:y69pab — A candidate is append-only
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:rdd7cd — The judgment never assigns cause, edits a side, grades or closes anything
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
// canon:034d87 — Duty, in a contradiction
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const proposeJudgment: Op<
  Proposed<JudgmentProposal>,
  CandidateRaised,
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
export const registerMeasured: (acts: ContradictionActs, reader: MeasuredReader) => Outcome<true, MeasuredRegistered> =
  registerMeasuredImpl;

// ---- what the machine recommends ----

/** The respects in which two sides may differ, as recommended: the candidate, and for each respect one sentence of
 *  reason, or a text of nothing from a machine that gives none. It has no place for which side is wrong, nor for whether
 *  the conflict is genuine. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
export type RecommendationProposal = {
  readonly candidate: string;
  readonly respects: readonly { readonly respect: Respect; readonly reason: string }[];
};
/** The same of a recommendation: why each respect is recommended. A member takes the respect, in words of their own, so
 *  these stay the machine's. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const RECOMMENDATION_FREE_WORDS: FreeWords = RECOMMENDATION_FREE_WORDSImpl;
/** The kind of work by which respects are recommended; accepting one vouches for no statement. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const RECOMMENDATION_WORK: WorkKind<{ readonly candidate: string }, RecommendationProposal> =
  RECOMMENDATION_WORKImpl;
/** Both kinds of work this package asks for, for the composition root to bind. */
export const CONTRADICTION_WORK: readonly [typeof JUDGMENT_WORK, typeof RECOMMENDATION_WORK] = CONTRADICTION_WORKImpl;

/** The respects a member is offered for any two sides but projects' conclusions, and for two of those. */
// canon:pqp298 — A tension mark opens a short clarifier
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const RESPECTS: {
  readonly assertions: readonly Respect[];
  readonly conclusions: readonly Respect[];
} = RESPECTSImpl;

/** A respect is none that is offered for these two sides, or is named twice, or none is named. A fact names the
 *  `respect`. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
// canon:pqp298 — A tension mark opens a short clarifier
export type RespectUnknown = "respect_unknown";
/** The candidate is dismissed or resolved. It stays as a member left it, unless one reopens it. */
export type CandidateClosed = "candidate_closed";
/** The candidate was taken up as a question, which the items name: it is resolved by that question's conclusion. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export type CandidateTakenUp = "candidate_taken_up";
/** A side is no longer held as it was compared, so there is nothing more to look into between the two. A duty stands
 *  until a member resolves it, by saying that side is wrong or how the two differ; a lead may be dismissed. A fact
 *  names each `side`. */
// canon:y69pab — A candidate is append-only
export type SideNotHeld = "side_not_held";
/** Why an act finds nothing standing to act on. */
export type NotStanding = CandidateClosed | CandidateTakenUp;

/** Takes a candidate, and asks in which respects its sides may differ: the request goes to the member, who may hand
 *  it to the assistant by starting a run, so that none is asked for on a candidate that is for members alone; of one
 *  that is so only since, the assistant is answered `candidate_unknown`, and `mayHandOver` says no. What it concerns is
 *  as `askForJudgments` has it. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const askForRespects: Op<
  { readonly candidate: string },
  { readonly request: string },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | CandidateUnknown
  | NotStanding
  | SideNotHeld
  | PairMembersOnly
  | ForeignCode,
  "authored"
> = askForRespectsImpl;
/** Takes the handle, the context of the member's call that hands a request on, whose sight says which projects keep
 *  their material from whoever works on it (`keptAway` of `Sight` of `kernel/ops`), the project that these will see
 *  alone, or `null` for none, and what the request of `askForJudgments` or of `askForRespects` asks (`WorkRequest.ask`
 *  of `kernel/work`), and returns whether, in that project's sight or in none's, every pair in it is one that
 *  `pairsToCompare` gives a caller that is no member, or its candidate is there for one. It tells nothing of a
 *  candidate that may stand over a pair already. Whoever hands a request to the assistant asks this as it does, and
 *  never goes by an answer given before. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const mayHandOver: (
  acts: ContradictionActs,
  ctx: CallContext,
  project: Id<string> | null,
  asked: { readonly pairs: readonly PairAsked[] } | { readonly candidate: string },
) => Promise<boolean> = mayHandOverImpl;
/** Takes a recommendation, and holds it on its candidate until a member decides, marked as the machine's. The same
 *  respects recommended again for one candidate are held once, of those that the call is told of; where a member
 *  recommended them, or has decided on them, and the call is told of it, or set them aside, told or not, the assistant is
 *  answered `null`, since nothing is held of it. The assistant's is held only where its AI has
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
/** Answers the recommendations no member has decided on, on candidates the call may see. One leaves when a member takes
 *  a respect from it, sets it aside, or closes or takes up its candidate, by an act the call may see. With `aside` it
 *  answers those that a member set aside instead, however their candidates stand, each with who took a respect from it
 *  since; that one of a run over a hidden project was set aside is told in that project alone, and why another member set
 *  one aside only where the machine's own reasons are told. By `about`, those alone
 *  that a run over a project or question named came to, or of a side that is of a question or project named. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openRecommendations: Op<
  ProposalsAsked,
  readonly OpenProposal<RecommendationProposal>[],
  ArgumentsMalformed,
  "look"
> = openRecommendationsImpl;
/** No recommendation of that id is on this candidate that no member took a respect from, or it is set aside where the
 *  act would set it aside, or the call may not see it or the candidate. */
export type RecommendationUnknown = "recommendation_unknown";
/** Takes a recommendation and the member's reason, or `null`, and sets it aside: it is open no longer, and is kept
 *  apart with who did so, when and why. The candidate stays as it was. Rung: reversible; a member may still take a
 *  respect from it, by `sayHowTheyDiffer` or as its question is concluded. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideRecommendation: Op<
  SettingAside,
  AsData<ProposalSetAside>,
  ArgumentsMalformed | NotASession | CapabilityMissing | RecommendationUnknown | TextMalformed,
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
 *  many of the machine's leads members dismissed, by key and by reason: counts, never a bare share, and of no member by
 *  name. The first two reasons count as false conflicts, also where a preliminary figure showed itself as one only
 *  after the machine had judged, so the count can say more against the machine than it earned; the third is none. A
 *  lead whose joining the caller may not see (`CandidateShown` of `slice/contradiction`) is counted under no key. */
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

/** What shows that two sides differ in a respect, as an op is given it: a passage; a question the team has
 *  concluded; or a fact the record fills in for that respect. Its fact of `standing` shows nothing here, since no claim
 *  or conclusion has one: a passage shows that. */
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type EvidenceAsked =
  | { readonly passage: { readonly document: string; readonly place: JsonValue | null } }
  | { readonly question: string }
  | { readonly fact: RespectFact["what"] };

/** What was named to show a difference is not held, or the call may not see it; is a question with no conclusion of
 *  its own that stands, or the question one of the two sides is of; or is a fact the record does not state for both
 *  sides, or that is the same on both; or its file or document went while the act was made. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export type ShowsNothing = "shows_nothing";

/** Takes a duty or a plurality; the respects in which the two differ, each with the recommendation it is taken from,
 *  one set aside too, or `null`, and what shows it, or nothing; the member's own words, or `null`; and what is to be
 *  said beside each side, or `null`. It records that the two differ so.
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

/** A side cannot be a leg as it stands: it is an amount read from no passage, or `slice/citing` refuses it. A fact
 *  names each `side`, and what that package told of it is passed on. */
// canon:sxt8qr — What a leg may rest on, and nothing else
export type SideUncitable = "side_uncitable";
/** Takes a candidate; the side the question is asked around; the question in the member's words, with the mark of a
 *  machine's draft; the project it is asked in, or `null`; what it is about; the persons in no public role the member
 *  means to name; and whether something limited to a project is cited knowingly; and opens a question of it, both sides
 *  its legs: the side asked around supports, the other cuts against, and neither has a note, since the member wrote
 *  none: which side each is `contradictionQuestion` says. An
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

/** The question is not one that was opened of a candidate, or the call may not see it, or not both sides, or what a
 *  side is of was expunged or purged; all answer alike. In the last case the question is handed back, soon after an
 *  expunging and within about a day of a purge, whether or not a litigation hold keeps what is left of the candidate,
 *  and is then concluded as any other, by `concludeQuestion` of `slice/citing`. */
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
 *  version concluded on that show it, the two sides' own not among them but for `standing` and `time_or_occasion`,
 *  which a source may say in the very passage; and `wrongSubject`, which of the two passages' documents was taken to
 *  concern what joined the two and does not, where the member can say. `corrected` is for a side that is wrong: its
 *  `error` says whether it was misquoted or misread, and is `null` where it was neither, as where the team has
 *  rejected or withdrawn it. That there is a newer figure or text is no error, but `differ`, in `standing` or
 *  `time_or_occasion`. */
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
      readonly error: "misquoted" | "misread" | null;
    };
/** A leg named to show a difference is not in the version, names a passage that is held no more, or is one of the two
 *  sides, or rests on the same as one, where the respect is neither `standing` nor `time_or_occasion`. A fact names
 *  each `leg`. */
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
 *  at all. Every obligation of a conclusion holds. No project's stance resolves a conflict, and no conclusion here does
 *  without its kind.
 *
 *  A difference that no leg shows leaves the question concluded and the candidate explained, not resolved. A question
 *  reopened makes its candidate taken up again, and what followed from the resolution goes. An obligation against an
 *  act says which side says what had to be done and which what was done, and nothing of whether it was: the evidence
 *  decides that in a determination. Words that say that somebody broke a rule or followed it, or call them a liar or the like, are refused
 *  (`words_accuse`), in what `turnedOut` says of the two sides too. `againstOffice` is read by nobody and kept nowhere:
 *  it may be left out, and goes once nothing sends it. A wrong subject is reported on that document's resolutions just
 *  after, as the member's, with the claim concluded as the reason, or, where that begins with a web address, which
 *  nothing could cut from a reason later, with words that name the question instead. A side that came to be held no
 *  longer meanwhile stops nothing: the conclusion says what became of the conflict. Rung: reversible;
 *  `reopenQuestion` of `slice/inquiry` undoes it. */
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
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const concludeCandidate: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
    readonly againstOffice?: unknown;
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
  | WordsAccuse
  | ReasonsWithheld
  | QuestionOver
  | TextMalformed,
  "authored"
> = concludeCandidateImpl;

/** How far one respect has been looked into, for a question opened of a candidate: that a recommendation names it,
 *  with the machine's reason; that a member said the two differ in it, and whether that is shown; and the questions
 *  that explored it, newest first, each with where it stands, its words and its claim. With none of these nobody has looked. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export type RespectLookedInto = {
  readonly respect: Respect;
  readonly recommended: readonly { readonly proposal: WorkProposalId; readonly reason: string }[];
  readonly said: { readonly shown: boolean; readonly by: Actor; readonly at: Instant } | null;
  readonly explored: readonly {
    readonly question: QuestionId;
    readonly state: QuestionState;
    readonly words: string;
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

/** Takes the handle, the call's context and a question, and returns the candidate it was opened of, as `readCandidate`
 *  answers it, or `null` where it is no such question or the call may not see both sides. A determination on an
 *  obligation against an act starts from it: the side named as the obligation is its criterion and the other its
 *  condition, each with its source; the resolution gives no cause and no outcome. */
// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
export const contradictionOf: (
  acts: ContradictionActs,
  ctx: CallContext,
  question: Id<string>,
) => Promise<CandidateShown | null> = contradictionOfImpl;

// ---- what members are told ----

/** What an item about a candidate says: that two things may conflict; that it could not be told; that two things the
 *  team holds conflict and are to be resolved; that no difference was found between two projects' conclusions; or, of
 *  what the machine raised, that it waits for a member, where the call is told of no member's act on it. */
export type CandidateCode = "may_conflict" | "cannot_tell" | "to_resolve" | "no_difference_found" | "no_member_acted";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only
 *  what whoever reads it may see. Where the member may learn of no project that draws on either side, the item is told
 *  to every member who sees both, whether or not a hidden one does. One that is a hidden project's still, from a run
 *  over it, is told in that project alone. Each item's own door leaves out an act that would be refused for its sides
 *  or where it stands.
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
 *  A plurality both of whose sides the member sees is in no kind: it asks nothing of anybody, and is a mark beside each
 *  conclusion. */
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const CONTRADICTION_ITEMS: readonly [
  machineLeads: ItemKind<CandidateCode>,
  memberLeads: ItemKind<CandidateCode>,
  machineDuties: ItemKind<CandidateCode>,
  memberDuties: ItemKind<CandidateCode>,
] = CONTRADICTION_ITEMSImpl;
