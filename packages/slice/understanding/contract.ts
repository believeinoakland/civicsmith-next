// The contract of `slice/understanding`: what a member supposes, and what the system noticed that nobody asked for. A
// hunch is held here as a hypothesis, beside what bears for and against it; the system's own are kept apart until a
// member takes one up. What was noticed arrives as a proposal too, which a member adopts, makes a question, defers or
// sets aside. A member's private notes are here as well.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion. A leg marked as a hunch,
// and its clearing, are `slice/citing`'s, a conflict and its two sides `slice/contradiction`'s, what moved under a
// finding `slice/reevaluation`'s, and what the team is trying to achieve `slice/aspirations`'. An objective and its
// gaps are `slice/projects`', and a note shared with a project is `slice/project-journal`'s. It lives in the meaning
// scope.
//
// What is held on a question is seen by whoever sees the question. What was made in a hidden project, or for one, is
// seen only by whoever sees that project's thinking, for as long as it is hidden. Whatever names something the call may
// not see is left out whole. In every item that takes a context, what the call may not see answers exactly as what does
// not exist, and is in no list and no count. A private note is its author's alone. Whether a project is hidden, whether
// the caller has joined it, whether they may read its thinking and whether they may learn of it are four questions,
// each asked anew at every reading, and none answered by another.
//
// Rule: what a thing names. A hypothesis is seen only by whoever sees everything that any form of it named, and a
// proposal by whoever sees everything it names or was worked out from. Each thing named is kept with how it was limited
// then. What was removed since counts as seen by whoever could see it as it went, so that a hypothesis on it can still
// be revised or withdrawn: of a bundle, a document among them, `wholeRestriction` of `kernel/record` says who that is,
// in a copy put back too; of a row, which its owner then answers to nobody, what was kept beside it does. What was
// purged is withheld from every member. `purgedBundle` says so, and since that answer doesn't leave with a copy, the
// word is written beside the thing named within a day; until it is, a bundle named here of which the record has no
// history at all was purged.
//
// Rule: whose words an AI's are, and who is told them. What an AI writes of its own as it proposes a hypothesis rests on
// all that its run had read by then (rule: on what a machine's words rest, of `kernel/work`), so it is told only to a call
// that may see all of that. What is supposed is what is proposed: to any other call there is no such proposal, in any list,
// item, act or refusal, whether its words stand or were expunged, but where the call sees the hypothesis as which a member
// took it up as it was, or, in an edit that left that sentence as it was, is told it there: that is theirs. How it was
// worked out, and what each thing contributes, then stand as a text of nothing, as where the AI gave none, but where
// all was taken up as proposed; and why another member set it aside is `null`. Once something that the run had read is
// expunged, the words of an AI's that are left go the way that it went, for good or into a locked copy, with why one
// was set aside. The hypothesis that a member holds of it stays.
//
// Rule: two acts that meet. An act judges all it rests on, and in the transaction that writes, which waits for nothing,
// judges again what is held here, the question, the caller's place in a project and who sees each thing named. So the
// second of two acts that meet is refused by what the first left, or stands under it: a question divided, a proposal
// decided on or a project left meanwhile refuses it, a document limited meanwhile limits what names it, and words
// expunged meanwhile are written back by nobody.
//
// Rule: what a refusal tells. What has an id is in the refusal's items; anything else is told as a fact (`RefusalFact`
// of `kernel/ops`): an act, a proposal, a leg, or one of several things given by its place, from 0. What a package
// beneath told of its refusal is passed on whole. Nothing in either tells of a thing hidden from the caller.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  HiddenReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { DimensionHold, FindField, Grade, SearchLevel } from "@civicsmith/kernel-dimension";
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
import type { OutsideReader, RemovedNote } from "@civicsmith/kernel-passages";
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
  Acceptance,
  DraftMark,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { LegRole } from "@civicsmith/slice-basis";
import type { QuestionOpener } from "@civicsmith/slice-citing";
import type { Contents, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type {
  Inquiries,
  LegKey,
  PersonUnacknowledged,
  QuestionDivided,
  QuestionId,
  QuestionUnknown,
  SubjectAsked,
  SubjectUnknown,
} from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Steps } from "@civicsmith/slice-steps";
import type { Entities } from "@civicsmith/substrate-entities";
import type { InterestChecks } from "@civicsmith/substrate-interest-checks";
import type { Money } from "@civicsmith/substrate-money";
import type { MoneySums } from "@civicsmith/substrate-money-sums";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Patterns } from "@civicsmith/substrate-patterns";
import {
  ABOUT_MAX as ABOUT_MAXImpl,
  askForHypotheses as askForHypothesesImpl,
  askOfNoticed as askOfNoticedImpl,
  decideNoticed as decideNoticedImpl,
  deleteNote as deleteNoteImpl,
  expungeFromHypotheses as expungeFromHypothesesImpl,
  FALSE_ALARMS_MAX as FALSE_ALARMS_MAXImpl,
  HYPOTHESIS_ID as HYPOTHESIS_IDImpl,
  HYPOTHESIS_WORK as HYPOTHESIS_WORKImpl,
  holdHypothesis as holdHypothesisImpl,
  hypotheses as hypothesesImpl,
  hypothesisWords as hypothesisWordsImpl,
  noteBecame as noteBecameImpl,
  notes as notesImpl,
  noticedDecisions as noticedDecisionsImpl,
  noticedFindings as noticedFindingsImpl,
  openHypothesisProposals as openHypothesisProposalsImpl,
  proposeHypothesis as proposeHypothesisImpl,
  readHypothesis as readHypothesisImpl,
  readHypothesisProposal as readHypothesisProposalImpl,
  readNoticed as readNoticedImpl,
  reviseHypothesis as reviseHypothesisImpl,
  reviseNote as reviseNoteImpl,
  SIDE_BY_SIDE_MAX as SIDE_BY_SIDE_MAXImpl,
  sayBearing as sayBearingImpl,
  setHypothesisAside as setHypothesisAsideImpl,
  surfaceNoticed as surfaceNoticedImpl,
  TEXT_MAX as TEXT_MAXImpl,
  takeUpHypothesisForTeam as takeUpHypothesisForTeamImpl,
  takeUpHypothesis as takeUpHypothesisImpl,
  UNDERSTANDING_PACKAGE as UNDERSTANDING_PACKAGEImpl,
  UNDERSTANDING_PAGE_MAX as UNDERSTANDING_PAGE_MAXImpl,
  weighSideBySide as weighSideBySideImpl,
  withdrawHypothesis as withdrawHypothesisImpl,
  writeNote as writeNoteImpl,
} from "./src/declare.ts";
import { HYPOTHESIS_FIND_FIELDS as HYPOTHESIS_FIND_FIELDSImpl } from "./src/dimension.ts";
import { HYPOTHESIS_FREE_WORDS as HYPOTHESIS_FREE_WORDSImpl } from "./src/free-words.ts";
import { hypothesisOf as hypothesisOfImpl } from "./src/hypotheses.ts";
import { UNDERSTANDING_ITEMS as UNDERSTANDING_ITEMSImpl } from "./src/items.ts";
import { noteToShare as noteToShareImpl } from "./src/notes.ts";
import { adoptedInto as adoptedIntoImpl, decisionsBy as decisionsByImpl } from "./src/noticed.ts";
import { registerFalseAlarms as registerFalseAlarmsImpl } from "./src/proposals.ts";
import {
  isHypothesis as isHypothesisImpl,
  restingReader as restingReaderImpl,
  UNDERSTANDING_READINGS as UNDERSTANDING_READINGSImpl,
  understandingChangedAfter as understandingChangedAfterImpl,
  understandingExpungedUnderHold as understandingExpungedUnderHoldImpl,
  understandingRebuild as understandingRebuildImpl,
} from "./src/readings.ts";
import { registerNoticedSource as registerNoticedSourceImpl } from "./src/sources.ts";
import { startUnderstanding as startUnderstandingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Everything here is rows and no bundle, only ever added to, but for private notes and the word that
 *  something named was purged (rule: what a thing names). A purge of a question clears what is held on it, and a purge
 *  of a project what was decided in it; a hypothesis held in a project that was purged is seen by nobody from then on,
 *  and `understanding-orphans` removes it. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const UNDERSTANDING_PACKAGE: PackageDeclaration<MeaningScope> = UNDERSTANDING_PACKAGEImpl;
/** What this package's rows name, for an export. Hypotheses, bearings, how each thing named was limited, proposals
 *  taken up, and decisions on something noticed, with the name by which a question was made of it, go with a copy of
 *  either kind, a project's marked with it. Private notes, every other proposal, the run one came from, the feeds and
 *  how far the consumer has read never leave. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const UNDERSTANDING_READINGS: OwnerReadings = UNDERSTANDING_READINGSImpl;

/** A hypothesis' id kind: prefix `HYP`, opaque, so that no gap tells of one held in a hidden project. It is
 *  registered with the record as a kind of row. It is no kind a leg may name, and every package that keeps facts
 *  refuses it by its form (`isHypothesis`). */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export const HYPOTHESIS_ID: IdKind<"HYP"> = HYPOTHESIS_IDImpl;
/** A hypothesis' id. */
export type HypothesisId = Id<"HYP">;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Understanding = Branded<object, "Understanding">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound
 *  with `HYPOTHESIS_WORK`, items, bound with `UNDERSTANDING_ITEMS`, and the registry of dimensions; its hold on the
 *  questions it opens; the handles of the packages it reads, the four that notice something among them, and entities',
 *  which alone says who may see one; authority's readers, of which `hidden` alone says whether a project is hidden now;
 *  the root's reader of how whatever the record names stands with whoever sees none of some projects (`standsOutside`
 *  of `kernel/passages`), and that of every project, by which it is told to whom a row is limited; whether a call
 *  knew an event by an id of it, before that was joined to another or by then (`knownBy` of `substrate/time`), without
 *  which what names the one would be told to whoever sees the other; the kinds of lawful
 *  demand; the team's jurisdiction, in whose zone the days a search asks are read; the clock and the randomness; and the
 *  scheduler's own context, admitted by the composition root once the whole Durable Object is started, by which a row
 *  held no more is told from a hidden one, and under which nothing is written and nothing read is shown. What the
 *  substrate noticed is read through its ops, and one check's results by the handles. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type UnderstandingStart = {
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
  readonly steps: Steps;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly entities: Entities;
  readonly money: Money;
  readonly moneySums: MoneySums;
  readonly checks: InterestChecks;
  readonly patterns: Patterns;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly hidden: HiddenReader;
  readonly fence: ProjectFence;
  readonly activeMember: ActiveMemberReader;
  readonly stands: OutsideReader;
  readonly everyProject: EveryProjectReader;
  readonly knewEvent: (ctx: CallContext, event: Id<string>, at: Instant) => boolean;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with the record the resolver of its kind of row; registers its
 *  dimension, its producer of items and its consumer; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, which then registers `isHypothesis` with each package that keeps
 *  facts, and gives `restingReader` to `intake/withholding`.
 *
 *  Every op that looks admits a member's session and the assistant, but for `notes`, which a session alone may call.
 *  Every authored op admits a session of a member who holds contribute, but for those on a member's own notes, which
 *  any member's session may call. The two that propose are said below. None admits a caller with no credential.
 *
 *  **Dimension.** Its record type is a hypothesis, answered to a search by `HYPOTHESIS_FIND_FIELDS`. Its one
 *  relationship kind is a hunch: a hypothesis that stands and joins two things joins them for a walk made in its
 *  question, by a call that may see it, with no grade; a passage stands for its document. In any other walk it answers
 *  none, and a path through one is a lead.
 *
 *  **`understanding-orphans`,** its consumer, removes what was held in a project since purged and what a document
 *  expunged left here, and once a day looks for what was purged among what is named here (rule: what a thing names). It
 *  takes a bounded batch a firing, keeps its own position, does its work before it moves that position, and wants no
 *  wake with nothing to do. What has waited longer than a whole cadence goes first, then by what work on the question
 *  serves (`servesNow` of `slice/inquiry`). It asks no outside host and no AI, so it costs a team no more than the
 *  reading of its own rows.
 *
 *  **A document expunged** (`documentsGone` of `intake/withholding`; this package lives in another scope, and is no
 *  forgetter of a document): `understanding-orphans` removes, on its ground and in the name of the member who expunged
 *  it, the words of every hypothesis, bearing and proposal that names the document or a passage of it, and of every
 *  decision on something noticed that rests on it, or on something drawn from it, with what the finding said, since any
 *  may repeat it; and those of a hypothesis taken up from such a proposal as it was proposed; leaving a tombstone for
 *  each, written last. A proposal still open closes, as `expungeFromHypotheses` has it. From the moment
 *  the document is gone nobody is answered any of those words, since every read asks the record. They go the way that
 *  the document went, for good or locked (`slice/litigation-holds`, "what is covered, and what is locked"). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export const startUnderstanding: (
  start: UnderstandingStart,
) => Outcome<
  Understanding,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startUnderstandingImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: both feeds
 *  below go on past the last position given, and the consumer reads again from the start what it hears of. Private
 *  notes and proposals nobody took up never leave, and are not made again. The composition root registers it with the
 *  package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const understandingRebuild: (understanding: Understanding) => OwnerRebuild = understandingRebuildImpl;

/** The most items one page of a read holds, here and in `slice/reevaluation` and `slice/aspirations`. A larger limit is
 *  read as this one, and one that is no positive whole number as 1. */
export const UNDERSTANDING_PAGE_MAX: 200 = UNDERSTANDING_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. In every list here told by date, newest or oldest
 *  first, what has no date comes before all that has one, in an order that is the same at every reading. */
// canon:m3nb22 — A count is a disclosure
export type UnderstandingPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** A text is blank, longer than its bound, or not one the record can carry. It is never cut. A fact names the `field`,
 *  and of one too long its `size` and the `bound`. */
export type TextMalformed = "text_malformed";
/** The longest texts, in characters, here and in `slice/reevaluation` and `slice/aspirations`: what is stated, as by a
 *  hypothesis; why, and any other note a member adds to an act; and a private note. */
export const TEXT_MAX: { readonly statement: 4000; readonly reason: 2000; readonly note: 100000 } = TEXT_MAXImpl;

/** The id of one act, opaque. Every text a member wrote here, but for a private note, or in `slice/reevaluation` or
 *  `slice/aspirations`, was written by an act, and is named by it. */
export type ActId = Branded<string, "ActId">;
/** Something a member wrote: the act that wrote it; the words, `null` once they are expunged; and the mark of a
 *  machine's draft of them, or `null`. The words are the member's either way. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Written = { readonly act: ActId; readonly words: string | null; readonly drafted: DraftMark | null };
/** A text as an act is given it: the words, and the mark of a machine's draft of them, or `null`. An act of several
 *  texts is given a mark for each. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** A member's reason for an act, as the act is given it. No machine drafts one, so its mark is `null`, and any other is
 *  refused (`arguments_malformed`). A reason kept from before such a mark was refused is read with it (`Written`). */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Reason = { readonly words: string; readonly drafted: null };
/** What the act replaces has changed since the member read it (`was`). Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type Moved = "moved";

/** What a refusal of a member's own act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;

/** Something a hypothesis is about, or that bears on one: a thing the record holds, by its id; or a passage. */
export type Matter = { readonly record: Id<string> } | { readonly piece: PieceNamed };
/** A thing named as an op is given it, unchecked. */
export type MatterAsked = { readonly record: string } | { readonly piece: PieceAsked };
/** A thing named is not held, or the call may not see it, which are not told apart; or it is itself a hypothesis, a
 *  conflict or what the team is after, which the form of its id says and none of which another is about. A fact gives
 *  the `place` of each among those given: the two joined, then what else it is about, then what it was worked out from.
 */
export type MatterUnknown = "matter_unknown";

// ---- hypotheses ----

/** What a member supposes: that one thing led to another; that two are the same; that two are connected; that
 *  something, such as money, went from one to the other; or anything else, such as that money went to somebody, from
 *  whom is not known. */
export type HypothesisKind = "cause" | "identity" | "relation" | "flow" | "other";
/** The two things a hypothesis joins, in order: what led to what, or from where to where. For an identity or a
 *  relation the order says nothing. */
// canon:3ms3r3 — While open, a hunch links the evidence it joins
export type Joined<M> = { readonly from: M; readonly to: M };
/** The most other things one hypothesis is about. */
export const ABOUT_MAX: 50 = ABOUT_MAXImpl;

/** Where a hypothesis stands: it is held; or it was withdrawn, and stays readable as that, which nothing leads back
 *  from. That its words were expunged is no state of it: it is held as before, and says something again once it is
 *  revised. */
export type HypothesisState = "held" | "withdrawn";

/** A hypothesis as it is read: that it is one, which every surface says; the question it is held in; who holds it;
 *  what kind it is and what it says; the two things it joins, or `null`; what else it is about; where it stands; when
 *  it was first held and last changed; where it came from the system, the proposal it was, by which
 *  `readHypothesisProposal` says how it was worked out, and how it was taken up, or `null`; what noticed
 *  finding it was held from, `null` for none and for one the call may not see alike, as one of something overdue that
 *  another held it from; and the project it is kept to
 *  because that is hidden now, or `null`. It has no grade, no strength and no likelihood, and none is ever worked out
 *  for it. */
// canon:d5tz2f — Hypothesis
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:4jb800 — A member's hypothesized cause is a labeled hypothesis, and reaches publication only as an evidenced cause
export type Hypothesis = {
  readonly hypothesis: HypothesisId;
  readonly is: "hypothesis";
  readonly question: QuestionId;
  readonly by: Actor;
  readonly kind: HypothesisKind;
  readonly statement: Written;
  readonly joins: Joined<Matter> | null;
  readonly about: readonly Matter[];
  readonly state: HypothesisState;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly fromSystem: { readonly proposal: WorkProposalId; readonly taken: Uptake<never>["uptake"] } | null;
  readonly fromFinding: NoticedKey | null;
  readonly keptTo: Id<string> | null;
};

/** No hypothesis has the id, or the call may not see it (rule: what a thing names); the two answer alike, before
 *  anything else of it is judged. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type HypothesisUnknown = "hypothesis_unknown";
/** The kind is any but `other`, which joins two different things, and two were not given. */
export type EndsMissing = "ends_missing";
/** More things are named than `ABOUT_MAX`; facts give the `size` and the `bound`. */
export type AboutOver = "about_over";

/** What a member states of a hypothesis: its kind and words; the two things it joins, or `null`; what else it is
 *  about; and the persons in no public role they mean to name. */
export type HypothesisSaid = {
  readonly kind: HypothesisKind;
  readonly statement: Wording;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
  readonly acknowledged: readonly string[];
};

/** Takes a question; the project the member is working in, or `null`; what they suppose; and the noticed finding they
 *  hold it from, or `null`; and holds it as theirs. It needs no evidence and asks for none. Only those who see
 *  everything it names, or named in any earlier form, see it (rule: what a thing names). While the project named is
 *  hidden, only those who see its thinking see the hypothesis, whoever sees the question; naming one needs the member
 *  to have joined it. A supposed cause is a hypothesis like any other: it writes no relation between events, and
 *  reaches a published case only as evidence shows it. Rung: reversible. */
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:0d4fj5 — Only a member holds a hypothesis
// canon:zmem1h — Reasoning is free and the gate is at the act
// canon:4jb800 — A member's hypothesized cause is a labeled hypothesis, and reaches publication only as an evidenced cause
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export const holdHypothesis: Op<
  HypothesisSaid & {
    readonly question: string;
    readonly project: string | null;
    readonly fromFinding: string | null;
  },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | NoticedUnknown
  | NoticedUnread
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = holdHypothesisImpl;

/** The hypothesis is another member's. A member who thinks otherwise holds one of their own. */
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
export type NotTheHolder = "not_the_holder";
/** The hypothesis was withdrawn. One like it is held anew. */
export type HypothesisWithdrawn = "hypothesis_withdrawn";

/** Takes a hypothesis the member holds, what they suppose now, why, and the act that wrote the words they read (`was`),
 *  or `null` where they read that its words were expunged; and appends the revision, the earlier ones staying in its history. What was said to bear on it stays, each marked as
 *  said before the change. A revision that drops what somebody may not see does not open it to them: one like it is
 *  held anew. Rung: reversible. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const reviseHypothesis: Op<
  HypothesisSaid & {
    readonly hypothesis: string;
    readonly reason: Reason;
    readonly was: string | null;
  },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | HypothesisUnknown
  | NotTheHolder
  | HypothesisWithdrawn
  | Moved
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = reviseHypothesisImpl;
/** Takes a hypothesis and why, and withdraws it: it stays readable, joins nothing any more, and says who withdrew it.
 *  It is its holder's act; once the holder has left the team, that of any contributing member who sees it. Rung:
 *  reversible. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const withdrawHypothesis: Op<
  { readonly hypothesis: string; readonly reason: Reason },
  { readonly hypothesis: Hypothesis },
  ActRefused | HypothesisUnknown | NotTheHolder | HypothesisWithdrawn | TextMalformed,
  "authored"
> = withdrawHypothesisImpl;

/** Takes a question, whether those withdrawn are asked for too, a position (or `null`) and a limit, and answers the
 *  hypotheses members hold in it, the oldest first. The system's are never among them (`openHypothesisProposals`). */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:0d4fj5 — Only a member holds a hypothesis
export const hypotheses: Op<
  { readonly question: string; readonly withdrawn: boolean; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Hypothesis>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = hypothesesImpl;
/** One thing done on a hypothesis: which; by whom; when; why, which for its first holding is why it was opened to the
 *  team (`takeUpHypothesisForTeam`), or `null`; and what it said from then on, `null` where the act changed none of
 *  it. */
export type HypothesisAct = {
  readonly did: "held" | "revised" | "withdrawn";
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly said: {
    readonly kind: HypothesisKind;
    readonly statement: Written;
    readonly joins: Joined<Matter> | null;
    readonly about: readonly Matter[];
  } | null;
};
/** Takes a hypothesis, a position (or `null`) and a limit, and answers it with all that was done on it, newest
 *  first, to its first holding. None is ever left out, since whoever sees a hypothesis sees everything any form of
 *  it named. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const readHypothesis: Op<
  { readonly hypothesis: string; readonly after: string | null; readonly limit: number },
  { readonly hypothesis: Hypothesis; readonly history: UnderstandingPage<HypothesisAct> },
  ArgumentsMalformed | HypothesisUnknown | PositionMalformed,
  "look"
> = readHypothesisImpl;

/** The fields a search may ask of a hypothesis: its `kind`; its `state`; who it is `held_by`; when it was `held`; and
 *  the `question` it is held in. The text searched is what it says. Every answer says that it is a hypothesis. */
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const HYPOTHESIS_FIND_FIELDS: readonly FindField[] = HYPOTHESIS_FIND_FIELDSImpl;

// ---- what bears for and against ----

/** How something bears on a hypothesis, in a member's judgment: it speaks for it; against it; or it would be there
 *  either way, and so tells nothing between this one and another. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
export type Bears = "for" | "against" | "neither";
/** What is weighed: a leg of the question the hypothesis is held in; or something the record holds that is no leg. A
 *  passage that is a leg of the question is always the leg. What was said of a leg is said of what that leg is on: of
 *  the leg that is on it now, where the question let that one go or moved it to the other side; of the thing itself,
 *  where none is; and where that is no one record or passage, it is told in no row until a leg is on it again. */
export type Weighed = { readonly leg: LegKey } | Matter;
/** What is weighed, named as an op is given it, unchecked. */
export type WeighedAsked = { readonly leg: string } | MatterAsked;
/** One member's judgment of how one thing bears on one hypothesis: what bears; how; who said so, when and why, `null`
 *  where they gave no reason; and whether the hypothesis was revised since. */
export type Bearing = {
  readonly hypothesis: HypothesisId;
  readonly weighed: Weighed;
  readonly bears: Bears;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly beforeRevision: boolean;
};
/** The question holds no such leg, or the call may not see it; a fact names the `leg`. */
export type LegUnknown = "leg_unknown";
/** Takes a hypothesis that is held, what bears on it, how, or `null` to take the member's own judgment back, and
 *  why, or `null`; and records it as theirs, in place of what they said of the same pair before, which stays in the
 *  record (`hypothesisWords`). Each member's stands beside the others'. It is no leg, gives nothing a role and moves no
 *  strength. Rung: reversible. */
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
// canon:7016j9 — Six forms present a contradiction, one per purpose
export const sayBearing: Op<
  {
    readonly hypothesis: string;
    readonly weighed: WeighedAsked;
    readonly bears: Bears | null;
    readonly why: Reason | null;
  },
  { readonly bearing: Bearing | null },
  ActRefused | HypothesisUnknown | HypothesisWithdrawn | LegUnknown | MatterUnknown | TextMalformed,
  "authored"
> = sayBearingImpl;
/** The most hypotheses set side by side at once. */
export const SIDE_BY_SIDE_MAX: 20 = SIDE_BY_SIDE_MAXImpl;
/** More hypotheses are named than `SIDE_BY_SIDE_MAX`, or fewer than one; facts give the `size` and the `bound`. */
export type SideBySideMiscounted = "side_by_side_miscounted";
/** Takes hypotheses of one question, a position (or `null`) and a limit, and answers them side by side: the hypotheses,
 *  and for each thing weighed, a row: the thing; for a leg its role in the question; and every judgment of how it bears
 *  on each. Every leg of the question's live basis that the call may see has a row, judged or not, so that what nobody
 *  weighed is seen. It gives no sum, no rank and no likeliest: which holds is for a member to conclude, on the
 *  evidence.
 *
 *  The legs come first, in the order they were cited, then the rest in the order first weighed; within a row, the
 *  judgments go by the hypotheses as they were named, then the oldest first. Nothing else moves a row or a judgment:
 *  not what a leg does to the question, nor how anything was judged to bear, nor that nobody weighed it. */
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
export const weighSideBySide: Op<
  {
    readonly question: string;
    readonly hypotheses: readonly string[];
    readonly after: string | null;
    readonly limit: number;
  },
  { readonly hypotheses: readonly Hypothesis[] } & UnderstandingPage<{
    readonly weighed: Weighed;
    readonly role: LegRole | null;
    readonly bearings: readonly Bearing[];
  }>,
  ArgumentsMalformed | QuestionUnknown | HypothesisUnknown | SideBySideMiscounted | PositionMalformed,
  "look"
> = weighSideBySideImpl;

// ---- the system's own hypotheses ----

// What becomes of a proposal. It has a list of decisions, each made for a side, and is open to a call that sees none of
// them, set aside to one that sees no more than its setting aside, and taken up to one that sees it taken up. Which
// project is hidden is read at each reading: P made discoverable, its proposals are the team's and the decisions made
// for it everybody's, and hidden again both turn back.
//
//   proposal          act                                          decision seen by         then open to
//   the team's        taken up, for no project or one not hidden   everybody                nobody
//   the team's        taken up for hidden P                        readers of P's thinking  everybody else
//   the team's        set aside, by whoever finds it open          everybody                nobody
//   kept to hidden P  taken up for P, or set aside                 readers of P's thinking  nobody
//   kept to hidden P  taken up for another project, or for none    refused as `proposal_kept`
//   kept to hidden P  `takeUpHypothesisForTeam`                    who sees the question    nobody
//   set aside         taken up, as one that is open                as in that row above     as in that row, set aside
//                                                                                          still, not open
//   any               its words, or a document it names, expunged  everybody                nobody

/** What is proposed as a hypothesis: the question; the project a member proposes it from, which they have joined, or
 *  `null`; what it supposes; how it was worked out, in the proposer's words; and each thing it was worked out from,
 *  with what that contributes, at most `ABOUT_MAX` of them. For the last two an AI may give a text of nothing. The
 *  assistant names no project, since its run says it; one it names is refused as malformed, as is a proposal of its that says nothing it was worked out from. It has no place
 *  for how likely, important or suspicious anything is. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
export type HypothesisProposal = {
  readonly question: string;
  readonly project: string | null;
  readonly kind: HypothesisKind;
  readonly statement: string;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
  readonly how: string;
  readonly from: readonly { readonly matter: MatterAsked; readonly contributes: string }[];
};
/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): what is supposed is what is
 *  proposed, and how it was worked out stands beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const HYPOTHESIS_FREE_WORDS: FreeWords = HYPOTHESIS_FREE_WORDSImpl;
/** The largest share of false alarms an AI may have been measured at for its hypotheses to be held. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const FALSE_ALARMS_MAX: "0.20" = FALSE_ALARMS_MAXImpl;
/** Answers the share of false alarms measured for the AI of a run at proposing hypotheses, as an exact decimal, or
 *  `null` where it was not measured or cannot be told. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type FalseAlarmReader = (run: RunId) => string | null;
/** A reader of what was measured is already registered. */
export type FalseAlarmsRegistered = "false_alarms_registered";
/** Takes the handle and the reader the package that runs the assistant offers (`slice/assistant`), and registers it;
 *  there is one. Until it is, no hypothesis of the assistant's is held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const registerFalseAlarms: (
  understanding: Understanding,
  reader: FalseAlarmReader,
) => Outcome<true, FalseAlarmsRegistered> = registerFalseAlarmsImpl;
/** The AI of the run was not measured at this, or was above `FALSE_ALARMS_MAX`, or the assistant calls outside any run,
 *  so that it cannot be told. Nothing is held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type Unmeasured = "unmeasured";

/** Takes a proposal and holds it apart, as the system's where the assistant sent it, and as a member's where one did
 *  in their own session. It is nobody's hypothesis, joins nothing and is in no walk, until a member takes it up. One
 *  made in a run over a hidden project, or by a member from one, is kept to that project: while it is hidden, only
 *  those who see its thinking see the proposal, and only `takeUpHypothesisForTeam` opens it. Admitted to a member's
 *  session and to the assistant. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeHypothesis: Op<
  Proposed<HypothesisProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | TextMalformed
  | Unmeasured,
  "propose"
> = proposeHypothesisImpl;
/** The kind of work by which hypotheses on a question are asked for. Taking one up vouches for nothing. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const HYPOTHESIS_WORK: WorkKind<{ readonly question: string }, HypothesisProposal> = HYPOTHESIS_WORKImpl;
/** Takes a question, and asks what might explain what it holds: the request goes to the member, who may do it or hand
 *  it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForHypotheses: Op<
  { readonly question: string },
  { readonly request: string },
  ActRefused | QuestionUnknown | QuestionDivided | ForeignCode,
  "authored"
> = askForHypothesesImpl;
/** A proposed hypothesis as it is shown, under a heading of its own: as it was proposed; for the assistant's, the share
 *  of false alarms measured when it was held, `null` for a member's; and the project it is kept to because that is
 *  hidden now, or `null`, as once it was opened to the team. A call that may not learn of the project a member proposed
 *  it from is given `null` for that one too (`proposal.project`), as for a proposal made from none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type HypothesisProposed = OpenProposal<HypothesisProposal> & {
  readonly falseAlarms: string | null;
  readonly keptTo: Id<string> | null;
};
/** Takes a question, or `null` for any, and what is asked of open proposals, and answers those open to the call, as the
 *  table of this section has it, or with `aside` those that it sees set aside; by `about`, those alone on questions or
 *  for projects named. One that names anything the call may not see is left out. That one the team sees was decided on
 *  for a hidden project is not said, since it would tell of the project: one set aside before everybody and taken up
 *  for that project is without `taken` for whoever may not learn of it, who may take it up too. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export const openHypothesisProposals: Op<
  ProposalsAsked & { readonly question: string | null },
  readonly HypothesisProposed[],
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = openHypothesisProposalsImpl;
/** The proposal is not held, or names something the call may not see, or the call isn't told of it (rule: whose words an
 *  AI's are); or, to an act, was taken up already, or set aside
 *  where the act is to set it aside, as far as the call may see; all alike. */
export type ProposalUnknown = "proposal_unknown";
/** What became of a proposal: taken up, how, as which hypothesis, `null` for one the call may not see, by whom and
 *  when; or set aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type ProposalDecided =
  | {
      readonly did: "taken_up";
      readonly taken: Uptake<never>["uptake"];
      readonly hypothesis: HypothesisId | null;
      readonly by: Actor;
      readonly at: Instant;
    }
  | { readonly did: "set_aside"; readonly aside: ProposalSetAside };
/** Takes a proposal, open or decided on, and answers it as it was proposed, but for a project the call may not learn of
 *  (`HypothesisProposed`), with how it was worked out, from what and what each part contributed, `null` once its words
 *  were expunged; and what was decided of it, of what the call may see, the oldest first: none while it is open, and
 *  more than one only where it was taken up for a hidden project too, or after it was set aside. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const readHypothesisProposal: Op<
  { readonly proposal: string },
  { readonly proposed: HypothesisProposed | null; readonly decided: readonly ProposalDecided[] },
  ArgumentsMalformed | ProposalUnknown,
  "look"
> = readHypothesisProposalImpl;
/** What a member states in place of a proposal's words, edited or their own: its kind and words; the two things it
 *  joins, or `null`; and what else it is about. The question stays the proposal's, as does how it was worked out. */
export type HypothesisTaken = {
  readonly kind: HypothesisKind;
  readonly statement: string;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
};
/** The proposal is kept to a hidden project, and another, or none, is named: taking it up would show it outside the
 *  project. `takeUpHypothesisForTeam` does that. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type ProposalKept = "proposal_kept";
/** The proposal is kept to no project, so there is nothing to open: `takeUpHypothesis` takes it up. */
export type ProposalNotKept = "proposal_not_kept";
/** Takes a proposal, how it is taken up, the project the member is working in, or `null`, and the persons in no
 *  public role they mean to name; and holds it as the member's own, as `holdHypothesis` does, noted as having come
 *  from the system where it did. Rung: reversible. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const takeUpHypothesis: Op<
  Acceptance<HypothesisTaken> & { readonly project: string | null; readonly acknowledged: readonly string[] },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | PositionCode
  | ProposalUnknown
  | ProposalKept
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = takeUpHypothesisImpl;
/** Takes a proposal kept to a hidden project, how it is taken up, why, and the persons in no public role the member
 *  means to name; and holds it as the member's own, seen by whoever sees the question and everything it names. They may
 *  read from then on what was proposed and how it was worked out too (`readHypothesisProposal`), and neither names the
 *  project to a call that may not learn of it. Who may see the proposal may. Rung: reasoned; it can never be undone,
 *  and asks for no password, since it destroys nothing. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export const takeUpHypothesisForTeam: Op<
  Acceptance<HypothesisTaken> & { readonly reason: Reason; readonly acknowledged: readonly string[] },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | ProposalUnknown
  | ProposalNotKept
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = takeUpHypothesisForTeamImpl;
/** Takes a proposal and why, or `null`, and sets it aside: it is no longer open, and it is kept apart with
 *  who set it aside, when and why, until a member takes it up. Rung: reversible, by `takeUpHypothesis`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setHypothesisAside: Op<SettingAside, ProposalSetAside, ActRefused | ProposalUnknown, "authored"> =
  setHypothesisAsideImpl;

// ---- a member's private notes ----

/** A private note's name, unique among its author's own and of no kind the record knows, so that nothing can cite it.
 *  It tells nothing of how many notes anybody keeps. */
// canon:m3nb22 — A count is a disclosure
export type NoteId = Branded<string, "NoteId">;
/** A private note: its name; its text as it stands; when it was written and last changed; and what its author made
 *  from it, by id, each with when. */
export type Note = {
  readonly note: NoteId;
  readonly text: string;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly became: readonly { readonly made: Id<string>; readonly at: Instant }[];
};
/** The caller keeps no note of that name; another member's answers alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type NoteUnknown = "note_unknown";
/** Takes a text, and keeps it as a note that only its author ever reads: no other member, no administrator, no
 *  assistant and no export; and, once they have left, nobody. It is never cited, published, counted or searched. It
 *  does not say whether the member kept one before, since a deleted one leaves no sign: that a member was told once what
 *  a court can reach, where the team chose so, is for whoever tells them to keep, before they write. Rung: reversible. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const writeNote: Op<
  { readonly text: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | TextMalformed,
  "authored"
> = writeNoteImpl;
/** Takes one of the caller's notes, its new text and the instant of the change they read, and replaces the text. The
 *  earlier text is kept nowhere. Rung: reversible. */
export const reviseNote: Op<
  { readonly note: string; readonly text: string; readonly was: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | NoteUnknown | Moved | TextMalformed,
  "authored"
> = reviseNoteImpl;
/** Takes one of the caller's notes and removes it for good, leaving no sign that it was kept. What was made from it
 *  stays. It asks for the password. `hold_unknown` comes only where locks are registered (`registerLocks` of
 *  `kernel/store`). Rung: terminal; it can never be undone. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const deleteNote: Op<
  { readonly note: string },
  { readonly deleted: true },
  ArgumentsMalformed | NotASession | NoteUnknown | HoldUnknown,
  "authored"
> = deleteNoteImpl;
/** What is said to have been made is not held, or the call may not see it. */
export type MadeUnknown = "made_unknown";
/** Takes one of the caller's notes and something they made from it by its owner's own act (an observation, a
 *  hypothesis, a question), and keeps on the note that they did. The thing made says nothing of a note. Rung:
 *  reversible. */
export const noteBecame: Op<
  { readonly note: string; readonly made: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | NoteUnknown | MadeUnknown,
  "authored"
> = noteBecameImpl;
/** Takes a position (or `null`) and a limit, and answers the caller's own notes, newest first. */
export const notes: Op<
  { readonly after: string | null; readonly limit: number },
  UnderstandingPage<Note>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = notesImpl;
/** Takes the handle, the context of the author's own session and a note, and returns its text as it stands, or
 *  refuses. It is for `slice/project-journal`, which copies a note into a project at its author's act; the copy is the
 *  project's, and what becomes of it is that package's. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const noteToShare: (
  understanding: Understanding,
  ctx: CallContext,
  note: unknown,
) => Outcome<{ readonly text: string }, NoteUnknown> = noteToShareImpl;

// ---- what the system noticed and nobody asked for ----

// How a noticed finding stands, for one project or outside any: by that side's last decision, and by whether it is
// noticed now. No other side's decision is part of either, or told.
//
//   from     what happens                                     to
//   open     `decideNoticed`, `askOfNoticed`                  that decision; its item ends
//   decided  another decision                                 that one; the earlier is kept
//   decided  `decideNoticed` with "open"                      open, as if nobody had decided; its item is back
//   decided  an instance it didn't have for who decided       open too, with the decision; its item is back
//   any      its check finds nothing, is off or was replaced  `no_longer`: no item; the decisions stay
//   any      its source doesn't answer                        `unread`: nothing is concluded
//
// Of a finding of no project, a project's decision ends the item for its own members, and one made outside any project
// for everybody else. `surfaceNoticed` decides nothing.

/** A noticed finding's key, opaque: what one check of one source, at one version, found for one project or for none. It
 *  is a digest of these four, so it stays the same as instances join or leave, and in a copy put back; a decision on
 *  one version's finding is none on another's. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type NoticedKey = Branded<string, "NoticedKey">;
/** Where a noticed finding comes from: a detector over money; an interest check over people and bodies; one of the
 *  machine's patterns; an obligation overdue; or a source another package registered. A stage of a progression that
 *  is overdue is not here: `substrate/calendar` tells of it and keeps the decision on it. Nor is what was noticed of a
 *  member's own declared tie, which that member and administrators alone may see and no project decides on:
 *  `substrate/organisations` answers it (`tieMatches`), and tells it. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export type NoticedSource =
  "money_detector" | "interest_check" | "pattern" | "overdue_obligation" | { readonly registered: string };
/** One thing a check found: what it is about, `null` where its source names no one thing, as an interest check and a
 *  pattern over many facts; what it was worked out from; when it was found as it stands, which the four sources of the
 *  substrate say, `null` where a registered source does not; and `removed`, what the call is told went, with a passage
 *  of a letter, or a document, removed since, of what it is found by, each once with the day: of something overdue, what set the
 *  occurrence running, what met it and whether its source is in force; and of an interest check's result, as its source
 *  tells it. So it may be found by what is left. It is made for the call at each read, is no part of what is kept with a
 *  decision or of whether more was found since, and is empty for anybody else and where nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
export type NoticedInstance = {
  readonly subject: Id<string> | null;
  readonly rests: readonly Id<string>[];
  readonly at: Instant | null;
  readonly removed: readonly RemovedNote[];
};
/** What was decided of a noticed finding, by one project or outside any: adopted into the project's objective; made a
 *  question; deferred; set aside; or `reopened`, that the decision before it was undone, after which that side has none;
 *  by whom, when and why; the question it became, or `null`; and whether more was found since, which puts it before members again with this beside it: whether the check has now, for this call, an
 *  instance that it didn't have for the member who decided, or one that its source tells was found anew since, as where
 *  it came back, or answers otherwise over the same things. For that every one it had is kept by its key, however many.
 */
// canon:19phqh — Discovery loop
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export type NoticedDecision = {
  readonly did: "adopted" | "asked" | "deferred" | "set_aside" | "reopened";
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly question: QuestionId | null;
  readonly foundSince: boolean;
};
/** A finding nobody asked for, as a proposal and never an assertion: its key; where it comes from, and which check
 *  at which version, or, for something overdue, which obligation, by its id, with no version, each overdue
 *  occurrence of it being an instance; the project the check ran for, or `null`; what it found alike, at most 200,
 *  the newest first, and whether there is more; how it was derived, and out of what it counts; the share of false
 *  alarms its check was measured at, `null` for one that is a plain derivation; its grade, `null` for a signal,
 *  which carries none, and for something overdue, whose source states none; the level it looked at; and the last
 *  decision of the project asked for, or `null`, also where that was undone. The derivation is in its source's words, but for an interest check,
 *  whose name stands there and whose condition is data that `interestChecks` of `substrate/interest-checks` answers;
 *  and for something overdue, of which it is the code of what sets the due day (`DueBasis` of
 *  `substrate/obligations`). */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type NoticedFinding = {
  readonly finding: NoticedKey;
  readonly source: NoticedSource;
  readonly check: string;
  readonly version: number | null;
  readonly project: Id<string> | null;
  readonly instances: readonly NoticedInstance[];
  readonly more: boolean;
  readonly derivation: string;
  readonly denominator: string | null;
  readonly falseAlarms: string | null;
  readonly grade: AsData<Grade> | null;
  readonly level: SearchLevel | null;
  readonly decision: NoticedDecision | null;
};
/** Nothing noticed has the key now, or the call may not see it; the two answer alike. What was decided of it while it
 *  was noticed is still read (`noticedDecisions`). */
export type NoticedUnknown = "noticed_unknown";
/** Which are asked for: those no member decided on, or whose decision was undone, or on which more was found since; or
 *  those last decided so. */
export type NoticedState = "open" | Exclude<NoticedDecision["did"], "reopened">;
/** Takes a project the caller has joined, or `null` for what belongs to none, the states asked for or `null` for any, a
 *  position (or `null`) and a limit, and answers what was noticed, by its newest instance, the newest first: with a
 *  project, what was noticed for it, and of what belongs to none what that project has decided on; and which sources
 *  could not be read, so that an empty answer is never taken for nothing noticed. Nothing says which of them serves a
 *  goal or cuts against one, and none is moved or left out for it. Only what may be shown at its measured false-alarm
 *  rate is here, and what is a plain derivation; one not measured is left out, and one whose rate could not be read
 *  makes its source unread. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:srb8az — A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it
// canon:kgchn4 — A goal may direct what is sought, and never filters what is recorded, kept or shown
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:153tbg — A closed gate never stops a consumer from running; it only keeps the results from being shown
export const noticedFindings: Op<
  {
    readonly project: string | null;
    readonly states: readonly NoticedState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<NoticedFinding> & { readonly unread: readonly NoticedSource[] },
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = noticedFindingsImpl;

/** The source could not be read, so that whether anything noticed has the key is not known, and nothing is decided on
 *  it. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export type NoticedUnread = "noticed_unread";
/** Takes a noticed finding's key, or the name a question's origin gives for the finding it was made from; the project
 *  whose decision is asked for, which the caller has joined, or `null` for the one made outside any; a position (or
 *  `null`) and a limit; and answers the finding, and all its instances, a page at a time, the newest first. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const readNoticed: Op<
  {
    readonly finding: string;
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  { readonly finding: NoticedFinding; readonly instances: UnderstandingPage<NoticedInstance> },
  ArgumentsMalformed | PositionCode | NoticedUnknown | NoticedUnread | PositionMalformed,
  "look"
> = readNoticedImpl;
/** One decision on something noticed, as it is kept: the finding's key, source, check and version, and the project it
 *  was noticed for, or `null`; what it said when it was decided on, with nothing of what went since, `null` once a document it rested on was removed,
 *  while its check may not be shown at its measured false-alarm rate, and where the call may not see everything that
 *  rested under it, or, of something overdue that another decided on, wasn't told each time it was and by when it was due,
 *  since what is kept is what the member who decided saw; whether it is noticed now, is no longer, or
 *  its source cannot be read; the decision; and whether that is the project's last on it, of those that the call is answered. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:m3nb22 — A count is a disclosure
export type NoticedDecided = Pick<NoticedFinding, "finding" | "source" | "check" | "version" | "project"> & {
  readonly said:
    | (Pick<NoticedFinding, "more" | "derivation" | "denominator" | "falseAlarms" | "grade" | "level"> & {
        readonly instances: readonly Omit<NoticedInstance, "removed">[];
      })
    | null;
  readonly now: "noticed" | "no_longer" | "unread";
  readonly decision: NoticedDecision;
  readonly last: boolean;
};
/** Takes a project the caller has joined, or `null` for what was decided outside any, a finding's key or `null` for
 *  every finding, a position (or `null`) and a limit, and answers every decision made there, earlier ones too,
 *  newest first. A decision stays here whatever becomes of its check: switched off, run again and finding nothing,
 *  or replaced by a new version. A key nothing was decided on answers none. Of something overdue, a decision is
 *  answered only to whoever made it, was told that what it was made on came overdue, or reads the duty so now: nothing
 *  tells anybody else that one was made, neither how many there are, nor the position, nor which is the last. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const noticedDecisions: Op<
  {
    readonly project: string | null;
    readonly finding: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<NoticedDecided>,
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = noticedDecisionsImpl;

/** The finding is adopted, which is into a project's objective, and no project is named. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
export type ProjectMissing = "project_missing";
/** The finding was noticed for a project, and another, or none, is named as deciding on it. */
export type ForAnotherProject = "for_another_project";
/** The finding is deferred or set aside, and no reason is given. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export type ReasonMissing = "reason_missing";
/** The finding is to be brought back, and that side has decided nothing on it that can be undone here: nothing at all,
 *  what it decided was undone already, or it made a question of it, which stands. */
export type NoticedUndecided = "noticed_undecided";
/** Takes a noticed finding, the project deciding, or `null` outside any, what is decided and why, or `null`; and
 *  records it as the member's, for that project alone: what another decided stands, and none is told of it. Adopting
 *  it into the project's objective needs no reason; deferring it and setting it aside do. `open` undoes that side's last
 *  decision, for all whom it ended the item for, and needs no reason: its item is back. A later decision may be another, the earlier staying in the record (`noticedDecisions`), as does what the finding said when it was
 *  decided. Nothing noticed becomes evidence by any of them. Rung: reversible. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const decideNoticed: Op<
  {
    readonly finding: string;
    readonly project: string | null;
    readonly decide: "adopted" | "deferred" | "set_aside" | "open";
    readonly reason: Reason | null;
  },
  { readonly decision: NoticedDecision },
  | ActRefused
  | PositionCode
  | NoticedUnknown
  | NoticedUnread
  | ProjectMissing
  | ForAnotherProject
  | ReasonMissing
  | NoticedUndecided
  | TextMalformed,
  "authored"
> = decideNoticedImpl;
/** Takes a noticed finding, the question's words, what it is about, the project deciding, or `null` outside any, and
 *  the persons in no public role they mean to name; and opens the question, asked in that project, as `slice/inquiry`'s
 *  `openQuestion` does, with no leg. The finding is then decided as `asked`, by that project or outside any, as
 *  `decideNoticed` records it.
 *
 *  The question is the team's, and its origin gives an opaque name, drawn once at random for the finding and that
 *  project and kept here, by which `readNoticed` finds the instances for whoever may see them, and which tells of no
 *  project: neither the check's nor the one that asked. Where a question was already made of the finding in the same
 *  project, or outside any where none is named, that the member may see, that one is answered with `already`, and
 *  nothing given is written but the project's decision `asked`, naming that question, where its last decision isn't
 *  that already or more was found since; the member who wants their own words asks by `openQuestion`. One that the assistant surfaced and no
 *  member has asked stays so, until `takeUpQuestion` of `slice/inquiry` asks it, or, for one held to a hidden project,
 *  `takeUpForTeam`, which opens it to the team. What any other project asked of the same finding or check is neither
 *  answered nor told of, and a second question stands beside it. Rung: reversible. */
// canon:19phqh — Discovery loop
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const askOfNoticed: Op<
  {
    readonly finding: string;
    readonly words: Wording;
    readonly about: readonly SubjectAsked[];
    readonly project: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly question: QuestionId; readonly already: boolean },
  | ActRefused
  | PositionCode
  | NoticedUnknown
  | NoticedUnread
  | ForAnotherProject
  | SubjectUnknown
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = askOfNoticedImpl;
/** The assistant calls outside any run. */
export type OutsideARun = "outside_a_run";
/** Takes a finding noticed for the project the run is over, or for none, a question in the assistant's words and
 *  what it is about, and surfaces the question in the run, marked as the machine's, one for all the instances, as
 *  `slice/inquiry`'s `surfaceQuestion` does. A finding noticed for any other project is unknown to it. It decides
 *  nothing of the finding. Admitted to the assistant alone, in a run. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const surfaceNoticed: Op<
  { readonly finding: string; readonly words: string; readonly about: readonly SubjectAsked[] },
  { readonly question: QuestionId; readonly already: boolean },
  ArgumentsMalformed | OutsideARun | NoticedUnknown | NoticedUnread | SubjectUnknown | TextMalformed,
  "propose"
> = surfaceNoticedImpl;

/** What a package above offers as noticed, each answer under the call's own sight, and `null` where it cannot be read:
 *  what its checks found for a project, or for none, that the call may see all of, each check once, or one check at one
 *  version where `only` names it; and every instance of one check, a page at a time, the newest first. An instance rests
 *  on at least one thing, each held by the record or an entity, and what states a rate says out of what it counts: any
 *  that doesn't is left out, and its source is told as unread. */
export type NoticedReader = {
  readonly findings: (
    ctx: CallContext,
    asked: {
      readonly project: Id<string> | null;
      readonly only: { readonly check: string; readonly version: number | null } | null;
      readonly after: string | null;
      readonly limit: number;
    },
  ) => Promise<UnderstandingPage<Omit<NoticedFinding, "finding" | "source" | "decision">> | null>;
  readonly instances: (
    ctx: CallContext,
    asked: {
      readonly project: Id<string> | null;
      readonly check: string;
      readonly version: number | null;
      readonly after: string | null;
      readonly limit: number;
    },
  ) => Promise<UnderstandingPage<NoticedInstance> | null>;
};
/** A source of that name is already registered, or the name is one the package keeps for its own. */
export type SourceTaken = "source_taken";
/** Takes the handle, a name and a reader, and registers a further source of what was noticed, for a package above
 *  this one. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const registerNoticedSource: (
  understanding: Understanding,
  name: string,
  reader: NoticedReader,
) => Outcome<true, SourceTaken> = registerNoticedSourceImpl;

// ---- what members are told ----

/** What an item about something noticed says: from what kind of source it comes, with what the `check` is called and the
 *  `count` of its instances; and how it was derived: the `derivation` alone; with the `denominator`; with that and the
 *  `false_alarms` measured; or, for an interest check, that its condition says it, with what the `check` is called, its
 *  `version`, the `denominator` and the `false_alarms`. What is overdue says its source alone as how it was derived;
 *  and in its summary the `act` owed, in the member's words, `who` owes it and the `day` (`YYYY-MM-DD`) that its newest
 *  overdue occurrence was due, by the version it was worked out by: `overdue_named`, or `overdue_named_times` with the
 *  `count` of several. Where the call can't read one of the three, or no one day is known, it says its source alone. Nothing is
 *  told of a prohibition here, whose act nobody owes (`overdueNow` of `substrate/obligations`). */
export type NoticedCode =
  | "money_detector"
  | "interest_check"
  | "pattern"
  | "overdue_obligation"
  | "overdue_named"
  | "overdue_named_times"
  | "registered"
  | "by_derivation"
  | "by_counted_derivation"
  | "by_measured_derivation"
  | "by_condition"
  | "date_untold";
/** What an item about a hypothesis of the system's says: what kind it is, with its `statement`; and that it was worked
 *  out from what the record holds, with `how` and the `false_alarms`; or, where the AI gave no `how`, with these alone. */
export type HypothesisOfferedCode = HypothesisKind | "worked_out_from" | "no_explanation";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only
 *  what whoever reads it may see.
 *
 *  *Something noticed*, a Noticed item, the machine's, one for each check and project with all it found as instances:
 *  to those who have joined the project, and where it is of none, to every member who may see it. Its doors are
 *  `decideNoticed`, `askOfNoticed` and `holdHypothesis`. It comes, ends and comes back as the table of the section on
 *  what was noticed says. What one project decides of something of none leaves it with the rest, who are not told.
 *
 *  *A hypothesis of the system's*, a Noticed item, the machine's: to whoever is told of finds on the question
 *  (`toldOfFinds` of `slice/steps`), while it is open to them. Its doors are `takeUpHypothesis`,
 *  `takeUpHypothesisForTeam` and `setHypothesisAside`. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const UNDERSTANDING_ITEMS: readonly [
  noticed: ItemKind<NoticedCode>,
  hypothesisOffered: ItemKind<HypothesisOfferedCode>,
] = UNDERSTANDING_ITEMSImpl;

// ---- every text kept, and removing what may not be held ----

/** One text a member wrote on a hypothesis or on what bears on one: on which; which of its texts; the words, with the
 *  act that wrote them; by whom and when; and whether it still stands, or was replaced or taken back since. */
export type HypothesisWordsKept = {
  readonly on: "hypothesis" | "bearing";
  readonly text: "statement" | "why";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};

/** Takes a hypothesis, a position (or `null`) and a limit, and answers every text members wrote on it and on what bears
 *  on it, the replaced and the taken back among them, newest first. A text is given only where the call would see the
 *  act it belongs to, and is left out unsaid otherwise, as why something was judged to bear that the call may not see.
 *  By it whoever finds words that may not be held names the act to expunge. The texts of decisions on something noticed
 *  are in `noticedDecisions`, those of a proposal in `readHypothesisProposal`. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:m3nb22 — A count is a disclosure
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const hypothesisWords: Op<
  { readonly hypothesis: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<HypothesisWordsKept>,
  ArgumentsMalformed | HypothesisUnknown | PositionMalformed,
  "look"
> = hypothesisWordsImpl;

/** An act or a proposal named wrote no words that are still held, or the call may not see them, or isn't told them; a fact names each, as
 *  an `act` or a `proposal`. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes the acts whose words are to go, on a hypothesis, on what bears on one or on something noticed, and proposals,
 *  open or decided on, or else the id of something purged; the ground; and why; and removes those words for good
 *  wherever they show, leaving that the act was done, by whom and when, and a tombstone. A proposal and what was taken
 *  up from it as it was proposed say the same words: where one of them is held for what the caller may not see, those
 *  are answered to nobody from then on and are removed too, on the same ground, once no hold there keeps them; that
 *  there was one is not told. A proposal loses with its
 *  words the reason it was set aside with, and one still open closes: nobody takes it up or sets it aside. A hypothesis
 *  whose present words went has none until it is revised. Words written in `slice/reevaluation` or `slice/aspirations`
 *  go by an act there. A private note is no part of this: its author deletes it.
 *
 *  What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is
 *  locked"); the other three go on. It is asked of the project, where all that is named was made for one project, and
 *  otherwise of any in the team, as for an AI's own words that no member made theirs, and why such a proposal was set
 *  aside. Of those, what the caller isn't told, or what lies beneath an
 *  act named, is left as what the caller may not see is. It asks for the password. The
 *  reason is kept where nothing can cut it later, so one that begins with a web address is `text_malformed`. Rung:
 *  terminal; it can never be undone.
 *
 *  By something purged go the words of whatever names it and so is withheld from every member (rule: what a thing
 *  names): each hypothesis, bearing and proposal that names it, in any form of it, weighs a leg on it or was worked out
 *  from it, and what a finding decided on said that rests on it. Nobody can be shown those, so the thing is named
 *  instead, and any contributing member may, whoever could see them before. It reaches nothing that names only what is
 *  still held. The answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden
 *  from the call or names nothing: that there was nothing there, that a locked copy stays, or that the holds can't be
 *  read, is not told, and where
 *  nothing was removed no tombstone is left. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromHypotheses: Op<
  {
    readonly what:
      | { readonly acts: readonly string[]; readonly proposals: readonly string[] }
      | { readonly purged: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true | "not_said" },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromHypothesesImpl;

// ---- for the packages below ----

/** Takes an id and returns whether it is a hypothesis', by its form alone. It reads no row, so it answers in any
 *  scope and at any time, and tells nobody whether one is held. The composition root registers it as the test of
 *  hypotheses (`registerHypothesisTest`) with time, ties, money, organisations, obligations, datasets and analysis,
 *  each of which refuses by it. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export const isHypothesis: (id: Id<string>) => boolean = isHypothesisImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`), for which this package is named in `WithholdingStart.resting`: each
 *  hypothesis that stands and is seen by somebody outside those projects, where any form of it, or a judgment that
 *  stands of how something bears on it, names one of the documents or a passage of it. What only the machine proposed
 *  rests on nothing, and neither does what was decided of something noticed: once the document is limited, that isn't
 *  shown to whoever may not see it (`NoticedDecided`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader: (understanding: Understanding) => RestingReader = restingReaderImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the hypothesis, or refuses. */
export const hypothesisOf: (
  understanding: Understanding,
  ctx: CallContext,
  id: unknown,
) => Outcome<Hypothesis, HypothesisUnknown> = hypothesisOfImpl;
/** Takes the handle, the call's context, a project from outside, a position (or `null`) and a limit, and returns
 *  what was adopted into its objective and stands adopted, each as `noticedDecisions` answers it, so that one whose
 *  source is silent or cannot be read is here and says so; or refuses, for a caller who has not joined it as that op
 *  does. It is for `slice/projects` to show beside its gaps. */
// canon:t2phg0 — From aspiration to finding
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export const adoptedInto: (
  understanding: Understanding,
  ctx: CallContext,
  project: unknown,
  after: string | null,
  limit: number,
) => Promise<Outcome<UnderstandingPage<NoticedDecided>, PositionCode | PositionMalformed>> = adoptedIntoImpl;

/** What one project decided of something noticed, as the record of a pursuit tells it: the finding, by its key; the
 *  project; that it was adopted, deferred or set aside; by whom and when. */
// canon:z0917b — Pursuit record
export type DecisionOf = {
  readonly finding: NoticedKey;
  readonly project: Id<string>;
  readonly did: Exclude<NoticedDecision["did"], "asked" | "reopened">;
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes the handle, the call's context, projects, an instant to read before (`null` for the newest) and a limit, and
 *  returns what those projects decided of what the system noticed, newest first: every decision to adopt, defer or set
 *  aside, one that a later decision replaced among them. Decisions of one instant are never parted: the last of them
 *  come too, though they pass the limit, so that whoever reads on before the last instant given misses none.
 *
 *  It applies the call's own sight. A project whose thinking the call may not read, hidden or not, is passed over, and
 *  nothing says that it was. It never gives a reason or what a finding said, which `noticedDecisions` gives to those
 *  who joined the project, and it leaves out what a project made a question, and that it undid a decision, which the
 *  record of a pursuit doesn't hold; and, of something overdue, what `noticedDecisions` would keep from the call.
 *  It is for `slice/aspirations` (`pursuit`). */
// canon:z0917b — Pursuit record
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const decisionsBy: (
  understanding: Understanding,
  ctx: CallContext,
  projects: readonly Id<string>[],
  before: Instant | null,
  limit: number,
) => Promise<readonly DecisionOf[]> = decisionsByImpl;

/** A position in the feed of what was done here. Positions only increase. */
export type UnderstandingPosition = Branded<number, "UnderstandingPosition">;
/** Something that a member did here on a hypothesis or on something noticed: what; by whom, `null` for the system;
 *  when; the project it was done in, hidden or not, or `null`; the question it concerns, or `null`; and which
 *  hypothesis, or `null`. Nothing of a private note is ever in it. */
export type UnderstandingChanged = {
  readonly position: UnderstandingPosition;
  readonly did: "hypothesis_changed" | "bearing_said" | "noticed_decided";
  readonly by: Actor | null;
  readonly at: Instant;
  readonly project: Id<string> | null;
  readonly question: QuestionId | null;
  readonly of: HypothesisId | null;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order: for whoever counts the weeks in which a project's members worked, who reads that of `slice/aspirations`
 *  beside it. Internal: it applies no sight, and names hidden projects. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const understandingChangedAfter: (
  understanding: Understanding,
  after: UnderstandingPosition | null,
  limit: number,
) => { readonly changes: readonly UnderstandingChanged[]; readonly next: UnderstandingPosition | null } =
  understandingChangedAfterImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which
 *  tells the hold's placer and the administrators: what an expunged document left among them. `over` is what the hold
 *  was asked of, by which its placers are found: the project for which all that went was made, or `null` for any hold
 *  in the team. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const understandingExpungedUnderHold: (
  understanding: Understanding,
  after: UnderstandingPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: UnderstandingPosition;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: UnderstandingPosition | null;
} = understandingExpungedUnderHoldImpl;
