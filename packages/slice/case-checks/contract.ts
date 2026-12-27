// The contract of `slice/case-checks`: a case composed from a draft and the record, and every check a publication makes,
// judged before anyone signs. Of a case it keeps only what owners acknowledged, and nothing that it composes.
//
// Every check before a signature has its one home here, in one table (`CHECKED`), and one function runs it
// (`judgeCase`), so an owner is told beforehand what refuses a preparation and what signing asks again. Of a document, a
// source, a credit or an hour it states what `slice/case-evidence` answers. A case prepared and held is kept by
// `slice/case-preparation`, which asks this package whether it still stands. What the published record would refuse is
// `slice/publication`'s to say, and is asked here before the first step of signing.
//
// The form of a case is `slice/case-document`'s, and the checks anybody can run on it `slice/case-judging`'s; the words
// of a draft are `slice/case-drafts`', and the copy its readers are given `slice/review-copies`'. It lives in a project's
// scope, so every act and read names the project, and the handle holds none.
//
// Rule: whose sight. A case is composed under the sight of the owner who prepares it. What they may not see is never
// put in it, and never passed over in silence: it is wanted (`in_your_sight`), by the draft's own entry and no more.
// What can't be read is a fault or a want, never a pass and never an empty part.
//
// Rule: who may act. A project and what is in it answer a member who has joined the project; to everyone else, an
// administrator who has not joined included, they answer as ones that do not exist. Whether a caller has joined is
// asked of authority at each call, and once more in the transaction that writes. That a caller is no owner is told to
// one who has joined alone.
//
// Rule: withheld first, consent last. Whether the source of a document is withheld is judged before anything of the
// document is stated, since it decides in which form the document stands, in what order the case lists its material,
// and which instants are stated by their day alone. Whether what a case shows of a source has their consent or is
// public, and whether a withdrawal waits (`attributionOf` and `withdrawalsWaiting` of `intake/sources`), is asked again
// last, after everything that waits, in the turn that answers, so that no withdrawal is outrun.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`), what the
// caller needs to mend what they sent: which place given is at fault, from 0 (`place`), and of a text over its limit
// its `size` and the `bound`; and it passes on what a package beneath told as it refused, the bound a passage lies
// `outside` among it. It tells only what the caller sent or may see. A fault, a want or a notice that would tell of a
// person, a source or a tie is told to owners alone, and none says who a source or an unnamed member is,
// why a timestamp may not be shown, or that a member has left.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ReceivedLetter } from "@civicsmith/intake-capture";
import type { AsData, FileSafety, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { Shown, Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  ContributeReader,
  CounselMatterReader,
  CoverReader,
  HiddenReader,
  JoinedReader,
  NotAnOwner,
  NotASession,
  OwnMatterReader,
  PositionReader,
  ProjectReader,
  StakeReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { TeamReader } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Axis, Bar, FrozenStrength, LegTarget } from "@civicsmith/slice-basis";
import type { Bias, DebtStands } from "@civicsmith/slice-bias";
import type {
  CaseDetermination,
  CaseDocument,
  CaseOutcome,
  CaseTooLarge,
  FindingRole,
  MachineDraft,
  ShownBy,
} from "@civicsmith/slice-case-document";
import type {
  CaseDraftId,
  CaseDrafts,
  DraftAside,
  DraftPublished,
  DraftUnknown,
  EntryKey,
} from "@civicsmith/slice-case-drafts";
import type {
  AsShown,
  CreditedFor,
  DemandKindUnlisted,
  DraftHere,
  DraftNamed,
  EvidencePins,
  Evidencing,
  FileBehind,
  Lacking,
  LeavesOut,
  NothingThere,
  OwnerRefused,
  ProjectUnknown,
  ShownMoved,
  TextMalformed,
} from "@civicsmith/slice-case-evidence";
import type {
  AcceptedWork,
  CaseDay,
  CaseMoment,
  Credit,
  HomeDetail,
  OutwardAct,
  RiskTier,
  ShownGenuine,
  StandardAccess,
} from "@civicsmith/slice-case-facts";
import type { CheckFault, DocumentCheck, HourToldBy, RecordCheck } from "@civicsmith/slice-case-judging";
import type { Citing } from "@civicsmith/slice-citing";
import type { Contents, PieceNamed } from "@civicsmith/slice-content";
import type { CandidateId, Contradictions, ToDisclose } from "@civicsmith/slice-contradiction";
import type { Docket } from "@civicsmith/slice-docket";
import type { DocketSigning } from "@civicsmith/slice-docket-signing";
import type { ImportedFindingRef, Importing } from "@civicsmith/slice-import";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { Looks } from "@civicsmith/slice-looks";
import type { Network, WeeksToOpen } from "@civicsmith/slice-network";
import type { LookAgain, OpenedTo, ProjectStances } from "@civicsmith/slice-project-stances";
import type { EditionRef, EntryRef, PublicDocket } from "@civicsmith/slice-public-docket";
import type { PublicRead } from "@civicsmith/slice-public-read";
import type { EditionRefusal, Publication, RemovedFrom } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Registers } from "@civicsmith/slice-registers";
import type { CopyUnmade, CoveredCopy, CoverUnmade, Renditions } from "@civicsmith/slice-renditions";
import type {
  Composed,
  DemandKindReader,
  DraftWhole,
  EvidencePart,
  MissingToldTo,
  ReviewCopies,
} from "@civicsmith/slice-review-copies";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Standards } from "@civicsmith/substrate-standards";
import type { Ties } from "@civicsmith/substrate-ties";
import type { Time } from "@civicsmith/substrate-time";
import {
  CHECK_VOIDS as CHECK_VOIDSImpl,
  CHECKED as CHECKEDImpl,
  FORESEEN_VOIDS as FORESEEN_VOIDSImpl,
  UNREAD_AS as UNREAD_ASImpl,
  WANTED_AS as WANTED_ASImpl,
} from "./src/checked.ts";
import {
  acknowledgedAfter as acknowledgedAfterImpl,
  caseWasPublished as caseWasPublishedImpl,
  tellOutcomes as tellOutcomesImpl,
} from "./src/closing.ts";
import { composeCase as composeCaseImpl } from "./src/compose.ts";
import {
  acknowledgeForCase as acknowledgeForCaseImpl,
  CASE_CHECKS_PACKAGE as CASE_CHECKS_PACKAGE_IMPL,
  expungeFromChecks as expungeFromChecksImpl,
} from "./src/declare.ts";
import { judgeCase as judgeCaseImpl } from "./src/judge.ts";
import { whatMoved as whatMovedImpl } from "./src/moved.ts";
import { judgeCaseNow as judgeCaseNowImpl } from "./src/now.ts";
import {
  CASE_CHECKS_READINGS as CASE_CHECKS_READINGS_IMPL,
  caseChecksRebuild as caseChecksRebuildImpl,
} from "./src/readings.ts";
import { checksExpungedUnderHold as checksExpungedUnderHoldImpl } from "./src/removing.ts";
import { caseStates as caseStatesImpl, seenOfCase as seenOfCaseImpl } from "./src/seen.ts";
import { startCaseChecks as startCaseChecksImpl } from "./src/start.ts";
import {
  registerDeterminations as registerDeterminationsImpl,
  registerOutwardActs as registerOutwardActsImpl,
} from "./src/state.ts";

// ---- starting ----

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package declares to the store and to ops: its name, a project's scope, its tables and its dependencies.
 *  What owners acknowledged, with their reasons, that something was expunged, and which outcomes are still to be told
 *  as published are exported. The secrets by which `AsShown` of `slice/case-evidence` is made never are. None of its
 *  tables is a source's, and none holds a case or any part of one. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_CHECKS_PACKAGE: PackageDeclaration<ProjectScope> = CASE_CHECKS_PACKAGE_IMPL;

/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_CHECKS_READINGS: OwnerReadings = CASE_CHECKS_READINGS_IMPL;

/** The handle of this package, given by the composition root to `slice/case-preparation`, to the two packages that fill
 *  its slots, and to whoever reads a feed here. */
export type Checking = Branded<object, "Checking">;

/** What this package is given at startup: its store handle, which names no project yet; its hold on ops; the handles
 *  of the packages a case is composed from and judged by; authority's readers; the team's slug; the team's
 *  jurisdiction, by whose calendar and zone the days of the world are read; the kinds of lawful demand; the context
 *  over the whole record, by which `mayShow` of the composer asks what no caller asks; the clock and the randomness.
 *  An instant that would tell of an unnamed source is never read in that zone (`momentOf` of `slice/case-evidence`). */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseChecksStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly evidencing: Evidencing;
  readonly caseDrafts: CaseDrafts;
  readonly copies: ReviewCopies;
  readonly docketSigning: DocketSigning;
  readonly filings: Docket;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly contradictions: Contradictions;
  readonly importing: Importing;
  readonly registers: Registers;
  readonly network: Network;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly sources: Sources;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly ties: Ties;
  readonly time: Time;
  readonly money: Money;
  readonly analysis: Analysis;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly standards: Standards;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly cover: CoverReader;
  readonly position: PositionReader;
  readonly counselMatter: CounselMatterReader;
  readonly ownMatter: OwnMatterReader;
  readonly owners: ProjectReader;
  readonly joined: JoinedReader;
  readonly hidden: HiddenReader;
  readonly stake: StakeReader;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; gives `slice/review-copies` its composer (`registerDraftComposer`), by which a
 *  review copy shows the evidence of a draft and what is missing from it, and `slice/docket-signing` what a case signed
 *  today would have to disclose (`registerLateDisclosures`, in the codes of `LateDisclosureCode`), `slice/docket` what a
 *  document holds of a standard that is sold (`registerSoldTexts`), by the judgment a case is held to, and
 *  `substrate/norms` what tells of documents' texts (`registerTextsRead`); provides every op below; and returns the
 *  handle, or refuses. Called once, by the composition root, after `startCaseEvidence` of `slice/case-evidence`. It has
 *  no consumer.
 *
 *  The composer composes by `composeCase` and judges by `judgeCase`, all of it. It gives each thing wanted as the check
 *  it would fail (`WANTED_AS`, `UNREAD_AS`), and each fault and want with who may be told it (`told`). A member who has
 *  not said how they would be named is credited to the team in a copy, which names nobody, and the case is said to lack
 *  it. What a copy rested on it answers for by itself (`stands`, `sees`, `mayShow` of `DraftComposer`), waiting for
 *  nothing: what it can't tell may not be shown.
 *
 *  What a published case would have to disclose is told by a key that is the same each time, the code with the ids of
 *  the finding, the leg and the thing; and as `null`, never as nothing, where any part of it can't be told. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export const startCaseChecks: (
  start: CaseChecksStart,
) => Outcome<
  Checking,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaseChecksImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed goes on past
 *  the last position given, and new secrets are drawn, so nothing shown before can be acknowledged by it. An
 *  acknowledgment that came with the copy stands while its thing does. The composition root registers it with the
 *  package that puts a copy back. */
export const caseChecksRebuild: (checking: Checking) => OwnerRebuild = caseChecksRebuildImpl;

// ---- what an owner acknowledges ----

/** Nobody asked again for what confirms the document's capture since this draft came to rest on it: it is asked for
 *  first (`readyEvidence` of `slice/case-evidence`), and acknowledged only if it is still missing. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type NotAskedAgain = "not_asked_again";

/** Which owner acknowledged something, and when. */
// canon:kz6rn4 — The disclosure is stated and attributed
export type Acknowledged = { readonly by: Actor; readonly at: Instant };
/** Takes one thing the case may carry only where an owner says that they know of it, as `checkCase` of
 *  `slice/case-preparation` showed it, and records that this owner acknowledged it, and when:
 *  - a conflict in the record that bears on a finding, which the case then states with who acknowledged it. The
 *    publisher's words on it, if any, are the draft's;
 *  - a document a relied-on finding rests on of whose capture the case can't show all that would confirm it (`Lacking`
 *    of `slice/case-evidence`), with why the case relies on it all the same, which it states for good, so a reason that
 *    begins with a web address is `text_malformed`. The case marks it "self-attested only". A capture a named member
 *    made is one like any other. It is taken only once that was asked for again (`readyEvidence`); a timestamp that
 *    waits for a day to end counts as asked, and so does an archive's copy nobody had asked for;
 *  - in a member's own matter, that nothing in the case as it was shown is about a private person the matter concerns.
 *
 *  It holds for this draft while the thing stands as it was shown, and ends when that moves. What came since by asking
 *  again ends no acknowledgment of a case already prepared, which states what it could show then. Acknowledged again,
 *  the later stands. It is no confirmation of anything, and nothing is acknowledged by default or all at once. Admitted
 *  to a session of an owner. Rung: reasoned. */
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

// A fault is a check that fails, by its code; a want is what the case can't state yet, and names the check it would
// fail; a notice stops nothing. `CHECKED` has the checks that need the record, what the published record would refuse,
// and those of the document that a want stands for. Every other is judged over the document's text, which doesn't change.

/** Where a fault is, as `slice/case-judging` says it. */
type FaultPlace = Omit<CheckFault, "check" | "hour">;
/** One fault: the check, of either kind, and where; for a person named without a recorded basis, or a name that would
 *  tell of a source, that name; what tells the hour, for `hour_told`; and who may be told of it: whoever reads a review
 *  copy, the members who have joined, or the owners alone, where why would tell of a person, a source or a tie. A fault
 *  is stated by its codes and what the case itself holds, and never says who a source or an unnamed member is. Of a
 *  withdrawal that waits, that one waits is all that is said, and never at which document, though the owner may see it.
 *
 *  `not_publishable` is that the published record would refuse the case as it stands (`foreseeEdition` of
 *  `slice/publication`), by its own reason `why`, and, where a docket entry stands in the way, which: a document that
 *  was deleted as unlawful to hold and that no owner let in again. Each is told whichever edition it is, since a next
 *  edition is judged by its documents and never by what an earlier one was allowed. Where the reason lies behind a
 *  document, in the archive it was cut from or the file its row came from, the document is named and not what is behind
 *  it. It is told to owners alone. The finding does without the document, or an owner acts on the entry in the docket.
 *
 *  What is to be done of each thing that tells the hour (`HourToldBy`):
 *  - `timestamp`, `archived_copy`: it is left out (`leaveOutOfCase` of `slice/case-evidence`), or the finding does
 *    without the document;
 *  - `signed_account`: it is left out, or signed anew without the time;
 *  - `older_id`: the material is captured again;
 *  - `no_day`: a member states the day the material came in;
 *  - `receipt_id`: the words it stands in are written again, or the case does without them;
 *  - `draft_words`: they are written again;
 *  - `record_words`: whoever keeps them changes them, or the case does without;
 *  - `instant`, `order`: nothing by a member. Preparing states each such moment by its day and lists the material in
 *    the order of the digests, so one of these is a fault of ours.
 *
 *  `unmade` says that the check could not be made and found nothing: then it has no place, and whether the case would pass
 *  it is undetermined; and `not_publishable` has no `why`.
 *
 *  A person is named by any name the record holds of them, in every place where the team's own words stand, what it says
 *  of a document among them, compared as the record compares names: without case, spacing and punctuation, but with its
 *  accents, so "Jose" isn't found where the record holds "José" alone. It counts where it is written as the record writes
 *  it: each word that begins there with a capital does in the case too, or, of a name kept all in capitals, the last. In
 *  a script that has capitals, words with none among them never count, though the record writes the name so. One of two
 *  to twelve words that doesn't count is told in a notice (`name_in_small_letters`), and one word in small letters, which
 *  may be any word, in none. A name that may mean several people is borne out where the case has a basis for one.
 *
 *  In a member's own matter, a person named as a private party, or on their consent alone, is one named without a basis
 *  (`person_without_basis`). */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type CaseFault = { readonly told: MissingToldTo; readonly unmade: boolean } & (
  | ({ readonly check: "withdrawal_waiting"; readonly name: null; readonly hour: null } & {
      readonly [Place in keyof FaultPlace]: null;
    })
  | ({ readonly check: "hour_told"; readonly name: null; readonly hour: HourToldBy } & FaultPlace)
  | ({
      readonly check: Exclude<DocumentCheck | RecordCheck, "withdrawal_waiting" | "hour_told">;
      readonly name: string | null;
      readonly hour: null;
    } & FaultPlace)
  | ({
      readonly check: "not_publishable";
      readonly why: EditionRefusal | null;
      readonly by: EntryRef | null;
      readonly name: null;
      readonly hour: null;
    } & FaultPlace)
);

/** What a case says of a conflict in the record: in tension and not yet resolved; explained, and not yet shown; held
 *  irreconcilable by the team; or that the finding rests on a side in conflict with a record not shown, which is
 *  highlighted, and is said where the owner, or not every member, may see the other side. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:cg6zej — Publication ceremony
export type ConflictStated = Exclude<ToDisclose["standing"], "unseen"> | "record_not_shown";

/** What a case can need and not have yet. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Wanted =
  /** An observation, or a member's word for a document, has no level of credit in force, chosen for this edition or kept
   *  from the last (`CreditShown` of `slice/case-evidence`); or the publisher has not said how they would be named. Whose
   *  it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit"; readonly for: Exclude<CreditedFor, "everything_else"> }
  /** The level in force for an observation, or a member's word for a document, is kept from the last edition, and its
   *  member has not been asked again for this one (`askForCredits` of `slice/case-evidence`). Once asked it is wanted
   *  no more, whether or not they answer. Whose it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit_asked"; readonly for: Exclude<CreditedFor, "everything_else" | "publishing"> }
  /** A photo, one that only supports a finding included, that no member has checked. */
  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  | { readonly want: "photo_check"; readonly document: Id<string> }
  /** No member looked through the document for a person's home address or telephone number, as it stands, for this case
   *  (`checkHomeDetails` of `slice/case-evidence`). */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | { readonly want: "home_details_check"; readonly document: Id<string> }
  /** Civicsmith can't tell whether a standard that is sold stands in this file, whose words aren't all read, or which has
   *  others in it, or may: of an archive, a file there. It may be one published in an earlier edition or on the docket,
   *  where a document of this one adds to a text that may be in it. A member opens it and says so (`saySoldText` of
   *  `slice/renditions`). It is wanted only where the team holds or held such a standard, and again once another is
   *  declared. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | { readonly want: "sold_text_check"; readonly document: Id<string> }
  /** What is to be covered in a document can't be, and why: a member marks the other places where it stands, says that it
   *  is no person's where that is so, or the finding does without the document. */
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
   *  again for this draft, `null` for never: before it can be acknowledged it is asked for, but as `acknowledgeForCase`
   *  says. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
  | {
      readonly want: "self_attested_acknowledged";
      readonly document: Id<string>;
      readonly lacking: readonly Lacking[];
      readonly askedAgain: Instant | null;
      readonly shown: AsShown;
    }
  /** The case withholds the source of this document or observation, and no owner has said how that source knows, or
   *  that it is not safe to say (`sayHowTheyKnow` of `slice/case-evidence`). */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "how_they_know"; readonly material: Id<string> }
  /** A member whose word for a document of a withheld source the case would carry hasn't said whether they know who
   *  that is, which the case states (`unsaid` of `SourceHere` of `slice/case-evidence`). It is asked of them
   *  (`askForCredits` there), and is met by `sayKnowsSource` of `intake/sources`, or, of one who may not see the
   *  source, as they choose their level. Which of the two, and whose word it is, is not said. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "knows_source"; readonly for: { readonly attested: Id<string> } }
  /** What shows this document genuine came without its words from another copy of the team's (`GenuineKept` of
   *  `intake/sources`), so a member states it again before the case can. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "genuine_stated"; readonly document: Id<string> }
  /** The project is a member's own matter, and its owner has not said, of the case as it stands, that nothing in it is
   *  about a private person the matter concerns, which no check can read in the words. */
  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  | { readonly want: "own_matter_stated"; readonly shown: AsShown }
  /** Something missing from another team's finding, or not shown of it, has no words yet from whoever accepted it: one
   *  that a leg rests on, or, in `accepted`, one that a determination does. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | ({ readonly want: "acceptance_words" } & (
      | { readonly finding: QuestionId; readonly leg: number }
      | { readonly accepted: ImportedFindingRef }
    ))
  /** A finding chosen for the case, or something it rests on, is not one this owner may see; it is named by its entry
   *  in the draft. Another owner who may see it can prepare the case. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  | { readonly want: "in_your_sight"; readonly entry: EntryKey }
  /** The record doesn't hold what would overturn a finding of the case, nor that anyone accepted that nothing was named:
   *  nobody said either, or what was said was removed for good. */
  | { readonly want: "falsifier_stated"; readonly finding: QuestionId }
  /** Whether a finding is against an office was never answered of the version stated though it is due, words of the
   *  answer were removed for good, or a yes wouldn't be taken now (`judgeOfficeAnswer` of `slice/citing`): whoever
   *  concluded it concludes it again, and answers. */
  // canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
  | { readonly want: "office_answered"; readonly finding: QuestionId }
  /** A leg can't stand in the case as it cites its thing: what it quotes can't be shown beside what is covered in its
   *  document, and it cites a whole paragraph, or another passage; or it rests on a connection or an occurrence that the
   *  record derives no more, or a connection that it doesn't derive as of the day the leg names, and cites it as it stands
   *  now, or does without. */
  | { readonly want: "cited_again"; readonly finding: QuestionId; readonly leg: number }
  /** A calculation can't be stated until a member acts: nobody has had its workbook recomputed, or its file couldn't be
   *  read then; the workbook can't travel whole; no cell of it gives a result; or it comes to something else now, what it
   *  came to is kept only in part, and it is made again. */
  // canon:fp4kz9 — What the case file holds
  | {
      readonly want: "calculation_stated";
      readonly calculation: Id<"CALC">;
      readonly why: "not_recomputed" | "not_whole" | "no_result" | "kept_in_part";
    }
  /** A part of the case could not be read from the record, so it cannot be stated, nor stated to be empty. It stands
   *  beside what else is wanted of a part that isn't stated. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | { readonly want: "readable"; readonly part: EvidencePart }
  /** The draft holds commentary or narrative, or a sentence framed under a declared bias, which no case carries. */
  // canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  | { readonly want: "factual_only" }
  /** The team has no public address yet, which every case gives as its point of contact. */
  // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
  | { readonly want: "team_address" };

/** Something the case needs and does not have yet, for want of which part of it cannot be stated; and who may be told
 *  that it is wanted. To the owners alone: a word for a document, which tells that it came off the record; how a source
 *  the case withholds knows, who knows them and what shows their document genuine, which tell that somebody unnamed gave
 *  it; a conflict; a part out of the owner's sight; a document nothing confirms; a member's own matter. To the members
 *  who have joined at most: an observation with no level chosen, or whose member is to be asked again; a file to be
 *  opened for a text that is sold. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export type CaseWant = {
  readonly told: MissingToldTo;
} & Wanted;

/** Why a check would no longer hold: what moved. `edition_overtaken` is that another edition of the case was published
 *  since, another edition it states moved on, or another case published a version of a finding it states;
 *  `material_deleted`, that something it brings was deleted for cause. `check_fails` is a check with no cause of its own
 *  here, or one whose cause is told to owners alone: a person named without a basis or on another than was recorded, a
 *  tie, evidence that is not independent, or that the case was prepared in another form than this program writes.
 *  `checkCase` of `slice/case-preparation` tells an owner which. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type MovedCause =
  /** Whoever prepared it is an owner no more, or may no longer see all that it rests on. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "preparer_changed"
  /** The project or a finding came to be a counsel matter. */
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  | "counsel_matter"
  /** A finding it pins is at another version, or its strength reads otherwise, or the project concludes it no
   *  longer. */
  | "finding_moved"
  /** What may be published of a source changed, a withdrawal that waits included, or who knows one the
   *  case withholds, how that one knows, or what shows their document genuine. */
  | "source_lapsed"
  /** An acceptance of another team's finding lapsed, or its issues changed. */
  | "acceptance_lapsed"
  /** A photo's marks, a document's copy, or a member's word on what is covered or is a person's changed; or something was
   *  left out for the hour it tells, or put back. */
  | "copy_lapsed"
  /** A document, a question or a comment it states was removed, or a document taken out of use. */
  | "material_removed"
  /** A member chose another level of credit. */
  | "credit_changed"
  /** The project declared another bar. */
  | "bar_changed"
  /** The declared bias in force changed. */
  | "lens_changed"
  | "stake_changed"
  /** A conflict in the record came to bear on a finding, or one it states moved. */
  | "conflict_moved"
  /** A calculation it states changed, its method note or a check of it included. */
  | "calculation_changed"
  /** A standard it states is held otherwise now: how its text may be had, or whether it binds the body; or of one that it
   *  doesn't name it came to be told that a document it brings holds its text, or may, or no more; or a member's word on
   *  what stands in a file holds no longer, or is another. */
  | "standard_changed"
  /** A register's row it states changed, went or came back. */
  | "register_changed"
  /** The team's outward acts, or the risk class a member stated, changed. */
  | "actions_changed"
  /** A determination on a finding of the case was made or replaced, or came to read undetermined or live; or an outcome
   *  was carried to the case, withdrawn, or came to hold or not to. One that waits for a held case to be published
   *  changes nothing until it waits no more. */
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  | "determination_changed"
  | "edition_overtaken"
  | "material_deleted"
  | "check_fails";

/** What tells that something a check covers moved.
 *  - By a feed, one undone included: `stances` (`projectChangedAfter` of `slice/project-stances`), `questions`
 *    (`questionsChangedAfter` of `slice/inquiry`), `conflicts` (`contradictionsChangedAfter` of `slice/contradiction`),
 *    `imports` (`importChangesAfter` of `slice/import`), `sources` (`attributionsChanged` of `intake/sources`),
 *    `file_use` (`useChangesAfter` of `intake/file-safety`), `removals` (`documentsGone` of `intake/withholding` and
 *    `observationsChangedAfter` of `slice/content`), `rows` (`rowsMovedAfter` of `slice/registers`), `norms`
 *    (`normsChangedAfter` of `substrate/norms` and `bindingsChangedAfter` of `substrate/norm-binding`), `lens`
 *    (`lensMovedAfter` of `slice/bias`), `published` (`movesAfter` of `slice/publication`), `evidence`
 *    (`evidenceMovedAfter` of `slice/case-evidence`), `outward_acts` and `determinations` (the slots below), and
 *    `acknowledged` (what owners acknowledged here).
 *  - `pinned`: by the act, the copy or the mark its owner gives of how a thing stands, compared with the one the case
 *    was composed from, so that one undone is seen too: a photo's marks and a document's copy, a calculation with its
 *    checks, whether what it was given still reads the same, a tie disclosed to the project, which legs share an
 *    origin, and a connection or an occurrence that a leg rests on.
 *  - `now`: by how the thing stands at each look, read at once and without a caller, since its owner tells of no
 *    change: a stake, the counsel mark, a withdrawal that waits, what the published record would refuse
 *    (`foreseeEdition` of `slice/publication`), whether a comment's words or a reader's name were expunged
 *    (`saidExpunged` of `slice/review-copies`), whether whoever prepared the case is an owner still and may see what it
 *    states, and the basis and cites of each person it names (`draftHeld` of `slice/case-drafts`). Of a thing not open
 *    to every member the case keeps which projects open it: it is seen by whoever has joined one, or, of a question,
 *    while one isn't hidden. One made and undone between two looks goes unseen. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type MoveTold =
  | "stances"
  | "questions"
  | "conflicts"
  | "imports"
  | "sources"
  | "file_use"
  | "removals"
  | "rows"
  | "norms"
  | "lens"
  | "published"
  | "evidence"
  | "outward_acts"
  | "determinations"
  | "acknowledged"
  | "pinned"
  | "now";

/** One check's line in the table: `wants`, what is wanted where it would fail for want of something; `voids`, what a
 *  prepared case is void by once it fails; `told`, what tells of that; `asOf`, whether it is judged as things stand or
 *  as they stood when the case was prepared; and `last`, whether the last look asks it too, which waits for nothing.
 *  Each list is exact. A line that says neither of the last two is judged as things stand, by the last look too. */
export type CheckedLine<W, V, T, A = "now", L = true> = {
  readonly wants: Readonly<W>;
  readonly voids: Readonly<V>;
  readonly told: Readonly<T>;
  readonly asOf: A;
  readonly last: L;
};

type CheckRow = CheckedLine<Wanted["want"][], MovedCause[], MoveTold[], "now" | "prepared", boolean>;
type CheckTable = Readonly<Record<RecordCheck | "not_publishable", CheckRow>> &
  Readonly<Partial<Record<DocumentCheck, CheckRow>>>;

/** The table itself, where every cause and every want but an unreadable part stands in some row; else nothing. */
type EachOnce<T extends CheckTable> = {
  [C in keyof T]: T[C] extends CheckRow ? T[C]["wants"][number] | T[C]["voids"][number] : never;
}[keyof T] extends infer Met
  ? [Exclude<MovedCause | Exclude<Wanted["want"], "readable">, Met>] extends [never]
    ? T
    : never
  : never;

/** The one table of the checks. Every function that judges a case goes by it, and a check, a cause or a want that lacks
 *  in it does not compile. A row with no cause is judged of the moment and the words the case was prepared with, and so
 *  is what was lacking to confirm a document: something that came since makes no case untrue. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const CHECKED: EachOnce<{
  readonly counsel_matter: CheckedLine<[], ["counsel_matter"], ["now"]>;
  readonly finding_moved: CheckedLine<[], ["finding_moved", "bar_changed"], ["stances", "questions", "pinned"]>;
  readonly contradiction_undisclosed: CheckedLine<
    ["conflict_acknowledged"],
    ["conflict_moved"],
    ["conflicts", "acknowledged"]
  >;
  readonly material_not_in_use: CheckedLine<
    [],
    ["material_removed"],
    ["file_use", "removals", "questions", "stances", "now"]
  >;
  readonly source_not_consented: CheckedLine<[], ["source_lapsed"], ["sources", "now"]>;
  readonly withheld_source_misstated: CheckedLine<
    ["knows_source", "genuine_stated"],
    ["source_lapsed"],
    ["sources", "evidence"]
  >;
  readonly self_attested_misstated: CheckedLine<[], ["check_fails"], ["acknowledged"], "prepared", true>;
  readonly withdrawal_waiting: CheckedLine<[], ["source_lapsed"], ["now"]>;
  readonly person_without_basis: CheckedLine<
    ["credit", "credit_asked", "own_matter_stated"],
    ["credit_changed", "check_fails"],
    ["evidence", "acknowledged", "now"]
  >;
  readonly acceptance_lapsed: CheckedLine<[], ["acceptance_lapsed"], ["imports"]>;
  readonly statement_repeated: CheckedLine<[], ["edition_overtaken"], ["published"]>;
  readonly copy_outdated: CheckedLine<[], ["copy_lapsed"], ["pinned"]>;
  readonly home_details_unchecked: CheckedLine<["home_details_check", "cover"], ["copy_lapsed"], ["evidence"]>;
  readonly home_detail_told: CheckedLine<[], ["check_fails"], ["pinned"], "now", false>;
  readonly unpublished_reference: CheckedLine<[], ["check_fails"], ["published"]>;
  readonly independence_misstated: CheckedLine<[], ["check_fails"], ["questions", "sources", "pinned"], "now", false>;
  readonly edition_misstated: CheckedLine<[], ["edition_overtaken"], ["published"]>;
  readonly tie_undisclosed: CheckedLine<[], ["check_fails"], ["pinned"]>;
  readonly standard_misstated: CheckedLine<["sold_text_check"], ["standard_changed"], ["norms", "pinned"]>;
  readonly stake_misstated: CheckedLine<[], ["stake_changed"], ["now"]>;
  readonly extract_misstated: CheckedLine<[], ["register_changed"], ["rows"]>;
  readonly calculation_misstated: CheckedLine<["calculation_stated"], ["calculation_changed"], ["pinned"]>;
  readonly actions_misstated: CheckedLine<[], ["actions_changed"], ["outward_acts"]>;
  readonly determination_misstated: CheckedLine<[], ["determination_changed"], ["determinations"]>;
  readonly outcome_misstated: CheckedLine<[], ["determination_changed"], ["determinations"]>;
  readonly lens_misstated: CheckedLine<[], ["lens_changed"], ["lens"]>;
  readonly searched_misstated: CheckedLine<[], [], [], "prepared", false>;
  readonly machine_drafts_misstated: CheckedLine<[], [], [], "prepared", false>;
  readonly framing_carried: CheckedLine<["factual_only"], [], [], "prepared", false>;
  readonly not_publishable: CheckedLine<
    [],
    ["material_deleted", "edition_overtaken", "preparer_changed", "material_removed", "check_fails"],
    ["published", "now"]
  >;
  readonly material_not_presentable: CheckedLine<
    ["photo_check", "copy", "other_material"],
    ["copy_lapsed"],
    ["pinned"]
  >;
  readonly withheld_source_unexplained: CheckedLine<["how_they_know"], ["source_lapsed"], ["evidence"]>;
  readonly self_attested_undisclosed: CheckedLine<
    ["self_attested_acknowledged"],
    ["check_fails"],
    ["acknowledged"],
    "prepared",
    true
  >;
  readonly chain_incomplete: CheckedLine<
    ["in_your_sight", "falsifier_stated", "office_answered", "cited_again"],
    ["preparer_changed"],
    ["now"]
  >;
  readonly acceptance_incomplete: CheckedLine<["acceptance_words"], ["acceptance_lapsed"], ["imports"]>;
  readonly metadata_missing: CheckedLine<["team_address"], [], [], "prepared", false>;
}> = CHECKEDImpl;

/** The cause a held case is void by for each reason the published record would refuse it; `null` for one that passes or
 *  settles nothing, such as a file on its way out: it is `untold`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const FORESEEN_VOIDS: {
  readonly [R in EditionRefusal]: R extends "edition_held" | "edition_stale" | "finding_edition_differs"
    ? "edition_overtaken"
    : R extends "material_unlawful"
      ? "material_deleted"
      : R extends "signer_not_owner"
        ? "preparer_changed"
        : R extends "bytes_unknown"
          ? "material_removed"
          : R extends "case_not_drawn" | "case_other_project"
            ? "check_fails"
            : null;
} = FORESEEN_VOIDSImpl;

/** The check each thing wanted would fail were the case published without it, by which a review copy lists it. It is
 *  read from `CHECKED`. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const WANTED_AS: {
  readonly [W in Exclude<Wanted["want"], "readable">]: {
    readonly [C in keyof typeof CHECKED]: W extends (typeof CHECKED)[C]["wants"][number] ? C : never;
  }[keyof typeof CHECKED];
} = WANTED_ASImpl;
/** The same for a part that could not be read: the check that holds a case to that part. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:8ghvb1 — Undetermined is a first-class answer
export const UNREAD_AS: Readonly<Record<EvidencePart, DocumentCheck | RecordCheck>> = UNREAD_ASImpl;

/** For each check that needs the record, the causes a held case is void by once it would fail, read from `CHECKED`. Every
 *  check a second judging could refuse has one, so no case that signing would refuse is told as held. A want that comes
 *  to be is a cause by its check; a part that can't be read is `undetermined`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export const CHECK_VOIDS: { readonly [C in RecordCheck]: (typeof CHECKED)[C]["voids"] } = CHECK_VOIDSImpl;

/** Something in the case only a reader can judge, where a source is unnamed: whether its words tell the hour or the day
 *  the source's material came in, or who they are; and whether what is said to show their document genuine is independent
 *  of them and of the team, since the document then keeps its letter and needs nobody's word. */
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

/** A determination, by its id, or an outcome, by the act that carried it. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export type Waiting = { readonly determination: Id<string> } | { readonly carried: string };

/** What rests on what is left: a leg, by its finding and its place there; the conflicts on a finding; a calculation; or,
 *  stated or left out, an event of the timeline, a determination or an outcome. */
export type RestsOnLeft =
  | { readonly finding: QuestionId; readonly leg: number }
  | { readonly conflictsOn: QuestionId }
  | { readonly calculation: Id<"CALC"> }
  | { readonly event: Id<string> }
  | Waiting;

/** Something an owner is shown before they prepare and before they sign, which refuses nothing. */
export type CaseNotice =
  /** The case republishes these documents in full; whether it may, copyright included, is the team's to judge. */
  // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
  | { readonly notice: "republishes"; readonly documents: readonly Id<string>[] }
  /** Something of a person is covered in this document: what; what its copy leaves out besides; whether it may show words
   *  that nobody could read; whether the document's own address, or an archive's copy, which the case gives, still shows
   *  the whole to anyone; and whether an edition already published states the document's own fingerprint unsealed, by
   *  which what is covered may be found by trying. */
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
  /** What the case would tell of a source, which is permanent once published, and why it may. */
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:f5684r — A consent covers one entry for one audience
  | { readonly notice: "source_shown"; readonly document: Id<string>; readonly shown: readonly AsData<Shown>[] }
  /** What shows a withheld source's document genuine, and the member who said so, whom the case never names: whether it
   *  is independent of the source and of the team is the owner's to judge. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | {
      readonly notice: "shown_genuine_by";
      readonly document: Id<string>;
      readonly shown: ShownGenuine;
      readonly by: Actor;
    }
  /** Something was taken for cause from the last edition of this case, which stands: a document destroyed as
   *  unlawful to hold; by which entries. This edition is judged by its own documents (`not_publishable`). */
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  | { readonly notice: "taken_from_the_last"; readonly at: EditionRef; readonly by: AsData<RemovedFrom["by"]> }
  /** A document was fetched signed in, so it may hold a key to that member's session. */
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  | { readonly notice: "fetched_signed_in"; readonly document: Id<string> }
  /** An unnamed source's material came in on this day, by UTC. Published before it ends, the case shows by its publishing
   *  time that the material was in by then. */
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
  /** Two to twelve words that may be the name of a person the record knows, and don't count as naming them (`CaseFault`),
   *  as "may grant" of May Grant, or any in small letters alone; where first. The case names them nowhere else, and gives
   *  no basis for them; whether it means them is the owner's to judge. */
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  | ({ readonly notice: "name_in_small_letters"; readonly name: string } & FaultPlace)
  /** Something was left out of the case because it would tell the hour (`leaveOutOfCase` of `slice/case-evidence`). */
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
  /** Of this document only the passages relied on go along, since it holds a text not known to be free to publish, whether
   *  or not a leg names the standard whose it is: how the case cites that, and how it may be had. It is cited as itself,
   *  and how it may be had is undetermined, where it only may hold one, or does by a member's word, or brings one to half
   *  of it with what the case and the team's entries on its docket carry already, in every edition, or adds to one where
   *  nobody can tell how much that is, or is an archive with such a file. Another case is another publication, and isn't
   *  counted. Which published file can't be told isn't said: the call may not see it. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | {
      readonly notice: "passages_only";
      readonly document: Id<string>;
      readonly citedAs: string;
      readonly access: Exclude<StandardAccess, "free">;
    }
  /** A search that a sentence cites isn't stated, since what was looked for is words of a text not known to be free to
   *  publish, which no finding rests on, or somebody whom a search read out of one. The sentence cites it no more. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  | { readonly notice: "search_left_out"; readonly look: string }
  /** The case says of a finding against an office that its cause is not established: none was given, or no leg was named
   *  that shows it. */
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | { readonly notice: "cause_not_established"; readonly finding: QuestionId }
  /** The case leaves out the effect written of such a finding, since no leg was named that shows it. */
  | { readonly notice: "effect_left_out"; readonly finding: QuestionId }
  /** A conflict in the record that an owner acknowledged and the case states: what it says of it, `record_not_shown`
   *  being highlighted there; whether the other side is one the owner may not see; whether more stands, or may, in a side they
   *  may see than was read; and who acknowledged it. Beside a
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
      readonly readInPart: boolean;
      readonly acknowledged: Acknowledged;
    }
  /** Conflicts were looked for in what the case's own findings rest on, one level deep (`conflictsToDisclose` of
   *  `slice/contradiction`), and not in what these findings beneath them, those the owner may see, rest on. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  | { readonly notice: "conflicts_not_looked_for"; readonly findings: readonly QuestionId[] }
  /** One side of a conflict that bore on a finding was found wrong, and it is the finding's own. */
  | { readonly notice: "own_side_found_wrong"; readonly finding: QuestionId; readonly conflict: CandidateId }
  /** Something the finding rests on moved since the project concluded it. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | { readonly notice: "look_again"; readonly finding: QuestionId; readonly lookAgain: AsData<LookAgain> }
  /** The project concluded the finding under another declared bias than the one now in force and hasn't looked again; or
   *  that isn't compared yet, or can't be told. The case says so of the finding. */
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  | {
      readonly notice: "bias_debt";
      readonly finding: QuestionId;
      readonly stands: Extract<DebtStands, "open" | "not_compared" | "undetermined">;
    }
  /** Another team's work the finding rests on, and what the case states of it: whether it is shown to be theirs, how many
   *  issues flagged on it are open, and whether its publisher's identity or declared stake was expunged here. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | {
      readonly notice: "rests_on_another_team";
      readonly finding: QuestionId;
      readonly leg: number;
      readonly shownTheirs: boolean;
      readonly openIssues: number;
      readonly publisherRemoved: boolean;
    }
  /** A determination on a finding of this case reads undetermined, so the case leaves it out; a member looks at it
   *  again first if it is to stand there. */
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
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
  /** A passage was removed from these letters since, and something read there bore on this, as whether a norm binds: the
   *  case may go by an older answer. It is this call's alone and in no case. No act ends it: on a norm or a duty it may
   *  stand for good. */
  // canon:tnxf4b — The removal of cited material is never silent
  | {
      readonly notice: "rests_on_what_is_left";
      readonly what: RestsOnLeft;
      readonly removed: readonly RemovedNote[];
    }
  /** The method note of a calculation is published word for word. */
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  | { readonly notice: "method_note"; readonly calculation: Id<"CALC"> }
  /** Something this calculation was given reads otherwise now than when it was made. The case states what it came to then;
   *  a member makes it again first if it is to stand as things are now. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | { readonly notice: "calculation_inputs_moved"; readonly calculation: Id<"CALC"> }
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

/** One finding of the case against the project's bar, for its owners: its question, its role, its strength on each axis,
 *  the sources and credits of this case counted, and the axes on which a relied-on one falls short. The case has none. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export type FindingWeighed = {
  readonly finding: QuestionId;
  readonly key: string;
  readonly role: FindingRole;
  readonly strength: FrozenStrength;
  readonly below: readonly Axis[];
};

/** One document of the case as its owners are shown it before signing: the grade of its capture, `null` for an
 *  observation; whether the case shows it co-attested, and what it could not show; which owner acknowledged that and
 *  why, `null` where none did; and the signed accounts of its capture, with whether the case shows each. The case says whose
 *  one is only of a member credited by name. */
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
  readonly accounts: readonly { readonly words: string; readonly at: Instant; readonly inTheCase: boolean }[];
};

/** Someone or some body the case concerns, an office a finding is against and a vendor its money facts name included,
 *  against whom an owner looks for a tie of their own before saying that they have none undeclared: which, by name;
 *  and whether they declared a tie to it, which the case then discloses at the level they chose. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export type ConcernsShown = { readonly entity: EntityId; readonly name: string; readonly declared: boolean };

// ---- composing it ----

// What a case rests on (`CasePins`) keeps for each cause what will tell that it moved (`MoveTold`): a feed's position,
// read before anything is composed, so that nothing slips between; the act by which a thing came to stand so; or how it
// stood.

/** What a case rests on, as it was composed: of each cause in `CHECKED`, the feed's position, the act or how the thing
 *  stood; every id it reaches; each side its findings hold; and who prepared it. It is given with the case and kept by
 *  `slice/case-preparation`, which reads nothing in it; what the case rests on of its evidence stands beside it
 *  (`EvidencePins` of `slice/case-evidence`). It holds no words, no name and no source. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type CasePins = Branded<JsonValue, "CasePins">;

/** What a case is composed from: the draft whole; how far the rest of the project's thinking would be opened; the case
 *  and edition it is to be, `null` while a new case has no id; the work under which the owner attested their ties
 *  (`attestTies` of `substrate/organisations`), `null` for not yet; and the instant it is prepared, which its caller
 *  reads before it is composed. */
export type CaseAsked = {
  readonly draft: DraftWhole;
  readonly opens: OpenedTo;
  readonly as: EditionRef | null;
  readonly attested: Id<string> | null;
  readonly at: Instant;
};

/** A case composed: the document and its text, as it would be signed, both `null` where a part can't be stated; the
 *  evidence in the form a review copy takes, what is not yet said left open; what it gives `thinkingOf`, by the
 *  record's own digest: every document and observation whose source it withholds, each once, however far the project's
 *  thinking would be opened; the draft's cites resolved; the entries of findings the caller can't see; everything
 *  wanted; the files it would carry; the calculations whose method notes it would publish, with who wrote each; and
 *  what it all rests on. */
export type CaseComposed = Pick<Composed, "evidence" | "cites" | "absent"> & {
  readonly asked: CaseAsked;
  readonly document: CaseDocument | null;
  readonly text: string | null;
  readonly wants: readonly CaseWant[];
  readonly withheld: readonly Sha256Hex[];
  readonly files: readonly FileBehind[];
  readonly notes: readonly { readonly calculation: Id<"CALC">; readonly by: Actor }[];
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
};

/** Takes the handle, the context of a member's session and what a case is composed from, and composes it, or refuses.
 *  It reads every feed's position first, then what the case reaches (`reachOf` of `slice/case-evidence`), its material
 *  (`materialOf`) and its credits (`creditOf`), and the rest from its owners. It writes nothing, draws no id and asks no
 *  outside service; but the first time a project is asked of, its secret is drawn, by which what is shown is known
 *  again (`AsShown`).
 *
 *  It is judged in that member's sight: of a finding they may not see in full it states nothing and wants
 *  `in_your_sight`. It waits for the project's stances, the chains, the copies, other teams' work, conflicts, a
 *  register's rows and what was determined; and asks last what each source may be shown for. While a new case has no
 *  id, or the owner has not attested, the text is composed as though it had one and they had, and says so to nobody but
 *  by `asked`.
 *
 *  A register's row is stated by `extractOf` of `slice/registers`. The address its file was served from is stated as
 *  `null` where the record no longer tells it, the document it was read from having been cut back or expunged, and
 *  never where the record still does; `extract_misstated` judges by the same. An instant is stated through `momentOf`.
 *  What is opened of the project's thinking comes from `thinkingOf` of `slice/project-stances`, which is given what the
 *  case withholds by the record's own digests, never the sealed ones. A bias statement's subject is stated by its name.
 */
// canon:1xppq4 — Case
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const composeCase: (
  checking: Checking,
  ctx: CallContext,
  asked: CaseAsked,
) => Promise<Outcome<CaseComposed, NotASession | DraftUnknown | DraftPublished | DraftAside | CaseTooLarge>> =
  composeCaseImpl;

// ---- judging it ----

/** A case as it was prepared, for judging again: its draft, its text, the case and edition it is, how far the project
 *  would be opened, what it rests on, and when it was prepared. */
export type CaseKept = {
  readonly draft: DraftHere;
  readonly text: string;
  readonly as: EditionRef;
  readonly opens: OpenedTo;
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
  readonly at: Instant;
};

/** A case judged: whether it may be published as it stands, but for the owner's word on their ties; `foreseen`, whether
 *  the published record was asked all that it would refuse, `false` while something wanted leaves no text to ask it of;
 *  every fault, those of the document in the order `CHECKS` lists them and then those of the record; everything wanted;
 *  everything the owner is shown; each document; the project's bar, `null` for none, and each finding against it; and
 *  whom it concerns. */
export type CaseJudged = {
  readonly ready: boolean;
  readonly foreseen: boolean;
  readonly faults: readonly CaseFault[];
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  readonly documents: readonly DocumentShown[];
  readonly bar: Bar | null;
  readonly findings: readonly FindingWeighed[];
  readonly concerns: readonly ConcernsShown[];
};

/** Takes the handle, the context of the member who prepares or prepared a case, in their session, and the case,
 *  composed just now or kept, and runs every check of `CHECKED` and of the document over it, answering all of it and
 *  not the first fault. One composed is judged over what it was composed from; one kept is read anew, by the findings
 *  and versions it pins, whatever its draft says by now but for the basis of each person it names, and each check as of
 *  now or as of when it was prepared, as the table has it.
 *
 *  It asks the published record what it would refuse (`foreseeEdition` of `slice/publication`) and gives each as
 *  `not_publishable`; but for a new case that it has no id yet. That takes a text; a deletion waits for none:
 *  `unlawfulOver` of `slice/public-docket` is asked of all that a case reaches, and each is told once. A check that throws, or whose thing can't be read, is that
 *  check's fault or want, never passed over. Of a case composed that something wanted leaves without a document, it
 *  judges the parts that could be stated. It writes no more than `composeCase` does, and waits, so `slice/case-preparation` asks
 *  `judgeCaseNow` in the turn that writes. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:8ghvb1 — Undetermined is a first-class answer
export const judgeCase: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
) => Promise<Outcome<CaseJudged, NotASession | DraftUnknown>> = judgeCaseImpl;

/** How far everything that moved was dealt with for one prepared case, over all feeds; opaque. */
export type MovedMark = Branded<JsonValue, "MovedMark">;

/** What moved for a prepared case: every cause found; the findings concerned; `untold`, whether something could not be
 *  read, or moved in a way whose bearing on the case only its preparer's own session can work out; `expunged`, whether
 *  something the case states or quotes was removed for good, a comment's words or a reader's name too, so that its text
 *  is given to nobody; and how far this look went. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CaseMoved = {
  readonly causes: readonly MovedCause[];
  readonly findings: readonly QuestionId[];
  readonly untold: boolean;
  readonly expunged: boolean;
  readonly mark: MovedMark;
};

/** Takes the handle, a prepared case and how far it was dealt with before (`null` for as it was prepared), and returns
 *  at once, asking no caller and waiting for nothing, what moved since. Of the evidence it asks `evidenceStill` of
 *  `slice/case-evidence`, with no context, beside the feeds: what that tells of a source is `source_lapsed`; of a
 *  copy, or of what is covered or left out, `copy_lapsed`; of the rest the cause of the same name. It asks
 *  `foreseeEdition` for the preparer, by `FORESEEN_VOIDS`.
 *
 *  An entry of a feed that names something the case states is a cause, without comparing whether it reads the same
 *  again. Four don't say so much:
 *  - *Who gave a document may be told otherwise* (`sources`), after the position of the mark: a cause where the case
 *    shows or withholds its source; of any other document it is `untold`.
 *  - *A conflict changed:* a cause where the case states it, or where it is a duty not resolved or held irreconcilable
 *    and one of its sides is one that a finding of the case holds; `untold` where a side stands in a document that a
 *    leg cites, at another place, so that only `conflictsToDisclose` tells whether it bears. One that only a run over
 *    a hidden project has judged is in no feed, and signing refuses no case for it.
 *  - *A standard, a law or a policy that the case doesn't name changed, or its binding did:* `untold` where the case
 *    states a finding against an office and one of its documents holds that norm's words, or cites it, since a passage
 *    there may be named as what the office had to do. A duty read there is in no feed asked here.
 *  - *A determination* that waits for a held case to be published is no change (`DeterminationsForCases`).
 *
 *  What moved so is settled by `judgeCase` in the preparer's own session: once that finds the case whole, what an answer
 *  given before it began had marked is dealt with, and is `untold` no more. A text of a form or a method this program no
 *  longer writes is `check_fails`. Internal: it applies no sight. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:8ghvb1 — Undetermined is a first-class answer
export const whatMoved: (checking: Checking, of: CaseKept, after: MovedMark | null) => CaseMoved = whatMovedImpl;

/** Takes the handle, the context of the member who prepares or prepared a case, in their session, the case and how far
 *  it was dealt with before, and answers at once, waiting for nothing: every fault of the checks that the last look
 *  asks (`CheckedLine.last`), and what moved. It is asked in the transaction that records a case, and last of all in
 *  the turn in which one becomes public.
 *
 *  It asks the published record as `judgeCase` does, `whatMoved`, and, last, `evidenceStill` of `slice/case-evidence`
 *  with that context, in one turn (rule: withheld first, consent last). A withdrawal is told by its check alone, and
 *  never at which document. Of a text that fails the document's own checks, of which the published record is asked
 *  nothing, each of those is a fault; and of a case without a text it is `untold` that the record would take it. That
 *  whoever prepared it declared or withdrew a tie to anybody it concerns is told here and by `judgeCase` alone
 *  (`tie_undisclosed`), since only their own session may ask. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const judgeCaseNow: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
  after: MovedMark | null,
) => { readonly faults: readonly CaseFault[]; readonly moved: CaseMoved } = judgeCaseNowImpl;

/** Takes the handle, the call's context and what a prepared case rests on, and returns which of its findings the call
 *  may see, and whether it rests on anything the call may not, and no more of that. It answers at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seenOfCase: (
  checking: Checking,
  ctx: CallContext,
  pins: CasePins,
) => { readonly findings: readonly QuestionId[]; readonly unseen: boolean } = seenOfCaseImpl;

/** Takes the handle, what a prepared case rests on and documents, and returns whether it states any of them, or one
 *  stands behind what it states; `null` where that can't be told. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const caseStates: (checking: Checking, pins: CasePins, documents: readonly Id<string>[]) => boolean | null =
  caseStatesImpl;

// ---- once it is published ----

/** Takes the handle, the open transaction in which `slice/case-preparation` closes a published case, in that project's
 *  scope, the draft, the edition and what the case rested on, and in that one commit ends every acknowledgment given
 *  for the draft and writes which outcomes the edition states, to be told (`tellOutcomes`). A second call for the same
 *  edition changes nothing. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:rmtktn — The consequences of a change are written before the record of the change
export const caseWasPublished: (
  checking: Checking,
  tx: Transaction,
  draft: DraftHere,
  as: EditionRef,
  pins: CasePins,
) => void = caseWasPublishedImpl;

/** Takes the handle and a project, tells `slice/success-records` of every outcome of a published edition it hasn't been
 *  told of (`published` of `DeterminationsForCases`), and returns whether none is left. `slice/case-preparation` calls
 *  it right after the commit that closed the case, and its consumer again until none is left. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const tellOutcomes: (checking: Checking, project: Id<string>) => boolean = tellOutcomesImpl;

// ---- removing what may not be held ----

/** A position in one of this package's feeds, of one project. Positions only increase. */
export type ChecksPosition = Branded<number, "ChecksPosition">;

/** Takes a project, the documents that an owner of it relied on though nothing confirmed them, each in its draft, the
 *  ground and why, and removes for good the reasons given (`acknowledgeForCase`), leaving that it was done, on what
 *  ground, by whom and when; and answers how many. Without its reason an acknowledgment counts as none, and a prepared
 *  case that quoted it is void. A published edition does not change by it. The act's own reason can't be cut later, so
 *  one that begins with a web address is `text_malformed`. Under a litigation hold on the project, or on any case of
 *  it, the confidential ground waits, and the other three go on. Admitted to a session of an owner. Rung: terminal; it
 *  asks for the password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromChecks: Op<
  {
    readonly project: string;
    readonly places: readonly { readonly draft: string; readonly document: string }[];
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
> = expungeFromChecksImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project or any case of it, or could not be asked, in order,
 *  for the package that keeps the holds: on what ground, by whom and when, and what the hold was asked of (`over`: the
 *  project, whose hold covers all that is here, as one on any case of it does), by which its placers are found; and
 *  never what went. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const checksExpungedUnderHold: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ChecksPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ChecksPosition | null;
} = checksExpungedUnderHoldImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns for which
 *  drafts an owner acknowledged something since, in order, for whoever counts the weeks in which members worked. It says
 *  nothing of who did or what. Internal: it applies no sight. */
export const acknowledgedAfter: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly worked: readonly { readonly position: ChecksPosition; readonly draft: CaseDraftId; readonly at: Instant }[];
  readonly next: ChecksPosition | null;
} = acknowledgedAfterImpl;

// ---- the slots higher packages fill ----

// `slice/action-dates` fills the first of these and `slice/success-records` the second. Until each has, no case is
// prepared: the parts it would give can't be read, and are wanted as such.

/** What `slice/action-dates` says of a project's outward acts for its case: each act its record of actions is to hold,
 *  by its id, which a draft cites, and in the case document's form, none confidential, weighed inside or a counsel
 *  matter's; and how much harm a wrong filing on this evidence could do, as a member stated it. `null` where it can't
 *  be read. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
export type OutwardActsReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
) => {
  readonly acts: readonly { readonly action: Id<string>; readonly act: OutwardAct }[];
  readonly risk: RiskTier;
} | null;

/** Whether what a slot gives of a case may have changed after a position of the package that fills it, though it was
 *  changed back; whether anything it gave of the case was removed for good since; and the position to ask from next;
 *  `null` where that can't be told, when no case is told as held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type SlotMoved = { readonly moved: boolean; readonly expunged: boolean; readonly next: string } | null;

/** What `slice/action-dates` gives a case: `read`, the acts and the risk (`OutwardActsReader`); `sees`, whether a call,
 *  or, for `null`, a reader outside the team, may be told of each act, at once; and `movedAfter`, at once and asking no
 *  caller, whether anything `read` would give of the case has changed since a position of its own (`null` for the start,
 *  by which a case being composed takes its first). */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type OutwardActsForCases = {
  readonly read: OutwardActsReader;
  readonly sees: (ctx: CallContext | null, project: Id<string>, acts: readonly Id<string>[]) => readonly boolean[];
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
    after: string | null,
  ) => SlotMoved;
};
/** A reader is already registered. */
export type OutwardActsRegistered = "outward_acts_registered";
/** Takes the handle and what `slice/action-dates` gives, and registers it; there is one. Until it is, the record of
 *  actions cannot be read, so no case is prepared: one that said the team did nothing might not be true. A build
 *  without that package is given one that answers no acts and that nothing moved. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerOutwardActs: (
  checking: Checking,
  given: OutwardActsForCases,
) => Outcome<true, OutwardActsRegistered> = registerOutwardActsImpl;

/** What shows something of a determination or an outcome, by the record's own ids: a piece of a document, a question,
 *  or a calculation. */
export type RecordEvidence =
  { readonly piece: PieceNamed } | { readonly question: QuestionId } | { readonly calculation: Id<"CALC"> };
/** How this case states what the record holds, given to whoever states a determination in it: what shows something, by
 *  the places of the case, `notCarried` for what it doesn't carry; the key of a question's finding in the case, `null`
 *  where the case has none or has it at another version than the one asked of; another team's finding as the case
 *  states any it accepts, `null` where no acceptance is in force, or where something of it has no words yet, when no
 *  determination is stated (`acceptance_words`), which alone is waited for; a member, at the level
 *  they chose; and an instant, by the day alone where the hour would tell of an unnamed source. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type StatedInCase = {
  readonly shownBy: (evidence: readonly RecordEvidence[]) => readonly ShownBy[];
  readonly finding: (question: QuestionId, sha256: Sha256Hex | null) => string | null;
  readonly accepted: (finding: ImportedFindingRef) => Promise<AcceptedWork | null>;
  readonly credit: (member: Actor) => Credit;
  readonly moment: (at: Instant) => CaseMoment;
};
/** What the package that keeps determinations gives a case.
 *  - `read` takes the call's context, a project, the case being made, `null` for one with no edition yet, its findings
 *    and how the case states things, and answers in the case document's own form: every determination of the project
 *    that the call may see, stands, and rests on one of the findings, or that an outcome names; the outcomes carried to
 *    the case that hold, in the words they were carried in and nothing else of what is behind them; and, by their
 *    ids, the determinations left out because they read undetermined, the outcomes left out because they hold no more,
 *    and those stated. A cause is given only where a norm was found noncompliant. A determination that rests on any
 *    finding checked and held but not yet published waits: on this case's, since preparing this edition voids that
 *    check; on another's, since nothing of a held case is public. So does an outcome whose breach or cure is such a
 *    determination. Neither is stated, nor is it a fault to leave it out: `waiting` gives each that the call may see,
 *    and it stays carried until an edition states it. It answers `null` where it cannot be read, and says in `unseen`
 *    whether it left out any that the call may not see, which is wanted of the owner as any part out of their sight is.
 *  - `sees` answers at once whether a call may be told of each determination, or outcome by the act that carried it,
 *    with all that it rests on; and `restsOn`, what that is, whoever may see it: each document, and anything else as a
 *    leg names it, and `removed` where words of it, or beneath it, were removed for good; `null` where not all can be
 *    told. By that the composer judges whether a reader outside may be, who is told of nothing whose words were
 *    removed, since a sentence may repeat them; a copy without them stands.
 *  - `removed` answers of each, in the order given, the letters with which something it rests on went, as this call is
 *    told: apart from `read`, since a case is sealed.
 *  - `published` takes a project, outcomes it gave as stated and the edition that states them, after which they wait
 *    for none. It is called once the closing of the case is committed, since `slice/success-records` lives in another
 *    scope, and again until it returned. A second call changes nothing.
 *  - `movedAfter` tells, after a position of its own, whether anything `read` would give of a case has changed, though
 *    it was changed back, and the position to ask from next; `null` where that can't be told, when no case is told as
 *    held. One that waits (`waiting`) isn't told, nor an outcome that does, since a case that states nothing of it is
 *    not changed by it; it is told once it waits no more. `words` names each determination the case states with its
 *    cause, and each outcome it states, none while it is being composed: `expunged` is of those words. It never asks how
 *    a prepared case stands: two held cases would else ask each other without end. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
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
  ) => Promise<{
    readonly determinations: readonly CaseDetermination[];
    readonly outcomes: readonly CaseOutcome[];
    readonly undetermined: readonly Id<string>[];
    readonly ended: readonly string[];
    readonly waiting: readonly Waiting[];
    readonly carried: readonly string[];
    readonly drafted: readonly MachineDraft[];
    readonly unseen: boolean;
  } | null>;
  readonly sees: (ctx: CallContext, project: Id<string>, named: readonly Waiting[]) => readonly boolean[];
  readonly restsOn: (
    project: Id<string>,
    named: readonly Waiting[],
  ) => readonly (
    | readonly (
        | { readonly document: Id<string> }
        | { readonly removed: true }
        | Exclude<LegTarget, { kind: "content" }>
      )[]
    | null
  )[];
  readonly removed: (
    ctx: CallContext,
    project: Id<string>,
    named: readonly Waiting[],
  ) => readonly (readonly RemovedNote[])[];
  readonly published: (project: Id<string>, carried: readonly string[], as: EditionRef) => void;
  readonly movedAfter: (
    project: Id<string>,
    of: {
      readonly case: Id<"CASE"> | null;
      readonly findings: readonly QuestionId[];
      readonly words: readonly Waiting[];
    },
    after: string | null,
  ) => SlotMoved;
};
/** What determinations give is already registered. */
export type DeterminationsRegistered = "determinations_registered";
/** Takes the handle and what `slice/success-records` gives, and registers it; there is one. Until it is, what the team
 *  determined cannot be read, so no case is prepared: one that left a determination out in silence might not be
 *  whole. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerDeterminations: (
  checking: Checking,
  given: DeterminationsForCases,
) => Outcome<true, DeterminationsRegistered> = registerDeterminationsImpl;

// ---- what others are told ----

/** What a case already published would have to disclose were it signed today and does not: a calculation it relies on
 *  comes to something else now, an issue was flagged on another team's work it rests on, or a later check found something
 *  missing from that work. Conflicts in the record are the docket's own to ask of. */
// canon:s6dgdk — Checks other parts assign to publication run with these
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type LateDisclosureCode = "calculation_differs" | "issue_flagged" | "gap_found";
