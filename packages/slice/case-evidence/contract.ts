// The contract of `slice/case-evidence`: what the case of a draft rests on, and how each thing in it may be told. It
// says which findings, documents and members' contributions the case would reach; of each document which file travels,
// by which fingerprint it is stated, what may be told of its source, what is covered in it and what confirms its
// capture; at which level each member is credited; and when something was, by the day alone where the hour would tell
// of a source. Here members choose how they are credited and look through a document for a person's home address, and
// owners say what is left out and how a source knows.
//
// It composes no case and judges no check of one: `slice/case-checks` does both, by what is answered here, and
// `slice/case-preparation` keeps the case that was prepared. The words of a draft are `slice/case-drafts`'. It lives in
// a project's scope, so every act and read names the project, and the handle holds none.
//
// One person outside a project may be told that some project is making a case, and never which: a member whose own
// account, or whose word for a document, it would carry. How a member is credited, and whether they know a source, is
// asked of that member and told to no other but as `CreditShown` and `CreditHeld` say.
//
// Rule: who may act. A project and what is in it answer a member who has joined the project; to everyone else, an
// administrator who has not joined included, they answer as ones that do not exist. Whether a caller has joined is
// asked of authority at each call, and once more in the transaction that writes. That a caller is no owner is told to
// one who has joined alone. A member asked how they would be named (`CreditAskId`) is let in to that one contribution,
// and to nothing else.
//
// Rule: withheld first, consent last. Whether the source of a document is withheld is judged before anything of the
// document is stated, since it decides in which form the document stands, in what order the case lists its material,
// and which instants are stated by their day alone. Whether what a case shows of a source has their consent or is
// public, and whether a withdrawal waits (`attributionOf` and `withdrawalsWaiting` of `intake/sources`), is asked again
// last, after everything that waits, in the turn that answers, so that no withdrawal is outrun.
//
// Rule: a thing is named in one way. A document and an observation by their ids, never by a digest, of which two
// documents may have the same; a contribution by its observation, or, for a word for a document, by the id of that
// attestation; a finding by its question, its version and that version's digest; an address or a number found by the
// key `slice/renditions` gives it.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`), what the
// caller needs to mend what they sent: which place given is at fault, from 0 (`place`), and of a text over its limit
// its `size` and the `bound`; and it passes on what a package beneath told as it refused, the bound a passage lies
// `outside` among it. It tells only what the caller sent or may see. That something was withheld from the caller is
// told by no fact.
//
// Rule: whose words. A reason, and how a source knows, stand in this package's own rows and nowhere else: neither an
// item, a feed nor a pin repeats them. Where they were expunged that is said, and never that none was given. The cover
// that a level shows isn't kept here: with the member's handle beside it, a copy of the team's record would pair the
// two. It is the one the roster had as the level was chosen, asked at each read. Where the roster has none of then, as
// in a copy put back without the covers, the level is in force no more, and its member is asked again.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { RedactRefusal } from "@civicsmith/found-redaction";
import type { Attesting } from "@civicsmith/intake-attestations";
import type { Capturing, DocumentNotInUse, ReceivedLetter } from "@civicsmith/intake-capture";
import type { AsData, FileSafety, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { Attribution, Sources, SourceTold } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { Provenance } from "@civicsmith/kernel-provenance";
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
  Transaction,
} from "@civicsmith/kernel-store";
import type { CreditLevel, LegTarget } from "@civicsmith/slice-basis";
import type { FindingRole } from "@civicsmith/slice-case-document";
import type {
  CaseDraftId,
  CaseDrafts,
  DraftAside,
  DraftPublished,
  DraftUnknown,
  EntryKey,
  RuleChosen,
} from "@civicsmith/slice-case-drafts";
import type {
  Attestation,
  AttestationByDay,
  CaseDay,
  CaseMoment,
  Credit,
  EarlierTimestamp,
  HowTheyKnow,
  Material,
  StampedContainer,
} from "@civicsmith/slice-case-facts";
import type { Contents, ObservationId, PieceNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { Chain, QuestionReading } from "@civicsmith/slice-question-reading";
import type { Registers } from "@civicsmith/slice-registers";
import type {
  Carried,
  CoveredCopy,
  CoverRefused,
  CoverUnmade,
  WhereToGet as PlaceToGet,
  PrintedDetails,
  Renditions,
  ToCover,
} from "@civicsmith/slice-renditions";
import type {
  CoverReader,
  DemandKindReader,
  DraftWhole,
  EvidencePart,
  ReviewCopies,
} from "@civicsmith/slice-review-copies";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { BindingResolver, Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations, OccurrenceRead, occurrenceAt, SourceEnded } from "@civicsmith/substrate-obligations";
import type { Ties } from "@civicsmith/substrate-ties";
import type { Time } from "@civicsmith/substrate-time";
import { cannotCarry as cannotCarryImpl } from "./src/cannot-carry.ts";
import {
  askForCredits as askForCreditsImpl,
  CASE_EVIDENCE_PACKAGE as CASE_EVIDENCE_PACKAGEImpl,
  checkHomeDetails as checkHomeDetailsImpl,
  chooseCredit as chooseCreditImpl,
  creditAsked as creditAskedImpl,
  credits as creditsImpl,
  expungeFromEvidence as expungeFromEvidenceImpl,
  expungeMyCredit as expungeMyCreditImpl,
  homeDetails as homeDetailsImpl,
  leaveOutOfCase as leaveOutOfCaseImpl,
  readyEvidence as readyEvidenceImpl,
  sayHowTheyKnow as sayHowTheyKnowImpl,
} from "./src/declare.ts";
import { CASE_EVIDENCE_ITEMS as CASE_EVIDENCE_ITEMSImpl } from "./src/items.ts";
import {
  CASE_PREPARATION_PAGE_MAX as CASE_PREPARATION_PAGE_MAXImpl,
  CASE_PREPARATION_TEXT_MAX as CASE_PREPARATION_TEXT_MAXImpl,
  READY_AT_ONCE as READY_AT_ONCEImpl,
} from "./src/limits.ts";
import { evidenceAlike as evidenceAlikeImpl } from "./src/pins.ts";
import {
  CASE_EVIDENCE_READINGS as CASE_EVIDENCE_READINGSImpl,
  caseEvidenceRebuild as caseEvidenceRebuildImpl,
} from "./src/readings.ts";
import {
  amountsBehind as amountsBehindImpl,
  bytesOf as bytesOfImpl,
  connectionBehind as connectionBehindImpl,
  creditOf as creditOfImpl,
  creditsPublished as creditsPublishedImpl,
  dutyBehind as dutyBehindImpl,
  evidenceExpungedUnderHold as evidenceExpungedUnderHoldImpl,
  evidenceMovedAfter as evidenceMovedAfterImpl,
  evidenceStill as evidenceStillImpl,
  materialBehind as materialBehindImpl,
  materialOf as materialOfImpl,
  momentOf as momentOfImpl,
  reachOf as reachOfImpl,
  registerRuleEvidence as registerRuleEvidenceImpl,
  startCaseEvidence as startCaseEvidenceImpl,
} from "./src/start.ts";

// ---- starting ----

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package declares to the store and to ops: its name, a project's scope, its tables and its dependencies.
 *  The levels members chose and what each published edition showed of them, what members decided to cover in a
 *  document, what is left out, how a source knows, that something was asked for again with the token it
 *  brought, and that something was expunged are exported. The requests put to members, whether they might see a source,
 *  and the secrets by which `AsShown` and `EvidencePins` are made never are. None of its tables is a source's: what an
 *  owner says of how one knows is written to be published, and names nobody. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_EVIDENCE_PACKAGE: PackageDeclaration<ProjectScope> = CASE_EVIDENCE_PACKAGEImpl;

/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_EVIDENCE_READINGS: OwnerReadings = CASE_EVIDENCE_READINGSImpl;

/** The handle of this package, given by the composition root to `slice/case-checks` and `slice/case-preparation`, and
 *  to whoever reads a feed here. */
export type Evidencing = Branded<object, "Evidencing">;

/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler
 *  and items, bound with `CASE_EVIDENCE_ITEMS`; the handles of the packages that hold what a case rests on; the drafts,
 *  read by `draftHeld` for a member outside the project and by the consumer; the reader of every dimension, by which a
 *  derived connection is derived again, and how a table's rows were bound, by which a money fact's document is found
 *  (`bindingResolver` of `substrate/datasets`); authority's readers; the reader of a
 *  member's cover; the team's jurisdiction, by whose calendar a street or a number is found; the kinds of lawful
 *  demand; the clock and the randomness; and the scheduler's own context, by which all that a case reaches is read,
 *  whatever the call may see. The day an unnamed source's material came in is by UTC, never in the team's zone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type CaseEvidenceStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly caseDrafts: CaseDrafts;
  readonly copies: ReviewCopies;
  readonly publication: Publication;
  readonly stances: ProjectStances;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly registers: Registers;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly sources: Sources;
  readonly provenance: Provenance;
  readonly analysis: Analysis;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly ties: Ties;
  readonly time: Time;
  readonly money: Money;
  readonly dimensions: DimensionsReader;
  readonly bindingOf: BindingResolver;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly cover: CoverReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** Takes what this package is given; registers its producer of items and its one consumer; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup.
 *
 *  The consumer, `case-evidence`, removes what was decided here of a document or an observation once that was expunged
 *  (`documentsGone` of `intake/withholding`, `observationsChangedAfter` of `slice/content`), but for what a published
 *  edition showed of a level. It keeps a position in each feed, moves it only after the rows are dealt with, takes a
 *  bounded batch a firing, and wants no wake while nothing has moved. No read waits for it: of a thing removed nothing
 *  is answered from the instant it went. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:aqe6nw — What a consumer costs a team
export const startCaseEvidence: (
  start: CaseEvidenceStart,
) => Outcome<
  Evidencing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaseEvidenceImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed goes on past
 *  the last position given, and new secrets are drawn, so nothing shown or pinned before is taken for how things stand.
 *  No request came with the copy, so a member is asked again. The composition root registers it with the package that
 *  puts a copy back. */
export const caseEvidenceRebuild: (evidencing: Evidencing) => OwnerRebuild = caseEvidenceRebuildImpl;

/** The bounds, in characters: a reason, and a name a member would appear under. */
export const CASE_PREPARATION_TEXT_MAX: { readonly reason: 2000; readonly name: 200 } = CASE_PREPARATION_TEXT_MAXImpl;
/** A text is blank, longer than its bound, on more than one line where it is a name, or not one that can be kept as it
 *  stands. It is never cut. */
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
export type OwnerRefused = ArgumentsMalformed | NotASession | DraftUnknown | NotAnOwner;
/** The project does not exist, or the caller has not joined it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProjectUnknown = "project_unknown";

// ---- what a draft's case reaches ----

// A case reaches its findings and what they rest on, and nothing else: other material crosses only as evidence that a
// finding rests on. The findings' chain (`chainOf` of `slice/question-reading`) names every finding beneath, every
// piece of a document and every observation. Four kinds of leg name a thing that is no document and still bring
// documents in, so these are read beside it: a calculation, the documents its inputs were read from
// (`gradeFactsOf` of `substrate/analysis`); a standard and an occurrence, those that hold their text, their rule
// or their starting date (`substrate/norms`, `substrate/obligations`); a derived connection, those that hold it
// (`substrate/ties`). A register's row brings in no document but the kept file its leg names.
//
// A determination brings in what the outcomes it states are worked out from (`RuleEvidence`), as evidence of the
// findings it rests on, whether or not one of them cites it; and so does one that an outcome carried to the case names
// as the breach, or as what cured it. Which documents these are, and which outcomes can be stated by them,
// `slice/case-checks` settles as it composes. Until it has, everything that may come so is reached. What a harm, a
// cause, a row beside a rule without a list or an event of the timeline is shown by brings in none: what the case
// doesn't carry is said there not to be carried.

/** A draft whose case is asked about: its project, which it is, and which edition it would be. */
export type DraftHere = Pick<DraftWhole, "project" | "draft" | "stands">;

/** One document that a determination brings in: with the findings of the case that the determination rests on, none for
 *  one that an outcome carried to the case names alone; and, of a register's file, the passages whose rows are read, none
 *  of any other, for whoever states those rows. A document that shows an act of the determination undone, by an outcome
 *  carried to the case, is brought so too. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type RuleEvidence = {
  readonly document: Id<string>;
  readonly findings: readonly QuestionId[];
  readonly rows: readonly PieceNamed[];
};
/** Answers at once, in the sight of the context given, of a project, a case, the findings its draft names and the rules
 *  that its owners put into it, every document that an outcome could be worked out from in it, before anything is asked
 *  of whether it may go, each document once: of those rules alone whose determination is live and rests on one of those
 *  findings, or is named by an outcome carried to the case as the breach or as what cured it. For each that has a list
 *  these are what was laid or looked through and counts,
 *  what was left out on a member's word alone, what gives a day of the act or of a document, and what holds the rule's
 *  words; for a rule without a list, none. What that context may not see it leaves out and doesn't say; `null` is where
 *  something can't be told.
 *
 *  `reachOf` asks it twice, as it reads every leg twice: with the call's own context, and with the record's
 *  (`whole` of `CaseEvidenceStart`), which must be answered as one that may see everything. `within` is then the context of
 *  the call that asks, by which alone what that call worked out is found again: it narrows and tells nothing. */
export type RuleEvidenceReader = (
  ctx: CallContext,
  project: Id<string>,
  of: {
    readonly case: Id<"CASE"> | null;
    readonly findings: readonly QuestionId[];
    readonly rules: readonly RuleChosen[];
  },
  within?: CallContext,
) => readonly RuleEvidence[] | null;
/** A reader is already registered. */
export type RuleEvidenceRegistered = "rule_evidence_registered";
/** Takes the handle and the reader, and registers it; there is one. `slice/case-checks` hands on what
 *  `slice/success-records` gives it (`registerDeterminations`). While none is registered, determinations bring nothing in
 *  and nothing is said to be unread, and no case is composed (`registerDeterminations` of `slice/case-checks`, which fills
 *  both). Where the reader answers `null`, the part
 *  `determinations` of what a case reaches is unread. A document that it gives for the record and not for the call makes
 *  `CaseReach.withheld` so, but for one left out of what is reached (`ReachAsked.rules`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerRuleEvidence: (
  evidencing: Evidencing,
  reader: RuleEvidenceReader,
) => Outcome<true, RuleEvidenceRegistered> = registerRuleEvidenceImpl;

/** What a case is reached from: the draft, and its findings, each with its entry in the draft, its role and its
 *  version: `null` for the one the project stands on, as a draft's own are asked, or the one a prepared case pins,
 *  whatever the draft says by now. `chosen`, the rules that the owners put into the case, as the draft or a prepared case
 *  has them, by which `RuleEvidenceReader` is asked: nobody is asked to look through a paper of any other. `rules`, what
 *  its determinations bring: `these`, as whoever composes the case found it;
 *  or all that they could bring, read here, `allBut` the documents held back from every rule. A document held back that
 *  nothing else brings is then in no part of the answer, `withheld` included, and no day is kept for it.
 *
 *  A document that a member limited to named projects never crosses unless a finding cites it. Left out, `rules` reads all
 *  but these, as every act of this package does: so nobody is asked, told or shown anything of one, not even that
 *  something is out of their sight. `allBut` reads them too, since whoever composes must hold each back, and with it the
 *  outcome that needs it, or would read otherwise without it (`cannotCarry`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export type ReachAsked = DraftHere & {
  readonly findings: readonly {
    readonly question: QuestionId;
    readonly entry: EntryKey | null;
    readonly role: FindingRole;
    readonly version: string | null;
  }[];
  readonly chosen: readonly RuleChosen[];
  readonly rules?: { readonly these: readonly RuleEvidence[] } | { readonly allBut: readonly Id<string>[] };
};

/** One thing a member is credited for, as the packages above name it: as `CreditedFor`, with whose it is where that
 *  alone tells it from another's. */
export type ContributionIn =
  | { readonly observation: ObservationId }
  | { readonly attested: Id<string> }
  | { readonly publishing: Actor }
  | { readonly everythingElse: Actor };

/** One finding a case reaches: its question; the version the project stands on, or the one a leg names, `null` for
 *  none, when it can't be published; the draft's entry for it, `null` for one beneath; whether it is relied on, or is
 *  beneath one that is; and whether the call may see all that it is. */
export type FindingReached = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly entry: EntryKey | null;
  readonly reliedOn: boolean;
  readonly seen: boolean;
};

/** One document or observation a case reaches: by what; whether a relied-on finding rests on it, or a determination that
 *  rests on such a finding; whether the call may see it; and what stands behind it, however far: the archive it was cut from, the original of a redacted copy, the
 *  file a register's rows were taken from (`Arrived.from` of `intake/capture`). What stands behind is neither stated
 *  nor told, but deletions, withdrawals and expungings are asked of it too.
 *
 *  What a determination brings travels as what a relied-on finding rests on does, or is wanted, whatever the role of the
 *  finding: an outcome is never stated beside a fingerprint. `reliedOn` still says only what it says, since the case
 *  marks by it what is self-attested. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type MaterialReached = {
  readonly material: Id<string>;
  readonly by: readonly ("leg" | "calculation" | "standard" | "occurrence" | "connection" | "determination")[];
  readonly reliedOn: boolean;
  readonly seen: boolean;
  readonly behind: readonly Id<string>[];
};

/** What the case of a draft reaches: its findings and those beneath them; the chain of each the draft names, by its
 *  question's id, read as the project stands and at the levels of credit in force; its material, its calculations and
 *  what members contributed, with the document a word is for in `attests`, `null` of anything else; `withheld`, whether
 *  the call may not see some of it; and `unread`, the parts of a case
 *  that something here belongs to and that could not be read, so that what is missing is never taken for none.
 *  Everything reached is in it, each part saying whether the call may see it: whoever answers a caller by it leaves out
 *  what is not `seen`, but for `withheld`. A document that a determination alone brings may be looked through, credited
 *  and left out like any other, though the case may come to state nothing by it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:8ghvb1 — Undetermined is a first-class answer
export type CaseReach = {
  readonly draft: DraftHere;
  readonly findings: readonly FindingReached[];
  readonly chains: ReadonlyMap<string, Chain>;
  readonly materials: readonly MaterialReached[];
  readonly calculations: readonly { readonly calculation: Id<"CALC">; readonly seen: boolean }[];
  readonly contributions: readonly {
    readonly of: ContributionIn;
    readonly by: Actor;
    readonly seen: boolean;
    readonly attests: Id<string> | null;
  }[];
  readonly withheld: boolean;
  readonly unread: readonly EvidencePart[];
};

/** Takes the handle, the call's context, a draft and its findings, and returns what its case would reach, from these
 *  alone and with no case composed. What may be credited, what is to be looked through, what is composed and
 *  `not_in_the_case` all go by it. It is judged in the sight of the call, and of what the call may not see it says only
 *  that; of one removed since, nothing. It waits for the project's stances and each chain, and for no outside service.
 *  A finding that the project concludes no longer is in it, without a version. A leg on a connection, or an occurrence,
 *  that the record gives no more brings no document in, and isn't unread: whoever states the leg says so. What
 *  determinations bring is asked of the findings that still have a version, of the chosen rules, and of the case. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:enk06k — Only a concluded finding may be a member of a case
export const reachOf: (evidencing: Evidencing, ctx: CallContext, asked: ReachAsked) => Promise<CaseReach> = reachOfImpl;

/** Takes the handle and a document or an observation, and answers what stands behind it, as `reachOf` does of one that a
 *  case reaches (`MaterialReached.behind`), one expunged since included. Internal: it applies no sight, and what it
 *  tells is shown to nobody. For `slice/case-checks`, which answers `slice/docket` of a document in no case
 *  (`registerSoldTexts`). */
export const materialBehind: (evidencing: Evidencing, material: Id<string>) => readonly Id<string>[] =
  materialBehindImpl;

/** What stands behind a connection the record derives, by what it is: that two documents name one thing (`named_alike`),
 *  with the thing and the version of the rule that pairs them; or that an event met a duty or used a power, with both,
 *  the member who says so now, and which of the two stands, in whole or in part, in no document (`undocumented`): on
 *  somebody's word, or, for an event, in a source's own list. `target` is the connection as a case names it: a duty's or
 *  a power's as derived on the day it was cited as of, since a case takes that as a day alone, with the id made of it.
 *  `documents` are those that hold it and that the call may see, and `withheld` is whether others hold it. Of a duty or a
 *  power whose own papers and whose event's the case's project has, all of these are as that project has them, to a call that
 *  sees all it does (`ofProject`): a paper on the event that not all the project may see is in none of them, and what it
 *  tells otherwise is for whoever states the leg to say. `removed`, of
 *  two that name one thing: at either end the mention that a member chose went with a passage removed from a letter since, or with
 *  its document, and the machine's stands in its place: which, and the day (`EndMentions` of `substrate/ties`). It is this call's
 *  alone: whoever keeps, publishes, digests or compares the rest leaves it out. What went of a duty or an event its own
 *  package tells. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type ConnectionBehind = {
  readonly target: Extract<LegTarget, { readonly kind: "derived_connection" }>;
  readonly documents: readonly Id<string>[];
  readonly withheld: boolean;
} & (
  | {
      readonly is: "named_alike";
      readonly through: Id<string>;
      readonly rule: number;
      readonly removed: readonly RemovedNote[];
    }
  | {
      readonly is: "duty_met" | "power_used";
      readonly obligation: Id<string>;
      readonly event: Id<string>;
      readonly by: Actor;
      readonly undocumented: readonly ("duty" | "event")[];
      readonly ofProject: boolean;
    }
);
/** The record derives no such connection as of the day it is cited as of, or none now, as once whoever matched the two took
 *  it back: neither the whole record nor the papers of the case's project alone. */
export type ConnectionUnderived = "connection_underived";
/** The record derives it, and the call may not see it, or not what it joins. */
export type ConnectionUnseen = "connection_unseen";
/** Whether it is derived, or what holds it, can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ConnectionUnread = "connection_unread";
/** Takes the handle, the call's context, the project of a case and a derived connection as a leg names it, and answers at
 *  once what stands behind it now, or refuses. `reachOf` goes by it, and so does whoever states the leg, asks whether a reader may be told
 *  of it, or asks later whether it still stands; over the whole record's context it answers what no call may be told. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const connectionBehind: (
  evidencing: Evidencing,
  ctx: CallContext,
  project: Id<string>,
  target: ConnectionBehind["target"],
) => Outcome<ConnectionBehind, ConnectionUnderived | ConnectionUnseen | ConnectionUnread> = connectionBehindImpl;

/** Takes the handle, the call's context, the project of a case, and an occurrence with the instant it is read as of, and
 *  answers it as that case has it (`read`): as the call sees it; but as the project's own papers have it, whoever asks, where
 *  these have the duty and the call, which sees all that they do, has none, or has it set running or due on another day,
 *  wholly before or after theirs (`apart`): something that not all the project may see tells it otherwise. So it is whatever that tells: that its law or
 *  order wasn't in force that day, or that the event was on another or was called off; but not of an amount outside the
 *  limits of its duty, by which the call's refusal stands. A duty that such a call has too, not `apart`, comes with their days and the
 *  passages that show them, though another paper gives the same, or a more exact one. `ended`: the end of its law or order, by what the call sees,
 *  where that came before the day that set it running. `reachOf` goes by it, and so does whoever states the leg. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export const dutyBehind: (
  evidencing: Evidencing,
  ctx: CallContext,
  project: Id<string>,
  asked: Parameters<typeof occurrenceAt>[2],
) => Promise<{
  readonly read: Awaited<ReturnType<typeof occurrenceAt>>;
  readonly ended: SourceEnded | null;
  readonly apart: boolean;
}> = dutyBehindImpl;

/** Takes the handle, the call's context and an occurrence as `occurrenceAt` of `substrate/obligations` reads it, and
 *  returns the documents that hold the amounts of its event and the limits of its duty: none where the duty states no
 *  limits, and `null` where one can't be told to the call. `reachOf` goes by it, and whoever states the leg lists them
 *  with what else holds the occurrence. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
export const amountsBehind: (
  evidencing: Evidencing,
  ctx: CallContext,
  occurrence: OccurrenceRead,
) => readonly Id<string>[] | null = amountsBehindImpl;

// ---- a document as a case may tell it ----

// What a case says of a document is worked out here alone, and stated above as given.

/** What a case could not show of a document's capture: a timestamp, or an archive's copy, the second only of a document
 *  that came from an address, or was cut from an archive file that did, whose copy is then the one asked for
 *  (`cutFromServed`). Either one lacking is enough for the case to mark the document "self-attested only". It
 *  is one of which none is held, or none that this case could show, and which of the two is never said: that a
 *  timestamp may not be shown would tell that somebody gave the document. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export type Lacking = "timestamp" | "archive_save";

/** What an owner may leave out of a case with an unnamed source, of one document: its timestamps dated on a day such
 *  material came in; the address of its archived copy; or the signed accounts of its capture. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type LeavesOut = "timestamp" | "archived_copy" | "signed_accounts";

/** Where anybody can get a document, as a member says it: at a web address without signing in, or from an office that gives
 *  it to anybody who asks. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type WhereToGet = PlaceToGet;

/** How something found in a document stands in a case: `covered`, which it is unless a member says otherwise;
 *  or `not_personal`, as a member said of an office's, an organization's or a place's address or number, or of words
 *  that only look like one, so that it stays; or `public`, in a document that was public, whose words stay as they are. In
 *  any other a person's home address or telephone number is never left visible. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type DetailStands = { readonly as: "covered" | "not_personal" | "public" };

/** What a case may tell of who gave a document, or of the source an observation relays: whether they are withheld; each
 *  source, with what may be shown of them, why they are withheld, their receipts by fingerprint and day, and which
 *  members said whether they know them; which timestamps may be shown; what shows the document genuine, with the member
 *  who said so; what an owner said of how they know, `null` for not yet; and `unsaid`, the words for the document whose
 *  members haven't said whether they know them, but for one who, as they last chose their level, might not see the
 *  source (`chooseCredit`).
 *
 *  Who said that it is genuine is for the owner who prepares and never in a case. Where the words of what shows it
 *  genuine stayed behind in another copy (`GenuineKept`), a member states them again first. A member who hasn't said is
 *  never taken to know, and nothing is stated of one in `unsaid`, as of whoever chose before that note was made, until
 *  they choose again. One who might not see the source is stated as not knowing them, which tells nobody that it was
 *  so; the next request asks one who came to see it. A source's id is not here. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type SourceHere = Omit<Attribution, "sources"> & {
  readonly withheld: boolean;
  readonly sources: readonly Omit<SourceTold, "source">[];
  readonly howTheyKnow: HowTheyKnow | null;
  readonly unsaid: readonly Id<string>[];
};

/** What confirms the capture of a document in this case: what the case may show, in its own form, by the fingerprint it
 *  states; each signed account of the capture, whose, and whether the case shows it; what is lacking; what a case says
 *  of an earlier timestamp than it shows where the source is withheld, else `null`; whether a timestamp waits for a day
 *  to end, and when it is due, `null` for none owed; whether an archive's copy is lacking that nobody had asked for,
 *  which `readyEvidence` doesn't ask for; when it was last asked for again for this draft, `null` for never; and whether
 *  the document, which came from no address itself, was cut from an archive file that did (`cutFromServed`): an archive's
 *  copy is then that file's, shown and lacking for the document as it is for the file. A timestamp in `shown` is always
 *  over the fingerprint the case states of the document, and `lacking` counts no other. One held over the archive file that
 *  would travel with the document stands apart in `overArchive`, the first asked for, where no timestamp of the document's
 *  own is shown or that one was asked for later; else `null`, as for any other archive that the document was cut from, for
 *  a withheld source, and where all that is held was asked for a coming in that a person gave. The case shows it, and then
 *  lacks no timestamp, only where that archive does travel, which `slice/case-checks` may still find otherwise. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export type ConfirmedHere = {
  readonly shown: readonly (Attestation | AttestationByDay)[];
  readonly accounts: readonly {
    readonly account: Id<string>;
    readonly by: Actor;
    readonly words: string;
    readonly at: Instant;
    readonly inTheCase: boolean;
  }[];
  readonly lacking: readonly Lacking[];
  readonly earlier: EarlierTimestamp | null;
  readonly waits: boolean;
  readonly due: Instant | null;
  readonly archiveUnasked: boolean;
  readonly askedAgain: Instant | null;
  readonly cutFromServed: boolean;
  readonly overArchive: StampedContainer | null;
};

/** What is covered in a document for this case: who last looked through it as it stands, `null` for nobody;
 *  by what it counts as public, `null` for not (`HomeDetailsShown`): the record, or a member, of a photo by a mark on it
 *  (`PhotoSaid` of `slice/renditions`); whether its own address, that of an archive file it was cut from, or an archive's copy of either, still shows the whole
 *  to anyone; and whether an edition already published states its own fingerprint unsealed. The copy itself is in how
 *  it travels. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export type CoversHere = {
  readonly looked: { readonly by: Actor; readonly at: Instant } | null;
  readonly publicBy: { readonly by: "record" } | { readonly by: Actor; readonly where: WhereToGet } | null;
  readonly publicElsewhere: boolean;
  readonly fingerprintPublic: boolean;
};

/** One file a case would carry: its digest as the text states it, and what gives it: the document or observation as it
 *  was captured, its text, the copy that travels in its place or that copy's text, a timestamp's token, of it or of the archive that travels with it, or an archive's
 *  receipt, the archive it came in; or, of a calculation, an input, its readings of identifiers or its workbook's
 *  cleaned copy. */
export type FileBehind = { readonly sha256: Sha256Hex } & (
  | {
      readonly material: Id<string>;
      readonly is: "original" | "text" | "copy" | "copy_text" | "attestation" | "container";
    }
  | { readonly calculation: Id<"CALC">; readonly is: "input" | "readings" | "workbook" }
);

/** One document or observation as a case may tell it.
 *  - `unseen`: the call may not see it, or it can't be told whether it could. Nothing else is said, and the package
 *    above says no more than that something is out of the caller's sight; and of one that a determination alone brings
 *    not even that, but only that no outcome is stated.
 *  - `gone`: it was expunged, and the call could see it as it went (`thingsSeen` of `slice/project-stances`); where
 *    nobody may be told that, as after a purge, it reads `unseen`.
 *  - `unread`: something of it could not be read, so none of it is stated; `limitedUncited` as below.
 *  - otherwise what it is; the record's own digest, for judging by and never to be stated where `sealed`; the
 *    fingerprint the case states, which is the sealed one (`originalSeal` of `slice/renditions`) wherever a copy that
 *    leaves something out travels, or would, if the document is stated by its fingerprint alone; how it travels
 *    (`carry` there), a copy not made or not to be had included; `limitedUncited`, whether a member limited it to named projects
 *    and no finding of the case cites it or rests on it, so that it may not cross; the digest of the text that travels with it, `null`
 *    where none does; the letter of its capture, `null` for an observation or where it can't be told; its source; what
 *    confirms it; what is covered; what an owner left out; how its file was released from a hold; and the files a case
 *    would carry of it.
 *
 *  A document a member supplied has one cleaned copy, the same in a case and on the case's docket. A row's kept file
 *  reads `register_extract`: its rows are stated by `extractOf` of `slice/registers`. Neither the digest nor the size
 *  of an original is told where `sealed`, nor of a register's answer that lost a cell: not in what is wanted, refused
 *  or listed. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type MaterialHere = { readonly material: Id<string> } & (
  | { readonly is: "unseen" | "gone" }
  | { readonly is: "unread"; readonly limitedUncited: boolean }
  | {
      readonly is: Material["is"];
      readonly own: Sha256Hex;
      readonly stated: Sha256Hex;
      readonly sealed: boolean;
      readonly travels: Carried;
      readonly limitedUncited: boolean;
      readonly text: Sha256Hex | null;
      readonly grade: ReceivedLetter | null;
      readonly source: SourceHere;
      readonly confirmed: ConfirmedHere;
      readonly covers: CoversHere;
      readonly leftOut: readonly LeavesOut[];
      readonly releases: readonly HoldRelease[];
      readonly files: readonly FileBehind[];
    }
);

/** The days, by UTC, on which material from an unnamed source of a case came in. Made by `materialOf` alone. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type DaysKept = Branded<readonly CaseDay[], "DaysKept">;

/** What a case rests on of its evidence, as `materialOf` and `creditOf` found it: of each document its id, the act that
 *  last decided what is covered, left out or said of it, its copy and its archive, and, under a secret kept here, a
 *  digest of what is told of its source; of each other file of that archive the act that decided what is covered in it;
 *  of each contribution its act. It is the act and not only what it says, so that a change undone is seen. It holds no
 *  words, no name, no source and no instant, and the package above keeps it with the prepared case and reads nothing in
 *  it. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type EvidencePins = Branded<JsonValue, "EvidencePins">;

/** Takes the handle, the call's context, what a case reaches and which of its documents and observations are asked for,
 *  `null` for all, and returns each as this case may tell it, in the order asked; the days whose hours it may not tell;
 *  and what it rests on. The days are judged over all the case reaches, whatever is asked for and whatever the call may
 *  see, since the hour of any instant turns on them.
 *
 *  It is judged in the sight of a member's own session, the only call in which anything is told of a source or of what
 *  an archive holds; in any other each reads `unseen`. It waits for the copies to be made, and one still being made
 *  reads so (`Carried`); it asks no outside service. What each source may be shown for is read again after the last
 *  thing it waits for, in the turn that answers (rule: withheld first, consent last). */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export const materialOf: (
  evidencing: Evidencing,
  ctx: CallContext,
  reach: CaseReach,
  of: readonly Id<string>[] | null,
) => Promise<{
  readonly materials: readonly MaterialHere[];
  readonly days: DaysKept;
  readonly pins: EvidencePins;
}> = materialOfImpl;

/** Why nothing that a rule's outcome rests on may go into a case by a document: a member limited it to named projects, and
 *  no finding of the case cites it (`limited_to_projects`); it is out of use (`not_in_use`); no copy that may leave can be
 *  made of it (`no_copy`); its source is withheld and nothing shows it genuine (`source_unconfirmed`); or it is gone, or
 *  out of the call's sight (`not_told`).
 *
 *  A case that states no outcome tells of these no more than the kind of reason, that the team holds something it can't
 *  publish, and neither does anything a member is shown who may not see the document. So `not_told` is told to nobody.
 *  Each other is told to the members who may see it, as every call is that gets one of them here. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type CannotCarry = "limited_to_projects" | "not_in_use" | "no_copy" | "source_unconfirmed" | "not_told";
/** Takes a document as a case may tell it and returns why an outcome can't be stated by it, or `null` where it can, or
 *  could once what is wanted of it is done, or what is passing has passed: one whose copy is being made, that nobody
 *  looked through yet, in which a place to cover is to be marked anew, that is an archive of which a file is still to be
 *  looked through, scanned or cut, whose scan is asked for again by itself, or of which something couldn't be read just
 *  now, can. What is wanted or passes never hides that it is limited to projects, or that nothing shows a withheld
 *  source's document genuine. It is the one place that says so, for an outcome alone: a leg's document is judged
 *  by the checks of a case. Pure. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const cannotCarry: (one: MaterialHere) => CannotCarry | null = cannotCarryImpl;

/** Takes the days a case may not tell the hours of and an instant, and returns it as the case states it: its day alone,
 *  by UTC, where it falls on one of them. Every instant a case states goes through it. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const momentOf: (days: DaysKept, at: Instant) => CaseMoment = momentOfImpl;

/** Takes the handle, a member's context, one file as `FileBehind` names it and a range, and returns those bytes with
 *  the file's whole size, a range past the end cut there; or refuses. Bytes that are no longer those of the digest
 *  given answer `file_absent`: another copy is never given in its place. Whether the file is owed and whether the case
 *  still stands, its caller judges, the second once more when the bytes have come. Internal to this family. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const bytesOf: (
  evidencing: Evidencing,
  ctx: CallContext,
  file: FileBehind,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<{ readonly bytes: Uint8Array; readonly size: number }, RangeMalformed | FileAbsent | FilesUnavailable>
> = bytesOfImpl;

// ---- how a member is credited ----

// How one contribution stands for one edition of one case. The first row that fits is the answer.
//
//   | Reads | When | Ends by |
//   |---|---|---|
//   | chosen | its member chose for this edition (`chooseCredit`) | a later choice; an expunging; the edition published, for good |
//   | kept, asked | the last published edition of the case showed the very same one, and its member was asked | as above |
//   | kept, not asked | the same, and nobody has asked | `askForCredits` |
//   | none | otherwise; or what was chosen or kept was expunged, until they choose again | their choice |
//
// Kept is worked out from what that edition showed (`creditsPublished`) and never written into the new one. The
// publisher's own is never kept. A draft moved to another case begins again. A request ends for its member once the
// case is published, and for one who has joined the project also once the case carries the thing no more.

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

/** One thing a member is credited for in a case being made: what; whether it is the caller's own; the level in force
 *  for this edition and since when, `null` for none; the level they chose for the last published edition, for a screen
 *  to show them, `null` for none; and when its member was asked for this edition, `null` for not yet.
 *
 *  **What is in force** is what its member chose for this edition. Until they do, it is what the last published edition
 *  of the same case showed for the very same observation, or for that member's word for the very same document, and
 *  `kept` is that edition's number: the same level, under the same cover or handle, whether or not they have since left
 *  the team, but for a cover that isn't held here (rule: whose words). It is never kept from an edition before that one, from another case, or for
 *  anything else: not for an observation that edition didn't state, which is where a departed member's can no longer be
 *  used, nor for the publisher's own, which is asked each time. It holds a place and answers nothing: the case waits
 *  until its member has been asked again (the want `credit_asked`), and for no answer.
 *
 *  `last`, like `kept`, tells that an edition is out. So both are `null` in everything told to a member who has not
 *  joined the project, the answer of `chooseCredit` to one who chose by a request included.
 *
 *  The cover or handle they would appear under, and what they chose last, are given to its own member alone and are
 *  `null` to all others. Nothing here says who they are: not that they have left the team, by which a colleague could
 *  name them, and not that two of these are one member's. For an observation or a word for a document, one with no
 *  level in force holds back whatever rests on it, and so does the publisher's own. For everything else, a member who
 *  chose nothing is credited to the team. */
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
 *  for which nobody is asked: an owner who sees them asks. One already asked for is not asked again. A member whose
 *  word for a document of a withheld source it would carry, and who is in `unsaid` of `SourceHere`, is asked for that
 *  too, whatever level stands. Of a document that only a determination brings, nobody is asked while `cannotCarry` says
 *  why not. It counts contributions and never members. One whose author has left the team counts and
 *  stands as asked like any other, so that no answer tells it; an owner to whom no answer comes does without that
 *  evidence.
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
 *  their choice in force, and whether it can still be made, which ends only when the case is published; and in
 *  `sayKnows` whether they are still to say if they know who gave the document (`sayKnowsSource` of `intake/sources`),
 *  `true` only where they may see its source, so that it tells nobody that there is one. That the case came to carry
 *  what they wrote no more is not told to one who has not joined the project; nor is it that a level is kept from an
 *  edition published, which would tell them which case this is: `chosen` is then `null`, and the screen says to
 *  everyone it asks that a level the last edition of the same case showed stands until they answer. Admitted to a
 *  session of the member asked, who need not have joined it, and is told nothing more of it. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const creditAsked: Op<
  { readonly ask: string },
  {
    readonly for: CreditedFor;
    readonly at: Instant;
    readonly chosen: CreditShown["chosen"];
    readonly open: boolean;
    readonly sayKnows: boolean;
  },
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
/** The case would carry no such thing (`reachOf`), or the caller may not see it. It is never the answer for
 *  `everything_else`: a level chosen for nothing the case shows does no harm. */
export type NotInTheCase = "not_in_the_case";
/** They chose their cover, and the roster holds none for them. */
export type CoverAbsent = "cover_absent";

/** Takes what the caller is credited for, how they would be named, and why, and records it as in force for the edition
 *  that draft stands for, answering it, with nothing of an edition before to one who has not joined the project
 *  (`CreditShown`). It becomes permanent when the edition is published, which the screen says in a full dialog; until
 *  then it may be chosen again, and a case already prepared with the other level is void. The reason stays inside the
 *  team, and no read gives it. The next edition asks again (`askForCredits`), and until its member answers keeps this
 *  level for the very same observation or word for a document, as `CreditShown` says; one with no level in force is not
 *  used. A level of `team` or `project` lowers what an observation counts for: it then counts only beside an
 *  independent leg. The screen says that too. A choice made by a request is taken whether or not the case still carries
 *  the thing, and is refused only once it is published. For a word for a document it notes of each source, named or
 *  withheld, whether its member may see them, which only their own call can tell; one stated later has no such note. It
 *  is told to nobody. Admitted to a session of the member whose contribution it is; `publishing` to an owner. Rung:
 *  reasoned. */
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

/** How one contribution is credited in one edition, for the packages that compose and judge it: whose it is; the credit
 *  as the case states it, `null` for none in force; whether its member chose it for this edition, or `kept` from which,
 *  or neither, as for everything else of one who chose nothing, credited to the team; and when they were asked. Whose
 *  it is, that two are one member's, and that one has left the team are told to nobody by it. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type CreditHeld = {
  readonly of: ContributionIn;
  readonly by: Actor;
  readonly credit: Credit | null;
  readonly chosen: boolean;
  readonly kept: number | null;
  readonly asked: Instant | null;
};

/** Takes the handle, a draft and contributions to its case, and returns how each is credited in the edition it would
 *  be, in the order asked, with what that rests on. It answers at once. A name is the handle, or the cover the roster had as the
 *  member chose, as the edition it is kept from showed it; one expunged, or a cover not held here, is none in force.
 *  A contribution whose observation or document was expunged since is left out, and what it is pinned by never stands.
 *  Internal: it applies no sight. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:9xr2xx — Choose how I am named for my observation in a case
export const creditOf: (
  evidencing: Evidencing,
  draft: DraftHere,
  of: readonly ContributionIn[],
) => { readonly credits: readonly CreditHeld[]; readonly pins: EvidencePins } = creditOfImpl;

// ---- making the evidence ready ----

// What confirms a document, for one draft: `not asked`; `asked`, with what came; `waits`, for a day to end; or `shown`,
// the case having all it can ask for. One that comes to travel as a copy, or whose timestamp is left out, goes back to
// `not asked` for its timestamp alone. One of which something was put off until a day had ended, that only
// `readyEvidence` asks for, goes back to it whole once the day has. An owner may acknowledge what is lacking of one
// asked or one that waits. One asked for in vain is `asked`, never `shown`.

/** What came of making one document ready: what the case still could not show of its capture after asking again; and
 *  whether a timestamp of it `waits` to be asked for after a day has ended, which is not said why. A timestamp isn't
 *  lacking where one over the archive that would travel with it is shown (`overArchive`), though one of its own is asked
 *  for all the same: the archive may come to stay behind. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export type MadeReady = {
  readonly document: Id<string>;
  readonly lacking: readonly Lacking[];
  readonly waits: boolean;
};
/** The most documents one act asks for, since each is a request to an outside service. */
export const READY_AT_ONCE: 10 = READY_AT_ONCEImpl;
/** Takes a draft and a position to begin after (or `null`), and asks again, for each document its relied-on findings
 *  rest on that the caller may see, for whatever the case could not show of its capture: a timestamp, though an earlier
 *  one is held that this case may not show; and an archive's copy only where the member who captured it, or the team,
 *  had asked for one, since asking tells an archive of the address. One nobody asked for is lacking all the same, and
 *  is acknowledged. It answers what came of each; as `next`, where to go on, `null` at the end; and in `withheld`
 *  whether the findings rest on some the caller may not see, for which nothing is asked.
 *
 *  A timestamp is asked for at once, but where it would tell the hour: for material from an unnamed source; and for
 *  every document of a case in which such material came in on this very day, by UTC. There it is owed, to be asked for
 *  after the day has ended, and `waits`. So nothing asked here is a cause of `hour_told`, unless such material comes in
 *  later that same day, when it can be left out (`leaveOutOfCase`). An archive is not asked on such a day either. None
 *  is asked for over the team's own copy of a letter that a passage went from (`TeamsOwnCopy` of
 *  `intake/attestations`): there it is lacking at once, on any day, and doesn't wait. A
 *  timestamp of a day's end over a document's own file is asked for by itself; an archive's copy, and any other
 *  timestamp, by the next call once the day has ended, and from then until that call the document reads as `not asked`.
 *
 *  Of a document whose copy travels and not its own file, the timestamp a case can show is one over the sealed
 *  fingerprint the case states (`originalSeal` of `slice/renditions`), and that is what is asked for: over
 *  `slice/case-facts`' `sealedOriginal`, by `intake/attestations`' `timestampMade`, which keeps nothing, so the token
 *  is kept here, by the document, and serves every later edition of the project's cases. The one the team holds over
 *  the file itself gives its digest, from which what the copy leaves out can be found by trying, so it is kept and not
 *  shown, and is lacking here like one never asked for. It is later than that one, and shows that the team had the file
 *  by then. A member's signed account is shown of such a document only where it is over that fingerprint too.
 *
 *  For a file cut from an archive it asks, beside the file's own, for what each archive it was cut from still lacks of
 *  its own and the caller may see: a timestamp, and a public archive's copy where that had been asked for
 *  (`retryAttestations` of `intake/attestations`). Of what came of that, `lacking` tells the archive's copy alone; and
 *  none is asked on a day whose hours the case may not tell, nor where the file's source is withheld.
 *
 *  A service that fails refuses nothing: a document that stays without is acknowledged (`acknowledgeForCase` of
 *  `slice/case-checks`). Admitted to a session of a member who has joined the project and holds contribute. Rung:
 *  reversible; its effect is outside the team. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readyEvidence: Op<
  DraftNamed & { readonly after: string | null },
  { readonly made: readonly MadeReady[]; readonly next: string | null; readonly withheld: boolean },
  ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing | DraftPublished | DraftAside | PositionMalformed,
  "authored"
> = readyEvidenceImpl;
/** No unnamed source is behind anything in the case; or the timestamp or the address named would not tell the hour. It
 *  is not left out: nothing goes unsaid in a case for another reason. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type TellsNoHour = "tells_no_hour";
/** Takes a draft, a document of its case and what of it would tell the hour an unnamed source's material came in, and
 *  leaves that out of the case whole, or puts it back, answering how it stands. It is never cut or changed. The record
 *  keeps it, and it holds for this draft. Whether a signed account tells the hour only a reader can judge, so any is
 *  taken; a member may sign another instead. Without its timestamp or its archived copy a document reads as one that
 *  lacks it, so that a later one, which tells no hour, is asked for (`readyEvidence`) and shown, or the want of one is
 *  acknowledged. The case doesn't say that something was left out. Admitted to a session of an owner. Rung: reversible. */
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
 *  and must not tell who the source is, which only a reader can judge: `checkCase` of `slice/case-preparation` lists
 *  them to be read. The rest of what a reader is told of such a source is stated from the record: why the name is
 *  withheld, who vouches, at the level that member chose, and whether anything independent supports it. Admitted to a
 *  session of an owner. Rung: reversible. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export const sayHowTheyKnow: Op<
  DraftNamed & { readonly material: string; readonly knows: HowTheyKnow },
  { readonly material: Id<string>; readonly knows: HowTheyKnow },
  OwnerRefused | DraftPublished | DraftAside | NotInTheCase | SourceNotWithheld | TextMalformed,
  "authored"
> = sayHowTheyKnowImpl;

// ---- what of a person a document tells ----

// A look through one document, for one draft: nobody looked; looked, by whom, when, over which reading and with what
// was said of each thing found; looked, but the document wasn't public, by the record or as they said, and nothing was said
// of whether it lists private persons by race or the like; or looked, but it reads otherwise now. The last two count as
// nobody. One that was public (`wasPublic` of `slice/renditions`) needs no look: it goes as it is, but for what a member
// marks in it, and one with such a mark that reads otherwise since is looked through again. What was left
// visible outlasts a new look, and ends by an act that covers it again or by an expunging. What the lists of an agenda,
// minutes or a staff report name (`intake/interpretation`) is no ground here: a street stands there unjudged, and one
// printed in a document a case carries is found, and covered until a member says that it is no person's home.

/** How something stood when it was read, opaque: given back with the act that acknowledges it, so that nobody
 *  acknowledges other than they were shown. It is a digest under a secret of the package that shows it, over everything
 *  told and everything it was worked out from, what was withheld from the caller included. */
// canon:343836 — A write over a stale base is never silently applied
export type AsShown = Branded<string, "AsShown">;
/** It stands otherwise than it was shown, or is there no more. Nothing is written: it is read again. */
// canon:343836 — A write over a stale base is never silently applied
export type ShownMoved = "shown_moved";

/** What of a person was found in one document of a case, and what the case does with it: each address and number found,
 *  by its key, with its words, the places it stands and how it stands in this case; what members marked besides, since
 *  finding them misses some; where the document shows words nobody and nothing read, which the member must look at;
 *  by what the document counts as public, `null` for not: the record, or a member, with where they say anybody can get it; whether a
 *  member said that it lists private persons by race or the like, `null` where nobody was asked;
 *  where figures may be telephone numbers under a heading that nothing read (`HeadingUnread` of `slice/renditions`);
 *  whether streets could be looked for at all; why the document could not be looked through, `null` where it was; of an
 *  archive, in `holds`, the name of each file in it, with its folders, which goes with it and which the member looks through,
 *  and whether that is all of them, `null` for any other; who
 *  last checked it for this draft and when, `null` where nobody has as it stands; and the copy that would travel
 *  (`slice/renditions`), `null` where nothing is covered or none could be made, and why. `shown` is given back with an
 *  act on it. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type HomeDetailsShown = {
  readonly document: Id<string>;
  readonly shown: AsShown;
  readonly found: readonly (AsData<PrintedDetails["details"][number]> & { readonly inTheCase: DetailStands })[];
  readonly marked: readonly ToCover[];
  readonly publicBy: { readonly by: "record" } | { readonly by: "member"; readonly where: WhereToGet } | null;
  readonly lists: boolean | null;
  readonly unread: AsData<PrintedDetails["unread"]>;
  readonly unheaded: AsData<PrintedDetails["unheaded"]>;
  readonly readsStreets: boolean;
  readonly notLookedThrough: AsData<RedactRefusal["detail"]> | null;
  readonly holds: { readonly names: readonly string[]; readonly whole: boolean } | null;
  readonly checked: { readonly by: Actor; readonly at: Instant } | null;
  readonly copy: AsData<CoveredCopy> | null;
  readonly cannot: AsData<CoverUnmade> | null;
};
/** Takes a draft and a document that its case would carry, or that an archive it would carry holds, or an archive that one
 *  of these was cut from, and answers what of a person was found in it and how it stands. It goes by the document's own file (`printedDetails` of
 *  `slice/renditions`). A photo's people, and whether it shows such a list, are its marks' (`photoMarks` of `slice/renditions`), and an observation is its
 *  author's own words: neither is a document here. Admitted to a session of a member who has joined the project and may
 *  see the document. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const homeDetails: Op<
  DraftNamed & { readonly document: string },
  HomeDetailsShown,
  ArgumentsMalformed | NotASession | DraftUnknown | NotInTheCase | DocumentNotInUse | FilesUnavailable,
  "look"
> = homeDetailsImpl;
/** A key given names nothing found in the document, or a mark is no place in it. */
export type DetailUnknown = "detail_unknown";
/** Something found that is to be covered has no place that takes it out, being read by a machine in a picture or standing
 *  in a web page's menus, and no member marked its whole page, or as many areas there as such things of its kind stand
 *  there. It is marked, or said to be no person's, or the finding does without the document. */
export type DetailUnplaced = "detail_unplaced";
/** The document isn't known to have been public, and it was said neither where anybody can get it nor whether it lists
 *  private persons by race or the like. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type ListsUnsaid = "lists_unsaid";
/** The address given as where anybody can get the document is no web address, or tells a name or a password. */
export type AddressMalformed = "address_malformed";
/** Takes a draft, a document of its case as it was shown, which of what was found is no person's, and every place to be
 *  covered that was not found, and records that this member looked through the document, making the copy in which all
 *  the rest is covered; and answers how it stands. Of a document that wasn't public by the record they say one thing
 *  more, which no program judges and nothing presumes: `publicAt`, where anybody can get it (`WhereToGet`), or `lists`,
 *  whether it lists private persons with their race, ethnicity, sex, age or the like. By the first it counts as public:
 *  only what they marked is covered, and an owner is shown who said it before they sign. Without it, it counts as not
 *  public, and without either nothing is recorded, so that nobody has looked. Such a list travels in no form: the case names it as
 *  support, by its sealed fingerprint, and quotes nothing of it. Both are passed over where the record shows it public,
 *  and `lists` where `publicAt` is given. A document that wasn't public and that nobody checked holds the case back
 *  (`home_details_check`), one in which nothing was found included, since finding them misses some. What a check says takes
 *  the place of the check before it. A document that could not be looked
 *  through, being too large or of a kind no copy is made of, is checked by a member who opened it and found nothing to
 *  cover: it then travels as it is, and a mark in it is refused. So is an archive, for the names, folders and comments in
 *  it, and each archive in that by itself: unchecked, what was cut from it goes without it, and one cited as itself waits.
 *  One not all of whose names are known is `files_unavailable`. It holds for this draft, and a next
 *  edition's is asked anew; a case already prepared with another copy is void. The document is not changed, and what one
 *  project covers in it is told to no other. Admitted to a session of a member who has joined the project and holds
 *  contribute. Rung: reversible. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:343836 — A write over a stale base is never silently applied
export const checkHomeDetails: Op<
  DraftNamed & {
    readonly document: string;
    readonly shown: string;
    readonly notPersonal: readonly string[];
    readonly marked: readonly ToCover[];
    readonly lists: boolean | null;
    readonly publicAt: WhereToGet | null;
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
  | ListsUnsaid
  | AddressMalformed
  | CoverRefused
  | FilesUnavailable,
  "authored"
> = checkHomeDetailsImpl;

// ---- whether it still stands ----

/** Why the evidence of a case stands no longer as it was told: what it shows of a source has no consent and is not
 *  public; a withdrawal waits; what is told of a source, or of how they know, is another; a copy, a photo's marks or an
 *  archive is; what is covered or left out was decided anew; a level of credit was; or a document or an
 *  observation was removed or is out of use, or a member limited to named projects a document that a determination alone
 *  brings, which so may not cross (`material_removed`). */
export type EvidenceLapsed =
  | "consent_lacking"
  | "withdrawal_waits"
  | "source_changed"
  | "copy_changed"
  | "cover_changed"
  | "credit_changed"
  | "material_removed";

/** Takes the handle, the context of the member who prepared a case, or `null` where nobody asks, the draft and what the
 *  case rests on, and returns at once, waiting for nothing, everything of it that stands no longer, with the document
 *  it concerns; `untold` says that something could not be read. What may be told of a source, its consent included,
 *  only that member's own session can judge: with no context nothing is said of it, and whoever asks goes by
 *  `attributionsChanged` of `intake/sources`. A withdrawal names no document, and nothing names one that the call may
 *  not see, nor could have before it was removed.
 *
 *  It ends one chain of calls in one turn, asked by `slice/case-checks`. It is answered from the record at that instant
 *  and never from what was kept, and nothing between the answer and the act it is for waits (rule: withheld first,
 *  consent last). */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const evidenceStill: (
  evidencing: Evidencing,
  ctx: CallContext | null,
  draft: DraftHere,
  pins: readonly EvidencePins[],
) => {
  readonly lapsed: readonly { readonly why: EvidenceLapsed; readonly material: Id<string> | null }[];
  readonly untold: boolean;
} = evidenceStillImpl;

/** Takes what a case rests on of its evidence, as `materialOf` and `creditOf` gave it, and returns it without when it was
 *  read, which each reading marks anew, for whoever compares what a case composed at two times rests on: the two are
 *  equal just while the same acts and the same copies stand behind it and the same is told of each source. It
 *  serves for nothing but that; `evidenceStill` is asked by the pins themselves. Pure. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const evidenceAlike: (pins: readonly EvidencePins[]) => JsonValue = evidenceAlikeImpl;

/** A position in one of this package's feeds, of one project. Positions only increase. */
export type EvidencePosition = Branded<number, "EvidencePosition">;

/** One act here that bears on a draft's case, one that another undid included: a level chosen; what is covered or left
 *  visible in a document decided anew; something left out, or put back; how a source knows; words expunged; or, which
 *  bears on no case and tells only that somebody worked on one, members asked, or what confirms a document asked for
 *  again. Neither who acted nor what they said is told. */
export type EvidenceMoved = {
  readonly position: EvidencePosition;
  readonly draft: CaseDraftId;
  readonly did: "credit" | "cover" | "left_out" | "how_they_know" | "expunged" | "asked";
  readonly material: Id<string> | null;
  readonly at: Instant;
};

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns what members
 *  did here since, in order, each written in the commit it tells of. By it a case prepared is found void though the
 *  change was undone, and whoever counts the weeks a project's members worked in counts them. Internal: it applies no
 *  sight. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const evidenceMovedAfter: (
  evidencing: Evidencing,
  project: Id<string>,
  after: EvidencePosition | null,
  limit: number,
) => { readonly moved: readonly EvidenceMoved[]; readonly next: EvidencePosition | null } = evidenceMovedAfterImpl;

/** Takes the handle, the open transaction in which `slice/case-preparation` closes a published case, in that project's
 *  scope, the draft, the edition and what the case rested on, and keeps in that commit what the edition showed of every
 *  credit: from then on each is permanent, the next edition keeps it as `CreditShown` says, and every request put for
 *  this draft has ended. A second call for the same edition changes nothing. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:9xr2xx — Choose how I am named for my observation in a case
export const creditsPublished: (
  evidencing: Evidencing,
  tx: Transaction,
  draft: DraftHere,
  as: EditionRef,
  pins: readonly EvidencePins[],
) => void = creditsPublishedImpl;

// ---- removing what may not be held ----

/** Words held here that no other act takes away: the reasons for how a contribution is credited, with the
 *  level, by the contribution and never by its member, `everything_else` being every member's in that
 *  draft; or what was said of how a source knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type ExpungedPlace =
  | {
      readonly at: "credit";
      readonly draft: string;
      readonly for: { readonly observation: string } | { readonly attested: string } | "publishing" | "everything_else";
    }
  | { readonly at: "how_they_know"; readonly draft: string; readonly material: string };
/** Nothing is held at a place named, or it is one the caller may not see. It is never the answer for a credit whose
 *  contribution the caller may see: that nobody chose there is not told, and it is answered as one removed. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a project, what is to go, the ground and why, and removes it for good, leaving that it was done, on what
 *  ground, by whom and when; and answers how many places it dealt with. A prepared case that showed a name or words
 *  removed is void, and its text is given to nobody from that instant. A published edition does not change by it: what
 *  is unlawful to possess there is the published record's to destroy, a document alone (`slice/public-docket`). Under a
 *  litigation hold on the project, or on any case of it, the confidential ground waits, and the other three go on. An
 *  acknowledgment's reason is removed by `expungeFromChecks` of `slice/case-checks`, and why a hold was ended by
 *  `expungeFromPreparation` of `slice/case-preparation`. The reason of the act is kept where nothing can cut it later,
 *  so one that begins with a web address is `text_malformed`. Admitted to a session of an owner. Rung: terminal; it
 *  asks for the password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromEvidence: Op<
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
> = expungeFromEvidenceImpl;

/** Takes a contribution of the caller's own, the ground and why, and removes for good every reason they gave for how it
 *  is credited, with the level, as `expungeFromEvidence` does, a reason that begins with a web
 *  address refused alike. No level is then in force for it until they choose again, one kept from an edition published
 *  included. Admitted to a session of the member whose contribution it is, who need be no owner nor have joined the
 *  project. Rung: terminal; it asks for the password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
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

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project or any case of it, or could not be asked, in order,
 *  for the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground,
 *  by whom and when, and what the hold was asked of (`over`: the project, whose hold covers all that is here, as one on
 *  any case of it does), by which its placers are found; and never what went. `by` is `null` where a member removed
 *  what was their own (`expungeMyCredit`), since it would tell whose a contribution is. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const evidenceExpungedUnderHold: (
  evidencing: Evidencing,
  project: Id<string>,
  after: EvidencePosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: EvidencePosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor | null;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: EvidencePosition | null;
} = evidenceExpungedUnderHoldImpl;

// ---- what others are told ----

/** What an item says to a member asked how they would be named. With each come `chosen`, whether they have chosen since
 *  they were asked, and `sayKnows`, as in `creditAsked`. */
export type CreditAskedCode = "observation_in_a_case" | "word_for_a_document_in_a_case";

/** The kind of item this package puts before members, for the composition root to bind to the catalog: a To-do for a
 *  member an owner asked how they would be named (`askForCredits`), seen by them alone. It leaves by `chooseCredit`,
 *  once they have also said whether they know the source where that is asked, and by itself once the case is published;
 *  for a member who has joined the project, also once the case no longer carries what they wrote, which one who has not
 *  is never told. It says no more than `creditAsked`. */
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const CASE_EVIDENCE_ITEMS: readonly [ItemKind<CreditAskedCode>] = CASE_EVIDENCE_ITEMSImpl;
