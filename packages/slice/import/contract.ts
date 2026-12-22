// The contract of `slice/import`: another team's published case brought into this team's record. A member brings a case
// file in, from the publisher's own page or from files they hold; it is kept, read-only, as that team's work; the one
// open checker recreates each finding from it; and the team sees each finding against its own bar and under its own
// lens. A member may then accept what recreated, by a reasoned act, so that the team's own questions may rest on it,
// flag an issue on it, watch the publisher's docket, and set a project's own redoing of the work beside it.
// Recreating shows a case intact and consistent, never true. Nothing here gives a case a strength or a mark of trust,
// and nothing is ever sent to the team that published.
// It lives in the meaning scope, team-wide: what is imported is seen by every member. A project's rerun, with what it
// pairs, and a statement a project applies are that project's, and answer a call that may not see it as though they
// had never been made.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, FetchRefusal } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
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
import type { RecordHold } from "@civicsmith/kernel-record";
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
import type {
  AcceptedWork,
  CaseCalculation,
  CaseDocument,
  FindingRole,
  LensStatement,
  Manifest,
} from "@civicsmith/slice-case-document";
import type { AcceptedFindingReader, Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { Behind, Operating, PauseNow } from "@civicsmith/slice-operations";
import type { MatterStake, PublicPageMalformed, TeamIdentity } from "@civicsmith/slice-public-read";
import type { DocketEntry, EntryBody, EntryDay, OrderRef, Publication } from "@civicsmith/slice-publication";
import type {
  CalculationCheck,
  CaseCheck,
  FindingCheck,
  FindingResult,
  Lens,
  OpenRefused,
  Reweighing,
  StatementRef,
} from "@civicsmith/tool-case-checker";

// ---- binding ----

/** What import declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Its tables hold what each edition is and what came of checking it, the acts of members on it, and what
 *  the publisher's docket was read to say; the files stand in a file store of their own. All are exported, each row of
 *  a project's rerun or applied statement marked with the project; what is being brought in, a paused check, a claim
 *  and where a docket was read to never are. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const IMPORT_PACKAGE: PackageDeclaration<MeaningScope>;
/** What import's rows name, for an export: each file of an imported case, by its digest. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const IMPORT_READINGS: OwnerReadings;

/** The id kind of an imported case: prefix `IMPT`, opaque and with no slug. It names the read-only project the case is
 *  brought into, which holds every edition of it brought in, side by side. It is no project of `kernel/authority`'s: it
 *  has no owner and no participant, no act of any package makes anything in it, and so it is read-only by what it is. A
 *  leg on a finding of it names it (`LegTarget`, `imported_finding`). */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:dcw5xt — An id carries no count and is never issued again
export declare const IMPORT_ID: IdKind<"IMPT">;
/** An imported case's id. */
export type ImportId = Id<"IMPT">;
/** The id kind of one bringing in: prefix `BRING`, opaque. It is the act that directs the fetches made for it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export declare const BRINGING_ID: IdKind<"BRING">;
/** A bringing in's id. */
export type BringingId = Id<"BRING">;
/** The id kind of the watch of a publisher's docket: prefix `DWATCH`, opaque. It is the act that directs its reads. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export declare const DOCKET_WATCH_ID: IdKind<"DWATCH">;
/** A docket watch's id. */
export type DocketWatchId = Id<"DWATCH">;
/** The id kind of a project's rerun of another team's case: prefix `RERUN`, opaque, so that no gap tells of a hidden
 *  project's. */
// canon:qgyxh3 — Rerun
// canon:dcw5xt — An id carries no count and is never issued again
export declare const RERUN_ID: IdKind<"RERUN">;
/** A rerun's id. */
export type RerunId = Id<"RERUN">;

/** Import's handle, given by the composition root to the packages that depend on it. */
export type Importing = Branded<object, "Importing">;

/** What import is given at startup: its store handle; the files of imported cases, which no other package is given; its
 *  holds on ops, the record, the scheduler and the catalog of items, bound with `IMPORT_ITEMS`; the handles of fetch,
 *  capture, file safety, provenance, operations, inquiry, bias and the published record; the readers of the contribute
 *  capability, of active members, and of a caller's and a member's place in a project; the clock and the randomness. */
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
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly operating: Operating;
  readonly inquiries: Inquiries;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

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
  /** Files the case's documents and observations with capture. */
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  | "import-file"
  /** Reads the dockets that are watched. It wants no wake while unattended fetching is paused. */
  // canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
  | "import-dockets";

/** Takes what import is given; registers with the record `IMPORT_ID` as a kind of row, held once an edition of the case
 *  is and seen by every member and the assistant, so that a leg on one resolves and a cascade starts from it; with
 *  fetch, and with provenance, what a bringing in and a docket watch cover, and that every member may see each; with
 *  inquiry the reader of accepted findings (`acceptedFindings`); with capture the forgetter of a document; registers
 *  its consumers and its producer of items; provides every op below; and returns the handle, or refuses. A file store
 *  that is not of imported files is a defect and throws. Called once by the composition root, at startup, which then
 *  fills the slot of `registerProjects`.
 *
 *  Every op that looks admits a member's session and the assistant, which may read what is imported and says whose it
 *  is; every authored op, a session of a member who holds contribute, and no machine. No other class of caller is
 *  admitted to any. */
// canon:aj9ta0 — Every edge's target resolves
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:97q32s — A member authors every transition that binds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const startImport: (
  start: ImportStart,
) => Outcome<
  Importing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly code?: string }
>;

// ---- shared by the ops ----

/** No imported case has the id. */
export type ImportUnknown = "import_unknown";
/** The case is imported, and not at that edition. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type EditionNotHeld = "edition_not_held";
/** The edition has no such finding; the detail's items name each. */
export type ImportedFindingUnknown = "imported_finding_unknown";
/** The edition is not checked yet, or is being checked again; what the act asks for waits for that. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export type NotYetChecked = "not_yet_checked";
/** What the act judges has changed since the member read it (`EditionSeen`): a file was added, the check came out
 *  otherwise, somebody accepted or flagged something, or the publisher's docket brought something. Nothing is written:
 *  they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type EditionMoved = "edition_moved";
/** A text is blank or longer than its bound (`IMPORT_LIMITS`). It is never cut. */
export type TextMalformed = "text_malformed";
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const IMPORT_PAGE_MAX: 200;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` at the end. */
export type ImportPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The bounds of what is brought in and written: the size of each piece of a file sent, but its last; the most files
 *  one bringing in takes; the largest file the check holds whole, a larger one that it would need so being said not to
 *  have been checked here; the longest reason, account of what was checked, gap or issue, in characters; and how many
 *  days a bringing in that waits for its files is kept with nothing new. A file is held to the published limits of an
 *  archive, or of its own kind, as an upload is (`CAPTURE_LIMITS`), and what a case holds to `CASE_LIMITS`. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export declare const IMPORT_LIMITS: {
  readonly pieceBytes: 8_388_608;
  readonly files: 1_000;
  readonly heldBytes: 33_554_432;
  readonly textChars: 2_000;
  readonly waitDays: 7;
};

/** One edition of an imported case. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type ImportedRef = { readonly imported: ImportId; readonly edition: number };
/** An edition as an op is given it, unchecked. */
export type ImportedAsked = { readonly imported: string; readonly edition: number };
/** One finding of an imported edition, by the other team's own id of its question, kept as they wrote it. It is what a
 *  leg names. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type ImportedFindingRef = Extract<LegTarget, { readonly kind: "imported_finding" }>;

/** An edition as it stood when a member read it, opaque: given back with an act that judges it, so that nobody accepts
 *  what they were not shown. */
// canon:343836 — A write over a stale base is never silently applied
export type EditionSeen = Branded<string, "EditionSeen">;

// ---- bringing a case in ----

/** Where an edition goes that is not held yet: `beside`, the project that holds the case already, or a new one where
 *  none does; `apart`, a new one whatever is held; or into the one named. It goes beside only where it agrees with what
 *  is there: it is of the same team and case; no edition of its number is held there; and where the edition before it
 *  or after it is held, the later of the two states the earlier one's signed text. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export type BringInto = "beside" | "apart" | { readonly into: string };

/** What a bringing in is for: an edition of a case; or more of the files of one already held, archives and documents
 *  alike, so that what recreated in part may recreate. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export type BringingFor =
  { readonly for: "edition"; readonly into: BringInto } | { readonly for: "missing"; readonly at: ImportedAsked };

/** Why a bringing in ended with no edition kept. Everything it had brought is dropped. None but `edition_differs`,
 *  `case_disagrees` and the checker's own says anything of the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type BringingFailure =
  /** What was given can't be opened as a case file, for the checker's reason; `opening` is its whole answer. */
  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  | OpenRefused["code"]
  /** The address named no page that a team's Civicsmith serves, or the page was of a format not read here, too large,
   *  or not of its form. */
  | "not_a_public_page"
  | "public_format_unknown"
  | "public_page_too_large"
  | PublicPageMalformed
  /** The publisher's copy has no such case, or no such edition. */
  | "not_published_there"
  /** A court order withholds the edition, its signed text or its manifest at the publisher's, so it can't be read from
   *  there. A copy somebody holds already can still be brought in from its files. */
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  | "withheld_there"
  /** An edition of the same number is held in that project with another signed text or another manifest. Both digests
   *  are told, and nothing held changes. The member may bring it in apart. */
  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  | "edition_differs"
  /** The edition does not agree with the one held before or after it, or is of another team or case than the project
   *  named. The member may bring it in apart. */
  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  | "case_disagrees"
  /** Several projects hold the case and the edition fits more than one; the member names one. */
  | "project_unsaid"
  /** The case is this team's own: a question rests on it as a published case, not as another team's. */
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | "case_is_ours"
  /** A file is larger than may be taken in, or there are too many. */
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  | "file_over_limit"
  | "files_over_limit"
  /** Nothing given is anything the edition lacks. */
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
 *  with how much of its archives has come; and where it stands: waiting for its files; coming; being checked; done,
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
 *  its complete edition or its docket; which edition, or `null` for the one the address names, else the newest; and
 *  where it goes; and begins to bring the case in, answering the bringing in, or the edition at once where all of it is
 *  held. One act does it: the rest follows with nobody waiting.
 *
 *  Everything is asked of that address's own host and of no other, a redirect off it being refused with where it led,
 *  as the act of this member, at the pace any host is given. The case's page says which archives there are; they are
 *  fetched, and where one is still being written, or can't be had, its files are, one by one. The team's own page is
 *  read after the edition was published, for its keys. An edition some of whose files a court order withholds comes in
 *  with those missing. What the publisher's page says of itself, its name, its domain and its stake, is kept as that
 *  team's word, with when it was read.
 *
 *  A case file kept anywhere else is downloaded by the member and given as files. Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:z07vta — The member finds the case and imports it into its own read-only project
// canon:nzqapm — Import, recreation and acceptance
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export declare const importFromAddress: Op<
  { readonly address: string; readonly edition: number | null; readonly into: BringInto },
  Bringing,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | AddressCode
  | NoCaseThere
  | ImportUnknown
  | FetchRefusal["code"],
  "authored"
>;

/** Takes what files are to be given for, and the address of the publisher's public page or `null`, and opens a bringing
 *  in that takes them. With no address, the one the signed case gives as its point of contact is asked for the team's
 *  keys and for what the team says of itself; where nothing answers there, the check says that no published keys were
 *  compared. Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export declare const openBringing: Op<
  { readonly what: BringingFor; readonly publisher: string | null },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | ImportUnknown | EditionNotHeld,
  "authored"
>;

/** The size or the number of files is over what may be taken in. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type FileOverLimit = "file_over_limit";
/** Takes a bringing in of the caller's own, a file's name and its size, and gives the file its place. A file is an
 *  archive of the case, or any one document of it, known by its bytes whatever it is called. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export declare const addFile: Op<
  { readonly bringing: string; readonly name: string | null; readonly bytes: number },
  FileGiven,
  ArgumentsMalformed | NotASession | BringingUnknown | BringingStanding | FileOverLimit | FilesUnavailable,
  "authored"
>;
/** The piece is not the next one, or not of its size. */
export type PieceMalformed = "piece_malformed";
/** Takes a bringing in of the caller's own, a file's place, a piece's place from 0 and its bytes, and keeps the piece.
 *  The piece last kept may be given again, and changes nothing. */
export declare const putPiece: Op<
  { readonly bringing: string; readonly file: number; readonly index: number; readonly bytes: Uint8Array },
  FileGiven,
  ArgumentsMalformed | NotASession | BringingUnknown | BringingStanding | PieceMalformed | FilesUnavailable,
  "authored"
>;
/** A file is not whole. */
export type FilesIncomplete = "files_incomplete";
/** Takes a bringing in of the caller's own whose files have all come, and goes on with it, answering it. An archive
 *  that is missing does not stop it: the edition is held with what came, and says what it lacks. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export declare const finishFiles: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding | FilesIncomplete,
  "authored"
>;

/** No released document of that id is held that the whole team may see, or its bytes are none the edition lacks. The
 *  cases answer alike, so that nothing is told of a document limited to a project. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type DocumentNotWanted = "document_not_wanted";
/** Takes an edition and a document the team holds, and adds that document's bytes to the edition where they are what it
 *  lacks, by their fingerprint: the original of something it names and does not carry, or a file that did not come. So
 *  a document the case tells where to find is captured by a member as any other is, and then completes the finding. The
 *  edition is checked again. Rung: reversible. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export declare const completeWith: Op<
  { readonly at: ImportedAsked; readonly document: string },
  Bringing,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | DocumentNotWanted
  | FilesUnavailable,
  "authored"
>;

/** Takes a position (or `null`) and a limit, and answers the bringings in, newest first, everybody's. Those done,
 *  stopped or failed are left out once thirty days have passed. */
export declare const bringings: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<Bringing>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;
/** Takes a bringing in from an address that failed or waits, and tries it again now as this member's own act: whoever
 *  takes it up is from then on the member it is done for. What had come is kept while it waits. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const takeUpBringing: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
>;
/** Takes a bringing in under way and stops it, dropping what it had brought. An edition held already stays. */
export declare const stopBringing: Op<
  { readonly bringing: string },
  { readonly stopped: true },
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
>;

/** Takes an edition and has it checked again from what is held: with the publisher's keys as its page lists them now,
 *  and by the checker this copy now runs. What stands is shown until the new check ends. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export declare const checkAgain: Op<
  { readonly at: ImportedAsked },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | EditionNotHeld | NotYetChecked,
  "authored"
>;

// ---- what is held ----

/** What the publisher says of itself and of its stake in the case's matter, as its public page gave it, and when it was
 *  read. It is that team's word, signed by nothing, and is current only as of then. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type PublisherSays = {
  readonly identity: TeamIdentity;
  readonly matterStake: MatterStake;
  readonly address: string;
  readonly readAt: Instant;
};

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
 *  and whether this team holds it; the withdrawal that covers this one; and when the docket was last read whole, `null`
 *  where it never was, when nothing seen says only that nobody looked. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export type PublisherStanding = {
  readonly lists: "this_text" | "another_text" | "no_such_edition" | null;
  readonly newer: (PublisherMove & { readonly happened: "new_edition"; readonly held: boolean }) | null;
  readonly withdrawn: (PublisherMove & { readonly happened: "withdrawn" }) | null;
  readonly readAt: Instant | null;
};

/** An edition as a list shows it: which; the title its signed text gives; its signed text's and manifest's digests; who
 *  brought it in, when and from what address; how its findings came out; whether any is accepted, or flagged by an open
 *  flag; and how it stands with its publisher. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export type EditionListed = ImportedRef & {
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

/** An imported case as a list shows it: its id; the team whose work it is, by its slug, and the name its newest edition
 *  here was published under, which nobody signed; the other team's id of the case; its editions, newest first; whether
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
  readonly editions: readonly EditionListed[];
  readonly watched: boolean;
  readonly disagreesWith: readonly ImportId[];
};

/** Takes a position (or `null`) and a limit, and answers the imported cases, the one with the latest edition brought in
 *  first. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export declare const importedCases: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<ImportedCase>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** Takes an imported case and answers it. */
export declare const importedCase: Op<
  { readonly imported: string },
  ImportedCase,
  ArgumentsMalformed | ImportUnknown,
  "look"
>;

/** Why no published key was compared: nobody could be asked, since the case gives no address that answers; or the page
 *  there is another team's. */
export type KeysUncompared = "publisher_unread" | "publisher_other_team";

/** An imported edition as its page shows it: as listed; what the publisher says of itself, or `null` where that was
 *  never read; how the check was run: by which checker, when, against keys read when, with those of which it could not
 *  be told whether they were revoked, or why none were; what differs and what is missing of the case as a whole, its
 *  signatures and the editions it rests on, as the checker answers them, all `null` until it is checked; the source's
 *  bar, said to be that team's and never this one's; its lens; the flags on the edition as a whole; whether it is being
 *  checked now; and how it stands, for an act that judges it.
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
    | (Pick<CaseCheck, "checker" | "signatures" | "differs" | "missing" | "otherCopies" | "restsOn" | "notJudged"> & {
        readonly at: Instant;
        readonly keys:
          | { readonly readAt: Instant; readonly revocationUntold: readonly SshPublicKey[] }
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
export declare const importedEdition: Op<
  { readonly imported: string; readonly edition: number | null },
  EditionShown,
  ArgumentsMalformed | ImportUnknown | EditionNotHeld,
  "look"
>;

/** The name of one thing a finding lacks, the same for every finding of the edition that lacks it, so that it is stated
 *  once: opaque. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapKey = Branded<string, "GapKey">;
/** One thing a finding recreated in part lacks: its name, and what it is, as the checker says it. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Gap = { readonly gap: GapKey; readonly is: FindingCheck["missing"][number] };

/** An imported finding as it is shown: what a leg names; its key and place in the case; its claim and role; its
 *  strength as the edition published it, which nothing here changes; its mark; what the checker says of it, `null`
 *  until it is checked, its standing to the source's own bar among it; everything it lacks, of its own, of the case's
 *  and of what lies beneath it, which an acceptance must state; its latest acceptance, withdrawn or not, or `null`
 *  where it was never accepted; and the flags on it, open and cleared. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export type ImportedFinding = {
  readonly ref: ImportedFindingRef;
  readonly key: string;
  readonly role: FindingRole | "beneath";
  readonly claim: string;
  readonly published: FrozenStrength;
  readonly mark: FindingMark;
  readonly check: FindingCheck | null;
  readonly gaps: readonly Gap[];
  readonly acceptance: Acceptance | null;
  readonly flags: readonly Flag[];
};

/** Takes an edition, a position (or `null`) and a limit, and answers its findings and those they rest on, in the case's
 *  order. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export declare const importedFindings: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedFinding>,
  ArgumentsMalformed | ImportUnknown | EditionNotHeld | PositionMalformed,
  "look"
>;

/** A calculation of the case: what the source states of it, said to be the source's, and what came of making it again
 *  here, `null` until it is checked. No money fact, calculation or other record of this team's is made from it. */
// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export type ImportedCalculation = { readonly states: AsData<CaseCalculation>; readonly check: CalculationCheck | null };
/** Takes an edition, a position (or `null`) and a limit, and answers its calculations in the case's order. */
// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
export declare const importedCalculations: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedCalculation>,
  ArgumentsMalformed | ImportUnknown | EditionNotHeld | PositionMalformed,
  "look"
>;

/** A document or observation the case rests on: its fingerprint; its title; and where this team holds it: `filed`, the
 *  document capture keeps it as; `waits` to be filed; `not_here`, since the case does not carry it or it did not come;
 *  `differs`, since what came is not it; or `removed` from here by an expunging. It is opened, once file safety has
 *  released it, as any document is, and never through this package. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type ImportedMaterial = {
  readonly sha256: Sha256Hex;
  readonly title: string | null;
  readonly held:
    | { readonly state: "filed"; readonly document: InformationId }
    | { readonly state: "waits" | "not_here" | "differs" | "removed" };
};
/** Takes an edition, a position (or `null`) and a limit, and answers what the case rests on. Each file that came whole
 *  is filed with capture once the edition is checked, as a document that arrived in an imported case, open to the whole
 *  team, with the letter its publishers gave it, B at most, and C where they gave none. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export declare const importedMaterials: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedMaterial>,
  ArgumentsMalformed | ImportUnknown | EditionNotHeld | PositionMalformed,
  "look"
>;

/** What is held of an edition can't be read: its signed text is gone from the file store. */
export type TextLost = "text_lost";
/** Takes the handle, the call's context and an edition, and returns its case document and manifest, for the edge, which
 *  draws the case from the facts by the format's own page and never from bytes another team wrote. */
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export declare const importedDocument: (
  importing: Importing,
  ctx: CallContext,
  at: ImportedRef,
) => Promise<
  Outcome<
    { readonly document: CaseDocument; readonly manifest: Manifest },
    ImportUnknown | EditionNotHeld | TextLost | FilesUnavailable
  >
>;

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

/** One application of a statement to a leg of an imported finding, by this team or a project: where; the statement, by
 *  its id in the case's lens or in this side's own; what it does there, which only weakens; and who applied it, when,
 *  and why. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type AppliedHere = {
  readonly finding: string;
  readonly leg: number;
  readonly by: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly appliedBy: Actor;
  readonly appliedAt: Instant;
  readonly reason: string;
};

/** An imported edition weighed: under which lens; as the checker weighs it, with its honest limit; each finding set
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
    readonly finding: string;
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
export declare const weighImported: Op<
  { readonly at: ImportedAsked; readonly lens: Lens["is"]; readonly under: Under },
  Weighed,
  ArgumentsMalformed | ImportUnknown | EditionNotHeld | PositionCode | OwnLensUnreadable | TextLost | FilesUnavailable,
  "look"
>;

/** The statement is not in force on this side, or not one the case prints that this side holds too. */
export type StatementNotHeld = "statement_not_held";
/** The finding has no such leg. */
export type LegNotThere = "leg_not_there";
/** Takes an edition, whose lens, a statement, a finding and its leg, what the statement does there and why, and applies
 *  it in this side's own weighing; or, with `on` false, takes an application off again. It is recorded with the leg and
 *  who applied it. A project's is applied by a member who has joined it, and seen only there; the team's by any
 *  contributing member. The imported case does not change. Rung: reasoned. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:y1wem8 — An importing team applies its own lens to an imported case
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export declare const applyOwnStatement: Op<
  {
    readonly at: ImportedAsked;
    readonly under: Under;
    readonly finding: string;
    readonly leg: number;
    readonly by: StatementRef;
    readonly effect: AppliedStatement["effect"];
    readonly on: boolean;
    readonly reason: string;
  },
  { readonly at: ImportedRef },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | PositionCode
  | ImportedFindingUnknown
  | LegNotThere
  | StatementNotHeld
  | OwnLensUnreadable
  | TextMalformed,
  "authored"
>;

// ---- accepting ----

/** An acceptance's id. */
export type AcceptanceId = Branded<string, "AcceptanceId">;
/** What a member states of the gaps in what they accept: which, by name, and in their words what follows from it. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapStated = { readonly gaps: readonly GapKey[]; readonly says: string };

/** An acceptance of a finding of one edition: whose act and when; their reason; what they say they checked, or `null`
 *  where they did not say, which stays inside the team; the gaps they stated of this finding, each with what was
 *  missing and their words; how they are to be credited where a case of this team's rests on it, or `null` until they
 *  say; and how it stands: in force; suspended, while a later check says that the finding did not recreate, or its
 *  edition is being checked again after that; or ended by a member's withdrawal, with whose, when and why.
 *
 *  A newer edition or a withdrawal by the publisher ends nothing: it is raised (`raised`) until a member keeps the
 *  acceptance, with a reason, or withdraws it. Accepting makes no finding stronger or weaker. */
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
  readonly reason: string;
  readonly checked: string | null;
  readonly gaps: readonly { readonly missing: readonly Gap["is"][]; readonly says: string }[];
  readonly credit: CreditLevel | null;
  readonly stands:
    | { readonly is: "in_force" }
    | { readonly is: "suspended"; readonly since: Instant }
    | { readonly is: "withdrawn"; readonly by: Actor; readonly at: Instant; readonly reason: string };
  readonly raised: readonly PublisherMove[];
  readonly kept: readonly { readonly by: Actor; readonly at: Instant; readonly reason: string }[];
};

/** A finding named did not recreate, and can't be accepted; the items name each. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type DidNotRecreate = "did_not_recreate";
/** A finding named recreated in part, and the act does not state every gap it has; the items name each finding. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapsUnstated = "gaps_unstated";
/** No finding of the edition can be accepted as asked: each did not recreate, has a gap not stated, or is accepted
 *  already. */
export type NothingAccepted = "nothing_accepted";

/** What an acceptance answers: the findings accepted by it; and, of all the edition's others, which were not and why,
 *  so that a case accepted whole never hides what was left out. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptanceGiven = {
  readonly accepted: readonly ImportedFindingRef[];
  readonly left: readonly {
    readonly finding: ImportedFindingRef;
    readonly why: DidNotRecreate | GapsUnstated | "accepted_already" | "not_asked";
  }[];
  readonly seen: EditionSeen;
};

/** Takes an edition as the member read it; the findings to accept, or `all`; the gaps stated, for every finding that
 *  lacks what each names; what they checked, or `null`; their reason; and how they are to be credited, or `null`; and
 *  accepts them for the team in one act. `all` takes every finding that recreated, and of those that recreated in part
 *  each whose gaps are all stated, and answers which were left and why. It accepts this edition alone: a later one is
 *  another team's until somebody accepts it. An edition its publisher has withdrawn can be accepted, by a member who
 *  has read that it was. Rung: reasoned. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:f5vcfd — Accepting another team's case
// canon:av8x9c — Accept
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:e3ayvt — The member accepts what was recreated, with a reason
export declare const acceptImported: Op<
  {
    readonly at: ImportedAsked;
    readonly seen: string;
    readonly findings: "all" | readonly string[];
    readonly gaps: readonly { readonly gaps: readonly string[]; readonly says: string }[];
    readonly checked: string | null;
    readonly reason: string;
    readonly credit: CreditLevel | null;
  },
  AcceptanceGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | NotYetChecked
  | EditionMoved
  | ImportedFindingUnknown
  | DidNotRecreate
  | GapsUnstated
  | NothingAccepted
  | TextMalformed,
  "authored"
>;

/** No acceptance of the finding is in force or suspended; the items name each. */
export type NotAccepted = "not_accepted";
/** Takes an edition, the findings or `all`, and a reason, and ends every acceptance of them, whoever gave it. It stays
 *  in the history. A leg that rests on one stays where it is, reads as undetermined, and its question is flagged for
 *  re-evaluation in the same commit. Rung: reasoned. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:czthvc — Another team's case
export declare const withdrawAcceptance: Op<
  { readonly at: ImportedAsked; readonly findings: "all" | readonly string[]; readonly reason: string },
  { readonly withdrawn: readonly ImportedFindingRef[]; readonly seen: EditionSeen },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | ImportedFindingUnknown
  | NotAccepted
  | TextMalformed,
  "authored"
>;

/** Nothing stands raised on an acceptance of the edition. */
export type NothingRaised = "nothing_raised";
/** Takes an edition as the member read it and a reason, and keeps its acceptances as they are after what their
 *  publisher did since, which is then no longer raised on them. Rung: reasoned. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export declare const keepAcceptance: Op<
  { readonly at: ImportedAsked; readonly seen: string; readonly reason: string },
  { readonly at: ImportedRef; readonly seen: EditionSeen },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | EditionMoved
  | NothingRaised
  | TextMalformed,
  "authored"
>;

/** The acceptance is another member's. */
export type AcceptanceNotYours = "acceptance_not_yours";
/** Takes an edition and a level, and states how the caller is credited for every acceptance of it that is theirs, where
 *  a case of this team's rests on it. Only the member who accepted says so. A case already published does not
 *  change. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export declare const creditAcceptance: Op<
  { readonly at: ImportedAsked; readonly credit: CreditLevel },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | ImportUnknown | EditionNotHeld | NotAccepted | AcceptanceNotYours,
  "authored"
>;

// ---- flagging an issue ----

/** A flag's id. */
export type FlagId = Branded<string, "FlagId">;
/** A flag: a member's recorded evaluation that names a specific issue with an edition, or with one finding of it; who
 *  raised it and when; and who cleared it, when and why, or `null` while it is open. It is never a machine's, and stays
 *  inside the team, but for a case of this team's that rests on what it is on, which discloses it while it is open. */
// canon:ba6par — The partner team
// canon:c0y74n — How a flag on another team's work is raised, answered and cleared is not decided
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type Flag = {
  readonly flag: FlagId;
  readonly finding: string | null;
  readonly issue: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly cleared: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};
/** Takes an edition, one of its findings or `null` for the whole, and the issue in the member's words, and flags it. It
 *  stops nothing: what is flagged may be accepted and rested on, with the flag shown. Nothing tells the other team.
 *  Rung: reasoned. */
// canon:ba6par — The partner team
// canon:c0y74n — How a flag on another team's work is raised, answered and cleared is not decided
// canon:czthvc — Another team's case
export declare const flagImported: Op<
  { readonly at: ImportedAsked; readonly finding: string | null; readonly issue: string },
  Flag,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | ImportedFindingUnknown
  | TextMalformed,
  "authored"
>;
/** No open flag has the id. */
export type FlagNotOpen = "flag_not_open";
/** Takes an open flag and a reason, and clears it. Any contributing member may, and it stays in the history. Rung:
 *  reasoned. */
// canon:c0y74n — How a flag on another team's work is raised, answered and cleared is not decided
export declare const clearFlag: Op<
  { readonly flag: string; readonly reason: string },
  Flag,
  ArgumentsMalformed | NotASession | CapabilityMissing | FlagNotOpen | TextMalformed,
  "authored"
>;

/** One thing done to an imported case or found of it, for its history. No act of a project's is among them. */
export type ImportAct = { readonly at: Instant; readonly by: Actor | null; readonly edition: number | null } & (
  | { readonly did: "brought_in" | "files_added" | "document_added" | "asked_to_check_again" }
  | { readonly did: "checked"; readonly marks: MarkCounts }
  | { readonly did: "accepted" | "acceptance_withdrawn"; readonly findings: readonly string[]; readonly reason: string }
  | { readonly did: "acceptance_kept"; readonly reason: string }
  | { readonly did: "flagged" | "flag_cleared"; readonly flag: FlagId; readonly words: string }
  | { readonly did: "watch_set" | "watch_ended" }
  | { readonly did: "publisher_moved"; readonly move: PublisherMove }
  | { readonly did: "expunged"; readonly what: ExpungedPlace["at"]; readonly ground: ExpungeGround["ground"] }
);
/** Takes an imported case, a position (or `null`) and a limit, and answers what was done to it, newest first. */
// canon:a51ta6 — Each team keeps its own accepted body of work
export declare const importHistory: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<ImportAct>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
>;

// ---- watching the publisher's docket ----

/** How the key an entry or an edition was signed by stands: one an edition held here was signed by; one the team's page
 *  listed when it was asked; one the page has marked as revoked; one in neither, which is said wherever the entry is
 *  shown and never hides it, since leaving out a real withdrawal would read as silence; or not told, where the page
 *  could not be read. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type EntryKey = "of_an_edition" | "listed" | "revoked" | "not_listed" | "not_told";

/** Why an entry of a docket is not taken for the publisher's. */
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
  | "entry_replaced";

/** One entry of a watched docket as it was read: its number, day and kind as listed; when it was first read here; the
 *  key it says it is signed by, and that key's standing; and whether it is verified, with what it says; refused, with
 *  why; or withheld at the publisher's by a court order, when it can be neither read nor verified, and says only that.
 *  `takenBack` is a later entry that took it back. What it says is that team's statement, never evidence. */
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
);

/** What reaches the work that rests on an edition, and nothing else of a docket does. A new edition: its number, what
 *  it says changed, or `null` where only its signed text was read, and by what it was verified, its docket entry or its
 *  own signed text. A withdrawal: of one edition or of every one through a number, and the reason published. With the
 *  entry's number, `null` where there was none; the key's standing; when it was read here; and the entry that took it
 *  back since, or `null`. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:47afa3 — A withdrawal is not a correction
export type PublisherMove = {
  readonly entry: number | null;
  readonly key: EntryKey;
  readonly seenAt: Instant;
  readonly takenBack: number | null;
} & (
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
);

/** Why a docket could not be read: the host could not be had, for the reason fetch gives; or what it answered is not
 *  that docket. It is shown as "could not read the publisher's docket", and never as nothing having changed. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketUnread =
  | FetchRefusal["code"]
  | "not_a_public_page"
  | "public_format_unknown"
  | "public_page_too_large"
  | PublicPageMalformed
  | "public_page_other"
  | "not_published_there";

/** One reading of a docket: when, and whether it was read to its end, with how many entries were new; or not, with why,
 *  the entries before that being kept, and when it is tried next. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketRead = { readonly at: Instant } & (
  | { readonly outcome: "read"; readonly newEntries: number }
  | { readonly outcome: "unread"; readonly why: DocketUnread; readonly next: Instant | null }
);

/** The watch of an imported case's docket: its id; the address of the publisher's copy it asks; the members who set it,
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
export declare const watchDocket: Op<
  { readonly imported: string; readonly publisher: string | null },
  DocketWatch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | AddressCode | PublisherUnknown,
  "authored"
>;
/** The caller set no watch of the case, and it is watched by others or by nobody. */
export type NotWatching = "not_watching";
/** Takes an imported case and ends the caller's own watch of it; the docket is read no longer once nobody watches. What
 *  was read stays. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export declare const stopWatching: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | NotASession | ImportUnknown | NotWatching,
  "authored"
>;
/** Takes an imported case, watched or not, and reads its publisher's docket now, as this member's own act, answering
 *  what came of it. A docket never watched is asked at the address the case came from, or its signed text gives. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export declare const readDocketNow: Op<
  { readonly imported: string },
  DocketRead,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | PublisherUnknown,
  "authored"
>;
/** Takes an imported case and answers its watch, or `null` where nobody watches it. */
export declare const docketWatch: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | ImportUnknown,
  "look"
>;
/** Takes an imported case, a position (or `null`) and a limit, and answers every entry of its publisher's docket read
 *  here, oldest first, with the last reading, so that none listed is never read as none there. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export declare const docketSeen: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<EntrySeen> & { readonly last: DocketRead | null },
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
>;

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
export declare const startRerun: Op<
  { readonly project: string; readonly at: ImportedAsked },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ImportUnknown | EditionNotHeld | RerunDeclared,
  "authored"
>;
/** Takes a rerun and ends it: it can still be read, and nothing more is paired. An owner of the project does it. */
export declare const endRerun: Op<
  { readonly rerun: string },
  Rerun,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | RerunUnknown | RerunEnded,
  "authored"
>;

/** The question is not one the project draws on, or the call may not see it. */
export type QuestionNotDrawn = "question_not_drawn";
/** Takes a rerun, one of the edition's findings, one of the project's own questions, and whether they are paired, and
 *  records that a member says the two answer the same claim, or no longer says so. Any participant who has joined and
 *  holds contribute may. A finding may be paired with several, and a question too. A pairing never enters anyone's
 *  strength. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
export declare const pairFinding: Op<
  { readonly rerun: string; readonly finding: string; readonly question: string; readonly paired: boolean },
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
>;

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

/** One finding of the source in a rerun: what it is; its strength as published, and weighed under the project's lens;
 *  the statements that made that difference; and what the project paired with it, empty where nobody has yet. */
// canon:jkcfra — How regrade and rerun work
export type RerunFinding = {
  readonly finding: ImportedFindingRef;
  readonly claim: string;
  readonly published: FrozenStrength;
  readonly underOwnLens: FrozenStrength | "undetermined";
  readonly made: Reweighing["findings"][number]["made"];
  readonly paired: readonly Paired[];
};

/** Takes a rerun, a position (or `null`) and a limit, and answers the two pieces of work side by side: the lenses
 *  compared, and each finding of the edition in the case's order. That a difference is one of lens is worked out from
 *  the printed statements, the project's own and the members' pairings, and is no cause the system found; `limit` says
 *  what weighing again can't do. It is answered to a call that sees the project in full. */
// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
// canon:9bwc6m — Every regrade report states its honest limit
export declare const readRerun: Op<
  { readonly rerun: string; readonly after: string | null; readonly limit: number },
  ImportPage<RerunFinding> & {
    readonly rerun: Rerun;
    readonly lenses: LensesCompared;
    readonly limit: Reweighing["limit"];
  },
  ArgumentsMalformed | RerunUnknown | PositionMalformed | TextLost | FilesUnavailable,
  "look"
>;

/** Takes a project, or `null` for every one, an edition, or `null` for any, a position (or `null`) and a limit, and
 *  answers the reruns of projects the call sees in full. It says nothing of any other. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export declare const reruns: Op<
  {
    readonly project: string | null;
    readonly of: ImportedAsked | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ImportPage<Rerun>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

// ---- removing what may not be held ----

/** What of an imported case is expunged: an edition, whole; or what a member wrote here: an acceptance's words, a
 *  flag's issue, the reason it was cleared with or that of an applied statement, by the act that holds it, as
 *  `importHistory` or the read that shows it names it. One document of the case is expunged where it is filed
 *  (`intake/capture`), and its file and its text are gone from here in the same commit: the edition then lacks it,
 *  which its next check says, and an acceptance given before stands. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "edition" }
  | { readonly at: "acceptance"; readonly acceptance: string }
  | { readonly at: "flag"; readonly flag: string }
  | { readonly at: "applied"; readonly finding: string; readonly leg: number; readonly under: Under };

/** Takes an edition, what of it goes, the ground and a reason, and removes it for good, leaving that it was done, by
 *  whom, when and on what ground. A signed text can't be cut and stay what was signed, so where the text itself holds
 *  what may not be held the edition goes whole: its text, its files, its check and every word written on it; its
 *  acceptances end, and the questions that rest on it are flagged. The documents filed from it are the team's own
 *  captures: those that remain are answered, for the member to expunge. Editions beside it stay, and the case's watch.
 *  Under a litigation hold the confidential ground waits and the other three go on. No published edition of this team's
 *  changes. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:tnxf4b — The removal of cited material is never silent
export declare const expungeImported: Op<
  {
    readonly at: ImportedAsked;
    readonly what: ExpungedPlace;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
  { readonly expunged: ExpungedPlace["at"]; readonly stillFiled: readonly InformationId[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | EditionNotHeld
  | "nothing_there"
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
>;

/** A position in one of the feeds below. Positions only increase. */
export type ImportFeedPosition = Branded<number, "ImportFeedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made here
 *  while a litigation hold covered the edition, or could not be asked, in order, for the package that keeps the holds.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const importsExpungedUnderHold: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ImportFeedPosition;
    readonly at: ImportedRef;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly when: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ImportFeedPosition | null;
};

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
export declare const registerProjects: (
  importing: Importing,
  reader: ProjectsReader,
) => Outcome<true, ProjectsRegistered>;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader of accepted findings that `startImport` registers with inquiry: in force
 *  only while an acceptance of that very edition is, and it is not suspended or its edition expunged; with the strength
 *  the edition froze, never what a lens or this team's bar makes of it. It answers `null` where none was ever accepted,
 *  and for what it can't read. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export declare const acceptedFindings: (importing: Importing) => AcceptedFindingReader;

/** What a case of this team's states of another team's finding it rests on, but for two things its preparer adds: how
 *  the member who accepted appears, by the level they chose, and what is missing in the case's own words. With it, the
 *  publisher's identity and declared stake as last read, `null` where they never were, which anything resting on the
 *  finding names. What the member said they checked is not here: it stays inside the team. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type AcceptedWorkFacts = Omit<AcceptedWork, "accepted" | "missing" | "openIssues"> & {
  readonly missing: readonly { readonly is: Gap["is"]; readonly says: string }[];
  readonly accepted: {
    readonly by: Actor;
    readonly credit: CreditLevel | null;
    readonly at: Instant;
    readonly reason: string;
  };
  readonly openIssues: readonly { readonly flag: FlagId; readonly issue: string }[];
  readonly raised: readonly PublisherMove[];
  readonly says: PublisherSays | null;
};
/** Takes the handle, the call's context and what a leg names, and returns what a case or an action resting on it says
 *  of it; or refuses where no acceptance of it is in force. For the packages that prepare cases, determine and act. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:zx7qjw — A determination rests on published, held or accepted findings
export declare const acceptedWork: (
  importing: Importing,
  ctx: CallContext,
  of: ImportedFindingRef,
) => Outcome<AcceptedWorkFacts, NotAccepted>;

/** One thing that happened to an imported edition that work resting on it must hear of: its publisher moved; what a
 *  finding came to, by a later check; an acceptance given, withdrawn, suspended or in force again; a flag raised or
 *  cleared; or the edition expunged. `findings` are those it concerns, `null` for all. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
export type ImportChange = {
  readonly position: ImportFeedPosition;
  readonly at: ImportedRef;
  readonly when: Instant;
  readonly findings: readonly string[] | null;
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
 *  a flag is void by it. In the same commit as a move, a withdrawn or suspended acceptance and an expunging, this
 *  package also sets off the record's cascade from the case, which flags the questions with a leg on it, whatever
 *  edition the leg names: the change says which. Internal: it applies no sight. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const importChangesAfter: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => { readonly items: readonly ImportChange[]; readonly next: ImportFeedPosition | null };

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the watches that
 *  nobody else set, and what they are bringing in. The root joins it with those of the other packages. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const importsStandingBehind: (importing: Importing) => PauseReader;

/** Takes the handle, and wakes the alarm for what is due here, answering when. The edge calls it after an act that
 *  began or went on with a bringing in, so that it starts at once. */
export declare const armImports: (importing: Importing) => Promise<Instant | null>;

// ---- what members are told ----

/** What an item about a bringing in says: that the case is in and checked; that everything recreated, some in part, or
 *  some did not; that files were added; that it needs its member; or that nothing came of it. */
export type BringingEndedCode =
  "all_recreated" | "some_in_part" | "some_did_not" | "files_added" | "waits_for_member" | "nothing_brought";
/** What an item about a docket's entry says: what kind it is, that it was refused, or that an order withholds it. */
export type DocketEntryCode = `entry_${EntryBody["kind"]}` | "entry_refused" | "entry_withheld";
/** What an item about an acceptance says: that its publisher has a newer edition, or withdrew the one accepted, with
 *  whether the key was listed; or that a later check says a finding accepted did not recreate. */
export type AcceptanceRaisedCode =
  "newer_edition" | "withdrawn_by_publisher" | "key_not_listed" | "no_longer_recreates";
/** What an item about a watch that paused says. */
export type WatchPausedCode = "watch_paused" | "member_gone";
/** What an item about a docket that isn't read says: that it could not be read, since when, and why. */
export type DocketUnreadCode = "docket_unread" | "address_gone" | "page_not_read" | "browser_unread";

/** A case a member asked for is in and checked, or could not be brought in: a Noticed item told to that member alone.
 *  It offers `importedEdition`, or `takeUpBringing`. */
export declare const BRINGING_ENDED: ItemKind<BringingEndedCode>;
/** An entry came on a watched docket: a Noticed item told to the members who set the watch, and to nobody else, once
 *  for each entry of whatever kind. It says what the publisher states, as theirs. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:3f6drk — A docket entry never makes anything evidence
export declare const DOCKET_ENTRY: ItemKind<DocketEntryCode>;
/** What was accepted moved: a To-do for each edition with an acceptance standing on which something is raised,
 *  addressed to the members who accepted, and to nobody yet once they have left. It says how many of the team's
 *  questions that the reader may see rest on it. It leaves by `keepAcceptance` or `withdrawAcceptance`, one that a
 *  later check suspended by the second alone or once its finding recreates again, and offers `importFromAddress` for
 *  the newer edition. The members whose own work rests on it are told by `slice/understanding`. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const ACCEPTANCE_RAISED: ItemKind<AcceptanceRaisedCode>;
/** Every member who set a watch has left: a To-do for nobody yet. It leaves by `watchDocket`, or by itself once one of
 *  them is back. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const DOCKET_WATCH_PAUSED: ItemKind<WatchPausedCode>;
/** A watched docket could not be read for more than two days together: a Status item told to the members who set the
 *  watch. It offers `readDocketNow` and `watchDocket`, by which the address is changed. None is raised while fetching
 *  is paused. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export declare const DOCKET_UNREAD: ItemKind<DocketUnreadCode>;

/** The kinds of item import puts before members, for the composition root to bind to the catalog. */
export declare const IMPORT_ITEMS: readonly [
  typeof BRINGING_ENDED,
  typeof DOCKET_ENTRY,
  typeof ACCEPTANCE_RAISED,
  typeof DOCKET_WATCH_PAUSED,
  typeof DOCKET_UNREAD,
];
