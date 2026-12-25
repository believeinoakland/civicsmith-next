// The contract of `slice/publication`: the published record. It holds what a team has published and nothing else: each
// edition of a case, by its signed text; each edition of a finding; the files they carry, by digest; the case file each
// edition is; each case's public docket, by signed entry; and the stamps an entry puts on an edition. Every row is only
// added to, but for an edition deleted for cause: a court orders it, or its material is unlawful to hold. An owner's
// signed entry deletes it. From that commit no read gives anything it said, and its texts and files are then destroyed,
// save what another edition or entry still carries. What stays is its number, its fingerprint, its stamps, one saying
// that it was deleted and why, its signing key among the team's, that each file it had was published in it, and, for judging
// what is brought later, which documents it had. What enters is verified here again, whatever its caller judged, and each
// step takes only what the one before it made: an act verified, then cleared of every refusal that can be known, then its files carried, then found ready,
// then committed. So nothing is stored, a file's bytes included, but under a signed act. Six things no signature covers:
// when an act was signed, whose session delivered it, that a link joins the two it joins, which document an entry
// brings, which files made an edition or a copy unlawful to hold, and that an owner lets such a file in again. They are
// the caller's word.
// No draft, no reference held back and no member's name or handle is ever given to it. The last three of those six are not
// for readers: an entry's text states no document, and a deletion never says what its cause was. No read for readers
// gives them, so none says of which document an entry's fingerprint is, though what an order withholds can show it, since
// each edition says which order withholds what of it. An edition does state each document's id beside its fingerprint, so
// whoever reads two that state one document in two forms sees that it is one. A read here takes no caller: it answers a
// stranger as it answers a member, and anything not published, whether prepared, hidden, refused or never made, is
// answered in the one way an id that names nothing is.
// Every read withholds what a court order withholds, and says so, but ten, which serve the packages that judge by the
// record, are never shown to a reader as they stand, and have nothing to give of an edition deleted but what is said at
// each: `nextEdition`, `editionAsSigned`, `findingAt`, `editionsOfFinding`, `editionsNaming`, `restingDocuments`,
// `placesCarrying`, `orderOver`, `unlawfulOver` and `whereStands`.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { KeyAbsent, KeyUnaccepted } from "@civicsmith/kernel-credentials";
import type {
  Branded,
  GradeLetter,
  Id,
  IdKind,
  Instant,
  JsonValue,
  Outcome,
  Sha256Hex,
  TeamSlug,
} from "@civicsmith/kernel-grammar";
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
import type {
  EntryRef as CaseEntryRef,
  CaseMoment,
  OrderRef as CaseOrderRef,
  Travels,
} from "@civicsmith/slice-case-facts";
import type { CaseFileEntry, CheckFault, Manifest, RecordNamed } from "@civicsmith/slice-case-judging";
import {
  abandonCarrying as abandonCarryingImpl,
  beginCarrying as beginCarryingImpl,
  carryFile as carryFileImpl,
  carryPart as carryPartImpl,
  clearEdition as clearEditionImpl,
  clearEntry as clearEntryImpl,
  filesOwed as filesOwedImpl,
  finishCarrying as finishCarryingImpl,
  readyEdition as readyEditionImpl,
  readyEntry as readyEntryImpl,
} from "./src/carry.ts";
import { armCaseFiles as armCaseFilesImpl } from "./src/case-files.ts";
import { dropCarried as dropCarriedImpl } from "./src/deletion.ts";
import {
  appendDocketEntry as appendDocketEntryImpl,
  docketEntryAt as docketEntryAtImpl,
  docketOf as docketOfImpl,
  foreseeEntry as foreseeEntryImpl,
  nextDocketEntry as nextDocketEntryImpl,
} from "./src/docket.ts";
import {
  letInAgain as letInAgainImpl,
  orderOver as orderOverImpl,
  unlawfulOver as unlawfulOverImpl,
  whereStands as whereStandsImpl,
} from "./src/documents.ts";
import {
  DOCKET_ENTRY_MAX as DOCKET_ENTRY_MAXImpl,
  DOCKET_FORMAT as DOCKET_FORMATImpl,
  readDocketEntry as readDocketEntryImpl,
  writeDocketEntry as writeDocketEntryImpl,
} from "./src/entry-format.ts";
import {
  caseFileOf as caseFileOfImpl,
  destroyedAt as destroyedAtImpl,
  placesCarrying as placesCarryingImpl,
  publishedFileSize as publishedFileSizeImpl,
  readPublishedFile as readPublishedFileImpl,
  whereIs as whereIsImpl,
} from "./src/files.ts";
import { readPosition as readPositionImpl } from "./src/positions.ts";
import {
  CASE_PART_BYTES as CASE_PART_BYTESImpl,
  drawCaseId as drawCaseIdImpl,
  linkPublished as linkPublishedImpl,
  publishEdition as publishEditionImpl,
} from "./src/publish.ts";
import { PUBLICATION_READINGS as PUBLICATION_READINGSImpl } from "./src/readings.ts";
import {
  anyFindingWithheld as anyFindingWithheldImpl,
  casesResting as casesRestingImpl,
  editionAsSigned as editionAsSignedImpl,
  editionsNaming as editionsNamingImpl,
  editionsOfFinding as editionsOfFindingImpl,
  editionsOf as editionsOfImpl,
  findingAt as findingAtImpl,
  findingEdition as findingEditionImpl,
  hasPublished as hasPublishedImpl,
  isPublished as isPublishedImpl,
  movesAfter as movesAfterImpl,
  nextEdition as nextEditionImpl,
  publishedCases as publishedCasesImpl,
  publishedEdition as publishedEditionImpl,
  publishedRemovedUnderHold as publishedRemovedUnderHoldImpl,
  restingDocuments as restingDocumentsImpl,
  signaturesOf as signaturesOfImpl,
  signingKeys as signingKeysImpl,
} from "./src/reads.ts";
import { publicationRebuild as publicationRebuildImpl } from "./src/rebuild.ts";
import { startPublication as startPublicationImpl } from "./src/start.ts";
import { CASE_KIND as CASE_KINDImpl, PUBLICATION_PACKAGE as PUBLICATION_PACKAGEImpl } from "./src/tables.ts";
import { verifyDocketEntry as verifyDocketEntryImpl, verifyEdition as verifyEditionImpl } from "./src/verify.ts";

// ---- starting ----

/** The kind of a case's id, opaque, so that no id tells how many cases a team has prepared. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CASE_KIND: IdKind<"CASE"> = CASE_KINDImpl;

/** What publication declares to the store, the record, ops and the scheduler: its name, the published scope, its tables,
 *  its one id kind and its dependencies. No table is cleared by a purge, and none can be expunged, but for the texts of
 *  an edition deleted for cause. Each is exported, save what is rebuilt from the signed texts, which travels as its
 *  rule, and which files are being dropped just now (`dropCarried`), which never leaves. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLICATION_PACKAGE: PackageDeclaration<PublishedScope> = PUBLICATION_PACKAGEImpl;

/** What publication's rows name, for an export: each file of a case file and of the docket, among the published files
 *  or as a text held in a row of its own; a text too long for one row, by its pieces alone. A text destroyed with its
 *  edition is accounted for by its tombstone, and a file so destroyed is absent. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLICATION_READINGS: OwnerReadings = PUBLICATION_READINGSImpl;

/** Answers the team's display name as it stands, or `null` where the team set none. Given by the composition root
 *  from the package that keeps the team's public face, and read once for each edition, in the commit that publishes
 *  it. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export type DisplayNameReader = () => string | null;

/** What publication is given at startup: its own handles; the team's published files, which it alone holds; the
 *  clock; the reader of the producing team recorded; the reader of its display name; and the reader of a project's
 *  owners, the one `kernel/record` is given. */
// canon:ddhejm — Three storage roles: the record, blobs and bulk
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PublicationStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly files: FileStore;
  readonly clock: Clock;
  readonly team: TeamReader;
  readonly displayName: DisplayNameReader;
  readonly projects: ProjectReader;
};

/** The published record, as the packages above hold it. */
export type Publication = Branded<object, "Publication">;

/** Takes publication's handle, and returns what publication does over its own tables once a team's copy is put back: what
 *  each edition names and rests on, and every word a later order may look for, are read again from the signed texts. Which
 *  document an entry brings, which files were unlawful to hold and what was let in again no text says, and those rows
 *  travel. The
 *  archives of an edition not yet written, and the destruction of one deleted and not yet destroyed, begin again. The
 *  composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const publicationRebuild: (publication: Publication) => OwnerRebuild = publicationRebuildImpl;

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what publication is given; registers `CASE_KIND` with the record as a kind of row, held once the case has a
 *  published edition and seen by every caller, so that a citation of a case resolves and a cascade can start from it;
 *  registers with the scheduler the consumer `case-files`, which writes the archives of each edition's case file, and
 *  `deleted-editions`, which destroys what an edition deleted for cause held; and returns the handle, or refuses. A
 *  file store that is not of published files is a defect and throws. Called once, at
 *  startup.
 *
 *  `case-files` may be stopped at any instant, and runs beside another: it claims an edition for a time, puts what is
 *  owed, marks an archive written only after its bytes are held, and takes up at the next run whatever is not marked. A
 *  failure is retried at growing intervals. It stops on an edition only when a file it needs is confirmed gone from
 *  the store, or it is deleted. Editions waiting longest go first, a few files at a run, and with none owed it asks for
 *  no alarm.
 *
 *  `deleted-editions` runs before it, under the same claim, so that no archive is written of what is being destroyed. It
 *  removes every text and file the edition carried that no edition still standing and no docket entry carries, its
 *  archives and any upload of one under way, and says that it has done so only once the last is gone. A store that
 *  fails is asked again at growing intervals, and nothing is passed over. It destroys likewise the copy an entry carried,
 *  once an entry deletes that. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const startPublication: (
  start: PublicationStart,
) => Outcome<Publication, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  startPublicationImpl;

// ---- naming an edition ----

/** One edition of a case. */
// canon:982f2g — Edition
export type EditionRef = { readonly case: Id<"CASE">; readonly edition: number };

/** No edition of that number is published for that case. A case prepared and never signed, one whose signing is not yet
 *  done and one that does not exist are not told apart. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EditionUnknown = "edition_unknown";
/** No edition of that case is published; said as `EditionUnknown` is. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export type CaseUnknown = "case_unknown";

/** A position in a list of this package's: where one of the list's own items stands, and nothing of what comes after
 *  it. Made only by the read of that list and by `readPosition`. */
export type PublishedPosition = Branded<string, "PublishedPosition">;

/** The edition was published and has since been deleted for cause; the detail's `order` is the docket entry that deleted
 *  it and says why. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type EditionDeleted = "edition_deleted";

/** The lists a position can be of, each by its read and by what that read was asked for. */
export type PublishedList =
  | { readonly of: "publishedCases"; readonly project: Id<string> | null }
  | { readonly of: "editionsOfFinding"; readonly finding: Id<"INQ">; readonly sha256: Sha256Hex | null }
  | { readonly of: "editionsNaming"; readonly named: { readonly id: Id<string> } | { readonly capture: Sha256Hex } }
  | { readonly of: "restingDocuments" }
  | { readonly of: "docketOf"; readonly case: Id<"CASE"> }
  | { readonly of: "movesAfter" }
  | { readonly of: "publishedRemovedUnderHold" }
  | { readonly of: "whereStands"; readonly document: Id<string> };

/** The text is not a position in that list. */
export type PositionUnknown = "position_unknown";

/** Takes a list and a text that came back from outside, and returns the position it is in that list, or refuses it.
 *  It judges the form alone and looks nothing up, so its answer tells nothing of what is published: a text of the
 *  right form that no read gave is taken, and the list goes on from where such an item would stand. Pure, and never
 *  throws. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const readPosition: (list: PublishedList, text: string) => Outcome<PublishedPosition, PositionUnknown> =
  readPositionImpl;

/** One page of a list: its items, and the position to read the next page after, or `null` when none remain. A read
 *  takes a position (`null` for the start) and a limit, and gives at most the limit, and at most 200 items; a limit
 *  that is not a positive whole number gives none. A position of another list is a defect and throws, so one from
 *  outside goes through `readPosition` first. */
export type PublishedPage<T> = { readonly items: readonly T[]; readonly next: PublishedPosition | null };

// ---- before a case is prepared ----

/** Takes the handle and returns a new case's id, for the package that prepares one, since the text an owner signs states
 *  it. Nothing is written in the published scope: the id names nothing here until an edition of the case is published,
 *  and one never published is never issued again. */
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
 *  them. Each finding's question is given all the same: it is an id, which is no words of anyone's. Of an edition before
 *  that was deleted it gives that alone (`PreviousEdition`), and the new edition may say why in its own statements. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const nextEdition: (publication: Publication, of: Id<"CASE">) => NextEdition = nextEditionImpl;

/** Takes the handle, a question's id and the digest of the text its signature would be over, and returns the number that
 *  text has, or would have, among the published editions of that finding: the one it was first published under, or one
 *  more than the last. One version keeps one number in every case that names it, a deleted edition's among them, so no
 *  number is given twice. */
// canon:6cn64k — A finding serves many cases, and a project may span several
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export const findingEdition: (publication: Publication, finding: Id<"INQ">, sha256: Sha256Hex) => number =
  findingEditionImpl;

// ---- signatures ----

/** The signature does not verify over the statement it must be over, in its namespace, by one key; the detail says why,
 *  and names the finding or the document whose signature it is, or neither for the case's or the entry's. For a
 *  member's signed account of a document it names the document and, as `account`, the place of the account among that
 *  document's attestations, from zero. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type SignatureRefused = "signature_refused";
/** Why a signature was refused: it is not one, it was made for another purpose or by another key, it does not verify, or
 *  the runtime could not judge it, which says nothing of the signature. */
export type SignatureWhy = "malformed" | "other_namespace" | "other_key" | "does_not_verify" | "not_judged";

/** The key is not one a signature is accepted under as that member's now; the detail carries why. */
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export type KeyNotAccepted = "key_not_accepted";
/** The signer does not own the project whose case it is, or the project cannot be read. */
// canon:ben2x2 — A case is committed only under an owner's signature
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type SignerNotOwner = "signer_not_owner";
/** The text names another team than the one recorded, or none is recorded. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type TeamDiffers = "team_differs";

/** Whether the member whose session delivered a signed act is the member who signed it. Both are recorded, by name, by
 *  the package that receives the act, in its own scope; the published record says only this. It is the caller's word:
 *  an act may be committed in a later run than the one it was delivered in, so no call made here can settle it. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type Delivered = "by_signer" | "by_another_member";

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
/** The act brings a document that a court order that stands names, by whichever part and under whichever fingerprint, or a
 *  file or a fingerprint that such an order withholds. The detail names the fingerprint or the file as the act states it
 *  (`file`), and the order. An entry that states a document without carrying it is refused too, but for a court order that
 *  goes without its copy, which waits for no other. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type MaterialUnderOrder = "material_under_order";
/** The act brings a document, under whichever fingerprint, or a file, that made an edition or an entry's copy unlawful to
 *  hold, and no owner has let it in again (`letInAgain`). The detail names it as the act states it (`file`), the entry
 *  that deleted for it (`order`) and the file then given as the cause (`cause`). A court order that goes without its copy
 *  is not refused so. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type MaterialUnlawful = "material_unlawful";
/** The act says again words that a court order withholds, the order it places itself included; the detail gives the path
 *  of the first field that does, and the order. Words are matched as `OrderedPart` says. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type WordsUnderOrder = "words_under_order";
/** The signing is later than the present, earlier than the text says it was prepared, or earlier than the edition before
 *  was published; one given by its day alone is judged by the days of these. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
export type SigningMisdated = "signing_misdated";

/** A file the act would carry was carried by an edition since deleted and not yet destroyed, or was destroyed, or dropped
 *  since nothing named it (`dropCarried`), while the act was under way; the detail names it. The act is cleared again shortly, and carries it anew. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type FileBeingDestroyed = "file_being_destroyed";

/** Why a verified edition may not be published as things stand. */
export type EditionRefusal =
  | EditionHeld
  | EditionDeleted
  | FileBeingDestroyed
  | EditionStale
  | CaseNotDrawn
  | CaseOtherProject
  | FindingEditionDiffers
  | MaterialUnderOrder
  | MaterialUnlawful
  | WordsUnderOrder
  | SignerNotOwner
  | SigningMisdated;

/** What a refusal of an act names, where its code says so. */
export type RefusalDetail = {
  readonly finding?: string;
  readonly file?: Sha256Hex;
  readonly at?: string;
  readonly part?: number;
  readonly order?: OrderRef;
  readonly cause?: Sha256Hex;
};

/** A verified edition that nothing now published stands against. Made only by `clearEdition`, and good only in the run
 *  that made it. */
export type ClearedEdition = Branded<object, "ClearedEdition">;

/** Takes the handle, a verified edition and the signed act's facts, and returns the edition cleared, or refuses with what
 *  would refuse it at the commit, storing nothing. Files are carried only for an act that is cleared, so an ordinary
 *  refusal leaves none of them in the published store. An edition already published with this text and key is cleared,
 *  but for one since deleted, which is never published again. */
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:krb8v7 — A published case is revised only as a new edition
export const clearEdition: (
  publication: Publication,
  edition: VerifiedEdition,
  act: SignedAct,
) => Outcome<ClearedEdition, EditionRefusal, RefusalDetail> = clearEditionImpl;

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

/** Takes the handle, a cleared edition or entry, a digest it carries and the file's bytes, and holds the file among the
 *  published files, or refuses. The file is not public yet: nothing answers for it until the act itself is committed.
 *  Its caller judges everything that this package cannot, a consent or a check of the record, before the first file; and
 *  where the act is then refused, withdrawn or stopped and will not be tried again, drops each file it carried
 *  (`dropCarried`), since nothing else ever removes one that nothing names. One already held is accepted. */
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

/** What became of a file a refused act carried: it was dropped; the store held none; or something committed names it, an
 *  edition or an entry, deleted since or not, so it stays. */
export type CarriedDropped = "dropped" | "not_held" | "named";

/** Takes the handle and the digest of a file carried for an act that was then refused, withdrawn, stopped by an order or
 *  expunged, and removes it from the published files, unless anything ever committed names it. No ground is asked, since
 *  nothing was published. An upload of it still open is abandoned first (`abandonCarrying`). Another act under way that
 *  carries the same file is refused as it is committed (`file_being_destroyed`) or made ready (`file_not_carried`), and
 *  carries it anew. The caller calls again until this accepts. */
// canon:2fvj3r — Expunging
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const dropCarried: (
  publication: Publication,
  sha256: Sha256Hex,
) => Promise<Outcome<CarriedDropped, FilesUnavailable>> = dropCarriedImpl;

// ---- ready to commit ----

/** The published store does not hold a file the act carries; the detail names its digest. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type FileNotCarried = "file_not_carried";

/** A cleared edition whose every file the store was seen to hold, with its size, and whose key was asked again. Made only
 *  by `readyEdition`, and good only in the run that made it. */
export type ReadyEdition = Branded<object, "ReadyEdition">;
/** A cleared entry of which the same holds. Made only by `readyEntry`, and good only in the run that made it. */
export type ReadyEntry = Branded<object, "ReadyEntry">;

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

/** Takes the handle, the call's context and a cleared entry, and returns it ready to commit, or refuses, as
 *  `readyEdition` does. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const readyEntry: (
  publication: Publication,
  ctx: CallContext,
  entry: ClearedEntry,
) => Promise<
  Outcome<
    ReadyEntry,
    FileNotCarried | KeyNotAccepted | FilesUnavailable | ForeignCode,
    { readonly file?: Sha256Hex; readonly why?: KeyUnaccepted | KeyAbsent }
  >
> = readyEntryImpl;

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
 *  question of the chain, and the move others read; so no reader ever meets a case without its findings. The manifest
 *  and the complete edition also have the team's display name as it is read then, which no signature covers, as the
 *  complete edition says. An edition already published with this text and key is answered as it stands, before anything else is
 *  judged, but for one since deleted, which is refused. All that `clearEdition` judged is judged again, the project's owners included.
 *
 *  It waits for nothing, so its caller judges what may move, a source's consent last, and calls it in the same turn. It
 *  writes nothing on any finding, tells no one, and does nothing for its caller's own scope. The case file's archives
 *  are written after, by the consumer: the caller then calls `armCaseFiles`. */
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

/** Takes the handle and arms the alarm for the case files still to be written, and for what an edition or a copy just deleted held,
 *  returning the instant it is set for. One never armed is still found at the next start of the instance, or at a request, which heals the alarm: the wake of an
 *  edition just published has already come. */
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
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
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

// ---- the docket's entries ----

/** The format of a public docket entry. A change to a field or its meaning is a new one, and an earlier one is read as it
 *  was signed: a citing team's copy reads another team's entries by it. A version is open until the first entry is signed
 *  in it: until then no signed text rests on it, and a change is to that version. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:pmnrez — An older case document is read in the form it was signed in
export type DocketFormat = "civicsmith-docket/1";

/** The format a new entry is written in. */
export const DOCKET_FORMAT: DocketFormat = DOCKET_FORMATImpl;

/** The most bytes an entry's text may hold. It bounds what a reader takes in from another team, and no entry is cut to
 *  fit. What a reply says is its captured copy, which this does not bound. */
export const DOCKET_ENTRY_MAX: number = DOCKET_ENTRY_MAXImpl;

/** Whose response an entry lists, by the name shown: the subject named in the case; someone granted standing, with the
 *  number of the entry that granted it; or another. */
// canon:t3mrhk — Standing
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryFrom =
  | { readonly who: "subject"; readonly name: string }
  | { readonly who: "holder"; readonly name: string; readonly grant: number }
  | { readonly who: "other"; readonly name: string };

/** The copy an entry carries in the place of a captured one, stated as a case states how its material travels: of a photo,
 *  or of a document a member supplied, cleaned of its hidden details. Only a cleaned copy with `nothingToClean` is the
 *  captured file itself. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type EntryCopy = Extract<Travels, { readonly as: "photo_copy" | "cleaned_copy" }>;

/** The captured copy of what an entry brings from outside the team: its fingerprint; where it came from; the grade of its
 *  capture, or `null` where the way it came earns none; and its copy in a public archive, or `null` where none is held.
 *  `carried` says whether a file is published with the entry: the captured copy, whole, or, where `copy` is not `null`,
 *  that copy made of it, by its own digest, the captured one staying with the team. The fingerprint is the captured
 *  copy's own digest, or, where `sealed`, `slice/case-facts`' `sealedFingerprint` of it, the same that a case states
 *  of the same document. It is sealed where the copy carried is another file, since the plain one would let what a copy
 *  leaves out be found by trying; where the captured copy itself is carried it is plain. Where nothing is carried it is
 *  sealed of every document that a case would state by a sealed one alone (`slice/case-facts`' `Material`), and else
 *  plain. So one carried with `copy` `null` is said to be as it was captured, and not to be cleaned. That a copy leaves
 *  out what it is said to, and that a fingerprint stated alone and plain need not be sealed, is the signer's word, and
 *  for whoever has the entry placed to judge: the form is all that is judged here. An entry that brings nothing from
 *  outside has none: its own signed text is what is captured, and its origin the team. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:yz1ber — There are no confidential docket entries
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type EntryCapture = {
  readonly sha256: Sha256Hex;
  readonly sealed: boolean;
  readonly copy: EntryCopy | null;
  readonly origin: string;
  readonly grade: GradeLetter | null;
  readonly archived: string | null;
  readonly carried: boolean;
};

/** What somebody outside the team sent to the docket: it goes as it came, and no copy is made of it. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type CapturedAsSent = EntryCapture & {
  readonly sealed: false;
  readonly copy: null;
  readonly carried: true;
};

/** A day of the calendar, `YYYY-MM-DD`. A text that writes any other is not a docket entry. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryDay = string;

/** A part of a case or of its docket that a court order names, by where it is and never by what it says. The order
 *  withholds it, from its own commit until it is ended, wherever the published record has it, in other editions and other
 *  cases too.
 *
 *  A part that names a document names it in each form. One document may stand under two fingerprints, sealed where a copy
 *  of it travels and plain where it went as it was sent, and the order withholds both, in every edition and entry that has
 *  it, and refuses both to whatever is published while it stands. It goes on naming the document though the edition or the
 *  copy it was named by is deleted. A redacted copy that the team keeps as a document of its own is named by itself. One
 *  entry alone may be placed that states such a document, the order's own or a later order's that goes without its copy
 *  (`MaterialUnderOrder`), and this one leaves it readable: no order is complied with silently. It shows the document's fingerprint,
 *  its origin and its grade as that entry gives them, and neither the document nor where a copy of it is.
 *
 *  - `edition`: each edition its entry concerns, whole; and what the next edition says of it, which is its title and
 *    each finding's claim, role and strength again. What another edition carries or says of its own stays there;
 *  - `material`: one document or observation, by the fingerprint a text states of it, or, of what a docket entry brings,
 *    by the digest of the file it carries: every file of it; each entry that states it, whole; and in every signed text all
 *    that is said of it but its id and digest, the passages quoted from it, the timeline's items and a contradiction's
 *    side taken from it, each sentence that cites it, or a leg on it, and quotes it, and what a determination or an
 *    outcome states that is shown by it, or by a leg on it, and by nothing else the case carries, or that quotes it;
 *    and each table or figure a calculation was given from it, which holds its words again, with a workbook that is
 *    given one. A calculation's results are its own, and are named as a part of their own. The words so withheld are
 *    withheld too wherever they are the whole of a field, as a `field`'s are, but for what the case's list of documents
 *    says of it (its title, where it came from, whose hands it was in), which may be as true of another document;
 *  - `file`: one file of an edition's case file, by its path. Where that is a document's original, the copy carried in its
 *    place or its extracted text, it names the document: its original, its copy, its extracted text and a container it came
 *    in are withheld in each form, and each entry that brings it, whole. What is quoted from it and said of it stays, and
 *    is withheld where it is named as a `material`. The path of anything else names those bytes alone. That of the signed
 *    text is the edition's whole text, and what the next edition says of it goes with it, as an `edition`'s does;
 *  - `field`: one field of an edition's case document with all beneath it, by its path, as `CaseMalformed`'s detail
 *    writes one. Where it holds words somebody wrote, the same words are withheld wherever they are the whole of a
 *    field: a claim stated in the next edition, in what that edition says of this one, in another case that names the
 *    finding, or in a docket entry's quotation. An id, a digest, a date, a number, a letter, a label and a word of a
 *    closed set are not such words. A finding's role or strength is withheld too in what the next edition says of
 *    this one, since it is the same statement made again;
 *  - `entry`: one entry of the case's docket: its text, its captured copy, and the reason it put on a stamp; and the
 *    document it states, carried or not, as a `file` names one.
 *
 *  An `edition` and a `field` name no document. The same thing said in other words, or within a longer text, is not found,
 *  and is named as a part of its own. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OrderedPart =
  | { readonly part: "edition" }
  | { readonly part: "material"; readonly material: Sha256Hex }
  | { readonly part: "file"; readonly edition: number; readonly path: string }
  | { readonly part: "field"; readonly edition: number; readonly at: string }
  | { readonly part: "entry"; readonly entry: number };

/** What a court order may require of parts: that they be removed, redacted or sealed, whose bytes are withheld and kept;
 *  or deleted. An order to delete withholds them at once as the others do, and nothing more by itself: it is the ground
 *  on which an owner then deletes each edition it reaches, whole, by an entry for each (`EntryBody`'s `deletion`). */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type OrderEffect = "remove" | "redact" | "seal" | "delete";

/** What a court order requires: that parts be withheld, or deleted; or that an earlier order's hold on parts end,
 *  named by that order's entry, with the parts it ends for, or `null` for all of them. Until an order is ended so, it
 *  stands. An edition deleted under an order is not brought back by its end. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export type CourtOrder =
  | { readonly effect: OrderEffect; readonly parts: readonly [OrderedPart, ...OrderedPart[]] }
  | {
      readonly effect: "unseal";
      readonly order: number;
      readonly parts: readonly [OrderedPart, ...OrderedPart[]] | null;
    };

/** Why an edition is deleted: a court order requires it, named by the docket entry that names the order, whose effect is
 *  `delete` and which reaches something the edition carries; where the order names the edition before it, or the whole of
 *  its text, what this one says again of that one is withheld and is no such ground, and where it names a field, a
 *  document or a finding's text, whatever says it again is; or the edition carries material that is unlawful to possess, which is the
 *  owner's judgment and needs no order. The copy an entry carries is deleted on the same two: an order is a ground where
 *  what it requires deleted is that entry, the document it brings or those bytes. There is no other ground. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type DeletionGround =
  { readonly is: "court_order"; readonly order: OrderRef } | { readonly is: "unlawful_to_hold" };

/** What an entry says, by its kind. Every kind but a reaction is on the shelf the team stands behind as accurately
 *  listed. What stays in the team's own record only is `slice/docket`'s, and has no form here. */
// canon:cn9keg — The docket has three shelves
// canon:yz1ber — There are no confidential docket entries
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type EntryBody =
  /** A response the subject, a holder of standing or another sent, whole. */
  // canon:yq4kcs — Only the submitter redacts its own material
  | {
      readonly kind: "response";
      readonly shelf: "listed";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly captured: CapturedAsSent;
    }
  /** A public statement the subject, or a holder of the subject's rights, made elsewhere, whole; or, since nobody sent it
   *  to the docket, the copy made of it (`EntryCopy`) where a member supplied its file. */
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | {
      readonly kind: "statement";
      readonly shelf: "listed";
      readonly from: Extract<EntryFrom, { who: "subject" | "holder" }>;
      readonly received: EntryDay;
      readonly captured: EntryCapture & { readonly carried: true };
    }
  /** Something said elsewhere: where it is, its archived copy, and a summary in the team's words; never the article. */
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  | {
      readonly kind: "reaction";
      readonly shelf: "reactions";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly captured: EntryCapture & { readonly copy: null; readonly archived: string; readonly carried: false };
      readonly summary: string;
    }
  /** A reply received that names a private person, or gives a home address or a telephone number that is not to be public:
   *  that it came, from whom and why its text is not shown. It states no digest or origin of the reply either, which stay
   *  in the team's record. */
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  | {
      readonly kind: "receipt";
      readonly shelf: "listed";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly reason: string;
    }
  /** A newer edition, with its statement of what changed, sentence for sentence; in place of a sentence an order
   *  withholds stand the format's own words for that order, `slice/case-document`'s `orderedWords`. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | {
      readonly kind: "new_edition";
      readonly shelf: "listed";
      readonly newer: number;
      readonly whatChanged: readonly string[];
    }
  /** Something the case would have had to disclose at signing. */
  | {
      readonly kind: "disclosure";
      readonly shelf: "listed";
      readonly says: string;
      readonly captured: EntryCapture | null;
    }
  /** What came of the matter: a success, a harm addressed or a cure, the day it came, in the team's words. */
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  | {
      readonly kind: "outcome";
      readonly shelf: "listed";
      readonly outcome: "success" | "harm_addressed" | "cure";
      readonly on: EntryDay;
      readonly says: string;
      readonly captured: EntryCapture | null;
    }
  /** The team no longer stands behind the edition, or the editions, the entry names. */
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:47afa3 — A withdrawal is not a correction
  | { readonly kind: "withdrawal"; readonly shelf: "listed"; readonly reason: string }
  /** The edition the entry concerns is deleted from the team's own copy, on this ground and for this reason, for anyone to
   *  read. It says that the edition was published, and never what in it was the cause. It reaches no copy that anyone
   *  else holds: whoever has the case file can still check it, and the interface says so to the owner before they sign. */
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  | {
      readonly kind: "deletion";
      readonly shelf: "listed";
      readonly ground: DeletionGround;
      readonly reason: string;
    }
  /** The captured copy that an earlier entry of this docket carries is deleted from the team's own copy, on this ground and
   *  for this reason, for anyone to read. That entry itself stays whole: its text, its number, the stamps it put and the
   *  hold of an order it names. */
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | {
      readonly kind: "copy_deletion";
      readonly shelf: "listed";
      readonly entry: number;
      readonly ground: DeletionGround;
      readonly reason: string;
    }
  /** Someone is given the subject's rights on this docket. */
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  | { readonly kind: "standing_granted"; readonly shelf: "listed"; readonly holder: string; readonly reason: string }
  /** A grant ends for what is submitted from now on. An entry that names the grant stands, and one placed later may name
   *  it for what was submitted before. */
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  | { readonly kind: "standing_withdrawn"; readonly shelf: "listed"; readonly grant: number; readonly reason: string }
  /** An earlier entry is taken back; it stays, marked. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | { readonly kind: "take_back"; readonly shelf: "listed"; readonly entry: number; readonly reason: string }
  /** A court order addressed to the team, as captured, and what it requires. */
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  | {
      readonly kind: "court_order";
      readonly shelf: "listed";
      readonly captured: EntryCapture;
      readonly order: CourtOrder;
      readonly says: string;
    };

/** One public docket entry, whole: the team; the case; the entry's number, from one; the digest of the entry before it,
 *  `null` for the first, so that one left out or altered shows; the edition it concerns, or, for a withdrawal or an
 *  order alone, every edition from the first `through` the newest, stated by its number so that the signer says which
 *  they mean and a stranger can tell; its day; and what it says. It names no member: a
 *  reader knows the team by its key. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type DocketEntry = {
  readonly format: DocketFormat;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly previous: Sha256Hex | null;
  readonly date: EntryDay;
} & (
  | {
      readonly edition: number | { readonly through: number };
      readonly body: Extract<EntryBody, { kind: "withdrawal" | "court_order" }>;
    }
  | {
      readonly edition: number;
      readonly body: Exclude<EntryBody, { kind: "withdrawal" | "court_order" }>;
    }
);

/** Takes an entry and returns its text, the canonical JSON whose digest its signature is over. The same entry always
 *  gives the same bytes. Pure. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const writeDocketEntry: (entry: DocketEntry) => string = writeDocketEntryImpl;

/** The text is not a docket entry of a format this package reads, or is past `DOCKET_ENTRY_MAX`; the detail is the path of
 *  the first field that is not as it must be, or `null` for the text as a whole. */
export type EntryMalformed = "entry_malformed";

/** Takes a text from outside, another team's included, and returns the entry it is, or refuses it. What it reads is byte
 *  for byte what `writeDocketEntry` writes. It judges the form alone. Pure, and never throws. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const readDocketEntry: (text: string) => Outcome<DocketEntry, EntryMalformed, { readonly at: string | null }> =
  readDocketEntryImpl;

/** Takes the handle and a case, and returns the number its next entry must bear, the digest of the entry before it, and
 *  the case's newest edition, which an entry on every edition names. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const nextDocketEntry: (
  publication: Publication,
  of: Id<"CASE">,
) => Outcome<
  { readonly entry: number; readonly previous: Sha256Hex | null; readonly newestEdition: number },
  CaseUnknown
> = nextDocketEntryImpl;

// ---- placing an entry in public ----

/** An entry as an owner signed it: its text, and its armored signature, over `docketStatement` of the case, the entry's
 *  number and the text's digest, in `NS_DOCKET`. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type SignedEntry = { readonly text: string; readonly signature: string };

/** An entry whose text, signature, key and owner were verified. Made only by `verifyDocketEntry`, and good only in the run
 *  that made it. */
export type VerifiedEntry = Branded<object, "VerifiedEntry">;

/** Takes the handle, the call's context, an entry as signed and the member who signed it, and returns the entry verified,
 *  or refuses, storing nothing. It judges, in order: the text is an entry, read exactly as written; it names this team;
 *  the case is published; the signature is over this text; the key is accepted as the member's now; and the member owns
 *  the case's project. It judges form, never merit: whether the entry should be public is the owner's. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const verifyDocketEntry: (
  publication: Publication,
  ctx: CallContext,
  signed: SignedEntry,
  signer: Actor,
) => Promise<
  Outcome<
    VerifiedEntry,
    EntryMalformed | TeamDiffers | CaseUnknown | SignatureRefused | KeyNotAccepted | SignerNotOwner | ForeignCode,
    { readonly at?: string | null; readonly why?: SignatureWhy | KeyUnaccepted | KeyAbsent }
  >
> = verifyDocketEntryImpl;

/** The entry's number is not the next, the digest it states is not the last entry's, or it concerns every edition
 *  through one that is no longer the newest: another entry or edition was published since. It is written and signed
 *  again. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export type EntryStale = "entry_stale";
/** A day the entry states cannot be: its own is later than today anywhere on earth, or earlier than the day the edition it
 *  concerns was published anywhere on earth; or something it lists came, or came about, after its own day. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryMisdated = "entry_misdated";
/** What a new edition is quoted as saying is not that edition's statement of what changed, with the format's words in
 *  place of each sentence an order withholds. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type QuoteDiffers = "quote_differs";
/** The edition the entry would delete is deleted already, or the copy it would. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type AlreadyDeleted = "already_deleted";
/** Every edition the withdrawal names is already withdrawn. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export type AlreadyWithdrawn = "already_withdrawn";
/** The case's docket has no such entry, or not one of the kind named: a grant, an order, an entry to take back, or one
 *  that carries a copy. */
export type EntryUnknown = "entry_unknown";
/** The entry cannot be taken back: a withdrawal, a deletion, of an edition or a copy, a court order, a grant of standing or its end, another taking back, or
 *  one already taken back. A grant is ended by `standing_withdrawn`, which leaves what was submitted under it standing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export type EntryFinal = "entry_final";
/** The order names a part the case, the edition or the docket does not have, a file or a field of an edition the entry
 *  does not concern or that is deleted, or a part the earlier order does not hold; the detail gives its place among the
 *  order's parts. Or the order a deletion rests on is none that stands now, requires deletion and reaches the edition,
 *  or the copy. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type OrderUnmatched = "order_unmatched";

/** No file is given as the cause of a deletion for unlawful material, or one that what is to be deleted doesn't carry,
 *  which the detail names (`cause`); or, for `letInAgain`, the entry named did not delete for that file. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type CauseUnknown = "cause_unknown";

/** Why a verified entry may not be placed as things stand. */
export type EntryRefusal =
  | EntryStale
  | EntryMisdated
  | EditionUnknown
  | QuoteDiffers
  | AlreadyWithdrawn
  | AlreadyDeleted
  | FileBeingDestroyed
  | EntryUnknown
  | EntryFinal
  | OrderUnmatched
  | MaterialUnderOrder
  | MaterialUnlawful
  | CauseUnknown
  | WordsUnderOrder
  | SignerNotOwner;

/** A verified entry that nothing now published stands against. Made only by `clearEntry`, and good only in the run that
 *  made it. */
export type ClearedEntry = Branded<object, "ClearedEntry">;

/** What the caller knows of an entry and its text doesn't say, for this package's own judging and never for a reader:
 *
 *  - `brings`: the id of the document whose captured copy the entry states, carried or not, or `null` where it states
 *    none, as a receipt doesn't;
 *  - `unlawful`: for a deletion, of an edition or a copy, on the ground `unlawful_to_hold`, the files of it, by digest, that
 *    are unlawful to hold; empty for anything else.
 *
 *  They are kept with the entry as it is placed. A document not given where the text states a copy, one given where it
 *  states none, and a file given with any other entry, are defects and throw. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type EntryFacts = { readonly brings: Id<string> | null; readonly unlawful: readonly Sha256Hex[] };

/** Takes the handle, a verified entry, whose session delivered it and what its text doesn't say, and returns the entry
 *  cleared, or refuses with what would refuse it at the commit, storing nothing. Its file, if it carries one, is carried
 *  only once it is cleared. What is given here goes with the entry to its commit. An entry already placed with this text
 *  is cleared, and what was given with it then stays. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const clearEntry: (
  publication: Publication,
  entry: VerifiedEntry,
  delivered: Delivered,
  facts: EntryFacts,
) => Outcome<ClearedEntry, EntryRefusal, RefusalDetail> = clearEntryImpl;

/** Where a document that a part of an order names stands under a fingerprint that no part of the order gives: that
 *  fingerprint; the place among the order's parts of the first that names the document; and the editions, but for those
 *  deleted, and the entries that state it so. What the part withholds of the document it withholds there too. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OtherForm = {
  readonly material: Sha256Hex;
  readonly part: number;
  readonly editions: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
};

/** What an entry would do if it were placed as things stand: the editions it would stamp of its own case, each it
 *  concerns; and, for an order that withholds, every edition of whatever case it would withhold something from, every
 *  docket entry it would withhold, and the other forms of what it names, so that the owner is told of what goes beyond
 *  what they named. For any other entry the last three are empty. */
export type EntryForeseen = {
  readonly stamps: readonly EditionRef[];
  readonly reaches: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
  readonly otherForms: readonly OtherForm[];
};

/** Takes the handle, an entry nobody has signed yet, the member who would sign it and what its text doesn't say, and
 *  returns what it would do, or
 *  refuses with what `verifyDocketEntry` would refuse its form with, or `clearEntry` the entry, storing nothing. By it an
 *  owner is told of both before they sign. It is internal: a refusal may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const foreseeEntry: (
  publication: Publication,
  entry: DocketEntry,
  signer: Actor,
  facts: EntryFacts,
) => Outcome<
  EntryForeseen,
  EntryMalformed | TeamDiffers | CaseUnknown | EntryRefusal,
  Omit<RefusalDetail, "at"> & { readonly at?: string | null }
> = foreseeEntryImpl;

/** Takes the handle and an entry ready to commit, and places it on the case's public docket in one commit with every stamp
 *  it puts on an edition, or refuses and stores nothing. A withdrawal stamps the edition it names, or each through the
 *  one it names, and never one published later. An order stamps each edition its entry concerns and every other, of
 *  whatever case, that it withholds something from; its hold begins, or ends, with the commit. A deletion stamps its
 *  edition, and from the commit no read gives anything the edition said; what it held is destroyed after, by the
 *  consumer, so its caller then calls `armCaseFiles`. A file that another edition or entry carries stays there, and
 *  stays readable: `whereIs` says beforehand where else each is, and each such edition is deleted by an entry of its
 *  own. The deletion of a copy an entry carries does the same for that one file, and stamps nothing. No signed edition
 *  changes otherwise. An entry already placed with this text is answered as it stands. It waits for nothing, and all that
 *  `clearEntry` judged is judged again, the project's owners included. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const appendDocketEntry: (
  publication: Publication,
  entry: ReadyEntry,
) => Outcome<
  { readonly entry: number; readonly publishedAt: Instant; readonly placed: "now" | "before" },
  EntryRefusal,
  RefusalDetail
> = appendDocketEntryImpl;

/** Takes the handle, the entry that deleted an edition or a copy, a file given as its cause and the member who lets it in
 *  again, an owner of the project whose case that entry is on, and lifts the refusal of that file and of the document it
 *  is of (`MaterialUnlawful`), or refuses. Another deletion for the same document refuses it still. The reason isn't given
 *  here: the caller records it first, for members to read, so that a stop between leaves a reason and nothing let in. The
 *  same again is accepted. It brings back nothing that was deleted, and ends no order. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const letInAgain: (
  publication: Publication,
  by: EntryRef,
  cause: Sha256Hex,
  owner: Actor,
) => Outcome<true, CauseUnknown | SignerNotOwner> = letInAgainImpl;

// ---- what a court order withholds ----

/** A court order as anyone is pointed to it, as the case document names one: the case and the docket entry that names
 *  it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type OrderRef = CaseOrderRef;

/** A docket entry as anyone is pointed to it: the case and the entry's number. */
export type EntryRef = CaseEntryRef;

/** Takes the handle and the id of a document or observation, and returns the earliest court order that stands and names it,
 *  or `null`: by a fingerprint in any form, by a file an entry carries, by a path or by an entry, as `OrderedPart` says; on
 *  whichever case's docket; what it was named by deleted since or not. `clearEdition` and `clearEntry` judge by it, and
 *  nothing else judges which documents an order names. The same bytes held as another document they refuse besides, by
 *  each digest the order withholds, which this doesn't tell; where only a sealed form of them was ever published, no such
 *  digest is known here, and they are not found. Internal: it may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const orderOver: (publication: Publication, document: Id<string>) => OrderRef | null = orderOverImpl;

/** Takes the handle and the id of a document or observation, and returns the earliest entry that deleted an edition or a
 *  copy for it as unlawful to hold, with the file given as the cause, where no owner has let that in again, or `null`. By
 *  it `clearEdition` and `clearEntry` refuse `material_unlawful`. Internal: a deletion never says to a reader what its
 *  cause was. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const unlawfulOver: (
  publication: Publication,
  document: Id<string>,
) => { readonly by: EntryRef; readonly cause: Sha256Hex } | null = unlawfulOverImpl;

/** One place in public that states a document: the edition, or the docket entry; the fingerprint it states of it; and the
 *  file of it carried there now, its original or the copy in its place, or `null` where none is, or an entry's was
 *  deleted. */
export type Stands = { readonly material: Sha256Hex; readonly file: Sha256Hex | null } & (
  | { readonly at: EditionRef }
  | { readonly docket: EntryRef }
);

/** Takes the handle, the id of a document or observation, a position and a limit, and returns a page of every edition and
 *  every docket entry that states it, under whichever fingerprint and whatever an order withholds, the editions first and
 *  each oldest first. An edition deleted states nothing any more. An entry placed before its document was kept with it is
 *  not among them, and is found by its bytes. Internal: of which document an entry's fingerprint is, no reader is told. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const whereStands: (
  publication: Publication,
  document: Id<string>,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<Stands> = whereStandsImpl;

/** One thing withheld from an edition or an entry: the part as the order names it; the path of the field withheld here,
 *  or `null` where it is not a field, but the whole edition, its text or a file of its case file; and the order. A
 *  withholding is always said, where the thing would have stood. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type Withholding = {
  readonly part: OrderedPart;
  readonly at: string | null;
  readonly effect: OrderEffect;
  readonly by: OrderRef;
};

/** What an entry stamped on an edition, linked to it. A withdrawal's is on the case's own docket, and gives its reason, or
 *  the order that withholds that entry. An order's may be on another case's, since an order stamps every edition it
 *  withholds something from; `endedBy` numbers the entries of the order's own docket that ended its hold, wholly or for
 *  some parts. A deletion's says that the edition was deleted, on what ground and why, or, in the reason's place, the
 *  order that withholds that entry. A stamp stands beside the edition, and none is ever removed, a deletion included. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type Stamp = { readonly at: Instant } & (
  | {
      readonly is: "withdrawn";
      readonly entry: number;
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "deleted";
      readonly entry: number;
      readonly ground: DeletionGround["is"];
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "ordered";
      readonly by: OrderRef;
      readonly effect: Withholding["effect"];
      readonly parts: readonly [OrderedPart, ...OrderedPart[]];
      readonly endedBy: readonly number[];
    }
);

/** How an edition stands: the newest edition, where there is a newer, whether or not that one is deleted; whether it is
 *  withdrawn; the docket entry that deleted it, or `null`; its stamps, oldest first; and what is withheld from it now. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type EditionStanding = {
  readonly newest: number | null;
  readonly withdrawn: boolean;
  readonly deletedBy: EntryRef | null;
  readonly stamps: readonly Stamp[];
  readonly withheld: readonly Withholding[];
};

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
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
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

/** Takes the handle and an edition, and returns it as anyone may see it. The edition asked for is the one answered: a newer
 *  one is said and never put in its place. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const publishedEdition: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<PublishedEdition, EditionUnknown> = publishedEditionImpl;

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

/** Takes the handle and returns whether an order now withholds, of any published edition of any case, the whole
 *  edition or what names a question as its finding, or any was deleted. Whoever answers a stranger by question says it on every such
 *  answer alike, so that an edition left out of one is not left out in silence, and nothing is told of the question
 *  asked. It is kept as orders begin and end, and walks no case. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const anyFindingWithheld: (publication: Publication) => boolean = anyFindingWithheldImpl;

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

/** Answers, for each document given and in the order given, the digest of the bytes it is of, or `null` for one with none
 *  or not held. */
export type CaptureReader = (documents: readonly Id<string>[]) => readonly (Sha256Hex | null)[];

/** Takes the handle and the reader of documents' bytes, and returns the reader by which is told which published cases rest
 *  on documents that are about to be limited to some projects: each with an edition whose signed text names one of them,
 *  by its id or by its bytes, or with a docket entry that brings one, by its id or by its bytes, carried or not, and whose
 *  copy wasn't deleted since. What is published is read by
 *  everybody, so whichever projects are named, such a case is outside them; an edition deleted names nothing any more,
 *  and an order that withholds a naming changes nothing here. The composition root fills the reader from
 *  `intake/capture`, gives what this returns to its `registerRestingReader`, and names this package among
 *  `CaptureStart.resting`. */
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
/** The file was published, and every edition that carried it, and every copy of it an entry carried, has since been deleted
 *  for cause; the detail's `order` is the docket entry that deleted the first of them. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type FileDeleted = "file_deleted";
/** The file is published and the store no longer has it. It is said, and is no finding about the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type FileLost = "file_lost";

/** Where a published file is carried: in an edition's case file, at a path; as one of its archives, by part, from
 *  one; or by a docket entry, as its text or its captured copy, which may be a copy made of it (`EntryCopy`); or that an edition names a document of that digest
 *  which it does not carry: only its fingerprint, origin and archived copy, or, of a standard whose text is not free
 *  to publish, its citation, its fingerprint and the passages relied on, or, of a register's file, the rows relied on; or
 *  that an edition since deleted carried it,
 *  without where in it, and which entry deleted that edition; or that an entry carried it as its captured copy, and which
 *  entry deleted that. */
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

/** Takes the handle and digests, and returns, for each in the order given, every place the published record carries it now,
 *  whatever a court order withholds, none where it stands nowhere: what an edition or an entry's copy deleted since
 *  carried is not among them, nor what is known by its fingerprint alone. Internal: it is for whoever is about to delete
 *  something, to tell them where else its files stand, and is shown to no reader. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const placesCarrying: (
  publication: Publication,
  files: readonly Sha256Hex[],
) => readonly { readonly file: Sha256Hex; readonly at: readonly FilePlace[] }[] = placesCarryingImpl;

/** Takes the handle and a docket entry that deleted an edition or a copy, and returns when the last of what it removes was
 *  destroyed, or `null` while something is left, and for any other entry. What another edition or entry carries is not
 *  what it removes. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const destroyedAt: (publication: Publication, by: EntryRef) => Instant | null = destroyedAtImpl;

/** Takes the handle and a digest, and returns every place the published record has it, or had it in an edition since
 *  deleted, so that anyone holding a file can tell whether the team published it. It says that these bytes were published and where, never that they are authentic. */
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

/** Takes the handle, a digest and a range, and returns those bytes of the published file with the whole file's size, or
 *  refuses. It serves every file the published record has: evidence, signed texts, signatures, complete editions,
 *  manifests, archives and what docket entries carry; one known by its fingerprint only is unknown here.
 *
 *  It is the one way any bytes of this record leave, so what an order withholds is judged once. A file is withheld
 *  wherever it is carried, in other cases too, and so is any file that holds something withheld: a signed text or a
 *  finding's, a complete edition, an archive or an entry's text, and a manifest, with the archives that hold it, where
 *  a path it lists is made with a finding's key or a document's digest that is withheld. So no file is answered whose words another read
 *  withholds. */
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

/** The archives of a case file: still being written, a passing state that says nothing against the case; written; or stopped,
 *  because a file is confirmed gone from the store. Each is one part as a ZIP file with nothing compressed, its files at
 *  their paths in path order after the manifest at `MANIFEST_PATH`, and dates fixed, so that the same manifest and files
 *  give the same bytes. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type CaseArchives =
  | { readonly state: "being_written" }
  | { readonly state: "written"; readonly parts: readonly { readonly sha256: Sha256Hex; readonly bytes: number }[] }
  | { readonly state: "stopped"; readonly lost: Sha256Hex };

/** An edition's case file: its manifest, fixed when the edition was published, the team's display name then included;
 *  the digest of the manifest's text; the digest of the complete edition it always holds; and its archives. Every
 *  file is served by its own digest from the moment of publication, whatever state the archives are in. */
// canon:fp4kz9 — What the case file holds
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:v29t05 — Case file
export type CaseFile = {
  readonly manifest: Manifest;
  readonly sha256: Sha256Hex;
  readonly completeEdition: Sha256Hex;
  readonly archives: CaseArchives;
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

// ---- reading the docket ----

/** A public entry: its number and day; its kind; its text's digest, the key it is signed by, when it was placed, and whether
 *  its signer's own session delivered it; the entry that took it back, or `null`; the entry by which the copy it carried
 *  was deleted for cause, or `null`; and its text, facts and signature, or the order that withholds them. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type PublishedEntry = {
  readonly entry: number;
  readonly date: EntryDay;
  readonly kind: EntryBody["kind"];
  readonly sha256: Sha256Hex;
  readonly key: SshPublicKey;
  readonly publishedAt: Instant;
  readonly delivered: Delivered;
  readonly takenBack: { readonly by: number; readonly date: EntryDay } | null;
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  readonly copyDeleted: { readonly by: number; readonly date: EntryDay } | null;
  readonly says:
    | { readonly text: string; readonly entry: DocketEntry; readonly signature: string }
    | { readonly withheld: OrderRef };
};

/** Takes the handle, a case and an entry's number, and returns that entry, as a stamp, an order, a move or another entry
 *  points to it, or refuses one the docket does not have. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const docketEntryAt: (
  publication: Publication,
  of: Id<"CASE">,
  entry: number,
) => Outcome<PublishedEntry, CaseUnknown | EntryUnknown> = docketEntryAtImpl;

/** Takes the handle, a case, a position and a limit, and returns a page of its public docket, oldest first, or refuses a case
 *  not published. An empty first page says that nothing is on it yet. */
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const docketOf: (
  publication: Publication,
  of: Id<"CASE">,
  after: PublishedPosition | null,
  limit: number,
) => Outcome<PublishedPage<PublishedEntry>, CaseUnknown> = docketOfImpl;

// ---- what moved ----

/** One thing that happened in the published record, with its instant and the case's project: an edition was published, which
 *  supersedes the one before, if any; an edition was withdrawn, or deleted; an order, perhaps on another case's docket, began or
 *  ended its hold on something of an edition; an entry was placed, whatever its kind; a link was added; or an edition's
 *  archives were written, or stopped. A withdrawal, a deletion or an order gives its entry's move and one more for each edition it
 *  reaches, of whatever case. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type Move = { readonly case: Id<"CASE">; readonly project: Id<string>; readonly at: Instant } & (
  | { readonly happened: "published"; readonly edition: number; readonly supersedes: number | null }
  | { readonly happened: "withdrawn" | "deleted"; readonly edition: number; readonly entry: number }
  | {
      readonly happened: "ordered";
      readonly edition: number;
      readonly by: OrderRef;
      readonly effect: CourtOrder["effect"];
    }
  | { readonly happened: "entry_placed"; readonly entry: number; readonly kind: EntryBody["kind"] }
  | { readonly happened: "linked"; readonly edition: number; readonly finding: Id<"INQ">; readonly as: LinkAs }
  | { readonly happened: "case_file"; readonly edition: number; readonly archives: "written" | "stopped" }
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

/** Takes the handle, a position and a limit, and returns a page of the deleted editions whose files and texts were
 *  destroyed while a litigation hold stood in the team, or could not be asked, oldest first: one for each edition,
 *  however many files it had, written with the first removal made so; with its project, the ground, the key that signed
 *  the deletion as an actor, since the published record names no member, and when. Neither ground of a deletion waits
 *  for a hold, so each removal is recorded beside it here, for the package that keeps the holds, which alone can tell
 *  the hold's placer and the administrators. A position given with nothing after it is given back. Internal: it applies
 *  no sight, and is shown to no reader. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const publishedRemovedUnderHold: (
  publication: Publication,
  after: PublishedPosition | null,
  limit: number,
) => {
  readonly removed: readonly {
    readonly edition: EditionRef;
    readonly project: Id<string>;
    readonly ground: DeletionGround["is"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: PublishedPosition | null;
} = publishedRemovedUnderHoldImpl;
