// The contract of `slice/case-preparation`: a case made ready to be signed. From a draft its project wrote and from the
// record it composes the case document an owner signs, judges every check a publication makes, and says what the owner
// must see and acknowledge first. Where all of it passes and the owner says so, the case is recorded: its text and what
// it rests on, checked and held, unsigned, for as long as the project chooses. Here too are the level at which each
// member is credited in a case, what a document travels as in it, and what of a person is covered there.
//
// Every check before a signature has its one home here, so what an owner is told beforehand is what signing asks again
// (`recheck`, `lastLook`). Nothing here signs, publishes or makes anything public. The words of a case are
// `slice/case-drafts`', which this package fills the one slot of; the form of a case and the checks anybody can run on
// it are `slice/case-document`'s; the ceremony is `slice/case-signing`'s. It lives in a project's scope, so every act
// and read names the project, and the handle holds none.
//
// A prepared case is working material. It is told to members who have joined its project; to everyone else, an
// administrator who has not joined included, a draft, a prepared case, a check and a project answer as ones that do not
// exist. One person outside a project may be told that some project is making a case, and never which: a member whose own
// account, whose word for a document or whose method note it would carry.
//
// A case is composed under the sight of the owner who prepares it. What they may not see is never put in it, and never
// passed over in silence: the finding that rests on it is named to them as one they cannot publish.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { RedactRefusal } from "@civicsmith/found-redaction";
import type { Acquiring } from "@civicsmith/intake-acquisition";
import type { Capturing, DocumentNotInUse, ReceivedLetter, RestingReader } from "@civicsmith/intake-capture";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Shown, Sources } from "@civicsmith/intake-sources";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  OwnMatterReader,
  PositionReader,
  StakeReader,
} from "@civicsmith/kernel-authority";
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
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { ProjectReader, TeamReader } from "@civicsmith/kernel-record";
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
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
  RangeMalformed,
} from "@civicsmith/kernel-store";
import type { Axis, Bar, CreditLevel, FrozenStrength } from "@civicsmith/slice-basis";
import type { Bias, DebtStands } from "@civicsmith/slice-bias";
import type {
  AcceptedWork,
  CaseDay,
  CaseDetermination,
  CaseDocument,
  CaseMoment,
  CaseOutcome,
  CaseTooLarge,
  CheckFault,
  Credit,
  DocumentCheck,
  FindingRole,
  HomeDetail,
  HourToldBy,
  HowTheyKnow,
  MachineDraft,
  OutwardAct,
  RecordCheck,
  RiskTier,
  ShownBy,
  ShownGenuine,
} from "@civicsmith/slice-case-document";
import type {
  CaseDraftId,
  CaseDrafts,
  CoverReader,
  DemandKindReader,
  DraftAside,
  DraftPublished,
  DraftStands,
  DraftUnknown,
  EntryKey,
  EvidencePart,
  MissingToldTo,
} from "@civicsmith/slice-case-drafts";
import type {
  Contents,
  CopyUnmade,
  CoveredCopy,
  CoverRefused,
  CoverUnmade,
  ObservationId,
  PieceNamed,
  PrintedDetails,
  ToCover,
} from "@civicsmith/slice-content";
import type { CandidateId, Contradictions, ToDisclose } from "@civicsmith/slice-contradiction";
import type { Docket } from "@civicsmith/slice-docket";
import type { ImportedFindingRef, Importing } from "@civicsmith/slice-import";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { Looks } from "@civicsmith/slice-looks";
import type { Network, WeeksToOpen } from "@civicsmith/slice-network";
import type { LookAgain, OpenedTo, Projects } from "@civicsmith/slice-projects";
import type { PublicRead } from "@civicsmith/slice-public-read";
import type { EditionRef, EditionUnknown, OwedFile, Publication } from "@civicsmith/slice-publication";
import type { Registers } from "@civicsmith/slice-registers";
import type { Understanding } from "@civicsmith/slice-understanding";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Standards } from "@civicsmith/substrate-standards";
import type { Ties } from "@civicsmith/substrate-ties";
import type { Time } from "@civicsmith/substrate-time";
import { CHECK_VOIDS as CHECK_VOIDSImpl, UNREAD_AS as UNREAD_ASImpl, WANTED_AS as WANTED_ASImpl } from "./src/codes.ts";
import {
  acknowledgeForCase as acknowledgeForCaseImpl,
  askForCredits as askForCreditsImpl,
  CASE_PREPARATION_PACKAGE as CASE_PREPARATION_PACKAGEImpl,
  checkCase as checkCaseImpl,
  checkHomeDetails as checkHomeDetailsImpl,
  chooseCredit as chooseCreditImpl,
  creditAsked as creditAskedImpl,
  credits as creditsImpl,
  endHold as endHoldImpl,
  expungeFromPreparation as expungeFromPreparationImpl,
  expungeMyCredit as expungeMyCreditImpl,
  homeDetails as homeDetailsImpl,
  leaveOutOfCase as leaveOutOfCaseImpl,
  leaveVisible as leaveVisibleImpl,
  prepareCase as prepareCaseImpl,
  preparedCases as preparedCasesImpl,
  readPrepared as readPreparedImpl,
  readyEvidence as readyEvidenceImpl,
  sayHowTheyKnow as sayHowTheyKnowImpl,
} from "./src/declare.ts";
import {
  heldFindings as heldFindingsImpl,
  heldMovedAfter as heldMovedAfterImpl,
  heldStateOf as heldStateOfImpl,
  preparationsExpungedUnderHold as preparationsExpungedUnderHoldImpl,
  preparationsResting as preparationsRestingImpl,
  preparedCaseSeen as preparedCaseSeenImpl,
  registerDeterminations as registerDeterminationsImpl,
  registerOutwardActs as registerOutwardActsImpl,
} from "./src/held.ts";
import { PREPARATION_ID as PREPARATION_IDImpl } from "./src/ids.ts";
import { CASE_PREPARATION_ITEMS as CASE_PREPARATION_ITEMSImpl } from "./src/items.ts";
import {
  CASE_PREPARATION_PAGE_MAX as CASE_PREPARATION_PAGE_MAXImpl,
  CASE_PREPARATION_TEXT_MAX as CASE_PREPARATION_TEXT_MAXImpl,
  PARTS_AT_ONCE as PARTS_AT_ONCEImpl,
  READY_AT_ONCE as READY_AT_ONCEImpl,
} from "./src/limits.ts";
import { CASE_PREPARATION_READINGS as CASE_PREPARATION_READINGSImpl } from "./src/readings.ts";
import {
  lastLook as lastLookImpl,
  preparedFor as preparedForImpl,
  preparedWasPublished as preparedWasPublishedImpl,
  readOwedFile as readOwedFileImpl,
  recheck as recheckImpl,
} from "./src/signing.ts";
import { startCasePreparation as startCasePreparationImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. The checks that were made, with what each pinned, the levels members chose, what members decided to cover
 *  in a document or to leave visible, and what owners acknowledged are exported. The text of a case not signed never is: it is made again from the record. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_PREPARATION_PACKAGE: PackageDeclaration<ProjectScope> = CASE_PREPARATION_PACKAGEImpl;
/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_PREPARATION_READINGS: OwnerReadings = CASE_PREPARATION_READINGSImpl;

/** A prepared case's id kind: prefix `PREP`, opaque and with no slug. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const PREPARATION_ID: IdKind<"PREP"> = PREPARATION_IDImpl;
/** A prepared case's id, which is also its check's: the two are recorded by one act and there is never one without the
 *  other. Preparing again gives another. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
export type PreparationId = Id<"PREP">;

/** The handle of this package, given by the composition root to the packages that sign a case or rest on a held one. */
export type Preparing = Branded<object, "Preparing">;

/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler
 *  and items, bound with `CASE_PREPARATION_ITEMS`; the handles of the packages a case is composed from; authority's
 *  readers, the stake a project declares among them; a project's owners; the cover the roster has of a member; the
 *  team's slug; the team's jurisdiction, by whose calendar and zone the days of the world are read (a period of a
 *  calculation, an event's day, a meeting's); the kinds of lawful demand; the clock and the randomness; and the
 *  scheduler's own context, admitted by the composition root once the whole Durable Object is started, by which where a
 *  prepared case stands is judged alike whoever asks, and nobody is told anything read by it but that. The day an
 *  unnamed source's material came in, and every time cut to a day for its sake, is never read in that zone: it is by
 *  UTC (`dayOf` of `slice/case-document`). */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type CasePreparationStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly caseDrafts: CaseDrafts;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly docket: Docket;
  readonly projects: Projects;
  readonly inquiries: Inquiries;
  readonly understanding: Understanding;
  readonly contradictions: Contradictions;
  readonly importing: Importing;
  readonly registers: Registers;
  readonly network: Network;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly fetching: Fetching;
  readonly safety: FileSafety;
  readonly acquiring: Acquiring;
  readonly sources: Sources;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly ties: Ties;
  readonly time: Time;
  readonly money: Money;
  readonly analysis: Analysis;
  readonly norms: Norms;
  readonly standards: Standards;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly counselMatter: CounselMatterReader;
  readonly ownMatter: OwnMatterReader;
  readonly everyProject: EveryProjectReader;
  readonly owners: ProjectReader;
  readonly stake: StakeReader;
  readonly cover: CoverReader;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; gives `slice/case-drafts` its composer (`registerDraftComposer`), by which a review
 *  copy shows the evidence of a draft and what is missing from it, and `slice/docket` what a case signed today would
 *  have to disclose (`registerLateDisclosures`, in the codes of `LateDisclosureCode`); tells the log of looks who may see
 *  one made at a ratification (`registerAuthority`), who may see the draft it was made for; registers its producer of items
 *  and its one consumer; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup.
 *
 *  The composer judges by the same checks as `checkCase`, all of them. It gives each thing wanted as the check it would
 *  fail (`WANTED_AS`, `UNREAD_AS`), and each fault and want with who may be told it (`told`). A member who has not said how they
 *  would be named is credited to the team in a copy, which names nobody, and the case is said to lack it.
 *
 *  The consumer, `prepared-cases`, reads what moved in the packages a prepared case rests on, records for good that a
 *  check is void and why, and clears the text of every case that was replaced, ended, published or can no longer be
 *  shown. Where a document or a question a case quotes was expunged, that text is cleared at its next run, and until
 *  then no read here gives it. It keeps a position in each feed, moves it only after the cases are dealt with, takes a
 *  bounded batch a firing, and wants no wake while nothing has moved. Whether a check stands is judged at every read
 *  too, so none waits for it. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
export const startCasePreparation: (
  start: CasePreparationStart,
) => Outcome<
  Preparing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCasePreparationImpl;

/** The bounds, in characters: a reason, and a name a member would appear under. */
export const CASE_PREPARATION_TEXT_MAX: { readonly reason: 2000; readonly name: 200 } = CASE_PREPARATION_TEXT_MAXImpl;
/** A text is blank, longer than its bound, on more than one line where it is a name, or not one that can be kept as it
 *  stands; or it holds a telephone number or a street address, whoever's it is, since words don't show whose. It is
 *  never cut. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type TextMalformed = "text_malformed";
/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const CASE_PREPARATION_PAGE_MAX: 200 = CASE_PREPARATION_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more
 *  follows. */
export type PreparationPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position given is not one the read gave. */
export type PositionMalformed = "position_malformed";

/** Which draft, in which project, as an op is given it. */
export type DraftNamed = { readonly project: string; readonly draft: string };
/** What a refusal of an owner's act on a draft begins with. A project of which the caller is no owner refuses them as
 *  such only where they have joined it. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
type OwnerRefused = ArgumentsMalformed | NotASession | DraftUnknown | NotAnOwner;

// ---- how a member is credited ----

/** What a member is credited for in a case: an observation they wrote; their word for a document that came off the
 *  record; preparing and publishing the case; or everything else of theirs the case shows, such as a capture they made,
 *  a set of reasons they asserted, a comment, a reading of what was left out, another team's finding they accepted, a
 *  determination they made or an outcome they carried. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
export type CreditedFor =
  { readonly observation: ObservationId } | { readonly attested: Id<string> } | "publishing" | "everything_else";

/** How a member would be named: credited to the team or to the project, which names nobody; by their cover, as the
 *  team's roster has it when they choose; or by name, which is their handle as the record has it. The act takes the
 *  level alone: no name is typed, and a legal name is never asked for. A cover is words an administrator gave or the
 *  member chose as they joined, and nothing can tell that they are no legal name, so the screen shows a member theirs
 *  before they choose it, and says that it is never to be one and would be published as it stands. */
// canon:31kwke — Attribution level
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
export type CreditChosen = { readonly level: CreditLevel };

/** One thing a member is credited for in a case being made: what; whether it is the caller's own; the level in force for
 *  this edition and since when, `null` for none; the level they chose for the last published edition, for a screen to
 *  show them, `null` for none; and when its member was asked for this edition, `null` for not yet.
 *
 *  **What is in force** is what its member chose for this edition. Until they do, it is what the last published edition
 *  of the same case showed for the very same observation, or for that member's word for the very same document, and
 *  `kept` is that edition's number: the same level, under the same cover or handle, whether or not they have since left
 *  the team or changed their cover. It is never kept from an edition before that one, from another case, or for anything
 *  else: not for an observation that edition didn't state, which is where a departed member's can no longer be used,
 *  nor for the publisher's own, which is asked each time. It holds a place and answers nothing: the case waits until
 *  its member has been asked again (the want `credit_asked`), and for no answer.
 *
 *  `last`, like `kept`, tells that an edition is out. So both are `null` in everything told to a member who has not
 *  joined the project, the answer of `chooseCredit` to one who chose by a request included.
 *
 *  The cover or handle they would appear under, and what they chose last, are given to its own member alone and
 *  are `null` to all others. Nothing here says who they are: not that they have left the team, by which a colleague
 *  could name them, and not that two of these are one member's. For an
 *  observation or a word for a document, one with no level in force holds back whatever rests on it, and so does the
 *  publisher's own. For everything else, a member who chose nothing is credited to the team. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:9xr2xx — Choose how I am named for my observation in a case
export type CreditShown = {
  readonly for: CreditedFor;
  readonly mine: boolean;
  readonly chosen: {
    readonly level: CreditLevel;
    readonly name: string | null;
    readonly at: Instant;
    readonly kept: number | null;
  } | null;
  readonly last: CreditLevel | null;
  readonly asked: Instant | null;
};

/** Takes a draft, a position (or `null`) and a limit, and answers what the case it would make credits members for: each
 *  observation and each member's word for a document its findings reach and the caller may see, the publisher's own, and
 *  the caller's everything else. `withheld` says that it reaches some the caller may not see. Admitted to a session of a
 *  member who has joined the project. */
// canon:1xppq4 — Case
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const credits: Op<
  DraftNamed & { readonly after: string | null; readonly limit: number },
  { readonly credits: PreparationPage<CreditShown>; readonly withheld: boolean },
  ArgumentsMalformed | NotASession | DraftUnknown | PositionMalformed,
  "look"
> = creditsImpl;

/** The id of a request put to a member, opaque. It alone finds what was asked: it tells no project, and two of them do
 *  not tell whether they come from one. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type CreditAskId = Branded<string, "CreditAskId">;
/** Takes a draft, and asks how they would be named the member behind each observation, and each word for a document,
 *  that its case would carry, that the caller may see, and for which no level was chosen for this edition; one whose
 *  level is kept from the last edition is asked too, before the case can be prepared, and it stands meanwhile. It
 *  answers how many of these it asked for now, and in `withheld` whether the case reaches some the caller may not see,
 *  for which nobody is asked: an owner who sees them asks. One already asked for is not asked again. It counts
 *  contributions and never members. One whose author has left the team counts and stands as asked like any other, so
 *  that no answer tells it; an owner to whom no answer comes does without that evidence.
 *
 *  It tells a member who has not joined the project that a case some project has not published would carry what they
 *  wrote, and nothing else: neither which project, nor who asks, nor what the case is about, nor that an earlier
 *  edition is out. The screen says so before the owner asks. Admitted to a session of an owner. Rung: reversible. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const askForCredits: Op<
  DraftNamed,
  { readonly asked: number; readonly withheld: boolean },
  OwnerRefused | DraftPublished | DraftAside,
  "authored"
> = askForCreditsImpl;

/** No request of that id was put to the caller. */
export type AskUnknown = "ask_unknown";
/** Takes a request put to the caller, and answers what it asks: what they would be credited for, when they were asked,
 *  their choice in force, and whether it can still be made, which ends only when the case is published. That the case
 *  came to carry what they wrote no more is not told to one who has not joined the project; nor is it that a level is
 *  kept from an edition published, which would tell them which case this is: `chosen` is then `null`, and the screen
 *  says to everyone it asks that a level the last edition of the same case showed stands until they answer. Admitted to
 *  a session of the member asked, who need not have joined it, and is told nothing more of it. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const creditAsked: Op<
  { readonly ask: string },
  { readonly for: CreditedFor; readonly at: Instant; readonly chosen: CreditShown["chosen"]; readonly open: boolean },
  ArgumentsMalformed | NotASession | AskUnknown,
  "look"
> = creditAskedImpl;

/** A contribution as the caller names their own: by the request put to them, or by a draft that would carry it. */
export type MyContribution =
  | { readonly ask: string }
  | {
      readonly project: string;
      readonly draft: string;
      readonly for: { readonly observation: string } | { readonly attested: string } | "publishing" | "everything_else";
    };

/** The caller did not write the observation, nor give their word for the document: how a member is named is that
 *  member's alone to choose, and no owner or administrator chooses for them. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type NotYourContribution = "not_your_contribution";
/** The case would carry no such thing, or the caller may not see it. */
export type NotInTheCase = "not_in_the_case";
/** They chose their cover, and the roster holds none for them. */
export type CoverAbsent = "cover_absent";

/** Takes what the caller is credited for, how they would be named, and why, and records it as in force for the edition
 *  that draft stands for, answering it, with nothing of an edition before to one who has not joined the project
 *  (`CreditShown`). It becomes permanent when the edition is published, which the screen says in a
 *  full dialog; until then it may be chosen again, and a case already prepared with the other level is void. The reason
 *  stays inside the team, and no read gives it. The next edition asks again (`askForCredits`), and until its member
 *  answers keeps this level for the very same observation or word for a document, as `CreditShown` says; one with no
 *  level in force is not used. A level of `team` or `project` lowers what an observation counts for: it then counts
 *  only beside an independent leg. The screen says that too. A choice made by a request is taken whether or not the case
 *  still carries the thing, and is refused only once it is published. Admitted to a session of the member whose
 *  contribution it is; `publishing` to an owner. Rung: reasoned. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:qf5gjf — What an observation counts for follows the level of attribution chosen
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export const chooseCredit: Op<
  { readonly on: MyContribution; readonly credit: CreditChosen; readonly reason: string },
  CreditShown,
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | AskUnknown
  | NotAnOwner
  | NotInTheCase
  | NotYourContribution
  | CoverAbsent
  | DraftPublished
  | TextMalformed,
  "authored"
> = chooseCreditImpl;

// ---- making the evidence ready ----

/** What a case could not show of a document's capture: a timestamp, or an archive's copy, the second only of a document
 *  that came from an address. Either one lacking is enough for the case to mark the document "self-attested only". It
 *  is one of which none is held, or none that this case could show, and which of the two is never said: that a
 *  timestamp may not be shown would tell that somebody gave the document. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export type Lacking = "timestamp" | "archive_save";

/** What came of asking a page's reused parts again, for one draft: a stylesheet, a font or an icon that a captured page
 *  names and an earlier capture's copy stood in for (`intake/capture`'s `PagePart.reused`), each fetched again from its
 *  own address. How many came back the `same`, by digest; `changed`; could not be had (`notHad`), the source or the
 *  way to it failing; and were not tried (`notTried`), with why each was not: the act's bound was reached, the source's
 *  host was held back by our own pacing, or the part has no address that may be asked. When the last was asked. None of
 *  it changes the page, its grade or the case, or stops anything: the part is evidence as it was held. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
export type PartsAgain = {
  readonly same: number;
  readonly changed: number;
  readonly notHad: number;
  readonly notTried: Readonly<Record<PartNotTried, number>>;
  readonly at: Instant;
};
/** Why a page's reused part was not asked for again. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
export type PartNotTried = "bound" | "held_back" | "no_address";
/** The most reused parts one act asks for again. Those past it are recorded as not tried. */
export const PARTS_AT_ONCE: 40 = PARTS_AT_ONCEImpl;

/** What came of making one document ready: what the case still could not show of its capture after asking again;
 *  whether a timestamp of it `waits` to be asked for after a day has ended, which is not said why; and what came of
 *  its reused parts, `null` for what is no page or has none. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export type MadeReady = {
  readonly document: Id<string>;
  readonly lacking: readonly Lacking[];
  readonly waits: boolean;
  readonly parts: PartsAgain | null;
};
/** The most documents one act asks for, since each is a request to an outside service. */
export const READY_AT_ONCE: 10 = READY_AT_ONCEImpl;
/** Takes a draft and a position to begin after (or `null`), and asks again, for each document its relied-on findings
 *  rest on that the caller may see, for whatever the case could not show of its capture: a timestamp, though an earlier
 *  one is held that this case may not show; and an archive's copy only where the member who captured it, or the team, had
 *  asked for one, since asking tells an archive of the address. One nobody asked for is lacking all the same, and is
 *  acknowledged. It answers what came of each; as `next`, where to go on, `null` at the end; and in `withheld` whether
 *  the findings rest on some the caller may not see, for which nothing is asked.
 *
 *  A timestamp is asked for at once, but where it would tell the hour: for material from an unnamed source; and for every
 *  document of a case in which such material came in on this very day, by UTC. There it is owed, to be asked for after
 *  the day has ended, and `waits`. So nothing asked here is a cause of `hour_told`, unless such material comes in later
 *  that same day, when it can be left out (`leaveOutOfCase`).
 *
 *  Of a document whose copy travels and not its own file, the timestamp a case can show is one over the sealed
 *  fingerprint the case states (`slice/content`'s `originalSeal`), and that is what is asked for: over
 *  `slice/case-document`'s `sealedOriginal`, by `intake/fetch`'s `timestampMade`. The one the team holds over the file
 *  itself gives its digest, from which what the copy leaves out can be found by trying, so it is kept and not shown, and
 *  is lacking here like one never asked for. It is later than that one, and shows that the team had the file by then. A
 *  member's signed account is shown of such a document only where it is over that fingerprint too.
 *
 *  It also fetches again each part of a page that an earlier capture's copy stood in for, from the part's own address,
 *  and records what came (`PartsAgain`), each asking as a look in the log, under the authority of a ratification, seen by
 *  who may see the draft. One not tried writes no look. One that came is not asked again for this draft; one that was
 *  not tried or could not be had is, at the next act.
 *
 *  A service that fails refuses nothing: a document that stays without is acknowledged (`acknowledgeForCase`). Admitted
 *  to a session of a member who has joined the project and holds contribute. Rung: reversible; its effect is outside the
 *  team. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readyEvidence: Op<
  DraftNamed & { readonly after: string | null },
  { readonly made: readonly MadeReady[]; readonly next: string | null; readonly withheld: boolean },
  ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing | DraftPublished | DraftAside | PositionMalformed,
  "authored"
> = readyEvidenceImpl;

/** What an owner may leave out of a case with an unnamed source, of one document: its timestamps dated on a day such
 *  material came in; the address of its archived copy; or the signed accounts of its capture. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type LeavesOut = "timestamp" | "archived_copy" | "signed_accounts";
/** No unnamed source is behind anything in the case; or the timestamp or the address named would not tell the hour. It
 *  is not left out: nothing goes unsaid in a case for another reason. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type TellsNoHour = "tells_no_hour";
/** Takes a draft, a document of its case and what of it would tell the hour an unnamed source's material came in, and
 *  leaves that out of the case whole, or puts it back, answering how it stands. It is never cut or changed. The record
 *  keeps it, and it holds for this draft. Whether a signed account tells the hour only a reader can judge, so any is
 *  taken; a member may sign another instead. Without its timestamp a document reads as one that lacks it, so that a later
 *  one is asked for (`readyEvidence`) or the want of one is acknowledged. The case doesn't say that something was left
 *  out. Admitted to a session of an owner. Rung: reversible. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const leaveOutOfCase: Op<
  DraftNamed & { readonly document: string; readonly what: LeavesOut; readonly leftOut: boolean },
  { readonly document: Id<string>; readonly what: LeavesOut; readonly leftOut: boolean },
  OwnerRefused | DraftPublished | DraftAside | NotInTheCase | TellsNoHour,
  "authored"
> = leaveOutOfCaseImpl;

/** The case withholds the source of no such document or observation. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export type SourceNotWithheld = "source_not_withheld";
/** Takes a draft, a document or an observation of its case whose source it withholds, and how that source knows, and
 *  records it as what the case says, answering how it stands. It holds for this draft, and a later one takes its place;
 *  a case already prepared with the other is void. The words are the owner's, who first asks whoever knows the source,
 *  and must not tell who the source is, which only a reader can judge: `checkCase` lists them to be read. The rest of
 *  what a reader is told of such a source is stated from the record: why the name is withheld, who vouches, at the
 *  level that member chose, and whether anything independent supports it. Admitted to a session of an owner. Rung:
 *  reversible. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export const sayHowTheyKnow: Op<
  DraftNamed & { readonly material: string; readonly knows: HowTheyKnow },
  { readonly material: Id<string>; readonly knows: HowTheyKnow },
  OwnerRefused | DraftPublished | DraftAside | NotInTheCase | SourceNotWithheld | TextMalformed,
  "authored"
> = sayHowTheyKnowImpl;

// ---- what of a person a document tells ----

/** How something found in a document stands in a case: `covered`, which it is unless a member says otherwise;
 *  `not_personal`, as a member said of an office's or an organization's address or number, or of words that only look like
 *  one, so that it stays; or left visible, though a person's, with why, by whom and when. The case states the reason, and
 *  not who gave it. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type DetailStands =
  | { readonly as: "covered" }
  | { readonly as: "not_personal" }
  | { readonly as: "left_visible"; readonly reason: string; readonly by: Actor; readonly at: Instant };

/** What of a person was found in one document of a case, and what the case does with it: each address and number found,
 *  by its key, with its words, the places it stands and how it stands in this case; what members marked besides, since
 *  finding them misses some; where the document shows words nobody and nothing read, which the member must look at;
 *  whether streets could be looked for at all; why the document could not be looked through, `null` where it was; who last checked it for this draft and when, `null` where nobody has as it
 *  stands; and the copy that would travel, `null` where nothing is covered or none could be made, and why. `shown` is
 *  given back with an act on it. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type HomeDetailsShown = {
  readonly document: Id<string>;
  readonly shown: AsShown;
  readonly found: readonly (AsData<PrintedDetails["details"][number]> & { readonly inTheCase: DetailStands })[];
  readonly marked: readonly ToCover[];
  readonly unread: AsData<PrintedDetails["unread"]>;
  readonly readsStreets: boolean;
  readonly notLookedThrough: AsData<RedactRefusal["detail"]> | null;
  readonly checked: { readonly by: Actor; readonly at: Instant } | null;
  readonly copy: AsData<CoveredCopy> | null;
  readonly cannot: AsData<CoverUnmade> | null;
};
/** Takes a draft and a document that its case would carry, or that an archive it would carry holds, and answers what of a
 *  person was found in it and how it stands. A photo's people are its marks' (`slice/content`'s `photoMarks`), and an
 *  observation is its author's own words: neither is a document here. Admitted to a session of a member who has joined
 *  the project and may see the document. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const homeDetails: Op<
  DraftNamed & { readonly document: string },
  HomeDetailsShown,
  ArgumentsMalformed | NotASession | DraftUnknown | NotInTheCase | DocumentNotInUse | FilesUnavailable,
  "look"
> = homeDetailsImpl;
/** A key given names nothing found in the document, or a mark is no place in it. */
export type DetailUnknown = "detail_unknown";
/** What is asked to stay visible is a person's telephone number, which is always covered. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type NumberStaysCovered = "number_stays_covered";
/** Something found that is to be covered has no place that takes it out, being read by a machine in a picture or standing
 *  in a web page's menus, and no member marked an area there. It is marked, or said to be no person's, or left visible;
 *  or the finding does without the document. */
export type DetailUnplaced = "detail_unplaced";
/** Takes a draft, a document of its case as it was shown, which of what was found is no person's, and every place to be
 *  covered that was not found, and records that this member looked through the document, making the copy in which all
 *  the rest is covered; and answers how it stands. A document that nobody checked holds the case back
 *  (`home_details_check`), one in which nothing was found included, since finding them misses some. What a check says takes
 *  the place of the check before it, but for what was left visible, which stays so. A document that could not be looked
 *  through, being too large or of a kind no copy is made of, is checked by a member who opened it and found nothing to
 *  cover: it then travels as it is, and a mark in it is refused. It holds for this draft, and a next
 *  edition's is asked anew; a case already prepared with another copy is void. The document is not changed, and what one
 *  project covers in it is told to no other. Admitted to a session of a member who has joined the project and holds
 *  contribute. Rung: reversible. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:343836 — A write over a stale base is never silently applied
export const checkHomeDetails: Op<
  DraftNamed & {
    readonly document: string;
    readonly shown: string;
    readonly notPersonal: readonly string[];
    readonly marked: readonly ToCover[];
  },
  HomeDetailsShown,
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | CapabilityMissing
  | DraftPublished
  | DraftAside
  | NotInTheCase
  | DocumentNotInUse
  | ShownMoved
  | DetailUnknown
  | DetailUnplaced
  | CoverRefused
  | FilesUnavailable,
  "authored"
> = checkHomeDetailsImpl;
/** Takes a draft, a document of its case as it was shown, something found in it that is a person's, and why it is to stay
 *  visible, such as that whether an official lives in the district is the question; or `null` to cover it again; and
 *  records it, making the copy anew, and answers how it stands. Everywhere it stands in the document it then does. The
 *  case says that a person's home address is left visible there, and gives this reason word for word, which the
 *  screen says; so the reason must not repeat it. It is permanent once the edition is published. What was marked by hand
 *  is left visible by marking it no more, and saying why here, by the place marked. A telephone number is refused, since
 *  none is published. Admitted to a session of a member who has joined the project and holds contribute. Rung:
 *  reasoned. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const leaveVisible: Op<
  DraftNamed & {
    readonly document: string;
    readonly shown: string;
    readonly detail: { readonly found: string } | { readonly marked: ToCover };
    readonly reason: string | null;
  },
  HomeDetailsShown,
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | CapabilityMissing
  | DraftPublished
  | DraftAside
  | NotInTheCase
  | DocumentNotInUse
  | ShownMoved
  | DetailUnknown
  | NumberStaysCovered
  | DetailUnplaced
  | CoverRefused
  | FilesUnavailable
  | TextMalformed,
  "authored"
> = leaveVisibleImpl;

// ---- what an owner acknowledges ----

/** How something stood when it was read, opaque: given back with the act that acknowledges it, so that nobody
 *  acknowledges other than they were shown. */
// canon:343836 — A write over a stale base is never silently applied
export type AsShown = Branded<string, "AsShown">;
/** It stands otherwise than it was shown, or is there no more. Nothing is written: `checkCase` is read again. */
// canon:343836 — A write over a stale base is never silently applied
export type ShownMoved = "shown_moved";
/** Nobody asked again for what confirms the document's capture since this draft came to rest on it: it is asked for first
 *  (`readyEvidence`), and acknowledged only if it is still missing. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type NotAskedAgain = "not_asked_again";

/** Which owner acknowledged something, and when. */
// canon:kz6rn4 — The disclosure is stated and attributed
export type Acknowledged = { readonly by: Actor; readonly at: Instant };
/** Takes one thing the case may carry only where an owner says that they know of it, as `checkCase` showed it, and
 *  records that this owner acknowledged it, and when:
 *  - a conflict in the record that bears on a finding, which the case then states with who acknowledged it. The
 *    publisher's words on it, if any, are the draft's;
 *  - a document a relied-on finding rests on of whose capture the case can't show all that would confirm it
 *    (`Lacking`), with why the case relies on it all the same. The case marks it "self-attested only". A capture a
 *    named member made is one like any other. It is taken only once that was asked for again; a timestamp that waits
 *    for a day to end counts as asked, and so does an archive's copy that nobody had asked for (`readyEvidence`);
 *  - in a member's own matter, that nothing in the case as it was shown is about a private person the matter concerns.
 *
 *  It holds for this draft while the thing stands as it was shown, and ends when that moves. Acknowledged again, the
 *  later stands. It is no confirmation of anything, and nothing is acknowledged by default or all at once. Admitted to a
 *  session of an owner. Rung: reasoned for the document, reversible for the others. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:jcf09z — A named member's own capture may still carry a case, with a stated reason
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
export const acknowledgeForCase: Op<
  DraftNamed & {
    readonly shown: string;
    readonly of:
      | { readonly conflict: string; readonly finding: string }
      | { readonly selfAttested: string; readonly reason: string }
      | { readonly ownMatter: true };
  },
  Acknowledged,
  OwnerRefused | DraftPublished | DraftAside | ShownMoved | NotAskedAgain | TextMalformed,
  "authored"
> = acknowledgeForCaseImpl;

// ---- the checks ----

/** Where a fault is, as `slice/case-document` says it. */
type FaultPlace = Omit<CheckFault, "check" | "hour">;
/** One fault: the check, of either kind, and where; for a person named without a recorded basis, or a name that would
 *  tell of a source, that name; what tells the hour, for `hour_told`; and who may be told of it: whoever reads a review
 *  copy, the members who have joined, or the owners alone, where why would tell of a person, a source or a tie. A fault
 *  is stated by its codes and what the case itself holds, and never says who a source or an unnamed member is. Of a
 *  withdrawal that waits, that one waits is all that is said, and never at which document, though the owner may see it.
 *
 *  What is to be done of each thing that tells the hour (`HourToldBy`):
 *  - `timestamp`, `archived_copy`: it is left out (`leaveOutOfCase`), or the finding does without the document;
 *  - `signed_account`: it is left out, or signed anew without the time;
 *  - `older_id`: the material is captured again;
 *  - `no_day`: a member states the day the material came in;
 *  - `receipt_id`: the words it stands in are written again, or the case does without them;
 *  - `draft_words`: they are written again;
 *  - `record_words`: whoever keeps them changes them, or the case does without;
 *  - `instant`, `order`: nothing by a member. Preparing states each such moment by its day and lists the material in the
 *    order of the digests, so one of these is a fault of ours.
 *
 *  In a member's own matter, a person named as a private party, or on their consent alone, is one named without a basis
 *  (`person_without_basis`). */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
export type CaseFault = { readonly told: MissingToldTo } & (
  | ({ readonly check: "withdrawal_waiting"; readonly name: null; readonly hour: null } & {
      readonly [Place in keyof FaultPlace]: null;
    })
  | ({ readonly check: "hour_told"; readonly name: null; readonly hour: HourToldBy } & FaultPlace)
  | ({
      readonly check: Exclude<DocumentCheck | RecordCheck, "withdrawal_waiting" | "hour_told">;
      readonly name: string | null;
      readonly hour: null;
    } & FaultPlace)
);

/** How a conflict in the record stands in a case, one of the four things it says of any: in tension and not yet
 *  resolved; explained, and not yet shown; held irreconcilable by the team; or that the finding rests on a side in
 *  conflict with a record not shown, which is highlighted. It is the last where the owner may not see the other side,
 *  and also where they see it and not every member may. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:cg6zej — Publication ceremony
export type ConflictStated = Exclude<ToDisclose["standing"], "unseen"> | "record_not_shown";

/** What a case can need and not have yet. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Wanted =
  /** An observation, or a member's word for a document, has no level of credit in force: none was chosen for this
   *  edition, and none is kept from the last (`CreditShown`); or the publisher has not said how they would be named.
   *  Whose it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit"; readonly for: Exclude<CreditedFor, "everything_else"> }
  /** The level in force for an observation, or a member's word for a document, is kept from the last edition, and its
   *  member has not been asked again for this one (`askForCredits`). Once asked it is wanted no more, whether or not
   *  they answer. Whose it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit_asked"; readonly for: Exclude<CreditedFor, "everything_else" | "publishing"> }
  /** A photo, one that only supports a finding included, that no member has checked. */
  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  | { readonly want: "photo_check"; readonly document: Id<string> }
  /** No member looked through the document for a person's home address or telephone number, as it stands, for this case
   *  (`checkHomeDetails`). */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | { readonly want: "home_details_check"; readonly document: Id<string> }
  /** What is to be covered in a document can't be, and why: a member marks the other places where it stands, leaves it
   *  visible with a reason, or the finding does without the document. */
  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  // canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
  | { readonly want: "cover"; readonly document: Id<string>; readonly why: AsData<CoverUnmade> }
  /** The copy of a photo, of a document a member supplied or of one in which something is covered is still being made. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | { readonly want: "copy"; readonly document: Id<string> }
  /** No copy can be made of a photo, whatever finding rests on it, or of a document a member supplied that a relied-on
   *  finding rests on, and why. A photo never travels as its fingerprint for want of a copy: it holds the case back. */
  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
  | { readonly want: "other_material"; readonly document: Id<string>; readonly why: CopyUnmade }
  /** A conflict in the record bears on a finding and no owner has acknowledged it; and what the case would say of it. Of
   *  one whose other side the owner may not see (`unseen`), that and no more is said. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | {
      readonly want: "conflict_acknowledged";
      readonly finding: QuestionId;
      readonly conflict: CandidateId;
      readonly stated: ConflictStated;
      readonly unseen: boolean;
      readonly shown: AsShown;
    }
  /** The case can't show all that would confirm the capture of a document a relied-on finding rests on, `lacking`
   *  saying what it can't, and no owner has said why it relies on it all the same; and when that was last asked for
   *  again for this draft, `null` for never, when it is asked for before it can be acknowledged. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
  | {
      readonly want: "self_attested_acknowledged";
      readonly document: Id<string>;
      readonly lacking: readonly Lacking[];
      readonly askedAgain: Instant | null;
      readonly shown: AsShown;
    }
  /** Parts of a page that a finding rests on were taken from an earlier capture's copy, and nobody asked for them again
   *  for this draft since it came to rest on the page (`readyEvidence`). Whatever came of asking, it is then wanted no
   *  more. */
  // canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
  | { readonly want: "parts_asked_again"; readonly document: Id<string> }
  /** The case withholds the source of this document, and a member who gives their word for it hasn't said whether they
   *  know who the source is (`intake/sources`' `sayKnowsSource`). Which member that is is not said. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "knows_source"; readonly document: Id<string> }
  /** The case withholds the source of this document or observation, and no owner has said how that source knows, or that
   *  it is not safe to say (`sayHowTheyKnow`). */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "how_they_know"; readonly material: Id<string> }
  /** The project is a member's own matter, and its owner has not said, of the case as it stands, that nothing in it is
   *  about a private person the matter concerns. No check can read that in the words, so nothing is published without. */
  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  | { readonly want: "own_matter_stated"; readonly shown: AsShown }
  /** Something missing from another team's finding, or not shown of it, has no words yet from whoever accepted it. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | { readonly want: "acceptance_words"; readonly finding: QuestionId; readonly leg: number }
  /** A finding chosen for the case, or something it rests on, is not one this owner may see; it is named by its entry
   *  in the draft. Another owner who may see it can prepare the case. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  | { readonly want: "in_your_sight"; readonly entry: EntryKey }
  /** A part of the case could not be read from the record, so it cannot be stated, nor stated to be empty. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | { readonly want: "readable"; readonly part: EvidencePart }
  /** The draft holds commentary or narrative, or a sentence framed under a declared bias, which no case carries. */
  // canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  | { readonly want: "factual_only" }
  /** The team has no public address yet, which every case gives as its point of contact. */
  // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
  | { readonly want: "team_address" };

/** Something the case needs and does not have yet, for want of which part of it cannot be stated; and who may be told that
 *  it is wanted. A word for a document, which tells that it came off the record, how a source the case withholds knows,
 *  which tells that somebody unnamed gave it, or whether a member knows them, a conflict, a part out of the owner's
 *  sight, a document nothing confirms and a member's own matter are told to the owners alone; an observation with no
 *  level chosen, or whose member is to be asked again, to the members who have joined at most. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export type CaseWant = {
  readonly told: MissingToldTo;
} & Wanted;

/** The check each thing wanted would fail were the case published without it, by which a review copy lists it. How a
 *  withheld source knows has a check of its own. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const WANTED_AS: Readonly<
  Record<Exclude<CaseWant["want"], "readable" | "how_they_know">, DocumentCheck | RecordCheck> & {
    readonly how_they_know: "withheld_source_unexplained";
  }
> = WANTED_ASImpl;
/** The same for a part that could not be read: the check that holds a case to that part. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:8ghvb1 — Undetermined is a first-class answer
export const UNREAD_AS: Readonly<Record<EvidencePart, DocumentCheck | RecordCheck>> = UNREAD_ASImpl;

/** Something in the case only a reader can judge, where a source is unnamed: whether its words tell the hour or the day
 *  the source's material came in, or who they are; and, of what is said to show their document genuine, whether that is
 *  independent of them and of the team, since the document then keeps its letter and needs nobody's word. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type OnlyAReader =
  | {
      readonly in:
        | "signed_account"
        | "observation"
        | "document_words"
        | "document_title"
        | "how_they_know"
        | "shown_genuine";
      readonly document: Id<string>;
    }
  | { readonly in: "timeline" | "determination"; readonly item: number }
  | { readonly in: "claim"; readonly finding: QuestionId }
  | { readonly in: "case_title" | "searches" };

/** A determination, by its id, or an outcome, by the act that carried it, that waits for what it rests on to be
 *  published. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export type Waiting = { readonly determination: Id<string> } | { readonly carried: string };

/** Something an owner is shown before they prepare and before they sign. None of it refuses the case. */
export type CaseNotice =
  /** The case republishes these documents in full; whether it may, copyright included, is the team's to judge. */
  // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
  | { readonly notice: "republishes"; readonly documents: readonly Id<string>[] }
  /** Something of a person is covered in this document: what; what its copy leaves out besides; whether it may show words
   *  that nobody could read; whether the document's own address, or an archive's copy of it, which the case gives, still
   *  shows the whole to anyone; and whether an edition already published states the document's own fingerprint unsealed,
   *  by which what is covered may be found by trying, which can't be taken back. */
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | {
      readonly notice: "covered";
      readonly document: Id<string>;
      readonly covered: readonly HomeDetail[];
      readonly leftOut: CoveredCopy["leftOut"];
      readonly unread: boolean;
      readonly publicElsewhere: boolean;
      readonly fingerprintPublic: boolean;
    }
  /** A member left a person's home address visible in this document: why, who and when. The case states that and why. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | {
      readonly notice: "left_visible";
      readonly document: Id<string>;
      readonly reason: string;
      readonly by: Actor;
      readonly at: Instant;
    }
  /** What the case would tell of a source, which is permanent once published, and why it may. */
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:f5684r — A consent covers one entry for one audience
  | { readonly notice: "source_shown"; readonly document: Id<string>; readonly shown: readonly AsData<Shown>[] }
  /** What the case states to show an unnamed source's document genuine, and the member who said so, whom the case never
   *  names: whether it is independent of the source, and of whoever brought the document, is the owner's to judge. */
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | {
      readonly notice: "shown_genuine";
      readonly document: Id<string>;
      readonly shown: AsData<ShownGenuine>;
      readonly by: Actor;
    }
  /** A document was fetched signed in, so it may hold a key to that member's session. */
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  | { readonly notice: "fetched_signed_in"; readonly document: Id<string> }
  /** An unnamed source's material came in on this day, by UTC. Published before it ends, the case shows by its own
   *  publishing time that the material was in by then; the owner can publish it the next day. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  | { readonly notice: "came_in_today"; readonly document: Id<string>; readonly day: CaseDay }
  /** An earlier edition of a published case named this source, or carried the timestamp that tells the hour, and
   *  nothing here takes that back. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | { readonly notice: "told_before"; readonly document: Id<string>; readonly at: EditionRef }
  /** An unnamed source's material has no timestamp it can show yet; when one is to be asked for, `null` where none is
   *  owed. The case says that it has none it can show. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | { readonly notice: "no_timestamp_to_show"; readonly document: Id<string>; readonly due: Instant | null }
  /** Something the owner reads for themself, since no check can. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  | { readonly notice: "judge_by_reading"; readonly what: OnlyAReader }
  /** A row of a register holds what may be a person's name. */
  // canon:0pq0q9 — The check covers every place a case names someone
  | { readonly notice: "names_in_a_row"; readonly document: Id<string>; readonly names: readonly string[] }
  /** Something was left out of the case because it would tell the hour (`leaveOutOfCase`). */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  | { readonly notice: "left_out"; readonly document: Id<string>; readonly what: LeavesOut }
  /** A file the case carries was once held by the safety check, and how it was released. */
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | {
      readonly notice: "released_from_hold";
      readonly document: Id<string>;
      readonly releases: readonly AsData<HoldRelease>[];
    }
  /** Material under supporting findings alone travels as its fingerprint, labeled as not included, and why. A photo never
   *  does for want of a copy (`other_material`, `copy`). */
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | {
      readonly notice: "not_included";
      readonly document: Id<string>;
      readonly why: "copy_unmade" | "copy_waiting" | "not_whole";
    }
  /** A conflict in the record that an owner acknowledged and the case states: what it says of it, `record_not_shown`
   *  being highlighted there; whether the other side is one the owner may not see; and who acknowledged it. Beside a
   *  record not shown, only the owner can judge that the publisher's words name neither it nor who holds it. */
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:cg6zej — Publication ceremony
  | {
      readonly notice: "conflict_stated";
      readonly finding: QuestionId;
      readonly conflict: CandidateId;
      readonly stated: ConflictStated;
      readonly unseen: boolean;
      readonly acknowledged: Acknowledged;
    }
  /** One side of a conflict that bore on a finding was found wrong, and it is the finding's own. */
  | { readonly notice: "own_side_found_wrong"; readonly finding: QuestionId; readonly conflict: CandidateId }
  /** Something the finding rests on moved since the project concluded it. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | { readonly notice: "look_again"; readonly finding: QuestionId; readonly lookAgain: AsData<LookAgain> }
  /** The project concluded the finding under another declared bias than the one now in force and hasn't looked again; or
   *  that isn't compared yet, or can't be told. It holds nothing back, and the case says so of the finding. */
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  | {
      readonly notice: "bias_debt";
      readonly finding: QuestionId;
      readonly stands: Extract<DebtStands, "open" | "not_compared" | "undetermined">;
    }
  /** Another team's work the finding rests on: whether it is shown to be theirs, and how many issues flagged on it are
   *  open, each of which the case states. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | {
      readonly notice: "rests_on_another_team";
      readonly finding: QuestionId;
      readonly leg: number;
      readonly shownTheirs: boolean;
      readonly openIssues: number;
    }
  /** A determination on a finding of this case reads undetermined, so the case leaves it out; a member looks at it
   *  again first if it is to stand there. */
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  | { readonly notice: "determination_left_out"; readonly determination: Id<string> }
  /** An outcome a member carried to this case holds no more, so the case leaves it out until whoever carried it
   *  withdraws it or it holds again; by the act that carried it. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  | { readonly notice: "outcome_left_out"; readonly carried: string }
  /** A determination, or an outcome a member carried to this case, rests on a finding checked and held and not yet
   *  published, of this case or another, so this edition leaves it out and the one after its publication may state it;
   *  by the determination's id, or by the act that carried the outcome. Which case that is is not said. */
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  | { readonly notice: "waits_for_publication"; readonly what: Waiting }
  /** The method note of a calculation is published word for word. */
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  | { readonly notice: "method_note"; readonly calculation: Id<"CALC"> }
  /** The project's bar is not set on this axis, or not at all, which the case says. */
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  | { readonly notice: "bar_not_set"; readonly axis: Axis }
  /** Events of the timeline were left out, since no finding rests on what states them; how many. */
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  | { readonly notice: "timeline_left_out"; readonly events: number }
  /** These parts began as the assistant's draft, which the case says. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | { readonly notice: "machine_drafted"; readonly parts: readonly MachineDraft[] }
  /** Members' other contributions are credited to the team, since they chose nothing. */
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  | { readonly notice: "credited_to_the_team"; readonly members: number }
  /** The weeks of work this case would open to the public. */
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  | { readonly notice: "opens_weeks"; readonly weeks: WeeksToOpen };

/** One finding of the case against the project's bar, for its owners: its question, its role, its strength on each axis
 *  as a reader would be shown it, the sources and credits of this case counted, and the axes on which a relied-on one
 *  falls short. No strength is given for the case. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export type FindingWeighed = {
  readonly finding: QuestionId;
  readonly key: string;
  readonly role: FindingRole;
  readonly strength: FrozenStrength;
  readonly below: readonly Axis[];
};

/** One document of the case as its owners are shown it before signing: the grade of its capture, as the case states it,
 *  `null` for an observation; whether the case shows it co-attested, and what it could not show; which owner
 *  acknowledged that and why, `null` where none did; what came of asking its reused parts again, `null` for what is no
 *  page, has none, or was not asked; and the signed accounts of its capture, with whether the case shows each. Whose account one is, is not said here: the case says it only of a member credited by name. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:cg6zej — Publication ceremony
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type DocumentShown = {
  readonly document: Id<string>;
  readonly grade: ReceivedLetter | null;
  readonly coAttested: boolean;
  readonly lacking: readonly Lacking[];
  readonly acknowledged: (Acknowledged & { readonly reason: string }) | null;
  readonly parts: PartsAgain | null;
  readonly accounts: readonly { readonly words: string; readonly at: Instant; readonly inTheCase: boolean }[];
};

/** Someone or some body the case concerns, a vendor its money facts name included, against whom an owner looks for a tie
 *  of their own before saying that they have none undeclared: which, by name; and whether they declared a tie to it,
 *  which the case then discloses at the level they chose. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export type ConcernsShown = { readonly entity: EntityId; readonly name: string; readonly declared: boolean };

/** How a case stood when it was checked, opaque: the draft, every version and state it was composed from, all that was
 *  wanted, shown and to be attested, and the prepared case it would replace, or that there was none. So of two owners who
 *  checked together, or of one act sent twice, the second is refused (`check_moved`) and voids nothing. */
// canon:343836 — A write over a stale base is never silently applied
export type CheckedOver = Branded<string, "CheckedOver">;

/** A case checked: which edition of which case it would be; whether it may be prepared as it stands, but for the
 *  owner's word on their ties; every fault, those of the document in the order `CHECKS` lists them and then those of the
 *  record; everything wanted; everything the owner is shown; each document; each finding against the bar, `bar` being the project's or
 *  `null` for none; whom it concerns; and the prepared case of the same edition that a new one would replace. Nothing is
 *  cut short: what one case may hold bounds it. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:a1ndqv — Pre-flight
export type CaseChecked = {
  readonly over: CheckedOver;
  readonly stands: DraftStands;
  readonly ready: boolean;
  readonly faults: readonly CaseFault[];
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  readonly documents: readonly DocumentShown[];
  readonly bar: Bar | null;
  readonly findings: readonly FindingWeighed[];
  readonly concerns: readonly ConcernsShown[];
  readonly replaces: PreparationId | null;
};

/** Takes a draft and how far the rest of the project's thinking would be opened, composes the case as this owner would
 *  sign it now, runs every check a publication makes, and answers all of it. It writes nothing, draws no id, asks no
 *  outside service and tells nobody, so it can be read as often as wanted. A check that could not be made is a fault or a
 *  want, never passed over: a case is ready only where every check was made and holds. Admitted to a session of an
 *  owner. */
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

// ---- a case prepared, checked and held ----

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

/** Why a check is void. `edition_overtaken` is that another edition of the case was published since, or another edition
 *  it states moved on; `order_moved`, that a court order on what it states began or ended, which says nothing of an
 *  edition. `check_fails` is a check with no cause of its own here, or one whose cause is told to owners alone: a person
 *  named without a basis, a tie, evidence that is not independent. `checkCase` tells an owner which. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type VoidCause =
  /** A later preparation of the same edition took its place; or its draft, as it was named when the case was prepared,
   *  is not the one now named for the edition. */
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  | "replaced"
  /** An owner ended it. */
  | "ended"
  /** Whoever prepared it is an owner no more, or may no longer see all that it rests on. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "preparer_changed"
  /** The project or a finding came to be a counsel matter. */
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  | "counsel_matter"
  /** A finding it pins is at another version, or concluded by the project no longer. */
  | "finding_moved"
  /** What may be published of a source changed, a withdrawal that waits included, or what the case says of how one it
   *  withholds knows. */
  | "source_lapsed"
  /** An acceptance of another team's finding lapsed, or its issues changed. */
  | "acceptance_lapsed"
  /** A photo's marks or a document's copy changed, or a member decided anew what is covered in a document or left visible,
   *  or whether something is a person's. */
  | "copy_lapsed"
  /** A document or a question it states was removed or taken out of use. */
  | "material_removed"
  /** A member chose another level of credit. */
  | "credit_changed"
  | "bar_changed"
  /** The declared bias in force changed. */
  | "lens_changed"
  | "stake_changed"
  /** A conflict in the record came to bear on a finding, or one it states moved. */
  | "conflict_moved"
  /** A calculation it states changed, its method note or a check of it included. */
  | "calculation_changed"
  /** A standard it states is held otherwise now: how its text may be had, or whether it binds the body. */
  | "standard_changed"
  /** A register's row it states changed, went or came back. */
  | "register_changed"
  /** The team's outward acts, or the risk class a member stated, changed. */
  | "actions_changed"
  /** A determination on a finding of the case was made, taken the place of, or came to read undetermined or live; or an
   *  outcome was carried to the case, withdrawn, or came to hold or not to. */
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  | "determination_changed"
  | "edition_overtaken"
  | "order_moved"
  | "check_fails";

/** For each check that needs the record, the causes a held case is void by once that check would fail. Every check a
 *  second judging could refuse has one, so no case that signing would refuse is told as held. The three with none are
 *  judged of the moment and the words the case was prepared with, which don't move: what was searched, which of its
 *  parts began as a machine's draft, and which of its sentences were framed. A want that comes to be is a cause too:
 *  `copy_lapsed` for a photo or a copy, `conflict_moved`, `credit_changed`, `acceptance_lapsed`, `preparer_changed` for
 *  sight, and `check_fails` for the rest; a part that can't be read is `undetermined`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export const CHECK_VOIDS: {
  readonly counsel_matter: readonly ["counsel_matter"];
  readonly finding_moved: readonly ["finding_moved"];
  readonly contradiction_undisclosed: readonly ["conflict_moved"];
  readonly material_not_in_use: readonly ["material_removed"];
  readonly source_not_consented: readonly ["source_lapsed"];
  readonly withheld_source_misstated: readonly ["source_lapsed"];
  readonly self_attested_misstated: readonly ["check_fails"];
  readonly withdrawal_waiting: readonly ["source_lapsed"];
  readonly person_without_basis: readonly ["check_fails"];
  readonly acceptance_lapsed: readonly ["acceptance_lapsed"];
  readonly statement_repeated: readonly ["edition_overtaken"];
  readonly copy_outdated: readonly ["copy_lapsed"];
  readonly home_details_unchecked: readonly ["copy_lapsed"];
  readonly home_detail_told: readonly ["check_fails"];
  readonly unpublished_reference: readonly ["check_fails"];
  readonly independence_misstated: readonly ["check_fails"];
  readonly edition_misstated: readonly ["edition_overtaken", "order_moved"];
  readonly tie_undisclosed: readonly ["check_fails"];
  readonly standard_misstated: readonly ["standard_changed"];
  readonly stake_misstated: readonly ["stake_changed"];
  readonly extract_misstated: readonly ["register_changed"];
  readonly calculation_misstated: readonly ["calculation_changed"];
  readonly actions_misstated: readonly ["actions_changed"];
  readonly determination_misstated: readonly ["determination_changed"];
  readonly outcome_misstated: readonly ["determination_changed"];
  readonly lens_misstated: readonly ["lens_changed"];
  readonly searched_misstated: readonly [];
  readonly machine_drafts_misstated: readonly [];
  readonly framing_carried: readonly [];
} = CHECK_VOIDSImpl;

/** Where a prepared case stands, worked out at each read: `held`, everything it was checked over being as it was, with
 *  no limit of time; `void`, with every cause found, and the findings that moved; `published`, as the edition signed
 *  from it; or `undetermined`, where something it rests on could not be read, which is never `held`. Void is for good:
 *  putting back what changed gives no check back. A change made and undone between two looks voids it too where the
 *  package that owns the thing tells of every change; of one that doesn't, a change is seen only if it stands at a look.
 *  It is a state, and no fault. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldState =
  | { readonly is: "held" }
  | { readonly is: "void"; readonly why: readonly VoidCause[]; readonly findings: readonly QuestionId[] }
  | { readonly is: "published"; readonly as: EditionRef }
  | { readonly is: "undetermined" };

/** A prepared case as it is listed: its id; the draft; the case and the edition it would be; who prepared it and when;
 *  the digest of its text, which a signature would be over; each finding the caller may see, at the version it pins, with
 *  its role; `unseen`, whether the case rests on anything the caller may not see, and no more of it; how far
 *  the project's thinking would be opened; whether the draft's words have changed since, which leaves this text and its
 *  check as they are, and is said so that nobody signs the older words unawares; and where it stands. */
// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PreparedShown = {
  readonly preparation: PreparationId;
  readonly draft: CaseDraftId;
  readonly as: EditionRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly sha256: Sha256Hex;
  readonly findings: readonly {
    readonly finding: QuestionId;
    readonly version: string;
    readonly role: FindingRole;
  }[];
  readonly unseen: boolean;
  readonly opens: OpenedTo;
  readonly draftMoved: boolean;
  readonly state: HeldState;
};

/** Takes a draft, how far the project's thinking would be opened, the check as it was read, and the owner's word that
 *  they have no undeclared tie to anyone it listed, and prepares the case: composes it again and judges it whole again;
 *  and, only where every check passes and nothing is wanted, records the attestation; and then, in one commit, names the
 *  draft as the edition's and records the case and its check, answering them. The case is then checked and held: nothing more is
 *  needed to keep it unsigned, and nothing of it is public.
 *
 *  Whoever prepares is the publisher the text names, so whoever would sign prepares: another owner prepares it again. A
 *  new case's id is drawn at its first preparation and stays the draft's. Preparing again voids the case prepared before
 *  for that edition, from whichever draft, which the owner was shown first (`CaseChecked.replaces`). What was searched,
 *  and when the case was prepared, are fixed here. A call stopped before the end leaves no new prepared case, and the
 *  case held before as it was; a tie it attested is taken up by the next. Admitted to a session of an owner. Rung:
 *  reversible. */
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
/** The project does not exist, or the caller has not joined it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProjectUnknown = "project_unknown";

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
 *  the edition is published, and `null` to a member who may not see all that it rests on (`unseen`); and what an owner is
 *  shown before signing it, `null` to whoever is no owner, or may not see all of it. That is judged over this text as the
 *  record stands at this read, by the same functions as `checkCase`, and not as it stood when the case was prepared: the
 *  weeks it would open, what is to be looked at again, a timestamp that is due and what turns on the day are today's. The
 *  text says what a stranger would read, so a source it withholds is withheld here too. Admitted to a session of a member
 *  who has joined the project. */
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
  },
  ArgumentsMalformed | NotASession | PreparationUnknown,
  "look"
> = readPreparedImpl;

/** The check does not stand, so there is nothing to end. */
export type NotHeld = "not_held";
/** Takes a prepared case and why, and ends its hold: it is void for good, and its text is cleared. The draft stays and
 *  may be prepared again. Admitted to a session of an owner. Rung: reasoned. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const endHold: Op<
  { readonly project: string; readonly preparation: string; readonly reason: string },
  PreparedShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | NotHeld | TextMalformed,
  "authored"
> = endHoldImpl;

// ---- removing what may not be held ----

/** Words held here that no other act takes away: the reasons for how a contribution is credited, and the cover or handle
 *  kept with it, by the contribution and never by its member, `everything_else` being every member's in that draft; an owner's
 *  reason for relying on a document; what was said of how a source knows; why something of a person was left visible in a
 *  document, which is then covered again until a member says why; or why a hold was ended. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type ExpungedPlace =
  | {
      readonly at: "credit";
      readonly draft: string;
      readonly for: { readonly observation: string } | { readonly attested: string } | "publishing" | "everything_else";
    }
  | { readonly at: "acknowledgment"; readonly draft: string; readonly document: string }
  | { readonly at: "how_they_know"; readonly draft: string; readonly material: string }
  | { readonly at: "left_visible"; readonly draft: string; readonly document: string }
  | { readonly at: "hold_ended"; readonly preparation: string };
/** Nothing is held at a place named, or it is one the caller may not see. It is never the answer for a credit whose
 *  contribution the caller may see: that nobody chose there is not told, and it is answered as one removed. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a project, what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground,
 *  by whom and when; and answers how many places it dealt with. A check that stood on a name or words removed is void. A published edition does not change. Under a
 *  litigation hold the confidential ground waits, and the other three go on. The text of a prepared case is no place of
 *  its own: it goes when what it quotes does, or by `endHold`. Admitted to a session of an owner. Rung: terminal; it can
 *  never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromPreparation: Op<
  {
    readonly project: string;
    readonly places: readonly ExpungedPlace[];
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

/** Takes a contribution of the caller's own, the ground and why, and removes for good every reason they gave for how it
 *  is credited and the cover or handle kept with it, as `expungeFromPreparation` does. No level is then in force for it
 *  until they choose again, one kept from an edition published included. Admitted to a session of the member whose
 *  contribution it is, who need be no owner nor have joined the project. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeMyCredit: Op<
  { readonly on: MyContribution; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | AskUnknown
  | NotYourContribution
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeMyCreditImpl;

/** A position in one of this package's feeds, of one project. Positions only increase. */
export type PreparationPosition = Branded<number, "PreparationPosition">;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project, or could not be asked, in order, for the package that
 *  keeps the holds. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const preparationsExpungedUnderHold: (
  preparing: Preparing,
  project: Id<string>,
  after: PreparationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: PreparationPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: PreparationPosition | null;
} = preparationsExpungedUnderHoldImpl;

// ---- for the package that signs ----

/** A prepared case, whole, for the package that signs and publishes it: what is listed of it, with its project; its
 *  text, and the case document that text is. Every text a further signature is over is made from the document. How far
 *  the publisher chose to open the project's thinking is `opens`; what is opened to the public stands in the text, and
 *  opening it to the team is that package's to do. */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
export type PreparedCase = Omit<PreparedShown, "state" | "unseen"> & {
  readonly project: Id<string>;
  readonly text: string;
  readonly document: CaseDocument;
};

/** Takes the handle, the context of an owner's session or of a look made for them while they are away, a project and a
 *  prepared case from outside, and returns it whole while its check is held, or refuses. It is given to the owner who
 *  prepared it and to no other, since the text names them and attests for them. */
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

/** Why a prepared case may not be signed or published now: its check is void or cannot be told, with where it stands;
 *  and what fails or is wanted, where the checks were run again. */
export type RecheckDetail = {
  readonly state?: HeldState;
  readonly faults?: readonly CaseFault[];
  readonly wants?: readonly CaseWant[];
};
/** Takes the handle, the context of the member who prepared it, in their session or for them while they are away, and a
 *  prepared case, and runs every check again over its own text as the record stands now, returning when that was, or
 *  refuses. The same functions judge as in `checkCase`. What is a statement of the moment the case was prepared, or of
 *  the words it was prepared from, is judged as of then: when it was prepared, and what `CHECK_VOIDS` gives no cause for.
 *  That whoever prepared it is an owner still is judged as of now. It writes nothing. A case set to publish later is
 *  judged by this at that time. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:36t8tj — The checks before signing
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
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
 *  or a public record of it, whether whoever prepared it is an owner still, whether a withdrawal waits, whether an acceptance it states lapsed, whether a copy it
 *  states is another now, and whether its check is held. It is asked last, in the turn in which the case becomes public,
 *  so that no withdrawal is outrun. */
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

/** The prepared case carries no such file. */
export type FileNotOwed = "file_not_owed";
/** Takes the handle, the context as `recheck` does, a prepared case, one file the published record says it is owed and a
 *  range, and returns those bytes with the file's whole size, a range past the end cut there; or refuses. Whether the
 *  check is held is judged at every call, right before the bytes are given: a file carried to the published store is
 *  never taken back from it, so none is given once the case can't be published. It is the one
 *  way evidence reaches a case file, and what it gives is what the text states: a document that travels whole, its
 *  extracted text, the copy of a photo, of a document a member supplied or of one with something covered, the last with
 *  its own text (`slice/content`'s `coveredText`), and never its original, a timestamp's token,
 *  an archive, a calculation's inputs and readings, or a workbook's cleaned copy. */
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
    PreparationUnknown | NotHeld | FileNotOwed | RangeMalformed | FileAbsent | FilesUnavailable
  >
> = readOwedFileImpl;

/** Takes the handle, a project, a prepared case and the edition published from it, and closes it: it stands as
 *  `published`, its text is cleared, since the published record holds it, every level of credit in it is permanent, and
 *  the outcomes it states wait for no edition any more (`DeterminationsForCases`).
 *  Called once the edition is in the published record, in any call and again if it was stopped: a second call changes
 *  nothing. A prepared case whose very text is published stands as published whether or not this has run. */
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
 *  joined, or a finding they may not see, it answers none and `false`, as for one that does not exist. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:8ghvb1 — Undetermined is a first-class answer
export const heldFindings: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  question: unknown,
) => { readonly held: readonly HeldFinding[]; readonly untold: boolean } = heldFindingsImpl;
/** Takes the handle, a project and a prepared case, and returns where it stands, `null` for none such. Internal: it
 *  applies no sight, for the package whose record rests on it. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldStateOf: (preparing: Preparing, project: Id<string>, preparation: Id<string>) => HeldState | null =
  heldStateOfImpl;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the prepared
 *  cases there that came to be void or published since, in order: a determination on one then reads undetermined until a
 *  member looks again, or moves to the edition. Internal: it applies no sight. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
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

// ---- for the package that keeps litigation holds ----

/** Takes the handle, the call's context, and a project and a case's id from outside, and returns the case with its
 *  project where an edition of it was prepared there, void or published since included, and the caller has joined the
 *  project; `null` for anything else, alike. A case not yet published can then be held by its id. Whoever has not joined
 *  cannot see it, and holds the project. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const preparedCaseSeen: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  id: unknown,
) => { readonly case: Id<"CASE">; readonly project: Id<string> } | null = preparedCaseSeenImpl;

// ---- for the package that limits documents ----

/** Takes the handle, and returns the reader the composition root gives `intake/capture` (`registerRestingReader`) of what
 *  rests here on documents about to be limited to some projects: each prepared case, still held, of another project than
 *  the ones named whose text states one of them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const preparationsResting: (preparing: Preparing) => RestingReader = preparationsRestingImpl;

// ---- the slots higher packages fill ----

/** What the package that keeps the team's outward acts says of a project for its case: each act the case's record of
 *  actions is to hold, in the case document's own form, none of it confidential, weighed inside or a counsel matter's;
 *  and how much harm a wrong filing on this evidence could do, as a member stated it. `named` gives the record's own id of
 *  each act, by its place, by which a draft's sentence cites it; without it none can be cited. `null` where it cannot be
 *  read. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
export type OutwardActsReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
) => { readonly acts: readonly OutwardAct[]; readonly risk: RiskTier; readonly named?: readonly Id<string>[] } | null;
/** A reader is already registered. */
export type OutwardActsRegistered = "outward_acts_registered";
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, the record of
 *  actions cannot be read, so no case is prepared: one that said the team did nothing might not be true. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerOutwardActs: (
  preparing: Preparing,
  reader: OutwardActsReader,
) => Outcome<true, OutwardActsRegistered> = registerOutwardActsImpl;

/** What shows something of a determination or an outcome, by the record's own ids: a piece of a document, a question,
 *  or a calculation. */
export type RecordEvidence =
  { readonly piece: PieceNamed } | { readonly question: QuestionId } | { readonly calculation: Id<"CALC"> };
/** How this case states what the record holds, given to whoever states a determination in it: what shows something, by
 *  the places of the case, `notCarried` for what it doesn't carry; the key of a question's finding in the case, `null`
 *  where the case has none or has it at another version than the one asked of; another team's finding as the case
 *  states any it accepts, `null` where no acceptance is in force; a member, at the level they chose; and an instant, by
 *  the day alone where the hour would tell of an unnamed source. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type StatedInCase = {
  readonly shownBy: (evidence: readonly RecordEvidence[]) => readonly ShownBy[];
  readonly finding: (question: QuestionId, sha256: Sha256Hex | null) => string | null;
  readonly accepted: (finding: ImportedFindingRef) => AcceptedWork | null;
  readonly credit: (member: Actor) => Credit;
  readonly moment: (at: Instant) => CaseMoment;
};
/** What the package that keeps determinations gives a case.
 *  - `read` takes the call's context, a project, the case being made, `null` for one with no edition yet, its findings
 *    and how the case states things, and answers in the case document's own form: every determination of the project
 *    that the call may see, stands, and rests on one of the findings, or that an outcome names; the outcomes carried to
 *    the case that hold, in the words they were carried in and with nothing else of what is behind them; and, by their
 *    ids, the determinations left out because they read undetermined, the outcomes left out because they hold no more,
 *    and those stated. A cause is given only where a norm was found noncompliant. A determination that rests on any
 *    finding checked and held but not yet published waits: on this case's, since preparing this edition voids that
 *    check; on another's, since nothing of a held case is public. So does an outcome whose breach or cure is such a
 *    determination. Neither is stated, nor is it a fault to leave it out: `waiting` gives each that the call may see,
 *    and it stays carried until an edition states it. It answers `null` where it cannot be read, and says in `unseen`
 *    whether it left out any that the call may not see, which is wanted of the owner as any part out of their sight is.
 *  - `published` takes a project, outcomes it gave as stated and the edition that states them, after which they wait
 *    for none. A second call changes nothing.
 *  - `movedAfter` tells, after a position of its own, whether anything `read` would give of a case has changed, though
 *    it was changed back, and the position to ask from next. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DeterminationsForCases = {
  readonly read: (
    ctx: CallContext,
    project: Id<string>,
    of: { readonly case: Id<"CASE"> | null; readonly findings: readonly QuestionId[] },
    stated: StatedInCase,
  ) => {
    readonly determinations: readonly CaseDetermination[];
    readonly outcomes: readonly CaseOutcome[];
    readonly undetermined: readonly Id<string>[];
    readonly ended: readonly string[];
    readonly waiting: readonly Waiting[];
    readonly carried: readonly string[];
    readonly drafted: readonly MachineDraft[];
    readonly unseen: boolean;
  } | null;
  readonly published: (project: Id<string>, carried: readonly string[], as: EditionRef) => void;
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly case: Id<"CASE"> | null; readonly findings: readonly QuestionId[] },
    after: string | null,
  ) => { readonly moved: boolean; readonly next: string };
};
/** What determinations give is already registered. */
export type DeterminationsRegistered = "determinations_registered";
/** Takes the handle and what `slice/determinations` gives, and registers it; there is one. Until it is, what the team
 *  determined cannot be read, so no case is prepared: one that left a determination out in silence might not be
 *  whole. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerDeterminations: (
  preparing: Preparing,
  given: DeterminationsForCases,
) => Outcome<true, DeterminationsRegistered> = registerDeterminationsImpl;

// ---- what others are told ----

/** What a case already published would have to disclose were it signed today and does not: a calculation it relies on
 *  comes to something else now, an issue was flagged on another team's work it rests on, or a later check found something
 *  missing from that work. Conflicts in the record are the docket's own to ask of. */
// canon:s6dgdk — Checks other parts assign to publication run with these
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type LateDisclosureCode = "calculation_differs" | "issue_flagged" | "gap_found";

/** What an item says to a member asked how they would be named. */
export type CreditAskedCode = "observation_in_a_case" | "word_for_a_document_in_a_case";
/** What an item says of a check that came to be void: why. */
export type CheckVoidCode = Exclude<VoidCause, "replaced" | "ended">;
/** What an item says to whoever wrote a calculation's method note: a case being prepared would publish it as it is. */
export type NoteTravelsCode = "method_note_in_a_case";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A To-do for a member an owner asked how they would be named (`askForCredits`), seen by them alone. It leaves by
 *  `chooseCredit`, and by itself once the case is published; for a member who has joined the project, also once the case
 *  no longer carries what they wrote, which one who has not is never told. It says no more than `creditAsked`.
 *
 *  A Status for a check that came to be void other than by an owner's own act, to the project's owners, seen by who has
 *  joined. It leaves by itself once the edition is prepared again or published. A held case raises nothing: it is a
 *  state and no fault.
 *
 *  A Status for the member who wrote a method note that a prepared case would publish word for word, raised when the case
 *  is prepared, so before it can be signed. One who has not joined the project is told that a case some project has not
 *  published would carry the note, and nothing else, as `askForCredits` tells an author. It leaves by itself once the
 *  case is published; for a member who has joined, also once no case would carry the note. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
export const CASE_PREPARATION_ITEMS: readonly [
  ItemKind<CreditAskedCode>,
  ItemKind<CheckVoidCode>,
  ItemKind<NoteTravelsCode>,
] = CASE_PREPARATION_ITEMSImpl;
