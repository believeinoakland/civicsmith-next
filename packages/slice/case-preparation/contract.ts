// The contract of `slice/case-preparation`: a case checked and held, ready to be signed. An owner is shown what their
// draft's case would be and everything that stands against it; where all of it passes and they say so, the case is
// recorded: its text and what it rests on, checked and held, unsigned, for as long as the project chooses. Here is told
// where each prepared case stands, and here the package that signs finds its text, its files and the last look.
//
// It keeps each prepared case and nothing of what goes into one. A case is composed and judged by `slice/case-checks`,
// and what of a document, a source or a member it may tell is `slice/case-evidence`'s. Whether a prepared case still
// stands as it was checked is asked down through the two in one turn, at every read, and never answered from what was
// kept. Nothing here signs, publishes or makes anything public: the ceremony is `slice/case-signing`'s. It lives in a
// project's scope, so every act and read names the project, and the handle holds none.
//
// A prepared case is working material: a draft, a prepared case and a check are told to those of their project alone.
// One person outside it may be told that some project is making a case, and never which: a member whose method note it
// would carry.
//
// Rule: who may act. A project and what is in it answer a member who has joined the project; to everyone else, an
// administrator who has not joined included, they answer as ones that do not exist. Whether a caller has joined is
// asked of authority at each call, and once more in the transaction that writes. That a caller is no owner is told to
// one who has joined alone.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`), what the
// caller needs to mend what they sent: which place given is at fault, from 0 (`place`), and of a text over its limit
// its `size` and the `bound`; and it passes on what a package beneath told as it refused, the bound a passage lies
// `outside` among it. It tells only what the caller sent or may see. What stands against a case is told by `checkCase`
// and to the package that signs (`RecheckDetail`), never in the facts of a refusal.
//
// Rule: where a prepared case stands. The first row that fits is the answer, worked out at each read; it waits for
// nothing.
//
//   | Reads | When | Leaves it by |
//   |---|---|---|
//   | `published` | an edition with this text's digest is in the published record, whether or not it was closed here, and whatever voided it | nothing: the edition's own life is `slice/publication`'s |
//   | `void` | a void is written here, or `whatMoved` of `slice/case-checks` finds a cause, a release that corrected a list or a calendar its outcomes were worked out by among them | nothing; a cause found later is added |
//   | `undetermined` | something could not be read, or moved with a bearing on the case that is not worked out yet (`CaseMoved.untold`) | the next read; or its preparer's act (`settlePrepared`), or signing (`recheck`) |
//   | `held` | otherwise, with no limit of time | any of the above |
//
// Rule: the owners' agreement. Every owner agrees to what a case holds before one of them signs it. Asked are the
// project's owners whose membership is active, but for whoever prepared the case, who agrees by signing it; so a sole
// owner is asked nothing more. It is worked out at each read: one who becomes an owner, or active again, is asked from
// then on, and one who is an owner or active no more isn't. A prepared case has one text for good, so an agreement is to
// that text: it stands while the draft's words change, and ends with the case. Another preparation asks everybody anew.
// The last act of an owner on a case says where they stand:
//
//   | Reads | When | Leaves it by |
//   |---|---|---|
//   | `agreed` | they agreed | `withholdAgreement` |
//   | `objects` | they said what they object to, whether or not they had agreed before | `agreeToCase` |
//   | `asked` | otherwise: their agreement is awaited. What keeps an owner from agreeing they alone are told, as their act is refused; everybody else is told only that it is awaited | either |
//
// An owner agrees only once nothing that an AI suggested against a claim of the case, and that they may see, waits for a
// decision (`undecidedAgainst` of `slice/citing`): the claims are those of the case's own findings and of each finding
// beneath them that it states (`claimsOf` of `slice/case-checks`). Where
// something comes to wait after they agreed they read `asked` until an owner has decided on it, and then `agreed` again,
// unless the case itself changed with it. Whoever prepared the case can't sign until then either. That it is so, what it
// is and that they had agreed before are told to nobody else, and a case that no owner may see such a thing against
// waits for nothing.
//
// Of a case that is void or published nobody is asked any more: it tells who had agreed or objected last, and when, as
// history. That a case waits for its owners is no state of its own: it is held all the while, without limit of time.
//
// Rule: the text. It is kept while the case is held or undetermined. From the instant it is neither, or something it
// quotes was expunged, no read gives it, and the consumer clears it for good. Under a litigation hold on the project or
// the case it is kept until the hold is released, and still no read gives it. Where something it quotes was itself
// removed, it goes the way that this went: destroyed where that was, and locked where that was locked, and then as
// every locked copy goes, a day after the last hold, or once something else that it quotes is destroyed. It leaves with no
// export.

import type { ListPart, OutcomeKind } from "@civicsmith/found-rule-questions";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  ContributeReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
  ExpungeGround,
  FileAbsent,
  FilesUnavailable,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
  RangeMalformed,
} from "@civicsmith/kernel-store";
import type {
  CaseFault,
  CaseNotice,
  CaseWant,
  DocumentShown,
  MovedCause,
  RuleMovement,
  RuleOf,
} from "@civicsmith/slice-case-check-forms";
import type { CaseJudged, Checking, DraftCheck } from "@civicsmith/slice-case-checks";
import type { CaseDocument, CaseTooLarge, FindingRole } from "@civicsmith/slice-case-document";
import type {
  CaseDraftId,
  CaseDrafts,
  DraftAside,
  DraftHolds,
  DraftPublished,
  DraftStands,
} from "@civicsmith/slice-case-drafts";
import type {
  DemandKindUnlisted,
  DraftNamed,
  Evidencing,
  NothingThere,
  OwnerRefused,
  PositionMalformed,
  PreparationPage,
  ProjectUnknown,
  TextMalformed,
} from "@civicsmith/slice-case-evidence";
import type { Citing } from "@civicsmith/slice-citing";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { OpenedTo } from "@civicsmith/slice-project-stances";
import type { EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { OwedFile, Publication } from "@civicsmith/slice-publication";
import type { DemandKindReader, ReviewCopies } from "@civicsmith/slice-review-copies";
import { draftCheck as draftCheckImpl } from "./src/checking.ts";
import {
  agreeToCase as agreeToCaseImpl,
  CASE_PREPARATION_PACKAGE as CASE_PREPARATION_PACKAGE_IMPL,
  checkCase as checkCaseImpl,
  endHold as endHoldImpl,
  expungeFromPreparation as expungeFromPreparationImpl,
  PREPARATION_ID as PREPARATION_ID_IMPL,
  prepareCase as prepareCaseImpl,
  preparedCases as preparedCasesImpl,
  readPrepared as readPreparedImpl,
  settlePrepared as settlePreparedImpl,
  withholdAgreement as withholdAgreementImpl,
} from "./src/declare.ts";
import {
  preparationHoldReleased as preparationHoldReleasedImpl,
  preparedWasPublished as preparedWasPublishedImpl,
  registerPreparationHolds as registerPreparationHoldsImpl,
} from "./src/ending.ts";
import { preparationsExpungedUnderHold as preparationsExpungedUnderHoldImpl } from "./src/expunging.ts";
import { CASE_PREPARATION_ITEMS as CASE_PREPARATION_ITEMS_IMPL } from "./src/items.ts";
import {
  agreedCasesOf as agreedCasesOfImpl,
  ownersAwaited as ownersAwaitedImpl,
  ownersLooked as ownersLookedImpl,
} from "./src/owners.ts";
import {
  CASE_PREPARATION_READINGS as CASE_PREPARATION_READINGS_IMPL,
  casePreparationRebuild as casePreparationRebuildImpl,
} from "./src/readings.ts";
import {
  heldFindings as heldFindingsImpl,
  heldMovedAfter as heldMovedAfterImpl,
  heldNow as heldNowImpl,
  heldStateOf as heldStateOfImpl,
  preparationsResting as preparationsRestingImpl,
  preparationsWorkedAfter as preparationsWorkedAfterImpl,
  preparedCaseSeen as preparedCaseSeenImpl,
  rulesInCases as rulesInCasesImpl,
} from "./src/resting.ts";
import {
  lastLook as lastLookImpl,
  preparedFor as preparedForImpl,
  preparedWithheld as preparedWithheldImpl,
  readOwedFile as readOwedFileImpl,
  recheck as recheckImpl,
} from "./src/signing.ts";
import { startCasePreparation as startCasePreparationImpl } from "./src/start.ts";

// ---- starting ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kind and its
 *  dependencies. The checks that were made, with what each pinned, when and why each ended, which owner agreed to each
 *  or objected, when and in what words, and the ids drawn for a draft are exported; which materials' sources each
 *  withholds, by digest, for administrators only. Each digest
 *  among these, of a text, a file or a material withheld, is kept so that only a secret of its case reads it, which goes
 *  along for administrators only: so once a document is expunged, nobody without it can show by the file that the team
 *  held it. The text of a case not signed never is exported, nor how far what moved was dealt with. None of its tables is
 *  a source's: a pin names none (`CasePins` of `slice/case-checks`), and a digest withheld says nothing of who gave it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_PREPARATION_PACKAGE: PackageDeclaration<ProjectScope> = CASE_PREPARATION_PACKAGE_IMPL;
/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_PREPARATION_READINGS: OwnerReadings = CASE_PREPARATION_READINGS_IMPL;

/** A prepared case's id kind: prefix `PREP`, opaque and with no slug. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const PREPARATION_ID: IdKind<"PREP"> = PREPARATION_ID_IMPL;
/** A prepared case's id, which is also its check's: the two are recorded by one act and there is never one without the
 *  other. Preparing again gives another. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
export type PreparationId = Id<"PREP">;

/** The handle of this package, given by the composition root to the packages that sign a case or rest on a held one. */
export type Preparing = Branded<object, "Preparing">;

/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, by which it
 *  also calls `attestTies` of `substrate/organisations`, the scheduler and items, bound with `CASE_PREPARATION_ITEMS`;
 *  the handles of `slice/case-evidence`, `slice/case-checks`, the drafts, their copies and the published record;
 *  `slice/citing`, for what waits for an owner's decision; `awayCredentials`, by which it looks at that as an owner who is
 *  away may see it, and at nothing else (rule: the owners' agreement); authority's readers, that of a project's owners
 *  among them; the kinds of lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CasePreparationStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly evidencing: Evidencing;
  readonly checking: Checking;
  readonly caseDrafts: CaseDrafts;
  readonly copies: ReviewCopies;
  readonly publication: Publication;
  readonly citing: Citing;
  readonly away: AwayCredentials;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly owners: ProjectReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers its producer of items and its one consumer; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup, after `startCaseChecks`.
 *
 *  The consumer, `prepared-cases`, goes over the prepared cases that are neither void nor published, records for good
 *  that one is void and why, and clears the text of every case that no read may give any more (rule: the text). It asks
 *  `whatMoved` of `slice/case-checks` from how far each case was dealt with, and moves that mark only after the case is
 *  dealt with; one whose bearing isn't worked out keeps its mark. It closes a case whose edition is published and was
 *  not closed (`preparedWasPublished`), and has the outcomes told that are still to be (`tellOutcomes`). In the turn in
 *  which it clears a text it asks whether a litigation hold stands, and has one that quotes something removed go as that went. It takes a bounded batch a firing, and wants no
 *  wake while nothing has moved, but once a day for what no feed tells (`now` of `MoveTold`) while any case is held.
 *  Whether a case stands is judged at every read too, so none waits for it. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const startCasePreparation: (
  start: CasePreparationStart,
) => Outcome<
  Preparing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCasePreparationImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: every case that was
 *  held is void (`put_back`), unless its edition is published, since its text never left and what moved meanwhile can't
 *  be told; the feeds go on past the last position given; and new secrets are drawn, but for those by which digests are
 *  read, which came along. A determination that rested on one reads undetermined until it is prepared again with the
 *  finding (`heldNow`) or a member has it rest on another. The composition root registers it with the package that puts a copy back. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const casePreparationRebuild: (preparing: Preparing) => OwnerRebuild = casePreparationRebuildImpl;

/** A reader of holds is already registered. */
export type PreparationHoldsRegistered = "preparation_holds_registered";

/** Takes the handle and the reader of holds, and registers it; there is one, `slice/litigation-holds`'. By it the text
 *  of a case that is void or ended is kept while a hold stands on its project or on the case. Where it cannot tell, and
 *  until it is registered, a hold is taken to stand: a text kept needlessly can still go, and one cleared is lost. What
 *  prompted a hold, and the notices about it, are not kept here. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const registerPreparationHolds: (
  preparing: Preparing,
  holds: DraftHolds,
) => Outcome<true, PreparationHoldsRegistered> = registerPreparationHoldsImpl;

/** Takes the handle and a project, once a litigation hold on it or on a case of it was released, in any call and again
 *  if that was stopped, and clears for good every text kept there that no hold covers any more; but one that quotes
 *  something removed the consumer has go as that went, at its next firing. Nothing is to be told when a hold is placed. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const preparationHoldReleased: (preparing: Preparing, project: Id<string>) => void = preparationHoldReleasedImpl;

// ---- checking a draft ----

/** How a case stood when it was checked, opaque: the draft, every version and state it was composed from, all that was
 *  wanted, shown and to be attested, and the prepared case it would replace, or that there was none. So of two owners who
 *  checked together, or of one act sent twice, the second is refused (`check_moved`) and voids nothing. */
// canon:343836 — A write over a stale base is never silently applied
export type CheckedOver = Branded<string, "CheckedOver">;

/** A case checked: which edition of which case it would be; how it was judged, whole, as `CaseJudged` of
 *  `slice/case-checks` says; and the prepared case of the same edition that a new one would replace. Nothing is cut
 *  short: what one case may hold bounds it. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:a1ndqv — Pre-flight
export type CaseChecked = CaseJudged & {
  readonly over: CheckedOver;
  readonly stands: DraftStands;
  readonly replaces: PreparationId | null;
};

/** Takes a draft and how far the rest of the project's thinking would be opened, composes the case as this owner would
 *  sign it now, runs every check a publication makes (`judgeCase` of `slice/case-checks`), what the published record
 *  would refuse among them, and answers all of it. It writes nothing, draws no id, asks no outside service and tells
 *  nobody, so it can be read as often as wanted. A check that could not be made is a fault or a want, never passed
 *  over, and `foreseen` says where the published record could not be asked yet: a case is ready only where every check
 *  was made and holds. Admitted to a session of an owner. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:cg6zej — Publication ceremony
export const checkCase: Op<
  DraftNamed & { readonly opens: OpenedTo },
  CaseChecked,
  OwnerRefused | DraftPublished | DraftAside | CaseTooLarge,
  "look"
> = checkCaseImpl;

/** Takes the handle, and returns what an act that wrote a draft answers of the check (`DraftWritten.checked` of
 *  `slice/case-drafts`), for the composition root to give `slice/case-checks` (`registerDraftCheck`): what `checkCase`
 *  answers this owner with the thinking `closed`, of the case that was just composed for the draft's copy; or `null`
 *  where it would refuse them, or compose the case otherwise, as where the draft moved or a new case has its id. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export const draftCheck: (preparing: Preparing) => DraftCheck = draftCheckImpl;

// ---- a case prepared, checked and held ----

// Preparing, in order: the case is composed and judged; nothing is wanted and `over` is as it was shown; its ids are
// drawn and kept with the draft in a commit of their own; the owner's word on their ties is recorded under the prepared
// case's id (`attestTies` of `substrate/organisations`), so that it is of this edition and of no other; the case is
// composed once more, now with both; and in one turn, with nothing between, it is judged again without waiting
// (`judgeCaseNow` of `slice/case-checks`), and in one transaction the draft is named for the edition (`nameDraft` of
// `slice/case-drafts`), the case prepared before for it is replaced, and this one is recorded. Whatever moves before
// that turn refuses it (`check_moved`); whatever moves after voids the case. One stopped before it leaves the ids and the attestation, which
// the same owner's next preparation of that draft takes up, and nothing else.
//
// Of two owners who prepare over one `over`, or one act sent twice, the second is refused and the first case stays
// held. Of an end to the hold and the case being published, whichever commits first stands, and the other is refused.

/** The case is not ready: a check fails or something is wanted. Nothing is recorded, and `checkCase` says what. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
export type CaseNotReady = "case_not_ready";
/** The draft, or something the case is composed from, is not as `checkCase` showed it. Nothing is recorded: it is read
 *  again, so nobody prepares what they did not see. */
// canon:343836 — A write over a stale base is never silently applied
export type CheckMoved = "check_moved";
/** The owner did not say that they have no undeclared tie to anyone the case concerns. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TiesUnattested = "ties_unattested";

/** The signing act is another's: this owner did not prepare the case, whose text names its publisher and carries that
 *  member's word on their own ties. They prepare it again. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
export type PreparedByAnother = "prepared_by_another";

/** Why a check is void: what moved, as `slice/case-check-forms` words it (`MovedCause`); or what was done with
 *  the prepared case itself. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type VoidCause =
  | MovedCause
  /** A later preparation of the same edition took its place; or its draft, as it was named when the case was prepared,
   *  is not the one now named for the edition. */
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  | "replaced"
  /** An owner ended it. */
  | "ended"
  /** The team's copy was put back since: its text is gone, and what changed can't be told. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "put_back";

/** Where a prepared case stands, worked out at each read: `held`, everything it was checked over being as it was, with
 *  no limit of time; `void`, with every cause found, and the findings that moved; `published`, as the edition signed
 *  from it; or `undetermined`, where something it rests on could not be read, or something moved whose bearing on it
 *  isn't worked out yet, which is never `held`: only a session of whoever prepared it can work that out, as they settle
 *  it (`settlePrepared`) or while they sign it (`recheck`). So nothing is told as held that signing would refuse. Void
 *  is for good: putting back what changed gives no check back. A change made and undone between two looks voids it too
 *  where the package that owns the thing tells of every change; of one that doesn't, a change is seen only if it stands
 *  at a look. So whoever is told that a case is void is told of one that stays so: each read here that finds one void
 *  writes that first, but `checkCase`, which only leaves it out, and `heldStateOf`, which says what it does instead. It
 *  is a state, and no fault. `rules` says which of what `determination_changed` stands for it was, and of which act
 *  (`RuleMovement` of `slice/case-check-forms`): in a case as it is shown (`PreparedShown`), and there only to an owner
 *  who may see all that the case rests on. To anybody else, and in every other answer, it is left out. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldState =
  | { readonly is: "held" }
  | {
      readonly is: "void";
      readonly why: readonly VoidCause[];
      readonly findings: readonly QuestionId[];
      readonly rules?: readonly RuleMovement[];
    }
  | { readonly is: "published"; readonly as: EditionRef }
  | { readonly is: "undetermined" };

/** Where one owner stands to a prepared case (rule: the owners' agreement): whether they agreed or object, and since
 *  when, or are asked, `at` then `null`, also of one who had agreed and has something left to decide on since; and
 *  `seesAll`, whether they may see all that it rests on, without which nobody can agree, by the projects they have joined
 *  (`maySeeCase` of `slice/case-checks`). That is told of a case still to be signed, and only to an owner who may see
 *  all of it themself, so that they can share what is missing or leave it out; it is `null` to everybody else, and where
 *  it can't be told, as of a case that states an act of the team's or a determination and holds nothing else out of their sight. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type OwnerStands = {
  readonly owner: Actor;
  readonly stands: "agreed" | "objects" | "asked";
  readonly at: Instant | null;
  readonly seesAll: boolean | null;
};

/** A prepared case as it is listed: its id; the draft; the case and the edition it would be; who prepared it and when,
 *  by the instant read before anything of its text was, so that whatever moved while it was composed moved since; the
 *  digest of its text, which a signature would be over, `null` once the case is void, whose text may quote what was
 *  expunged since; each finding the caller may see, at the version it pins, with
 *  its role; `beneath`, the same of each finding that the case states since one of those rests on it, whose claim is the
 *  case's too, as whoever asks what is suggested against the case needs them; `unseen`, whether the case rests on anything the caller may not see, and no more of it; how far the
 *  project's thinking would be opened; whether the draft's words have changed since, which leaves this text and its
 *  check as they are, and is said so that nobody signs the older words unawares; where it stands; and where each owner
 *  does who is asked to agree, in order of handle, or who had answered, of one void or published. That list is empty
 *  where nobody but its preparer is asked. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type PreparedShown = {
  readonly preparation: PreparationId;
  readonly draft: CaseDraftId;
  readonly as: EditionRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly sha256: Sha256Hex | null;
  readonly findings: readonly {
    readonly finding: QuestionId;
    readonly version: string;
    readonly role: FindingRole;
  }[];
  readonly beneath: readonly { readonly finding: QuestionId; readonly version: string }[];
  readonly unseen: boolean;
  readonly opens: OpenedTo;
  readonly draftMoved: boolean;
  readonly state: HeldState;
  readonly owners: readonly OwnerStands[];
};

/** Takes a draft, how far the project's thinking would be opened, the check as it was read, and the owner's word that
 *  they have no undeclared tie to anyone it listed, and prepares the case: composes it again and judges it whole again;
 *  and, only where every check passes and nothing is wanted, records the attestation; and then, in one commit, names
 *  the draft as the edition's and records the case and its check, answering them. The case is then checked and held:
 *  nothing more is needed to keep it unsigned, and nothing of it is public.
 *
 *  Whoever prepares is the publisher the text names, so whoever would sign prepares: another owner prepares it again. A
 *  new case's id is drawn at its first preparation and stays the draft's. Preparing again voids the case prepared
 *  before for that edition, from whichever draft, which the owner was shown first (`CaseChecked.replaces`). What was
 *  searched, and when the case was prepared, are fixed here. A call stopped before the end leaves no new prepared case,
 *  and the case held before as it was; what they attested is taken up by their next. Another owner's word is another
 *  attestation. Admitted to a session of an owner. Rung: reversible. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:36t8tj — The checks before signing
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
// canon:hwte1z — The revision a case's manifest names is the adopted one
// canon:wha162 — A case published with nothing adopted says "no manifest was in force"
// canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
// canon:enk06k — Only a concluded finding may be a member of a case
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const prepareCase: Op<
  DraftNamed & { readonly opens: OpenedTo; readonly over: string; readonly noUndeclaredTie: boolean },
  PreparedShown,
  OwnerRefused | DraftPublished | DraftAside | CheckMoved | CaseNotReady | TiesUnattested | CaseTooLarge,
  "authored"
> = prepareCaseImpl;

/** No prepared case of that id is in that project, or no such project, or the caller has not joined it; all answer
 *  alike. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PreparationUnknown = "preparation_unknown";

/** Takes a project, a position (or `null`) and a limit, and answers its prepared cases, newest first, those void and
 *  published included. Admitted to a session of a member who has joined it. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export const preparedCases: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  PreparationPage<PreparedShown>,
  ArgumentsMalformed | NotASession | ProjectUnknown | PositionMalformed,
  "look"
> = preparedCasesImpl;

/** Takes a prepared case, and answers it with its text exactly as it would be signed, `null` once the check is void or
 *  the edition is published, and `null` to a member who may not see all that it rests on (`unseen`); and what an owner
 *  is shown before signing it or agreeing to it, all of it `null` to whoever is no owner, or may not see all of it: what
 *  it warns of and each document; the project's bar, `null` for none too, and each finding against it (`weighed`), so
 *  that every owner sees the strengths the signer does, of this text and not of what the draft would be as they prepare
 *  it; and what each owner who objects says, `words` being `null` once they were expunged. All but the last is judged
 *  over this text
 *  as the record stands at this read, by the same function as `checkCase` (`judgeCase` of `slice/case-checks`), and not
 *  as it stood when the case was prepared: the weeks it would open, what is to be looked at again, a timestamp that is
 *  due and what turns on the day are today's. The text says what a stranger would read, so a source it withholds is
 *  withheld here too. It settles nothing, and writes nothing but that the case is void, where it finds that. Admitted to a session of a member who has
 *  joined the project. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:cg6zej — Publication ceremony
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readPrepared: Op<
  { readonly project: string; readonly preparation: string },
  PreparedShown & {
    readonly text: string | null;
    readonly notices: readonly CaseNotice[] | null;
    readonly documents: readonly DocumentShown[] | null;
    readonly bar: CaseJudged["bar"];
    readonly weighed: CaseJudged["findings"] | null;
    readonly objections: readonly { readonly by: Actor; readonly at: Instant; readonly words: string | null }[] | null;
  },
  ArgumentsMalformed | NotASession | PreparationUnknown,
  "look"
> = readPreparedImpl;

/** Takes a prepared case that reads `undetermined`, and works out whether what moved bears on it: judges it whole, over
 *  its own text, as `recheck` does, which only a session of whoever prepared it can; and answers it as it then stands.
 *  Where every check holds it reads held again, whatever had moved before the act began being noted as without bearing
 *  on it. Where one fails, or something is wanted, it is void for good, by the cause `CHECK_VOIDS` of
 *  `slice/case-check-forms` gives that check, and by `check_fails` where it gives several and none is told of;
 *  of what the published record would refuse, by `FORESEEN_VOIDS`. Where something still can't be read or told, it stays
 *  `undetermined`, and nothing is written; nor is it of one that reads otherwise. Admitted to a session of the owner
 *  who prepared it. Rung: reversible. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const settlePrepared: Op<
  { readonly project: string; readonly preparation: string },
  PreparedShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother,
  "authored"
> = settlePreparedImpl;

/** The check does not stand: it is void, or the edition is published. To the package that signs it is also the answer
 *  where that can't be told, and the detail says which; `endHold` takes one that can't be told. */
export type NotHeld = "not_held";
/** Takes a prepared case and why, and ends its hold: it is void for good, and its text is cleared, or under a
 *  litigation hold kept and given to nobody. One that reads undetermined can be ended too. The draft stays and may be
 *  prepared again. Admitted to a session of an owner. Rung: reasoned. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const endHold: Op<
  { readonly project: string; readonly preparation: string; readonly reason: string },
  PreparedShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | NotHeld | TextMalformed,
  "authored"
> = endHoldImpl;

// ---- the owners' agreement ----

/** Whoever prepared a case agrees to it by signing it, and by no other act. One who would not have it published leaves
 *  it unsigned, or ends its hold. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export type AgreesBySigning = "agrees_by_signing";
/** The case rests on something this owner may not see (`unseen` of `PreparedShown`), so they weren't shown what the
 *  signer is, and can't agree until it is shared with them or left out. They can say what they object to. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type CaseUnseen = "case_unseen";

/** Something that an AI suggested against a claim of the case, and that this owner may see, waits for an owner's
 *  decision: to connect it or set it aside, or to say whether another answer speaks against the claim. What it is
 *  `suggestedAgainst` of `slice/citing` tells them. They can say what they object to all the same. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:m3nb22 — A count is a disclosure
export type SuggestionUndecided = "suggestion_undecided";

/** Takes a prepared case, and records that this owner agrees to it as it would be published, answering it as it then
 *  stands. It is asked of a case that reads `held`, of an owner who may see all of it and has nothing left to decide on;
 *  one that can't be told is settled first. It ends an objection of theirs. One who agrees already changes nothing. It
 *  asks no key and no password, since nothing is published by it. Admitted to a session of an owner other than whoever
 *  prepared it, and to no administrator in their place. Rung: reversible. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:cg6zej — Publication ceremony
export const agreeToCase: Op<
  { readonly project: string; readonly preparation: string },
  PreparedShown,
  | ArgumentsMalformed
  | NotASession
  | PreparationUnknown
  | NotAnOwner
  | AgreesBySigning
  | NotHeld
  | CaseUnseen
  | SuggestionUndecided,
  "authored"
> = agreeToCaseImpl;

/** Takes a prepared case and what this owner objects to, and records that they don't agree, answering the case as it
 *  then stands: not to agree and to take an agreement back are one act. From that instant the case can't be signed, and
 *  one that is signed and not yet public stops (`ownersAwaited`), until all agree and it is signed again. The other
 *  owners who may see all of it read the words. It is taken of a case that is held or can't be told, also from an owner
 *  who may not see all of it. Said again, the later words take the place of the earlier. Admitted to a session of an
 *  owner other than whoever prepared it. Rung: reasoned. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:cg6zej — Publication ceremony
export const withholdAgreement: Op<
  { readonly project: string; readonly preparation: string; readonly objection: string },
  PreparedShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | AgreesBySigning | NotHeld | TextMalformed,
  "authored"
> = withholdAgreementImpl;

// ---- removing what may not be held ----

/** Takes a project, the prepared cases of which the reason their hold was ended for is to go, with everything that
 *  owners said they object to in them, the ground and why, and removes it all for good, leaving who objected and when,
 *  that it was done, on what ground, by whom and when; and answers how many it dealt with.
 *  The text of a prepared case is no place of its own: it goes when what it quotes does (`expungeFromEvidence` of
 *  `slice/case-evidence`, `expungeFromChecks` of `slice/case-checks`, and the expunging of a document, a question or a
 *  draft's words where each is kept), or by `endHold`. A published edition does not change. Under a litigation hold on
 *  the project, or on any case of it, the confidential ground waits, and the other three go on. The reason of the act
 *  is kept where nothing can cut it later, so one that begins with a web address is `text_malformed`. Admitted to a
 *  session of an owner. Rung: terminal; it asks for the password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromPreparation: Op<
  {
    readonly project: string;
    readonly preparations: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: number },
  | ArgumentsMalformed
  | NotASession
  | ProjectUnknown
  | NotAnOwner
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromPreparationImpl;

/** A position in one of this package's feeds, of one project. Positions only increase. */
export type PreparationPosition = Branded<number, "PreparationPosition">;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project or any case of it, or could not be asked, in order,
 *  for the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground,
 *  by whom and when, and what the hold was asked of (`over`: the project, whose hold covers all that is here, as one on
 *  any case of it does), by which its placers are found; and never what went. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const preparationsExpungedUnderHold: (
  preparing: Preparing,
  project: Id<string>,
  after: PreparationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: PreparationPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: PreparationPosition | null;
} = preparationsExpungedUnderHoldImpl;

// ---- for the package that signs ----

// Each of these is given to the owner who prepared the case and to no other, in their own session, but for
// `preparedWithheld`, which any owner's session is given. Nothing here is promised for a case set to publish at a later
// time, when nobody is signed in: what is told of a source, of a conflict or of an archive is told to a member's own
// session alone. None is asked within a transaction, since each writes that the case is void, where it finds that.

/** A prepared case, whole, for the package that signs and publishes it: what is listed of it, with its project; its
 *  text, and the case document that text is. Every text a further signature is over is made from the document. How far
 *  the publisher chose to open the project's thinking is `opens`; what is opened to the public stands in the text, and
 *  opening it to the team is that package's to do. Where its owners stand isn't in it, since that is asked in the turn
 *  that goes by it (`ownersAwaited`). */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
export type PreparedCase = Omit<PreparedShown, "state" | "unseen" | "sha256" | "owners"> & {
  readonly sha256: Sha256Hex;
  readonly project: Id<string>;
  readonly text: string;
  readonly document: CaseDocument;
};

/** Takes the handle, the context of an owner's session, a project and a prepared case from outside, and returns it
 *  whole while its check is held, or refuses. It is given to the owner who prepared it and to no other, since the text
 *  names them and attests for them. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
export const preparedFor: (
  preparing: Preparing,
  ctx: CallContext,
  project: Id<string>,
  preparation: unknown,
) => Outcome<PreparedCase, PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld> = preparedForImpl;

/** What a prepared case withholds, for the package that signs to compare what may be shown of a project's thinking:
 *  where the case stands; which of its findings the caller may see, and whether it rests on anything they may not; and,
 *  by the record's own digest, every
 *  document and observation whose source its text withholds, each once, or `null` where that can't be read. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type PreparedWithheld = {
  readonly stands: HeldState;
  readonly findings: readonly QuestionId[];
  readonly unseen: boolean;
  readonly withheld: readonly Sha256Hex[] | null;
};
/** Takes the handle, the call's context, and a project and a prepared case from outside, and returns what it withholds,
 *  to a session of any owner of the project, whoever prepared it. It was kept as the case was prepared
 *  (`CaseComposed.withheld` of `slice/case-checks`), so that only a secret of the case reads it, and stays once the case
 *  is published or void. In a copy put back without that secret it can't be read. The digests are shown to nobody and
 *  stated in no text, and whoever keeps one keeps it by a mark that only the team's own copy can read. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const preparedWithheld: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  preparation: unknown,
) => Outcome<PreparedWithheld, PreparationUnknown | NotAnOwner> = preparedWithheldImpl;

/** Why a prepared case may not be signed or published now: its check is void or cannot be told, with where it stands;
 *  and what fails or is wanted, where the checks were run again. `state` reads `undetermined` where all that stands
 *  against the case is that something could not be read or told, a check that could not be made and a part wanted as
 *  `readable` among it, and then it is always given; where anything was found to fail or lack, it never reads so,
 *  whatever else could not be read. So whoever goes on with a signed case tells what to try again from what changed. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type RecheckDetail = {
  readonly state?: HeldState;
  readonly faults?: readonly CaseFault[];
  readonly wants?: readonly CaseWant[];
};
/** Takes the handle, the context of the member who prepared it, in their session, and a prepared case, and runs every
 *  check again over its own text as the record stands now, returning when that was, or refuses. The same function
 *  judges as in `checkCase` (`judgeCase` of `slice/case-checks`). What is a statement of the moment the case was
 *  prepared, or of the words it was prepared from, is judged as of then: when it was prepared, and what `CHECK_VOIDS`
 *  gives no cause for. That whoever prepared it is an owner still is judged as of now. It writes nothing but the note
 *  `settlePrepared` makes, that what had moved has no bearing on the case, and that it is void, where it finds that. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:36t8tj — The checks before signing
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
export const recheck: (
  preparing: Preparing,
  ctx: CallContext,
  prepared: PreparedCase,
) => Promise<
  Outcome<
    { readonly at: Instant },
    PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld | CaseNotReady,
    RecheckDetail
  >
> = recheckImpl;

/** Takes the same, and answers at once, waiting for nothing, whether anything the case shows of a source lacks consent
 *  or a public record of it, whether whoever prepared it is an owner still, whether a withdrawal waits, whether an
 *  acceptance it states lapsed, whether a copy it states is another now, whether a deletion now stands against anything
 *  it brings, and whether its check is held. It is one chain of calls: here, `judgeCaseNow` of `slice/case-checks`, and
 *  `evidenceStill` of `slice/case-evidence`, each answering from the record at that instant. It is asked last, in the
 *  turn in which the case becomes public, so that no withdrawal is outrun. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const lastLook: (
  preparing: Preparing,
  ctx: CallContext,
  prepared: PreparedCase,
) => Outcome<true, PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld | CaseNotReady, RecheckDetail> =
  lastLookImpl;

/** What each active owner of a project may see, taken at one instant, for `ownersAwaited` to ask in a turn that waits for
 *  nothing. It is good for the call that took it, right before that turn, and is kept nowhere. */
export type OwnersLooks = Branded<object, "OwnersLooks">;
/** Takes the handle and a project, and takes those looks. Internal: nothing of them is told to anybody. */
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export const ownersLooked: (preparing: Preparing, project: Id<string>) => Promise<OwnersLooks> = ownersLookedImpl;

/** Takes the handle, a project, a prepared case, the instant it was signed, `null` before that, and the owners' looks,
 *  and returns at once whose agreement stands in the way: each owner asked who hasn't agreed or has something left to
 *  decide on (rule: the owners' agreement); whoever prepared it, where they have; and, of one that was signed, whoever
 *  took their agreement back at that instant or since, though they have agreed again. Why it is awaited isn't said, and
 *  is told to nobody but the owner it is of. With `null` for the looks it goes by the owners' acts alone, for one who
 *  can wait for nothing and only asks when to look again: an empty answer then lets nothing be signed. It answers `null`
 *  where there is no such case, which is no agreement either. Else only an empty answer lets a case be signed, and be
 *  published, so it is asked in the very turn that does either. It takes no call, so that it can be asked where nobody
 *  is signed in. Internal, for the package that signs. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:ybm701 — The publisher is the owner whose signature commits the case
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const ownersAwaited: (
  preparing: Preparing,
  project: Id<string>,
  preparation: Id<string>,
  since: Instant | null,
  looks: OwnersLooks | null,
) => readonly Actor[] | null = ownersAwaitedImpl;

/** Takes the handle, a project and a member, and returns each case that they prepared there and that is held, to which
 *  every owner asked agrees, with when the last of them did; none to which nobody else was asked. It is for the
 *  package that signs to tell them. It writes nothing. Internal: it applies no sight. */
// canon:cg6zej — Publication ceremony
export const agreedCasesOf: (
  preparing: Preparing,
  project: Id<string>,
  member: Actor,
) => Promise<
  readonly {
    readonly preparation: PreparationId;
    readonly draft: CaseDraftId;
    readonly as: EditionRef;
    readonly at: Instant;
  }[]
> = agreedCasesOfImpl;

/** The prepared case carries no such file. */
export type FileNotOwed = "file_not_owed";
/** Takes the handle, the context as `recheck` does, a prepared case, one file the published record says it is owed and
 *  a range, and returns those bytes with the file's whole size, a range past the end cut there; or refuses. Whether the
 *  check is held is judged at every call, right before the bytes are given: a file carried to the published store is
 *  never taken back from it, so none is given once the case can't be published. It is the one way evidence reaches a
 *  case file, and what it gives is what the text states: a document that travels whole, its extracted text, the copy of
 *  a photo, of a document a member supplied or of one with something covered, the last with its own text (`coveredText`
 *  of `slice/renditions`), and never its original, a timestamp's token, an archive, a calculation's inputs and
 *  readings, or a workbook's cleaned copy. The lists and calendars that its rules are worked out by are no evidence, and
 *  `slice/publication` reads them itself. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export const readOwedFile: (
  preparing: Preparing,
  ctx: CallContext,
  prepared: PreparedCase,
  file: OwedFile,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    | PreparationUnknown
    | NotAnOwner
    | PreparedByAnother
    | NotHeld
    | FileNotOwed
    | RangeMalformed
    | FileAbsent
    | FilesUnavailable
  >
> = readOwedFileImpl;

/** Takes the handle, a project, a prepared case and the edition published from it, and closes it: it stands as
 *  `published`, its text is cleared, since the published record holds it, every level of credit in it is permanent, and
 *  the outcomes it states wait for no edition any more. It is one transaction, in which `slice/case-evidence`
 *  (`creditsPublished`) and `slice/case-checks` (`caseWasPublished`) write their own; `slice/determinations` is told
 *  right after (`tellOutcomes`). An edition not published, or one of another text than this case's, is refused as
 *  unknown. Called once the edition is in the published record, in any call and again if it was stopped: a second call
 *  changes nothing. A prepared case whose very text is published stands as published whether or not this has run. */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const preparedWasPublished: (
  preparing: Preparing,
  project: Id<string>,
  preparation: PreparationId,
  as: EditionRef,
) => Outcome<true, PreparationUnknown | EditionUnknown> = preparedWasPublishedImpl;

// ---- for the packages that rest on a held case ----

/** A finding of a held case, for a determination to rest on: the prepared case; the finding, at the version it pins, in
 *  what role; and when it was checked, which whatever rests on it says with "not yet published". */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:zx7qjw — A determination rests on published, held or accepted findings
export type HeldFinding = {
  readonly preparation: PreparationId;
  readonly as: EditionRef;
  readonly finding: QuestionId;
  readonly version: string;
  readonly role: FindingRole;
  readonly checkedAt: Instant;
};
/** Takes the handle, the call's context, a project and a question from outside, and returns each prepared case of that
 *  project that is held and has the finding, newest first; and in `untold` whether there are others with it whose state
 *  cannot be told, which are never given as held and never passed over in silence. For a project the caller has not
 *  joined, or a finding they may not see, it answers none and `false`, as for one that does not exist. It is asked
 *  outside any transaction, since it writes that a case is void, where it finds that. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:8ghvb1 — Undetermined is a first-class answer
export const heldFindings: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  question: unknown,
) => { readonly held: readonly HeldFinding[]; readonly untold: boolean } = heldFindingsImpl;
/** Takes the handle, a project and a prepared case, and returns where it stands, `null` for none such. It can be asked
 *  within any transaction, and so writes nothing: a void nobody wrote yet, which only how things stand at this instant
 *  shows, reads `undetermined` here until a look has written it (`heldMovedAfter` then tells of it), and never `held`;
 *  any other reads `void`, by what lasts of its causes. Internal: it applies no sight, for the package whose record
 *  rests on it. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldStateOf: (preparing: Preparing, project: Id<string>, preparation: Id<string>) => HeldState | null =
  heldStateOfImpl;
/** Takes the handle, a project and a finding of a held case as it was pinned, and returns by which prepared case it stands
 *  now and how: by its own, unless that is void and the last one prepared for the same edition of the same case has the
 *  finding too and isn't void; then by that one, with the version, the role and the check it has there. So a case that is
 *  prepared again, or published from then, carries on what rested on it. One withdrawn, or that leaves the finding out,
 *  reads void. `null` for no such prepared case, or none with that finding. As `heldStateOf`, it can be asked within any
 *  transaction, writes nothing and applies no sight. Internal. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldNow: (
  preparing: Preparing,
  project: Id<string>,
  pinned: Pick<HeldFinding, "preparation" | "finding">,
) => { readonly finding: HeldFinding; readonly stands: HeldState } | null = heldNowImpl;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the prepared
 *  cases there that came to be void or published since, in order: a determination on one that is void then reads
 *  undetermined until the edition is prepared again with its finding (`heldNow`), or a member has it rest on another; of one
 *  published it moves to the edition. Internal: it applies no sight. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldMovedAfter: (
  preparing: Preparing,
  project: Id<string>,
  after: PreparationPosition | null,
  limit: number,
) => {
  readonly moved: readonly {
    readonly position: PreparationPosition;
    readonly preparation: PreparationId;
    readonly state: Extract<HeldState, { readonly is: "void" | "published" }>;
    readonly at: Instant;
  }[];
  readonly next: PreparationPosition | null;
} = heldMovedAfterImpl;

/** Takes the handle and returns the reader of which prepared cases rest on a document, for the composition root to give
 *  `registerRestingReader` of `intake/withholding`: those of other projects than the ones named that are held, or can't
 *  be told, and state it (`caseStates` of `slice/case-checks`). It judges no sight, and that package names to the
 *  member only what they see. Asked within another's transaction it writes nothing, so a case void only by how things
 *  stand at that instant counts among them; the reader's `look`, asked before one, writes that void, and the case rests
 *  on nothing from then on. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const preparationsResting: (preparing: Preparing) => RestingReader = preparationsRestingImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns which of the
 *  project's prepared cases a member worked on since, in order: by preparing one, agreeing to it or saying what they
 *  object to, ending its hold or expunging from it.
 *  It is for whoever counts the weeks in which a project's members worked, as `draftsWorkedAfter` of
 *  `slice/case-drafts` is, and says nothing of who did or what; what members did to make a case ready,
 *  `evidenceMovedAfter` of `slice/case-evidence` and `acknowledgedAfter` of `slice/case-checks` tell. Internal: it
 *  applies no sight. */
export const preparationsWorkedAfter: (
  preparing: Preparing,
  project: Id<string>,
  after: PreparationPosition | null,
  limit: number,
) => {
  readonly worked: readonly {
    readonly position: PreparationPosition;
    readonly preparation: PreparationId;
    readonly at: Instant;
  }[];
  readonly next: PreparationPosition | null;
} = preparationsWorkedAfterImpl;

// ---- for the package that keeps actions ----

/** One outcome that a case states, for a package that asks whether one does: of which determination, norm, portion and
 *  part, `null` for all of the norm; which outcome; and in which case: the newest edition of one published and not
 *  withdrawn, or a prepared one whose check is held. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type RuleInCase = RuleOf & {
  readonly part: ListPart | null;
  readonly reads: OutcomeKind;
  readonly in: { readonly published: EditionRef } | { readonly held: PreparationId };
};
/** Takes the handle, a project and a norm's id, and returns every outcome of that norm that a case states now: each case
 *  that the team published, whichever project's, by its newest edition, where that isn't withdrawn, and each prepared one
 *  of that project that is held. Of one held in another project nothing is told, since that would tell of it; one void,
 *  or of which that can't be told, states nothing, as `heldStateOf` has it; and so does a rule stated without an outcome,
 *  or named as left out. Another team's case is none of these. It answers at once, writes nothing, and can be asked
 *  within any transaction. Internal: it applies no sight. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export const rulesInCases: (preparing: Preparing, project: Id<string>, norm: Id<string>) => readonly RuleInCase[] =
  rulesInCasesImpl;

// ---- for the package that keeps litigation holds ----

/** Takes the handle, the call's context, and a project and a case's id from outside, and returns the case with its
 *  project where an edition of it was prepared there, void or published since included, and the caller has joined the
 *  project; `null` for anything else, alike. A case not yet published can then be held by its id, and its text is then
 *  kept (rule: the text). Whoever has not joined cannot see it, and holds the project. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const preparedCaseSeen: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  id: unknown,
) => { readonly case: Id<"CASE">; readonly project: Id<string> } | null = preparedCaseSeenImpl;

// ---- what others are told ----

/** What an item says of a check that came to be void: why. */
export type CheckVoidCode = Exclude<VoidCause, "replaced" | "ended">;
/** What an item says to whoever wrote a calculation's method note: a case being prepared would publish it as it is. */
export type NoteTravelsCode = "method_note_in_a_case";

/** What an item says to an owner whose agreement a prepared case waits for. */
export type AgreementAskedCode = "agreement_asked";
/** What an item says to the other owners of a case that one of them doesn't agree to. */
export type OwnerObjectsCode = "owner_objects";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A Status for a check that came to be void other than by an owner's own act, to the project's owners, seen by who has
 *  joined. It leaves by itself once the edition is prepared again or published. A held case raises nothing: it is a
 *  state and no fault.
 *
 *  A Status for the member who wrote a method note that a prepared case would publish word for word, raised when the
 *  case is prepared, so before it can be signed. One who has not joined the project is told that a case some project
 *  has not published would carry the note, and nothing else, as `askForCredits` of `slice/case-evidence` tells an
 *  author. It leaves by itself once the case is published; for a member who has joined, also once no case would carry
 *  the note.
 *
 *  A To-do for each owner whom a held case asks to agree, told to them alone, saying who prepared it. It leaves as they
 *  agree or object, and with the case; and is back while something waits for their decision, though they had agreed.
 *
 *  A Status for the other owners, told to them alone, for each owner who objects, saying who and never the words, which
 *  the case gives to whoever may read them (`readPrepared`). It leaves as that owner agrees, and with the case. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const CASE_PREPARATION_ITEMS: readonly [
  ItemKind<CheckVoidCode>,
  ItemKind<NoteTravelsCode>,
  ItemKind<AgreementAskedCode>,
  ItemKind<OwnerObjectsCode>,
] = CASE_PREPARATION_ITEMS_IMPL;
