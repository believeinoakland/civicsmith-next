// The contract of `slice/import-keeping`: another team's published case as it is held. It keeps each edition brought
// in, read-only, as that team's work, with its files, which stand in a store of their own; has the one open checker
// recreate each finding from them; and answers what came of that, what each finding lacks, what the case rests on and
// where this team holds that, whose the edition is shown to be, and what its publisher has said and done since. Here
// are the one way to keep an edition and the one way to record what a publisher did.
//
// Three packages alone are given its handles: `slice/import`, by whose acts a case is accepted, flagged and removed,
// and which shows it to members; `slice/import-arrivals`, by which cases come in and dockets are read; and
// `slice/import-lens`, which weighs an edition. Every other package takes an imported case from `slice/import`, which
// passes on what they use of it.
//
// It asks no publisher anything, and knows neither what is being brought in nor what this team accepted. Recreating
// shows a case intact and consistent, never true. Nothing here gives a case a strength or a mark of trust, and what a
// publisher says is told as that team's word, never as this team's.
//
// It lives in the meaning scope, team-wide: every member may see what is kept here, so nothing here is fenced, and
// whoever writes it writes nothing of what somebody may not see. An item said to take an open transaction joins it,
// waits for nothing, and sees what that has written, as does one said to be asked within one; where its caller throws
// or its transaction is refused, nothing it did was done. A refusal that names something with no id tells it as a fact
// (`RefusalFact`).

import type { ActNamed, OutcomeKind } from "@civicsmith/found-rule-questions";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { FetchRefusal } from "@civicsmith/intake-fetch";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type { ActiveMemberReader, ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  FileStore,
  FilesUnavailable,
  FileUpload,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { FrozenStrength, LegTarget } from "@civicsmith/slice-basis";
import type { CaseDocument, FindingRole, JudgedRef, PreviousEdition } from "@civicsmith/slice-case-document";
import type { CaseCalculation, OutcomeTold } from "@civicsmith/slice-case-facts";
import type { Manifest } from "@civicsmith/slice-case-judging";
import type { DeletionGround, EntryRef } from "@civicsmith/slice-public-docket";
import type { LaterMissing, MatterStake, PulledPage, TeamIdentity, TeamKey } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type {
  CalculationCheck,
  CaseCheck,
  FileMissing,
  FindingCheck,
  FindingResult,
  Missing,
  Unconfirmed,
} from "@civicsmith/tool-case-checker";

import {
  IMPORT_KEEPING_PACKAGE as IMPORT_KEEPING_PACKAGEImpl,
  importedCalculations as importedCalculationsImpl,
  importedCheck as importedCheckImpl,
  importedGaps as importedGapsImpl,
  importedMaterials as importedMaterialsImpl,
} from "./src/declare.ts";
import {
  addToEdition as addToEditionImpl,
  casesInHand as casesInHandImpl,
  checkAnew as checkAnewImpl,
  checkOutcome as checkOutcomeImpl,
  documentInHand as documentInHandImpl,
  editionInHand as editionInHandImpl,
  editionPage as editionPageImpl,
  editionsWith as editionsWithImpl,
  fileDocuments as fileDocumentsImpl,
  filedFrom as filedFromImpl,
  findingsInHand as findingsInHandImpl,
  forgetMove as forgetMoveImpl,
  forgetSaid as forgetSaidImpl,
  gapsInHand as gapsInHandImpl,
  importsResting as importsRestingImpl,
  keepCaseFiles as keepCaseFilesImpl,
  keepEdition as keepEditionImpl,
  keepKeys as keepKeysImpl,
  keepSaid as keepSaidImpl,
  keyStands as keyStandsImpl,
  letGoCaseFiles as letGoCaseFilesImpl,
  materialsInHand as materialsInHandImpl,
  moveNumbered as moveNumberedImpl,
  movesInHand as movesInHandImpl,
  outcomesInHand as outcomesInHandImpl,
  placeOfEdition as placeOfEditionImpl,
  putCaseFile as putCaseFileImpl,
  readCaseFile as readCaseFileImpl,
  recordMove as recordMoveImpl,
  removeDocument as removeDocumentImpl,
  removeEdition as removeEditionImpl,
  takeBackMove as takeBackMoveImpl,
  wantedFiles as wantedFilesImpl,
} from "./src/handles.ts";
import { IMPORT_ID as IMPORT_IDImpl, IMPORTED_EDITION_ID as IMPORTED_EDITION_IDImpl } from "./src/ids.ts";
import { signerOf as editionSignerImpl } from "./src/keys.ts";
import { IMPORT_LIMITS as IMPORT_LIMITSImpl, IMPORT_PAGE_MAX as IMPORT_PAGE_MAXImpl } from "./src/limits.ts";
import { IMPORT_KEEPING_READINGS as IMPORT_KEEPING_READINGSImpl } from "./src/readings.ts";
import {
  armImportsHeld as armImportsHeldImpl,
  registerImportsHeldTold as registerImportsHeldToldImpl,
  startImportKeeping as startImportKeepingImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Its tables hold what each edition is, what came of checking it, and what its publisher did and says of
 *  itself; the files stand in a file store of their own. All are exported but what serves this copy alone: a paused
 *  check, a file's marks, what its publisher's pages last listed, claims, how far a feed was read, and the secret that
 *  positions are sealed under. None tells who gave this team anything, so none is a source's; and none is made from
 *  others. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = IMPORT_KEEPING_PACKAGEImpl;
/** What these rows name, for an export: each file of an imported case, by its digest. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_KEEPING_READINGS: OwnerReadings = IMPORT_KEEPING_READINGSImpl;

/** The id kind of an imported case: prefix `IMPT`, opaque and with no slug. It names the read-only project the case is
 *  brought into, which holds every edition of it brought in, side by side. It is no project of `kernel/authority`'s: it
 *  has no owner and no participant, no act of any package makes anything in it, and so it is read-only by what it
 *  is. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:dcw5xt — An id carries no count and is never issued again
export const IMPORT_ID: IdKind<"IMPT"> = IMPORT_IDImpl;
/** An imported case's id. */
export type ImportId = Id<"IMPT">;
/** The id kind of one edition of an imported case: prefix `IMPE`, opaque. A leg on a finding names it (`LegTarget`,
 *  `imported_finding`), so what reaches one edition reaches only the work that rests on that one. It stays, with its
 *  tombstone, once the edition is expunged, and is never given to another. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:aj9ta0 — Every edge's target resolves
// canon:dcw5xt — An id carries no count and is never issued again
export const IMPORTED_EDITION_ID: IdKind<"IMPE"> = IMPORTED_EDITION_IDImpl;
/** An imported edition's id. */
export type ImportedEditionId = Id<"IMPE">;

/** The handle by which what is held is read, given by the composition root to the three packages above alone. */
export type ImportsHeld = Branded<object, "ImportsHeld">;
/** The handle by which it is written, given to `slice/import` and `slice/import-arrivals` alone. */
export type ImportsHeldWriter = Branded<object, "ImportsHeldWriter">;

/** What it is given at startup: its store handle; the files of imported cases, which no other package is given; its
 *  holds on ops, on the record, which knows each edition as a row and has a cascade start from it, and on the
 *  scheduler; the handles of capture, gathering (which files a case's documents), withholding (which tells what was
 *  expunged) and the published record; the readers of active members and of this team's own slug, by which a case in
 *  its name is known; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ImportKeepingStart = {
  readonly store: PackageStore;
  readonly files: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly publication: Publication;
  readonly activeMember: ActiveMemberReader;
  readonly team: TeamReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What runs here by itself, as a consumer of the scheduler. Each takes a claim, which expires by itself, before it
 *  creates anything; writes what completes a piece of work last; and leaves nothing that a second run would double.
 *  Where more is due than a batch, what has waited longer than one whole cadence of its own goes first, then what has
 *  waited longest. One with nothing to do wants no wake. Neither makes a request or asks an AI, and a team that imports
 *  nothing pays nothing. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type HeldCaseConsumer =
  /** Checks each edition kept, pausing and going on where it stood: once, and again when it is asked for. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  | "import-check"
  /** Files the case's documents and observations with capture, where they are to be filed (`importedMaterials`), each
   *  then scanned and read as any other; removes from here, by withholding's feed, those that were expunged there; and
   *  removes the files that nothing marks or names any longer. */
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  | "import-file";

/** Takes what it is given; registers with the record `IMPORTED_EDITION_ID` as a kind of row, held from when the edition
 *  is, its expunging notwithstanding, and seen by every member and the assistant, so that a leg on one always resolves
 *  and a cascade starts from it; registers its consumers; provides every op below, each of which looks, and admits a
 *  member's session and the assistant and no other caller; and returns the two handles, or refuses. A file store that
 *  is not of imported files is a defect and throws. Called once by the composition root, at startup. */
// canon:aj9ta0 — Every edge's target resolves
// canon:cqpe2q — A cascade flags every direct dependent
export const startImportKeeping: (
  start: ImportKeepingStart,
) => Outcome<
  { readonly held: ImportsHeld; readonly writing: ImportsHeldWriter },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startImportKeepingImpl;

/** What happened to a case here that `slice/import` must do something of its own about, in the commit it happens in.
 *  `edition` is the one it happened to: an edition was kept (`brought_in`), or given files, by a member's own document
 *  (`document_added`) or otherwise; a check of it ended, with how its findings came out, and which came out otherwise
 *  than by the one before, or lack something else: none after its first check, and `null`, for all, where whose it is
 *  shown to be changed; its publisher did what `move` says, or took back a new edition it had announced, told once for
 *  the case, with every edition held that it reaches; what was read of its publisher's pages, or a check or the removing
 *  of an edition beside them, changed how those `reached` stand with it (`PublisherStanding`), or how the key of a move that reached
 *  them stands, though the publisher did nothing that is told here: once for the call that changed it, and not where
 *  only the time of a reading is another; what is held of the publisher's word on itself or on its stake
 *  (`PublisherSays`) came to be other words, by a page or by an expunging (`forgetSaid`), told with every edition of the
 *  case held then, or a page lists otherwise what it took from those `reached` (`MaterialTaken`), and neither of the
 *  first page that says it; or a document it has was expunged, `here` (`removeDocument`) or where it is filed, on that ground and under that answer of the hold, told once for each edition that lost a file of it. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:18rb1g — The marker that says a piece of work is complete is written last
export type ImportsHeldChange = { readonly imported: ImportId; readonly by: Actor | null } & (
  | { readonly happened: "brought_in" | "files_added" | "document_added"; readonly edition: ImportedEditionId }
  | {
      readonly happened: "checked";
      readonly edition: ImportedEditionId;
      readonly marks: MarkCounts;
      readonly otherwise: readonly ImportedFindingId[] | null;
    }
  | {
      readonly happened: "publisher_moved";
      readonly reached: readonly ImportedEditionId[];
      readonly move: MoveNumber;
      readonly takenBack: boolean;
    }
  | { readonly happened: "publisher_read" | "publisher_said"; readonly reached: readonly ImportedEditionId[] }
  | {
      readonly happened: "document_gone";
      readonly edition: ImportedEditionId;
      readonly here: boolean;
      readonly ground: ExpungeGround["ground"];
      readonly answer: HoldAnswer;
    }
);
/** Is told of a change in the open transaction that makes it, once its own rows are written, and writes what
 *  follows. */
export type ImportsHeldTold = (tx: Transaction, change: ImportsHeldChange) => void;
/** One is told of changes already. */
export type ImportsHeldToldRegistered = "imports_held_told_registered";
/** Takes the writing handle and what `slice/import` does as it is told of a change, and registers it; there is one.
 *  Until it is, nothing is written here: any such change is then a defect and throws, since what this team accepted
 *  would go on standing on what moved. Where it throws, the change is undone with it. */
export const registerImportsHeldTold: (
  writing: ImportsHeldWriter,
  told: ImportsHeldTold,
) => Outcome<true, ImportsHeldToldRegistered> = registerImportsHeldToldImpl;

/** Takes the writing handle, and has the alarm set for what the consumers here now owe, answering the instant it is set
 *  for. Called, in no transaction, once one has committed in which any function that takes that handle was, by the
 *  package whose transaction it was, so that a check or a filing asked for starts at once, and what is let go goes.
 *  Work never armed for is still found at the next firing or start. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armImportsHeld: (writing: ImportsHeldWriter) => Promise<Instant | null> = armImportsHeldImpl;

// ---- shared by whoever reads or acts ----

/** No imported case has the id. */
export type ImportUnknown = "import_unknown";
/** The case is imported, and not at that edition. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type EditionNotHeld = "edition_not_held";
/** The edition was held and is expunged; `importedCase` of `slice/import` gives by whom, when and on what ground. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:tnxf4b — The removal of cited material is never silent
export type EditionExpunged = "edition_expunged";
/** Why an edition named can't be read or acted on. */
export type EditionRefused = ImportUnknown | EditionNotHeld | EditionExpunged;
/** The edition has no such finding by that name (`FindingAsked`); the detail's items name each. */
export type ImportedFindingUnknown = "imported_finding_unknown";
/** The edition is not checked yet, or is being checked again; what the act asks for waits for that. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export type NotYetChecked = "not_yet_checked";
/** What stands where words were that were expunged: by whom, when and on what ground. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type WordsExpunged = {
  readonly expungedBy: Actor;
  readonly at: Instant;
  readonly ground: ExpungeGround["ground"];
};
/** Words a member or a publisher wrote, or that they were expunged. */
export type Words = string | WordsExpunged;
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. A page holds fewer, and at least one, where more would make it too large to answer: another team
 *  decides how long what it wrote is. */
export const IMPORT_PAGE_MAX: 200 = IMPORT_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` at the end. */
export type ImportPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The bounds of what is brought in and written: the size of each piece of a file sent, but its last; the most files a
 *  member sends in one bringing in, while those fetched from the publisher are held to `CASE_LIMITS` alone; the largest
 *  file the check holds whole, a larger one that it would need so being said not to have been checked here; the longest
 *  reason, account of what was checked, gap or issue, in characters; and how many days a bringing in that waits for its
 *  files is kept with nothing new. A file is held to the published limits of an archive, or of its own kind, as an
 *  upload is (`CAPTURE_LIMITS`), and what a case holds to `CASE_LIMITS`. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const IMPORT_LIMITS: {
  readonly pieceBytes: 8_388_608;
  readonly files: 1_000;
  readonly heldBytes: 33_554_432;
  readonly textChars: 2_000;
  readonly waitDays: 7;
} = IMPORT_LIMITSImpl;

/** One edition of an imported case, by the case and its number there. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type ImportedRef = { readonly imported: ImportId; readonly edition: number };
/** An edition as an op is given it, unchecked. */
export type ImportedAsked = { readonly imported: string; readonly edition: number };
/** What names a finding of an imported edition everywhere here: the other team's own id of its question, kept as they
 *  wrote it, which a leg names too. The key the case document gives it is another name, used only inside what the
 *  checker answers. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type ImportedFindingId = Branded<string, "ImportedFindingId">;
/** A finding as an op is given it, unchecked: by its `ImportedFindingId`, never by its key in the document. */
export type FindingAsked = string;
/** One finding of an imported edition as a leg names it: the edition, by its own id and by its number, and the
 *  finding. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type ImportedFindingRef = Extract<LegTarget, { readonly kind: "imported_finding" }> & {
  readonly imported: ImportedEditionId;
  readonly finding: ImportedFindingId;
};

// ---- what is held, for the packages above ----

/** Why no published key was compared. */
export type KeysUncompared =
  /** Nobody could be asked: no address was given and the case gives none that answers. */
  | "publisher_unread"
  /** The page asked is another team's. */
  | "publisher_other_team";
/** The key is listed, on the page at the address the case itself gives. Whoever made the file wrote that address, so
 *  this shows nothing of who they are. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type AddressOfTheCase = "address_of_the_case";
/** Its signature does not hold, did not come, or could not be checked. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type SignatureNotHeld = "signature_not_held";
/** Whether an edition is shown to be the work of the team it names. It says nothing of whether the work is sound, and
 *  is said wherever the edition or a finding of it is listed. */
// canon:ba6par — The partner team
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export type PublisherShown =
  | "not_yet_checked"
  /** Its signature holds, by a key that the team's page lists at an address a member gave. */
  | "shown"
  /** As `shown`, but the page marks the key as since revoked, and the file can't show which came first. */
  | "key_revoked"
  | AddressOfTheCase
  | KeysUncompared
  /** The team's page was read and does not list the key. */
  | "key_not_listed"
  | SignatureNotHeld;
/** What came of a finding, or that nothing has yet. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type FindingMark = "not_yet_checked" | FindingResult;
/** How many of an edition's findings stand at each mark; all `null` until it is checked. It is never made one
 *  figure. */
// canon:5ph26k — A case has no strength of its own
export type MarkCounts = Readonly<Record<FindingResult, number | null>> & { readonly findings: number };

/** What is left of an expunged edition: its id and number; by whom, when and on what ground. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type EditionGone = WordsExpunged & { readonly id: ImportedEditionId; readonly edition: number };
/** An edition held, for those packages: its own id; the case and team it is of; the title and the address of its
 *  publisher that its signed text gives; the digests of that text and its manifest; who brought it in, when, and from
 *  what address, `null` for files; whose it is shown to be; how its findings came out; whether every file it lists is
 *  here as listed, one expunged from here aside, which is not asked for again; whether a check of it waits or runs; how
 *  often a check of it has ended; and how it stands with its publisher. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type EditionInHand = ImportedRef & {
  readonly id: ImportedEditionId;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly title: string;
  readonly address: string;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly broughtBy: Actor;
  readonly broughtAt: Instant;
  readonly from: string | null;
  readonly shown: PublisherShown;
  readonly marks: MarkCounts;
  readonly whole: boolean;
  readonly checking: boolean;
  readonly checks: number;
  readonly publisher: PublisherStanding;
};
/** An imported case: whose, the name its newest edition here was published under, `null` for none; its editions held,
 *  newest first, and those expunged; the others held of the same team and case, brought in apart; the newer editions
 *  its publisher is known here to have published, and the newest it only lists, `null` for none; when its docket was
 *  last read whole, `null` where it never was; the publisher's keys as last read; and whether anything recorded of the
 *  publisher is signed by a key that no page read here lists. */
export type CaseInHand = {
  readonly imported: ImportId;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly displayName: string | null;
  readonly editions: readonly EditionInHand[];
  readonly expunged: readonly EditionGone[];
  readonly disagreesWith: readonly ImportId[];
  readonly announced: readonly number[];
  readonly unverified: number | null;
  readonly docketReadAt: Instant | null;
  readonly keys: KeysRead | null;
  readonly keyUnlisted: boolean;
};
/** Takes the reading handle and an imported case, the publisher's own id of one, or `all`, and returns the cases held
 *  of it, the one with the latest edition brought in first, one at a time as they are taken. It may be asked within an
 *  open transaction. */
export const casesInHand: (
  held: ImportsHeld,
  of: { readonly imported: string } | { readonly case: Id<"CASE"> } | "all",
) => Iterable<CaseInHand> = casesInHandImpl;
/** Takes the reading handle and an edition, by its own id or as a member named it, and returns it, or refuses. It may
 *  be asked within an open transaction. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const editionInHand: (
  held: ImportsHeld,
  of: ImportedEditionId | ImportedAsked,
) => Outcome<EditionInHand, EditionRefused> = editionInHandImpl;
/** A finding of an edition, or one those rest on, for those packages: as `ImportedFinding` of `slice/import` says of
 *  each, which adds what this team did with it; and how many legs it has. */
export type FindingInHand = {
  readonly ref: ImportedFindingRef;
  readonly key: string;
  readonly role: FindingRole | "beneath";
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly mark: FindingMark;
  readonly check: FindingCheck | null;
  readonly taken: readonly MaterialTaken[];
  readonly legs: number;
};
/** Takes the reading handle and an edition held, and returns its findings and those they rest on, in the case's order,
 *  one at a time as they are taken. It may be asked within an open transaction. */
export const findingsInHand: (held: ImportsHeld, edition: ImportedEditionId) => Iterable<FindingInHand> =
  findingsInHandImpl;
/** Takes the reading handle, an edition held and one of its findings, and returns what it lacks or leaves unshown, of
 *  its own, of the case's and of what lies beneath it, each with since when: the first check in a row that said so. It
 *  may be asked within an open transaction. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const gapsInHand: (
  held: ImportsHeld,
  edition: ImportedEditionId,
  finding: ImportedFindingId,
) => readonly (Gap & { readonly since: Instant })[] = gapsInHandImpl;
/** What the signed text of an edition states of one act by one rule, for those packages: where in the text; the act, as
 *  `isSameAct` of `found/rule-questions` compares it, which never settles while no case carries an act so; the published
 *  list by which the outcome was worked out, with its digest, which names the rule for every team; the portion of it; the
 *  part that the outcome speaks of, `null` for all of it; the outcome; the findings of this edition that it rests on; and
 *  whether it rests on another edition's too, which no acceptance of this one covers. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type OutcomeInHand = Pick<OutcomeTold, "list" | "part"> & {
  readonly at: JudgedRef;
  readonly act: ActNamed;
  readonly portion: string | null;
  readonly reads: OutcomeKind;
  readonly findings: readonly ImportedFindingId[];
  readonly restsElsewhere: boolean;
};
/** Takes the reading handle and an edition held, and returns each outcome that its signed text states, in the text's
 *  order; none of a rule of which it states none. It says nothing of whether the outcome was recreated here, nor of
 *  whether the team accepted what it rests on. It may be asked within an open transaction. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export const outcomesInHand: (held: ImportsHeld, edition: ImportedEditionId) => readonly OutcomeInHand[] =
  outcomesInHandImpl;
/** How the last check of an edition was run: by which checker, when, against keys read when, at what address and
 *  whether a member gave that or the case itself, with those of which it could not be told whether they were revoked,
 *  or why none were; and how long each list of the case as a whole is, which `importedCheck` reads. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type CheckInHand = Pick<CaseCheck, "checker" | "notJudged"> & {
  readonly lists: Readonly<Record<CheckList, number>>;
  readonly at: Instant;
  readonly keys:
    | {
        readonly readAt: Instant;
        readonly address: string;
        readonly givenBy: "member" | "case";
        readonly revocationUntold: readonly SshPublicKey[];
      }
    | { readonly none: KeysUncompared };
};
/** Takes the reading handle and an edition held, and returns what its page shows beside the rest: what the publisher
 *  says of itself; how the last check was run, `null` until one has ended; and the source's bar and lens. It may be
 *  asked within an open transaction. */
// canon:5ph26k — A case has no strength of its own
export const editionPage: (
  held: ImportsHeld,
  edition: ImportedEditionId,
) => {
  readonly says: PublisherSays | null;
  readonly check: CheckInHand | null;
  readonly sourceBar: CaseDocument["bar"];
  readonly sourceLens: CaseDocument["lens"];
} = editionPageImpl;

// ---- the files of a case ----

/** What came of putting a file: it is held under its digest, with its size; or its bytes are not that digest's, and
 *  nothing is held. */
export type FilePut = { readonly put: "held"; readonly bytes: number } | { readonly put: "differs" };
/** Takes the writing handle, the act a file comes by, the digest its bytes are said to have, those bytes in order, and,
 *  for one that may be broken off, what had been put of it before and where what is put is told as it goes, for the
 *  caller to keep; puts the file in the one store of imported cases, a part at a time; and answers what came of it, or
 *  that the platform takes none now. Where the bytes throw, that passes, and nothing is left but of one that may be
 *  taken up again.
 *
 *  Each file stands under the marks of the acts it came by, and is removed once it has none and no edition names it:
 *
 *  | Stands | By | Until |
 *  |---|---|---|
 *  | put | `putCaseFile` | it is kept, or a while has passed, as where a run stopped in between |
 *  | kept for an act | `keepCaseFiles`, in the transaction that writes so | that act lets it go |
 *  | an edition's | `keepEdition`, `addToEdition` | the edition goes, or a sound copy takes an altered one's place |
 *  | gone | the expunging of a document it is known to hold, whatever marks stand | a member gives the file again |
 *  | gone | `keepCaseFiles`, which first says that it holds one expunged since it was put | likewise |
 *  | let go | `letGoCaseFiles` | `import-file` removes it, where nothing else holds it |
 *
 *  Bytes that are being removed at that moment are not taken, and are asked for again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const putCaseFile: (
  writing: ImportsHeldWriter,
  act: Id<string>,
  sha256: Sha256Hex,
  bytes: AsyncIterable<Uint8Array>,
  resuming: { readonly from: FileUpload | null; readonly keep: (upload: FileUpload) => void } | null,
) => Promise<Outcome<FilePut, FilesUnavailable>> = putCaseFileImpl;
/** Takes the writing handle, an open transaction, an act and files put for it, each by its digest; the path it is
 *  wanted at, `null` for one that is no file of the case itself, as an archive or a file sent, or a piece of one; and
 *  which of the case's files such a one carries, itself among them where it is one, `null` while nobody has looked into
 *  it; and keeps them until the act lets them go, answering those it does not keep, since a document they hold was
 *  expunged after they were put. By its path and by what it carries a document's expunging finds each file that holds a
 *  copy or a text of it. So what an archive carries is said with it where a manifest tells that already, and else by
 *  keeping it again as soon as it is opened, before anything is taken out of it; and nothing is taken out of one that
 *  is not kept. One that was not put for the act is a defect and throws. */
export const keepCaseFiles: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  act: Id<string>,
  files: Iterable<
    { readonly sha256: Sha256Hex } & (
      | { readonly path: string }
      | { readonly path: null; readonly carries: readonly Pick<FileWanted, "path" | "sha256">[] | null }
    )
  >,
) => readonly Sha256Hex[] = keepCaseFilesImpl;
/** Takes the writing handle, an open transaction, an act and digests, or `all`, and ends that act's marks on them. */
export const letGoCaseFiles: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  act: Id<string>,
  digests: Iterable<Sha256Hex> | "all",
) => void = letGoCaseFilesImpl;
/** No such file is held: it was let go, or a document it holds was expunged. */
export type CaseFileGone = "case_file_gone";
/** Takes the writing handle, a file's digest, an offset and a length, and returns those bytes, fewer at the file's
 *  end. */
export const readCaseFile: (
  writing: ImportsHeldWriter,
  sha256: Sha256Hex,
  offset: number,
  length: number,
) => Promise<Outcome<Uint8Array, CaseFileGone | FilesUnavailable>> = readCaseFileImpl;

// ---- keeping an edition ----

/** Where an edition goes that is not held yet: `beside`, the project that holds the case already, or a new one where
 *  none does; `apart`, a new one whatever is held, but for that very edition, which is then held already; or into the
 *  one named. It goes beside only where it agrees with what is there: it is of the same team and case; no edition of
 *  its number is held there; and where the edition before it or after it is held, the later of the two states the
 *  earlier one's signed text; and both are shown to be of one publisher: the signature of each holds, and either one
 *  key signed both or each is `shown` (`PublisherShown`). So no copy of unknown making stands among a team's editions
 *  or bars one of them. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type BringInto = "beside" | "apart" | { readonly into: string };

/** Why an edition goes nowhere as it was asked to. None but the first two says anything of the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type EditionUnplaced =
  /** An edition of the same number is held in that project with another signed text or another manifest. Both digests
   *  are told, and nothing held changes. The member may bring it in apart. */
  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  | "edition_differs"
  /** The edition does not agree with the one held before or after it, or is of another team or case than the project
   *  named. The member may bring it in apart. */
  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  | "case_disagrees"
  /** Nothing shows that the edition and those of the project are of one publisher (`BringInto`), which says nothing
   *  against either. The member may bring it in apart, or give an address of the publisher's by which it is shown. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | "one_publisher_not_shown"
  /** The edition was expunged here, and the member did not say that they bring it in all the same. */
  // canon:tnxf4b — The removal of cited material is never silent
  | EditionExpunged
  /** Several projects hold the case and the edition fits more than one; the member names one. */
  | "project_unsaid"
  /** The case is one this team published: a question rests on it as a published case, not as another team's. */
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | "case_is_ours"
  /** The case bears this team's own name, and this copy published no such case or edition: it was made in the team's
   *  name by somebody else, or before this copy was. */
  | "not_published_by_us";

/** An edition before it is kept, as far as it is known: whose, its number, and the digests of its signed text and
 *  manifest; and, once its text was read, what that says of the edition before it, the key its signature holds by
 *  (`editionSigner`) and the publisher's keys as read for it. */
export type EditionComing = {
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly read: {
    readonly previous: Pick<PreviousEdition, "edition" | "document"> | null;
    readonly signer: SshPublicKey | null;
    readonly keys: KeysRead | null;
  } | null;
};
/** What `EditionUnplaced` tells further: the digests of what is held and of what was given, where they differ; and the
 *  projects the edition fits, where one is to be named. */
export type UnplacedDetail = {
  readonly held: Sha256Hex | null;
  readonly given: Sha256Hex | null;
  readonly fits: readonly ImportId[];
};
/** Takes the reading handle, an edition not kept yet, where it is to go, and whether it is wanted though it was
 *  expunged here, and returns the edition where it is held already, else `null` where it may be kept; or refuses. Asked
 *  before its text was read, it refuses only what is certain by then, so that nothing more is fetched for nothing. It
 *  may be asked within an open transaction. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const placeOfEdition: (
  held: ImportsHeld,
  coming: EditionComing,
  into: BringInto,
  again: boolean,
) => Outcome<EditionInHand | null, EditionUnplaced, UnplacedDetail> = placeOfEditionImpl;
/** Takes what was signed, a signature or `null`, and the keys it may be by, and returns the key it holds by, `null`
 *  where it holds by none. Pure. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export const editionSigner: (
  of: Pick<EditionComing, "case" | "edition" | "document">,
  signature: string | null,
  keys: readonly string[],
) => Promise<SshPublicKey | null> = editionSignerImpl;

/** A file an edition wants: its path in the case, or its digest for the original of something the case does not carry
 *  (`listed` false); its digest and size, 0 where that is not known; the part of the case it is in; and whether a
 *  document it holds was expunged here, when it is taken in only where a member gives the file itself. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export type FileWanted = {
  readonly path: string;
  readonly listed: boolean;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly part: number;
  readonly expunged: boolean;
};
/** Takes the reading handle and a manifest, or some files of one, or an edition held, and returns the files it wants, one
 *  at a time and in its order: all that are listed; or, of one held, those it lacks or holds altered, and the originals. It may be
 *  asked within an open transaction. */
export const wantedFiles: (held: ImportsHeld, of: Pick<Manifest, "files"> | ImportedEditionId) => Iterable<FileWanted> =
  wantedFilesImpl;
/** A file of a case as an act has it for an edition: the path it is wanted at; the digest it was put under for that
 *  act, or why it did not come; the address it was served from, `null` for one a member gave; and the member it was
 *  brought in for. A file kept altered is kept as what it is, so that the check says that it differs. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type FileCome = {
  readonly path: string;
  readonly is: { readonly held: Sha256Hex } | { readonly cause: NotCome };
  readonly from: string | null;
  readonly by: Actor;
};

/** Which asking for a check of an edition an act made: a later one is greater, and a check that ends answers every one
 *  up to it (`CheckOutcome`). */
export type CheckTurn = Branded<number, "CheckTurn">;
/** An edition to keep: the act it came by, which its documents' receipts name, begun at `since`, when it was published
 *  already; the member that is done for; the address it was asked from, `null` for one from files; its manifest, with
 *  that text's digest, put for the act; its signed text as `slice/case-document` reads it; the key its signature holds
 *  by, `null` for none; the publisher's keys and what its page said, `null` where neither was read; what came of its
 *  files; and where it is to go. */
export type EditionToKeep = {
  readonly act: Id<string>;
  readonly since: Instant;
  readonly by: Actor;
  readonly from: string | null;
  readonly manifest: Manifest;
  readonly manifestSha256: Sha256Hex;
  readonly document: CaseDocument;
  readonly signer: SshPublicKey | null;
  readonly keys: KeysRead | null;
  readonly said: PageSaid | null;
  readonly files: Iterable<FileCome>;
  readonly into: BringInto;
  readonly again: boolean;
};
/** Takes the writing handle, the caller's open transaction, the call's context and an edition whose files have come or
 *  never will, and keeps the edition; or refuses, and has written nothing. All of it is one write of that transaction,
 *  and it waits for nothing, so its files were put before it.
 *
 *  It judges again, as the transaction finds things, where the edition goes (`placeOfEdition`); and that manifest, text
 *  and team are of one edition, which its caller has seen to: where they are not, that is a defect and throws. It
 *  judges nothing of what the case says. Where the edition is held already it writes nothing and answers `held:
 *  "already"`: `addToEdition` then takes what that one lacks.
 *
 *  It writes the edition with an id of its own; each file the manifest lists, held or with why it did not come,
 *  `not_sent` for one `files` does not name, and `removed_here` for one of a document expunged meanwhile, whose bytes
 *  are not taken; its findings, calculations and what it rests on; the publisher's keys and words, as `keepKeys` and
 *  `keepSaid` do; for each edition then held there but the oldest, whichever came first, that it is out, where its
 *  signature holds and its signed text was not told of yet (`PublisherMove`), so that one older than another held says
 *  so too; and that it waits to be checked. It then tells of it (`ImportsHeldTold`). The files are the edition's from
 *  then on, and the act's marks on them end.
 *
 *  Where the caller throws, or its transaction is refused, nothing of this was done: no id is spent, nothing is told,
 *  and each file stands under the act's mark as before. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:343836 — A write over a stale base is never silently applied
export const keepEdition: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  ctx: CallContext,
  edition: EditionToKeep,
) => Outcome<
  { readonly edition: EditionInHand } & (
    | { readonly held: "new"; readonly turn: CheckTurn }
    | { readonly held: "already" }
  ),
  EditionUnplaced,
  UnplacedDetail
> = keepEditionImpl;
/** Takes the writing handle, the caller's open transaction, an edition held, the act its files came by, the member that
 *  is done for, those files, whether a member gave them for this very edition, which alone brings back what was
 *  expunged, and the team's own document they are the bytes of, `null` for none, of which nothing more is then filed;
 *  and adds to the edition what it lacks as it stands now: a file that is not here, or a sound one in place of one that
 *  came altered. What is held sound stays. It answers the check it then asks for, or `null` where the edition lacked
 *  none of them and nothing was written; or refuses an edition expunged since. It waits for nothing, and undoes nothing
 *  by itself, as `keepEdition`. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export const addToEdition: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  added: {
    readonly edition: ImportedEditionId;
    readonly act: Id<string>;
    readonly by: Actor;
    readonly files: Iterable<FileCome>;
    readonly given: boolean;
    readonly document: InformationId | null;
  },
) => Outcome<CheckTurn | null, EditionExpunged> = addToEditionImpl;

// ---- checking an edition ----

/** How far checking an edition has come, for whoever asked for it: whether a check waits or runs now; and of the last
 *  that ended, when, the latest asking it answered, and how the findings came out, `null` where none has. A check is of
 *  what was held when it began, so what changes that has it begun anew:
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `keepEdition` | waits |
 *  | waits | `import-check` | runs, its progress kept between its steps |
 *  | waits, runs | `addToEdition`, `checkAnew`, a document expunged | waits, begun anew, with a later turn |
 *  | runs | the platform gives no file now | waits, and is tried later |
 *  | runs | the checker ends | ended: its answer is written whole, in one commit with what follows of it |
 *  | ended | `addToEdition`, `checkAnew`, a document expunged | waits; the last one is shown until the next ends |
 *  | any | the edition is expunged | nothing: the check goes with it |
 *
 *  What follows of one that ends is what each finding lacks, how keys stand, whether the documents are filed, and what
 *  `slice/import` does as it is told (`ImportsHeldTold`). */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export type CheckOutcome = {
  readonly waits: boolean;
  readonly ended: { readonly at: Instant; readonly turn: CheckTurn; readonly marks: MarkCounts } | null;
};
/** Takes the reading handle and an edition, and returns how checking it stands, or refuses one expunged. It may be
 *  asked within an open transaction. */
export const checkOutcome: (held: ImportsHeld, edition: ImportedEditionId) => Outcome<CheckOutcome, EditionExpunged> =
  checkOutcomeImpl;
/** Takes the writing handle, an open transaction and an edition held, and has it checked anew from what is held, with
 *  the publisher's keys as they were last kept, answering which asking that is; or refuses one expunged. */
export const checkAnew: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  edition: ImportedEditionId,
) => Outcome<CheckTurn, EditionExpunged> = checkAnewImpl;

// ---- what a publisher's pages said ----

/** The keys a team's page listed: the page's address, and whether a member gave that or the case itself; when it was
 *  read; and whose page it said it was, `null` where it did not say. */
export type KeysRead = {
  readonly address: string;
  readonly givenBy: "member" | "case";
  readonly readAt: Instant;
  readonly team: TeamSlug | null;
  readonly keys: readonly TeamKey[];
};
/** Takes the writing handle, an open transaction, an imported case and the keys a page listed, and keeps them in place
 *  of those read earlier, never of any read later, but for one: a page the case alone names takes no place of one a
 *  member gave, unless it is at that very address: then what it lists now is kept, still as the member's. Beside a page that is not the named
 *  team's, the last that was is kept, by which `keyStands` goes. Where a move here is signed by a key that then stands
 *  otherwise, it tells of it (`ImportsHeldTold`). */
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const keepKeys: (writing: ImportsHeldWriter, tx: Transaction, imported: ImportId, read: KeysRead) => void =
  keepKeysImpl;
/** How the key an entry or an edition was signed by stands: the first of these that holds, in this order, so that one
 *  listed and revoked is `revoked`; worked out each time it is asked from the editions held and the keys as last read,
 *  and written on nothing. A key that is not listed is said wherever the entry is shown and never hides it, since
 *  leaving out a real withdrawal would read as silence. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type EntryKey =
  /** It signed an edition of this very case held here, whose signature holds and which is `shown` to be the team's
   *  (`PublisherShown`). No other edition gives a key any standing. */
  | "of_an_edition"
  /** The team's page, at whichever address, lists it and marks it as revoked. */
  | "revoked"
  /** The team's page listed it when it was asked, at an address a member gave. */
  | "listed"
  /** As `listed`, but at the address the case itself gives. */
  | AddressOfTheCase
  /** It is neither listed nor of such an edition. */
  | "not_listed"
  /** No page of the team's own was read yet. Another team's page, read since, changes nothing. */
  | "not_told";
/** Takes the reading handle, an imported case and a key that signed something of its publisher's, and returns how the
 *  key stands now. It may be asked within an open transaction. */
export const keyStands: (held: ImportsHeld, imported: ImportId, key: SshPublicKey) => EntryKey = keyStandsImpl;

/** What the publisher says of itself and of its stake in the case's matter, as its public page gave it, and when it was
 *  read. It is that team's word, signed by nothing, and is current only as of then. Either stands as expunged while the
 *  page still gives any words of it that were expunged here. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type PublisherSays = {
  readonly identity: TeamIdentity | WordsExpunged;
  readonly matterStake: MatterStake | WordsExpunged;
  readonly address: string;
  readonly readAt: Instant;
};
/** What a page of the publisher's said beside anything signed: of the team, and of its stake in the matter,
 *  `stake_untold` where the page does not give it, which takes no place of one that did; its address and when it was
 *  read; the editions it lists, `null` where it lists none, as the team's own page; whether it was the last page of
 *  a docket read whole; and whether the publisher's copy may lack something later of the case, left out where the page
 *  does not say, as the team's own page and one of an older release, which takes no place of one that did. */
export type PageSaid = {
  readonly identity: TeamIdentity;
  readonly matterStake: MatterStake;
  readonly address: string;
  readonly readAt: Instant;
  readonly editions: Extract<PulledPage, { readonly at: "docket" }>["editions"] | null;
  readonly docketWhole: boolean;
  readonly laterMissing?: LaterMissing | null;
};
/** Takes the writing handle, an open transaction, an imported case and what a page said, and keeps it in place of what
 *  was said earlier, never of what a page read later said. Words expunged here are not kept again, only that they were; and of an edition listed, its digest,
 *  and each withdrawal and document's deletion it is stamped with, by its entry, with the reason the
 *  stamp gives, but one that was expunged (`forgetMove`). Where an edition held then stands otherwise with its
 *  publisher, or what is held of the publisher's word on itself, its stake or what it took from an edition is
 *  another, it tells of it (`ImportsHeldTold`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const keepSaid: (writing: ImportsHeldWriter, tx: Transaction, imported: ImportId, said: PageSaid) => void =
  keepSaidImpl;

/** What a publisher did that is kept here of its editions. Only a new edition and a withdrawal reach the work that
 *  rests on one. A new edition: its number, what
 *  it says changed, or `null` where only its signed text was read, and by what it was verified, its docket entry or its
 *  own signed text; and the entry that took it back since, or `null`, which undoes nothing of one its signed text
 *  shows. A withdrawal: of one edition or of every one through a number, and the reason published; it is never taken
 *  back. A deletion of one document, from the publisher's own copy alone, as unlawful to hold, by the fingerprint the
 *  edition states of it, from one edition or every one through a number; and the reason published: the edition stands,
 *  its conclusions unchanged. It is never taken back, this team's copy stays, and it reaches nobody's work: it is shown
 *  wherever the edition is, whoever watches the docket is told of the entry, and a member may expunge their copy of the
 *  document. With the entry's number, `null` where there was none; the key's standing; and when it was
 *  read here. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:47afa3 — A withdrawal is not a correction
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type PublisherMove = {
  readonly entry: number | null;
  readonly key: EntryKey;
  readonly seenAt: Instant;
} & (
  | {
      readonly happened: "new_edition";
      readonly edition: number;
      readonly whatChanged: readonly string[] | WordsExpunged | null;
      readonly takenBack: number | null;
      readonly verifiedBy: "entry" | "signed_text";
    }
  | {
      readonly happened: "withdrawn";
      readonly editions: number | { readonly through: number };
      readonly reason: Words;
    }
  | {
      readonly happened: "document_deleted";
      readonly editions: number | { readonly through: number };
      readonly material: Sha256Hex;
      readonly ground: DeletionGround["is"];
      readonly reason: Words;
    }
);
/** A withdrawal of an edition that its publisher's page lists and whose docket entry was
 *  not verified here: that entry's number, and the reason the page gives. It is that team's word, signed by nothing,
 *  and moves nothing; it is said, so that nobody builds on the edition unaware. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export type OnlyListed = { readonly entry: number; readonly reason: Words };
/** A document that a publisher deleted from an edition, by its fingerprint, and what shows that: its docket's `entry`,
 *  verified here; or only the `listing` of a page of the publisher's, which nobody signed. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type MaterialTaken = { readonly material: Sha256Hex; readonly by: "entry" | "listing" };
/** What a publisher took from an edition that stands, as far as its pages were read here: each document it deleted, by
 *  its docket's entry that did, on what ground and why, as the entry itself was read (`move`) or, while that is `null`,
 *  as its pages last listed it, which nobody signed; that its
 *  conclusions stand unchanged, though it may no longer support them; and the edition to rely on instead: the newest
 *  after it that those pages list as not withdrawn and with nothing taken from it, `null` where there
 *  is none. A copy held here before loses nothing by it, and its check stands; one brought in since lacks the document
 *  (`NotCome`), which its findings' gaps say. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type TakenFromEdition = {
  readonly deleted: readonly {
    readonly entry: number;
    readonly material: Sha256Hex;
    readonly ground: DeletionGround["is"];
    readonly reason: Words;
    readonly move: (PublisherMove & { readonly happened: "document_deleted" }) | null;
  }[];
  readonly conclusions: "unchanged";
  readonly next: number | null;
};
/** How an edition stands with its publisher, as far as its pages were read here: whether they list this very signed
 *  text for this number, another one, or no such edition, `null` where that was never read; the newest edition known
 *  and whether this team holds it; the number of a newer one that they list and that neither its docket entry nor its
 *  signed text has shown here (`unverified`), or `null`, which moves nothing and is never left unsaid; the withdrawal
 *  that covers this one, by its verified entry, or as those pages only list it (`listed`), `null` where they don't or
 *  its entry was verified; what it took from it while it
 *  stands, `null` for nothing, none of which takes anything from the copy held here; whether the publisher's own copy,
 *  having been put back, may lack something later of the case, as those pages last said, so that nothing seen there
 *  says no more than that, `null` where none said so; and when the docket was last read
 *  whole, `null` where it never was, when nothing seen says only that nobody looked. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export type PublisherStanding = {
  readonly lists: "this_text" | "another_text" | "no_such_edition" | null;
  readonly newer: (PublisherMove & { readonly happened: "new_edition"; readonly held: boolean }) | null;
  readonly unverified: number | null;
  readonly withdrawn: (PublisherMove & { readonly happened: "withdrawn" }) | null;
  readonly listed: OnlyListed | null;
  readonly taken: TakenFromEdition | null;
  readonly laterMissing: LaterMissing | null;
  readonly readAt: Instant | null;
};
/** Which move of a publisher's it is, among all recorded: a later one is greater. */
export type MoveNumber = Branded<number, "MoveNumber">;
/** Takes the reading handle and an edition held, and returns every move that ever reached it, oldest first, and whether
 *  each stands: a new edition taken back does only where its signed text shows it. It may be asked within an open
 *  transaction. */
export const movesInHand: (
  held: ImportsHeld,
  edition: ImportedEditionId,
) => readonly { readonly number: MoveNumber; readonly move: PublisherMove; readonly stands: boolean }[] =
  movesInHandImpl;
/** Takes the reading handle and a move's number, and returns the move as it is told now, whether or not an edition it
 *  reached is still held. It may be asked within an open transaction. */
export const moveNumbered: (held: ImportsHeld, number: MoveNumber) => PublisherMove = moveNumberedImpl;
/** What a publisher did, as a verified entry of its docket or the signed text of a newer edition showed it, before it
 *  is recorded: as `PublisherMove` tells it, with the key that signed it. */
export type MoveShown = { readonly entry: number | null; readonly signedBy: SshPublicKey } & (
  | {
      readonly happened: "new_edition";
      readonly edition: number;
      readonly whatChanged: readonly string[] | null;
      readonly verifiedBy: "entry" | "signed_text";
    }
  | {
      readonly happened: "withdrawn";
      readonly editions: number | { readonly through: number };
      readonly reason: string;
    }
  | {
      readonly happened: "document_deleted";
      readonly editions: number | { readonly through: number };
      readonly material: Sha256Hex;
      readonly ground: DeletionGround["is"];
      readonly reason: string;
    }
);
/** Takes the writing handle, an open transaction, the call's context, an imported case and what its publisher did, and
 *  records it once, tells of it (`ImportsHeldTold`), and sets off the record's cascade, by the cause
 *  `upstream_retraction`, from each edition held that a withdrawal or a newer edition reaches; a document's deletion
 *  sets off none, since the edition stands. A new edition known already is no second one: it gains the entry that
 *  announces it, or that its signed text shows it. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:aef3q8 — What sets off a cascade
export const recordMove: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  ctx: CallContext,
  imported: ImportId,
  move: MoveShown,
) => void = recordMoveImpl;
/** Takes the writing handle, an open transaction, an imported case, an entry and the later one that took it back, and
 *  marks the new edition it announced as taken back, telling of it again; one that its signed text shows stands. An
 *  entry that announced none changes nothing. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takeBackMove: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  imported: ImportId,
  entry: number,
  by: number,
) => void = takeBackMoveImpl;
/** Takes the writing handle, an open transaction in which an entry's words are expunged, the case and the entry, the
 *  ground, the member and the hold's answer, and removes what the moves drawn from it say and the reason the
 *  publisher's pages listed for it, whether or not it was ever read, leaving a tombstone, so that neither is kept
 *  again; or answers that nothing of either is held, or the refusal, and the caller undoes all. What the publisher did
 *  stays, and each `Words` of it, here and in what is `listed`, says that they were expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetMove: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  imported: ImportId,
  entry: number,
  ground: ExpungeGround,
  by: Actor,
  answer: HoldAnswer,
) => "nothing_said" | GroundIncomplete | HoldInPlace | HoldUnknown | null = forgetMoveImpl;

// ---- what a member reads of an edition here ----

/** Why a file the case lists is not here. None says anything against the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type NotCome =
  /** The publisher's host did not give it, for the reason fetch gives. */
  | { readonly why: FetchRefusal["code"] }
  /** Its publisher deleted it for cause, by that entry. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | { readonly why: DeletedThere; readonly by: EntryRef }
  /** It is larger than this copy takes in. */
  | { readonly why: FileOverLimit }
  /** It was in nothing a member sent. */
  | { readonly why: "not_sent" }
  /** It was expunged from here: when and on what ground is said with what the case rests on (`ImportedMaterial`). */
  | { readonly why: "removed_here" };
/** Its publisher deleted it for cause, as an entry of the publisher's docket says, so it can't be had from there. A
 *  copy that somebody holds already can still be brought in from its files. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletedThere = "deleted_there";
/** A file is larger than may be taken in. As a refusal it tells the file's `size` and the `bound` as facts. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type FileOverLimit = "file_over_limit";

/** The lists the check of an edition gives of the case as a whole, by the checker's names. */
export type CheckList = "signatures" | "differs" | "missing" | "otherCopies" | "restsOn";
/** One item of such a list, as the checker says it; one missing, with why it did not come where that is known. */
export type CheckItem =
  | {
      readonly [L in Exclude<CheckList, "missing">]: { readonly list: L; readonly is: CaseCheck[L][number] };
    }[Exclude<CheckList, "missing">]
  | { readonly list: "missing"; readonly is: Missing; readonly cause: NotCome | null };
/** Takes an edition, one of the check's lists, a position (or `null`) and a limit, and answers that list in the
 *  checker's order. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const importedCheck: Op<
  { readonly at: ImportedAsked; readonly list: CheckList; readonly after: string | null; readonly limit: number },
  ImportPage<CheckItem>,
  ArgumentsMalformed | EditionRefused | NotYetChecked | PositionMalformed,
  "look"
> = importedCheckImpl;

/** What the check does not show of a finding that a member who accepts it must state, though it recreated. */
// canon:ba6par — The partner team
// canon:bdshj6 — A package from another team proves integrity, not authorship
export type Caveat =
  /** That the case is the team's whose name it bears: no key was compared, or only one that shows nothing; or it has no
   *  signature that holds. */
  | { readonly code: "publisher_not_shown"; readonly why: KeysUncompared | AddressOfTheCase | SignatureNotHeld }
  /** That a revoked key signed before it was revoked; or anything of a further team's edition that a leg takes its
   *  strength from. */
  | Extract<Unconfirmed, { readonly code: "key_revoked" | "edition_not_checked" }>
  /** That the finding stands on its own: a leg of it or beneath it, by the document's key, rests on an edition this
   *  team published, so a question of ours resting on it may come to rest on itself. */
  // canon:a51ta6 — Each team keeps its own accepted body of work
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | {
      readonly code: "rests_on_ours";
      readonly key: string;
      readonly leg: number;
      readonly case: Id<"CASE">;
      readonly edition: number;
      readonly finding: string;
    };

/** The files of one part of the case that did not come for one cause: which part; the cause; how many; and the paths of
 *  the first, twenty at most. One statement answers for them all. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export type PartLacking = {
  readonly code: FileMissing;
  readonly part: number;
  readonly cause: NotCome;
  readonly files: number;
  readonly first: readonly string[];
};

/** The name of one thing a finding lacks, the same for every finding of the edition that lacks it, so that it is stated
 *  once: opaque. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapKey = Branded<string, "GapKey">;
/** One thing a finding lacks or the check does not show of it: its name, and what it is, as the checker says it but for
 *  files that did not come and what this package adds. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Gap = {
  readonly gap: GapKey;
  readonly is: Exclude<Missing, { readonly code: FileMissing }> | PartLacking | Caveat;
};
/** Takes an edition, one of its findings or `null` for any, a position (or `null`) and a limit, and answers the gaps an
 *  acceptance must state. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const importedGaps: Op<
  {
    readonly at: ImportedAsked;
    readonly finding: FindingAsked | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ImportPage<Gap>,
  ArgumentsMalformed | EditionRefused | NotYetChecked | ImportedFindingUnknown | PositionMalformed,
  "look"
> = importedGapsImpl;

/** A calculation of the case: what the source states of it, said to be the source's, and what came of making it again
 *  here, `null` until it is checked. No money fact, calculation or other record of this team's is made from it. */
// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export type ImportedCalculation = { readonly states: AsData<CaseCalculation>; readonly check: CalculationCheck | null };
/** Takes an edition, a position (or `null`) and a limit, and answers its calculations in the case's order. */
// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
export const importedCalculations: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedCalculation>,
  ArgumentsMalformed | EditionRefused | PositionMalformed,
  "look"
> = importedCalculationsImpl;

/** A document or observation the case rests on: its fingerprint; its title; and where this team holds it: `filed`, the
 *  document capture keeps it as; `waits` to be filed; `held_back`, since nothing filed it yet and the edition is not
 *  shown to be the named team's (`fileMaterials` of `slice/import`); `not_carried` by the case, which names it alone;
 *  `not_come`, with why; `differs`, since what came is not it; or `removed` from here by an expunging, with its ground,
 *  when, and by whom. That last is `null` for one expunged where it was filed, of which `intake/withholding` tells who
 *  did, and all of it is `null` for the moment until that is heard here. `stillFiled` is the document that capture
 *  filed of it and the team holds still. The fingerprint and what the signed text says
 *  of it stay. It is opened, once file safety has released it, as any document is, and never through this package. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type ImportedMaterial = {
  readonly sha256: Sha256Hex;
  readonly title: string | null;
  readonly held:
    | { readonly state: "filed"; readonly document: InformationId }
    | { readonly state: "not_come"; readonly cause: NotCome }
    | {
        readonly state: "removed";
        readonly expunged: {
          readonly by: Actor | null;
          readonly at: Instant;
          readonly ground: ExpungeGround["ground"];
        } | null;
        readonly stillFiled: InformationId | null;
      }
    | { readonly state: "waits" | "held_back" | "not_carried" | "differs" };
};
/** Takes an edition, a position (or `null`) and a limit, and answers what the case rests on. Each file that came whole
 *  is filed with capture once the edition is checked and `shown` to be that team's, as a document that arrived in an
 *  imported case, open to the whole team, with the letter its publishers gave it, B at most, and C where they gave
 *  none. Those of any other edition are filed by a member's act alone (`fileMaterials` of `slice/import`), and so is
 *  what is left of one that a later check no longer shows to be that team's. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const importedMaterials: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedMaterial>,
  ArgumentsMalformed | EditionRefused | PositionMalformed,
  "look"
> = importedMaterialsImpl;
/** Takes the reading handle, an edition held and fingerprints it states of what its case rests on, and returns what
 *  `importedMaterials` answers of each, in the case's order; one it doesn't state is left out. */
// canon:tnxf4b — The removal of cited material is never silent
export const materialsInHand: (
  held: ImportsHeld,
  edition: ImportedEditionId,
  of: readonly Sha256Hex[],
) => readonly ImportedMaterial[] = materialsInHandImpl;
/** The edition's documents are filed, or being filed, already. */
export type FiledAlready = "filed_already";
/** Takes the writing handle, an open transaction, an edition held and a member, and has its documents filed in that
 *  member's name whether or not it is `shown` to be its team's; or answers that they are filed, or being filed,
 *  already. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const fileDocuments: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  edition: ImportedEditionId,
  by: Actor,
) => Outcome<true, FiledAlready> = fileDocumentsImpl;
/** Takes the reading handle, an edition held, and `null` or the fingerprint it states of one document, and returns the
 *  documents that capture filed from it, or those filed of that one from whichever edition, each once, whether or not
 *  the team holds one still. It may be asked within an open transaction, and is before the edition is removed
 *  (`removeEdition`), which leaves nothing that tells. It applies no sight. */
// canon:tnxf4b — The removal of cited material is never silent
export const filedFrom: (
  held: ImportsHeld,
  edition: ImportedEditionId,
  material: Sha256Hex | null,
) => readonly InformationId[] = filedFromImpl;
/** Takes the reading handle and a document's id, and returns the editions held that it is filed of, or that a member
 *  completed with it, the latest brought in first. It applies no sight: its caller asks first whether the call may see
 *  the document. It may be asked within an open transaction. */
export const editionsWith: (held: ImportsHeld, document: InformationId) => readonly EditionInHand[] = editionsWithImpl;

/** What is held of an edition can't be read: its signed text is gone from the file store. */
export type TextLost = "text_lost";
/** Takes the reading handle, the call's context and an edition, and returns its case document and manifest, for
 *  `slice/import-lens`, and for `slice/import`, by which everybody else has them (`importedDocument`). */
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const documentInHand: (
  held: ImportsHeld,
  ctx: CallContext,
  at: ImportedRef,
) => Promise<
  Outcome<
    { readonly document: CaseDocument; readonly manifest: Manifest },
    EditionRefused | TextLost | FilesUnavailable
  >
> = documentInHandImpl;

/** Takes the reading handle, and returns the reader `intake/withholding` asks what rests on documents about to be
 *  limited to some projects (`registerRestingReader`): the imported editions that have one of them among what their
 *  case rests on, which every member sees. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const importsResting: (held: ImportsHeld) => RestingReader = importsRestingImpl;

// ---- removing what may not be held ----

/** Takes the writing handle, an open transaction, an edition held, the ground, the member and the hold's answer, and
 *  removes the edition whole: its text, its files, its check, all it states, and what its text said had changed in it,
 *  where that was recorded as a move; or answers the refusal, and the caller undoes all. Its number and id stay with
 *  the tombstone. What members wrote on it is for the packages that keep that. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export const removeEdition: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  edition: ImportedEditionId,
  ground: ExpungeGround,
  by: Actor,
  answer: HoldAnswer,
) => GroundIncomplete | HoldInPlace | HoldUnknown | null = removeEditionImpl;
/** Takes the writing handle, an open transaction, an edition held, the fingerprint it states of a document or
 *  observation, the ground, the member and the hold's answer, and removes that document alone, filed or not; or answers
 *  that nothing of it is held, or the refusal, and the caller undoes all. It goes in each form a case carries it in,
 *  sound or altered: its original, the copy carried in its place, its extracted text, and each container it came in,
 *  whatever else came in that and wherever the case lists it. It goes from every edition of every case that holds it,
 *  and from whatever is being brought in, and their bytes from the store a moment after; one that waited to be filed is
 *  filed no more, and one filed, or that capture had whole just then, stays capture's (`stillFiled`). No edition takes it in again but where a member gives the file itself (`addToEdition`).
 *
 *  Each such edition stays, under its number: its signed text, its signature and its manifest, which goes on listing
 *  the file, are untouched, and its other files stay. It lacks the file from then on (`removed_here`), says on what
 *  ground, when and by whom (`ImportedMaterial`), and is checked again; it can't be checked whole while it lacks it. It
 *  tells of each (`ImportsHeldTold`). A document expunged where it is filed goes from here in the same way, by
 *  `import-file`. What the signed text says of it or quotes from it stays, and so does a table of it given to a
 *  calculation. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export const removeDocument: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  edition: ImportedEditionId,
  material: Sha256Hex,
  ground: ExpungeGround,
  by: Actor,
  answer: HoldAnswer,
) => "nothing_held" | GroundIncomplete | HoldInPlace | HoldUnknown | null = removeDocumentImpl;
/** Takes the writing handle, an open transaction, an imported case, the ground, the member and the hold's answer, and
 *  removes what the publisher's page says of itself, so that none of these words is kept again, and tells of it
 *  (`ImportsHeldTold`); or answers that nothing of it is held, or the refusal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetSaid: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  imported: ImportId,
  ground: ExpungeGround,
  by: Actor,
  answer: HoldAnswer,
) => "nothing_said" | GroundIncomplete | HoldInPlace | HoldUnknown | null = forgetSaidImpl;
