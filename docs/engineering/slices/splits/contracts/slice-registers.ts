// The contract of `slice/registers`: the public registers a team can bring in, and the rows held of them. It says what
// each register is, how big and how its files are read, those the profiles list and those a member names; and it keeps
// the rows, to be searched, set against what a later file says, cited as evidence and removed. It alone says which row
// is which, how each stands in its register, and what may not come in again.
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

import type { View } from "@civicsmith/found-jurisdictions";
import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type {
  CellRead,
  ColumnLeftOut,
  DayOrder,
  FileTold,
  FileUnread,
  NamePart,
  ReadFrom,
  RegisterBytes,
  RegisterForm,
  RowNotTaken,
  RowStated,
  readStretch,
} from "@civicsmith/found-register-files";
import type { ArrivalId, Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { FilesUnavailable, OverLimit } from "@civicsmith/intake-captured-files";
import type { AddressCode, Fetching, MemberGone, OwnHost } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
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
import type { Contents, PieceNamed, RowPlaces, UseLimit } from "@civicsmith/slice-content";
import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/slice-looks";
import type { PositionMalformed, ReasonMalformed, SlotFilled } from "@civicsmith/slice-standing-acts";
import type { AsJson, Entities, EntityId, EntityUnknown, SpaceUnknown } from "@civicsmith/substrate-entities";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, the kind of id of a named
 *  register and its dependencies. Exported are the registers a member named; the marks left where a row was removed,
 *  for administrators alone; how big each register proved and when; and of each row what no file says: its id, the
 *  place of each version, how it stands and since when, which reading found it so, and what was filled in of its
 *  addresses. Its cells are not: they are made again from the files kept, which are exported as every document is,
 *  whoever they name. Never exported are the indexes, a file still being kept, and who removed a row under a hold. No
 *  table keeps what a member searched for by `searchRegisters`. None asks who gave the team something, so none is a
 *  source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope>;

/** The id kind of a register a member named: prefix `NREG`, opaque. */
export declare const NAMED_REGISTER_ID: IdKind<"NREG">;

/** A register's id: for one Civicsmith knows, the key the active profiles list it under; for one a member named, its
 *  id of the kind above. */
export type RegisterId = Branded<string, "RegisterId">;

/** The bundle type of a register a member named, given by the composition root to `kernel/record`'s
 *  `bindRecordPackage`. It is written by a member's own act, and its changes stay in its history. */
// canon:97q32s — A member authors every transition that binds
export declare const REGISTERS_BUNDLES: readonly [BundleType];

/** Registers' handle, given by the composition root to the packages that fill its slots or read by it. */
export type Registers = Branded<object, "Registers">;

/** What the active profiles say of one public register, as last read at its source (`read`): the key it is listed
 *  under; what it is of, its name, who publishes it, the address a person reads it at, who may read it, and on what
 *  basis they say so; its files, each a part, with the sizes its source states; how they are written; what each column
 *  holds, or why it is left out; the columns that together tell one row from another; the key of the limit on its use,
 *  `null` for none; the addresses it answers at for one number of a kind, `{value}` standing where the number goes, for
 *  a member to follow; and those at which it gives the rows with one number, written as its files are, by which a
 *  filter that asks for numbers alone is read in place of the whole. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type ListedRegister = {
  readonly key: string;
  readonly kind: RegisterKind;
  readonly name: string;
  readonly source: string;
  readonly address: string;
  readonly access: RegisterAccess;
  readonly basis: string;
  readonly read: Instant;
  readonly files: readonly (RegisterFile & { readonly bytes: number | null; readonly rows: number | null })[];
  readonly form: RegisterForm;
  readonly columns: readonly RegisterColumn[];
  readonly keyed: readonly string[];
  readonly limit: string | null;
  readonly answers: readonly { readonly is: IdentifierIs; readonly address: string }[];
  readonly rowsFor: readonly {
    readonly is: IdentifierIs;
    readonly space: string | null;
    readonly address: string;
  }[];
};

/** A limit on use as the profiles give it, with the hosts, and the headings that together, tell a register under it. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type ListedLimit = UseLimit & {
  readonly limit: string;
  readonly hosts: readonly string[];
  readonly headings: readonly string[];
};

/** Takes the view of the active profiles, and answers the registers they list and the limits they know. It is given by
 *  the package that keeps the profiles (`found/jurisdictions`). */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export type ListedReader = (view: View) => {
  readonly registers: readonly ListedRegister[];
  readonly limits: readonly ListedLimit[];
};

/** What is given at startup, among it: this package's own space of derived files, where the indexes of its rows are
 *  held; its holds on ops, the record (with `REGISTERS_BUNDLES`) and the scheduler; the handles of fetch, by which a
 *  register is measured and looked at, gathering (rows are kept by it), review (the documents held) and withholding (a
 *  document gives way to its copy, or is expunged); the active profiles' view, and the registers they list; the team's
 *  time zone, `null` for none, when days are read in UTC; and whether a kind of lawful demand is one the profiles
 *  list. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegistersStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly view: ViewReader;
  readonly listed: ListedReader;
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
 *  or a stop left to do: a file whose keeping was begun (`KeptState`), the marks of an expunged file's rows, and rows
 *  to be known by another key. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:aqe6nw — What a consumer costs a team
export type RegisterRowsConsumer = "register-rows";

/** Takes what is given; registers with withholding its forgetter, which does what `RowRemovedAlready` says of a
 *  document that is removed; registers its consumer; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, before `slice/register-imports`. The root then gives `rowPlaces` to
 *  content, its `holds` to `intake/text`, and `registersResting` to withholding. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const startRegisters: (
  start: RegistersStart,
) => Outcome<
  Registers,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** What registers' exported rows say to whoever checks an export of the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const REGISTERS_READINGS: OwnerReadings;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back. A copy brings back what
 *  `REGISTERS_PACKAGE` says, with the number the marks are keyed by, so that what was removed stays away there too. The
 *  indexes are made again from the kept files as each comes into use (`Searched.unsearched`), and rows that were still
 *  being kept come by the next reading. The feeds here go on past the last position given. The rebuild arms no
 *  alarm. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export declare const registersRebuild: (registers: Registers) => OwnerRebuild;

// ---- what waits ----

/** What the canon has come later, and until when: bringing company officers in, in bulk, until the beta; and the
 *  assisted part, until several AI providers are supported, tested and judged to work. This is the one place that says
 *  so. A release that ends a wait sets it to `null`, and everything it held back is then admitted as its own comment
 *  says; the screens read it to say what waits. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:6w0wxd — Public registers
export declare const REGISTERS_WAIT: {
  readonly companyOfficers: "until_beta" | null;
  readonly assisted: "until_providers_proven" | null;
};

/** The register is one of company officers, which is listed and not brought in yet, whole or in part
 *  (`REGISTERS_WAIT.companyOfficers`). */
export type OfficersWait = "officers_wait";

/** The act belongs to the assisted part, which has not come yet (`REGISTERS_WAIT.assisted`). It answers the assistant
 *  at every read of rows, and anyone who asks for assisted work, proposes any or takes a proposal up. Until then no
 *  proposal is held, so the read of open ones answers none and setting one aside finds none. */
export type AssistedWaits = "assisted_waits";

// ---- the registers there are ----

/** A figure of size or number, and how it was come by: `stated` by the source, `counted` from what was served, or
 *  `estimated` from a part of it; and when. One that a reading came to is told as `RegisterHeld.lastRead` is: only
 *  where that reading changed what is held, or the call may see it. With none, why: the source states none, or it was
 *  not asked yet. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m3nb22 — A count is a disclosure
export type Figure =
  | { readonly figure: number; readonly how: "stated" | "counted" | "estimated"; readonly at: Instant }
  | { readonly figure: null; readonly why: "not_stated" | "not_asked" };

/** What a register is of. */
export type RegisterKind =
  "campaign_finance" | "economic_interests" | "lobbyists" | "licenses" | "company_officers" | "other";

/** Who may read a register: anyone; or only whoever has an account there, or pays. Nothing here asks the source of one
 *  not open: a member captures its file, signed in, or gives it, and it is brought in from that document (`ImportFrom`
 *  of `slice/register-imports`). */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export type RegisterAccess = "open" | "account" | "fee";

/** What a column holds, which decides what can be searched by it: a name, which may be a person's, whole (`part` is
 *  `null`) or in part; a name that is always an organization's; a number, of what kind, and the space of the active
 *  profiles it belongs to, `null` where nobody has said; an amount, in the currency given; a day, and the order it is
 *  written in, `null` where nobody has said, when only a day that reads one way is read; a place wider than a street,
 *  the town, the state or country (`region`) and the postal code said to be so, `null` for any other; a street address,
 *  of which only what `ADDRESS_LEFT_OUT` says is kept; what kind of filing or entry the row is; or other words. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type ColumnRole =
  | { readonly holds: "organization" | "address" | "entry_kind" | "words" }
  | { readonly holds: "place"; readonly is: "town" | "region" | "postal_code" | null }
  | { readonly holds: "name"; readonly part: NamePart | null }
  | { readonly holds: "day"; readonly order: DayOrder | null }
  | { readonly holds: "identifier"; readonly is: IdentifierIs; readonly space: string | null }
  | { readonly holds: "amount"; readonly currency: string };

/** A column of a register: its heading, as the source writes it; and what it holds, or why it is left out. */
export type RegisterColumn = { readonly heading: string } & (
  | { readonly keeps: true; readonly role: ColumnRole }
  | { readonly keeps: false; readonly why: ColumnLeftOut }
);

/** One file or list a register is published in, such as an election cycle or a form: its key, its name as the source
 *  gives it, its size and its rows. */
export type RegisterPart = {
  readonly part: string;
  readonly name: string;
  readonly bytes: Figure;
  readonly rows: Figure;
};

/** A limit on how a register's rows are used, as `slice/content` declares it, which shows it beside a row it cites.
 *
 *  **A limit the profiles give cannot be escaped by another name.** The profiles say by which hosts and which headings
 *  a register under one is known (`ListedLimit`). A register a member names whose address or file is at such a host, or
 *  whose headings are those, has that limit whatever was said of it, from the moment either is known, by the address
 *  given or any a redirect led to, letters' case aside. A document has the limit of any register whose rows are in it
 *  or came from it, the profiles' first. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; the law's limits on using a source are kept
export type { UseLimit } from "@civicsmith/slice-content";

/** Where a register comes to be listed: from the active profiles, with the basis they give; from profiles that listed
 *  it once and no longer do, which is told as it last stood while the team holds rows of it, and otherwise only to a
 *  call that sees an import of it, is never asked and brings in nothing; or named by a member.
 *
 *  **When the profiles change what they say of one,** what is held stays. Each version of a row keeps the register as
 *  it was described when it was read (`RegisterThen`). The next reading goes by the new description: where the key is
 *  another, a row held is known by it if its cells tell it, and otherwise stands as `not_read`; and where the filter
 *  asks a column no longer kept, the reading is cut (`register_changed`). The limit on use is the one that holds
 *  now. */
// canon:nnapet — The store is accretive
export type RegisterFrom =
  | { readonly from: "profiles"; readonly basis: string }
  | { readonly from: "no_longer_listed"; readonly basis: string; readonly since: Instant }
  | { readonly from: "member"; readonly by: Actor; readonly at: Instant };

/** What the team holds of a register, from the moment a file of it is kept or is being kept (`KeptState`): how many
 *  rows stand as last read; and when it was last read: when something read there last changed what is held (a row came
 *  in, read otherwise, came back or was not found), or, if later, when a reading the call may see ended whole; `null`
 *  before either. So no row says it was found otherwise later than this. That somebody read it again and found nothing
 *  is told to nobody else. Which parts, and for whom, is told by the imports the call may see. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type RegisterHeld = { readonly rows: number; readonly lastRead: Instant | null };

/** A register as it is listed: its id, what it is of, its name, who publishes it, the address a person reads it at and
 *  how it came to be listed; who may read it; its size in bytes and in rows, all parts together, and each part; its
 *  columns, empty for one a member named whose columns nobody has described yet; the limit on its use, `null` for none
 *  known; for which kinds of number the register can be asked one at a time (`identifierSubject` of
 *  `slice/register-imports`); why it cannot be brought in yet, `null` where it can; what the team holds of it, `null`
 *  for nothing; and, of one a member named, what they said of its limit and of how its rows are read, whole, as
 *  `correctRegister` takes it, else `null`. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type Register = {
  readonly register: RegisterId;
  readonly kind: RegisterKind;
  readonly name: string;
  readonly source: string;
  readonly address: string;
  readonly listed: RegisterFrom;
  readonly access: RegisterAccess;
  readonly bytes: Figure;
  readonly rows: Figure;
  readonly parts: readonly RegisterPart[];
  readonly columns: readonly RegisterColumn[];
  readonly useLimit: UseLimit | null;
  readonly asksOne: readonly IdentifierIs[];
  readonly waits: OfficersWait | null;
  readonly held: RegisterHeld | null;
  readonly stated: Pick<RegisterStated, "useLimit" | "read"> | null;
};

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const REGISTERS_PAGE_MAX: 200;

/** The most bytes of rows one answer holds, their cells counted: a page of rows ends before the next would pass it, and
 *  holds one row at least. */
export declare const ROWS_ANSWER_MAX: 4_194_304;

/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows; a page may be short of its limit and not the last. It says nothing of what it passed
 *  over. */
// canon:m3nb22 — A count is a disclosure
export type RegistersPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** No register of that id is listed. */
export type RegisterUnknown = "register_unknown";

/** Takes which registers to read (all, those the team holds rows of, or those it holds none of), a position (or `null`)
 *  and a limit, and answers them, by kind and then name. It asks no source anything. Admitted to a member's session and
 *  to the assistant. */
export declare const registers: Op<
  { readonly which: "all" | "held" | "not_held"; readonly after: string | null; readonly limit: number },
  RegistersPage<Register>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** The source could not be asked, or gave nothing that could be read: told as the fact `reason`: the code of
 *  `intake/fetch`, or that of what came (`FileUnread` of `found/register-files`), such as `no_rows`. */
export type SourceUnread = "source_unread";

/** The register is behind an account or a fee, so its source is asked nothing here. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type ActRequired = "act_required";

/** Takes a register and asks its source now, as the caller's own act, how big it is and in what parts, answering it so;
 *  what it learned is kept for the team. It takes in no row, and is the member's own look at how big it is, so the log
 *  of looks has none of it. Admitted to a session of a member who holds contribute; its effect outside the record
 *  cannot be taken back. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export declare const measureRegister: Op<
  { readonly register: string },
  Register,
  ArgumentsMalformed | NotASession | CapabilityMissing | RegisterUnknown | NoLongerListed | ActRequired | SourceUnread,
  "authored"
>;

// ---- a register a member names ----

/** How a register's file is written, its columns and cells read, contacts left out of them, and how much is taken, as
 *  `found/register-files` declares it, which does all this. */
export type {
  AddressKept,
  CellRead,
  ColumnLeftOut,
  DayOrder,
  NamePart,
  RegisterForm,
  RowNotTaken,
} from "@civicsmith/found-register-files";
export {
  ADDRESS_LEFT_OUT,
  FILTER_LIMITS,
  KEPT_FILE_MAX,
  PHONE_LEFT_OUT,
  REGISTER_LIMITS,
} from "@civicsmith/found-register-files";

/** What was found in a register's file: how it is written, as far as could be told, and the file within an archive that
 *  was looked at, `null` for none; its size; each column's heading, and whether that or its first rows read as a street
 *  address or a telephone number, `null` for neither; and the limit the profiles give such a file, `null` for none. No
 *  cell is answered or kept. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type RegisterFound = {
  readonly inside: string | null;
  readonly form: RegisterForm;
  readonly bytes: Figure;
  readonly rows: Figure;
  readonly columns: readonly { readonly heading: string; readonly reads: "address" | "phone" | null }[];
  readonly useLimit: UseLimit | null;
  /** Whether street addresses can be looked for in its cells (`contactFinder`): not where the active profiles name no
   *  language, and the screen then says that an import would keep them. */
  readonly readsStreets: boolean;
};

/** Takes a file, at its address or as a document the record holds, which is how one behind an account or a fee is
 *  looked at; the file within an archive (`null` for none); and how it is written (`null` to be told). It reads the
 *  beginning as the caller's own act and answers what was found, so that the member can say what each column holds; the
 *  log of looks has none of it. Admitted to a session of a member who holds contribute; its effect outside the record
 *  cannot be taken back. */
// canon:x2ecqv — A member's own search, view or read is not an observation
export declare const lookAtRegister: Op<
  {
    readonly file: { readonly address: string } | { readonly document: string };
    readonly inside: string | null;
    readonly form: RegisterForm | null;
  },
  RegisterFound,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | AddressCode
  | OwnHost
  | SourceUnread
  | DocumentUnknown
  | DocumentNotInUse
  | DocumentLimited,
  "authored"
>;

/** One file of a register a member names: its name, its address, `null` for one not open, and the file within an
 *  archive, `null` for none. */
export type RegisterFile = {
  readonly name: string;
  readonly address: string | null;
  readonly inside: string | null;
};

/** What a member says of a register that is not listed: what it is of, its name, who publishes it and the address a
 *  person reads it at; who may read it; the limit its source puts on its use, `null` for none known; and how its rows
 *  are to be read, `null` to say so later: its files, each a part (`RegisterFile`); how they are written, all alike;
 *  what each column holds, by its heading; and the columns that together tell one row from another, none where nothing
 *  does (`RowId`). A column left unsaid is left out. */
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; the law's limits on using a source are kept
export type RegisterStated = {
  readonly kind: RegisterKind;
  readonly name: string;
  readonly source: string;
  readonly address: string;
  readonly access: RegisterAccess;
  readonly useLimit: Pick<UseLimit, "law" | "words"> | null;
  readonly read: {
    readonly files: readonly [RegisterFile, ...RegisterFile[]];
    readonly form: RegisterForm;
    readonly columns: readonly { readonly heading: string; readonly role: ColumnRole }[];
    readonly key: readonly string[];
  } | null;
};

/** Something said of the register is blank or too long, a heading is repeated, the key names a column not kept, two
 *  columns are the same part of one name, two files have one name, a limit states no words, or a file of an open
 *  register has no address; told as the facts `field`, and of what is too long `size` and `bound`; where a heading, a
 *  file or a part of a name is at fault, `value` has it. */
export type StatementMalformed = "statement_malformed";

/** A column said to be kept reads, by its heading, as a telephone number, or as a street address while it is said to
 *  hold something else; told as the facts `column`, its heading, and `reads`, the code `address` or `phone`. The first
 *  is left out of every import, and the second is kept only as a column that holds an `address`. Cells are judged one
 *  by one as they arrive, whatever their column. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type ColumnIsContact = "column_is_contact";

/** A register is listed already at that address; told as the facts `register`, its id, and `name`. Addresses are
 *  compared in their one form, in either scheme (`normalizeAddress` of `found/html-capture`). */
export type RegisterListed = "register_listed";

/** Takes what a member says of a register, and lists it for the team, marked as named by them. Nothing is fetched and
 *  nothing brought in. That it is a public register, and what its columns hold, is the member's word. A paid
 *  people-search service is none, and the screen says so. Admitted to a session of a member who holds contribute. */
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export declare const nameRegister: Op<
  RegisterStated,
  Register,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | StatementMalformed
  | ColumnIsContact
  | RegisterListed
  | SpaceUnknown
  | AddressCode
  | OwnHost,
  "authored"
>;

/** The register comes from the profiles, and no member changes what it says. */
export type RegisterKnown = "register_known";

/** The team holds something of it, or a file of it is being kept (`Register.held`), so its files, its key and what its
 *  kept columns hold stay as they are: another reading of either would not be the same register. Name it anew. It is
 *  refused for nothing else, so it tells of no import. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RegisterInUse = "register_in_use";

/** Takes a register a member named and what is said of it now, whole, and writes that in place of what was said, the
 *  earlier kept in its history. Its name, its source and a limit a member stated may be corrected at any time. A
 *  reading that had kept nothing yet is cut (`register_changed`); a later one goes by what is said now. Admitted to a
 *  session of a member who holds contribute. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export declare const correctRegister: Op<
  { readonly register: string; readonly stated: RegisterStated },
  Register,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | RegisterUnknown
  | RegisterKnown
  | RegisterInUse
  | StatementMalformed
  | ColumnIsContact
  | RegisterListed
  | SpaceUnknown
  | AddressCode
  | OwnHost,
  "authored"
>;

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

// ---- why a register or a document can't be read ----

/** The register has no part of that key; told as the fact `part`. */
export type PartUnknown = "part_unknown";

/** Nobody has said how the register's rows are read or what its columns hold; or its key names a column that is left
 *  out, so that no row would be known again. */
export type ColumnsUnsaid = "columns_unsaid";

/** The active profiles list the register no longer, so it is not read again; what is held of it stays. */
export type NoLongerListed = "no_longer_listed";

/** The document is limited to named projects. Rows are the whole team's, so none is taken from it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentLimited = "document_limited";

/** The document is not that register's: its headings are others, or it holds no rows. */
export type NotThatRegister = "not_that_register";

// ---- rows ----

/** Where a file came from. `served`: from an address, when, and when the source says it was last changed, `null` where
 *  it does not say. The address of a document is asked of capture each time it is told, never kept here: cut back where
 *  capture cut it back, and `null` once that document was expunged. `given`: a member was given it, on the day they
 *  brought it in, and `published` is the address they say it is published at, `null` where they say none, or once that
 *  document was expunged, which is their word. Nothing is stated that is not known. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:170x29 — An upload requires the member's statement of where the file came from
export type FileOrigin =
  | {
      readonly came: "served";
      readonly address: string | null;
      readonly at: Instant;
      readonly changed: string | null;
    }
  | { readonly came: "given"; readonly at: Instant; readonly published: string | null };

/** The file rows were read from, as it came: from where; the document of the record it is held as, `null` where this
 *  program read it at its source and did not hold it; the file within an archive, `null` for none; how many bytes, and
 *  their SHA-256, taken over every byte as it passed, whatever was kept; and whether that is of the whole file, of the
 *  one file within its archive, or of the source's answer to a query. Whoever obtains the same file can check a row
 *  against it. The address of an answer for one number holds that number, as its rows do. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type SourceFile = {
  readonly origin: FileOrigin;
  readonly document: InformationId | null;
  readonly inside: string | null;
  readonly bytes: number;
  readonly sha256: Sha256Hex;
  readonly of: "file" | "file_in_archive" | "answer";
};

/** The id of one reading of an import (`slice/register-imports`): opaque. */
export type ReadingId = Branded<string, "ReadingId">;

/** A row's id within the record: opaque, and the same for every version of the row.
 *
 *  **How a row is known again.** By its key, within its part. Where the register has no key, or a key stands on more
 *  than one row of a file, as an original and its amendment may, each such row is known by its kept cells as written,
 *  and rows alike in all of them by how many there are. No row is dropped or taken for another's change. A row known by
 *  its cells has one version: written otherwise it is another row, and the first is then `not_found`. */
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

/** A register as it was described when a row was read: its name, who publishes it and its address. */
export type RegisterThen = Pick<Register, "name" | "source" | "address">;

/** One version of a row: the register as it was then; the document it is kept in and its place there; the file it was
 *  read from and the line it stood on, counted from 1 with the headings; when it was read; its cells; and why it is
 *  held from use, `null` where it is not, its cells being then left empty. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type RowVersion = {
  readonly then: RegisterThen;
  readonly document: InformationId;
  readonly place: AsJson<SheetRangeExtent>;
  readonly source: SourceFile;
  readonly line: number;
  readonly at: Instant;
  readonly cells: readonly Cell[];
  readonly heldFrom: ForeignCode | null;
};

/** A person or organization of the team's registry that holds a number standing in the row: the column and the entity.
 *  The number is compared within its column's space, and one of no space matches nobody, nor does a name alone. The
 *  registry is asked who holds it on the row's day, that of its first column of days that reads as one, or where it has
 *  none on the day its latest version was read; an answer that is undetermined matches nobody. From it a screen follows
 *  the row into the other dimensions. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type RowMatch = { readonly heading: string; readonly entity: EntityId };

/** How a row stands in its register, as far as was last read; each of the others with since when. `stands`: it was
 *  there. `gone`: a file of the register read whole has no row of its key. `not_found`: it was looked for and not
 *  found, and whether it is gone or reads otherwise cannot be told, since the source was asked by a filter and answers
 *  only what meets it, or some line of the file could not be read, or its key stands there on other rows, or its
 *  register has no key. `not_read`: it is looked for no longer, since a document it stood in was removed, or a new key
 *  does not tell it.
 *
 *  | What a file or an act shows | It then |
 *  |---|---|
 *  | the row as it was held | `stands` |
 *  | the row by its key, reading otherwise | `stands`, one version more |
 *  | a file read whole, every line of it taken, in which its key stands nowhere | `gone` |
 *  | no such row, in a file or an answer that can't tell so much | `not_found`; one that is `gone` stays so |
 *  | a file it stands in expunged, another keeping it; or a new key that doesn't tell it | `not_read`, for good |
 *  | it was removed, or the last file that kept it was expunged | removed, for good (`RowRemovedAlready`) |
 *
 *  `since` stays while the standing does. No file says anything of a row it was not asked for. Each move is written
 *  with its line in `rowsMovedAfter` and with the source status of the files the row stands in, or none is. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:wwwc20 — A "no" always says which kind it is
export type RowStanding =
  { readonly standing: "stands" } | { readonly standing: "gone" | "not_found" | "not_read"; readonly since: Instant };

/** One row: its id and register; its latest version, and how many there are; how it stands in the register; whom its
 *  numbers match in the registry; and the limit on its use, which goes with it wherever it is shown. It is what the
 *  register says, and no fact, money or connection of the record's. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:j89whz — Until rows are read into facts, a ledger's rows are not connections, and a read says so by its search level
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RegisterRow = {
  readonly row: RowId;
  readonly register: RegisterId;
  readonly latest: RowVersion;
  readonly versions: number;
  readonly standing: RowStanding;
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
 *  It reads what is held and asks no source anything. What is searched for here is written nowhere: not in a log, a
 *  count or a refusal. No row comes into any other search of the record's by itself. Admitted to a member's session,
 *  and to the assistant once the assisted part has come. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export declare const searchRegisters: Op<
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
  },
  ArgumentsMalformed | RegisterUnknown | FilterMalformed | PositionMalformed | AssistedWaits,
  "look"
>;

/** No row of that id is held. */
export type RowUnknown = "row_unknown";

/** The row was removed, and a mark stands in its place; the facts `ground`, a code, and `at` say on what ground and
 *  when.
 *
 *  A row is removed by `removeRow`; or with the last document that kept it, when that is expunged through
 *  `intake/withholding`. Either way the mark keeps what the row was known by, as a digest keyed by a random number of
 *  the register's, which no answer, item or log gives, and which leaves in a team's copy for administrators alone; and
 *  no reading, of whatever import, brings the row in again: it is passed over, and nothing reopens it. A row that stood
 *  in an expunged document and is kept in another too keeps those versions, and is passed over likewise (`RowStanding`,
 *  `not_read`). A kept file given up for its redacted copy removes only the rows whose cells the copy no longer has. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemovedAlready = "row_removed";

/** Takes a row, a position (or `null`) and a limit, and answers the row and its versions, newest first. Admitted as
 *  `searchRegisters` is. */
export declare const readRow: Op<
  { readonly row: string; readonly after: string | null; readonly limit: number },
  RegistersPage<RowVersion> & { readonly row: RegisterRow },
  ArgumentsMalformed | RowUnknown | RowRemovedAlready | PositionMalformed | AssistedWaits,
  "look"
>;

// ---- a row as evidence ----

/** The row's document is held from use. */
export type RowHeld = "row_held";

/** Takes a row and which of its versions (by the document it is kept in, `null` for the latest), and makes the whole
 *  row a piece of content, or finds the one that stands, answering how anything cites it, and the limit on its use,
 *  which whatever shows the piece shows with it (`RowPlaces.limitOn`). The piece is of the kept file, whose cells are
 *  the source's own bytes as text, so no reading by a machine lowers it. Admitted to a session of a member who holds
 *  contribute. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export declare const citeRow: Op<
  { readonly row: string; readonly document: string | null },
  PieceNamed & { readonly useLimit: UseLimit | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | RowUnknown | RowRemovedAlready | DocumentUnknown | RowHeld,
  "authored"
>;

/** A cited row as it travels in a case: that it is an extract; the register as it was described when the row was read;
 *  the headings and cells cited, `written` as `Cell` has it; the file it was read from, with its date and the row's
 *  line, and with its fingerprint and size, each `null` of a source's answer to a query from which a column or
 *  something of any cell, cited or not, was left out as it arrived, since what was left out could be found from them by
 *  trying; the fingerprint of the kept file it is cited in, which does not travel; the headings left out as it arrived;
 *  how the row stands in the register now, and whether a later version of it is held than the one cited; the names that
 *  may be a person's, so that whoever prepares the case weighs each; and the limit on its use, which is printed with
 *  it. A checker holds the cells to what the case quotes, and says that the file itself must be obtained from its
 *  source to go further. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RowExtract = {
  readonly is: "register_extract";
  readonly register: RegisterThen;
  readonly cells: readonly { readonly heading: string; readonly written: string | null }[];
  readonly source: Omit<SourceFile, "document" | "bytes" | "sha256"> & {
    readonly bytes: number | null;
    readonly sha256: Sha256Hex | null;
  };
  readonly line: number;
  readonly kept: Sha256Hex;
  readonly leftOut: readonly string[];
  readonly standing: RowStanding;
  readonly laterVersion: boolean;
  readonly names: readonly string[];
  readonly useLimit: UseLimit | null;
};

/** The document is no register's kept file, or the place is not one whole row or cells of one row. */
export type NotARow = "not_a_row";

/** Takes the handle, the call's context, a document and a place in it, and returns the extract that travels in its
 *  stead; or refuses. For the packages that prepare a case, which take no kept file whole. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export declare const extractOf: (
  registers: Registers,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Promise<Outcome<RowExtract, DocumentUnknown | NotARow | RowRemovedAlready | RowHeld>>;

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
export declare const matchRow: Op<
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
>;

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
 *  nobody and in no answer. After the last it is removed, for good, and told so once (`rowsMovedAfter`). Where it was
 *  stopped before that, asking again finishes it, on the ground then given; only then does it answer `row_removed`. A
 *  mark stays, with the ground, by whom and when, and no later reading brings that row in again (`RowRemovedAlready`).
 *  The file at the source is not reached, nor a document of the record it was taken from, which is answered. The reason
 *  is kept for good, so it never holds what was removed. Under a litigation hold the confidential ground is refused,
 *  and the others proceed, as `intake/withholding`'s `expungeDocument` has it, whoever placed the hold and the
 *  administrators being told where the material is unlawful to hold (`rowsRemovedUnderHold`). Admitted to a session of
 *  a member who holds contribute. Rung: terminal; it asks for the member's password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const removeRow: Op<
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
>;

/** A place in the list `rowsRemovedUnderHold` answers: opaque. */
export type RowRemovalPosition = Branded<number, "RowRemovalPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the rows removed by
 *  `removeRow` while a litigation hold covered them, or could not be asked, one for each kept file that gave way so,
 *  since each goes in its own commit, with that file (`over`), by which the hold's placers are found, for the package
 *  that keeps the holds, which alone can tell the hold's placer and the administrators. It leaves with no export.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const rowsRemovedUnderHold: (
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
};

/** A place in the feed `rowsMovedAfter` answers: opaque. */
export type RowMovePosition = Branded<number, "RowMovePosition">;

/** Something that changed what is held of a row or of its register: the row reads otherwise in a later version, went
 *  from the register, came back, was looked for and not found, or is looked for no longer; it was removed here
 *  (`removeRow`, or with the last document that kept it); or the limit on its use changed, or what is said of the
 *  register itself, its name, who publishes it or its address, which is told once for the register, `row` being
 *  `null`. */
export type RowMoved = {
  readonly position: RowMovePosition;
  readonly register: RegisterId;
  readonly at: Instant;
} & (
  | {
      readonly row: RowId;
      readonly did: "changed" | "gone" | "came_back" | "not_found" | "not_read" | "removed";
    }
  | { readonly row: null; readonly did: "use_limit_changed" | "register_changed" }
);

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what changed of the rows
 *  held, oldest first, one put back since included, with the position to read the next after. It is written in the
 *  commit that made the change. A reading that finds a row as it was tells nothing. It is for a package that holds
 *  something resting on a row, such as a case checked and held. Internal: it applies no sight, and gives no cell. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const rowsMovedAfter: (
  registers: Registers,
  after: RowMovePosition | null,
  limit: number,
) => { readonly moved: readonly RowMoved[]; readonly next: RowMovePosition | null };

// ---- for `slice/register-imports`: a register as it is read, and its rows as they arrive ----

/** What tells one description of a register from another, as its rows are read by it: its files, their form, its
 *  columns, its key and who may read it, but not its name, its source or its limit. */
export type RegisterStamp = Branded<string, "RegisterStamp">;

/** A register as a reading goes by it: its description (`Register`), with the files of its parts, how they are written,
 *  its key, and the addresses at which it answers for one number (`ListedRegister`); the stamp of all this; and what it
 *  is called now. A reading keeps it whole, as it was when it began. */
export type RegisterRead = {
  readonly register: RegisterId;
  readonly stamp: RegisterStamp;
  readonly listed: "profiles" | "member";
  readonly then: RegisterThen;
  readonly access: RegisterAccess;
  readonly files: readonly (RegisterFile & { readonly part: string })[];
  readonly form: RegisterForm;
  readonly columns: readonly RegisterColumn[];
  readonly key: readonly string[];
  readonly answers: ListedRegister["answers"];
  readonly rowsFor: ListedRegister["rowsFor"];
};

/** Takes the handle and a register's id, and answers it as a reading goes by it now, or why none may be read. A reading
 *  asks it as it begins and again at every step, in each commit too: where the stamp is another, or it is refused, the
 *  register changed meanwhile. */
export declare const registerRead: (
  registers: Registers,
  register: string,
) => Outcome<RegisterRead, RegisterUnknown | NoLongerListed | OfficersWait | ColumnsUnsaid>;

/** Takes the handle, a register as it is read (`null` where several are asked at once) and a filter, and answers the
 *  filter in its one form (`RowFilter`), or why it can't be answered. */
export declare const filterFor: (
  registers: Registers,
  read: RegisterRead | null,
  filter: RowFilter,
) => Outcome<RowFilter, FilterMalformed | FilterUnanswerable, { readonly facts: readonly RefusalFact[] }>;

/** The file rows were read from, as a reading knows it when it has read it: the document of the record it is, and which
 *  arrival of it is told, both `null` where this program read it at its source; there `address`, where it was served,
 *  else `null`, for of a document capture is asked (`sourceFileOf`); whether it was served or given, and when, kept
 *  here since capture can't say it of a document expunged; when the source says it was last changed, `null` where it
 *  does not say; and the rest as `SourceFile` has it. */
export type FileReadFrom = {
  readonly document: InformationId | null;
  readonly arrival: ArrivalId | null;
  readonly address: string | null;
  readonly came: FileOrigin["came"];
  readonly at: Instant;
  readonly changed: string | null;
} & Pick<SourceFile, "inside" | "bytes" | "sha256" | "of">;

/** Takes the handle and a file as a reading knows it, and answers it as members are told it now: the one place that
 *  says where a file came from, for a row, a reading and an extract. Of a document that is one arrival, the first by a
 *  fetch, else the first, settled as it is read: its address is what capture says of it at each telling, and the rest
 *  stays as it was noted. */
export declare const sourceFileOf: (registers: Registers, file: FileReadFrom) => SourceFile;

/** A register's file opened for one reading: what it tells of itself, and `stretch`, its next rows, as `readStretch` of
 *  `found/register-files` answers them. Nothing of it is kept. */
export type RegisterFileOpened = {
  readonly told: FileTold;
  readonly stretch: (from: ReadFrom | null, bytes: number) => ReturnType<typeof readStretch>;
};

/** Takes the handle, a register as it is read, a part of it, the bytes of the file as its caller gets them, and the
 *  headings where the register has them at an address of their own (else `null`), and opens that file as the register
 *  says it is written. Refused where it can't be read, and where its headings are not the register's: every column kept
 *  stands in it under one heading, in any order, and a heading the register does not name is left out. It asks no
 *  source itself and writes nothing: under whose act the bytes are asked is the caller's. */
export declare const openRegisterFile: (
  registers: Registers,
  read: RegisterRead,
  part: string,
  bytes: RegisterBytes,
  headings: readonly string[] | null,
) => Promise<Outcome<RegisterFileOpened, FileUnread | NotThatRegister>>;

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

/** Takes a file opened, the filter in its one form and a row of that file, and answers the row as it is taken, or why
 *  not. The columns not kept and the contacts found are left out before anything else (`PHONE_LEFT_OUT`,
 *  `ADDRESS_LEFT_OUT`), so what it answers may be stored. The filter reads cells here as in a search. A row that isn't
 *  wanted is answered too, since it may be one held that now reads otherwise (`rowsMeeting`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export declare const arrivingRow: (
  opened: RegisterFileOpened,
  filter: RowFilter,
  row: RowStated,
) => Outcome<RowArrived, RowNotTaken>;

// ---- for `slice/register-imports`: comparing, marking and keeping rows ----

/** How a part is held, where its rows can be compared: `servedAt`, when the file was served or given from which
 *  something of it last came in, was read otherwise, came back or was no longer found, `null` where nothing is held of
 *  it. Everybody may know that, since the rows say as much: a reading that found all as it was moves it for nobody, and
 *  `StretchCompared.older` alone goes by it. */
// canon:m3nb22 — A count is a disclosure
export type PartHeld = { readonly servedAt: Instant | null };

/** Takes the handle, a register as it is read and a part, and answers how the part is held; or `null` while its rows
 *  can't be compared: a file of it is being kept, an expunged file's marks are not all written, or rows are still to be
 *  known by a new key. `register-rows` ends each of the three by itself, so it is asked again at a later turn. A file
 *  that waits for its verdict, or is held from use, holds nobody up: its rows are compared by digests listed as it was
 *  kept. That one reading at a time compares and keeps rows of a part is the caller's to see to; were there two,
 *  `markRows` would refuse the later. */
export declare const partStands: (registers: Registers, read: RegisterRead, part: string) => PartHeld | null;

/** A row held that a filter covers, and what tells it. */
export type RowCovered = { readonly row: RowId; readonly known: RowKnown };

/** The most rows of one stretch, those that came and those covered counted together. */
export declare const STRETCH_ROWS_MAX: 2000;

/** Takes the handle, a register as it is read, a part, the filter in its one form, what to read after (`null` for the
 *  start) and a limit, at most `STRETCH_ROWS_MAX`, and answers the rows held that the filter covers, in the order of
 *  `RowKnown`. A row is covered where any version held of it meets the filter, so one amended until it no longer does
 *  is still looked for; one gone or not found is too, since it may come back; one that is `not_read` or removed never
 *  is. Of a row whose files are all out of use nothing is read, and only a filter that asks for nothing covers it. Rows
 *  of one `RowKnown` are never parted, so a page may pass its limit by them. A reading lists them once `partStands`
 *  answers and before its file arrives, since by them it judges which lines to drop, and goes by that list to its end.
 *  It reads files, so no transaction is open around it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export declare const rowsMeeting: (
  registers: Registers,
  read: RegisterRead,
  part: string,
  filter: RowFilter,
  after: RowKnown | null,
  limit: number,
) => Promise<{ readonly rows: readonly RowCovered[]; readonly next: RowKnown | null }>;

/** How far what came speaks of the rows it does not hold: `whole`, a file of the part read to its end with every line
 *  of it taken; `lines_unread`, one of which some line was not; `answer`, a source's answer to a query, or a small part
 *  of a file. */
// canon:wwwc20 — A "no" always says which kind it is
export type SpeaksFor = "whole" | "lines_unread" | "answer";

/** A stretch of what came, to be set against what is held: the register as it is read, the part, when the file was
 *  served or given, and the stretch, by `RowKnown`: after which (`null` for the start) and up to which, itself included
 *  (`null` for the end). `came` is every row that came there and is wanted or covered, in that order and no other;
 *  `dropped`, which `RowKnown` of these stood on a line dropped as it arrived too, for what tells a dropped line is all
 *  that its caller sets aside of it; `covered`, the rows held there for which this file speaks, of those `rowsMeeting`
 *  listed before it arrived, which its caller judges: of an answer for one number, that number's alone. `came` and
 *  `covered` are together at most `STRETCH_ROWS_MAX`, but that rows of one `RowKnown` are never parted. */
export type RowsAgainst = {
  readonly read: RegisterRead;
  readonly part: string;
  readonly servedAt: Instant;
  readonly after: RowKnown | null;
  readonly upTo: RowKnown | null;
  readonly came: readonly RowArrived[];
  readonly dropped: readonly RowKnown[];
  readonly covered: readonly RowCovered[];
  readonly speaks: SpeaksFor;
};

/** A row to be kept, new or read otherwise, with the row held that it is a version of: a text that a caller sets aside
 *  and gives to `keepRows`. */
export type RowToKeep = Branded<string, "RowToKeep">;

/** What a stretch came to: how many rows are new, read otherwise, are gone, were not found, stand as they were, and
 *  were passed over since a member removed them; the rows to be kept, new or read otherwise; and `older`, whether this
 *  stretch would bring in, change or mark a row though the part was compared already with a file served or given later:
 *  its caller then goes by `ImportReading` of `slice/register-imports`. It carries besides, unseen, how each row is to
 *  be marked and what was held then, so `markRows` takes the very value answered, and throws at any other, or at an
 *  `older` one by which a row held would move. */
export type StretchCompared = Branded<
  {
    readonly rows: {
      readonly added: number;
      readonly changed: number;
      readonly gone: number;
      readonly notFound: number;
      readonly held: number;
      readonly passedOver: number;
    };
    readonly keep: readonly RowToKeep[];
    readonly older: boolean;
  },
  "StretchCompared"
>;

/** Takes the handle and a stretch, and answers what it came to. This is the one place that says which row is which, for
 *  a reading, a plan's count and a plan's sample alike:
 *
 *  1. Rows of one `RowKnown` are told apart first by all their kept cells: one that came and one held that agree in
 *     them are one row, as often as both have it.
 *  2. Where the register has a key, and it stands on one row alone in what came, those dropped counted, and on one
 *     alone of those held, the two are one row, which reads otherwise. Whatever else came is new where `wanted` is
 *     `true`, and else nothing, one `undetermined` being counted by the caller; whatever else is held did not come.
 *  3. A row that did not come is judged where it is `covered`: `gone` only where the file is `whole` and the register
 *     has a key, which stands on no row that came; else not found (`RowStanding`). Of a row not covered, and of one
 *     that is `not_read` or removed since, nothing is said.
 *  4. A row whose mark stands (`RowRemovedAlready`) is passed over, whether it came by its key or by its cells.
 *
 *  Cells are compared as the source wrote them after contacts were left out, with what is kept of an address where both
 *  were read by one view of the profiles. Where the views differ, a town or a postal code that both tell is compared
 *  still, and a neighborhood or a district is not, since the view may be what moved it: what the later view tells of
 *  the address is filled in with its instant (`Cell.read`). So a street changed for another is no change here where
 *  what is kept of both is the same, or differs in those two alone while the views do.
 *
 *  It writes nothing, reads files, and runs with no transaction open; asked twice it answers the same. */
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const setAgainstHeld: (registers: Registers, stretch: RowsAgainst) => Promise<StretchCompared>;

/** Since the stretch was compared something of its part changed: a row or a kept file of it was removed, rows of it
 *  were kept or marked, or what is said of the register changed. Nothing was written. The stretch is compared again,
 *  or, where `registerRead` says that the register changed, the reading ends. */
export type ComparedStale = "compared_stale";

/** Takes the handle, the open transaction of the reading, which it joins, the call's context, which reading it is, and
 *  what `setAgainstHeld` answered in this same call; and writes how the rows of that stretch stand now, by the table at
 *  `RowStanding`, with what a later view tells of an address. In the same transaction each that moved is told
 *  (`rowsMovedAfter`), and each kept file it stands in is set `modified` at its source, which flags what cites it. A
 *  row that reads otherwise moves only as `keepRows` keeps it. That the part was compared with a file of that instant
 *  is kept, for `older` alone, and told to nobody.
 *
 *  It waits for nothing. It asks again here whether the part and the register are as they were compared, and else
 *  refuses, writing nothing. If the caller throws, all of it is undone, the flags among it, with the caller's own
 *  writes: a reading writes its counts and its place in the same transaction, so no stretch counts twice. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export declare const markRows: (
  registers: Registers,
  tx: Transaction,
  ctx: CallContext,
  reading: ReadingId,
  compared: StretchCompared,
) => Outcome<true, ComparedStale>;

/** What is to be kept as one file: the register as it is read and the part; the reading, and which of the files it
 *  keeps this is, counted from 1; the file its rows were read from, how it was fetched and by which host it was served,
 *  both `null` of a document; the member whose bringing in it is; and its rows, no more than one file holds
 *  (`KEPT_FILE_MAX`): given afresh at each call of `rows`. */
export type RowsKeep = {
  readonly read: RegisterRead;
  readonly part: string;
  readonly reading: ReadingId;
  readonly file: number;
  readonly from: FileReadFrom;
  readonly fetch: PartOfRegister["fetch"];
  readonly servedBy: string | null;
  readonly by: Actor;
  readonly rows: () => AsyncIterable<RowToKeep>;
};

/** What was kept: the document, `null` where every row of it had been removed meanwhile, so that no file was made; how
 *  many rows came in and how many read otherwise; and how many were passed over at the last moment. */
export type RowsKeptNow = {
  readonly document: InformationId | null;
  readonly added: number;
  readonly changed: number;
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
 *     of the part are still being written it is `compared_stale`, and is asked again once `partStands` answers. From
 *     here on the register is in use (`RegisterInUse`), and no row of the file can be removed until it is kept
 *     (`RowBeingKept`).
 *  2. *Filed.* Bytes the record holds already are this file only where they were filed under this meaning; else the
 *     file is told apart by blank lines, which hold no row, and filed as its own. Of a register a member named, the
 *     file's name gives the id and never their words, which may be expunged (`forgetNamedWords`).
 *  3. *Kept.* In one commit the rows are held, what moved is told, the files in which an earlier version stands are set
 *     `modified`, and `also` is called with the transaction, so that a reading's place moves with its rows. A row that
 *     went meanwhile with another file is held as one kept in two files is (`RowRemovedAlready`). It waits for nothing.
 *     If `also` throws, all of this commit is undone and the file stays as filed.
 *
 *  Asked again for the same file of the same reading, after a stop anywhere or after it was all done, it files nothing
 *  twice: it does what is left, and calls `also` in a transaction of its own where the rows were kept already. What a
 *  reading that was cut never asks for again `register-rows` ends, since a file that is filed is evidence. A refusal
 *  before the file was filed leaves nothing. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export declare const keepRows: (
  registers: Registers,
  ctx: CallContext,
  keep: RowsKeep,
  also: (tx: Transaction, kept: RowsKeptNow) => void,
) => Promise<
  Outcome<
    RowsKeptNow,
    RegisterMoved | ComparedStale | MemberGone | DocumentUnknown | DocumentNotInUse | DocumentLimited | FilesUnavailable
  >
>;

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
 *  file safety holds it from use now, `null` where it doesn't, and while it still judges. */
export type KeptOf = {
  readonly file: number;
  readonly document: InformationId | null;
  readonly stands: KeptState;
  readonly heldFrom: ForeignCode | null;
};

/** Takes the handle and a reading, and answers what became of the files it kept, in their order, and how many rows it
 *  added and how many read otherwise than before: counted once, as they were kept, and as they were though one was
 *  removed since. A reading waits by it: it has ended once every file is `ready`, held from use or gone. It writes
 *  nothing. */
export declare const keptOf: (
  registers: Registers,
  reading: ReadingId,
) => { readonly files: readonly KeptOf[]; readonly added: number; readonly changed: number };

/** Takes the handle, the call's context, a reading, which rows, a position (or `null`) and a limit, and answers the
 *  rows it added, those that read otherwise than before, each with the version it replaced, and those it found gone or
 *  did not find. That the call may see the reading is the caller's to have judged. */
export declare const rowsOfReading: (
  registers: Registers,
  ctx: CallContext,
  reading: ReadingId,
  which: "added" | "changed" | "gone" | "not_found",
  after: string | null,
  limit: number,
) => Promise<
  Outcome<RegistersPage<{ readonly row: RegisterRow; readonly before: RowVersion | null }>, PositionMalformed>
>;

/** Takes the handle, the open transaction in which a reading ends whole, which it joins, the reading, its register,
 *  when it ended, and of each part it read whole how many bytes and rows that proved to have; and notes it. It is the
 *  one place that keeps that a register was read whole, and how big it proved; when what is held changed, `markRows`
 *  and `keepRows` note as they write it. Whether the reading changed something is known here, and decides who is told
 *  of it (`RegisterHeld`). A plan's count is never noted, since a plan is its maker's alone. */
// canon:m3nb22 — A count is a disclosure
export declare const noteRead: (
  registers: Registers,
  tx: Transaction,
  note: {
    readonly reading: ReadingId;
    readonly register: RegisterId;
    readonly at: Instant;
    readonly parts: readonly { readonly part: string; readonly bytes: number; readonly rows: number }[];
  },
) => void;

/** Takes the handle, the open transaction of `expungeRegisterWords` of `slice/register-imports`, which it joins, a
 *  register a member named, the ground, the member whose act it is and what the litigation hold's check answered of
 *  that register, and removes every version of what was said of it before the one that stands, answering `true`;
 *  `false` where there is none; or refuses. In either case it writes nothing. A name, a source or an address that only
 *  a version removed had goes from the versions of rows too (`RegisterThen`), which then say what stands now; no kept
 *  file has them (`keepRows`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const forgetNamedWords: (
  registers: Registers,
  tx: Transaction,
  register: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<boolean, GroundIncomplete | HoldInPlace | HoldUnknown>;

// ---- the slot ----

/** Answers the imports of a register that the call may see: each one's parts, `null` for all, its filter, and its last
 *  reading that ended whole, `null` for none. The package that fills this applies the sight, since it alone knows whose
 *  an import is. It waits for nothing. */
// canon:m3nb22 — A count is a disclosure
export type ImportsSeen = (
  ctx: CallContext,
  register: RegisterId,
) => readonly {
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly last: { readonly reading: ReadingId; readonly at: Instant } | null;
}[];

/** Takes the handle and what `slice/register-imports` answers, and registers it; there is one. By it a search says what
 *  brought rows in (`Searched.by`), a register when it was last read and how big it is, beyond what every reader may
 *  know (`RegisterHeld`, `Figure`), and a register the profiles list no longer is told where nothing of it is held
 *  (`RegisterFrom`). Until it is filled, and where it throws, each answers as it does to a call that sees no import,
 *  which nothing it says denies. */
// canon:wwwc20 — A "no" always says which kind it is
export declare const registerImportsSeen: (registers: Registers, seen: ImportsSeen) => Outcome<true, SlotFilled>;

// ---- for the packages below and above ----

/** Takes the handle and a document, and answers which register and part it keeps rows of, or `null` where it is no kept
 *  file. One is known from the commit in which capture files it, by how it arrived (`register_part` of `Arrived.came`),
 *  and until its rows are held here `kept` is `null`. It is the one answer of what is a kept file, for content and for
 *  `intake/text` alike (`rowPlaces`), asked at each call. While a document is being expunged it still answers. It waits
 *  for nothing and applies no sight. */
export declare const keptFileOf: (
  registers: Registers,
  document: Id<string>,
) => { readonly kept: { readonly register: RegisterId; readonly part: string } | null } | null;

/** Takes the handle, and returns what `slice/content` asks of a document that is a register's kept file, at most
 *  `ROWS_ANSWER_MAX` bytes of cells at a time. `holds` is `keptFileOf`; given to `intake/text` too, for its
 *  `registerRegisterFiles`, it tells it that the document is not to be read into the text of the record. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export declare const rowPlaces: (registers: Registers) => RowPlaces;

/** Takes the handle, the call's context and at most `REGISTERS_PAGE_MAX` rows, and returns each in the order asked, or
 *  `null` for one not held, removed or held from use, as many from the first as `ROWS_ANSWER_MAX` holds and one at
 *  least; asking more than that is a defect and throws. It is for the packages
 *  that read rows into money or other facts, which they do only at a member's request. */
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export declare const rowsNamed: (
  registers: Registers,
  ctx: CallContext,
  rows: readonly RowId[],
) => Promise<readonly (RegisterRow | null)[]>;

/** Takes the handle, and returns what withholding asks before a document is limited to projects
 *  (`registerRestingReader`): what rests on each document that is no edge of the record, which is the rows of the whole
 *  team's taken from it, and those of a file being kept, from the first commit of `keepRows`. A reading or a count
 *  under way that takes some is `slice/register-imports`' to say (`registerImportsResting`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const registersResting: (registers: Registers) => RestingReader;
