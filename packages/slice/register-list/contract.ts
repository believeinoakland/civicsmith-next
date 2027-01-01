// The contract of `slice/register-list`: the public registers there are. It says what each is, who publishes it, how
// big it is, how its files are written and what their columns hold, and by what law or terms its use is limited: of
// those the active profiles list, and of those a member names. It measures a register at its source, looks at a file
// for whoever describes one, opens a register's file to be read, and says what the file tells of itself: the period it
// covers, its own date and its standing.
// It holds no row and brings in nothing. The rows held are `slice/registers`', which stands above and passes on what is
// declared here, and bringing them in is `slice/register-imports`'. What is held of a register, whether it is in use,
// and what a reading proved of its size are answered from there (`RegisterUse`).
// Everything here is done by fixed steps: no AI is ever asked. It lives in the corpus, and what it says is the whole
// team's.
//
// Rule: what a refusal tells. Where a code below says that a fact is told, the refusal carries it by that name
// (`RefusalFact` of `kernel/ops`), and what a package beneath told of its own refusal is passed on with it. No fact is
// told of a thing hidden from the caller.

import type { FigureStanding } from "@civicsmith/found-calc";
import type { CivilPeriod, When } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type {
  ColumnLeftOut,
  DayOrder,
  FileTold,
  FileUnread,
  NamePart,
  ReadFrom,
  RegisterBytes,
  RegisterForm,
  readStretch,
} from "@civicsmith/found-register-files";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, OwnHost } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DocumentNotInUse } from "@civicsmith/kernel-passages";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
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
import type { UseLimit } from "@civicsmith/slice-content";
import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type { PositionMalformed, SlotFilled } from "@civicsmith/slice-standing-acts";
import type { AsJson, SpaceUnknown } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import {
  correctRegister as correctRegisterImpl,
  lookAtHeldRegister as lookAtHeldRegisterImpl,
  lookAtRegister as lookAtRegisterImpl,
  measureRegister as measureRegisterImpl,
  nameRegister as nameRegisterImpl,
  REGISTER_LIST_PACKAGE as REGISTER_LIST_PACKAGEImpl,
  REGISTERS_BUNDLES as REGISTERS_BUNDLESImpl,
  REGISTERS_WAIT as REGISTERS_WAITImpl,
  registers as registersImpl,
} from "./src/declare.ts";
import { fileSaid as fileSaidImpl } from "./src/file-said.ts";
import { NAMED_REGISTER_ID as NAMED_REGISTER_IDImpl } from "./src/ids.ts";
import {
  noteFileMet as noteFileMetImpl,
  openRegisterFile as openRegisterFileImpl,
  registerRead as registerReadImpl,
} from "./src/reading.ts";
import {
  describedNow as describedNowImpl,
  forgetStatedWords as forgetStatedWordsImpl,
  REGISTER_LIST_READINGS as REGISTER_LIST_READINGSImpl,
  registerListRebuild as registerListRebuildImpl,
  registerOf as registerOfImpl,
  registerRegisterUse as registerRegisterUseImpl,
  startRegisterList as startRegisterListImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, the kind of id of a named
 *  register and its dependencies. Exported are the registers a member named, with their history; how big each register
 *  was measured to be and when; the hosts and headings its files were met by, from which a limit on its use is known;
 *  and what the profiles last said of each they list or listed. None asks who gave the
 *  team something, so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTER_LIST_PACKAGE: PackageDeclaration<CorpusScope> = REGISTER_LIST_PACKAGEImpl;

/** The id kind of a register a member named: prefix `NREG`, opaque. */
export const NAMED_REGISTER_ID: IdKind<"NREG"> = NAMED_REGISTER_IDImpl;

/** A register's id: for one Civicsmith knows, the key the active profiles list it under; for one a member named, its
 *  id of the kind above. */
export type RegisterId = Branded<string, "RegisterId">;

/** The bundle type of a register a member named, given by the composition root to `kernel/record`'s
 *  `bindRecordPackage`. It is written by a member's own act, and its changes stay in its history. */
// canon:97q32s — A member authors every transition that binds
export const REGISTERS_BUNDLES: readonly [BundleType] = REGISTERS_BUNDLESImpl;

/** This package's handle, given by the composition root to `slice/registers` and `slice/register-imports`. */
export type RegisterList = Branded<object, "RegisterList">;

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

/** A limit on use as the profiles give it, with the hosts, and the headings that together, tell a register under it. A
 *  host stands for itself and for every host under it, as `fec.gov` does for `www.fec.gov`. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type ListedLimit = UseLimit & {
  readonly limit: string;
  readonly hosts: readonly string[];
  readonly headings: readonly string[];
};

/** One word, in any case, that the names and addresses of registers' files are written with, in the language of the
 *  profiles, and what it says there: a standing; `quarter`, beside a number from 1 to 4 ("Q"); `year`, beside a calendar
 *  year or, in an address, asking for one ("year=2024"); or `plain`, nothing of a period, a date or a standing, such as
 *  "contributions" or "report". Whoever gives a word as `plain` says that it turns neither a standing nor a year round,
 *  as "not", "since", "fiscal" and "over" do: `fileSaid` tells a text only where it knows every word of it. */
export type RegisterWord = {
  readonly word: string;
  readonly is: Exclude<FigureStanding, "undetermined"> | "quarter" | "year" | "plain";
};

/** Takes the view of the active profiles, and answers the registers they list, the limits they know and the words of
 *  their language for a register's files. It is given by the package that keeps the profiles (`found/jurisdictions`). */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export type ListedReader = (view: View) => {
  readonly registers: readonly ListedRegister[];
  readonly limits: readonly ListedLimit[];
  readonly words: readonly RegisterWord[];
};

/** What is given at startup: the store handle; its holds on ops and the record (with `REGISTERS_BUNDLES`); the handles
 *  of fetch, by which a register is measured and looked at, capture, review (the documents held), file safety and time
 *  (what a document states of its own date); the reader of the active profiles' view, and the registers they list; the
 *  reader of the contribute capability; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegisterListStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly safety: FileSafety;
  readonly time: Time;
  readonly view: ViewReader;
  readonly listed: ListedReader;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what is given; registers with the record a focus reader that answers of every register that it belongs to no
 *  project, since it is the whole team's; provides every op below; and returns the handle, or refuses. Called once
 *  by the composition root, at startup, before `slice/registers`. It has no consumer: nothing here is done with nobody
 *  asking. */
export const startRegisterList: (
  start: RegisterListStart,
) => Outcome<
  RegisterList,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startRegisterListImpl;

/** What this package's exported rows say to whoever checks an export of the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTER_LIST_READINGS: OwnerReadings = REGISTER_LIST_READINGSImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back, before
 *  `registersRebuild` of `slice/registers`: nothing has to be made again, and it arms no alarm. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registerListRebuild: (list: RegisterList) => OwnerRebuild = registerListRebuildImpl;

// ---- what waits ----

/** What the canon has come later, and until when: bringing company officers in, in bulk, until the beta; and the
 *  assisted part, until several AI providers are supported, tested and judged to work. This is the one place that says
 *  so. A release that ends a wait sets it to `null`, and everything it held back is then admitted as its own comment
 *  says; the screens read it to say what waits. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:6w0wxd — Public registers
export const REGISTERS_WAIT: {
  readonly companyOfficers: "until_beta" | null;
  readonly assisted: "until_providers_proven" | null;
} = REGISTERS_WAITImpl;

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
 *  of which only what `ADDRESS_LEFT_OUT` says is kept; what kind of filing or entry the row is; what an amendment says,
 *  in a register that keeps an entry and its amendments in one file: its `number`, which grows with each and is blank
 *  or 0 in the original, or the key of the entry it amends (`of`), blank in one that amends none; or other words. A
 *  column of numbers stands in the key, whose other columns then tell the entry, and one by which another is named
 *  needs a key of one column. Both are `RowAmendment` of `slice/registers`' to follow. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type ColumnRole =
  | { readonly holds: "organization" | "address" | "entry_kind" | "words" }
  | { readonly holds: "place"; readonly is: "town" | "region" | "postal_code" | null }
  | { readonly holds: "name"; readonly part: NamePart | null }
  | { readonly holds: "day"; readonly order: DayOrder | null }
  | { readonly holds: "identifier"; readonly is: IdentifierIs; readonly space: string | null }
  | { readonly holds: "amount"; readonly currency: string }
  | { readonly holds: "amendment"; readonly says: "number" | "of" };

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
 *  given or any a redirect led to, letters' case aside, by a measure of it or a reading (`noteFileMet`). No later answer
 *  of that address, and no other word on how its file is written, takes it off. A document has the limit of any register whose rows are in it
 *  or came from it, the profiles' first. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; the law's limits on using a source are kept
export type { UseLimit } from "@civicsmith/slice-content";

/** Where a register comes to be listed: from the active profiles, with the basis they give; from profiles that listed
 *  it once and no longer do, which is told as it last stood while the team holds rows of it, and otherwise only to a
 *  call that sees an import of it, is never asked and brings in nothing; or named by a member. How one last stood, and
 *  since when it is listed no more, is as the profiles were found whenever an op here was called or a file opened to be
 *  read (`openRegisterFile`).
 *
 *  **When the profiles change what they say of one,** what is held stays. Each version of a row (`slice/registers`)
 *  keeps the register as it was described when it was read (`RegisterThen`). The next reading goes by the new
 *  description: where the key is another, a row held is known by it if its cells tell it, and otherwise stands as
 *  `not_read`; and where the filter asks a column no longer kept, the reading is cut (`register_changed`). The limit on
 *  use is the one that holds now. */
// canon:nnapet — The store is accretive
export type RegisterFrom =
  | { readonly from: "profiles"; readonly basis: string }
  | { readonly from: "no_longer_listed"; readonly basis: string; readonly since: Instant }
  | { readonly from: "member"; readonly by: Actor; readonly at: Instant };

/** What the team holds of a register, from the moment a file of it is kept or is being kept (`KeptState` of
 *  `slice/registers`): how many rows stand as last read; and when it was last read: when something read there last
 *  changed what is held (a row came in, read otherwise, came back or was not found), or, if later, when a reading the
 *  call may see ended whole; `null` before either. So no row says it was found otherwise later than this. That somebody
 *  read it again and found nothing is told to nobody else. Which parts, and for whom, is told by the imports the call
 *  may see. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type RegisterHeld = { readonly rows: number; readonly lastRead: Instant | null };

/** A register as it was described when a row was read: its name, who publishes it and its address. */
export type RegisterThen = Pick<Register, "name" | "source" | "address">;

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
export const REGISTERS_PAGE_MAX: 200 = 200;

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
export const registers: Op<
  { readonly which: "all" | "held" | "not_held"; readonly after: string | null; readonly limit: number },
  RegistersPage<Register>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = registersImpl;

/** The source could not be asked, or gave nothing that could be read: told as the fact `reason`: the code of
 *  `intake/fetch`, or that of what came (`FileUnread` of `found/register-files`), such as `no_rows`, or, of a register
 *  measured whose columns are not those of what came, `not_that_register`; where it was the headings, at an address of
 *  their own, `field` with `headings_address`; and, where a register of several files is measured, `part`, the first whose
 *  source gave nothing: what the others came to is kept. */
export type SourceUnread = "source_unread";

/** The active profiles list the register no longer, so it is not read again; what is held of it stays. */
export type NoLongerListed = "no_longer_listed";

/** The register is behind an account or a fee, so its source is asked nothing here. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type ActRequired = "act_required";

/** Takes a register and asks its source now, as the caller's own act, how big it is and in what parts, answering it so;
 *  what it learned is kept for the team. Where one asking takes too long for all its files, those asked longest ago come
 *  first, each part says when its figures are of, and asking again goes on. It takes in no row, and is the member's own
 *  look at how big it is, so the log of looks has none of it. Admitted to a session of a member who holds contribute;
 *  its effect outside the record cannot be taken back. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const measureRegister: Op<
  { readonly register: string },
  Register,
  ArgumentsMalformed | NotASession | CapabilityMissing | RegisterUnknown | NoLongerListed | ActRequired | SourceUnread,
  "authored"
> = measureRegisterImpl;

// ---- a register a member names ----

/** How a register's file is written, its columns and cells read, contacts left out of them, and how much is taken, as
 *  `found/register-files` declares it, which does all this. */
export type {
  ColumnLeftOut,
  DayOrder,
  NamePart,
  RegisterForm,
} from "@civicsmith/found-register-files";
export {
  ADDRESS_LEFT_OUT,
  PHONE_LEFT_OUT,
  REGISTER_LIMITS,
} from "@civicsmith/found-register-files";

/** What was found in a register's file: how it is written, as far as could be told, and the file within an archive that
 *  was looked at, `null` for none; its size; each column's heading, and whether that or its first rows read as a street
 *  address or a telephone number, `null` for neither; and the limit the profiles give such a file, `null` for none. No
 *  cell is answered or kept. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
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

/** The document is limited to named projects. Rows are the whole team's, so none is taken from it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type DocumentLimited = "document_limited";

/** Takes a file, at its address or as a document the record holds, which is how one behind an account or a fee is
 *  looked at; the file within an archive (`null` for none); and how it is written (`null` to be told). It reads the
 *  beginning as the caller's own act and answers what was found, so that the member can say what each column holds; the
 *  log of looks has none of it. Admitted to a session of a member who holds contribute; its effect outside the record
 *  cannot be taken back. */
// canon:x2ecqv — A member's own search, view or read is not an observation
export const lookAtRegister: Op<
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
> = lookAtRegisterImpl;

/** Takes a document that the record holds and the file within an archive (`null` for none), and answers what its
 *  beginning holds, as `lookAtRegister` does; it asks no site anything, and its weight says so. Admitted to a session of
 *  a member who holds contribute. */
// canon:x2ecqv — A member's own search, view or read is not an observation
export const lookAtHeldRegister: Op<
  { readonly document: string; readonly inside: string | null },
  RegisterFound,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnread
  | DocumentUnknown
  | DocumentNotInUse
  | DocumentLimited,
  "authored"
> = lookAtHeldRegisterImpl;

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
 *  does (`RowId` of `slice/registers`). A column left unsaid is left out. */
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
 *  columns are the same part of one name, two files have one name, a column of amendments doesn't fit the key
 *  (`ColumnRole`), a limit states no words, or a file of an open register has no address; told as the facts `field`,
 *  and of what is too long `size` and `bound`; where a heading, a file or a part of a name is at fault, `value` has
 *  it. */
export type StatementMalformed = "statement_malformed";

/** A column said to be kept reads, by its heading, as a telephone number, or as a street address while it is said to
 *  hold something else; told as the facts `column`, its heading, and `reads`, the code `address` or `phone`. The first
 *  is left out of every import, and the second is kept only as a column that holds an `address`. Cells are judged one
 *  by one as they arrive, whatever their column. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ColumnIsContact = "column_is_contact";

/** A register is listed already at that address; told as the facts `register`, its id, and `name`. Addresses are
 *  compared in their one form, in either scheme (`normalizeAddress` of `found/html-capture`). */
export type RegisterListed = "register_listed";

/** Takes what a member says of a register, and lists it for the team, marked as named by them. Nothing is fetched and
 *  nothing brought in. That it is a public register, and what its columns hold, is the member's word. A paid
 *  people-search service is none, and the screen says so. Admitted to a session of a member who holds contribute. */
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const nameRegister: Op<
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
> = nameRegisterImpl;

/** The register comes from the profiles, and no member changes what it says. */
export type RegisterKnown = "register_known";

/** The team holds something of it, or a file of it is being kept (`Register.held`), so its files, its key and what its
 *  kept columns hold stay as they are: another reading of either would not be the same register. Name it anew. It is
 *  refused for nothing else, so it tells of no import. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RegisterInUse = "register_in_use";

/** Takes a register a member named and what is said of it now, whole, and writes that in place of what was said, the
 *  earlier kept in its history. Its name, its source and a limit a member stated may be corrected at any time: what
 *  stays as it was is not judged again by what the profiles have learned since. A
 *  reading that had kept nothing yet is cut (`register_changed`); a later one goes by what is said now. Admitted to a
 *  session of a member who holds contribute. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const correctRegister: Op<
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
> = correctRegisterImpl;

// ---- a register as its files are read ----

/** The register has no part of that key; told as the fact `part`. */
export type PartUnknown = "part_unknown";

/** Nobody has said how the register's rows are read or what its columns hold; or its key names a column that is left
 *  out, so that no row would be known again. */
export type ColumnsUnsaid = "columns_unsaid";

/** The document is not that register's: its headings are others. */
export type NotThatRegister = "not_that_register";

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
export const registerRead: (
  list: RegisterList,
  register: string,
) => Outcome<RegisterRead, RegisterUnknown | NoLongerListed | OfficersWait | ColumnsUnsaid> = registerReadImpl;

/** A register's file opened for one reading: what it tells of itself, and `stretch`, its next rows, as `readStretch` of
 *  `found/register-files` answers them. Nothing of it is kept. */
export type RegisterFileOpened = {
  readonly told: FileTold;
  readonly stretch: (from: ReadFrom | null, bytes: number) => ReturnType<typeof readStretch>;
};

/** Takes the handle, a register as it is read, a part of it, the bytes of the file as its caller gets them, the headings
 *  where the register has them at an address of their own (else `null`), and the place a reading of that file goes on
 *  from (`null` for its start), and whether it is a part's file or an answer for one number (`rowsFor`), and opens that
 *  file as the register says it is written. To tell what it is, it reads the stretch that begins at that place, some
 *  256 KB of it, and asks for no byte before it but as `RegisterBytes` says; the first `stretch` from there answers what
 *  was read so, whatever size is asked, and any other reads as asked. Refused where it can't be read, and where its
 *  headings are not the register's: every column kept stands in it under one heading, in any order, and a heading the
 *  register does not name is left out. A part's file with no row is refused as holding none (`no_rows`). An answer
 *  that holds no row is opened, and says that the register has none of that number: one with the register's headings
 *  alone, an empty list in JSON, or blank text where the headings stand elsewhere. It asks no source itself, and
 *  writes nothing but what the profiles now say of their registers (`RegisterFrom`), so no transaction is open around
 *  it: under whose act the bytes are asked is the caller's. */
// canon:wwwc20 — A "no" always says which kind it is
export const openRegisterFile: (
  list: RegisterList,
  read: RegisterRead,
  part: string,
  bytes: RegisterBytes,
  headings: readonly string[] | null,
  from: ReadFrom | null,
  of?: "file" | "answer",
) => Promise<Outcome<RegisterFileOpened, FileUnread | NotThatRegister>> = openRegisterFileImpl;

/** Takes the handle, the open transaction in which a reading notes that it was given a file, which it joins, a register
 *  as it is read, a part of it, and what the file was met by: `addresses`, all its bytes came by, those a redirect led
 *  to and the one that served them among them, or, of a document, those it was fetched by; `headingAddresses`, the same of
 *  the headings where they stand at an address of their own, else none; and `told`, what the file told of itself, also
 *  where it proved not to be that register's, `null` where it could not be opened. It keeps the hosts and the headings, by
 *  which a limit of the profiles holds from then on (`UseLimit`), and tells `RegisterUse.moved` where the limit is another
 *  by it. A reading calls it for each file before any row of it is kept. What is known already is not written again. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const noteFileMet: (
  list: RegisterList,
  tx: Transaction,
  read: RegisterRead,
  part: string,
  met: {
    readonly addresses: readonly string[];
    readonly headingAddresses: readonly string[];
    readonly told: FileTold | null;
  },
) => void = noteFileMetImpl;

// ---- what a file says of itself, and what a member says of it ----

/** What a file covers: a period, by its first and last day; or how things stood on the file's own date, for a list that
 *  is of no period, such as the licenses in force. Two are the same where `comparePeriods` of `found/civil-time` says
 *  so, whatever each is called, or where both are `as_it_stands`. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export type FileCovers =
  { readonly covers: "period"; readonly period: AsJson<CivilPeriod> } | { readonly covers: "as_it_stands" };

/** Which data a file holds, or a row is of: the part of the register, and what is covered.
 *
 *  **How a period stands to a part.** A part is a file as its source publishes it (`RegisterPart`). One part may be
 *  published for one period after another, as an address that always serves this year's; and one period may lie in
 *  several parts. Files hold the same data where both are the same, and then they are states of it, in the order of
 *  their own dates (`FileOrder` of `slice/registers`). Any others stand side by side, also where one period lies within
 *  the other: no row of one is set against the other, is a version of a row there, or is gone because the other lacks
 *  it. What is made of rows of several periods is judged where they are used. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
export type DataOf = { readonly part: string; readonly covers: FileCovers };

/** A file's own date, and how it is known.
 *
 *  - `stated`: the file, by its headings or its name, or its address states it, or the document it is states it was
 *    published then, as the whole team saw that in `substrate/time` when the file was first read; with the words of the
 *    file or its address, `null` for the day a document states, of which `substrate/time` gives no words, and once the
 *    document that had them was expunged.
 *  - `changed`: its source says that it was last changed then.
 *  - `served`: the source gave it then, or said that it is unchanged, at the part's own address or in answer to a
 *    query, and nothing says more.
 *  - `member`: a member states it, with a reason.
 *  - `undetermined`: nothing tells. When a file was given to the team, or captured by a member, is never its date.
 *
 *  The first that applies is taken, and a member's over any. It is noted as the file is first read and moves by
 *  `settleFile` of `slice/registers` alone, whatever is said later of the document. Where a file stands among others is
 *  `FileOrder`'s there, which goes by this date, but for a file its source gave. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:8ghvb1 — Undetermined is a first-class answer
export type FileDate =
  | { readonly dated: "stated"; readonly on: AsJson<When>; readonly words: string | null }
  | { readonly dated: "changed" | "served"; readonly on: Instant }
  | {
      readonly dated: "member";
      readonly on: AsJson<When>;
      readonly reason: string;
      readonly by: Actor;
      readonly at: Instant;
    }
  | { readonly dated: "undetermined" };

/** Where the words stand that something is said of a file by: in its `headings`; in its `name`, or that within its
 *  archive; in its `address`; on a line of it, counted from 1, such as a title above the headings or a note at its
 *  foot; or at a place in a document of the record, such as the captured page that offers it. The program reads the
 *  first three; the last two are where a member found them. `Document` is how the document is named. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type FilePassage<Document extends string = InformationId> =
  | { readonly in: "headings" | "name" | "address" }
  | { readonly in: "line"; readonly line: number }
  | { readonly in: "document"; readonly document: Document; readonly place: AsJson<Extent> };

/** What a file's source says of how final its figures are, in its own words, and where they stand, both `null` once the
 *  document that has them was expunged; and the member who found them there, `null` where they were read.
 *  `undetermined`, with no words, where it says nothing. It moves no row: files stand by their dates. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type FileStanding = {
  readonly standing: FigureStanding;
  readonly words: string | null;
  readonly passage: FilePassage | null;
  readonly by: Actor | null;
};

/** What a file says of itself, before a member has confirmed any of it: what it covers, with the words and where they
 *  stand, `null` where nothing read says it, or it could be read two ways; its own date; and its standing.
 *
 *  Of what is in the file, only its headings and its name within its archive are read for this. A text is told only
 *  where every word of it is known (`RegisterWord`), and a name with a word that isn't leaves unsure what an address
 *  says; the name a member gave a part is no source's word and is not read. What a title above the
 *  headings, a column of its rows or a note at its foot says is not, and nothing is guessed of its rows: so `null` or
 *  `undetermined` never means that the file doesn't say it, the screen says so, and a member who finds it there states
 *  it (`FileSettled`). */
export type FileSaid = {
  readonly covers: {
    readonly covers: FileCovers;
    readonly from: "headings" | "name" | "address";
    readonly words: string;
  } | null;
  readonly dated: FileDate;
  readonly standing: FileStanding;
};

/** Takes the handle, the call's context, a register as it is read, a part of it, and what is known of a file of that
 *  part (its headings, how it is written and its name within its archive, `null` while it was not opened; its name and
 *  address, each `null` where there is none; the document it is; when its source says it was last changed; and when the
 *  source gave it, `null` for a file it did not give here), and answers what the file says of itself. A plan and a
 *  reading ask it alike. It asks no source anything. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:8ghvb1 — Undetermined is a first-class answer
export const fileSaid: (
  list: RegisterList,
  ctx: CallContext,
  read: RegisterRead,
  part: string,
  file: {
    readonly told: FileTold | null;
    readonly name: string | null;
    readonly address: string | null;
    readonly document: InformationId | null;
    readonly changed: string | null;
    readonly served: Instant | null;
  },
) => FileSaid = fileSaidImpl;

/** What a member says of a file: what it covers, which they confirm or correct so; its own date, with a reason; and its
 *  standing, with the source's words for it and where they stand, or that the source says nothing of it. A date or a
 *  standing is left as it is by `null`; and by `withdrawn` what a member had said is taken back, so that what the file
 *  says holds again, `undetermined` where that is nothing. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export type FileSettled = {
  readonly covers: FileCovers;
  readonly date: { readonly on: AsJson<When>; readonly reason: string } | "withdrawn" | null;
  readonly standing:
    | {
        readonly standing: Exclude<FigureStanding, "undetermined">;
        readonly words: string;
        readonly passage: FilePassage<string>;
      }
    | { readonly standing: "undetermined" }
    | "withdrawn"
    | null;
};

/** What is said of a file can't be so: a period or a date is none, a period ends before it begins, the words of a
 *  standing are blank or too long, or the document named has no such place; told as the facts `field`, and of what is
 *  too long `size` and `bound`. */
export type FileMisstated = "file_misstated";

/** Where a file came from. `served`: from an address, when, and when the source says it was last changed, `null` where
 *  it does not say. The address of a document is asked of capture each time it is told, never kept here, and is `null`
 *  once that document was expunged or its address cut back as a paid result's: what is left then names no file. `given`: a member was given it, on the day they
 *  brought it in, and `published` is the address they say it is published at, `null` where they say none, or, being
 *  their word, once that document was expunged or the address cut back. Nothing is stated that is not known. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:170x29 — An upload requires the member's statement of where the file came from
export type FileOrigin =
  | {
      readonly came: "served";
      readonly address: string | null;
      readonly at: Instant;
      readonly changed: string | null;
    }
  | { readonly came: "given"; readonly at: Instant; readonly published: string | null };

// ---- for `slice/registers` ----

/** Takes the handle, the call's context and a register's id, and answers it as `registers` lists it, or `null` where
 *  that lists none such to this call. By it whoever shows a row says what its register is and what limits its use. */
export const registerOf: (list: RegisterList, ctx: CallContext, register: string) => Register | null = registerOfImpl;

/** Takes the handle and a register's id, and answers how it is described now and what limits its use, by the profiles
 *  as they stand or a member's word, also of one listed no longer; or `null` where no such register was ever listed. By
 *  it `slice/registers` finds what the profiles changed (`rowsMovedAfter`), and tells the limit on a document.
 *  Internal: it applies no sight. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const describedNow: (
  list: RegisterList,
  register: RegisterId,
) => { readonly then: RegisterThen; readonly useLimit: UseLimit | null } | null = describedNowImpl;

/** Takes the handle, the open transaction of `forgetNamedWords` of `slice/registers`, which it joins, a register a
 *  member named, the ground, the member whose act it is and what the litigation hold's check answered of the whole
 *  store, and removes every version of what was said of it before the one that stands, answering what only those had of a
 *  name, a source or an address, so that its caller takes it from the rows; `null` where there is none; or refuses. In
 *  either of the last two it writes nothing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetStatedWords: (
  list: RegisterList,
  tx: Transaction,
  register: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<readonly string[] | null, GroundIncomplete | HoldInPlace | HoldUnknown> = forgetStatedWordsImpl;

// ---- the slot ----

/** What `slice/registers` answers of a register, since it alone holds rows.
 *
 *  - `held`, for a call: what the team holds of it, `null` for nothing; how big a part proved to be when a file of it
 *    was read whole, and when, of whichever period that file is (`noteRead` there); and whether the call sees an import
 *    of it. All as far as the call may know (`Figure`, `RegisterHeld`).
 *  - `inUse`: whether a file of it is kept or is being kept. It is asked in the commit that corrects a register, and
 *    waits for nothing.
 *  - `moved`: takes the transaction in which a member corrected a register, or in which one of its files was found to be
 *    under another limit, and tells in it that its limit changed, or what is said of the register itself
 *    (`rowsMovedAfter` there). What the profiles change is found there by
 *    `describedNow`.
 *
 *  It never says by whom, for which project or by what filter anything was brought in. */
// canon:m3nb22 — A count is a disclosure
export type RegisterUse = {
  readonly held: (
    ctx: CallContext,
    register: RegisterId,
  ) => {
    readonly held: RegisterHeld | null;
    readonly proved: readonly {
      readonly part: string;
      readonly bytes: number;
      readonly rows: number;
      readonly at: Instant;
    }[];
    readonly imported: boolean;
  };
  readonly inUse: (register: RegisterId) => boolean;
  readonly moved: (tx: Transaction, register: RegisterId, did: "use_limit_changed" | "register_changed") => void;
};

/** Takes the handle and what `slice/registers` answers, and registers it; there is one. Until it is filled no register
 *  is held or in use, which is then true. What one of the three throws is passed on, and a correction is then
 *  undone. */
export const registerRegisterUse: (list: RegisterList, use: RegisterUse) => Outcome<true, SlotFilled> =
  registerRegisterUseImpl;
