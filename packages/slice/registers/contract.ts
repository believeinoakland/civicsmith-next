// The contract of `slice/registers`: the rows held of public registers, and the files they came from. Files of
// different periods stand side by side, and those of the same data in the order of their own dates; rows are searched,
// set against what another file says, cited as evidence and removed. It alone says which row is which, which of its
// versions is the latest, how each stands in its register, and what may not come in again.
// What registers there are, and how their files are read, is `slice/register-list`'s, whose items stand here too,
// passed on, for whoever uses both.
// It brings in nothing by itself: imports, plans, watching and alerts are `slice/register-imports`', which has the rows
// compared, marked and kept here. Of an import nothing is known here but what that package answers for a call
// (`registerImportsSeen`).
// Everything here is done by fixed steps: no AI is ever asked. A row is what a register says, never a finding, a fact
// or a connection, until a member makes it one elsewhere.
// It lives in the corpus. Rows are evidence and the whole team's, whoever brought them in, and so are the files that
// keep them; for which project, and by what filter, is told by nothing here but `Searched.by`, to those who see it.
// What the evidence shows by itself stays: that these rows are held, and which are kept in one file.
//
// Rule: what a refusal tells. Where a code below says that a fact is told, the refusal carries it by that name
// (`RefusalFact` of `kernel/ops`), and what a package beneath told of its own refusal is passed on with it. No fact is
// told of a thing hidden from the caller.
//
// Rule: what is kept inside the team. A member may declare a standard whose text is kept inside the team from a
// document that is a register's file, or that keeps its rows. Its rows are then given to nobody but a member, signed in
// or away, and the scheduler's own call: `keptFrom` of `intake/text` says which, by a row's place in the document that
// keeps it; and all rows that were read from a file, where it was declared from any document that has that file, from what
// that one came out of, or from a redacted copy of either (`filesRead`). Another kept file with rows of it, and a file
// beside it in an archive or a page, keep none of its rows. So it stays once such a document is expunged, before the file
// was read or after, on the terms that `keptFrom` says. An answer
// that leaves something out says so by `membersOnly`, and one that this leaves empty is refused as `not_a_session`. What
// the assistant is refused until the assisted part has come (`AssistedWaits`) it is refused first.
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type { When } from "@civicsmith/found-civil-time";
import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type { CellRead, RowNotTaken, RowStated } from "@civicsmith/found-register-files";
import type { ArrivalId, Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { FilesUnavailable, OverLimit } from "@civicsmith/intake-captured-files";
import type { MemberGone } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { FilesRead, TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RefusalFact,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DocumentNotInUse } from "@civicsmith/kernel-passages";
import type { PartOfRegister } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileStore,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Contents, PieceNamed, RowPlaces } from "@civicsmith/slice-content";
import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/slice-looks";
import type {
  AssistedWaits,
  ColumnRole,
  DataOf,
  DocumentLimited,
  FileDate,
  FileMisstated,
  FileOrigin,
  FilePassage,
  FileSettled,
  FileStanding,
  PartUnknown,
  RegisterFileOpened,
  RegisterId,
  RegisterList,
  RegisterRead,
  RegistersPage,
  RegisterThen,
  RegisterUnknown,
  UseLimit,
} from "@civicsmith/slice-register-list";
import type { PositionMalformed, ReasonMalformed, SlotFilled } from "@civicsmith/slice-standing-acts";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import { ROWS_ANSWER_MAX as ROWS_ANSWER_MAXImpl, STRETCH_ROWS_MAX as STRETCH_ROWS_MAXImpl } from "./src/bounds.ts";
import { filesRead as filesReadImpl } from "./src/carriers.ts";
import {
  arrivingRow as arrivingRowImpl,
  filterFor as filterForImpl,
  markRows as markRowsImpl,
  partStands as partStandsImpl,
  rowsMeeting as rowsMeetingImpl,
  setAgainstHeld as setAgainstHeldImpl,
} from "./src/comparing.ts";
import {
  citeDifference as citeDifferenceImpl,
  citeRow as citeRowImpl,
  filesOfRegister as filesOfRegisterImpl,
  matchRow as matchRowImpl,
  REGISTERS_PACKAGE as REGISTERS_PACKAGEImpl,
  readRow as readRowImpl,
  removeRow as removeRowImpl,
  rowsBetween as rowsBetweenImpl,
  searchRegisters as searchRegistersImpl,
  settleFile as settleFileImpl,
} from "./src/declare.ts";
import {
  extractOf as extractOfImpl,
  keptFileOf as keptFileOfImpl,
  registersResting as registersRestingImpl,
  rowPlaces as rowPlacesImpl,
} from "./src/evidence.ts";
import { rowsMovedAfter as rowsMovedAfterImpl, rowsRemovedUnderHold as rowsRemovedUnderHoldImpl } from "./src/feeds.ts";
import {
  forgetNamedWords as forgetNamedWordsImpl,
  noteRead as noteReadImpl,
  registerImportsSeen as registerImportsSeenImpl,
} from "./src/held.ts";
import { keepRows as keepRowsImpl } from "./src/keeping.ts";
import { rowsNamed as rowsNamedImpl } from "./src/reading.ts";
import {
  REGISTERS_READINGS as REGISTERS_READINGSImpl,
  registersRebuild as registersRebuildImpl,
} from "./src/readings.ts";
import {
  keptOf as keptOfImpl,
  rowsOfReading as rowsOfReadingImpl,
  sourceFileIdOf as sourceFileIdOfImpl,
  sourceFileOf as sourceFileOfImpl,
} from "./src/rows.ts";
import { startRegisters as startRegistersImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables and its dependencies. Exported
 *  are the files read, with what each covers, its date, its standing, why it came in beside a better one and who said
 *  so; the marks left where a row was removed, what was said of a file before, and the files read only by projects
 *  others may not see, for administrators alone; how big each register proved and when; and of each row what no file says: its id, the place of
 *  each version among the files, how it stands and since when, which reading found it so, and what was filled in of its
 *  addresses. Its cells are not: they are made again from the files kept, which are exported as every document is,
 *  whoever they name. Never exported are the indexes, a file still being kept, and who removed a row under a hold. No
 *  table keeps what a member searched for by `searchRegisters`. None asks who gave the team something, so none is a
 *  source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope> = REGISTERS_PACKAGEImpl;

/** Registers' handle, given by the composition root to the packages that fill its slots or read by it. */
export type Registers = Branded<object, "Registers">;

/** What is given at startup, among it: this package's own space of derived files, where the indexes of its rows are
 *  held; its holds on ops, the record and the scheduler; the handles of the list of registers, gathering (rows are kept
 *  by it), review (the documents held), text (what of a document is kept inside the team) and withholding (a document gives way to its copy, or is expunged); the active
 *  profiles' view; the team's time zone, `null` for none, when days are read in UTC; and whether a kind of lawful
 *  demand is one the profiles list. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegistersStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly list: RegisterList;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly text: TextKeeping;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly view: ViewReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package registers with the scheduler. It asks no source and no AI anything: once file safety has released
 *  a kept file it takes its rows into an index, reading the file once; and it finishes, a part at a time, what an act
 *  or a stop left to do: a file whose keeping was begun (`KeptState`), the marks of an expunged file's rows, the rows
 *  of a file settled to stand elsewhere (`settleFile`), and rows to be known by another key. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:aqe6nw — What a consumer costs a team
export type RegisterRowsConsumer = "register-rows";

/** Takes what is given; registers with withholding its forgetter, which does what `RowRemovedAlready` says of a
 *  document that is removed; registers its consumer; gives the list of registers what is held of each
 *  (`registerRegisterUse`); provides every op below but those passed on; and returns the handle, or refuses. Called
 *  once by the composition root, at startup, after `slice/register-list` and before `slice/register-imports`. The root
 *  then gives `rowPlaces` to content, its `holds` to `intake/text`, and `registersResting` to withholding. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startRegisters: (
  start: RegistersStart,
) => Outcome<
  Registers,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startRegistersImpl;

/** What registers' exported rows say to whoever checks an export of the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTERS_READINGS: OwnerReadings = REGISTERS_READINGSImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back, after
 *  `registerListRebuild` of `slice/register-list`. A copy brings back what `REGISTERS_PACKAGE` says, with the number
 *  the marks are keyed by, so that what was removed stays away there too. The indexes are made again from the kept
 *  files as each comes into use (`Searched.unsearched`), and rows that were still being kept come by the next reading.
 *  The feeds here go on past the last position given. The rebuild arms no alarm. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registersRebuild: (registers: Registers) => OwnerRebuild = registersRebuildImpl;

// ---- the registers there are, passed on ----

/** What registers there are and what is said of each, as `slice/register-list` declares it; and how a file is written,
 *  its cells read and contacts left out of them, as `found/register-files` does. */
export type { AddressKept, CellRead, RowNotTaken } from "@civicsmith/found-register-files";
export { FILTER_LIMITS, KEPT_FILE_MAX } from "@civicsmith/found-register-files";
export type {
  ActRequired,
  AssistedWaits,
  ColumnIsContact,
  ColumnLeftOut,
  ColumnRole,
  ColumnsUnsaid,
  DataOf,
  DayOrder,
  DocumentLimited,
  Figure,
  FileCovers,
  FileDate,
  FileMisstated,
  FileOrigin,
  FilePassage,
  FileSaid,
  FileSettled,
  FileStanding,
  ListedLimit,
  ListedReader,
  ListedRegister,
  NamePart,
  NoLongerListed,
  NotThatRegister,
  OfficersWait,
  PartUnknown,
  Register,
  RegisterAccess,
  RegisterColumn,
  RegisterFile,
  RegisterFileOpened,
  RegisterForm,
  RegisterFound,
  RegisterFrom,
  RegisterHeld,
  RegisterId,
  RegisterInUse,
  RegisterKind,
  RegisterKnown,
  RegisterListed,
  RegisterPart,
  RegisterRead,
  RegisterStamp,
  RegisterStated,
  RegistersPage,
  RegisterThen,
  RegisterUnknown,
  SourceUnread,
  StatementMalformed,
  UseLimit,
} from "@civicsmith/slice-register-list";
export {
  ADDRESS_LEFT_OUT,
  correctRegister,
  fileSaid,
  lookAtRegister,
  measureRegister,
  NAMED_REGISTER_ID,
  nameRegister,
  openRegisterFile,
  PHONE_LEFT_OUT,
  REGISTER_LIMITS,
  REGISTERS_BUNDLES,
  REGISTERS_PAGE_MAX,
  REGISTERS_WAIT,
  registerRead,
  registers,
} from "@civicsmith/slice-register-list";

/** The most bytes of rows one answer holds, their cells counted: a page of rows ends before the next would pass it, and
 *  holds one row at least. */
export const ROWS_ANSWER_MAX: 4_194_304 = ROWS_ANSWER_MAXImpl;

// ---- which rows ----

/** Which rows are wanted. Every field given must hold of a row, and a list holds where any of its entries does.
 *  `names`: all the words of an entry stand in one name of the row, an organization's or a person's, in any order,
 *  whatever their case and accents, the columns that are parts of one name being read together (`NamePart`).
 *  `organizations`: likewise, in a column that is always an organization's. `identifiers`: the number as the register
 *  writes it, whole, in a column of that kind and of that space; `space` may be `null` only where one register is
 *  asked, and then any column of that kind is, since two registers may give one number to different filers. `amount`
 *  and `days`: between the two, both included, `null` for no bound; amounts as decimal text, days as `YYYY-MM-DD`.
 *  `places`: how a place begins, or the town, postal code, neighborhood or council district kept of an address.
 *  `entryKinds`: whole. A row whose amount or day cannot be read meets no bound on it, and is counted apart. With every
 *  field `null` it is every row.
 *
 *  Two filters are one where their one form is (`filterFor`): words without their case and accents, lists sorted and
 *  without repeats, amounts as numbers, a number as the register writes it, its outer blanks off and its leading zeros
 *  kept. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowFilter = {
  readonly names: readonly string[] | null;
  readonly organizations: readonly string[] | null;
  readonly identifiers:
    | readonly {
        readonly is: IdentifierIs;
        readonly space: string | null;
        readonly value: string;
      }[]
    | null;
  readonly amount: { readonly from: string | null; readonly to: string | null } | null;
  readonly days: { readonly from: string | null; readonly to: string | null } | null;
  readonly places: readonly string[] | null;
  readonly entryKinds: readonly string[] | null;
};

/** A list is empty or too long, an entry blank or too long, a number holds no digit or, where several registers are
 *  asked, states no space, a bound is no amount or day, or the first bound is after the second; told as the facts
 *  `field`, and of what is too long `size` and `bound`. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export type FilterMalformed = "filter_malformed";

/** The register keeps no column of the kind the field asks; told as the fact `field`. It is refused, since no row would
 *  ever meet it and "none" would mislead. */
// canon:wwwc20 — A "no" always says which kind it is
export type FilterUnanswerable = "filter_unanswerable";

// ---- the files of a register, side by side and in order ----

/** The id of one file of a register as it was read: opaque. A file is one by its part, the file within its archive and
 *  its SHA-256, whoever read it and however often, and so still once that is kept no more (`SourceFile`). But what this program read at its source is another file each time
 *  the source gives it, or says that it is unchanged; and a document is another where a later arrival of it tells
 *  another time at which its source last changed it. So a source that returns to what it gave before is followed: its
 *  last file says so. */
export type SourceFileId = Branded<string, "SourceFileId">;

/** Where a file stands among those of the same data; or a version of a row, among what the files that speak of that row
 *  say of it: the `last`, an `earlier` one, or `out_of_order`, beside the others.
 *
 *  **The place of a file** goes by its own date as it is noted (`FileDate`), whichever was brought in first; but of one
 *  this program read at its source by when the source gave it, unless a member dated it, since that is what the source
 *  says then, whatever date stands in the file, its name or its address. `compare` of `found/civil-time` tells which of
 *  two is the later. So that a coarse date keeps no finer one out, the files are taken by how finely they are dated, of
 *  those dated as finely the one whose date begins later first, and each has its place where it can be told from all
 *  taken before it; any other is out of order, as is one of no known date. So the same files have the same places in
 *  whatever order they came, but for two of the very same date, of which nothing tells the later: there the first
 *  brought in has the place, so that what is shown doesn't move for the other, and a date stated more finely settles
 *  it.
 *
 *  **Which files count,** in order or out of it: one by which something held came or moved; and one of a reading for an
 *  import that every member could see as that reading set its first rows against what is held. That is noted with the
 *  file, so nothing moves when a project is hidden or opened afterwards. Any other, which only a hidden project read
 *  and found all as it was, is told to nobody else and nothing goes by it, so a file older than it may be the `last`,
 *  with its date. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type FileOrder = "last" | "earlier" | "out_of_order";

/** Why a file came in where the team holds a better one of the same data. Of two, one that its source calls `final` or
 *  `amended` is the better beside one it calls `partial` or `preliminary`, whatever their dates; any other two go by
 *  their order, the later the better. A reason a member gave, whoever may read the file reading it too; that none was
 *  given yet, which refuses nothing and leads out by `settleFile`; or that none is needed. It is judged as the file
 *  comes in, and again as a member dates it or states its standing; a better file that comes after it asks nothing of
 *  it. Of a better file that only a hidden project's reading knows, `none_given` tells those alone who are told of
 *  that file. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export type WhyLesser =
  { readonly reason: string; readonly by: Actor; readonly at: Instant } | "none_given" | "none_needed";

/** The file rows were read from, as it came: its id; which data it holds, and which member confirmed that, and when,
 *  `null` while nobody has; its own date; what its source says of its standing; where it stands (`FileOrder`), `null`
 *  for one by which nothing goes; why it came in beside a better one; from where it came; the document of the record it
 *  is held as, `null` where this program read it at its source and did not hold it, or once that was expunged; the file
 *  within an archive, `null` for none; how many bytes, and their SHA-256, taken over every byte as it passed, whatever
 *  was kept, `null` of one that was a document once that is expunged, unless it was read too from another that every
 *  member may read; and whether that is of the whole file, of the one file within its archive, or of the source's answer to a
 *  query. Whoever obtains the same file can check a row against it. Once no document that it was read from is held, a
 *  mark stands in the place of its fingerprint, keyed by a random number of the register's (`RowRemovedAlready`), which
 *  no answer gives; by it the file is known when it is read again, and has its fingerprint again. The address of an answer for one number holds that
 *  number, as its rows do. `membersOnly` says that the words by which it is dated, or its standing said, and where these
 *  stand, are `null` since they are kept from the call (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export type SourceFile = {
  readonly file: SourceFileId;
  readonly data: DataOf;
  readonly confirmed: { readonly by: Actor; readonly at: Instant } | null;
  readonly dated: FileDate;
  readonly standing: FileStanding;
  readonly order: FileOrder | null;
  readonly why: WhyLesser;
  readonly origin: FileOrigin;
  readonly document: InformationId | null;
  readonly inside: string | null;
  readonly bytes: number;
  readonly sha256: Sha256Hex | null;
  readonly of: "file" | "file_in_archive" | "answer";
  readonly membersOnly?: true;
};

/** A file named: its id, its own date, and from where it came, with when its source gave it. */
export type FileNamed = Pick<SourceFile, "file" | "dated" | "origin">;

/** Takes a register, a part (`null` for all), a position (or `null`) and a limit, and answers its files that have a
 *  place or are out of order, and those of readings the call may see: by part and period, the latest first, those out
 *  of order after them. Admitted as `searchRegisters` is. */
// canon:m3nb22 — A count is a disclosure
export const filesOfRegister: Op<
  {
    readonly register: string;
    readonly part: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<SourceFile>,
  ArgumentsMalformed | RegisterUnknown | PartUnknown | PositionMalformed | AssistedWaits,
  "look"
> = filesOfRegisterImpl;

/** No file of that id was read, or `filesOfRegister` would not list it to the call; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type SourceFileUnknown = "source_file_unknown";

/** Rows of the file's data are being kept, or moved to where they now stand. Ask again shortly: that ends by itself. */
export type FileBeingKept = "file_being_kept";

/** Takes a file, what a member says of it, and why it came in beside a better one (`WhyLesser`), `null` to leave that;
 *  and notes it with who and when, what was said before staying in its history. Confirmed as it stood, only the mark
 *  goes that nobody had. Dated otherwise, or a member's date taken back, it takes the place that its date now gives it,
 *  or none. Said to cover something else, it leaves its data for that other. What each does to the rows, the tables at
 *  `RowStanding` say; where they are many `register-rows` moves them, in parts, each row in one commit. A page named
 *  for a standing is one the whole team may read. Nothing cuts a reason given here later, so one that begins with a web
 *  address is refused (`reason_malformed`). Admitted to a session of a member who holds contribute. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const settleFile: Op<
  { readonly file: string; readonly said: FileSettled; readonly reason: string | null },
  SourceFile,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceFileUnknown
  | DocumentUnknown
  | DocumentNotInUse
  | DocumentLimited
  | FileMisstated
  | ReasonMalformed
  | FileBeingKept,
  "authored"
> = settleFileImpl;

// ---- rows ----

/** The id of one reading of an import (`slice/register-imports`): opaque. */
export type ReadingId = Branded<string, "ReadingId">;

/** A row's id within the record: opaque, and the same for every version of the row.
 *
 *  **How a row is known again.** By its key, within the data it is of (`DataOf`), so one key in files of two periods is
 *  two rows. Where the register has no key, or a key stands on more than one row of a file, as an original and its
 *  amendment may, each such row is known by its kept cells as written, and rows alike in all of them by how many there
 *  are. No row is dropped or taken for another's change. A row known by its cells has one version: written otherwise it
 *  is another row, and the first is then `not_found`.
 *
 *  **An id once given always answers.** Where a file's period was corrected and a row of it alone has its key in the
 *  other data already, its id names that row from then on, wherever it is asked, and the row answered says its own;
 *  corrected back, it names again the row it did. */
// canon:nnapet — The store is accretive
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowId = Branded<string, "RowId">;

/** One cell: its column's heading and role; what the source wrote, with `PHONE_LEFT_OUT` or `ADDRESS_LEFT_OUT` and what
 *  that says in the place of each telephone number and street address, a postal code only as far as `localityReader`
 *  keeps one, and `null` where `PHONE_LEFT_OUT` alone is in the file; and what that reads as. `read` may tell of an
 *  address what `written` does not, as a later reading of the same row under other profiles told it, whose instant it
 *  then has: it is no new version and no change of the register's, and says nothing of any time before. Each version
 *  keeps by which view of the profiles its addresses were read. */
export type Cell = {
  readonly heading: string;
  readonly role: ColumnRole;
  readonly written: string | null;
  readonly read: CellRead;
};

/** One version of a row, which is what files that follow one another in order say of it alike: the register as it was
 *  then; the document its cells are kept in and their place there; the file they were kept from and the line it stood
 *  on, counted from 1 with the headings; the first file in order that is told to have it so, an earlier one where that
 *  came in later, which is kept no second time; where it stands among the row's versions; when it was read; its cells;
 *  and why it is held from use, `null` where it is not, its cells being then left empty. A row that came to read again
 *  as it once did has a version for each time; two of them may have one document and one place, where an earlier file
 *  came in between. `membersOnly` says that its cells are left empty since they lie in a text kept from the call (rule:
 *  what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type RowVersion = {
  readonly then: RegisterThen;
  readonly document: InformationId;
  readonly place: AsJson<SheetRangeExtent>;
  readonly source: SourceFile;
  readonly line: number;
  readonly from: FileNamed;
  readonly order: FileOrder;
  readonly at: Instant;
  readonly cells: readonly Cell[];
  readonly heldFrom: ForeignCode | null;
  readonly membersOnly?: true;
};

/** A person or organization of the team's registry that holds a number standing in the row: the column and the entity.
 *  The number is compared within its column's space, and one of no space matches nobody, nor does a name alone. The
 *  registry is asked who holds it on the row's day, that of its first column of days that reads as one, or where it has
 *  none on the day its latest version was read; an answer that is undetermined matches nobody. From it a screen follows
 *  the row into the other dimensions. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type RowMatch = { readonly heading: string; readonly entity: EntityId };

/** How a row stands in its register, by the last file in order that speaks of it; each of the others with since when it
 *  is known here. `stands`: it was there. `gone`: a file of the same data read whole has no row of its key.
 *  `not_found`: it was looked for and not found, and whether it is gone or reads otherwise cannot be told, since the
 *  source was asked by a filter, or its file taken by one, and what doesn't meet it isn't known, or some line of the
 *  file could not be read, or its key stands there on other rows, or its register has no key. `not_read`: it is looked
 *  for no longer, since a document it stood in was removed, or a new key does not tell it.
 *
 *  **Which files speak of a row.** One it was read in, and one of which something is written of it. And one by whose
 *  reading it was looked for, held already as that reading listed what it covers (`rowsMeeting`), and found as it
 *  stood: but only where that reading was for an import every member could see, as `FileOrder` has it. That a hidden
 *  project's reading found this row as it was is told to nobody else, row by row, and nothing of the row goes by it. A
 *  file of another period never speaks.
 *
 *  **What a file does to a row,** by where it stands among those that speak of that row:
 *
 *  | The file stands | It shows | The row | Told |
 *  |---|---|---|---|
 *  | last | it as it was held | `stands` | came back, if it had not stood; else nothing |
 *  | last | it by its key, reading otherwise | `stands`, with one version more, the last | changed |
 *  | last | read whole, every line taken, its key nowhere | `gone` | gone |
 *  | last | no such row, in a file or an answer that can't tell so much | `not_found`; one `gone` stays so | not found, if it moved |
 *  | earlier | it as it stood just before the file's date | as it was | nothing |
 *  | earlier | it not so, but as the file after it has it | as it was, no version more: that one is `from` this file | nothing |
 *  | earlier | it otherwise than either | as it was, with one version more, in its place | nothing |
 *  | earlier | no such row | as it was; its version just before ends there | nothing |
 *  | out of order | any of these | as it was, with one version more, beside the others, where it reads otherwise | nothing |
 *  | last, or alone | a row nobody held | comes in, and `stands` | nothing |
 *  | earlier, or out of order | a row nobody held | comes in, its version there, and stands as the files read before it say, as below | nothing |
 *
 *  What the files after an earlier one said stays theirs: where they found the row as it had stood, it reads so again
 *  from the first of them on. Of a file out of order all it says is kept, row by row, so it can take its place later.
 *
 *  **A row that comes in behind files read before it.** They had it nowhere, or dropped it as not wanted, and nobody
 *  kept which. So the last of them says how the row stands, among those later than its own file (or all in order, where
 *  that one is out of order) that were read for an import every member could see and can say either: `gone`, where it
 *  was read whole, every line taken, for every row there is (a filter that asks for nothing), and the register has a
 *  key; `not_found`, where its filter covers the row as it reads here. Where none says either, the row `stands`, as its
 *  own file has it. That is written as the row comes in; and a file that hasn't the row, and whose reading had listed
 *  what it covers before it came in, says the same of it as its last stretch is marked.
 *
 *  **What else moves a row:**
 *
 *  | It happens that | Then |
 *  |---|---|
 *  | two readings of the same data cross | each file takes its place as its rows are compared, whichever was asked for or ended first |
 *  | a plan counts | the file is placed likewise, and nothing is written |
 *  | a file is dated, dated otherwise, or a member's date is taken back (`settleFile`); or another now has the place it had | it says what it said, at its new place, and the files after its old one go by the one before it: the lines above; told only where a row's last version or its standing is then another. Put back, all is as it was |
 *  | what a file covers is corrected | it says nothing more of these rows, which stand as the files left say. What was kept from it goes to the rows of the same keys in the other data, and there it speaks of those alone until it is read again. A row that no other file ever had goes there whole, under its own id, unless one has its key there; else its id names that one (`RowId`). Each row from which something goes is told so (`period_corrected`). Corrected back, each is as it was, but for what was read since |
 *  | a project is hidden or opened | none moves: what a file found otherwise is written, and stays |
 *  | a document a file was, or one kept from it, is expunged | the file keeps its place, its date and what it said of each row still held, and is listed, set side by side and told of in extracts as before, without that document or any words of it, and with no fingerprint, unless another that has it is there for all to read (`SourceFile`). A version whose cells went is none any more |
 *  | of a row, a document it stands in is expunged, another keeping it; or a new key doesn't tell it | `not_read`, for good: what was expunged comes in by no later file |
 *  | a kept file is held from use | none moves, but by a new key, which can't tell its rows: its cells are empty until it is released (`RowVersion.heldFrom`) |
 *  | it was removed, or the last file that kept it was expunged | removed, for good (`RowRemovedAlready`) |
 *  | a team's copy is put back | files, dates, places and rows are as they were, and nothing is told |
 *
 *  `since` stays while the standing does. Each move that is told is written with its line in `rowsMovedAfter`. Where it
 *  moved since a later file has the row otherwise, or lacks it, one just read or one a member dates as the last, the
 *  files the row stands in are `modified` at their source, in the same commit, which flags what cites them. Where a
 *  member corrects what was said of a file, putting it earlier, taking a date back or naming another period, nothing
 *  changed at the source: no source status is set, and the line alone tells it. So an earlier file, or one out of
 *  order, changes nothing shown of a row held, no status and no flag. A flag raised stays until it is settled where it
 *  stands, though the row comes back. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:wwwc20 — A "no" always says which kind it is
export type RowStanding =
  { readonly standing: "stands" } | { readonly standing: "gone" | "not_found" | "not_read"; readonly since: Instant };

/** Which other row of the same data a row amends, as a column of the register says it (`ColumnRole`, `amendment`): that
 *  row; `not_held`, where the row says that it amends an entry and no one row held is that entry; `null` where it says
 *  of none. And every row held that amends it, by their files' order and lines: where each names the entry it amends
 *  there may be several, and where a number grows with each, the next alone. All are states of one entry, held as rows
 *  of their own since the file has them all: each is shown with the others, and whoever takes figures from rows counts
 *  them as one figure in several states and never adds them together. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type RowAmendment = { readonly of: RowId | "not_held" | null; readonly by: readonly RowId[] };

/** One row: its id and register, and the data it is of; its latest version, which is the last in order, or, while none
 *  is in order, the one read first, `out_of_order` as it says; how many versions there are, and how many of them stand
 *  out of order; how it stands in the register, and the file that says so, the last that speaks of it to every member;
 *  what it amends or is amended by; whom its numbers match in the registry; and the limit on its use, which goes with
 *  it wherever it is shown. It is what the register says, and no fact, money or connection of the record's. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:j89whz — Until rows are read into facts, a ledger's rows are not connections, and a read says so by its search level
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RegisterRow = {
  readonly row: RowId;
  readonly register: RegisterId;
  readonly of: DataOf;
  readonly latest: RowVersion;
  readonly versions: number;
  readonly beside: number;
  readonly standing: RowStanding;
  readonly asOf: FileNamed;
  readonly amendment: RowAmendment;
  readonly matches: readonly RowMatch[];
  readonly useLimit: UseLimit | null;
};

/** What a search covered of one register: every row held of it; when it was last read, as `RegisterHeld` says it; and,
 *  of the imports the call may see, the parts and filters by which rows came in; and `unsearched`, whether some rows
 *  held of it were not searched, their file being out of use now or its index not ready. `others` is the same of every
 *  register, whether or not there are any: this list is never said to be all by which rows came in, and none in it
 *  means only that the call sees none (`registerImportsSeen`). A row not found may stand in the register all the same,
 *  unless one of them brought it in whole. */
// canon:wwwc20 — A "no" always says which kind it is
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:m3nb22 — A count is a disclosure
export type Searched = {
  readonly register: RegisterId;
  readonly lastRead: Instant | null;
  readonly by: readonly { readonly parts: readonly string[] | null; readonly filter: RowFilter }[];
  readonly others: "not_told";
  readonly unsearched: boolean;
};

/** Takes registers (`null` for all that are held), a filter, whether to leave out rows not known to stand in their
 *  register now, an order (the latest day first, the largest amount first, or as the register has them), a position (or
 *  `null`) and a limit, and answers the rows held that meet it; what was searched, and of which registers some rows
 *  were not; and whether some row met all but a bound on an amount or day that cannot be read. A register whose columns
 *  cannot answer a field is passed over and named in `cannot`.
 *
 *  A row is found by its latest version, of whichever period it is, and says which. It reads what is held and asks no
 *  source anything. What is searched for here is written nowhere: not in a log, a count or a refusal. No row comes into
 *  any other search of the record's by itself. A row kept from the call is not looked at, and `membersOnly` says that a
 *  file searched holds some (rule: what is kept inside the team). Admitted to a member's session, and to the assistant
 *  once the assisted part has come. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const searchRegisters: Op<
  {
    readonly registers: readonly string[] | null;
    readonly filter: RowFilter;
    readonly standing: boolean;
    readonly order: "latest" | "largest" | "as_filed";
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<RegisterRow> & {
    readonly searched: readonly Searched[];
    readonly cannot: readonly RegisterId[];
    readonly undetermined: boolean;
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | RegisterUnknown | FilterMalformed | PositionMalformed | AssistedWaits | NotASession,
  "look"
> = searchRegistersImpl;

/** No row of that id is held. */
export type RowUnknown = "row_unknown";

/** The row was removed, and a mark stands in its place; the facts `ground`, a code, and `at` say on what ground and
 *  when.
 *
 *  A row is removed by `removeRow`; or with the last document that kept it, when that is expunged through
 *  `intake/withholding`. Either way the mark keeps what the row was known by, as a digest keyed by a random number of
 *  the register's, which no answer, item or log gives, and which leaves in a team's copy for administrators alone; and
 *  no reading, of whatever import, brings the row in again: it is passed over, and nothing reopens it. The mark holds
 *  in every period of its part, since a file may be settled to another, or one of a longer period have the same entry,
 *  for a row of the same key; and in every part of the register for one whose kept cells are all the same. So a row of
 *  another year under that very key is passed over too, and counted as that. A row that stood in an expunged document
 *  and is kept in another too keeps those versions, and is passed over likewise (`RowStanding`, `not_read`). A kept
 *  file given up for its redacted copy removes only the rows whose cells the copy no longer has. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemovedAlready = "row_removed";

/** Takes a row, a position (or `null`) and a limit, and answers the row and its versions, the last in order first, then
 *  the earlier, then those out of order, by when they were read. One whose cells are kept from the call has none, and
 *  where each is so the row is refused as `not_a_session` (rule: what is kept inside the team). Admitted as
 *  `searchRegisters` is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const readRow: Op<
  { readonly row: string; readonly after: string | null; readonly limit: number },
  RegistersPage<RowVersion> & { readonly row: RegisterRow },
  ArgumentsMalformed | RowUnknown | RowRemovedAlready | PositionMalformed | AssistedWaits | NotASession,
  "look"
> = readRowImpl;

// ---- two files side by side ----

/** The two files are not of the same data (`DataOf`), so what one has and the other has not is no change; or they are
 *  one file. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export type NotSameData = "not_same_data";

/** How a row differs between two files, as `rowsBetween` answers it: what it did from the first to the second, by the
 *  meanings `RowStanding` gives; the version each has, `null` where it has none, or its cells went with an expunged
 *  document; and whether the difference can be cited, which it can where what both files say of the row is told to
 *  every member. */
export type RowBetween = {
  readonly row: RegisterRow;
  readonly did: "added" | "changed" | "gone" | "not_found";
  readonly before: RowVersion | null;
  readonly after: RowVersion | null;
  readonly citable: boolean;
};

/** Takes two files of the same data, which rows (those the second has and the first had not, those that read otherwise,
 *  those gone, or those not found), a position (or `null`) and a limit, and answers those rows; both files; and whether
 *  the first is the `earlier`, the `later`, or that can't be told.
 *
 *  Only a row of which both speak is answered, and it is `added` only where the first was read whole. What a file said
 *  of a row is told as `RowStanding` has it speak: that a hidden project's reading found the row as it had stood only
 *  to a call that sees that reading. So `others` is always the same: a row may stand in one of the two of which the
 *  other says nothing, or nothing that may be told here. It never says what a difference means, and gives no count. A row
 *  is left out where either version is kept from the call, and `membersOnly` says of the part that some of its rows are
 *  (rule: what is kept inside the team). Admitted as `searchRegisters` is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:m3nb22 — A count is a disclosure
export const rowsBetween: Op<
  {
    readonly first: string;
    readonly second: string;
    readonly which: RowBetween["did"];
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<RowBetween> & {
    readonly first: SourceFile;
    readonly second: SourceFile;
    readonly stands: "earlier" | "later" | "undetermined";
    readonly others: "not_told";
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | SourceFileUnknown | NotSameData | PositionMalformed | AssistedWaits | NotASession,
  "look"
> = rowsBetweenImpl;

/** `rowsBetween` answers no difference of that row between the two files. */
export type NoDifference = "no_difference";

/** One of the two files is told to have the row as it stood only to who sees the reading that found it so, and an
 *  extract would tell it to everybody. Once that file was read for an import every member may see, such as one for the
 *  team that covers the row, it can be cited; till then the version each file is told to have can be (`citeRow`). */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type DifferenceUntold = "difference_untold";

/** Takes two files of the same data and a row that differs between them, and makes that difference something to cite:
 *  each version of the row that one of the two has becomes a piece of content, as `citeRow` makes one, or is found, one
 *  or two of them, the first file's first; answered with the limit on use. Whoever cites the difference cites all of
 *  them. Each travels as an extract that tells what the other file says of the row, so both files are named also where
 *  one of them lacks it (`RowExtract.says`). Citing it tells nobody anything new of either file (`RowBetween.citable`).
 *  Admitted to a session of a member who holds contribute. */
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
// canon:hf5a4g — Every reference points at content, in one target vocabulary
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const citeDifference: Op<
  { readonly first: string; readonly second: string; readonly row: string },
  { readonly pieces: readonly [PieceNamed, ...PieceNamed[]]; readonly useLimit: UseLimit | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceFileUnknown
  | NotSameData
  | RowUnknown
  | RowRemovedAlready
  | NoDifference
  | DifferenceUntold
  | RowHeld,
  "authored"
> = citeDifferenceImpl;

// ---- a row as evidence ----

/** The row's document is held from use. */
export type RowHeld = "row_held";

/** Takes a row and which of its versions (by the document it is kept in, `null` for the latest), and makes the whole
 *  row a piece of content, or finds the one that stands, answering how anything cites it, and the limit on its use,
 *  which whatever shows the piece shows with it (`RowPlaces.limitOn`). Two versions with one place are one piece, since
 *  the row reads the same in both, and its extract tells which files have it so. The piece is of the kept file, whose
 *  cells are the source's own bytes as text, so no reading by a machine lowers it. Admitted to a session of a member
 *  who holds contribute. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const citeRow: Op<
  { readonly row: string; readonly document: string | null },
  PieceNamed & { readonly useLimit: UseLimit | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | RowUnknown | RowRemovedAlready | DocumentUnknown | RowHeld,
  "authored"
> = citeRowImpl;

/** A register's file as it is told outside the team: as `SourceFile` has it, but with no member's name, their reason or
 *  any document of the record, and saying of its period only whether a member confirmed it, and of the words of its
 *  standing where they stand, but for the document. Its fingerprint and size are each `null` of a source's answer to a
 *  query from which a column or something of any cell, cited or not, was left out as it arrived, since what was left
 *  out could be found from them by trying; and of a file that has no fingerprint any more, its document having been
 *  expunged, which is the one cause where `of` is no `answer`. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type FileTraveling = Pick<SourceFile, "data" | "origin" | "inside" | "of"> & {
  readonly confirmed: boolean;
  readonly dated:
    | Exclude<FileDate, { readonly dated: "member" }>
    | { readonly dated: "member"; readonly on: AsJson<When> };
  readonly standing: Pick<FileStanding, "standing" | "words"> & { readonly in: FilePassage["in"] | null };
  readonly bytes: number | null;
  readonly sha256: Sha256Hex | null;
};

/** A cited row as it travels in a case: that it is an extract; the register as it was described when the row was read;
 *  the headings and cells cited, `written` as `Cell` has it; the file its cells were kept from and the row's line; the
 *  fingerprint of the kept file it is cited in, which does not travel; the headings left out as it arrived; how the row
 *  stands in the register now, and whether it reads otherwise in the last version held than as cited; what every other
 *  file says of the row, as far as it is told to every member: `read_so`, as cited, `otherwise`, `gone` or `not_found`,
 *  and whether that file is the earlier or the later, or can't be ordered, with no cell of it; which other rows of the
 *  same data amend it, by how many, and whether it amends one, held or `not_held`; the names that may be a person's, so
 *  that whoever prepares the case weighs each; and the limit on its use, which is printed with it. A checker holds the
 *  cells to what the case quotes, and a difference to what the extracts of its pieces say of each other's file, and
 *  says that the files themselves must be obtained from their source to go further.
 *
 *  `row` and `registerId` are for the package that keeps them, to know in `rowsMovedAfter` what moved of this row and of
 *  its register: neither is ever stated in a case or told outside the team. The row is the one that the place shows now;
 *  once `period_corrected` is told of it the place may show another, so whoever keeps its id asks for the extract
 *  again, and goes by the id that this one gives. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RowExtract = {
  readonly is: "register_extract";
  readonly row: RowId;
  readonly registerId: RegisterId;
  readonly register: RegisterThen;
  readonly cells: readonly { readonly heading: string; readonly written: string | null }[];
  readonly source: FileTraveling;
  readonly line: number;
  readonly kept: Sha256Hex;
  readonly leftOut: readonly string[];
  readonly standing: RowStanding;
  readonly laterVersion: boolean;
  readonly says: readonly {
    readonly file: FileTraveling;
    readonly says: "read_so" | "otherwise" | "gone" | "not_found";
    readonly stands: "earlier" | "later" | "undetermined";
  }[];
  readonly amendment: { readonly of: "held" | "not_held" | null; readonly by: number };
  readonly names: readonly string[];
  readonly useLimit: UseLimit | null;
};

/** The document is no register's kept file, or the place is not one whole row or cells of one row. */
export type NotARow = "not_a_row";

/** Takes the handle, the call's context, a document and a place in it, and returns the extract that travels in its
 *  stead; or refuses. For the packages that prepare a case, which take no kept file whole. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export const extractOf: (
  registers: Registers,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Promise<Outcome<RowExtract, DocumentUnknown | NotARow | RowRemovedAlready | RowHeld>> = extractOfImpl;

/** The number in that column is of no space the registry keeps (`ColumnRole`), so nothing but a name would join the row
 *  to anyone. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type NameAlone = "name_alone";

/** The register has no column of that heading, or it holds no number of the register's own. */
export type NotAnIdentifier = "not_an_identifier";

/** Takes a row, the heading of a column that holds a number, and a person or organization of the registry, and says
 *  that the number is theirs: it is added to them in the registry, citing the row, and every row with that number then
 *  matches them. The registry's own refusal is passed on, such as that another holds it. Admitted to a session of a
 *  member who holds contribute. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:6w0wxd — Public registers
export const matchRow: Op<
  { readonly row: string; readonly heading: string; readonly entity: string },
  RegisterRow,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | RowUnknown
  | RowRemovedAlready
  | RowHeld
  | NotAnIdentifier
  | NameAlone
  | EntityUnknown
  | ForeignCode,
  "authored"
> = matchRowImpl;

/** What removing a row did: the row; the ground; whether a litigation hold covered it, or could not be asked; the
 *  copies of the kept files, each in the place of one that held it; and the documents the caller may see that a version
 *  of it was taken from and that hold it still, each of which stays as it is, readable, until a member redacts or
 *  expunges it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemoved = {
  readonly row: RowId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly copies: readonly InformationId[];
  readonly stillHeld: readonly InformationId[];
};

/** A file that holds this row, or a later version of it, is being kept at this moment, so it can't be removed whole.
 *  Ask again shortly: that ends by itself. */
export type RowBeingKept = "row_being_kept";

/** Takes a row, a ground and a reason, and removes the row in every version. Each kept file that held it gives way to a
 *  redacted copy in which the row's cells are empty, so that every other row keeps its place, and whatever cites the
 *  file is flagged. Each does so in a commit of its own, the first with the row's mark; from then on the row is read by
 *  nobody and in no answer. After the last it is removed, for good, and told so once under each of its ids
 *  (`rowsMovedAfter`). Where it was stopped before that, asking again finishes it, on the ground then given; only then does it answer `row_removed`. A
 *  mark stays, with the ground, by whom and when, and no later reading brings that row in again (`RowRemovedAlready`).
 *  The file at the source is not reached, nor a document of the record it was taken from, which is answered. The reason
 *  is kept for good, so it never holds what was removed, and one that begins with a web address, which might be a paid
 *  result's and nothing more, is refused (`reason_malformed`). Under a litigation hold the confidential ground is refused,
 *  and the others proceed, as `intake/withholding`'s `expungeDocument` has it, whoever placed the hold and the
 *  administrators being told where the material is unlawful to hold (`rowsRemovedUnderHold`). Admitted to a session of
 *  a member who holds contribute. Rung: terminal; it asks for the member's password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removeRow: Op<
  { readonly row: string; readonly ground: ExpungeGround; readonly reason: string },
  RowRemoved,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | RowUnknown
  | RowRemovedAlready
  | RowBeingKept
  | DemandKindUnlisted
  | GroundIncomplete
  | ReasonMalformed
  | HoldInPlace
  | HoldUnknown
  | OverLimit
  | FilesUnavailable,
  "authored"
> = removeRowImpl;

/** A place in the list `rowsRemovedUnderHold` answers: opaque. */
export type RowRemovalPosition = Branded<number, "RowRemovalPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the rows removed by
 *  `removeRow` while a litigation hold covered them, or could not be asked, one for each kept file that gave way so,
 *  since each goes in its own commit, with that file (`over`), by which the hold's placers are found, for the package
 *  that keeps the holds, which alone can tell the hold's placer and the administrators. It leaves with no export.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const rowsRemovedUnderHold: (
  registers: Registers,
  after: RowRemovalPosition | null,
  limit: number,
) => {
  readonly removed: readonly {
    readonly position: RowRemovalPosition;
    readonly row: RowId;
    readonly over: InformationId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: RowRemovalPosition | null;
} = rowsRemovedUnderHoldImpl;

/** A place in the feed `rowsMovedAfter` answers: opaque. */
export type RowMovePosition = Branded<number, "RowMovePosition">;

/** Something that changed what is held of a row or of its register: the row reads otherwise in the last version of it,
 *  went from the register, came back, was looked for and not found, or is looked for no longer; it is held under
 *  another period since that of a file was corrected, where its id answers for it as before (`RowId`), or a version of
 *  it is, as another row's; it was removed here (`removeRow`, or with the last document that kept it), which is told
 *  once under each id that named it then (`RowId`), so that whoever kept an older one hears of it; or the limit on
 *  its use changed, or what is said of the register itself, its name, who publishes it or its address; or the record
 *  came to tell otherwise from where a file of it came (`FileOrigin`), the document it was read from having been
 *  expunged or its address cut back, or its fingerprint having gone with such a document or come back with
 *  another, which any row read from that file states (`origin_changed`). Each of these is told
 *  once for the register, `row` being `null`.
 *
 *  `act` is the ground on which a row was removed and whose act it was, by which whoever quotes it has the words go the
 *  same way (`wayOfText` of `intake/withholding`): told of these two grounds alone, and `null` where an order or a demand
 *  required it, or where a copy of the team doesn't tell. Of `origin_changed` none is told: it is of one file of the
 *  register, and says not of which, so that by it what quotes a row of another file would go for good. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type RowMoved = {
  readonly position: RowMovePosition;
  readonly register: RegisterId;
  readonly at: Instant;
} & (
  | {
      readonly row: RowId;
      readonly did: "changed" | "gone" | "came_back" | "not_found" | "not_read" | "period_corrected";
    }
  | { readonly row: null; readonly did: "use_limit_changed" | "register_changed" | "origin_changed" }
  | {
      readonly row: RowId;
      readonly did: "removed";
      readonly act: {
        readonly ground: { readonly ground: "confidential" | "unlawful_to_hold" };
        readonly by: Actor;
      } | null;
    }
);

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what changed of the rows
 *  held, oldest first, one put back since included, with the position to read the next after. It is written in the
 *  commit that made the change, but for what the profiles changed and an address cut back, of which nobody tells this
 *  package: `register-rows` finds those in the firing that follows. A reading that finds a row as it was tells nothing, nor does a file that is not the
 *  last to speak of it (`RowStanding`). It is for a package that holds something resting on a row, such as a case
 *  checked and held. Internal: it applies no sight, and gives no cell. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:8ghvb1 — Undetermined is a first-class answer
export const rowsMovedAfter: (
  registers: Registers,
  after: RowMovePosition | null,
  limit: number,
) => { readonly moved: readonly RowMoved[]; readonly next: RowMovePosition | null } = rowsMovedAfterImpl;

// ---- for `slice/register-imports`: a file as it is read, and its rows as they arrive ----

/** Takes the handle, a register as it is read (`null` where several are asked at once) and a filter, and answers the
 *  filter in its one form (`RowFilter`), or why it can't be answered. */
export const filterFor: (
  registers: Registers,
  read: RegisterRead | null,
  filter: RowFilter,
) => Outcome<RowFilter, FilterMalformed | FilterUnanswerable, { readonly facts: readonly RefusalFact[] }> =
  filterForImpl;

/** The file rows were read from, as a reading knows it when it has read it: the document of the record it is, and which
 *  arrival of it is told, both `null` where this program read it at its source; there `address`, where it was served,
 *  else `null`, for of a document capture is asked (`sourceFileOf`); whether it was served or given, and when, kept
 *  here since capture can't say it of a document expunged; when the source says it was last changed, `null` where it
 *  does not say; whether a column, a line or something of any cell was left out as it arrived (`cut`), by which its
 *  fingerprint travels or not (`FileTraveling`); its SHA-256, by which the file is known; and the rest as `SourceFile`
 *  has it. */
export type FileReadFrom = {
  readonly document: InformationId | null;
  readonly arrival: ArrivalId | null;
  readonly address: string | null;
  readonly came: FileOrigin["came"];
  readonly at: Instant;
  readonly changed: string | null;
  readonly cut: boolean;
  readonly sha256: Sha256Hex;
} & Pick<SourceFile, "inside" | "bytes" | "of">;

/** A file as a reading gives it to be set against what is held: where it came from; which data it holds, and who
 *  confirmed that, `null` for one whose period nobody has; its own date and its standing; the reason a member gave for
 *  bringing in a lesser file, `null` for none, by which `WhyLesser` is told; how far it speaks of rows it does not
 *  hold; and when the rows it was to look for were listed (`rowsMeeting`). */
export type FileToPlace = {
  readonly from: FileReadFrom;
  readonly data: DataOf;
  readonly confirmed: SourceFile["confirmed"];
  readonly dated: FileDate;
  readonly standing: FileStanding;
  readonly reason: { readonly reason: string; readonly by: Actor; readonly at: Instant } | null;
  readonly speaks: SpeaksFor;
  readonly listed: Instant;
};

/** What a reading keeps of a file once the document it was read from is expunged: the file's id, in the place of its
 *  digest. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type FileOnceGone = Omit<FileToPlace, "from"> & {
  readonly from: Omit<FileReadFrom, "sha256"> & { readonly sha256: null; readonly file: SourceFileId };
};
/** Takes the handle, a register, a part and a file of it as a reading knows it, whose document is being expunged, and
 *  answers the id that file is held by; of one that nothing holds, an id that tells nothing of its bytes. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const sourceFileIdOf: (
  registers: Registers,
  register: RegisterId,
  part: string,
  from: FileReadFrom,
) => SourceFileId = sourceFileIdOfImpl;

/** Takes the handle, a call, a register and a file as a reading knows it, or keeps it once its document is gone, and
 *  answers it as that call is told it now, as a
 *  member has settled it since: the one place that says what a file is and where it came from, for a row, a reading and an
 *  extract. Of a document that is one arrival, the last by a fetch when it is read, else the first: its address is what
 *  capture says of it at each telling, and the rest stays as it was noted. */
export const sourceFileOf: (
  registers: Registers,
  ctx: CallContext,
  register: RegisterId,
  file: FileToPlace | FileOnceGone,
) => SourceFile = sourceFileOfImpl;

/** What tells a row among those of its part: a digest of its key, or, where it has none, of its kept cells. Rows of one
 *  `RowKnown` are told apart by their cells (`RowId`). It is a text, all of one length, and rows are compared in its
 *  order. */
export type RowKnown = Branded<string, "RowKnown">;

/** The kept cells of a row that arrived, as they go into a file, with the digests it is compared by and the view of the
 *  profiles its addresses were read by: a text that a caller sets aside, gives back and says nothing of. */
export type RowKept = Branded<string, "RowKept">;

/** A row as it arrived, cut down to the columns kept and with the contacts found left out of it (`RowCutter` of
 *  `found/register-files`): its line; what tells it; its cells; whether the filter asks for it, and whether it can't be
 *  told, an amount or a day in it that the filter bounds being unreadable; and the headings of the cells something was
 *  left out of. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowArrived = {
  readonly line: number;
  readonly known: RowKnown;
  readonly kept: RowKept;
  readonly wanted: boolean | "undetermined";
  readonly emptied: readonly string[];
};

/** Takes the handle, a register as it is read, the filter in its one form, what a file of it tells of itself and a row
 *  of that file, and answers the row as it is taken, or why not. A cell of a column that isn't kept may still say what
 *  the one after it is, as "Home phone" does of a number (`rowCutter` of `found/register-files`). The columns not kept
 *  and the contacts found are left out before anything else (`PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`), so what it answers may be stored. The filter reads
 *  cells here as in a search. A row that isn't wanted is answered too, since it may be one held that now reads
 *  otherwise (`rowsMeeting`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const arrivingRow: (
  registers: Registers,
  read: RegisterRead,
  filter: RowFilter,
  told: RegisterFileOpened["told"],
  row: RowStated,
) => Outcome<RowArrived, RowNotTaken> = arrivingRowImpl;

// ---- for `slice/register-imports`: comparing, marking and keeping rows ----

/** That rows of a part can be compared now; and `settled`, what a member has settled of this very file, where it was
 *  read before, `null` where nobody did or the file isn't known yet. A reading goes by it: where it covers something
 *  else than the reading listed its rows by, that begins the file anew; a date or a standing it takes as it goes on. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export type PartHeld = {
  readonly settled: Pick<SourceFile, "data" | "confirmed" | "dated" | "standing"> | null;
};

/** Takes the handle, a register as it is read, a part and the file once it was read to its end (`null` before), and
 *  answers that the part's rows can be compared; or `null` while they can't: a file of it is being kept, an expunged
 *  file's marks are not all written, a file is still being moved to where it was settled, or rows are still to be known
 *  by a new key. `register-rows` ends each of them by itself, so it is asked again at a later turn. A file that waits
 *  for its verdict, or is held from use, holds nobody up: its rows are compared by digests listed as it was kept. That
 *  one reading at a time compares and keeps rows of a part is the caller's to see to; were there two, `markRows` would
 *  refuse the later. */
export const partStands: (
  registers: Registers,
  read: RegisterRead,
  part: string,
  file: FileReadFrom | null,
) => PartHeld | null = partStandsImpl;

/** A row held that a filter covers, and what tells it. */
export type RowCovered = { readonly row: RowId; readonly known: RowKnown };

/** The most rows of one stretch, those that came and those covered counted together. */
export const STRETCH_ROWS_MAX: 2000 = STRETCH_ROWS_MAXImpl;

/** Takes the handle, a register as it is read, which data the file holds, the filter in its one form, what to read
 *  after (`null` for the start) and a limit, at most `STRETCH_ROWS_MAX`, and answers the rows held that the filter
 *  covers, in the order of `RowKnown`. A row is covered where any version held of it meets the filter, so one amended
 *  until it no longer does is still looked for; one gone or not found is too, since it may come back; one that is
 *  `not_read` or removed never is. Of a row whose files are all out of use nothing is read, and only a filter that asks
 *  for nothing covers it. Rows of one `RowKnown` are never parted, so a page may pass its limit by them. A reading
 *  lists them once `partStands` answers and its file, opened, has said what it covers, and before its rows arrive,
 *  since by them it judges which lines to drop, and goes by that list to its end. It reads files, so no transaction is
 *  open around it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const rowsMeeting: (
  registers: Registers,
  read: RegisterRead,
  data: DataOf,
  filter: RowFilter,
  after: RowKnown | null,
  limit: number,
) => Promise<{ readonly rows: readonly RowCovered[]; readonly next: RowKnown | null }> = rowsMeetingImpl;

/** How far what came speaks of the rows it does not hold: `whole`, a file of the part read to its end with every line
 *  of it taken; `lines_unread`, one of which some line was not; `answer`, a source's answer to a query, or a small part
 *  of a file. */
// canon:wwwc20 — A "no" always says which kind it is
export type SpeaksFor = "whole" | "lines_unread" | "answer";

/** A stretch of what came, to be set against what is held: the register as it is read, the file, and the stretch, by
 *  `RowKnown`: after which (`null` for the start) and up to which, itself included (`null` for the end). `came` is
 *  every row that came there and is wanted or covered, in that order and no other; `dropped`, which `RowKnown` of these
 *  stood on a line dropped as it arrived too, for what tells a dropped line is all that its caller sets aside of it;
 *  `covered`, the rows held there for which this file speaks, of those `rowsMeeting` listed before it arrived, which
 *  its caller judges: of an answer for one number, that number's alone. `came` and `covered` are together at most
 *  `STRETCH_ROWS_MAX`, but that rows of one `RowKnown` are never parted. */
export type RowsAgainst = {
  readonly read: RegisterRead;
  readonly file: FileToPlace;
  readonly after: RowKnown | null;
  readonly upTo: RowKnown | null;
  readonly came: readonly RowArrived[];
  readonly dropped: readonly RowKnown[];
  readonly covered: readonly RowCovered[];
};

/** A row to be kept, new or read otherwise, with the row held that it is a version of: a text that a caller sets aside
 *  and gives to `keepRows`. */
export type RowToKeep = Branded<string, "RowToKeep">;

/** What a stretch came to: how many rows are new, read otherwise as the last said of them, are gone, were not found,
 *  stand as they were, among them what an earlier file has as the one after it does, came in `behind` what is shown of
 *  a row held, as an earlier version or one out of order, and were passed over since a member removed them; and the
 *  rows to be kept, new or read otherwise. It carries besides, unseen, how each row is to be marked and what was held
 *  then, so `markRows` takes the very value answered, and throws at any other. */
export type StretchCompared = Branded<
  {
    readonly rows: {
      readonly added: number;
      readonly changed: number;
      readonly gone: number;
      readonly notFound: number;
      readonly held: number;
      readonly behind: number;
      readonly passedOver: number;
    };
    readonly keep: readonly RowToKeep[];
  },
  "StretchCompared"
>;

/** Takes the handle, the call's context and a stretch, and answers what it came to. This is the one place that says
 *  which row is which, for a reading, a plan's count and a plan's sample alike:
 *
 *  1. Rows of one `RowKnown` are told apart first by all their kept cells: one that came and one held that agree in
 *     them are one row, as often as both have it.
 *  2. Where the register has a key, and it stands on one row alone in what came, those dropped counted, and on one
 *     alone of those held, the two are one row, which reads otherwise. Whatever else came is new where `wanted` is
 *     `true`, and else nothing, one `undetermined` being counted by the caller; whatever else is held did not come.
 *  3. A row that did not come is judged where it is `covered`: `gone` only where the file is `whole` and the register
 *     has a key, which stands on no row that came; else not found (`RowStanding`). Of a row not covered, and of one
 *     that is `not_read` or removed since, nothing is said.
 *  4. What came is set against what is held of the row where the file takes its place: the version just before it in
 *     order; of a file out of order, the latest. What that makes of the row, and what stays as the files after it had
 *     it, the table at `RowStanding` says. A file that takes no place yet is placed for this stretch as it would be.
 *  5. A row whose mark stands (`RowRemovedAlready`) is passed over, whether it came by its key or by its cells.
 *
 *  Cells are compared as the source wrote them after contacts were left out, with what is kept of an address where both
 *  were read by one view of the profiles. Where the views differ, a town or a postal code that both tell is compared
 *  still, and a neighborhood or a district is not, since the view may be what moved it: what the later view tells of
 *  the address is filled in with its instant (`Cell.read`). So a street changed for another is no change here where
 *  what is kept of both is the same, or differs in those two alone while the views do. And where a telephone number was
 *  left out of a cell that now holds a number written just as a figure is, nobody can tell whether it is the same one,
 *  which only the cell before it named: that is no change either, and the row stays as it was held, without it.
 *
 *  It writes nothing, reads files, and runs with no transaction open; asked twice it answers the same. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const setAgainstHeld: (
  registers: Registers,
  ctx: CallContext,
  stretch: RowsAgainst,
) => Promise<StretchCompared> = setAgainstHeldImpl;

/** Since the stretch was compared something of its part changed: a row or a kept file of it was removed, rows of it
 *  were kept or marked, a member settled a file of it, this one too, or what is said of the register changed. Nothing
 *  was written. `partStands` is asked again, the stretch is compared again, by what it answers of this file, or, where
 *  `registerRead` says that the register changed, the reading ends. */
export type ComparedStale = "compared_stale";

/** Takes the handle, the open transaction of the reading, which it joins, the call's context, which reading it is, and
 *  what `setAgainstHeld` answered in this same call; and writes how the rows of that stretch stand now, by the table at
 *  `RowStanding`, with what a later view tells of an address. In the same transaction each that moved is told
 *  (`rowsMovedAfter`), and each kept file it stands in is set `modified` at its source, which flags what cites it. A
 *  row that reads otherwise moves only as `keepRows` keeps it. With the first stretch the file is noted, and by whose
 *  reading; where nothing moves by it, whom that is told to, and whether anything goes by it, is `FileOrder`'s.
 *
 *  It waits for nothing. It asks again here whether the part and the register are as they were compared, and else
 *  refuses, writing nothing. If the caller throws, all of it is undone, the flags among it, with the caller's own
 *  writes: a reading writes its counts and its place in the same transaction, so no stretch counts twice. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export const markRows: (
  registers: Registers,
  tx: Transaction,
  ctx: CallContext,
  reading: ReadingId,
  compared: StretchCompared,
) => Outcome<true, ComparedStale> = markRowsImpl;

/** What is to be kept as one file: the register as it is read; the reading, and which of the files it keeps this is,
 *  counted from 1; the file its rows were read from (`source`), how it was fetched and by which host it was served,
 *  both `null` of a document; the member whose bringing in it is; and its rows, no more than one file holds
 *  (`KEPT_FILE_MAX`): given afresh at each call of `rows`. */
export type RowsKeep = {
  readonly read: RegisterRead;
  readonly reading: ReadingId;
  readonly file: number;
  readonly source: FileToPlace;
  readonly fetch: PartOfRegister["fetch"];
  readonly servedBy: string | null;
  readonly by: Actor;
  readonly rows: () => AsyncIterable<RowToKeep>;
};

/** What was kept: the document, `null` where every row of it had been removed meanwhile, so that no file was made; how
 *  many rows came in, how many read otherwise and how many came in behind what is shown (`StretchCompared`); and how
 *  many were passed over at the last moment. */
export type RowsKeptNow = {
  readonly document: InformationId | null;
  readonly added: number;
  readonly changed: number;
  readonly behind: number;
  readonly passedOver: number;
};

/** What is said of the register is no longer what the rows were read by (`RegisterStamp`), so none is kept. */
export type RegisterMoved = "register_moved";

/** Takes the handle, the call's context, what is to be kept, and what the caller writes in the same commit, and files
 *  the rows as one capture (`admitRegisterPart` of `intake/gathering`), then commits them here. It opens its own
 *  transactions, waits between them, and is called with none open.
 *
 *  1. *Meant.* In one commit it asks again whether the register is as it was read, whether the document the rows came
 *     from is in use and limited to nobody, and of each row whether it was removed meanwhile, which leaves it out; and
 *     writes that this file of this reading is to be kept, its rows being put by. While the marks of an expunged file
 *     of the part are still being written it is `compared_stale`, and is asked again once `partStands` answers; so it
 *     is where a member settled the file to cover something else since its rows were compared. A date they settled is
 *     gone by as the rows are kept. From here on the register is in use (`RegisterInUse`), and no row of the file can
 *     be removed until it is kept (`RowBeingKept`).
 *  2. *Filed.* Why it came in beside a better one (`WhyLesser`), where a member said, stays with the document, as
 *     that member's. Bytes the record holds already are this file only where they were filed under this meaning; else
 *     the file is told apart by blank lines, which hold no row, and filed as its own. Of a register a member named, the
 *     file's name gives the id and never their words, which may be expunged (`forgetNamedWords`).
 *  3. *Kept.* In one commit the rows are held, what moved is told, where a row's last version is another now, the files
 *     in which the one before stands are set `modified`, and `also` is called with the transaction, so that a reading's
 *     place moves with its rows. Each version has the register as it is described there and then (`RowVersion.then`),
 *     so that no words expunged since the reading began come back. A row that went meanwhile with another file is held
 *     as one kept in two files is (`RowRemovedAlready`). It waits for nothing. If `also` throws, all of this commit is
 *     undone and the file stays as filed.
 *
 *  Asked again for the same file of the same reading, after a stop anywhere or after it was all done, it files nothing
 *  twice: it does what is left, and calls `also` in a transaction of its own where the rows were kept already. What a
 *  reading that was cut never asks for again `register-rows` ends, since a file that is filed is evidence. A refusal
 *  before the file was filed leaves nothing. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const keepRows: (
  registers: Registers,
  ctx: CallContext,
  keep: RowsKeep,
  also: (tx: Transaction, kept: RowsKeptNow) => void,
) => Promise<
  Outcome<
    RowsKeptNow,
    RegisterMoved | ComparedStale | MemberGone | DocumentUnknown | DocumentNotInUse | DocumentLimited | FilesUnavailable
  >
> = keepRowsImpl;

// ---- for `slice/register-imports`: what a reading came to, and what it says of itself ----

/** Where a kept file stands, and what moves it on:
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | the first commit of `keepRows` | `meant` |
 *  | `meant` | its last commit | `waits`: its rows are held and compared, and none of their cells is read |
 *  | `meant` | it can't be filed, or is expunged as soon as it was | none: what was put by goes |
 *  | `waits` | file safety released it | `taking`, while `register-rows` makes its index |
 *  | `taking` | its index is whole | `ready` |
 *  | any but `meant` | it gives way to its copy (`removeRow`) | the copy `waits` in its place, with the rows left |
 *  | any but `meant` | it is expunged | `barring`, while the marks of its rows are written |
 *  | `barring` | all are written | `gone`; nothing leads out |
 *  | `ready`, `taking` | a team's copy is put back | `waits` |
 *
 *  That a file is held from use is no state: file safety is asked at each use, so a file it holds gives no cell, no
 *  match and no count of matches whatever its index has. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type KeptState = "meant" | "waits" | "taking" | "ready" | "barring" | "gone";

/** One file a reading kept: which of its files it is, its document, `null` until it is filed; where it stands; and why
 *  file safety holds it from use now, `null` where it doesn't, and while a first scan is awaited. Where the scanner
 *  gave no answer, file safety still judges, and this says `scanner_unreachable`: a later scan may release the file. */
export type KeptOf = {
  readonly file: number;
  readonly document: InformationId | null;
  readonly stands: KeptState;
  readonly heldFrom: ForeignCode | null;
};

/** Takes the handle and a reading, and answers what became of the files it kept, in their order, and how many rows it
 *  added, how many read otherwise than before and how many came in behind what is shown: counted once, as they were
 *  kept, and as they were though one was removed since. A reading waits by it: it has ended once every file is `ready`,
 *  held from use or gone. It writes nothing. */
export const keptOf: (
  registers: Registers,
  reading: ReadingId,
) => { readonly files: readonly KeptOf[]; readonly added: number; readonly changed: number; readonly behind: number } =
  keptOfImpl;

/** Takes the handle, the call's context, a reading, which rows, a position (or `null`) and a limit, and answers the
 *  rows it added, those that read otherwise than before, each with the version it replaced, those of which a version
 *  came in behind the one shown, each with that version, and those it found gone or did not find. That the call may see
 *  the reading is the caller's to have judged. */
export const rowsOfReading: (
  registers: Registers,
  ctx: CallContext,
  reading: ReadingId,
  which: "added" | "changed" | "behind" | "gone" | "not_found",
  after: string | null,
  limit: number,
) => Promise<
  Outcome<
    RegistersPage<{
      readonly row: RegisterRow;
      readonly before: RowVersion | null;
      readonly behind: RowVersion | null;
    }>,
    PositionMalformed
  >
> = rowsOfReadingImpl;

/** Takes the handle, the open transaction in which a reading ends whole, which it joins, the reading, its register,
 *  when it ended, and of each part it read whole how many bytes and rows that proved to have, and which files its
 *  source said are unchanged, each of which counts as given again then; and notes it. It is the one place that keeps
 *  that a register was read whole, and how big it proved; when what is held changed, `markRows` and `keepRows` note as
 *  they write it. Whether the reading changed something is known here, and decides who is told of it (`RegisterHeld`).
 *  A part has one size, whichever periods its files are of: that of the file its source last gave; or, where it gave
 *  none here, of the document whose own date is the latest of the part's. Of any other no size is noted. A plan's count
 *  never is, since a plan is its maker's alone. */
// canon:m3nb22 — A count is a disclosure
export const noteRead: (
  registers: Registers,
  tx: Transaction,
  note: {
    readonly reading: ReadingId;
    readonly register: RegisterId;
    readonly at: Instant;
    readonly parts: readonly { readonly part: string; readonly bytes: number; readonly rows: number }[];
    readonly unchanged: readonly SourceFileId[];
  },
) => void = noteReadImpl;

/** Takes the handle, the open transaction of `expungeRegisterWords` of `slice/register-imports`, which it joins, a
 *  register a member named, the ground, the member whose act it is and what the litigation hold's check answered of the
 *  whole store, and has every version of what was said of it before the one that stands removed (`forgetStatedWords` of
 *  `slice/register-list`), answering `true`; `false` where there is none; or refuses. In either case it writes nothing.
 *  A name, a source or an address that only a version removed had goes from the versions of rows too (`RegisterThen`),
 *  which then say what stands now; no kept file has them (`keepRows`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetNamedWords: (
  registers: Registers,
  tx: Transaction,
  register: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<boolean, GroundIncomplete | HoldInPlace | HoldUnknown> = forgetNamedWordsImpl;

// ---- the slot ----

/** Answers the imports of a register that the call may see: each one's parts, `null` for all, its filter, its last
 *  reading that ended whole, `null` for none, and whether a reading is one of its own (`has`). The package that fills this applies the sight, since it alone knows whose
 *  an import is. It waits for nothing. */
// canon:m3nb22 — A count is a disclosure
export type ImportsSeen = (
  ctx: CallContext,
  register: RegisterId,
) => readonly {
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly last: { readonly reading: ReadingId; readonly at: Instant } | null;
  readonly has: (reading: ReadingId) => boolean;
}[];

/** Answers by what filter a reading asked a file, by its SHA-256, narrowed to the number where the file is an answer
 *  for one; and whether every member may see that import now. By it `slice/registers` judges of which rows a file
 *  speaks (`RowStanding`), and tells the filter to nobody. `open` is asked once, as the first rows of the file are
 *  marked, and noted with the file (`FileOrder`). It waits for nothing. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type AskedOfFile = (
  reading: ReadingId,
  file: Sha256Hex,
) => { readonly filter: RowFilter; readonly open: boolean };

/** Takes the handle and the two that `slice/register-imports` answers, and registers them; there is one of each. By it
 *  a search says what brought rows in (`Searched.by`), a register when it was last read and how big it is, beyond what
 *  every reader may know (`RegisterHeld`, `Figure`), and a register the profiles list no longer is told where nothing
 *  of it is held (`RegisterFrom`). Until they are given, and where one throws, each answers as it does to a call that
 *  sees no import, which nothing it says denies, and a file speaks only of the rows something was written of. */
// canon:wwwc20 — A "no" always says which kind it is
export const registerImportsSeen: (
  registers: Registers,
  seen: ImportsSeen,
  asked: AskedOfFile,
) => Outcome<true, SlotFilled> = registerImportsSeenImpl;

// ---- for the packages below and above ----

/** Takes the handle and a document, and answers which register and part it keeps rows of, or `null` where it is no kept
 *  file. One is known from the commit in which capture files it, by how it arrived (`register_part` of `Arrived.came`),
 *  and until its rows are held here `kept` is `null`. It is the one answer of what is a kept file, for content and for
 *  `intake/text` alike (`rowPlaces`), asked at each call. While a document is being expunged it still answers. It waits
 *  for nothing and applies no sight. */
export const keptFileOf: (
  registers: Registers,
  document: Id<string>,
) => { readonly kept: { readonly register: RegisterId; readonly part: string } | null } | null = keptFileOfImpl;

/** Takes the handle, and returns what `slice/content` asks of a document that is a register's kept file, at most
 *  `ROWS_ANSWER_MAX` bytes of cells at a time. `holds` is `keptFileOf`; given to `intake/text` too, for its
 *  `registerRegisterFiles`, it tells it that the document is not to be read into the text of the record. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const rowPlaces: (registers: Registers) => RowPlaces = rowPlacesImpl;

/** Takes the handle, and returns what `intake/text` asks, by its `registerRegisterFiles`, of the files that rows were
 *  read from: which documents each was read from, and which keep rows of it, a copy in a kept file's place among them.
 *  A file that has no fingerprint any more (`SourceFile`) isn't told of. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const filesRead: (registers: Registers) => FilesRead = filesReadImpl;

/** Takes the handle, the call's context and at most `REGISTERS_PAGE_MAX` rows, and returns each in the order asked, or
 *  `null` for one not held, removed or held from use, as many from the first as `ROWS_ANSWER_MAX` holds and one at
 *  least; asking more than that is a defect and throws. It is for the packages
 *  that read rows into money or other facts, which they do only at a member's request. */
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export const rowsNamed: (
  registers: Registers,
  ctx: CallContext,
  rows: readonly RowId[],
) => Promise<readonly (RegisterRow | null)[]> = rowsNamedImpl;

/** Takes the handle, and returns what withholding asks before a document is limited to projects
 *  (`registerRestingReader`): what rests on each document that is no edge of the record, which is the rows of the whole
 *  team's taken from it, and those of a file being kept, from the first commit of `keepRows`. A reading or a count
 *  under way that takes some is `slice/register-imports`' to say (`registerImportsResting`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registersResting: (registers: Registers) => RestingReader = registersRestingImpl;
