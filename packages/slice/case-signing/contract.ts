// The contract of `slice/case-signing`: the one act that can't be undone. An owner signs the case they prepared, once,
// with their own key in their own session, and the edition is published as soon as its files are carried. The whole
// case is checked again right before it becomes public.
//
// What is signed, and every check of it, is `slice/case-preparation`'s; whether a signature stands, and all that is
// public, is `slice/publication`'s. This package joins the two: it says what the key will sign, takes the signatures,
// carries the files, asks last whether a source has withdrawn, publishes, and does what follows. It also keeps three
// things that no reader outside is ever told: who signed, in which session; which question a published finding was
// divided from or beside, until that question is published too; and what of a project's thinking would tell of a source
// its cases withhold.
//
// It lives in a project's scope, so every act and read names the project. It keeps no words of a case and no words of a
// member's, so nothing here can need expunging.
//
// Rule: who may act. A signing, a prepared case and a project answer a member who has joined the project; to everyone
// else, an administrator who has not joined included, they answer as ones that do not exist, and nothing differs
// because a signing exists. The signer is the owner who prepared the case, and they alone sign it and go on with its
// publishing. Every other owner asked must have agreed first (rule: the owners' agreement, of
// `slice/case-preparation`). Whether a caller has joined or owns the project is asked of authority at each call, and once more in the
// transaction that writes. That a caller is no owner is told to one who has joined alone.
//
// Rule: by what a document is named. What the key signs, and what is carried, names each document and observation by
// the fingerprint that the prepared text states of it, which is a sealed one where a copy travels in its place. What a
// case withholds is named by the record's own digest instead, since the same bytes under another id would slip past an
// id, and a sealed fingerprint never matches the record's. This package has those digests from `preparedWithheld` of
// `slice/case-preparation`, and keeps none: with a signing and with a judgment it keeps a mark of each, which is that
// digest keyed by a secret of the project's, and it compares marks. So once a document is expunged, nobody without the
// team's own copy can show by its file that the team held it. It gives a digest, a mark or the secret to nobody: no
// answer, item, refusal, count or log line has one. What an edition that is public states keeps its own fingerprints.
//
// Rule: where a signing stands. The first row that fits, at each read. A prepared case, and an edition, has at most one
// signing that is live, which is one that reads `publishing`.
//
//   | Reads | When | Leaves it by |
//   |---|---|---|
//   | `stopped` | a stop was written, which is never done of one whose edition is public: whoever writes it asks that in the same turn | nothing; signing the case again is another signing |
//   | `published` | the published record has the edition with this text's digest (`editionsOf` of `slice/publication`), withdrawn since or not. No mark kept here says so, since the project's rows and the published record commit apart | nothing |
//   | `publishing` | otherwise | the two above |
//
// What moves it to `stopped` is in `StoppedBy`. With the stop, in one transaction: why; the signatures cleared, with
// the digest of the case's text, what the case withholds and what is held to be linked; its files marked to be dropped;
// its To-do. Once its hours are over, or an owner's agreement is missing, nothing of it is carried or published,
// though it reads `publishing` still: whoever comes to it first, an act or `case-publishing`, writes the stop.
//
// Rule: from the signature to the public edition. `signCase` asks, in this order:
//   1. Who calls: the signer. Then the signing that this `SigningRef` names, if one was made. With the same signatures
//      it is answered as it stands, published or stopped included and whether or not the case was signed again since,
//      and nothing is asked of the prepared case, whose check has ended by then; with others, `signing_moved`. They
//      are told apart by a digest over the canonical JSON of the signatures sent, which is kept with the signing for
//      good, also once they are cleared. It is given to nobody and never travels: after a copy is put back, any
//      signatures sent for a signing made before are others.
//   2. The prepared case (`preparedFor`; where its check can't be told, by the text its preparer may read, and
//      `recheck` settles it), `verifyEdition`, the chains of its findings (`chainOf`), `recheck`. Then, waiting for nothing:
//      `clearEdition`, `lastLook`, whether every owner agrees (`ownersAwaited` of `slice/case-preparation`), what was
//      judged since (`ThinkingJudgedSince`), whether the number is still the next, and the signing is recorded. A refusal up to here has left nothing. Recording one stops any other of that
//      edition still live, whose case was replaced.
//   3. The files (rule: a file carried).
//   4. The last road, the only one to `publishEdition`, for `signCase` and `goOnPublishing` alike: `verifyEdition` and
//      `clearEdition` anew, since neither outlives its run, with the time of signing that was recorded and never the
//      present; `recheck`; and `readyEdition`, the last thing waited for. Then in one turn, waiting for nothing: the
//      signing is still live and its hours aren't over, `lastLook`, whether every owner agrees and none took it back
//      since the case was signed, what was judged since, `publishEdition`, `showStake`, and the signing noted. Each of the last three is a commit of its own, none made within another. So
//      the edition is out whole or not at all, and whatever a stop or a defect leaves undone after it is found again
//      (rule: what follows publishing).
//
// Of two presses sent at once, one is recorded and the other answers as it stands. The same key over the same text
// gives the same signature, but after a stop the number is another, so an old request revives nothing. A check that
// falls, a deletion, a withdrawal, a revoked key or an owner who doesn't agree refuses before the signing is recorded,
// and stops it after. Of two calls that go on with one signing, one holds a claim, which expires by itself, and the other answers as
// it stands. Of an end to the hold, another owner's preparing, an agreement taken back or a judgment that a thing tells of a source, and the
// publishing, whichever commits first stands.
//
// Rule: a file carried. One state for each file of a signing, by the digest the text states; nothing is carried before
// the signing is recorded. A call carries at most 2 GiB and at most 5,000 files, whichever comes first, a part in
// memory at a time, and keeps its place after each. The first bounds the time it computes. The second bounds its
// requests to the stores, up to four for a small file: with the one for each of a case's 20,000 files that
// `readyEdition` makes, they stay under the 50,000 that `app/plane` allows a call.
//
//   | State | Moved by | To |
//   |---|---|---|
//   | owed | whoever holds the claim, in a commit before the first byte, so that no file is ever in the public store that nothing here names | being put, with its upload |
//   | being put | the store has it whole | held |
//   | being put, held | the upload was lost; `file_being_destroyed`; `file_not_carried` | owed |
//   | owed, and never yet being put | the signing stopped | gone: it brought nothing |
//   | being put, held, or owed again after either | the signing stopped | to be dropped |
//   | to be dropped | its upload abandoned, then `dropCarried` of `slice/publication` accepts, asked again until it does. It isn't asked while another live signing of the project has the file among its own: it waits until that one is published or stopped, so that the file is named here for as long as the store may hold it | gone |
//   | held | the edition is published | gone, and nothing is dropped |
//
// Rule: what follows publishing. After the stake is shown, in any order and each safe to repeat: the signatures are
// cleared; the prepared case and its draft are closed (`preparedWasPublished`, `draftWasPublished`); the case file is
// asked for (`armCaseFiles`); and last, once all of these are done, the signing is marked done. A signing that reads
// `published` without that mark is gone on with by whoever finds it, the call or `case-publishing`.
//
// Rule: what was judged of a thing. The last judgment of a thing stands, over every case of its project.
//   - `tells`: it is kept back whatever is withheld, until it is judged anew.
//   - `tells_of_none` holds against the sources withheld by the case it was judged over, and by those of every earlier
//     judgment to the same effect since it was last judged to tell. It stands while these cover all that the published
//     editions of the project withhold, and the case being composed or judged over. An edition that withholds another
//     puts the thing back to `not_judged`, with no act. One withdrawn since still counts, by what was kept
//     as it was signed.
//   - An act is judged by its id, since its words never change. A thing the record keeps in versions, as a question
//     whose words can be changed, is judged as the version that stood, and a newer one is `not_judged`.
//   - `not_judged`: for want of a judgment, or by one of these. It is kept back as one that tells.
//   - Nobody judges a record they aren't given. Of an id in the form of the record's, for which it gives this caller
//     nothing, whether it is hidden from them or not there, a judgment is not recorded, and it is answered as
//     `not_judged`, by nobody, whatever stands of it. A project's id and that of an action's date are in that form and
//     name nothing the record holds: each is judged by its id, as an act is, whether or not there is one.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`): which
// signature is at fault, by its `finding` or by the `file` whose fingerprint it is over, with the `account` where it is
// a member's; the `state` a prepared case is in, so that one that can't be told is told from one that is void; every
// check that fails and everything wanted, by their codes (`check`, `want`), with each of a member's words that accuse
// (`forbidden_word`), and of what the published record would refuse its own reason; which thing given is at fault, from 0 (`place`); of a list over its limit its `size` and the
// `bound`. It passes on what the package beneath told, `why`, `version`, `part` and the docket entry of a deletion
// (`case`, `entry`) among it. All of it is told to the signer, who may see it; nothing in it is of a thing hidden from
// the caller.

import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  FileAbsent,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { OpenRequest } from "@civicsmith/slice-action-dates";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-check-forms";
import type {
  CaseFormatUnknown,
  CaseMalformed,
  CaseMethodUnknown,
  CasePageDiffers,
  CaseTooLarge,
} from "@civicsmith/slice-case-document";
import type { CaseDraftId, CaseDrafts, DraftAside, DraftPublished, DraftUnknown } from "@civicsmith/slice-case-drafts";
import type { ProjectUnknown } from "@civicsmith/slice-case-evidence";
import type {
  CaseNotReady,
  NotHeld,
  PreparationId,
  PreparationUnknown,
  PreparedByAnother,
  Preparing,
  VoidCause,
} from "@civicsmith/slice-case-preparation";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { Projects } from "@civicsmith/slice-projects";
import type {
  EditionRef,
  FileBeingDestroyed,
  KeyNotAccepted,
  SignatureRefused,
  SignerNotOwner,
  TeamDiffers,
} from "@civicsmith/slice-public-docket";
import type {
  CaseChecksFailed,
  EditionRefusal,
  EvidenceUnsigned,
  FindingUnsigned,
  Publication,
  RuleFilesOutdated,
} from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import {
  askedToSign as askedToSignImpl,
  askToSign as askToSignImpl,
  CASE_SIGNING_PACKAGE as CASE_SIGNING_PACKAGEImpl,
  goOnPublishing as goOnPublishingImpl,
  judgeThinking as judgeThinkingImpl,
  openRequests as openRequestsImpl,
  signCase as signCaseImpl,
  signings as signingsImpl,
  thinkingJudged as thinkingJudgedImpl,
  whatToSign as whatToSignImpl,
} from "./src/declare.ts";
import { CASE_SIGNING_ITEMS as CASE_SIGNING_ITEMSImpl } from "./src/items.ts";
import { THINKING_AT_ONCE as THINKING_AT_ONCEImpl } from "./src/judging.ts";
import {
  CASE_SIGNING_READINGS as CASE_SIGNING_READINGSImpl,
  caseSigningRebuild as caseSigningRebuildImpl,
} from "./src/readings.ts";
import { CASE_SIGNING_PAGE_MAX as CASE_SIGNING_PAGE_MAXImpl } from "./src/reads.ts";
import { PUBLISHING_TRIED_HOURS as PUBLISHING_TRIED_HOURSImpl } from "./src/signings.ts";
import {
  registerOpenRequests as registerOpenRequestsImpl,
  startCaseSigning as startCaseSigningImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, no id kind and its
 *  dependencies. Who signed what, when, in which session, what came of it, what is held to be linked, and what was
 *  judged of a project's thinking are exported; the session, why one was stopped, what is withheld by its marks, with
 *  the secret that keys them, and what was judged, for administrators only. A signature over an edition that is not
 *  public never travels, nor does how far its files were carried, nor the digest by which the same signatures are known
 *  again. None of its tables is a source's: which documents a case withholds the source of says nothing of who gave
 *  them. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export const CASE_SIGNING_PACKAGE: PackageDeclaration<ProjectScope> = CASE_SIGNING_PACKAGEImpl;
/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_SIGNING_READINGS: OwnerReadings = CASE_SIGNING_READINGSImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back. Each signing that was
 *  live is stopped, as `not_held` with the cause `put_back`, unless the published record has its edition: its
 *  signatures, its files and its prepared text never left. Each signing whose edition is there is gone on with (rule:
 *  what follows publishing). Whatever was judged to tell of no source is `not_judged` again, since an edition published
 *  after the copy was made may withhold another source and is not known here; what tells still tells. The composition
 *  root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:8ghvb1 — Undetermined is a first-class answer
export const caseSigningRebuild: (signing: CaseSigning) => OwnerRebuild = caseSigningRebuildImpl;

/** The handle of this package, by which the composition root fills its slot and has its rows rebuilt. */
export type CaseSigning = Branded<object, "CaseSigning">;

/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, by which it
 *  also reads the caller's keys (`keyRoster` of `kernel/credentials`) and has a prepared case settled
 *  (`settlePrepared` of `slice/case-preparation`), on the scheduler, on items, bound with `CASE_SIGNING_ITEMS`, and on
 *  the record, asked for the version a thing stands at alone; the handles of the packages it joins; authority's
 *  readers; `whole`, which gives the scheduler's own context, admitted by the composition root once the whole Durable
 *  Object is started: it sees the whole record, is asked for anew by each run that needs it, and under it nothing is
 *  written and nothing read is shown; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseSigningStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly record: RecordHold;
  readonly preparing: Preparing;
  readonly publication: Publication;
  readonly caseDrafts: CaseDrafts;
  readonly stances: ProjectStances;
  readonly projects: Projects;
  readonly reading: QuestionReading;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly everyProject: EveryProjectReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; tells `slice/project-stances` how far each project's thinking was opened, and what
 *  of it would tell of a source (`registerOpened` there, by `opens` of the case as prepared and by `judgeThinking`);
 *  registers its producer of items and its consumers; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, after `startCasePreparation`. Nobody else tells what a published
 *  case opened: every package that shows a project's thinking asks `slice/project-stances`.
 *
 *  **How far a project was opened** is the widest its publishers chose in any edition published: a later edition that
 *  keeps the rest closed takes nothing back from whoever was let in, and one withdrawn since still counts.
 *  It is written with the signing, and read once the edition is public (rule: where a signing stands). Something of the
 *  thinking tells of a source unless it stands as `tells_of_none` (rule: what was judged of a thing). What the case
 *  being composed withholds is given to the reader with each thing asked of it, since that text can't be taken back.
 *  Where any of this can't be read it answers `null`, which is taken as closed.
 *
 *  **Consumers.** Each takes a bounded batch a firing, may be stopped at any instant or run beside another, claims a
 *  signing for a time before it carries it on, and wants no wake with nothing to do. None asks an AI, or anything of
 *  another party's server. A team that signs nothing pays for the reading of these rows alone.
 *  - `case-publishing` publishes nothing: what may be told of a source or an archive is told to a member's own session
 *    alone, so a case goes on only while its signer has Civicsmith open (`goOnPublishing`). It does what follows for
 *    each edition that is in the published record (rule: what follows publishing), and shows again the stake that
 *    `showStake` could not read, which takes nothing back, since the signed text states it. It stops each signing whose
 *    check is void, whose hours are over (`GaveUp`) or whose owners don't all agree (`OwnersNotAgreed`), and drops the files of one that was stopped (rule: a file
 *    carried). Its wake asks of each live signing whether its check is void or an agreement was not given
 *    or taken back (`heldStateOf` and `ownersAwaited` of `slice/case-preparation`), and is at once where that is so; what an
 *    owner has still to decide on it finds as it next looks at the signing, within the hour: so an end to the hold, after which that package's own
 *    consumer has a text to clear and the alarm is armed, stops it at the next firing, and any other cause within the
 *    hour. From the instant the check is void or an agreement missing nothing of the case is carried or published, whether or not the stop is
 *    written yet. *Cost:* a read of the signings that aren't done, and one request to the file store for each file to
 *    drop. What must be tried again is tried at growing intervals, at most an hour apart; and a signing that waits for
 *    its signer costs one firing an hour, so 24 at most, each a read of where its check stands.
 *  - `held-references` reads what was published, and links each published finding to the question it was divided from,
 *    or beside, once that question is a finding of a published edition; one published already by then is linked at
 *    once. Which question that is was taken as the case was signed, in the signer's own call (`chainOf` of
 *    `slice/question-reading`), since it has nobody's sight itself. The reference held longest goes first; it is held
 *    until the other is in a published edition, and ends if its signing stops. What it holds until then is told to
 *    nobody, in no read, count or item. *Cost:* a read of its own rows and of what was published since it last looked,
 *    once for each edition. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const startCaseSigning: (
  start: CaseSigningStart,
) => Outcome<
  CaseSigning,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaseSigningImpl;

/** Which prepared case, in which project, as an op is given it. */
export type PreparationNamed = { readonly project: string; readonly preparation: string };

// ---- before signing ----

/** What the owner's key will sign, exactly, each a text in the namespace `NS_RATIFY` of `found/signatures`: the case
 *  document's; each finding's of its chain, by its key in the document, one carried over from an earlier edition
 *  included; and each document's and observation's, by the fingerprint the text states of it, which is a sealed one
 *  where a copy travels in place of the file. One confirmation signs all of them and nothing else, all by one key. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type Statements = {
  readonly case: string;
  readonly findings: readonly { readonly finding: string; readonly statement: string }[];
  readonly evidence: readonly { readonly material: string; readonly statement: string }[];
};

/** One signing of a prepared case, opaque: given back with the signatures, and good once. So an act sent twice
 *  publishes once, and one that arrives after its signing was stopped brings nothing back. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export type SigningRef = Branded<string, "SigningRef">;

/** What an owner is told before they sign:
 *  - `as`: the edition this creates;
 *  - `keys`: those of their keys under which a signature would be accepted now. Empty says that they can't sign yet: a
 *    key is registered first, and an administrator approves it. One opened by a passphrase is the ordinary way: none is
 *    refused or delayed for want of a device, and what a passphrase risks was said where the key was registered;
 *  - `hourToldUntil`: the end, by UTC, of the day on which an unnamed source's material last came in, `null` for none
 *    or one that has passed. Published before it, the case shows by its own publishing time that the material was in by
 *    then, so an owner who would not show that signs on a later day. Where the team is, that can be well into the next
 *    day. It refuses nothing;
 *  - `requests`: the requests for comment still open on any finding of the case, each as one line of fact, `null`
 *    where they can't be read. They hold nothing back;
 *  - `awaits`: each owner whose agreement is awaited (rule: the owners' agreement, of `slice/case-preparation`), in order
 *    of handle, and last this owner themself while something that an AI suggested against a claim of the case waits for
 *    a decision (`suggestedAgainst` of `slice/citing` tells them what). Until that is empty nobody can sign. `readPrepared`
 *    tells where each of the others stands and what they object to, and why the agreement of one who doesn't object is
 *    awaited nothing tells;
 *  - and either that the case stands and every owner agrees, with what the key signs, or what fails and is wanted, each
 *    as `slice/case-checks` gives it, and then nothing to sign. Where neither has anything, agreements alone are
 *    awaited. What the published record would refuse is among the faults (`not_publishable`,
 *    with its reason), as is a case whose numbers an owner must settle first in a copy put back (`numbers_unsure`;
 *    `settleCaseNumbers` and `settleFindingNumbers` of `slice/docket-signing`). A contribution whose member has not
 *    answered for this edition is wanted only where no level is kept for it from the last edition published
 *    (`CreditShown` of `slice/case-evidence`): one that is kept is signed as it stands, once its member has been asked
 *    again (`credit_asked`). */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:cg6zej — Publication ceremony
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export type ToSign = {
  readonly as: EditionRef;
  readonly keys: readonly SigningKey[];
  readonly hourToldUntil: Instant | null;
  readonly requests: readonly OpenRequest[] | null;
  readonly awaits: readonly Actor[];
} & (
  | { readonly ready: true; readonly signing: SigningRef; readonly statements: Statements }
  | { readonly ready: false; readonly faults: readonly CaseFault[]; readonly wants: readonly CaseWant[] }
);

/** The prepared case is signed already, and is being published (`signings`). A signing that is over, though its stop isn't
 *  written yet (rule: where a signing stands), stands in no new one's way: whoever signs again writes that stop. */
export type AlreadySigned = "already_signed";

/** The text can't be published as it was written: this version of Civicsmith reads its form no longer, it names another
 *  team than this one, or a release has corrected the list of questions or the calendar by which it states what the
 *  evidence shows of a rule. A case may be held without limit, and so outlive the program that wrote it. It is
 *  prepared again. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export type TextOutlived =
  | CaseFormatUnknown
  | CaseTooLarge
  | CaseMethodUnknown
  | CaseMalformed
  | CasePageDiffers
  | TeamDiffers
  | RuleFilesOutdated;
/** The case opens the rest of its project's thinking to the public, and what may be shown of that has moved since it
 *  was prepared: a thing was judged to tell of a source, whatever was judged of it after, or an edition of the project
 *  was published that withholds a source which this case does not. Since then is in or after the instant that `PreparedShown.at` of
 *  `slice/case-preparation` gives, which is read before anything of the text is, so that nothing slips between. Its
 *  text can't be taken back, so it is prepared again, which leaves out what is to be left out now. It is asked after
 *  every check of the case, so it is told only to one who may see all of it. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
export type ThinkingJudgedSince = "thinking_judged_since";

/** Takes a prepared case, runs every check a publication makes over it as the record stands now, and answers what its
 *  owner's key would sign, or what stands in the way, writing nothing. The text itself, and all its owner should know
 *  of it, are read beside it (`readPrepared`), since a signature is over that text. Whatever would refuse `signCase`
 *  as things stand is told here, but for the signatures themselves. One whose check can't be told is settled by these
 *  checks, as `signCase` settles it too. Where they can't settle it, what the published record would refuse for now is
 *  among the faults, as a file that is being destroyed; and for want of anything known it is refused `not_held`, and
 *  that it can't be told is said (rule: what a refusal tells). Admitted to a session of the owner who prepared it: another prepares it again. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export const whatToSign: Op<
  PreparationNamed,
  ToSign,
  | ArgumentsMalformed
  | NotASession
  | PreparationUnknown
  | NotAnOwner
  | PreparedByAnother
  | NotHeld
  | AlreadySigned
  | TextOutlived
  | CaseChecksFailed
  | ThinkingJudgedSince,
  "look"
> = whatToSignImpl;

/** Takes a prepared case, and answers the requests for comment still open on any of its findings that the caller may
 *  see, each as one line of fact, `null` where they can't be read, as `ToSign` tells them to whoever signs: so that each
 *  owner who is asked to agree is shown them too. They hold nothing back. Asked of a case that is held or can't be told.
 *  Admitted to a session of an owner. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const openRequests: Op<
  PreparationNamed,
  { readonly requests: readonly OpenRequest[] | null },
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | NotHeld,
  "look"
> = openRequestsImpl;

// ---- signing, and publishing ----

/** What an owner signed: each statement of `Statements`, with its own signature in the statement's place, armored, by a
 *  key of either kind. A personal key signs each by itself. Where a device asks its owner at every signature, it signs
 *  once what `stateTogether` of `found/signatures` makes of them all, and each one's signature is that one followed by
 *  its text of `after`; so one confirmation is enough for either kind, and each stays checkable by itself. Each is
 *  passed on whole, as it is given, with whatever follows its armored block. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type Signatures = {
  readonly case: string;
  readonly findings: readonly { readonly finding: string; readonly signature: string }[];
  readonly evidence: readonly { readonly material: string; readonly signature: string }[];
};

/** What was given is out of date. Of a `SigningRef`: it was made into a signing with other signatures, or into none
 *  while another signing has been made since it was given; and `whatToSign` is read again. Of a `SigningStamp`: the
 *  case was signed again since, or it is the stamp of none of its signings, and `signings` is. */
// canon:343836 — A write over a stale base is never silently applied
export type SigningMoved = "signing_moved";

/** Not every owner of the project agrees to the case: one who is asked hasn't agreed, or objects; somebody, the signer
 *  among them, has something to decide on first, of which nobody else is told; or, of a case already signed, one took their agreement back since, though they have agreed again, or somebody who hasn't agreed is an owner
 *  now. The case itself is as it was: while its check is held it can be signed again once all agree. Who is awaited is
 *  told by `ToSign`. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export type OwnersNotAgreed = "owners_not_agreed";

/** Why a signed case is not published. That the published record no longer finds the signer an owner is told as
 *  `not_an_owner`. */
export type PublishRefused =
  | NotHeld
  | CaseNotReady
  | TextOutlived
  | CaseChecksFailed
  | OwnersNotAgreed
  | ThinkingJudgedSince
  | FindingUnsigned
  | EvidenceUnsigned
  | SignatureRefused
  | KeyNotAccepted
  | Exclude<EditionRefusal, SignerNotOwner>;

/** Where a signing stands (rule: where a signing stands):
 *  - `publishing`: its files are being carried, and nothing of it is public. It goes on while its signer has Civicsmith
 *    open, by `goOnPublishing`; the published record alone says when it is out. `until` is when it is given up. What
 *    voids the prepared case stops it, and so does an owner who takes their agreement back: so an owner who would stop
 *    it ends the hold (`endHold`) or says what they object to (`withholdAgreement`). From then on nothing more of it is
 *    carried and it can't be published;
 *  - `published`: since when;
 *  - `stopped`: it was not published, and won't be: publishing it takes a new signing. With why; `changed`, what had
 *    changed, where the check no longer held (`not_held`), and nothing for any other reason; and `failed`, which checks
 *    failed or what was wanted, with the published record's own reason in the place of `not_publishable`. All of that
 *    is told to an owner who may see all of the case. Anyone else is told one of four: `not_held`, with what had
 *    changed, as the prepared case tells them itself; `owners_not_agreed`, as it does too; `gave_up`; or `case_not_ready`, for every other reason alike, a
 *    key no longer accepted or a file gone among them. For them `failed` is always `null`. So nothing they read says
 *    that something of the project's thinking was judged to tell of a source, or what a deletion reached. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export type SigningStands =
  | { readonly is: "publishing"; readonly until: Instant }
  | { readonly is: "published"; readonly at: Instant }
  | {
      readonly is: "stopped";
      readonly at: Instant;
      readonly why: StoppedBy;
      readonly changed: readonly VoidCause[];
      readonly failed:
        | readonly (Exclude<CaseFault["check"], "not_publishable"> | CaseWant["want"] | EditionRefusal)[]
        | null;
    };

/** One signing of a prepared case, opaque, and another of each signing of it. It is given back to go on with exactly
 *  the one that was shown. */
// canon:343836 — A write over a stale base is never silently applied
export type SigningStamp = Branded<string, "SigningStamp">;

/** One signing: the prepared case and the edition it is; who signed it, and whose session delivered it, two facts
 *  though one member today; the key; when; where it stands; and its stamp. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xx89t3 — Every authored act is attributed
export type SigningShown = {
  readonly preparation: PreparationId;
  readonly as: EditionRef;
  readonly by: Actor;
  readonly deliveredBy: Actor;
  readonly key: SigningKey;
  readonly signedAt: Instant;
  readonly stands: SigningStands;
  readonly stamp: SigningStamp;
};

/** Takes a prepared case, the signing `whatToSign` gave and its signatures; and publishes the case, answering where it
 *  stands. The owner confirms the signing by the device that holds their key, by a security key, or by the passphrase
 *  of a key their browser holds. The door asks the member's password at every call (`kernel/ops`' `asksPassword`), and
 *  none of it comes here. Every signature is verified, and every check of the case made again, before anything is
 *  recorded or carried: a call refused has published nothing and left nothing. One stopped after that is answered as
 *  `stopped`. What is asked, in what order, and what comes of two acts that meet, is in the rule: from the signature
 *  to the public edition.
 *
 *  The files are carried, as many as one call may, and where more are left the case stands as `publishing`, for
 *  `goOnPublishing`. Once all are held, whether a source withdrew is asked last and, in the same turn, the edition is
 *  published whole, or not at all. From then it is public for good: a correction is a new edition. What the publisher
 *  chose of the project's thinking opens with it.
 *
 *  The time it was signed is public with the edition, and is told by its day alone, by UTC (`dayOf` of
 *  `slice/case-facts`), where it falls on or before the last day on which an unnamed source's material came in, the day
 *  that `ToSign.hourToldUntil` ends. The same call sent again is answered as the signing stands, once the edition is
 *  out or the signing was stopped too. Admitted to a session of the owner who prepared the case, and to no
 *  administrator in their place. Rung: irreversible; it can never be undone, and its effect is outside the team. */
// canon:17htym — Publication is one-way
// canon:ybm701 — The publisher is the owner whose signature commits the case
// canon:ben2x2 — A case is committed only under an owner's signature
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:syxd9g — A case is delivered only by a joined participant, or by the founder
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
// canon:5fms5n — Choose when it becomes public, enter your password again, and sign
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:36t8tj — The checks before signing
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:f5684r — A consent covers one entry for one audience
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
export const signCase: Op<
  PreparationNamed & {
    readonly signing: string;
    readonly signatures: Signatures;
  },
  SigningShown,
  | ArgumentsMalformed
  | NotASession
  | PreparationUnknown
  | NotAnOwner
  | PreparedByAnother
  | SigningMoved
  | PublishRefused
  | ForeignCode,
  "authored"
> = signCaseImpl;

/** Takes a signed case and the stamp of its signing, and goes on with publishing it: carries as many more of its files
 *  as one call may, and publishes it once all are held, by the same last road as `signCase`; and answers where it
 *  stands. A prepared case that reads `undetermined` is settled first, in the same call (`settlePrepared` of
 *  `slice/case-preparation`). A signing that is published or was stopped is answered so, one whose hours are over is
 *  stopped and answered so, and one that another call goes on with at that moment is answered as it stands. What can't
 *  be asked or read now leaves it `publishing`. It signs nothing: the signatures are those of `signCase`.
 *
 *  Admitted to a session of the owner who signed it, since nobody else is told all that must be asked again of its
 *  sources. The door asks the member's password at every call, as publishing always does. Rung: irreversible; it can
 *  never be undone, and its effect is outside the team. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:17htym — Publication is one-way
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const goOnPublishing: Op<
  PreparationNamed & { readonly stamp: string },
  SigningShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother | SigningMoved,
  "authored"
> = goOnPublishingImpl;

/** How long an edition is tried for, from when it was signed: while its files are carried and its signer comes back to
 *  go on; while something it needs can't be asked or read, as a file store, whether its check is held, or a part of
 *  the record; or while a file it carries is being destroyed with a document deleted from what is published, or was
 *  destroyed after it was carried, which is then carried anew. Once they are over it is never published, by whatever
 *  call (rule: where a signing stands). What is found to have changed stops it at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const PUBLISHING_TRIED_HOURS: 24 = PUBLISHING_TRIED_HOURSImpl;
/** It was not published within `PUBLISHING_TRIED_HOURS`: something needed could not be asked or read for that long, or
 *  its signer didn't come back in that time to go on. */
export type GaveUp = "gave_up";
/** Why an edition already signed was not published: what would have refused its signing, but for a file being
 *  destroyed, which it waits for; its signer is no owner any more, or no active member, either of which is
 *  `not_an_owner`; a file it carries is gone from the team's store, or its bytes are no longer those the text states;
 *  or it was given up. It is `not_held` only where the check is void. A check that can't be told or made, which
 *  `RecheckDetail` of `slice/case-preparation` tells by the state `undetermined`, with whatever else can't be asked or
 *  read, stops nothing and is tried again. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type StoppedBy = Exclude<PublishRefused, FileBeingDestroyed> | NotAnOwner | FileAbsent | GaveUp;

/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const CASE_SIGNING_PAGE_MAX: 200 = CASE_SIGNING_PAGE_MAXImpl;
/** The position given is not one the read gave. */
export type PositionMalformed = "position_malformed";
/** Takes a project, a position (or `null`) and a limit, and answers its signings, newest first, those stopped
 *  included, with the position to read on after, `null` at the end. Admitted to a session of a member who has
 *  joined it; the public record gives the key and never the member. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const signings: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  { readonly items: readonly SigningShown[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | ProjectUnknown | PositionMalformed,
  "look"
> = signingsImpl;

// ---- asking an owner ----

/** Whether a project's owners are asked to sign a draft's case now, by who asked first and since when; `null` where
 *  nobody asks. */
export type DraftAsked = {
  readonly draft: CaseDraftId;
  readonly asked: { readonly by: Actor; readonly at: Instant } | null;
};

/** Takes a draft and whether to ask, and asks the project's owners to prepare its case and sign it, or takes the asking
 *  back, answering whether it now stands and who asked first. It changes nothing of the draft, and one asked for
 *  already is not asked again; any member who may ask may take it back. An asking ends as well once a signing of the
 *  draft's case is recorded or the draft is published, and one that ended doesn't come back: a signing that stops has a
 *  To-do of its own. While the draft is set aside nobody is asked, and once it is taken up they are again. Admitted to
 *  a session of a member who has joined the project and holds contribute. Rung: reversible. */
// canon:cg6zej — Publication ceremony
// canon:ben2x2 — A case is committed only under an owner's signature
export const askToSign: Op<
  { readonly project: string; readonly draft: string; readonly ask: boolean },
  DraftAsked,
  ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing | DraftPublished | DraftAside,
  "authored"
> = askToSignImpl;

/** Takes a draft, and answers whether its project's owners are asked to sign its case, as `askToSign` leaves it and as
 *  it stands now: `null` too while the draft is set aside, and where the asking has ended. Admitted to a session of a
 *  member who has joined the project, whether or not they hold contribute. */
// canon:cg6zej — Publication ceremony
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const askedToSign: Op<
  { readonly project: string; readonly draft: string },
  DraftAsked,
  ArgumentsMalformed | NotASession | DraftUnknown,
  "look"
> = askedToSignImpl;

// ---- what of a project's thinking would tell of a source ----

/** The case rests on something this owner may not see (`unseen` of `PreparedShown`), so they can't judge what would
 *  tell of its sources. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type CaseUnseen = "case_unseen";

/** The most things one act judges, or one read answers for; more are refused as `arguments_malformed`. */
export const THINKING_AT_ONCE: 200 = THINKING_AT_ONCEImpl;
/** Whether something of a project's thinking may be shown where that is opened: an owner judged that it tells of no
 *  source withheld; that it does tell; or it is `not_judged`, and is kept back as one that tells (rule: what was judged
 *  of a thing). With who judged it last and when; and its stamp, by which it is judged. Of a record the caller
 *  may not see, nothing says whether it is there, was judged or has a newer version. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export type ThinkingJudged = {
  readonly thing: string;
  readonly stands: "tells_of_none" | "tells" | "not_judged";
  readonly last: { readonly by: Actor; readonly at: Instant } | null;
  readonly stamp: ThinkingStamp;
};
/** How a thing stood when it was read for judging, opaque: another once it was judged again, or the record holds a
 *  newer version of it. It is read before the thing's words are, so that nobody's judgment passes to words they did not
 *  read, or takes another's place unseen. */
// canon:343836 — A write over a stale base is never silently applied
export type ThinkingStamp = Branded<string, "ThinkingStamp">;
/** A thing was judged again, or its words changed, since its stamp was read; the refusal names each by its place.
 *  Nothing is recorded, and they are read again. */
// canon:343836 — A write over a stale base is never silently applied
export type ThinkingMoved = "thinking_moved";
/** Takes a prepared case, held or published, and things of its project's thinking, each an act or a record by its id,
 *  with whether it would tell a reader of a source that this case withholds, and its stamp; and records it, all or
 *  none, answering how each stands. Only a reader can judge it, so nothing is suggested, and what nobody judged stays
 *  back. It bears on what every package shows of a project opened (`tellsOfSource` of `slice/project-stances`), and on
 *  what a case opened to the public carries: one prepared before a thing was judged to tell is not published
 *  (`ThinkingJudgedSince`), and is prepared again. It takes nothing out of an edition published. A later judgment takes
 *  the place of an earlier one. Which sources the case withholds is `preparedWithheld` of `slice/case-preparation`'s to
 *  say. An act's id that names nothing the project has is taken like any other, and a record hidden from the caller is
 *  answered as one that isn't there, by `not_judged` and with nothing recorded; so an answer never says what is there,
 *  and nobody clears words they can't read. Admitted to a session of an owner who may read all of the case. Rung:
 *  reversible. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const judgeThinking: Op<
  PreparationNamed & {
    readonly things: readonly { readonly thing: string; readonly tells: boolean; readonly stamp: string }[];
  },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld | ThinkingMoved,
  "authored"
> = judgeThinkingImpl;
/** Takes a prepared case, held or published, and things of its project's thinking, and answers how each stands. That a
 *  thing tells of a source is itself such a detail, so it is admitted as `judgeThinking` is. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const thinkingJudged: Op<
  PreparationNamed & { readonly things: readonly string[] },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld,
  "look"
> = thinkingJudgedImpl;

// ---- the slot the composition root fills ----

/** A reader is already registered in that slot. */
export type SlotFilled = "slot_filled";

/** Answers at once the requests for comment still open on any of the questions a case being signed states as findings,
 *  that the call may see, or `null` where they can't be read. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export type OpenRequestsReader = (ctx: CallContext, findings: readonly Id<string>[]) => readonly OpenRequest[] | null;
/** Takes the handle and the reader made of `openRequestsFor` of `slice/action-dates`, and registers it; there is one.
 *  The composition root gives it, since that package is beneath this one and yet starts after it. Until it is given,
 *  `ToSign` says that they can't be read. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export const registerOpenRequests: (signing: CaseSigning, reader: OpenRequestsReader) => Outcome<true, SlotFilled> =
  registerOpenRequestsImpl;

// ---- what members are told ----

/** What an item about a signed case that was not published says: that it was being published; and why. */
export type NotPublishedCode = "publishing_stopped" | StoppedBy;
/** What an item says to whoever prepared a case that every owner asked has agreed to. */
export type AllAgreedCode = "all_agreed";
/** What an item says to a project's owners of a draft somebody asked them to sign. */
export type AskedToSignCode = "asked_to_sign";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each but the
 *  last goes to the project's owners, is seen by who has joined it, and leaves by the general "resolve", since an owner may decide
 *  to do nothing more. It leaves by itself where that is said below, since an item is answered only while it stands.
 *  Each signing and each asking has a key of its own, so one put away hides none that comes after.
 *
 *  A To-do for each signing that was stopped, once: the case is to be prepared or signed again. It says why by the code
 *  alone, as `signings` gives it to whoever reads the item, never which source, person or check. It offers
 *  `prepareCase`, and `signCase` while the check is held and every owner agrees, and leaves by itself once the case is signed
 *  again or the edition is published.
 *
 *  A To-do for a draft an owner was asked to sign (`askToSign`), saying who asked. It offers `prepareCase`, and
 *  leaves by itself once the case is signed, the asking is taken back, or the draft is published or set aside.
 *
 *  A To-do for the owner who prepared a case, told to them alone, once every owner asked has agreed to it, one time for
 *  each such time: they can sign it. It offers `signCase`, and leaves by itself once they sign it, an agreement is taken
 *  back or another owner is asked, or the check is held no more. Where nobody else is asked it isn't raised: a held case
 *  is a state. */
// canon:cg6zej — Publication ceremony
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:z23afj — An item's door belongs to its producer
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const CASE_SIGNING_ITEMS: readonly [
  ItemKind<NotPublishedCode>,
  ItemKind<AskedToSignCode>,
  ItemKind<AllAgreedCode>,
] = CASE_SIGNING_ITEMSImpl;
