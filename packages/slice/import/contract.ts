// The contract of `slice/import`: another team's published case brought into this team's record. A member brings a case
// file in, from the publisher's own page or from files they hold; it is kept, read-only, as that team's work; the one
// open checker recreates each finding from it; and the team sees each finding against its own bar and under its own
// lens. A member may then accept what recreated, by a reasoned act, so that the team's own questions may rest on it,
// flag an issue on it, watch the publisher's docket, and set a project's own redoing of the work beside it.
// Recreating shows a case intact and consistent, never true. Nothing here gives a case a strength or a mark of trust,
// and nothing is ever sent to the team that published.
// It lives in the meaning scope, team-wide: what is imported is seen by every member. A project's rerun, with what it
// pairs, and a statement a project applies are that project's, and answer a call that may not see it as though they
// had never been made. So does a flag, to a call that sees no work of the team's citing what it is on (`Flag`).

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, FetchRefusal } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { Reviewing } from "@civicsmith/intake-review";
import type { DemandKindUnlisted, KnownDemand, RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PauseReader,
  PositionCode,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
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
import type { RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  FileStore,
  FilesUnavailable,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  AgainstBar,
  AppliedStatement,
  Axis,
  Bar,
  CreditLevel,
  FrozenStrength,
  LegTarget,
} from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint } from "@civicsmith/slice-bias";
import type { CaseDocument, FindingRole, LensStatement } from "@civicsmith/slice-case-document";
import type { AcceptedWork, CaseCalculation } from "@civicsmith/slice-case-facts";
import type { Manifest } from "@civicsmith/slice-case-judging";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { Operating } from "@civicsmith/slice-operations";
import type { DeletionGround, DocketEntry, EntryBody, EntryDay, OrderRef } from "@civicsmith/slice-public-docket";
import type {
  MatterStake,
  PublicFormatUnknown,
  PublicPageMalformed,
  PublicPageOther,
  PublicPageTooLarge,
  TeamIdentity,
} from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { AcceptedFindingReader, QuestionReading } from "@civicsmith/slice-question-reading";
import type { Behind, PauseNow } from "@civicsmith/slice-standing-acts";
import type {
  CalculationCheck,
  CaseCheck,
  FileMissing,
  FindingCheck,
  FindingResult,
  Lens,
  Missing,
  OpenRefused,
  Reweighing,
  StatementRef,
  Unconfirmed,
} from "@civicsmith/tool-case-checker";
import { acceptedFindings as acceptedFindingsImpl, acceptedWork as acceptedWorkImpl } from "./src/acceptances.ts";
import {
  acceptImported as acceptImportedImpl,
  addFile as addFileImpl,
  applyOwnStatement as applyOwnStatementImpl,
  bringings as bringingsImpl,
  checkAgain as checkAgainImpl,
  clearFlag as clearFlagImpl,
  completeWith as completeWithImpl,
  docketSeen as docketSeenImpl,
  docketWatch as docketWatchImpl,
  endRerun as endRerunImpl,
  expungeImported as expungeImportedImpl,
  fileMaterials as fileMaterialsImpl,
  finishFiles as finishFilesImpl,
  flagImported as flagImportedImpl,
  IMPORT_PACKAGE as IMPORT_PACKAGEImpl,
  importedCalculations as importedCalculationsImpl,
  importedCase as importedCaseImpl,
  importedCases as importedCasesImpl,
  importedCheck as importedCheckImpl,
  importedEdition as importedEditionImpl,
  importedEditions as importedEditionsImpl,
  importedFindings as importedFindingsImpl,
  importedGaps as importedGapsImpl,
  importedMaterials as importedMaterialsImpl,
  importFromAddress as importFromAddressImpl,
  importHistory as importHistoryImpl,
  keepAcceptance as keepAcceptanceImpl,
  openBringing as openBringingImpl,
  pairFinding as pairFindingImpl,
  putPiece as putPieceImpl,
  readDocketNow as readDocketNowImpl,
  readRerun as readRerunImpl,
  reruns as rerunsImpl,
  startRerun as startRerunImpl,
  stopBringing as stopBringingImpl,
  stopWatching as stopWatchingImpl,
  takeOffStatement as takeOffStatementImpl,
  takeUpBringing as takeUpBringingImpl,
  watchDocket as watchDocketImpl,
  weighImported as weighImportedImpl,
  withdrawAcceptance as withdrawAcceptanceImpl,
} from "./src/declare.ts";
import {
  armImports as armImportsImpl,
  importChangesAfter as importChangesAfterImpl,
  importsExpungedUnderHold as importsExpungedUnderHoldImpl,
  importsResting as importsRestingImpl,
  importsStandingBehind as importsStandingBehindImpl,
  registerProjects as registerProjectsImpl,
} from "./src/handle.ts";
import {
  BRINGING_ID as BRINGING_IDImpl,
  DOCKET_WATCH_ID as DOCKET_WATCH_IDImpl,
  IMPORT_ID as IMPORT_IDImpl,
  IMPORTED_EDITION_ID as IMPORTED_EDITION_IDImpl,
  RERUN_ID as RERUN_IDImpl,
} from "./src/ids.ts";
import {
  ACCEPTANCE_RAISED as ACCEPTANCE_RAISEDImpl,
  BRINGING_ENDED as BRINGING_ENDEDImpl,
  BRINGING_PAUSED as BRINGING_PAUSEDImpl,
  DOCKET_ENTRY as DOCKET_ENTRYImpl,
  DOCKET_UNREAD as DOCKET_UNREADImpl,
  DOCKET_WATCH_PAUSED as DOCKET_WATCH_PAUSEDImpl,
  IMPORT_ITEMS as IMPORT_ITEMSImpl,
} from "./src/items.ts";
import { IMPORT_LIMITS as IMPORT_LIMITSImpl, IMPORT_PAGE_MAX as IMPORT_PAGE_MAXImpl } from "./src/limits.ts";
import { IMPORT_READINGS as IMPORT_READINGSImpl } from "./src/readings.ts";
import { importedDocument as importedDocumentImpl } from "./src/reads.ts";
import { startImport as startImportImpl } from "./src/start.ts";

// ---- binding ----

/** What import declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Its tables hold what each edition is and what came of checking it, the acts of members on it, and what
 *  the publisher's docket was read to say; the files stand in a file store of their own. All are exported, each row of
 *  a project's rerun or applied statement marked with the project; what is being brought in, a paused check, a claim
 *  and where a docket was read to never are. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_PACKAGE: PackageDeclaration<MeaningScope> = IMPORT_PACKAGEImpl;
/** What import's rows name, for an export: each file of an imported case, by its digest. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_READINGS: OwnerReadings = IMPORT_READINGSImpl;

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
/** The id kind of one bringing in: prefix `BRING`, opaque. It is the act that directs the fetches made for it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const BRINGING_ID: IdKind<"BRING"> = BRINGING_IDImpl;
/** A bringing in's id. */
export type BringingId = Id<"BRING">;
/** The id kind of the watch of a publisher's docket: prefix `DWATCH`, opaque. It is the act that directs its reads. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const DOCKET_WATCH_ID: IdKind<"DWATCH"> = DOCKET_WATCH_IDImpl;
/** A docket watch's id. */
export type DocketWatchId = Id<"DWATCH">;
/** The id kind of a project's rerun of another team's case: prefix `RERUN`, opaque, so that no gap tells of a hidden
 *  project's. */
// canon:qgyxh3 — Rerun
// canon:dcw5xt — An id carries no count and is never issued again
export const RERUN_ID: IdKind<"RERUN"> = RERUN_IDImpl;
/** A rerun's id. */
export type RerunId = Id<"RERUN">;

/** Import's handle, given by the composition root to the packages that depend on it. */
export type Importing = Branded<object, "Importing">;

/** What import is given at startup: its store handle; the files of imported cases, which no other package is given; its
 *  holds on ops, the record, the scheduler and the catalog of items, bound with `IMPORT_ITEMS`; the handles of fetch,
 *  capture, gathering (which files a case's documents), review (a document the team holds), withholding (which tells
 *  what was expunged), file safety, provenance, operations, `slice/question-reading`, bias and the published record; the
 *  readers of the contribute capability, of active members, and of a caller's place in a project; the reader of this
 *  team's own slug, by which a case in its name is known; of the lawful demands its jurisdiction profiles list; and of
 *  the name of a bias statement's subject; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ImportStart = {
  readonly store: PackageStore;
  readonly files: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly operating: Operating;
  readonly reading: QuestionReading;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly position: PositionReader;
  readonly team: TeamReader;
  readonly demandKnown: KnownDemand;
  readonly subjectNamed: SubjectNamer;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Answers the name of the subject of one of this team's bias statements, as a case prints the subjects of its own, or
 *  `null` where the registry holds none that the call may see. Given by the composition root, from
 *  `substrate/entities`: an id names an entity in one team's copy alone, so two teams' statements are matched by it. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type SubjectNamer = (ctx: CallContext, subject: string) => string | null;

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What import registers with the scheduler. Each takes a claim, which expires by itself, before it creates anything;
 *  writes what completes a piece of work last; and leaves nothing that a second run would double. Where more is due
 *  than a batch, what has waited longer than one whole cadence of its own goes first, then what has waited longest. One
 *  with nothing to do wants no wake.
 *
 *  **What each costs a team.** `import-bring`: the requests one case takes, once: its page, the team's page, and its
 *  archives, each in as many requests as it is broken off, or its files one by one where an archive can't be had.
 *  `import-check`: no request; the work of checking the case once, and again when files are added or a member asks.
 *  `import-file`: no request; each document of the case is filed as a capture, and is then scanned and read as any
 *  other. `import-dockets`: for each watched case one request a day, one more for each further hundred entries, and one
 *  more where a new edition or an unknown key is to be verified. None asks an AI. A team that imports nothing pays
 *  nothing. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ImportConsumer =
  /** Fetches what a member asked to be brought in. It finishes what they asked for in their own session, so a pause of
   *  unattended fetching does not stop it. */
  | "import-bring"
  /** Checks each edition brought in, pausing and going on where it stood. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  | "import-check"
  /** Files the case's documents and observations with capture, where they are to be filed (`importedMaterials`); removes
   *  from here, by withholding's feed, those that were expunged there; and removes the files that nothing here names any
   *  longer. */
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  | "import-file"
  /** Reads the dockets that are watched. It wants no wake while unattended fetching is paused. */
  // canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
  | "import-dockets";

/** Takes what import is given; registers with the record `IMPORTED_EDITION_ID` as a kind of row, held from when the
 *  edition is, its expunging notwithstanding, and seen by every member and the assistant, so that a leg on one always
 *  resolves and a cascade starts from it; with
 *  fetch, and with provenance, what a bringing in and a docket watch cover, and that every member may see each; with
 *  `slice/question-reading` the reader of accepted findings (`acceptedFindings`); registers
 *  its consumers and its producer of items; provides every op below; and returns the handle, or refuses. A file store
 *  that is not of imported files is a defect and throws. Called once by the composition root, at startup, which then
 *  fills the slot of `registerProjects`.
 *
 *  Every op that looks admits a member's session and the assistant, which may read what is imported and says whose it
 *  is; every authored op, a session of a member who holds contribute, but for `stopWatching`, by which any member ends
 *  what is done in their own name; and no machine. No other class of caller is admitted to any. */
// canon:aj9ta0 — Every edge's target resolves
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:97q32s — A member authors every transition that binds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startImport: (
  start: ImportStart,
) => Outcome<
  Importing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startImportImpl;

// ---- shared by the ops ----

/** No imported case has the id. */
export type ImportUnknown = "import_unknown";
/** The case is imported, and not at that edition. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type EditionNotHeld = "edition_not_held";
/** The edition was held and is expunged; `importedCase` gives by whom, when and on what ground. */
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
/** What the act judges has changed since the member read it (`EditionSeen`): a file was added, the check came out
 *  otherwise, somebody accepted something, a flag the member may see was raised or cleared, or the publisher's docket
 *  brought something. Nothing is written: they read it again. A flag they may not see never causes it. */
// canon:343836 — A write over a stale base is never silently applied
export type EditionMoved = "edition_moved";
/** A text is blank or longer than its bound (`IMPORT_LIMITS`). It is never cut. */
export type TextMalformed = "text_malformed";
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

/** An edition as it stood when a member read it, opaque: given back with an act that judges it, so that nobody accepts
 *  what they were not shown. It is made for the member who read it, and takes in no flag that they may not see. */
// canon:343836 — A write over a stale base is never silently applied
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export type EditionSeen = Branded<string, "EditionSeen">;

// ---- bringing a case in ----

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

/** What a bringing in is for: an edition of a case, `again` where the member knows that it was expunged here and brings
 *  it in all the same; or files of one already held, archives and documents alike, that did not come or came altered,
 *  a sound copy taking the altered one's place, so that what did not wholly recreate may. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export type BringingFor =
  | { readonly for: "edition"; readonly into: BringInto; readonly again: boolean }
  | { readonly for: "missing"; readonly at: ImportedAsked };

/** The address named no page that a team's Civicsmith serves. */
export type NotAPublicPage = "not_a_public_page";
/** The publisher's copy has no such case, or no such edition. */
export type NotPublishedThere = "not_published_there";
/** A court order withholds it at the publisher's, so it can't be had from there. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type WithheldThere = "withheld_there";
/** A file is larger than may be taken in. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type FileOverLimit = "file_over_limit";
/** A member's files are more than one bringing in takes (`IMPORT_LIMITS.files`). It never ends one from an address. */
export type FilesOverLimit = "files_over_limit";

/** Why a bringing in ended with no edition kept. Everything it had brought is dropped. None but `edition_differs`,
 *  `case_disagrees`, `document_altered` and the checker's own says anything of the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type BringingFailure =
  /** What was given can't be opened as a case file, for the checker's reason; `opening` is its whole answer. */
  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  | OpenRefused["code"]
  /** The signed text given is not the one the manifest lists. The copy is damaged or was changed: no edition is kept of
   *  it, so that a sound copy finds its place free. */
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  | "document_altered"
  | NotAPublicPage
  | PublicFormatUnknown
  | PublicPageTooLarge
  | PublicPageMalformed
  | PublicPageOther
  | NotPublishedThere
  /** A court order withholds the edition, its signed text or its manifest at the publisher's, so it can't be read from
   *  there. A copy somebody holds already can still be brought in from its files. */
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  | WithheldThere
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
  | "not_published_by_us"
  | FileOverLimit
  | FilesOverLimit
  /** Nothing given is anything the edition lacks or holds altered. */
  | "nothing_missing"
  /** The files waited for did not come in `IMPORT_LIMITS.waitDays`. */
  | "files_never_came"
  /** The host could not be had, for the reason fetch gives, and trying again brought nothing. */
  | FetchRefusal["code"];

/** What a bringing in waits for: a host's own pace, or a source that gave no answer, to be tried again; the platform,
 *  which had no more requests or files to give just now; or a member, since the one it is done for has left the team or
 *  their browser was never read. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type BringingWaits = {
  readonly why: "host_pace" | "source_failed" | "requests_spent" | FilesUnavailable | "member_gone" | "browser_unread";
  readonly until: Instant | null;
};

/** One file sent, or being sent: its place among them, its stated name, size, and how many pieces have come. */
export type FileGiven = {
  readonly file: number;
  readonly name: string | null;
  readonly bytes: number;
  readonly piecesHeld: number;
};

/** A bringing in as it stands: its id; whose act it is and when; what for; the address it was asked from, `null` where
 *  only files were given; what it comes to be, once that is read, by the other team's slug, the case and the edition,
 *  with how much of its archives has come; the files being sent, none once it has ended, their names being kept no
 *  longer; and where it stands: waiting for its files; coming; being checked; done,
 *  with the edition, and whether that was new, held already, or had files added; stopped by a member; or ended with
 *  nothing, with why, what the checker answered where it could not open what was given, the digests of the signed text
 *  held and of the one given where those differ, or of the manifests where only those do, and the projects it fits
 *  where one is to be named. */
export type Bringing = {
  readonly bringing: BringingId;
  readonly by: Actor;
  readonly at: Instant;
  readonly what: BringingFor["for"];
  readonly from: string | null;
  readonly case: { readonly team: TeamSlug; readonly case: Id<"CASE">; readonly edition: number } | null;
  readonly files: readonly FileGiven[];
  readonly come: { readonly bytes: number; readonly of: number | null };
} & (
  | { readonly state: "taking_files"; readonly until: Instant }
  | { readonly state: "coming"; readonly waits: BringingWaits | null }
  | { readonly state: "checking"; readonly edition: ImportedRef }
  | { readonly state: "done"; readonly edition: ImportedRef; readonly held: "new" | "already" | "added" }
  | { readonly state: "stopped" }
  | {
      readonly state: "failed";
      readonly why: BringingFailure;
      readonly opening: OpenRefused | null;
      readonly held: Sha256Hex | null;
      readonly given: Sha256Hex | null;
      readonly fits: readonly ImportId[];
    }
);

/** No bringing in has the id. */
export type BringingUnknown = "bringing_unknown";
/** The bringing in is not where the act fits: it has ended, or takes no files. */
export type BringingStanding = "bringing_standing";
/** The address is one that a team's public pages never have, or it names no case. */
export type NoCaseThere = "no_case_there";

/** Takes the address of a case on its publisher's public pages, as a member copied it: the case's page, one edition's,
 *  its complete edition or its docket; which edition, or `null` for the one the address names, else the newest; where
 *  it goes; and whether it is brought in though it was expunged here; and begins to bring the case in, answering the
 *  bringing in, or the edition at once where all of it is held. One act does it: the rest follows with nobody waiting.
 *
 *  Everything is asked of that address's own host and of no other, a redirect off it being refused with where it led,
 *  as the act of this member, at the pace any host is given. The case's page says which archives there are; they are
 *  fetched, and where one is still being written, or can't be had, its files are, one by one, however many the manifest
 *  lists. A file that does not come stops nothing: the edition lacks it, and why is said (`NotCome`). The team's own
 *  page is read after the edition was published, for its keys. What the publisher's page says of itself, its name, its
 *  domain and its stake, is kept as that team's word, with when it was read.
 *
 *  A case file kept anywhere else is downloaded by the member and given as files. Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:z07vta — The member finds the case and imports it into its own read-only project
// canon:nzqapm — Import, recreation and acceptance
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const importFromAddress: Op<
  {
    readonly address: string;
    readonly edition: number | null;
    readonly into: BringInto;
    readonly again: boolean;
  },
  Bringing,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | AddressCode
  | NoCaseThere
  | ImportUnknown
  | FetchRefusal["code"],
  "authored"
> = importFromAddressImpl;

/** Takes what files are to be given for, and the address of the publisher's public page or `null`, and opens a bringing
 *  in that takes them. With no address, the one the signed case gives as its point of contact is asked for the team's
 *  keys and for what the team says of itself. Whoever made the file wrote that address, so keys found there do not show
 *  whose the case is, and the check says so (`PublisherShown`). Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const openBringing: Op<
  { readonly what: BringingFor; readonly publisher: string | null },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | EditionRefused,
  "authored"
> = openBringingImpl;

/** Takes a bringing in of the caller's own, a file's name and its size, and gives the file its place. A file is an
 *  archive of the case, or any one document of it, known by its bytes whatever it is called. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const addFile: Op<
  { readonly bringing: string; readonly name: string | null; readonly bytes: number },
  FileGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | BringingUnknown
  | BringingStanding
  | FileOverLimit
  | FilesOverLimit
  | FilesUnavailable,
  "authored"
> = addFileImpl;
/** The piece is not the next one, or not of its size. */
export type PieceMalformed = "piece_malformed";
/** Takes a bringing in of the caller's own, a file's place, a piece's place from 0 and its bytes, and keeps the piece.
 *  The piece last kept may be given again, and changes nothing. */
export const putPiece: Op<
  { readonly bringing: string; readonly file: number; readonly index: number; readonly bytes: Uint8Array },
  FileGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | BringingUnknown
  | BringingStanding
  | PieceMalformed
  | FilesUnavailable,
  "authored"
> = putPieceImpl;
/** A file is not whole. */
export type FilesIncomplete = "files_incomplete";
/** Takes a bringing in of the caller's own whose files have all come, and goes on with it, answering it. An archive
 *  that is missing does not stop it: the edition is held with what came, and says what it lacks. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const finishFiles: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding | FilesIncomplete,
  "authored"
> = finishFilesImpl;

/** No released document of that id is held that the whole team may see, or its bytes are none the edition lacks or
 *  holds altered. The cases answer alike, so that nothing is told of a document limited to a project. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type DocumentNotWanted = "document_not_wanted";
/** Takes an edition and a document the team holds, and adds that document's bytes to the edition where they are what it
 *  lacks, by their fingerprint: the original of something it names and does not carry, or a file that did not come or
 *  came altered. So a document the case tells where to find is captured by a member as any other is, and then completes
 *  the finding. The edition is checked again. Rung: reversible. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export const completeWith: Op<
  { readonly at: ImportedAsked; readonly document: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | DocumentNotWanted | FilesUnavailable,
  "authored"
> = completeWithImpl;

/** Takes a position (or `null`) and a limit, and answers the bringings in, newest first, everybody's. Those done,
 *  stopped or failed are left out once thirty days have passed. */
export const bringings: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<Bringing>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = bringingsImpl;
/** Takes a bringing in from an address that failed or waits, and tries it again now as this member's own act: whoever
 *  takes it up is from then on the member it is done for. What had come is kept while it waits. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeUpBringing: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
> = takeUpBringingImpl;
/** Takes a bringing in under way and stops it, dropping what it had brought. An edition held already stays. */
export const stopBringing: Op<
  { readonly bringing: string },
  { readonly stopped: true },
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
> = stopBringingImpl;

/** Takes an edition, and the address of the publisher's public page or `null` for the one asked before, and has it
 *  checked again from what is held: with the publisher's keys as that page lists them now, and by the checker this copy
 *  now runs. By it a member who knows the publisher's address shows whose the case is. What stands is shown until the
 *  new check ends. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const checkAgain: Op<
  { readonly at: ImportedAsked; readonly publisher: string | null },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | NotYetChecked | AddressCode,
  "authored"
> = checkAgainImpl;

// ---- what is held ----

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

/** How an edition stands with its publisher, as far as its pages were read here: whether they list this very signed
 *  text for this number, another one, or no such edition, `null` where that was never read; the newest edition known
 *  and whether this team holds it; the number of a newer one that they list and that neither its docket entry nor its
 *  signed text has shown here (`unverified`), or `null`, which moves nothing and is never left unsaid; the withdrawal
 *  that covers this one; the publisher's deletion of it, which takes nothing from the copy held here; and when the
 *  docket was last read whole, `null` where it never was, when nothing seen says only that nobody looked. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export type PublisherStanding = {
  readonly lists: "this_text" | "another_text" | "no_such_edition" | null;
  readonly newer: (PublisherMove & { readonly happened: "new_edition"; readonly held: boolean }) | null;
  readonly unverified: number | null;
  readonly withdrawn: (PublisherMove & { readonly happened: "withdrawn" }) | null;
  readonly deleted: (PublisherMove & { readonly happened: "deleted" }) | null;
  readonly readAt: Instant | null;
};

/** An edition as a list shows it: which, with its own id; whether it is shown to be that team's; the title its signed
 *  text gives; its signed text's and manifest's digests; who brought it in, when and from what address; how its
 *  findings came out; whether any is accepted, or flagged by an open flag that the call may see; and how it stands
 *  with its publisher. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export type EditionListed = ImportedRef & {
  readonly id: ImportedEditionId;
  readonly shown: PublisherShown;
  readonly title: string;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly broughtBy: Actor;
  readonly broughtAt: Instant;
  readonly from: string | null;
  readonly marks: MarkCounts;
  readonly accepted: boolean;
  readonly flagged: boolean;
  readonly publisher: PublisherStanding;
};

/** What is left of an expunged edition: its id and number; by whom, when and on what ground. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type EditionGone = WordsExpunged & { readonly id: ImportedEditionId; readonly edition: number };

/** An imported case as a list shows it: its id; the team it names as its publisher, by its slug, and the name its
 *  newest edition here was published under, which nobody signed; the other team's id of the case; its newest edition,
 *  `null` where every one was expunged; how many are held; those expunged; whether
 *  its docket is watched; and the other imported cases of the same team and case, brought in apart because they do not
 *  agree with this one, so that neither is taken for the only one. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type ImportedCase = {
  readonly imported: ImportId;
  readonly team: TeamSlug;
  readonly displayName: string | null;
  readonly case: Id<"CASE">;
  readonly newest: EditionListed | null;
  readonly editions: number;
  readonly expunged: readonly EditionGone[];
  readonly watched: boolean;
  readonly disagreesWith: readonly ImportId[];
};

/** Takes a position (or `null`) and a limit, and answers the imported cases, the one with the latest edition brought in
 *  first. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedCases: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<ImportedCase>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = importedCasesImpl;

/** Takes an imported case and answers it. */
export const importedCase: Op<{ readonly imported: string }, ImportedCase, ArgumentsMalformed | ImportUnknown, "look"> =
  importedCaseImpl;

/** Takes an imported case, a position (or `null`) and a limit, and answers its editions held, newest first. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedEditions: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<EditionListed>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = importedEditionsImpl;

/** Why a file the case lists is not here. None says anything against the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type NotCome =
  /** With the order. */
  | { readonly why: WithheldThere; readonly by: OrderRef }
  /** The publisher's host did not give it, for the reason fetch gives. */
  | { readonly why: FetchRefusal["code"] }
  /** It is larger than this copy takes in. */
  | { readonly why: FileOverLimit }
  /** It was in nothing a member sent. */
  | { readonly why: "not_sent" }
  /** It was expunged from here. */
  | { readonly why: "removed_here" };

/** The lists the check of an edition gives of the case as a whole, by the checker's names. */
export type CheckList = "signatures" | "differs" | "missing" | "otherCopies" | "restsOn";
/** One item of such a list, as the checker says it; one missing, with why it did not come where that is known. */
export type CheckItem =
  | {
      readonly [L in Exclude<CheckList, "missing">]: { readonly list: L; readonly is: CaseCheck[L][number] };
    }[Exclude<CheckList, "missing">]
  | { readonly list: "missing"; readonly is: Missing; readonly cause: NotCome | null };

/** An imported edition as its page shows it: as listed; what the publisher says of itself, or `null` where that was
 *  never read; how the check was run: by which checker, when, against keys read when, at what address and whether
 *  a member gave that or the case itself, with those of which it could not be told whether they were revoked, or why
 *  none were; and how long each list of the case as a whole is, which `importedCheck` reads; all `null` until it is
 *  checked; the source's bar, said to be that team's and never this one's; its lens; the flags on the edition as a
 *  whole that the call may see; whether it is being checked now; and how it stands, for an act that judges it.
 *
 *  The check shows the case intact and consistent, and never that it is true: `limit` says so, and its type does not
 *  let it be left out. */
// canon:renb8p — Recreating is not endorsing
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:5ph26k — A case has no strength of its own
// canon:nzqapm — Import, recreation and acceptance
export type EditionShown = EditionListed & {
  readonly says: PublisherSays | null;
  readonly check:
    | (Pick<CaseCheck, "checker" | "notJudged"> & {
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
      })
    | null;
  readonly sourceBar: CaseDocument["bar"];
  readonly sourceLens: CaseDocument["lens"];
  readonly flags: readonly Flag[];
  readonly checking: boolean;
  readonly limit: "recreating_is_not_endorsing";
  readonly seen: EditionSeen;
};

/** Takes an edition, or a case with `null` for its newest edition held, and answers it. */
// canon:renb8p — Recreating is not endorsing
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const importedEdition: Op<
  { readonly imported: string; readonly edition: number | null },
  EditionShown,
  ArgumentsMalformed | EditionRefused,
  "look"
> = importedEditionImpl;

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

/** An imported finding as it is shown: what a leg names; its key in the document; its claim and role; its strength as
 *  the edition published it, which nothing here changes, and `null` for one beneath, of which an edition publishes
 *  none; its mark; whether the edition is shown to be that team's; what the checker says of it, `null` until it is
 *  checked, its standing to the source's own bar among it; how many things it lacks or leaves unshown, of its own, of
 *  the case's and of what lies beneath it, which an acceptance must state, with the first of them, twenty at most
 *  (`importedGaps` reads all); its latest acceptance, withdrawn or not, or `null` where it was never accepted; and the
 *  flags on it that the call may see, open and cleared. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export type ImportedFinding = {
  readonly ref: ImportedFindingRef;
  readonly key: string;
  readonly role: FindingRole | "beneath";
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly mark: FindingMark;
  readonly shown: PublisherShown;
  readonly check: FindingCheck | null;
  readonly gaps: { readonly all: number; readonly first: readonly Gap[] };
  readonly acceptance: Acceptance | null;
  readonly flags: readonly Flag[];
};

/** Takes an edition, a position (or `null`) and a limit, and answers its findings and those they rest on, in the case's
 *  order. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const importedFindings: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedFinding>,
  ArgumentsMalformed | EditionRefused | PositionMalformed,
  "look"
> = importedFindingsImpl;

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
 *  shown to be the named team's (`fileMaterials`); `not_carried` by the case, which names it alone; `not_come`, with
 *  why; `differs`, since what came is not it; or `removed` from here by an expunging. It is opened, once file safety
 *  has released it, as any document is, and never through this package. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type ImportedMaterial = {
  readonly sha256: Sha256Hex;
  readonly title: string | null;
  readonly held:
    | { readonly state: "filed"; readonly document: InformationId }
    | { readonly state: "not_come"; readonly cause: NotCome }
    | { readonly state: "waits" | "held_back" | "not_carried" | "differs" | "removed" };
};
/** Takes an edition, a position (or `null`) and a limit, and answers what the case rests on. Each file that came whole
 *  is filed with capture once the edition is checked and `shown` to be that team's, as a document that arrived in an
 *  imported case, open to the whole team, with the letter its publishers gave it, B at most, and C where they gave
 *  none. Those of any other edition are filed by a member's act alone (`fileMaterials`), and so is what is left of one
 *  that a later check no longer shows to be that team's. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const importedMaterials: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedMaterial>,
  ArgumentsMalformed | EditionRefused | PositionMalformed,
  "look"
> = importedMaterialsImpl;

/** The edition's documents are filed, or being filed, already. */
export type FiledAlready = "filed_already";
/** Takes an edition not `shown` to be the named team's, or whose filing stopped as the member it was done for left, and
 *  a reason, and has its documents filed with capture all the same, in the caller's name. Each says in its provenance
 *  that whose the edition is was not shown. Rung: reasoned. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:bdshj6 — A package from another team proves integrity, not authorship
export const fileMaterials: Op<
  { readonly at: ImportedAsked; readonly reason: string },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | NotYetChecked | FiledAlready | TextMalformed,
  "authored"
> = fileMaterialsImpl;

/** What is held of an edition can't be read: its signed text is gone from the file store. */
export type TextLost = "text_lost";
/** Takes the handle, the call's context and an edition, and returns its case document and manifest, for the edge, which
 *  draws the case from the facts by the format's own page and never from bytes another team wrote. */
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedDocument: (
  importing: Importing,
  ctx: CallContext,
  at: ImportedRef,
) => Promise<
  Outcome<
    { readonly document: CaseDocument; readonly manifest: Manifest },
    EditionRefused | TextLost | FilesUnavailable
  >
> = importedDocumentImpl;

// ---- against this team's own bar, and under another lens ----

/** Whose bar and lens an imported case is set against: a project's, which the caller has joined; or, with `null`, the
 *  team's: its default bar and its own adopted statements. */
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type Under = string | null;

/** The bar set against, or that none is declared, or that it can't be told now. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
// canon:8ghvb1 — Undetermined is a first-class answer
export type OwnBar = { readonly bar: Bar | null } | { readonly bar: "undetermined" };

/** An application's id: opaque. */
export type ApplicationId = Branded<string, "ApplicationId">;
/** One application of a statement to a leg of an imported finding, by this team or a project: its id; where; the
 *  statement, by its id in the case's lens or in this side's own; what it does there, which only weakens; whether it
 *  bears now, or its statement is no longer in force on this side, when it is weighed as though not made, and said; and
 *  who applied it, when, and why. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type AppliedHere = {
  readonly application: ApplicationId;
  readonly finding: ImportedFindingId;
  readonly leg: number;
  readonly by: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly bears: "now" | StatementNotHeld;
  readonly appliedBy: Actor;
  readonly appliedAt: Instant;
  readonly reason: Words;
};

/** An imported edition weighed: under which lens; as the checker weighs it, by the document's keys, with its honest
 *  limit, the strength it gives one beneath being worked out and never one the edition published; each finding set
 *  against this side's own bar, as published and under the lens, beside the source's bar, which the checker's answer
 *  holds and which is never this side's; the statements of this side's own lens it was weighed under, with their lens's
 *  fingerprint, `null` where no statement is in force; which of the case's statements this side holds too; and what
 *  this side applied. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:9bwc6m — Every regrade report states its honest limit
// canon:jkcfra — How regrade and rerun work
export type Weighed = {
  readonly at: ImportedRef;
  readonly reweighing: Reweighing;
  readonly ownBar: OwnBar;
  readonly against: readonly {
    readonly finding: ImportedFindingId;
    readonly key: string;
    readonly published: AgainstBar | null;
    readonly under: AgainstBar | null;
  }[];
  readonly own: {
    readonly fingerprint: LensFingerprint | null;
    readonly statements: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
    readonly shared: readonly string[];
    readonly applied: readonly AppliedHere[];
  } | null;
};

/** This side's lens can't be computed now. It is never read as one with no statement. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type OwnLensUnreadable = "own_lens_unreadable";

/** Takes an edition, which lens (as published, bias removed, or this side's own) and whose bar and lens, and answers
 *  the case weighed so. Under its own lens, a statement of the case's stands where this side has one in force of the
 *  same kind, subject and text, and every other application of the case's is reversed; and this side's own statements
 *  bear where a member applied them. It reads the case document alone, changes nothing and is kept nowhere. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:jkcfra — How regrade and rerun work
// canon:jx2en8 — Regrade
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
export const weighImported: Op<
  { readonly at: ImportedAsked; readonly lens: Lens["is"]; readonly under: Under },
  Weighed,
  ArgumentsMalformed | EditionRefused | PositionCode | OwnLensUnreadable | TextLost | FilesUnavailable,
  "look"
> = weighImportedImpl;

/** The statement is not in force on this side, or not one the case prints that this side holds too. */
export type StatementNotHeld = "statement_not_held";
/** The finding has no such leg. */
export type LegNotThere = "leg_not_there";
/** Takes an edition, whose lens, a statement, a finding and its leg, what the statement does there and why, and applies
 *  it in this side's own weighing, answering the application. It is recorded with the leg and who applied it. A
 *  project's is applied by a member who has joined it, and seen only there; the team's by any contributing member. The
 *  imported case does not change. Rung: reasoned. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export const applyOwnStatement: Op<
  {
    readonly at: ImportedAsked;
    readonly under: Under;
    readonly finding: FindingAsked;
    readonly leg: number;
    readonly by: StatementRef;
    readonly effect: AppliedStatement["effect"];
    readonly reason: string;
  },
  AppliedHere,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | PositionCode
  | ImportedFindingUnknown
  | LegNotThere
  | StatementNotHeld
  | OwnLensUnreadable
  | TextMalformed,
  "authored"
> = applyOwnStatementImpl;

/** No application in force has the id, or it is of a project the call may not see; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ApplicationUnknown = "application_unknown";
/** Takes an application and a reason, and takes it off, whether or not its statement is still in force. Whoever might
 *  apply it may. Rung: reasoned. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
export const takeOffStatement: Op<
  { readonly application: string; readonly reason: string },
  { readonly application: ApplicationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ApplicationUnknown | TextMalformed,
  "authored"
> = takeOffStatementImpl;

// ---- accepting ----

/** An acceptance's id: one for each act, shared by the findings it accepted. */
export type AcceptanceId = Branded<string, "AcceptanceId">;
/** What a member states of the gaps in what they accept, unchecked: which, by name, and in their words what follows
 *  from it. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapStated = { readonly gaps: readonly string[]; readonly says: string };

/** An acceptance of a finding of one edition: whose act and when; their reason; what they say they checked, which stays
 *  inside the team; the gaps they or whoever kept it stated of this finding, each with what it was and the words, among
 *  them that the case is not shown to be the named team's; the gaps found since that nobody has stated; how they are
 *  credited where a case of this team's rests on it, as they chose at the act; and how it stands: in force; suspended,
 *  while a later check says that the finding did not recreate, or its edition is being checked again after that; or
 *  ended by a member's withdrawal, with whose, when and why.
 *
 *  A newer edition, or a withdrawal or a deletion by the publisher, ends nothing, nor does a gap found by a later
 *  check: it is raised (`raised`, `unstated`) until a member keeps the acceptance, with a reason and the gaps stated,
 *  or withdraws it. A newer edition is raised too once it is brought in beside this one, however it came; one brought in apart raises
 *  nothing. What the publisher takes back is raised no longer, by itself. Accepting makes no finding stronger or
 *  weaker. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:av8x9c — Accept
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:a51ta6 — Each team keeps its own accepted body of work
export type Acceptance = {
  readonly acceptance: AcceptanceId;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Words;
  readonly checked: Words;
  readonly gaps: readonly { readonly missing: readonly Gap["is"][]; readonly says: Words }[];
  readonly unstated: readonly Gap[];
  readonly credit: CreditLevel;
  readonly stands:
    | { readonly is: "in_force" }
    | { readonly is: "suspended"; readonly since: Instant }
    | { readonly is: "withdrawn"; readonly by: Actor; readonly at: Instant; readonly reason: Words };
  readonly raised: readonly PublisherMove[];
  readonly kept: readonly { readonly by: Actor; readonly at: Instant; readonly reason: Words }[];
};

/** A finding named did not recreate, and can't be accepted; the items name each. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type DidNotRecreate = "did_not_recreate";
/** The act does not state every gap a finding named has (`Gap`), whether it recreated in part or in full; the items
 *  name each finding. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapsUnstated = "gaps_unstated";
/** A finding named is none the edition published as its own, but one those rest on; it has no published strength, and
 *  no leg may take one from it. The items name each. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export type OnlyBeneath = "only_beneath";
/** No finding of the edition can be accepted as asked: each did not recreate, has a gap not stated, is only beneath
 *  one, or is accepted already. */
export type NothingAccepted = "nothing_accepted";

/** Why a finding of the edition was not accepted by an act: as its code says; or it was accepted already, or not asked
 *  for. */
export type LeftOut = DidNotRecreate | GapsUnstated | OnlyBeneath | "accepted_already" | "not_asked";
/** What an acceptance answers: how many findings it accepted, and how many of the edition's others were left for each
 *  reason; and which, `IMPORT_PAGE_MAX` of each at most, so that a case accepted whole never hides what was left out.
 *  `importedFindings` shows every one. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptanceGiven = {
  readonly counts: Readonly<Record<"accepted" | LeftOut, number>>;
  readonly accepted: readonly ImportedFindingRef[];
  readonly left: readonly {
    readonly finding: ImportedFindingRef;
    readonly why: LeftOut;
  }[];
  readonly seen: EditionSeen;
};

/** Takes an edition as the member read it; the findings to accept, or `all`; the gaps stated, for every finding that
 *  has what each names; what they checked, never blank; their reason; and how they are credited, chosen here and
 *  recorded with it; and accepts them for the team in one act. `all` takes every finding the edition published that
 *  recreated, in full or in part, and whose gaps are all stated, and answers which were left and why. A case not shown
 *  to be the team's it names is accepted only by a member who states that. It accepts this edition alone: a later one
 *  is another team's until somebody accepts it. An edition its publisher has withdrawn or deleted can be accepted, by a
 *  member who has read that it was. Rung: reasoned. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:f5vcfd — Accepting another team's case
// canon:av8x9c — Accept
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:e3ayvt — The member accepts what was recreated, with a reason
// canon:qc8z3p — Accept or reject another team's work into our body of work
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:ba6par — The partner team
export const acceptImported: Op<
  {
    readonly at: ImportedAsked;
    readonly seen: string;
    readonly findings: "all" | readonly FindingAsked[];
    readonly gaps: readonly GapStated[];
    readonly checked: string;
    readonly reason: string;
    readonly credit: CreditLevel;
  },
  AcceptanceGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | NotYetChecked
  | EditionMoved
  | ImportedFindingUnknown
  | DidNotRecreate
  | GapsUnstated
  | OnlyBeneath
  | NothingAccepted
  | TextMalformed,
  "authored"
> = acceptImportedImpl;

/** No acceptance of the finding is in force or suspended; the items name each. */
export type NotAccepted = "not_accepted";
/** Takes an edition, the findings or `all`, and a reason, and ends every acceptance of them, whoever gave it. It stays
 *  in the history. A leg that rests on one stays where it is, reads as undetermined, and those who rest on it are told
 *  by the change this writes in the same commit (`importChangesAfter`). Rung: reasoned. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:czthvc — Another team's case
export const withdrawAcceptance: Op<
  { readonly at: ImportedAsked; readonly findings: "all" | readonly FindingAsked[]; readonly reason: string },
  { readonly withdrawn: readonly ImportedFindingRef[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | ImportedFindingUnknown
  | NotAccepted
  | TextMalformed,
  "authored"
> = withdrawAcceptanceImpl;

/** Nothing stands raised on an acceptance of the edition, and no gap of one is unstated. */
export type NothingRaised = "nothing_raised";
/** Takes an edition as the member read it, the gaps found since, stated as at acceptance, and a reason, and keeps its
 *  acceptances after what their publisher did or a later check found, which is then no longer raised on them. Rung:
 *  reasoned. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const keepAcceptance: Op<
  {
    readonly at: ImportedAsked;
    readonly seen: string;
    readonly gaps: readonly GapStated[];
    readonly reason: string;
  },
  { readonly at: ImportedRef; readonly seen: EditionSeen },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | EditionMoved
  | NothingRaised
  | GapsUnstated
  | TextMalformed,
  "authored"
> = keepAcceptanceImpl;

// ---- flagging an issue ----

/** A flag's id. */
export type FlagId = Branded<string, "FlagId">;
/** A flag: a member's recorded evaluation that names a specific issue with an edition, or with one finding of it; who
 *  raised it and when; and who cleared it, when and why, or `null` while it is open. It is never a machine's, and stays
 *  inside the team, but for a case of this team's that rests on what it is on, which discloses it while it is open.
 *
 *  It is seen by the member who raised it, and by a call that may see work of this team's that cites the edition, and
 *  see there that it does. That is judged at each read, for a flag cleared as for one open. To any other call there is
 *  no such flag: no read, count, refusal or history says that one was left out. A flag names no project, so whoever
 *  sees one learns nothing of other work that cites the edition. */
// canon:ba6par — The partner team
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type Flag = {
  readonly flag: FlagId;
  readonly finding: ImportedFindingId | null;
  readonly issue: Words;
  readonly by: Actor;
  readonly at: Instant;
  readonly cleared: { readonly by: Actor; readonly at: Instant; readonly reason: Words } | null;
};
/** Takes an edition, one of its findings or `null` for the whole, and the issue in the member's words, and flags it. It
 *  stops nothing: what is flagged may be accepted and rested on, with the flag shown to those who may see it (`Flag`).
 *  Its answer doesn't say who they are, or whether any work cites the edition. Nothing tells the other team. Rung:
 *  reasoned. */
// canon:ba6par — The partner team
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:czthvc — Another team's case
export const flagImported: Op<
  { readonly at: ImportedAsked; readonly finding: FindingAsked | null; readonly issue: string },
  Flag,
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | ImportedFindingUnknown | TextMalformed,
  "authored"
> = flagImportedImpl;
/** No open flag that the call may see has the id. */
export type FlagNotOpen = "flag_not_open";
/** Takes an open flag and a reason, and clears it. Any contributing member who sees it may, and it stays in the history.
 *  Rung: reasoned. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export const clearFlag: Op<
  { readonly flag: string; readonly reason: string },
  Flag,
  ArgumentsMalformed | NotASession | CapabilityMissing | FlagNotOpen | TextMalformed,
  "authored"
> = clearFlagImpl;

/** One thing done to an imported case or found of it, for its history. No act of a project's is among them, and so none
 *  about an applied statement, its reason's expunging included: that is said where the statement is (`Weighed`). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportAct = { readonly at: Instant; readonly by: Actor | null; readonly edition: number | null } & (
  | { readonly did: "brought_in" | "files_added" | "document_added" | "asked_to_check_again" }
  | { readonly did: "checked"; readonly marks: MarkCounts }
  | {
      readonly did: "accepted" | "acceptance_withdrawn";
      readonly findings: readonly ImportedFindingId[];
      readonly reason: Words;
    }
  | { readonly did: "acceptance_kept" | "documents_filed"; readonly reason: Words }
  | { readonly did: "flagged" | "flag_cleared"; readonly flag: FlagId; readonly words: Words }
  | { readonly did: "watch_set" | "watch_ended" }
  | { readonly did: "publisher_moved"; readonly move: PublisherMove }
  | {
      readonly did: "expunged";
      readonly what: Exclude<ExpungedPlace["at"], "applied">;
      readonly ground: ExpungeGround["ground"];
    }
);
/** Takes an imported case, a position (or `null`) and a limit, and answers what was done to it, newest first.
 *  A flag raised, cleared or expunged that the call may not see is left out, and nothing says so. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:a51ta6 — Each team keeps its own accepted body of work
export const importHistory: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<ImportAct>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = importHistoryImpl;

// ---- watching the publisher's docket ----

/** How the key an entry or an edition was signed by stands. A key that is not listed is said wherever the entry is
 *  shown and never hides it, since leaving out a real withdrawal would read as silence. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type EntryKey =
  /** It signed an edition of this very case held here, whose signature holds and which is `shown` to be the team's
   *  (`PublisherShown`). No other edition gives a key any standing. */
  | "of_an_edition"
  /** The team's page listed it when it was asked, at an address a member gave. */
  | "listed"
  /** As `listed`, but at the address the case itself gives. */
  | AddressOfTheCase
  /** The page marks it as revoked. */
  | "revoked"
  /** It is neither listed nor of such an edition. */
  | "not_listed"
  /** The page could not be read. */
  | "not_told";

/** Why an entry of a docket is not taken for the publisher's, or has no effect. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type EntryFault =
  /** The text is not an entry of a format read here. */
  | "entry_malformed"
  /** The text is not the one its listed fingerprint is of, or is another case's or another number's. */
  | "entry_other"
  /** The signature does not hold over it. */
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  | "signature_fails"
  /** It does not name the entry before it as that is listed, so one was left out or altered. */
  | "chain_breaks"
  /** An entry of that number was read before with another text, which stands. */
  | "entry_replaced"
  /** It takes back an entry that is not there, or one that is never taken back: a withdrawal above all. What it names
   *  stands as it was. */
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  | "takes_back_nothing";

/** One entry of a watched docket as it was read: its number, day and kind as listed; when it was first read here; the
 *  key it says it is signed by, and that key's standing; and whether it is verified, with what it says; refused, with
 *  why; withheld at the publisher's by a court order, when it can be neither read nor verified, and says only that; or
 *  expunged here. One refused or withheld is judged again at each reading, and how a key stands is told by the last
 *  page of keys read and the last check. `takenBack` is a later entry that took it back, and is never set on one that
 *  can't be. What it says is that team's statement, never evidence. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:3f6drk — A docket entry never makes anything evidence
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type EntrySeen = {
  readonly entry: number;
  readonly date: EntryDay;
  readonly kind: EntryBody["kind"];
  readonly sha256: Sha256Hex;
  readonly seenAt: Instant;
  readonly takenBack: number | null;
  readonly signedBy: SshPublicKey;
  readonly key: EntryKey;
} & (
  | { readonly is: "verified"; readonly says: DocketEntry }
  | { readonly is: "refused"; readonly why: EntryFault }
  | { readonly is: "withheld"; readonly by: OrderRef }
  | ({ readonly is: "expunged" } & WordsExpunged)
);

/** What reaches the work that rests on an edition, and nothing else of a docket does. A new edition: its number, what
 *  it says changed, or `null` where only its signed text was read, and by what it was verified, its docket entry or its
 *  own signed text; and the entry that took it back since, or `null`, which undoes nothing of one its signed text
 *  shows. A withdrawal: of one edition or of every one through a number, and the reason published; it is never taken
 *  back. A deletion for cause: of one edition, from the publisher's own copy alone; its ground, an order of a court or
 *  material unlawful to hold; and the reason published. It is never taken back either, and this team's copy stays:
 *  where the ground is the material, whoever accepted or watches is told that, and a member may expunge the copy. With
 *  the entry's number, `null` where there was none; the key's standing; and when it was read here. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:47afa3 — A withdrawal is not a correction
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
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
      readonly happened: "deleted";
      readonly edition: number;
      readonly ground: DeletionGround["is"];
      readonly reason: Words;
    }
);

/** Why a docket could not be read: the host could not be had, for the reason fetch gives; or what it answered is not
 *  that docket. None is ever answered as nothing having changed. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketUnread =
  | FetchRefusal["code"]
  | NotAPublicPage
  | PublicFormatUnknown
  | PublicPageTooLarge
  | PublicPageMalformed
  | PublicPageOther
  | NotPublishedThere
  /** It lacks an entry that was read here before: an old copy, or one that something was taken out of. What was read
   *  stays, what is new in it is kept, and the reading is not whole. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | "entries_gone";

/** One reading of a docket: when, and whether it was read to its end, with how many entries were new, and the number of
 *  an edition it lists, newer than any held or announced, whose own page could not be had or does not show it, or
 *  `null`; or not, with why, the entries before that being kept, and when it is tried next, `null` where nothing tries
 *  it again by itself. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketRead = { readonly at: Instant } & (
  | { readonly outcome: "read"; readonly newEntries: number; readonly unverified: number | null }
  | { readonly outcome: "unread"; readonly why: DocketUnread; readonly next: Instant | null }
);

/** The watch of an imported case's docket: its id; the address of the publisher's copy it asks, and whether a member
 *  gave it or the case itself; the members who set it,
 *  each with when; the one it presents as, who is the first of them still on the team; whether it runs, or why not; its
 *  last reading and the last that was whole, `null` where there was none; and how the pause of unattended fetching
 *  stands. There is one for a case, however many set it, so the publisher is asked once. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type DocketWatch = {
  readonly watch: DocketWatchId;
  readonly imported: ImportId;
  readonly publisher: string;
  readonly givenBy: "member" | "case";
  readonly setBy: readonly { readonly member: Actor; readonly at: Instant }[];
  readonly behind: Behind;
  readonly runs: boolean;
  readonly why: "fetching_paused" | "pause_unread" | "member_gone" | "browser_unread" | null;
  readonly last: DocketRead | null;
  readonly lastWhole: Instant | null;
  readonly paused: PauseNow;
};

/** The case gives no address of its publisher's that can be asked, and none was given. */
export type PublisherUnknown = "publisher_unknown";
/** Takes an imported case and the address of its publisher's public page, or `null` for the one it came from, else the
 *  one its signed text gives, and sets a watch for this member, answering it. The docket is then read once a day, with
 *  no member there, as the act of a member who set it. An address differing from the watch's takes its place, for
 *  everyone: a team's copy may have moved. No case is watched unless a member asks. A watch whose members have all left
 *  is taken over by this act. Rung: reversible. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:sar4ax — The member watches the publisher's docket; a new edition or a withdrawal reaches everything that relies on it
// canon:7wqekr — Watch the publisher's docket for new editions and corrections
export const watchDocket: Op<
  { readonly imported: string; readonly publisher: string | null },
  DocketWatch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | AddressCode | PublisherUnknown,
  "authored"
> = watchDocketImpl;
/** The caller set no watch of the case, and it is watched by others or by nobody. */
export type NotWatching = "not_watching";
/** Takes an imported case and ends the caller's own watch of it, whatever they may do otherwise; the docket is read no
 *  longer once nobody watches. What was read stays. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export const stopWatching: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | NotASession | ImportUnknown | NotWatching,
  "authored"
> = stopWatchingImpl;
/** Takes an imported case, watched or not, and reads its publisher's docket now, as this member's own act, answering
 *  what came of it. A docket never watched is asked at the address the case came from, or its signed text gives. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export const readDocketNow: Op<
  { readonly imported: string },
  DocketRead,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | PublisherUnknown,
  "authored"
> = readDocketNowImpl;
/** Takes an imported case and answers its watch, or `null` where nobody watches it. */
export const docketWatch: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | ImportUnknown,
  "look"
> = docketWatchImpl;
/** Takes an imported case, a position (or `null`) and a limit, and answers every entry of its publisher's docket read
 *  here, oldest first, with the last reading, so that none listed is never read as none there. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export const docketSeen: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<EntrySeen> & { readonly last: DocketRead | null },
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = docketSeenImpl;

// ---- redoing the work under one's own lens ----

/** A project's rerun: an ordinary project of this team's that redoes an imported edition's work under its own lens; who
 *  declared it and when; and whether it was ended. */
// canon:qgyxh3 — Rerun
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
export type Rerun = {
  readonly rerun: RerunId;
  readonly project: Id<string>;
  readonly of: ImportedRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly ended: Instant | null;
};

/** The project is declared a rerun of that edition already. */
export type RerunDeclared = "rerun_declared";
/** No rerun has the id, or the call may not see its project; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RerunUnknown = "rerun_unknown";
/** The rerun was ended. */
export type RerunEnded = "rerun_ended";

/** Takes one of the team's own projects and an edition, and declares the project a redoing of that edition's work. An
 *  owner of the project does it. The work itself is the project's ordinary work, from its own reading of the evidence:
 *  nothing of the imported case is copied into it, no finding of it takes the source's grade, and a rerun is no
 *  acceptance. Rung: reversible. */
// canon:p8cfbw — A team receiving another's work reruns it under its own lens
// canon:qgyxh3 — Rerun
// canon:jkcfra — How regrade and rerun work
// canon:czthvc — Another team's case
export const startRerun: Op<
  { readonly project: string; readonly at: ImportedAsked },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | EditionRefused | RerunDeclared,
  "authored"
> = startRerunImpl;
/** Takes a rerun and ends it: it can still be read, and nothing more is paired. An owner of the project does it. */
export const endRerun: Op<
  { readonly rerun: string },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | RerunUnknown | RerunEnded,
  "authored"
> = endRerunImpl;

/** The question is not one the project draws on, or the call may not see it. */
export type QuestionNotDrawn = "question_not_drawn";
/** Takes a rerun, one of the edition's findings, one of the project's own questions, and whether they are paired, and
 *  records that a member says the two answer the same claim, or no longer says so. Any participant who has joined and
 *  holds contribute may. A finding may be paired with several, and a question too. A pairing never enters anyone's
 *  strength. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
export const pairFinding: Op<
  { readonly rerun: string; readonly finding: FindingAsked; readonly question: string; readonly paired: boolean },
  { readonly rerun: RerunId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | RerunUnknown
  | RerunEnded
  | ImportedFindingUnknown
  | QuestionNotDrawn,
  "authored"
> = pairFindingImpl;

/** How the statements of the two lenses differ, matched by kind, subject and text: those only the source printed; those
 *  only the project has in force; and those both hold; or that the project's lens can't be computed now. */
// canon:jkcfra — How regrade and rerun work
export type LensesCompared =
  | {
      readonly onlySource: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
      readonly onlyOwn: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
      readonly both: readonly Pick<LensStatement, "kind" | "subject" | "text">[];
    }
  | OwnLensUnreadable;

/** One finding of the source beside one of the project's own that answers the same claim: the question, its claim, or
 *  `null` where it is not concluded, and its strength as the project reads it, or that it can't be told; who paired
 *  them and when; on which axes the two strengths part, or that this can't be told because one is not graded there; and
 *  on which they part still once the source's finding is weighed under the project's lens. Where the last is empty the
 *  difference is one of lens; where it is not, the two differ in evidence or analysis, which is a question of whether
 *  the work can be reproduced and not one of judgment. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:ba6par — The partner team
export type Paired = {
  readonly question: QuestionId;
  readonly claim: string | null;
  readonly own: FrozenStrength | "undetermined";
  readonly by: Actor;
  readonly at: Instant;
  readonly parts: readonly Axis[] | "undetermined";
  readonly partsBeyondLens: readonly Axis[] | "undetermined";
};

/** One finding of the source in a rerun: what it is; its strength as published, `null` for one beneath, and weighed
 *  under the project's lens; the statements that made that difference; and what the project paired with it, empty where
 *  nobody has yet. */
// canon:jkcfra — How regrade and rerun work
export type RerunFinding = {
  readonly finding: ImportedFindingRef;
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly underOwnLens: FrozenStrength | "undetermined";
  readonly made: Reweighing["findings"][number]["made"];
  readonly paired: readonly Paired[];
};

/** Takes a rerun, a position (or `null`) and a limit, and answers the two pieces of work side by side: the lenses
 *  compared, and each finding of the edition in the case's order. That a difference is one of lens is worked out from
 *  the printed statements, the project's own and the members' pairings, and is no cause the system found; `limit` says
 *  what weighing again can't do. It is answered to a call that sees the project in full. One of an
 *  edition since expunged stays listed (`reruns`), and has nothing left to be set beside. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
// canon:9bwc6m — Every regrade report states its honest limit
export const readRerun: Op<
  { readonly rerun: string; readonly after: string | null; readonly limit: number },
  ImportPage<RerunFinding> & {
    readonly rerun: Rerun;
    readonly lenses: LensesCompared;
    readonly limit: Reweighing["limit"];
  },
  ArgumentsMalformed | RerunUnknown | EditionExpunged | PositionMalformed | TextLost | FilesUnavailable,
  "look"
> = readRerunImpl;

/** Takes a project, or `null` for every one, an edition, or `null` for any, a position (or `null`) and a limit, and
 *  answers the reruns of projects the call sees in full. It says nothing of any other. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const reruns: Op<
  {
    readonly project: string | null;
    readonly of: ImportedAsked | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ImportPage<Rerun>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = rerunsImpl;

// ---- removing what may not be held ----

/** What of an imported case is expunged: an edition, whole; what a member wrote here: an acceptance's words, a flag's
 *  issue and the reason it was cleared with (the words of an acceptance are those of the act that gave it, and of those
 *  that kept or withdrew it), or the reason of an applied statement, by its id; or what its publisher said beside its
 *  editions: an entry of its docket, by number, with every move drawn from it, or what its page says of itself. One
 *  document of the case is expunged where it is filed (`intake/withholding`): from then on it is answered here as removed,
 *  and its file and its text are gone from here a moment after, from every edition of every case that holds them, by a
 *  consumer, since no commit spans that package's scope and this one's. No edition brings them in again, and one that
 *  comes later says that it lacks them for that (`NotCome`), but where a member gives the file itself, for that edition
 *  (`BringingFor`, `completeWith`). Where it was confidential and a litigation hold was placed in between, they wait
 *  for its release. The edition then lacks it and is checked again, which says so, and an acceptance given before
 *  stands, that gap being raised on it. One not filed goes with its edition. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type ExpungedPlace =
  | { readonly at: "edition" }
  | { readonly at: "acceptance"; readonly acceptance: string }
  | { readonly at: "flag"; readonly flag: string }
  | { readonly at: "applied"; readonly application: string }
  | { readonly at: "docket_entry"; readonly entry: number }
  | { readonly at: "publisher_says" };

/** Nothing is held at the place named, or it is of a project, or is a flag, that the call may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type NothingThere = "nothing_there";
/** Takes an imported case and its edition, `null` for what its publisher said beside its editions; what goes; the
 *  ground and a reason, and removes it for good, leaving that it was done, by whom, when and on what ground. A signed
 *  text can't be cut and stay what was signed, so where the text itself holds what may not be held the edition goes
 *  whole: its text, its files, its check and every word written on it; its acceptances end, and those who rest on it
 *  are told (`importChangesAfter`). Its number and id stay with the tombstone, every read of it answers that it was
 *  expunged, and it is brought in again only by a member who says so. Words the publisher still serves are not kept
 *  again when they are next read. The documents filed from it are the team's own captures: those that remain are
 *  answered, for the member to expunge. Editions beside it stay, and the case's watch. Under a litigation hold the
 *  confidential ground waits and the other three go on. No published edition of this team's changes. Rung: terminal; it
 *  can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:tnxf4b — The removal of cited material is never silent
export const expungeImported: Op<
  {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: ExpungedPlace;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
  { readonly expunged: ExpungedPlace["at"]; readonly stillFiled: readonly InformationId[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeImportedImpl;

/** A position in one of the feeds below. Positions only increase. */
export type ImportFeedPosition = Branded<number, "ImportFeedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made here
 *  while a litigation hold covered the case, or could not be asked, in order, for the package that keeps the holds: a
 *  document gone from an edition here since it was expunged where it is filed is among them. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const importsExpungedUnderHold: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ImportFeedPosition;
    readonly at: { readonly imported: ImportId; readonly edition: number | null };
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly when: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ImportFeedPosition | null;
} = importsExpungedUnderHoldImpl;

// ---- the slot a higher package fills ----

/** What one of a project's own questions comes to as the project reads it, under its own lens: its claim, `null` where
 *  the project has not concluded it; and its strength. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type OwnReading = { readonly claim: string | null; readonly strength: FrozenStrength };
/** What the package that keeps projects offers: `bar`, a project's declared bar, or with `null` the team's default,
 *  `null` where there is none and `undetermined` where it can't be told; and `reading`, a question as a project reads
 *  it, or `null` where the project does not draw on it. Each is asked under the call's context, of a project the caller
 *  was judged to see. */
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export type ProjectsReader = {
  readonly bar: (ctx: CallContext, project: Id<string> | null) => Bar | null | "undetermined";
  readonly reading: (ctx: CallContext, project: Id<string>, question: QuestionId) => Promise<OwnReading | null>;
};
/** A reader is already registered. */
export type ProjectsRegistered = "projects_registered";
/** Takes the handle and the reader `slice/projects` offers, and registers it; there is one. Until it is, every bar of
 *  this team's is undetermined, and no question can be paired. */
// canon:962bct — An imported finding is shown against the importing team's own bar
export const registerProjects: (importing: Importing, reader: ProjectsReader) => Outcome<true, ProjectsRegistered> =
  registerProjectsImpl;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader of accepted findings that `startImport` registers with
 *  `slice/question-reading`: in force only while an acceptance of that very edition is, and it is not suspended or its edition expunged; since when it
 *  stands so, or stands no longer; with the strength the edition published for it, which every finding accepted has,
 *  never what a lens or this team's bar makes of it. It answers `null` where none was ever accepted, and for what it
 *  can't read. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const acceptedFindings: (importing: Importing) => AcceptedFindingReader = acceptedFindingsImpl;

/** What a case of this team's states of another team's finding it rests on, but for two things its preparer adds: how
 *  the member who accepted appears, by the level they chose, and what is missing in the case's own words. `missing` is
 *  what the finding lacks, and `caveats` what the check does not show of it, that it is that team's at all among them;
 *  each has the member's words, or `null` where a later check found it and nobody has stated it yet, when the case
 *  waits for that. With it, whether the edition is shown to be that team's, which whatever rests on it discloses; the
 *  publisher's identity and declared stake as last read, `null` where they never were, which anything resting on the
 *  finding names. `openIssues` is every flag open on the edition as a whole or on the finding that the call may see:
 *  none is left out for whoever sees the work that rests on the finding, so a case discloses each. What the member said
 *  they checked is not here: it stays inside the team. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:ba6par — The partner team
export type AcceptedWorkFacts = Omit<
  AcceptedWork,
  "shownTheirs" | "accepted" | "missing" | "unconfirmed" | "openIssues"
> & {
  readonly shown: PublisherShown;
  readonly missing: readonly { readonly is: Exclude<Gap["is"], Caveat>; readonly says: Words | null }[];
  readonly caveats: readonly { readonly is: Caveat; readonly says: Words | null }[];
  readonly accepted: {
    readonly by: Actor;
    readonly credit: CreditLevel;
    readonly at: Instant;
    readonly reason: Words;
  };
  readonly openIssues: readonly { readonly flag: FlagId; readonly issue: Words }[];
  readonly raised: readonly PublisherMove[];
  readonly says: PublisherSays | null;
};
/** Takes the handle, the call's context and what a leg names, and returns what a case or an action resting on it says
 *  of it; or refuses where no acceptance of it is in force. It waits, since who sees a flag turns on what the call may see
 *  of `slice/inquiry`'s questions. For the packages that prepare cases, determine and act. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const acceptedWork: (
  importing: Importing,
  ctx: CallContext,
  of: ImportedFindingRef,
) => Promise<Outcome<AcceptedWorkFacts, NotAccepted>> = acceptedWorkImpl;

/** One thing that happened to an imported edition that work resting on it must hear of: its publisher moved, or took
 *  back a new edition it had announced, the move being told again with the entry that did; what a finding came to, what
 *  it lacks, or whether it is shown to be that team's, by a later check; an acceptance given, withdrawn, suspended or
 *  in force again; a flag raised or cleared; or the edition expunged. `edition` is the id a leg names, and `findings`
 *  are those it concerns, `null` for all. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
export type ImportChange = {
  readonly position: ImportFeedPosition;
  readonly at: ImportedRef;
  readonly edition: ImportedEditionId;
  readonly when: Instant;
  readonly findings: readonly ImportedFindingId[] | null;
} & (
  | { readonly happened: "publisher_moved"; readonly move: PublisherMove }
  | {
      readonly happened:
        | "result_moved"
        | "accepted"
        | "acceptance_withdrawn"
        | "acceptance_suspended"
        | "acceptance_resumed"
        | "acceptance_kept"
        | "flagged"
        | "flag_cleared"
        | "expunged";
    }
);
/** Takes the handle, a position (or `null` for the start) and a limit, and returns what happened after it, in order,
 *  each written in the commit it tells of. Nothing here calls up: `slice/understanding` raises for re-evaluation, by
 *  it, what rests on an edition, telling the members whose work that is, and a held check that covered an acceptance or
 *  a flag is void by it. In the same commit as a move, this package also sets off the record's cascade, by the cause
 *  `upstream_retraction`, from each edition it reaches: those a withdrawal names, the one a deletion names, or every one
 *  older than a new edition; so no question resting on another is flagged. An acceptance withdrawn or suspended, a gap found and an
 *  expunging are no cause of a cascade: this feed alone tells of them. Internal: it applies no sight, so whoever reads
 *  it tells of a flag only those who may see it (`Flag`). */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:aef3q8 — What sets off a cascade
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const importChangesAfter: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => { readonly items: readonly ImportChange[]; readonly next: ImportFeedPosition | null } = importChangesAfterImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the watches that
 *  nobody else set, and what they are bringing in. The root joins it with those of the other packages. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const importsStandingBehind: (importing: Importing) => PauseReader = importsStandingBehindImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the imported editions that have one of them among what their case rests on, which
 *  every member sees. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const importsResting: (importing: Importing) => RestingReader = importsRestingImpl;

/** Takes the handle, and wakes the alarm for what is due here, answering when. The edge calls it after an act that
 *  began or went on with a bringing in, so that it starts at once. */
export const armImports: (importing: Importing) => Promise<Instant | null> = armImportsImpl;

// ---- what members are told ----

/** What an item about a bringing in says. */
export type BringingEndedCode =
  /** The case is in, and every finding recreated. */
  | "all_recreated"
  /** It is in, and some findings recreated only in part. */
  | "some_in_part"
  /** It is in, and some findings did not recreate. */
  | "some_did_not"
  /** What the edition lacked was added, and it was checked again. */
  | "files_added"
  /** It waits for this member: their browser was never read. */
  | "waits_for_member"
  /** It ended with nothing kept. */
  | "nothing_brought"
  /** It was in this team's name, and this team published no such case. */
  | "in_our_name";
/** What an item about a bringing in whose member left says: that it waits for another to take it up. */
export type BringingPausedCode = "bringing_paused";
/** What an item about a docket's entries says: the kind of a new entry (`entry_` and the kind), or: */
export type DocketEntryCode =
  | `entry_${EntryBody["kind"]}`
  /** the entry was refused; */
  | "entry_refused"
  /** a court order withholds it at the publisher's; */
  | "entry_withheld"
  /** these were there when the watch was first read, told together. */
  | "entries_there_already";
/** What an item about an acceptance says. */
export type AcceptanceRaisedCode =
  /** Its publisher has a newer edition. */
  | "newer_edition"
  /** Its publisher withdrew it. */
  | "withdrawn_by_publisher"
  /** Its publisher deleted it, by a court's order or because its material is unlawful to hold: the item says which. */
  | "deleted_by_publisher"
  /** Any of these, by a key the publisher's page does not list. */
  | "key_not_listed"
  /** A later check says a finding accepted did not recreate. */
  | "no_longer_recreates"
  /** A later check found a gap nobody has stated. */
  | "gap_not_stated";
/** What an item about a watch whose members have all left says: that it waits for another to take it over. */
export type WatchPausedCode = "watch_paused";
/** What an item about a docket that isn't read says. */
export type DocketUnreadCode =
  /** The host did not answer, or not in time. */
  | "docket_unread"
  /** The host answers and has no such case there, or the address is gone. */
  | "address_gone"
  /** What it answered is not that docket, or not one this copy reads. */
  | "page_not_read"
  /** The docket lacks entries that were read before. */
  | "docket_shorter"
  /** The browser of the member it presents as was never read. */
  | "browser_unread";

/** A case a member asked for is in and checked, or could not be brought in: a Noticed item told to that member alone.
 *  It offers `importedEdition`, or `takeUpBringing`. */
export const BRINGING_ENDED: ItemKind<BringingEndedCode> = BRINGING_ENDEDImpl;
/** The member a bringing in is done for has left: a To-do for nobody yet. It leaves by `takeUpBringing` or
 *  `stopBringing`, or by itself once they are back or it has ended. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const BRINGING_PAUSED: ItemKind<BringingPausedCode> = BRINGING_PAUSEDImpl;
/** An entry came on a watched docket: a Noticed item told to the members who set the watch, and to nobody else, once
 *  for each entry of whatever kind that came since it was set. Those its first reading found there are told in one item
 *  together, whatever their number. It says what the publisher states, as theirs. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:3f6drk — A docket entry never makes anything evidence
export const DOCKET_ENTRY: ItemKind<DocketEntryCode> = DOCKET_ENTRYImpl;
/** What was accepted moved: a To-do for each edition with an acceptance standing on which something is raised,
 *  addressed to the members who accepted, and to nobody yet once they have left. It says how many of the team's
 *  questions that the reader may see rest on it. It leaves by `keepAcceptance` or `withdrawAcceptance`; by itself once
 *  nothing is raised any longer, the publisher having taken it back or a later check having closed the gap; one that a
 *  later check suspended, by the second act alone or once its finding recreates again. It offers `importFromAddress`
 *  for the newer edition. The members whose own work rests on it are told by `slice/understanding`. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const ACCEPTANCE_RAISED: ItemKind<AcceptanceRaisedCode> = ACCEPTANCE_RAISEDImpl;
/** Every member who set a watch has left: a To-do for nobody yet. It leaves by `watchDocket`, or by itself once one of
 *  them is back. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const DOCKET_WATCH_PAUSED: ItemKind<WatchPausedCode> = DOCKET_WATCH_PAUSEDImpl;
/** A watched docket could not be read for more than two days together: a Status item told to the members who set the
 *  watch. It offers `readDocketNow` and `watchDocket`, by which the address is changed. None is raised while fetching
 *  is paused. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const DOCKET_UNREAD: ItemKind<DocketUnreadCode> = DOCKET_UNREADImpl;

/** The kinds of item import puts before members, for the composition root to bind to the catalog. */
export const IMPORT_ITEMS: readonly [
  typeof BRINGING_ENDED,
  typeof BRINGING_PAUSED,
  typeof DOCKET_ENTRY,
  typeof ACCEPTANCE_RAISED,
  typeof DOCKET_WATCH_PAUSED,
  typeof DOCKET_UNREAD,
] = IMPORT_ITEMSImpl;
