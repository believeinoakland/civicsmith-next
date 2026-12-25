// The contract of `slice/publication`: the published record. It holds what a team has published of its cases: each
// edition of a case, by its signed text; each edition of a finding; the files they and the entries of a case's docket
// carry, by digest; the case file each edition is; and the feed of what moved. The docket, and all that an entry does
// to an edition, is `slice/public-docket`'s, which this package starts after and answers by one slot
// (`EditionsAsked`).
//
// **How something comes in.** What enters is verified here again, whatever its caller judged, and each step takes only
// what the one before it made: an act verified, then cleared of every refusal that can be known, then its files
// carried, then found ready, then committed. So nothing is stored, a file's bytes included, but under a signed act.
//
// **What goes.** What is published is only added to, and is changed by a signed entry alone; how far its archives and
// the destruction of what was deleted have come is kept in place. Three kinds of entry take something from it, for
// cause (`DeletionGround`). One deletes an edition whole: from its commit no read gives anything the edition said, and
// what stays is its number, its fingerprint, its stamps, its signing key among the team's, that each file it had was
// published in it, and which documents it stated. One deletes a document from an edition that stays: every file of it
// goes, by whichever fingerprint the edition states it, and what was made from it for a calculation; the edition's text, its conclusions, its manifest and the
// fingerprint stay, and the edition can never again be checked whole. The third deletes the copy that an earlier entry
// carried, and that entry stays whole. What went is then destroyed, save what another edition or entry still carries,
// where it stays readable until it is deleted there too.
//
// **What no signature covers.** When an edition was signed, whose session delivered it, that a link joins the two it
// joins, and the name the team went by. They are the caller's word, and are shown as such. Nor does one cover what an
// owner said of a finding's numbers in a copy put back (`settleFinding`), which is shown to no reader. No draft, no
// reference held back and no member's name or handle is ever given to it. An edition states each document's id beside
// its fingerprint, so whoever reads two that state one document in two forms sees that it is one. Two documents of the
// same bytes are shown to be so by one thing alone: a deletion, or an order, that takes both.
//
// **Who may ask.** A read here takes no caller: it answers a stranger as it answers a member, and anything not
// published, whether prepared, hidden, refused or never made, is answered in the one way an id that names nothing is.
// Every read withholds what a court order withholds, and says so, but those that serve the packages that judge by the
// record and are never shown to a reader as they stand: `nextEdition`, `foreseeEdition`, `editionAsSigned`,
// `findingAt`, `signaturesOf`, `caseFileOf`, `editionsOfFinding`, `editionsNaming`, `restingDocuments`, `casesResting`,
// `placesCarrying`, `publishedPlaces`, `publishedRemovedUnderHold` and `whereStands`.
//
// **In a copy put back.** It holds what was published until it was made. What an order withheld or a deletion took by
// an entry it lacks is shown again by every read here, until an owner has settled the case's numbers and that entry is
// placed again (`NumbersStand` of `slice/public-docket`). Whoever shows such a case says that something later may be
// missing.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { KeyAbsent, KeyUnaccepted } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, PackageOps } from "@civicsmith/kernel-ops";
import type { RestingReader } from "@civicsmith/kernel-passages";
import type { ProjectReader, RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  DigestMismatch,
  FileStore,
  FilesUnavailable,
  FileUpload,
  IdsExhausted,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  PartMalformed,
  PublishedScope,
  RangeMalformed,
  UploadLost,
} from "@civicsmith/kernel-store";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import type {
  CaseDocument,
  CaseFormatUnknown,
  CaseMalformed,
  CaseMethodUnknown,
  CasePageDiffers,
  CaseTooLarge,
  FindingRole,
  PreviousEdition,
} from "@civicsmith/slice-case-document";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import type { CaseFileEntry, CheckFault, Manifest, RecordNamed } from "@civicsmith/slice-case-judging";
import type {
  BytesUnknown,
  CaptureReader,
  ClearedEntry,
  DeletionGround,
  Delivered,
  EditionDeleted,
  EditionRef,
  EditionStanding,
  EditionUnknown,
  EntryMove,
  EntryRef,
  FileBeingDestroyed,
  FileNotCarried,
  KeyNotAccepted,
  MaterialUnderOrder,
  MaterialUnlawful,
  NumbersUnsure,
  OrderRef,
  PositionUnknown,
  PublicDocket,
  PublishedPage,
  PublishedPosition,
  RefusalDetail,
  SignatureRefused,
  SignatureWhy,
  SignerNotOwner,
  Stamp,
  TeamDiffers,
  Withholding,
  WordsUnderOrder,
} from "@civicsmith/slice-public-docket";
import {
  abandonCarrying as abandonCarryingImpl,
  beginCarrying as beginCarryingImpl,
  carryFile as carryFileImpl,
  carryPart as carryPartImpl,
  clearEdition as clearEditionImpl,
  filesOwed as filesOwedImpl,
  finishCarrying as finishCarryingImpl,
  readyEdition as readyEditionImpl,
} from "./src/carry.ts";
import { armCaseFiles as armCaseFilesImpl } from "./src/case-files.ts";
import { dropCarried as dropCarriedImpl } from "./src/dropping.ts";
import {
  caseFileOf as caseFileOfImpl,
  destroyedAt as destroyedAtImpl,
  placesCarrying as placesCarryingImpl,
  publishedFileSize as publishedFileSizeImpl,
  publishedPlaces as publishedPlacesImpl,
  readPublishedFile as readPublishedFileImpl,
  whereIs as whereIsImpl,
} from "./src/files.ts";
import { findingEdition as findingEditionImpl, settleFinding as settleFindingImpl } from "./src/findings.ts";
import { foreseeEdition as foreseeEditionImpl, nextEdition as nextEditionImpl } from "./src/judge.ts";
import { readPosition as readPositionImpl } from "./src/positions.ts";
import {
  CASE_PART_BYTES as CASE_PART_BYTESImpl,
  drawCaseId as drawCaseIdImpl,
  linkPublished as linkPublishedImpl,
  publishEdition as publishEditionImpl,
} from "./src/publish.ts";
import { PUBLICATION_READINGS as PUBLICATION_READINGSImpl } from "./src/readings.ts";
import {
  casesResting as casesRestingImpl,
  editionAsSigned as editionAsSignedImpl,
  editionsNaming as editionsNamingImpl,
  editionsOfFinding as editionsOfFindingImpl,
  editionsOf as editionsOfImpl,
  findingAt as findingAtImpl,
  hasPublished as hasPublishedImpl,
  isPublished as isPublishedImpl,
  movesAfter as movesAfterImpl,
  publishedCases as publishedCasesImpl,
  publishedEdition as publishedEditionImpl,
  publishedRemovedUnderHold as publishedRemovedUnderHoldImpl,
  removedFrom as removedFromImpl,
  restingDocuments as restingDocumentsImpl,
  signaturesOf as signaturesOfImpl,
  signingKeys as signingKeysImpl,
} from "./src/reads.ts";
import { publicationRebuild as publicationRebuildImpl } from "./src/rebuild.ts";
import { startPublication as startPublicationImpl } from "./src/start.ts";
import { CASE_KIND as CASE_KINDImpl, PUBLICATION_PACKAGE as PUBLICATION_PACKAGEImpl } from "./src/tables.ts";
import { verifyEdition as verifyEditionImpl } from "./src/verify.ts";
import { whereStands as whereStandsImpl } from "./src/where-stands.ts";

// ---- starting ----

/** The kind of a case's id, opaque, so that no id tells how many cases a team has prepared. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CASE_KIND: IdKind<"CASE"> = CASE_KINDImpl;

/** What publication declares to the store, the record, ops and the scheduler: its name, the published scope, its
 *  tables, its one id kind and its dependencies. No table is cleared by a purge, and none can be expunged, but for
 *  the texts of an edition deleted whole. Each is exported, save what is rebuilt from the signed texts, which
 *  travels as its rule, and which files are being dropped just now (`dropCarried`), which never leaves. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLICATION_PACKAGE: PackageDeclaration<PublishedScope> = PUBLICATION_PACKAGEImpl;

/** What publication's rows name, for an export: each file of a case file, among the published files or as a text
 *  held in a row of its own; a text too long for one row, by its pieces alone. A text destroyed for cause is
 *  accounted for by its tombstone, and a file so destroyed is absent. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLICATION_READINGS: OwnerReadings = PUBLICATION_READINGSImpl;

/** Answers the team's display name as it stands, or `null` where the team set none. Given by the composition root
 *  from the package that keeps the team's public face, and read once for each edition, in the commit that publishes
 *  it. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export type DisplayNameReader = () => string | null;

/** Answers when a question was first written in this team's record, or `null` for one it doesn't hold. Given by the
 *  composition root, from the question's own history in the record. */
export type QuestionBegun = (finding: Id<"INQ">) => Instant | null;

/** What publication is given at startup: its own handles; the public docket, started before it; the team's published
 *  files, which it alone holds; the clock; the reader of the producing team recorded; the reader of its display
 *  name; the reader of a project's owners, the one `kernel/record` is given; and the reader of when a question was
 *  begun, by which a finding new to a copy put back needs no comparing. */
// canon:ddhejm — Three storage roles: the record, blobs and bulk
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PublicationStart = {
  readonly docket: PublicDocket;
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly files: FileStore;
  readonly clock: Clock;
  readonly team: TeamReader;
  readonly displayName: DisplayNameReader;
  readonly projects: ProjectReader;
  readonly begun: QuestionBegun;
};

/** The published record, as the packages above hold it. */
export type Publication = Branded<object, "Publication">;

/** Takes publication's handle, and returns what publication does over its own tables once a team's copy is put back:
 *  what each edition names and rests on, and every word a later order may look for, are read again from the signed
 *  texts. The archives of an edition not yet written, and the destruction of what was deleted and isn't yet
 *  destroyed, begin again. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const publicationRebuild: (publication: Publication) => OwnerRebuild = publicationRebuildImpl;

/** A registration with a kernel package, or with the public docket, was refused; the detail names the package
 *  (`kernel`) and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what publication is given; fills the docket's slot (`registerEditions`); registers `CASE_KIND` with the
 *  record as a kind of row, held once the case has a published edition and seen by every caller, so that a citation
 *  of a case resolves and a cascade can start from it; registers with the scheduler the consumer `case-files`, which
 *  writes the archives of each edition's case file, `deleted-editions`, which destroys what was deleted for cause,
 *  and `late-archives`; and returns the handle, or refuses. A file store that is not of published files is a defect and throws.
 *  Called once, at startup.
 *
 *  `case-files` may be stopped at any instant, and runs beside another: it claims an edition for a time, puts what
 *  is owed, marks an archive written only after its bytes are held, and takes up at the next run whatever is not
 *  marked. A failure is retried at growing intervals. It stops on an edition only when a file it needs is confirmed
 *  gone from the store, and then abandons the upload under way first, or it is deleted. Editions waiting longest go first, a few files at a run, and with none
 *  owed it asks for no alarm.
 *
 *  `deleted-editions` runs before it, under the same claim, so that no archive is written of what is being
 *  destroyed. It removes every text and file that a deleted edition carried and that no edition still standing and
 *  no docket entry carries, its archives and any upload of one under way, and says that it has done so only once the
 *  last is gone. A store that fails is asked again at growing intervals, and nothing is passed over. It destroys
 *  likewise the copy an entry carried, once an entry deletes that. Of a document deleted from an edition that stays it
 *  removes likewise each file of that document, an archive that held it and came with another among them, and each
 *  archive that held one, which `case-files` then writes again without it, and not before.
 *
 *  `late-archives` runs at every firing and asks for no alarm of its own: it has the docket withhold each archive that
 *  the record has learned since an order was placed to hold what the order names (`withholdArchives` of
 *  `slice/public-docket`). Where no order that names a document stands it asks the record nothing. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const startPublication: (
  start: PublicationStart,
) => Outcome<Publication, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  startPublicationImpl;

// ---- positions ----

/** The lists a position can be of, each by its read and by what that read was asked for. */
export type PublishedList =
  | { readonly of: "publishedCases"; readonly project: Id<string> | null }
  | { readonly of: "editionsOfFinding"; readonly finding: Id<"INQ">; readonly sha256: Sha256Hex | null }
  | { readonly of: "editionsNaming"; readonly named: { readonly id: Id<string> } | { readonly capture: Sha256Hex } }
  | { readonly of: "restingDocuments" }
  | { readonly of: "movesAfter" }
  | { readonly of: "publishedRemovedUnderHold" }
  | { readonly of: "whereStands"; readonly document: Id<string> };

/** Takes a list and a text that came back from outside, and returns the position it is in that list, or refuses it.
 *  It judges the form alone and looks nothing up, so its answer tells nothing of what is published: a text of the
 *  right form that no read gave is taken, and the list goes on from where such an item would stand. A position in a
 *  case's docket is `slice/public-docket`'s to read (`readDocketPosition`). Pure, and never throws. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const readPosition: (list: PublishedList, text: string) => Outcome<PublishedPosition, PositionUnknown> =
  readPositionImpl;

// ---- before a case is prepared ----

/** Takes the handle and returns a new case's id, for the package that prepares one, since the text an owner signs
 *  states it. No case is written in the published scope: the id names nothing here until an edition of the case is
 *  published, and one never published is never issued again. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d6fmy1 — The id ledger stays in the head, and an id is minted before the commit that uses it
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export const drawCaseId: (publication: Publication) => Outcome<Id<"CASE">, IdsExhausted> = drawCaseIdImpl;

/** What the next edition of a case must state: its number, one more than the last; the edition before it, to be stated
 *  exactly so, `null` for the first; and, of that edition, what a court order now withholds, whose words the new text
 *  must not say again. One deleted for cause is stated by its number, its digest and the entry that deleted it, with its
 *  day and its ground. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type NextEdition = {
  readonly edition: number;
  readonly previous: PreviousEdition | null;
  readonly withheld: readonly Withholding[];
};

/** Takes the handle and a case's id and returns what its next edition must state. A case with no published edition,
 *  known or not, is answered as a first edition. In the edition before, a title, and any finding's claim, role or
 *  strength, that an order withholds, by naming it or the whole edition, is given as `WithheldByOrder`, by the case
 *  and the docket entry that names it, so a case under an order can still be revised, and says why it does not say
 *  them. Each finding's question is given all the same: it is an id, which is no words of anyone's. Of an edition
 *  before that was deleted it gives that alone (`PreviousEdition`), and the new edition may say why in its own
 *  statements. Where the numbers of the case aren't sure (`NumbersStand` of `slice/public-docket`) it answers from
 *  what is held here, and `clearEdition` refuses. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const nextEdition: (publication: Publication, of: Id<"CASE">) => NextEdition = nextEditionImpl;

/** Takes the handle, a question's id and the digest of the text its signature would be over, and returns the number
 *  that text has, or would have, among the published editions of that finding: the one it was first published under,
 *  or one more than the last. One version keeps one number in every case that names it, a deleted edition's among
 *  them. A version an owner found that this copy lacks has the number it was published under (`settleFinding`).
 *  Where a copy was put back since the question was begun, and no owner has said since what of it was published, the
 *  number is worked out from what is held here and may have been given to another text, so `clearEdition` refuses it
 *  (`numbers_unsure`), but for a version held here, which keeps its own. So no number is given twice. */
// canon:6cn64k — A finding serves many cases, and a project may span several
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export const findingEdition: (publication: Publication, finding: Id<"INQ">, sha256: Sha256Hex) => number =
  findingEditionImpl;

/** Takes the handle, a question with its project, every version of it that the owner knows to have been published
 *  and that this copy lacks, by its number and the digest of its signed text, oldest first, and an owner of the
 *  project; and settles that finding's numbers since a copy was last put back, or refuses. None given says that
 *  nothing later was published, in whichever case. It is the owner's word, as `settleNumbers` of
 *  `slice/public-docket` has it: no check here can tell, the project is the caller's word where no edition held here
 *  has the finding, and the caller records first who said it and when, where members read it. It may be said again
 *  when another comes to light, and the later word governs where the two give one number to two texts, or one text two
 *  numbers. */
// canon:6cn64k — A finding serves many cases, and a project may span several
export const settleFinding: (
  publication: Publication,
  of: { readonly finding: Id<"INQ">; readonly project: Id<string> },
  later: readonly { readonly edition: number; readonly sha256: Sha256Hex }[],
  owner: Actor,
) => Outcome<true, SignerNotOwner | NumbersUnsure> = settleFindingImpl;

// ---- an edition, verified ----

/** An edition as its publisher signed it: the text (`writeCaseDocument`); its signature, over
 *  `caseRatifyStatement` of the case, the edition and the text's digest; for each finding of the document's chain, by its
 *  key, a member of the case or a question one rests on, that finding's own signature, over `ratifyStatement` of its
 *  question and the digest of `writeFinding`; and for each document and observation, by the fingerprint the text states
 *  of it, its own, over `ratifyStatement` of its id and that fingerprint. All are armored, in `NS_RATIFY` and by one key of
 *  either kind. Each may be the one signature made over all of these statements together, followed by what makes it that
 *  statement's own (`stateTogether` of `found/signatures`), and is kept and served as it is given. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type SignedEdition = {
  readonly text: string;
  readonly signature: string;
  readonly findings: readonly { readonly finding: string; readonly signature: string }[];
  readonly evidence: readonly { readonly material: Sha256Hex; readonly signature: string }[];
};

/** An edition whose text, signatures, key and owner were all verified. Made only by `verifyEdition`, and good only in the
 *  run that made it. */
export type VerifiedEdition = Branded<object, "VerifiedEdition">;

/** A finding of the chain has no signature, or a signature is given for something that is not one; the detail names it. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export type FindingUnsigned = "finding_unsigned";

/** A document or observation of the case has no signature, or a signature is given for something that is not one; the
 *  detail names it. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export type EvidenceUnsigned = "evidence_unsigned";

/** The document fails a check it can be judged by alone; the detail lists every fault. */
// canon:36t8tj — The checks before signing
export type CaseChecksFailed = "case_checks_failed";

/** Takes the handle, the call's context, an edition as signed and the member who signed it, and returns the edition
 *  verified, or refuses, storing nothing. It judges, in this order: the text is a case document, read exactly as
 *  written; it names this team; it passes every document check; the case's signature, then each finding's, then each
 *  document's, is over what this text states and by one key; each member's signed account of a document is over
 *  `captureAccountStatement` of its digest and the account's words, by the key it carries, which the manifest will
 *  list (whose key that is, the text can't say, and is judged where the account is recorded); the case's key is
 *  accepted as the member's now; and the member owns the project the document names. The checks that need the record
 *  are `slice/case-preparation`'s, and are not repeated. */
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:ben2x2 — A case is committed only under an owner's signature
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
// canon:36t8tj — The checks before signing
export const verifyEdition: (
  publication: Publication,
  ctx: CallContext,
  signed: SignedEdition,
  signer: Actor,
) => Promise<
  Outcome<
    VerifiedEdition,
    | CaseFormatUnknown
    | CaseTooLarge
    | CaseMethodUnknown
    | CaseMalformed
    | CasePageDiffers
    | TeamDiffers
    | CaseChecksFailed
    | FindingUnsigned
    | EvidenceUnsigned
    | SignatureRefused
    | KeyNotAccepted
    | SignerNotOwner
    | ForeignCode,
    {
      readonly at?: string | null;
      readonly version?: string;
      readonly faults?: readonly CheckFault[];
      readonly finding?: string;
      readonly material?: Sha256Hex;
      readonly account?: number;
      readonly why?: SignatureWhy | KeyUnaccepted | KeyAbsent;
    }
  >
> = verifyEditionImpl;

// ---- an edition, cleared ----

/** When the edition was signed, as the ceremony recorded it, and whose session delivered it: the caller's word, under no
 *  signature. It is given by its day alone, by UTC, where the hour would tell when an unnamed source's material was in,
 *  which is the caller's to judge, and is shown as it is given. The instant it was published is this package's own to
 *  state. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type SignedAct = { readonly signedAt: CaseMoment; readonly delivered: Delivered };

/** An edition of that number is already published with another text or under another key. */
// canon:krb8v7 — A published case is revised only as a new edition
export type EditionHeld = "edition_held";

/** The edition is not the case's next, or what it states of the edition before is not what `nextEdition` gives now:
 *  another edition was published, or a court order began or ended, since it was prepared. It is prepared and signed
 *  again. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type EditionStale = "edition_stale";

/** The first edition of a case is under an id `drawCaseId` never gave. */
// canon:dcw5xt — An id carries no count and is never issued again
export type CaseNotDrawn = "case_not_drawn";

/** The case's earlier editions are another project's. */
// canon:nr6xdg — A case is a production of a project, and its own object
export type CaseOtherProject = "case_other_project";

/** A finding's edition number is not the one its text has; the detail names the finding. Another case published a version
 *  of it since this one was prepared, which is prepared and signed again. */
// canon:6cn64k — A finding serves many cases, and a project may span several
export type FindingEditionDiffers = "finding_edition_differs";

/** The signing is later than the present, earlier than the text says it was prepared, or earlier than the edition before
 *  was published; one given by its day alone is judged by the days of these. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
export type SigningMisdated = "signing_misdated";

/** Why a verified edition may not be published as things stand. */
export type EditionRefusal =
  | EditionHeld
  | EditionDeleted
  | FileBeingDestroyed
  | EditionStale
  | CaseNotDrawn
  | NumbersUnsure
  | CaseOtherProject
  | FindingEditionDiffers
  | MaterialUnderOrder
  | MaterialUnlawful
  | BytesUnknown
  | WordsUnderOrder
  | SignerNotOwner
  | SigningMisdated;

/** A verified edition that nothing now published stands against. Made only by `clearEdition`, and good only in the run
 *  that made it. */
export type ClearedEdition = Branded<object, "ClearedEdition">;

/** Takes the handle, a verified edition and the signed act's facts, and returns the edition cleared, or refuses with
 *  what would refuse it at the commit, storing nothing. Files are carried only for an act that is cleared, so an
 *  ordinary refusal leaves none of them in the published store. An edition already published with this text and key
 *  is cleared, but for one since deleted, which is never published again. What it brings is judged by `barsOver` of
 *  `slice/public-docket`, document by document, in either form. */
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:krb8v7 — A published case is revised only as a new edition
export const clearEdition: (
  publication: Publication,
  edition: VerifiedEdition,
  act: SignedAct,
) => Outcome<ClearedEdition, EditionRefusal, RefusalDetail> = clearEditionImpl;

/** What would refuse a case if its text were signed as it is now: each refusal as `clearEdition` would give it, with
 *  its detail, in the order it judges; none where nothing stands against it. */
export type EditionForeseen = readonly { readonly refused: EditionRefusal; readonly detail: RefusalDetail }[];

/** Takes the handle, the text of a case nobody has signed yet and the member who would sign it, and returns
 *  everything `clearEdition` would refuse it for if it were signed now, by the same functions, and not the first
 *  alone; or refuses what `verifyEdition` would refuse of the text by itself. It waits for nothing and stores
 *  nothing. By it an owner is told before the first step of signing. A member who doesn't own the project is told
 *  that alone. An order and a deletion are named by their docket entry, and what the case brings as the case states
 *  it: never by which other document or fingerprint the thing was named there, nor what else that entry deleted.
 *  Internal: a refusal may name an order over what a reader is not shown. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:36t8tj — The checks before signing
export const foreseeEdition: (
  publication: Publication,
  text: string,
  signer: Actor,
) => Outcome<
  EditionForeseen,
  | CaseFormatUnknown
  | CaseTooLarge
  | CaseMethodUnknown
  | CaseMalformed
  | CasePageDiffers
  | TeamDiffers
  | CaseChecksFailed,
  { readonly at?: string | null; readonly version?: string; readonly faults?: readonly CheckFault[] }
> = foreseeEditionImpl;

// ---- the files that cross ----

/** One file a signed act carries: the digest its text states, and, for an edition, what the file is in the case file. An
 *  entry's one file is the captured copy it carries, or the copy made of it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type OwedFile = { readonly sha256: Sha256Hex; readonly as: CaseFileEntry | "captured_copy" };

/** Takes a cleared edition or entry and returns every file it carries that its caller must bring: the documents and
 *  observations that travel whole, their texts, the copies carried in others' place, attestations, containers and the
 *  inputs of calculations with the readings of their identifiers, and a workbook's cleaned copy. The signed texts of
 *  the case and of every question of the chain, their signatures and those of the documents and observations, and the
 *  complete edition are not among them: this package holds or writes those itself. Of a standard whose text is not
 *  free to publish no file is owed: the signed text has its citation, its fingerprint and the passages relied on, and
 *  says that the rest is not included. Two may have one digest, which is brought once. */
// canon:fp4kz9 — What the case file holds
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const filesOwed: (crossing: ClearedEdition | ClearedEntry) => readonly OwedFile[] = filesOwedImpl;

/** The signed act carries no file of that digest. The original of a photo, of a workbook, of a member's document or of
 *  one in which something is covered is refused so, since only its copy travels, but where it held nothing to clean and so is its own copy; so are the original and the text of a standard whose text is not free to
 *  publish, and of anything that travels as a fingerprint. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type FileNotNamed = "file_not_named";

/** Takes the handle, a cleared edition or entry, a digest it carries and the file's bytes, and holds the file among
 *  the published files, or refuses. The file is not public yet: nothing answers for it until the act itself is
 *  committed. Its caller judges everything that this package cannot, a consent or a check of the record, before the
 *  first file; and where the act is then refused, withdrawn or stopped and will not be tried again, drops each file
 *  it carried (`dropCarried`), since nothing else ever removes one that nothing published carries, not even one
 *  destroyed for cause and brought here again meanwhile. One already held is accepted. */
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const carryFile: (
  publication: Publication,
  crossing: ClearedEdition | ClearedEntry,
  sha256: Sha256Hex,
  bytes: Uint8Array,
) => Promise<Outcome<true, FileNotNamed | DigestMismatch | FilesUnavailable>> = carryFileImpl;

/** Takes what `carryFile` takes but the bytes, and begins carrying the file in parts, as `kernel/store`'s `beginFile`
 *  does, or answers `null` where it is held already. An upload is taken up again in a later run through
 *  `parseFileUpload`. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export const beginCarrying: (
  publication: Publication,
  crossing: ClearedEdition | ClearedEntry,
  sha256: Sha256Hex,
) => Promise<Outcome<FileUpload | null, FileNotNamed | FilesUnavailable>> = beginCarryingImpl;

/** Takes the handle, an upload as it stood after its last part and the next part's bytes, and puts the part, as
 *  `putFilePart` does. */
export const carryPart: (
  publication: Publication,
  upload: FileUpload,
  bytes: Uint8Array,
) => Promise<Outcome<FileUpload, PartMalformed | UploadLost | FilesUnavailable>> = carryPartImpl;

/** Takes the handle, a cleared edition or entry and an upload whose parts are all put, and holds the whole file, as
 *  `completeFile` does. The act must carry it: an upload begun for another is refused. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export const finishCarrying: (
  publication: Publication,
  crossing: ClearedEdition | ClearedEntry,
  upload: FileUpload,
) => Promise<Outcome<true, FileNotNamed | DigestMismatch | UploadLost | FilesUnavailable>> = finishCarryingImpl;

/** Takes the handle and an upload that will not be finished, and drops its parts. */
export const abandonCarrying: (
  publication: Publication,
  upload: FileUpload,
) => Promise<Outcome<true, FilesUnavailable>> = abandonCarryingImpl;

/** What became of a file a refused act carried: it was dropped; the store held none; or an edition or an entry that
 *  is published carries it, so it stays. One from which it was deleted for cause carries it no more. */
export type CarriedDropped = "dropped" | "not_held" | "named";

/** Takes the handle and the digest of a file carried for an act that was then refused, withdrawn, stopped by an
 *  order or expunged, and removes it from the published files, unless something published still carries it. No
 *  ground is asked: it was never published, or all that carried it was deleted for cause, by entries that give the
 *  ground, and it was stored again by an act that was under way. So what was destroyed for cause doesn't stay, and
 *  `destroyedAt` holds. An upload of it still open is abandoned first (`abandonCarrying`). Another act under way
 *  that carries the same file is refused as it is committed (`file_being_destroyed`) or made ready
 *  (`file_not_carried`), and carries it anew. The caller calls again until this accepts. */
// canon:2fvj3r — Expunging
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const dropCarried: (
  publication: Publication,
  sha256: Sha256Hex,
) => Promise<Outcome<CarriedDropped, FilesUnavailable>> = dropCarriedImpl;

// ---- ready to commit ----

/** A cleared edition whose every file the store was seen to hold, with its size, and whose key was asked again. Made only
 *  by `readyEdition`, and good only in the run that made it. */
export type ReadyEdition = Branded<object, "ReadyEdition">;

/** Takes the handle, the call's context and a cleared edition, and returns it ready to commit, or refuses. It asks the
 *  store itself for each file and its size, so that neither is the caller's word, and asks again whether the key is
 *  accepted as the signer's now, since carrying may have taken long. The commit waits for nothing and so cannot ask the
 *  key: one revoked after this answer does not stop it. The caller asks this last of all it waits for, save a source's
 *  consent. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export const readyEdition: (
  publication: Publication,
  ctx: CallContext,
  edition: ClearedEdition,
) => Promise<
  Outcome<
    ReadyEdition,
    FileNotCarried | KeyNotAccepted | FilesUnavailable | ForeignCode,
    { readonly file?: Sha256Hex; readonly why?: KeyUnaccepted | KeyAbsent }
  >
> = readyEditionImpl;

// ---- publishing ----

/** What publishing answers: the edition, the instant it became public, its signed text's digest, its case file's manifest
 *  digest, and whether this call published it or an earlier one had. */
export type PublishedReceipt = EditionRef & {
  readonly publishedAt: Instant;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly published: "now" | "before";
};

/** Takes the handle and an edition ready to commit, and publishes it in one commit, or refuses and stores nothing.
 *  The commit holds the signed text, every signature, each finding's edition with its role and frozen strength, the
 *  files, the complete edition, the case file's manifest, which has the signature of every document, observation and
 *  question of the chain, and the move others read; so no reader ever meets a case without its findings. The
 *  manifest and the complete edition also have the team's display name as it is read then, which no signature
 *  covers, as the complete edition says. An edition already published with this text and key is answered as it
 *  stands, before anything else is judged, but for one since deleted, which is refused. All that `clearEdition`
 *  judged is judged again, the project's owners included. Of which bytes each document is, is kept with it, by the
 *  docket (`keepBytes`), for judging what is brought later, and is shown to nobody.
 *
 *  It waits for nothing, so its caller judges what may move, a source's consent last, and calls it in the same turn.
 *  It writes nothing on any finding, tells no one, and does nothing for its caller's own scope. The case file's
 *  archives are written after, by the consumer: the caller then calls `armCaseFiles`. */
// canon:4tm890 — Publication cannot be undone, and below it nothing is undone silently
// canon:krb8v7 — A published case is revised only as a new edition
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:fp4kz9 — What the case file holds
// canon:5ph26k — A case has no strength of its own
// canon:rmtktn — The consequences of a change are written before the record of the change
export const publishEdition: (
  publication: Publication,
  edition: ReadyEdition,
) => Outcome<PublishedReceipt, EditionRefusal, RefusalDetail> = publishEditionImpl;

/** Takes the handle and arms the alarm for the case files still to be written, and for what was just deleted,
 *  returning the instant it is set for. One never armed is still found at the next start of the instance, or at a
 *  request, which heals the alarm: the wake of an edition just published has already come. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:8v5qqb — The watchdog, and healing the alarm on a request
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const armCaseFiles: (publication: Publication) => Promise<Instant | null> = armCaseFilesImpl;

// ---- a reference that becomes a link ----

/** What a published finding could not name when it was published, because it was not published itself: the question its
 *  own was divided from, or another made with it. The document says that there is one, and which it is stays with the
 *  package that signed. A contradiction's side that the case does not carry is never linked, though its document is
 *  published later: it is a disclosure and stays out. */
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type LinkAs = "parent" | "sibling";

/** A link added after publication: the edition and its finding, by question, and the published edition of the other. */
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
export type PublishedLink = {
  readonly at: EditionRef;
  readonly finding: Id<"INQ">;
  readonly as: LinkAs;
  readonly to: EditionRef & { readonly finding: Id<"INQ"> };
  readonly linkedAt: Instant;
};

/** A link as it stands while an order withholds the naming of either question it joins: the edition; its finding, or
 *  `null` where that is what the order withholds; what the other is to it; and the order. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type WithheldLink = {
  readonly at: EditionRef;
  readonly finding: Id<"INQ"> | null;
  readonly as: LinkAs;
  readonly withheld: OrderRef;
};

/** A link to a question of an edition since deleted, which nobody can read there any more: the edition; its finding; what
 *  the other was to it; and the docket entry that deleted the other's edition. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type LinkToDeleted = {
  readonly at: EditionRef;
  readonly finding: Id<"INQ">;
  readonly as: LinkAs;
  readonly deletedBy: EntryRef;
};

/** The edition names no such finding in its chain. */
export type FindingUnknown = "finding_unknown";

/** The edition's text does not say that the finding has a parent, or a sibling, not published; or its parent is linked
 *  already to another; or the other is linked already as its parent, and given as a sibling, or the reverse. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type LinkUnstated = "link_unstated";

/** The other is in no such published edition, or in one since deleted, so its id is not named. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type LinkUnpublished = "link_unpublished";

/** Takes the handle, an edition, one of its findings, what the other is to it and the published edition of the other, and
 *  adds the link, with the move others read, or refuses. Neither edition changes: each signed text already says all it
 *  says, and the link says where to read the other. That the two are what the caller says is the caller's word: this package can judge only that
 *  the text leaves the place and that the other is published. The same link again is accepted. */
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:ngdkqw — What has already crossed stays crossed
export const linkPublished: (
  publication: Publication,
  link: Omit<PublishedLink, "linkedAt">,
) => Outcome<
  PublishedLink,
  EditionUnknown | EditionDeleted | FindingUnknown | LinkUnstated | LinkUnpublished,
  { readonly order?: EntryRef }
> = linkPublishedImpl;

// ---- where a document stands ----

/** One place in public that states a document: the edition, or the docket entry; the fingerprint it states of it;
 *  and the file of it carried there now, its original or the copy in its place, or `null` where none is, or it was
 *  deleted there. */
export type Stands = { readonly material: Sha256Hex; readonly file: Sha256Hex | null } & (
  | { readonly at: EditionRef }
  | { readonly docket: EntryRef }
);

/** Takes the handle, the id of a document or observation, a position and a limit, and returns a page of every
 *  edition and every docket entry that states it, under whichever fingerprint and whatever an order withholds, the
 *  editions first and each oldest first. An edition deleted states nothing any more. One whose document was deleted
 *  from it still states it, with no file, and so does an entry whose copy was deleted. Internal: of which document an
 *  entry's fingerprint is, no reader is told. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const whereStands: (
  publication: Publication,
  document: Id<string>,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<Stands> = whereStandsImpl;

// ---- reading an edition ----

/** What may be shown of an edition's signed text: all of it, with its signature, `null` where an order withholds the
 *  signature's own file; or, where an order withholds any field
 *  of it, by naming the field or a document it speaks of, the facts with each such field replaced by the `Withholding`
 *  in its place, without the text, and without the signature, which is over the whole text and not over these facts; or
 *  nothing, where an order withholds the whole; or nothing, where the edition was deleted, which is said whatever an
 *  order withholds, with the entry that deleted it.
 *
 *  The digest of a text withheld is still given, here and in every read. The next edition and the next docket entry
 *  state it inside what is signed, its manifest states it, and by it whoever holds the text learns that an order
 *  withholds it, or that it was published and deleted. Someone who guesses every withheld word exactly can so confirm the
 *  guess. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type ShownDocument =
  | {
      readonly shown: "whole";
      readonly text: string;
      readonly document: CaseDocument;
      readonly signature: string | null;
    }
  | { readonly shown: "in_part"; readonly facts: JsonValue }
  | { readonly shown: "withheld" }
  | { readonly shown: "deleted"; readonly by: EntryRef };

/** A published edition: which; its project, by its opaque id; the digest of its signed text; the key it is signed by;
 *  when it was signed, by its day alone where it was given so, and when it was published; whether its signer's own session delivered it; what the team called
 *  itself when it was published, `null` where it had no display name, which is no part of what was signed and is said
 *  to be so wherever it is shown; what may be shown of its text; what was linked to it since, a link that an order
 *  withholds said to be withheld in its place, and none for an edition deleted; and how it stands. A case has no strength
 *  of its own, so none is here. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:5ph26k — A case has no strength of its own
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export type PublishedEdition = EditionRef & {
  readonly project: Id<string>;
  readonly sha256: Sha256Hex;
  readonly key: SshPublicKey;
  readonly signedAt: CaseMoment;
  readonly publishedAt: Instant;
  readonly delivered: Delivered;
  readonly displayName: string | null;
  readonly document: ShownDocument;
  readonly links: readonly (PublishedLink | WithheldLink | LinkToDeleted)[];
  readonly standing: EditionStanding;
};

/** Takes the handle and an edition, and returns it as anyone may see it. The edition asked for is the one answered:
 *  a newer one is said and never put in its place. In a copy put back it may lack what was done since, as the file's
 *  head says. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const publishedEdition: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<PublishedEdition, EditionUnknown> = publishedEditionImpl;

/** A stamp that takes something from an edition and leaves the rest. */
export type RemovingStamp = Extract<Stamp, { readonly is: "ordered" | "document_deleted" }>;

/** What was taken from an edition that stands, for whoever would build on it: each stamp by which something is
 *  withheld from it now or was deleted from it, which says what was done and why, oldest first; that its conclusions
 *  weren't changed by it, though what the edition still carries may support them no longer; and the edition to rely
 *  on instead: the newest after it that is neither withdrawn nor deleted and from which nothing is taken so, or
 *  `null` where there is none. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export type RemovedFrom = {
  readonly by: readonly [RemovingStamp, ...RemovingStamp[]];
  readonly conclusions: "unchanged";
  readonly next: number | null;
};

/** Takes the handle and an edition, and returns what was taken from it, or `null` where nothing is, where every
 *  order over it has ended and no document was deleted, or where it was deleted whole, which `EditionStanding` says;
 *  or refuses one not published. Whoever shows an edition to somebody who may cite it or build on it tells them
 *  this. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const removedFrom: (publication: Publication, ref: EditionRef) => Outcome<RemovedFrom | null, EditionUnknown> =
  removedFromImpl;

/** The signature of one part of an edition: of a finding of its chain, by key, or of a document or observation, by its
 *  capture's digest; the id and the digest its `ratifyStatement` is over; and the armored signature. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export type PartSignature = {
  readonly of: { readonly finding: string } | { readonly material: Sha256Hex };
  readonly id: Id<string>;
  readonly sha256: Sha256Hex;
  readonly signature: string;
};

/** Takes the handle and an edition, and returns the signature of every finding of its chain and of every document and
 *  observation, in the document's order, so that a reader can check any one by itself. They hold no words, and are
 *  given whatever an order withholds; but a finding's key and an id can tell what an order withholds, so whoever shows
 *  them to the public leaves out each that would. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export const signaturesOf: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<readonly PartSignature[], EditionUnknown | EditionDeleted, { readonly order?: EntryRef }> =
  signaturesOfImpl;

/** Takes the handle and returns every key that signed something published here, an edition or a docket entry, each
 *  once, in the order of their own text, so that the order tells nothing. One that signed only an edition since deleted
 *  stays among them, so that whoever holds that edition's case file still finds its key the team's. It is asked at every reading of the team's
 *  public key list, so it reads a list kept as each act is committed, never the acts. It says nothing of whose a key
 *  is or whether it still stands, and an order changes nothing in it. A key that signed only a member's account of a
 *  document is not among them, since it commits no case and no entry: a reader finds that one in the case file's
 *  manifest. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:ben2x2 — A case is committed only under an owner's signature
export const signingKeys: (publication: Publication) => readonly SshPublicKey[] = signingKeysImpl;

/** Takes the handle and an edition, and returns its text and facts as signed, whatever a court order withholds, or refuses
 *  one deleted, whose text is held no more. Internal: for preparing the next edition and for judging what the record says of this one, never for what a reader is shown. */
export const editionAsSigned: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<
  { readonly text: string; readonly document: CaseDocument; readonly sha256: Sha256Hex },
  EditionUnknown | EditionDeleted,
  { readonly order?: EntryRef }
> = editionAsSignedImpl;

/** A case as a list shows it: its project, its newest edition, that edition's title, or `null` where it is withheld or the
 *  edition deleted, which `standing` says, when
 *  the first and the newest were published, and how the newest stands. */
export type PublishedCase = {
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly newest: number;
  readonly title: string | null;
  readonly firstPublishedAt: Instant;
  readonly publishedAt: Instant;
  readonly standing: EditionStanding;
};

/** Takes the handle, a project, or `null` for every one, a position and a limit, and returns a page of the published cases,
 *  the most recently published first. A project that published nothing, a hidden one included, and an id that names
 *  none give the same empty page. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const publishedCases: (
  publication: Publication,
  project: Id<string> | null,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<PublishedCase> = publishedCasesImpl;

/** Takes the handle and a case, and returns every published edition of it, oldest first, a deleted one included, each with
 *  its signed text's digest and how it stands; none for a case not published. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const editionsOf: (
  publication: Publication,
  of: Id<"CASE">,
) => readonly {
  readonly edition: number;
  readonly sha256: Sha256Hex;
  readonly publishedAt: Instant;
  readonly standing: EditionStanding;
}[] = editionsOfImpl;

/** Takes the handle and a project's id, and returns whether it has published a case, one since withdrawn or deleted
 *  included. */
// canon:tg3dnr — A project's states
export const hasPublished: (publication: Publication, project: Id<string>) => boolean = hasPublishedImpl;

/** Takes the handle and an edition, and returns whether it is published, one since withdrawn or deleted included. It runs
 *  one statement whatever the answer, for a door that must do the same work for either. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const isPublished: (publication: Publication, ref: EditionRef) => boolean = isPublishedImpl;

// ---- findings ----

/** A finding as one edition published it: the edition and its project; the question; the finding's own edition number
 *  and the digest of its signed text; its key in the document, its role, and its strength as frozen for that case,
 *  never joined with another case's; its claim, or `null` where an order withholds it or the edition is deleted; the
 *  digest of the case file's manifest; and how the edition stands. It is what a leg on a published case names and
 *  inherits. The role and the strength are given whatever an order withholds, and of a deleted edition too: a reader is
 *  shown them only from `publishedEdition`. What a leg on such an edition counts for, and whether a new one may rest on
 *  it, is its caller's to judge by `standing` (`slice/inquiry`'s `LegConditionCode`). */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
// canon:5ph26k — A case has no strength of its own
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
export type FindingPublished = {
  readonly at: EditionRef;
  readonly project: Id<string>;
  readonly finding: Id<"INQ">;
  readonly findingEdition: number;
  readonly sha256: Sha256Hex;
  readonly key: string;
  readonly role: FindingRole;
  readonly strength: FrozenStrength;
  readonly claim: string | null;
  readonly manifest: Sha256Hex;
  readonly standing: EditionStanding;
};

/** Takes the handle, an edition and a question, and returns the finding as that edition published it. A question the edition
 *  only rests on is no finding of it, and is refused as unknown. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:sxt8qr — What a leg may rest on, and nothing else
export const findingAt: (
  publication: Publication,
  ref: EditionRef,
  finding: Id<"INQ">,
) => Outcome<FindingPublished, EditionUnknown | FindingUnknown> = findingAtImpl;

/** Takes the handle, a question, the digest of one version's signed text or `null` for every version, a position and a
 *  limit, and returns a page of the editions the finding is a member of, oldest first. An empty first page says that it
 *  is in no published case, and so may still be set down, and divided or regrouped without being reopened; an edition
 *  withdrawn, deleted, or withheld by an order still counts, since it was published. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
// canon:z7fmf4 — A published finding cannot be set down
// canon:5ph26k — A case has no strength of its own
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const editionsOfFinding: (
  publication: Publication,
  finding: Id<"INQ">,
  sha256: Sha256Hex | null,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<FindingPublished> = editionsOfFindingImpl;

// ---- what the published record rests on ----

/** One edition that names something, what the thing is there, as `slice/case-judging`'s `recordsNamed` has it, the order that withholds the naming, or `null`, and how the
 *  edition stands. */
export type Naming = {
  readonly at: EditionRef;
  readonly project: Id<string>;
  readonly as: RecordNamed["as"];
  readonly withheld: OrderRef | null;
  readonly standing: EditionStanding;
};

/** Takes the handle, the id of anything in the record or the digest of a capture, a position and a limit, and returns a page
 *  of the published editions whose signed text names it, oldest first. A document that travels as a copy is named there by
 *  a sealed fingerprint and not by its digest, so whoever looks for a document asks by its id. An empty first page says that nothing published
 *  names it, so the next case may not either, save as what it publishes itself. An edition deleted names nothing any more.
 *  A naming an order withholds is given and
 *  marked, for preparing a case and for telling a case's owners, never for what a reader is shown. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export const editionsNaming: (
  publication: Publication,
  named: { readonly id: Id<string> } | { readonly capture: Sha256Hex },
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<Naming> = editionsNamingImpl;

/** Takes the handle and the reader of documents' bytes, and returns the reader by which is told which published
 *  cases rest on documents that are about to be limited to some projects: each with an edition whose signed text
 *  names one of them, by its id or by its bytes, or with a docket entry that brings one, by its id or by its bytes,
 *  carried or not, and whose copy wasn't deleted since (`casesBringing` of `slice/public-docket`). What is published
 *  is read by everybody, so whichever projects are named, such a case is outside them; an edition deleted names
 *  nothing any more, and an order that withholds a naming changes nothing here. The composition root fills the
 *  reader from `intake/capture`, gives what this returns to `registerRestingReader` of `intake/withholding`, and
 *  names this package among `WithholdingStart.resting` there. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const casesResting: (publication: Publication, captures: CaptureReader) => RestingReader = casesRestingImpl;

/** A document or observation that a finding rests on in the newest edition of a case, where that is not withdrawn: its id,
 *  the capture cited, by the fingerprint the edition states, which is no digest of its bytes where it travels as a copy;
 *  and each such finding with its project, whose owners are told. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export type RestingDocument = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly findings: readonly {
    readonly at: EditionRef;
    readonly finding: Id<"INQ">;
    readonly project: Id<string>;
  }[];
};

/** Takes the handle, a position and a limit, and returns a page of every document the published findings rest on now, for
 *  whoever watches their sources. A finding's whole chain counts, not its own legs alone. An edition deleted rests on
 *  nothing. A document an order withholds is
 *  among them, since only the findings' owners are told. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingDocuments: (
  publication: Publication,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<RestingDocument> = restingDocumentsImpl;

// ---- files, by digest ----

/** No published edition or entry carries a file of that digest. A file never published, one carried for an act not
 *  yet committed, and the original of a photo, of a workbook, of a member's document or of one with something covered, whose copy alone was
 *  published, are not told apart. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type FileUnknown = "file_unknown";

/** A court order that stands withholds the file, or a part of what the file holds; the detail names the order. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type FileWithheld = "file_withheld";

/** The file was published, and wherever it was carried it has since been deleted for cause: the edition whole, the
 *  document it is of, or the copy an entry carried; the detail's `order` is the docket entry that deleted the first
 *  of them. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type FileDeleted = "file_deleted";

/** The file is published and the store no longer has it. It is said, and is no finding about the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type FileLost = "file_lost";

/** Where a published file is carried: in an edition's case file, at a path; as one of its archives, by part, from
 *  one; or by a docket entry, as its text or its captured copy, which may be a copy made of it (`EntryCopy`); or
 *  that an edition names a document of that digest which it does not carry: only its fingerprint, origin and
 *  archived copy, or, of a standard whose text is not free to publish, its citation, its fingerprint and the
 *  passages relied on, or, of a register's file, the rows relied on; or that an edition carried it and was since
 *  deleted, or had the document it is of deleted from it, without where in it, and which entry did that; or that an
 *  entry carried it as its captured copy, and which entry deleted that. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type FilePlace =
  | { readonly at: EditionRef; readonly path: string }
  | { readonly at: EditionRef; readonly archive: number }
  | { readonly docket: OrderRef; readonly as: "entry" | "captured_copy" }
  | { readonly at: EditionRef; readonly fingerprintOnly: true }
  | { readonly at: EditionRef; readonly deletedBy: EntryRef }
  | { readonly docket: OrderRef; readonly as: "captured_copy"; readonly deletedBy: EntryRef };

/** Takes the handle and digests, and returns, for each in the order given, every place the published record carries
 *  it now, every path of an edition that has it among them, whatever a court order withholds, none where it stands
 *  nowhere: what was deleted since, an edition, a document in one or an entry's copy, is not among them, nor what is
 *  known by its fingerprint alone. Internal: it is for whoever is about to delete something, to tell them where else
 *  its files stand, and is shown to no reader. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const placesCarrying: (
  publication: Publication,
  files: readonly Sha256Hex[],
) => readonly { readonly file: Sha256Hex; readonly at: readonly FilePlace[] }[] = placesCarryingImpl;

/** Takes the handle, and returns the reader by which `intake/withholding` learns, as a document is removed from the
 *  record, where its bytes stand in public: of what `placesCarrying` answers for the one digest, each path of an
 *  edition's case file at which it is listed, two paths being two places, and each entry whose captured copy it is,
 *  whatever an order withholds. An archive that holds it is no place, nor is a manifest, an entry's own text, an
 *  edition that knows it by its fingerprint alone, or what was deleted. It answers at once and writes nothing. The composition root
 *  registers it (`registerPublishedReader`). */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const publishedPlaces: (
  publication: Publication,
) => (
  capture: Sha256Hex,
) => readonly (
  | { readonly case: Id<"CASE">; readonly edition: number; readonly path: string }
  | { readonly case: Id<"CASE">; readonly entry: number }
)[] = publishedPlacesImpl;

/** Takes the handle and a docket entry that deleted an edition, a document or a copy, and returns when the last of
 *  what it removes was destroyed, or `null` while something is left, and for any other entry. What another edition
 *  or entry carries is not what it removes. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const destroyedAt: (publication: Publication, by: EntryRef) => Instant | null = destroyedAtImpl;

/** Takes the handle and a digest, and returns every place the published record has it, or had it before it was
 *  deleted there, so that anyone holding a file can tell whether the team published it. It says that these bytes
 *  were published and where, never that they are authentic. One deleted wherever it stood is said to be so whatever an
 *  order withholds, as the stamps of its editions are. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:wft8ra — Verification is mechanical
export const whereIs: (
  publication: Publication,
  sha256: Sha256Hex,
) => Outcome<readonly FilePlace[], FileUnknown | FileWithheld, { readonly order?: OrderRef }> = whereIsImpl;

/** Takes the handle and a digest, and returns the size of the published file, reading no byte of it, or refuses, as
 *  `readPublishedFile` would. An empty file has a size of 0, and no range of it can be read. It is the size the store
 *  gave before the file was published, so a file lost since still has one. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const publishedFileSize: (
  publication: Publication,
  sha256: Sha256Hex,
) => Outcome<number, FileUnknown | FileWithheld | FileDeleted, { readonly order?: EntryRef }> = publishedFileSizeImpl;

/** Takes the handle, a digest and a range, and returns those bytes of the published file with the whole file's size,
 *  or refuses. It serves every file the published record has: evidence, signed texts, signatures, complete editions,
 *  manifests, archives and what docket entries carry; one known by its fingerprint only is unknown here.
 *
 *  It is the one way any bytes of this record leave, so what an order withholds is judged once. A file is withheld
 *  wherever it is carried, in other cases too, and so is any file that holds something withheld: a signed text or a
 *  finding's, a complete edition, an archive or an entry's text, and a manifest, with the archives that hold it,
 *  where a path it lists is made with a finding's key or a document's digest that is withheld. So no file is
 *  answered whose words another read withholds. In a copy put back, an order by an entry that the copy lacks
 *  withholds nothing until it is placed again, as the file's head says. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const readPublishedFile: (
  publication: Publication,
  sha256: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    FileUnknown | FileWithheld | FileDeleted | FileLost | RangeMalformed | FilesUnavailable,
    { readonly order?: EntryRef }
  >
> = readPublishedFileImpl;

// ---- the case file ----

/** The most bytes of files a part holds before the next part begins. A file larger than this has a part to itself, so
 *  no case is refused for its size and nothing is left out. With its manifest a part stays within what a team takes
 *  in as an archive, in bytes as uploaded, in bytes unpacked and in files (the published limits of
 *  `found/runtime-limits`, `archive`, never the lower figures a Worker reads at once), so that the open checker, and
 *  a team that imports the case, can read every part but one whose only file is itself past that. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const CASE_PART_BYTES: number = CASE_PART_BYTESImpl;

/** The archives of a case file: still being written, a passing state that says nothing against the case; written; or
 *  stopped, because a file is confirmed gone from the store. Each is one part as a ZIP file with nothing compressed,
 *  its files at their paths in path order after the manifest at `MANIFEST_PATH`, and dates fixed, so that the same
 *  manifest and files give the same bytes. Once a document is deleted from the edition, each archive that held a
 *  file of it is destroyed and written again without that file, under another digest; the manifest in it is the
 *  same, and still lists the file. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type CaseArchives =
  | { readonly state: "being_written" }
  | { readonly state: "written"; readonly parts: readonly { readonly sha256: Sha256Hex; readonly bytes: number }[] }
  | { readonly state: "stopped"; readonly lost: Sha256Hex };

/** An edition's case file: its manifest, fixed when the edition was published, the team's display name then
 *  included; the digest of the manifest's text; the digest of the complete edition it always holds; and its
 *  archives. Every file is served by its own digest from the moment of publication, whatever state the archives are
 *  in, but what was deleted since, which the manifest still lists: `deleted` gives each such file by its path, with
 *  the docket entry that deleted it, so that a check that misses it can be told why. */
// canon:fp4kz9 — What the case file holds
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:v29t05 — Case file
export type CaseFile = {
  readonly manifest: Manifest;
  readonly sha256: Sha256Hex;
  readonly completeEdition: Sha256Hex;
  readonly archives: CaseArchives;
  readonly deleted: readonly { readonly path: string; readonly by: EntryRef }[];
};

/** Takes the handle and an edition, and returns its case file, or refuses one deleted. What an order withholds stays listed, by path and
 *  digest, and is refused where it is read. A path may state a finding's key or a document's digest that is withheld, so
 *  the paths are shown to a reader only where `readPublishedFile` would serve the manifest. */
// canon:fp4kz9 — What the case file holds
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const caseFileOf: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<CaseFile, EditionUnknown | EditionDeleted, { readonly order?: EntryRef }> = caseFileOfImpl;

// ---- what moved ----

/** One thing that happened in the published record, with its instant and the case's project: an edition was
 *  published, which supersedes the one before, if any; an edition was withdrawn, or deleted; a document was deleted
 *  from one, which stands all the same; an order, perhaps on another case's docket, began or ended its hold on
 *  something of an edition; an entry was placed, whatever its kind; a link was added; or an edition's archives were
 *  written, or stopped. A withdrawal, a deletion or an order gives its entry's move and one more for each edition it
 *  reaches, of whatever case. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Move = { readonly project: Id<string> } & (
  | EntryMove
  | ({ readonly case: Id<"CASE">; readonly at: Instant } & (
      | { readonly happened: "published"; readonly edition: number; readonly supersedes: number | null }
      | { readonly happened: "linked"; readonly edition: number; readonly finding: Id<"INQ">; readonly as: LinkAs }
      | { readonly happened: "case_file"; readonly edition: number; readonly archives: "written" | "stopped" }
    ))
);

/** Takes the handle, a position and a limit, and returns a page of what happened after it, in the order it was committed.
 *  Each move is written in the commit it tells of. A reader keeps its own position and acts in its own scope, again if
 *  it is stopped, so nothing here calls up: what rests on an edition is raised for re-evaluation by whoever holds it. A
 *  position given with no move after it is given back. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const movesAfter: (
  publication: Publication,
  after: PublishedPosition | null,
  limit: number,
) => { readonly items: readonly Move[]; readonly next: PublishedPosition | null } = movesAfterImpl;

/** Takes the handle, a position and a limit, and returns a page of what was deleted, an edition whole, one document
 *  of it or the copy an entry carried, and was destroyed while a litigation hold stood in the team, or could not be
 *  asked, oldest first: one for each, however many files it had, written with the first removal made so; with what
 *  it was, a document by the fingerprint `deletionsOf` of `slice/public-docket` gives of it and a copy by the entry
 *  that carried it, its project, the ground, the key that signed the deletion as an actor, since the published
 *  record names no member, and when. Neither ground of a deletion waits for a hold, so each removal is recorded
 *  beside it here, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators. A position given with nothing after it is given back. Internal: it applies no sight, and is shown
 *  to no reader. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const publishedRemovedUnderHold: (
  publication: Publication,
  after: PublishedPosition | null,
  limit: number,
) => {
  readonly removed: readonly {
    readonly what:
      | { readonly was: "edition"; readonly edition: EditionRef }
      | { readonly was: "document"; readonly edition: EditionRef; readonly material: Sha256Hex }
      | { readonly was: "copy"; readonly docket: EntryRef };
    readonly project: Id<string>;
    readonly ground: DeletionGround["is"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: PublishedPosition | null;
} = publishedRemovedUnderHoldImpl;
