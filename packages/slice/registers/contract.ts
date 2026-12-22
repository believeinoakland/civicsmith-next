// The contract of `slice/registers`: the public registers a team can bring in, those Civicsmith knows and those a
// member names. It says what each is and how big; works out what bringing one in would add; brings it in, whole or by a
// filter, as a member's act that goes on by itself; and keeps its rows, to be searched, set against an earlier reading,
// and cited as evidence. What a project brought in is what it has said it is interested in, and `slice/following` has
// it read again. It also asks an outside alert service about dockets, with the team's own key.
// Everything here is done by fixed steps: no AI is ever asked. A row is what a register says, never a finding, a fact
// or a connection, until a member makes it one elsewhere.
// It lives in the corpus. Rows are evidence and the whole team's, whoever brought them in; for which project, and by
// what filter, is told only to those who see that project, and every read answers one that is not seen as absent.

import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type { ViewReader } from "@civicsmith/intake-acquisition";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, OwnHost } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  NotJoined,
  PauseReader,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { SecretMalformed, SecretPurpose, SecretsHold } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, DocumentNotInUse, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  RouteAbsent,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Contents, PieceNamed } from "@civicsmith/slice-content";
import type { FollowId, Following, FollowSubject, IdentifierIs } from "@civicsmith/slice-following";
import type { Looks } from "@civicsmith/slice-looks";
import type {
  ActStanding,
  Behind,
  DayRefused,
  NotRunning,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  SlotFilled,
  WatchEnd,
} from "@civicsmith/slice-operations";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";

// ---- binding ----

/** What registers declares to the store and to ops: its name, the corpus, its tables, its id kinds and its
 *  dependencies. Registers a member named, imports with their filters and readings, and alerts are exported, each of a
 *  project marked with it; so are the marks left where a row was removed. The rows are not: they are made again from
 *  the files kept, which travel as documents, save those of a register whose limit forbids it (`listExported`). Plans,
 *  proposals not taken up and claims never are. No table keeps what a member searched for. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:x2ecqv — A member's own search, view or read is not an observation
export declare const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope>;

/** The id kind of a register a member named: prefix `NREG`, opaque. */
export declare const NAMED_REGISTER_ID: IdKind<"NREG">;
/** The id kind of an import: prefix `RIMP`, opaque, so that no gap tells of one the reader may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const IMPORT_ID: IdKind<"RIMP">;
/** The id kind of an alert asked for: prefix `RALERT`, opaque, for the same reason. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const ALERT_ID: IdKind<"RALERT">;

/** An import's id. */
export type ImportId = Id<"RIMP">;
/** An alert's id. */
export type AlertId = Id<"RALERT">;
/** A register's id: for one Civicsmith knows, the key the active profiles list it under; for one a member named, its
 *  id of the kind above. */
export type RegisterId = Branded<string, "RegisterId">;

/** The three bundle types, given by the composition root to `kernel/record`'s `bindRecordPackage`: a register a member
 *  named, an import and an alert. Each is written by a member's own act and its changes stay in its history. An import
 *  is `watched` or `kept`, and an alert `standing` or `stopped`; entering `watched` or `standing` binds, so only a
 *  member enters it. One made for a project names it as its focus and is created restricted to it, hidden or
 *  discoverable, and is released by nobody. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export declare const REGISTERS_BUNDLES: readonly [BundleType, BundleType, BundleType];

/** What the key of an alert service is sealed for, given by the root to `bindSecretsPackage`. It opens in a member's
 *  session and in the scheduler's calls. */
export declare const ALERT_KEY: SecretPurpose;

/** Registers' handle, given by the composition root to the packages that fill its slots or read by it. */
export type Registers = Branded<object, "Registers">;

/** What registers is given at startup: its store handle; its holds on ops, the record (with `REGISTERS_BUNDLES`), the
 *  scheduler, work (with `REGISTER_WORK`), the catalog of items (with `REGISTERS_ITEMS`) and sealed secrets (with
 *  `ALERT_KEY`); the handles of fetch, capture, file safety, provenance, the log of looks, content, following and
 *  entities; the reader of the active profiles' view; the readers of the contribute capability, of a caller's position
 *  in a project, of a project's owners and of who is active; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegistersStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly secrets: SecretsHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly following: Following;
  readonly entities: Entities;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What registers registers with the scheduler. Each takes a claim, which expires by itself, before it creates
 *  anything; works in pieces, and writes last that a piece is done, so that a reading stopped anywhere goes on from
 *  there and ends with the same rows; and leaves nothing that a second run would double. One with nothing to do wants
 *  no wake.
 *
 *  **What each costs a team.** `register-imports`: the requests one reading takes, a few for a register served by a
 *  query and one for each stretch of a large file, and the whole of that file read though a filter keeps little of it,
 *  since most sources cannot be asked for part; the plan says how much first (`ImportPlan`). `register-rows`: no
 *  request; it reads each kept file once. `register-alerts`: one request a day for each alert, on the team's own key.
 *  `register-upkeep`: no request; once a day its own rows. None asks an AI. A team that brought in no register and
 *  asked for no alert pays nothing. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type RegistersConsumer =
  /** Goes on with the readings under way, those a member began before those begun by a watch. The pause of unattended
   *  fetching stops only the latter. */
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  | "register-imports"
  /** Takes the rows out of each kept file once file safety has released it. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | "register-rows"
  /** Asks the alert services about the dockets asked for. The pause stops it. */
  | "register-alerts"
  /** Ends what has reached its last day, once, and forgets plans over a week old. */
  | "register-upkeep";

/** Takes what registers is given; registers with fetch what an import covers, with provenance and the log of looks who
 *  may see one; with the record the focus of an import and an alert, and a judge that releases none; with capture its
 *  forgetter, which removes the rows of a document that is removed; registers its consumers and the producers of
 *  `REGISTERS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition root,
 *  at startup, after those it depends on. The root then gives `interestSource` to following, `rowPlaces` to content and
 *  `listExported` to the export, and joins `standingBehind` with those of operations and following. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const startRegisters: (
  start: RegistersStart,
) => Outcome<
  Registers,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly code?: string }
>;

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
 *  at every read of rows, and anyone at the acts under "the assisted part". */
export type AssistedWaits = "assisted_waits";

// ---- the registers there are ----

/** A figure of size or number, and how it was come by: `stated` by the source, `counted` from what was served, or
 *  `estimated` from a part of it; and when. With none, why: the source states none, or it was not asked yet. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Figure =
  | { readonly figure: number; readonly how: "stated" | "counted" | "estimated"; readonly at: Instant }
  | { readonly figure: null; readonly why: "not_stated" | "not_asked" };

/** What a register is of. */
export type RegisterKind =
  "campaign_finance" | "economic_interests" | "lobbyists" | "licenses" | "company_officers" | "other";

/** Who may read a register: anyone; or only whoever has an account there, or pays. Nothing here asks the source of one
 *  not open: a member captures its file, signed in, or gives it, and it is brought in from that document
 *  (`ImportFrom`). */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export type RegisterAccess = "open" | "account" | "fee";

/** What a column holds, which decides what can be searched by it: a name, which may be a person's; a name that is
 *  always an organization's; a number of the register's own, and what kind; an amount, in the currency given; a day; a
 *  place below a street, such as a city or a postal code; what kind of filing or entry the row is; or other words. */
export type ColumnRole =
  | { readonly holds: "name" | "organization" | "day" | "place" | "entry_kind" | "words" }
  | { readonly holds: "identifier"; readonly is: IdentifierIs }
  | { readonly holds: "amount"; readonly currency: string };

/** Why a column is never kept: it holds a street address or a telephone number, whoever's it is; or nobody has said
 *  what it holds. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
export type ColumnLeftOut = "address_or_phone" | "not_said";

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

/** A legal limit on how a register's rows are used: its key in the profiles, the law, and that law's own words, which
 *  go with every row wherever it is shown; and that no list of its rows is ever exported. */
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; a source's limits on use are kept
export type UseLimit = {
  readonly limit: string;
  readonly law: string;
  readonly words: string;
  readonly noList: boolean;
};

/** Where a register comes to be listed: from the active profiles, with the basis they give; or named by a member. */
export type RegisterFrom =
  | { readonly from: "profiles"; readonly basis: string }
  | { readonly from: "member"; readonly by: Actor; readonly at: Instant };

/** What the team holds of a register: how many rows stand as last read; and when it was last read, by a reading that
 *  brought a row in or one the call may see. That somebody read it again and found nothing is told to nobody else.
 *  Which parts, and for whom, is told by the imports the call may see. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type RegisterHeld = { readonly rows: number; readonly lastRead: Instant };

/** A register as it is listed: its id, what it is of, its name, who publishes it, the address a person reads it at and
 *  how it came to be listed; who may read it; its size in bytes and in rows, all parts together, and each part; its
 *  columns, empty for one a member named whose columns nobody has described yet; the limit on its use, `null` for none
 *  known; for which kinds of number the register can be asked one at a time (`identifierSubject`); why it cannot be
 *  brought in yet, `null` where it can; and what the team holds of it, `null` for nothing. */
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
};

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const REGISTERS_PAGE_MAX: 200;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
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

/** The source could not be asked, or gave nothing that could be read: the detail carries `intake/fetch`'s code, or
 *  `no_rows` where what came holds no rows. */
export type SourceUnread = "source_unread";
/** The register is behind an account or a fee, so its source is asked nothing here. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type ActRequired = "act_required";

/** Takes a register and asks its source now, as the caller's own act, how big it is and in what parts, answering it so;
 *  what it learned is kept for the team. It takes in no row. Admitted to a session of a member who holds contribute;
 *  its effect outside the record cannot be taken back. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
export declare const measureRegister: Op<
  { readonly register: string },
  Register,
  ArgumentsMalformed | NotASession | CapabilityMissing | RegisterUnknown | ActRequired | SourceUnread,
  "authored"
>;

// ---- a register a member names ----

/** How a register's file is written: rows of delimited text, the headings in its first row, at another address or, for
 *  a file that states none, as given; or a list of rows in JSON, whose fields are its headings. `inside` names the file
 *  within an archive, `null` where it is not in one. */
export type RegisterForm = { readonly inside: string | null } & (
  | {
      readonly as: "delimited";
      readonly delimiter: "comma" | "tab" | "pipe" | "semicolon";
      readonly headings:
        | { readonly stand: "first_row" }
        | { readonly stand: "at_address"; readonly address: string }
        | { readonly stand: "given"; readonly headings: readonly string[] };
    }
  | { readonly as: "json_rows" }
);

/** What was found at a register's address: how its file is written, as far as could be told; its size; and each
 *  column's heading, with `contact` where its heading or first rows read as a street address or a telephone number. No
 *  cell is answered or kept. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
export type RegisterFound = {
  readonly form: RegisterForm;
  readonly bytes: Figure;
  readonly rows: Figure;
  readonly columns: readonly { readonly heading: string; readonly contact: boolean }[];
};

/** Takes a file's address and how it is written (`null` to be told), reads its beginning as the caller's own act and
 *  answers what was found, so that the member can say what each column holds. Admitted to a session of a member who
 *  holds contribute; its effect outside the record cannot be taken back. */
export declare const lookAtRegister: Op<
  { readonly file: string; readonly form: RegisterForm | null },
  RegisterFound,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | OwnHost | SourceUnread,
  "authored"
>;

/** What a member says of a register that is not listed: what it is of, its name, who publishes it and the address a
 *  person reads it at; who may read it; and how its rows are to be read, `null` to say so later: the file's address,
 *  `null` for one not open; how it is written; what each column holds, by its heading; and the columns that together
 *  tell one row from another, none where nothing does. A column left unsaid is left out. */
export type RegisterStated = {
  readonly kind: RegisterKind;
  readonly name: string;
  readonly source: string;
  readonly address: string;
  readonly access: RegisterAccess;
  readonly read: {
    readonly file: string | null;
    readonly form: RegisterForm;
    readonly columns: readonly { readonly heading: string; readonly role: ColumnRole }[];
    readonly key: readonly string[];
  } | null;
};

/** The most characters of a name or a heading, and the most columns of a register. */
export declare const REGISTER_LIMITS: {
  readonly nameChars: 200;
  readonly headingChars: 200;
  readonly columns: 500;
};
/** Something said of the register is blank or too long, a heading is repeated, the key names a column not kept, or an
 *  open register states no file; the detail names the field. */
export type StatementMalformed = "statement_malformed";
/** A column said to be kept reads, by its heading, as a street address or a telephone number; the detail names it. Such
 *  a column is left out of every import. The same is judged of its cells as rows arrive, and a column most of whose
 *  cells read so is then left out, which the reading says. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
export type ColumnIsContact = "column_is_contact";
/** A register is listed already at that address; the detail names it. */
export type RegisterListed = "register_listed";

/** Takes what a member says of a register, and lists it for the team, marked as named by them. Nothing is fetched and
 *  nothing brought in. That it is a public register, and what its columns hold, is the member's word. A paid
 *  people-search service is none, and the screen says so. Admitted to a session of a member who holds contribute. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
export declare const nameRegister: Op<
  RegisterStated,
  Register,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | StatementMalformed
  | ColumnIsContact
  | RegisterListed
  | AddressCode
  | OwnHost,
  "authored"
>;

/** The register comes from the profiles, and no member changes what it says. */
export type RegisterKnown = "register_known";
/** Rows of it are held, so its file, its key and what its kept columns hold stay as they are: another reading of
 *  either would not be the same register. Name it anew. */
export type RegisterInUse = "register_in_use";

/** Takes a register a member named and what is said of it now, whole, and writes that in place of what was said, the
 *  earlier kept in its history. Admitted to a session of a member who holds contribute. */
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
  | AddressCode
  | OwnHost,
  "authored"
>;

// ---- which rows ----

/** Which rows are wanted. Every field given must hold of a row, and a list holds where any of its entries does.
 *  `names`: all the words of an entry stand in one name of the row, an organization's or a person's, in any order,
 *  whatever their case and accents. `organizations`: likewise, in a column that is always an organization's.
 *  `identifiers`: the number as the register writes it, whole. `amount` and `days`: between the two, both included,
 *  `null` for no bound; amounts as decimal text, days as `YYYY-MM-DD`. `places`: how a place begins. `entryKinds`:
 *  whole. A row whose amount or day cannot be read meets no bound on it, and is counted apart. With every field `null`
 *  it is every row. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowFilter = {
  readonly names: readonly string[] | null;
  readonly organizations: readonly string[] | null;
  readonly identifiers: readonly { readonly is: IdentifierIs; readonly value: string }[] | null;
  readonly amount: { readonly from: string | null; readonly to: string | null } | null;
  readonly days: { readonly from: string | null; readonly to: string | null } | null;
  readonly places: readonly string[] | null;
  readonly entryKinds: readonly string[] | null;
};
/** The most entries of one list in a filter, and the most characters of an entry. */
export declare const FILTER_LIMITS: { readonly entries: 200; readonly entryChars: 200 };
/** A list is empty or too long, an entry blank or too long, a bound is no amount or day, or the first bound is after
 *  the second; the detail names the field. */
export type FilterMalformed = "filter_malformed";
/** The register keeps no column of the kind the field asks; the detail names the field. It is refused, since no row
 *  would ever meet it and "none" would mislead. */
// canon:wwwc20 — A "no" always says which kind it is
export type FilterUnanswerable = "filter_unanswerable";

/** What a project offers to fill a filter from, each with what it rests on there: the people and organizations it is
 *  about, the days its question covers, and the places. */
export type ProjectFacts = {
  readonly about: readonly { readonly entity: EntityId }[];
  readonly days: { readonly from: string | null; readonly to: string | null } | null;
  readonly places: readonly string[];
};
/** Answers what a project is about, or `null` where the call may not see it or it cannot be read. */
export type ProjectFactsReader = (ctx: CallContext, project: Id<string>) => ProjectFacts | null;
/** Takes the handle and the reader the package that keeps projects offers (`slice/projects`), and registers it; there
 *  is one. Until it is, a filter starts empty. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export declare const registerProjectFacts: (
  registers: Registers,
  reader: ProjectFactsReader,
) => Outcome<true, SlotFilled>;

/** Takes a register and a project, and answers a filter filled in from what the project is about, as far as the
 *  register's columns allow: by number where the registry holds one of that register's for a person or organization,
 *  and by name where it does not; which fields were filled; and `unread` where the project's facts could not be read.
 *  It is a beginning for the member to change, and brings nothing in. Admitted to a member's session. */
export declare const prefillFilter: Op<
  { readonly register: string; readonly project: string },
  {
    readonly filter: RowFilter;
    readonly filled: readonly (keyof RowFilter)[];
    readonly unread: boolean;
  },
  ArgumentsMalformed | NotASession | RegisterUnknown | ProjectUnknown,
  "look"
>;

// ---- what an import would add ----

/** Where the rows are taken from: the register's source, by this program; or a document the record holds, which a
 *  member captured or gave, as a register behind an account or a fee always is. The document keeps whatever it holds;
 *  only the rows and columns wanted are taken from it. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type ImportFrom = { readonly at: "source" } | { readonly at: "document"; readonly document: string };

/** Whom an import is for: a project, whose stated interest it then is; or the team, reading ahead, so that the rows are
 *  there when a project needs them. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type ImportFor = { readonly project: string } | "team";

/** Why what a project brought in is not watched. */
export type NotWatched =
  /** It is for the team, and no project has said it is interested. */
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  | "no_project"
  /** The filter asks by a name that may be a person's: such a search is made only when a member makes it. */
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  | "asks_by_name"
  /** The rows came from a document, or the register is behind an account or a fee. */
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  | "act_required"
  /** A member said not to. */
  | "member_chose";

/** The id of a plan: opaque, and good for its maker alone. */
export type PlanId = Branded<string, "PlanId">;

/** What bringing a register in would do, worked out before anything is brought in: the plan's id; the register, its
 *  parts, the filter, where from and for whom; how many bytes are asked of the source, and how many would be kept; how
 *  many rows would be added, how many held already read otherwise there, and how many are held as they stand; about how
 *  many minutes it takes, `null` where nothing tells; which columns are left out; whether it would then be watched, how
 *  often and what each reading asks of the source, or why not; and whether the count is still going on.
 *
 *  Each figure says whether it was stated, counted or estimated. An estimate comes from a part of the register, and the
 *  minutes from the pace of earlier readings; neither is a promise. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:aqe6nw — What a consumer costs a team
export type ImportPlan = {
  readonly plan: PlanId;
  readonly register: RegisterId;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly from: ImportFrom;
  readonly for: ImportFor;
  readonly asks: Figure;
  readonly keeps: Figure;
  readonly adds: Figure;
  readonly changes: Figure;
  readonly holds: Figure;
  readonly minutes: number | null;
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly watched:
    | { readonly watched: true; readonly every: "weekly"; readonly asks: Figure }
    | { readonly watched: false; readonly why: NotWatched };
  readonly counting: boolean;
};

/** The register has no part of that key; the detail names it. */
export type PartUnknown = "part_unknown";
/** Nobody has said how the register's rows are read or what its columns hold. */
export type ColumnsUnsaid = "columns_unsaid";
/** The document is limited to named projects. Rows are the whole team's, so none is taken from it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentLimited = "document_limited";
/** The document is not that register's: its headings are others, or it holds no rows. */
export type NotThatRegister = "not_that_register";

/** Why an import cannot be planned, or begun, as asked. */
export type ImportRefused =
  | RegisterUnknown
  | OfficersWait
  | ActRequired
  | ColumnsUnsaid
  | PartUnknown
  | FilterMalformed
  | FilterUnanswerable
  | DocumentUnknown
  | DocumentNotInUse
  | DocumentLimited
  | NotThatRegister
  | ProjectUnknown
  | NotJoined;

/** Takes a register, its parts (`null` for all), a filter, where from and for whom, and how to count, and answers the
 *  plan. `estimate`: from the source's own figures and a small part of the register, at once. `count`: every row, by
 *  reading the whole of what is asked and keeping none of it, which for a large register takes as long as bringing it
 *  in; the plan is answered `counting`, and read again by `readPlan`. Admitted to a session of a member who holds
 *  contribute and, for a project, has joined it; what it asks of the source cannot be taken back. */
export declare const planImport: Op<
  {
    readonly register: string;
    readonly parts: readonly string[] | null;
    readonly filter: RowFilter;
    readonly from: ImportFrom;
    readonly for: ImportFor;
    readonly by: "estimate" | "count";
  },
  ImportPlan,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportRefused | SourceUnread,
  "authored"
>;

/** The caller made no plan of that id, or it is over a week old. */
export type PlanUnknown = "plan_unknown";

/** Takes a plan of the caller's, and answers it as far as it has been counted. Admitted to a member's session. */
export declare const readPlan: Op<
  { readonly plan: string },
  ImportPlan,
  ArgumentsMalformed | NotASession | PlanUnknown,
  "look"
>;

// ---- bringing one in ----

/** The file rows were read from, as its source served it: its address, and the file within an archive, `null` for none;
 *  how many bytes, and their SHA-256, taken over every byte as it passed, whatever was kept; whether that is of the
 *  whole file published, of the one file within its archive, or of the source's answer to a query; when it was served;
 *  and when the source says it was last changed, `null` where it does not say. Whoever obtains the same file can check
 *  a row against it. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type SourceFile = {
  readonly address: string;
  readonly inside: string | null;
  readonly bytes: number;
  readonly sha256: Sha256Hex;
  readonly of: "file" | "file_in_archive" | "answer";
  readonly served: Instant;
  readonly changed: string | null;
};

/** The id of one reading of an import: opaque. */
export type ReadingId = Branded<string, "ReadingId">;

/** Why a reading ended without all it was to read. What it had brought in by then stays. */
export type ReadingCut =
  /** The source refused, failed or could not be reached; `code` is `intake/fetch`'s. */
  | { readonly why: "source"; readonly code: ForeignCode }
  /** The source's file changed while it was being read, so its parts are not one file. */
  | { readonly why: "file_changed" }
  /** The headings are others than the register's, so no row could be told. */
  | { readonly why: "headings_changed" }
  /** File safety holds what was kept from use. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | { readonly why: "held_from_use" }
  /** A member stopped it. */
  | { readonly why: "stopped"; readonly by: Actor };

/** One reading of a register for an import: its id; when it began and ended, `null` while it goes on; as whom it
 *  presents, and why it was begun; what it is doing; the files read; the documents kept of them; how many bytes and
 *  rows were read so far; and what came of the rows: added, read otherwise than before, gone since the last whole
 *  reading by the same filter, held as they stood, and `undetermined`, those that did not fit the headings or lacked
 *  the key.
 *
 *  **What is kept.** As the source's file arrives, the columns left out and the rows not wanted are dropped, and only
 *  then is anything stored; the file as served is known by its fingerprint and not held. What is kept is delimited text
 *  with the source's headings and its cells as written, in files of at most `KEPT_FILE_MAX`, each a capture with its
 *  receipt, held until file safety releases it. A row held already as it stands is not stored again. A row gone is
 *  marked and never removed. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:nnapet — The store is accretive
export type ImportReading = {
  readonly reading: ReadingId;
  readonly began: Instant;
  readonly ended: Instant | null;
  readonly as: Actor;
  readonly because: "member_asked" | "watched";
  readonly doing: "waiting" | "reading" | "awaiting_verdict" | "taking_rows" | "done" | "cut";
  readonly cut: ReadingCut | null;
  readonly files: readonly SourceFile[];
  readonly documents: readonly InformationId[];
  readonly bytesRead: number;
  readonly rowsRead: number;
  readonly rows: {
    readonly added: number;
    readonly changed: number;
    readonly gone: number;
    readonly held: number;
    readonly undetermined: number;
  };
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
};
/** The largest file kept, in bytes: the published limit of a spreadsheet, so that each is read whole. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export declare const KEPT_FILE_MAX: number;

/** One import: its id; the register and its parts; the filter, kept with it; for whom; the member behind it; whether it
 *  is watched, with its turns as following keeps them (`InterestTurn`), or why not; its last day, `null` for none; and
 *  its last reading.
 *
 *  It is told whole to whoever may see it. To others, that rows of the register came in by one they cannot see is told
 *  nowhere, though the rows are theirs to read. */
// canon:fycvfs — A project's interest in material is a property of the project
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type RegisterImport = {
  readonly import: ImportId;
  readonly register: RegisterId;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly for: ImportFor;
  readonly behind: Behind;
  readonly watched:
    | { readonly watched: true; readonly turn: InterestTurn }
    | { readonly watched: false; readonly why: NotWatched };
  readonly until: WatchEnd | null;
  readonly last: ImportReading;
};

/** The plan is still counting. */
export type PlanCounting = "plan_counting";
/** What the register says of itself has changed since the plan was made: plan it again. */
export type PlanStale = "plan_stale";

/** Takes a plan of the caller's, and begins what it says, answering the import, which goes on by itself. An import of
 *  the same register, parts and filter for the same project or for the team is one: where it stands already, it is read
 *  again and answered, with `stood`.
 *
 *  Whatever a project brings in is its stated interest, so it is watched wherever it can be (`NotWatched`), which the
 *  plan said; `setWatched` ends that. Admitted to a session of a member who holds contribute and, for a project, has
 *  joined it; never to a machine. Any such member may read ahead for the team, once shown its size. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:9vkpjy — Every act on a project checks the actor's own position
export declare const importRegister: Op<
  { readonly plan: string },
  { readonly import: RegisterImport; readonly stood: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | PlanUnknown | PlanCounting | PlanStale | ImportRefused,
  "authored"
>;

/** No import of that id is held, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportUnknown = "import_unknown";

/** Takes a register and a project (each `null` for any), whether to read watched ones alone, a position (or `null`) and
 *  a limit, and answers the imports, the last read first; and how the pause stands. One that is watched and not being
 *  read is listed with why. Admitted to a member's session and to the assistant. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export declare const imports: Op<
  {
    readonly register: string | null;
    readonly project: string | null;
    readonly watched: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<RegisterImport>,
  ArgumentsMalformed | RegisterUnknown | ProjectUnknown | PositionMalformed,
  "look"
>;

/** Takes an import, a position (or `null`) and a limit, and answers its readings, newest first. Admitted to a member's
 *  session and to the assistant. */
export declare const importReadings: Op<
  { readonly import: string; readonly after: string | null; readonly limit: number },
  RegistersPage<ImportReading>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
>;

/** A reading of the import is under way. */
export type ReadingUnderWay = "reading_under_way";
/** No reading of the import is under way. */
export type NothingUnderWay = "nothing_under_way";

/** Takes an import and where from (its source, or a newer document), and reads it again now by its own filter, as the
 *  caller's act, whatever its filter asks by and whether or not it is watched or fetching paused. It goes on by itself.
 *  Admitted to a session of a member who holds contribute and, where the import is a project's, has joined it. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export declare const readImportAgain: Op<
  { readonly import: string; readonly from: ImportFrom },
  RegisterImport,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | ReadingUnderWay
  | Exclude<ImportRefused, RegisterUnknown | ProjectUnknown | FilterMalformed>,
  "authored"
>;

/** Takes an import, and stops its reading under way: what came in stays, and the reading says it was cut. Admitted to
 *  any session of a member who may see the import. */
export declare const stopReading: Op<
  { readonly import: string },
  RegisterImport,
  ArgumentsMalformed | NotASession | ImportUnknown | NothingUnderWay,
  "authored"
>;

/** The import cannot be watched; the detail says why, as `NotWatched` does. */
export type Unwatchable = "unwatchable";

/** Takes an import and whether it is watched, and sets that. Taking it off says that the project's interest in changes
 *  has ended; the rows stay. Taking it off is admitted to any session of a member who may see the import; setting it
 *  on, to one of a member who holds contribute and has joined the project, who is then behind it. */
// canon:6w0wxd — Public registers
export declare const setWatched: Op<
  { readonly import: string; readonly watched: boolean },
  RegisterImport,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | NotJoined | Unwatchable,
  "authored"
>;

/** What is standing here: a watched import, or an alert. */
export type StandingId = ImportId | AlertId;
/** Nothing standing of that id is held, or the call may not see it; the two answer alike. */
export type StandingUnknown = "standing_unknown";

/** Takes something standing and a day, or `null` to state none, and sets the last day it runs, after which it ends by
 *  itself. Admitted to a session of a member who holds contribute and, where it is a project's, has joined it. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export declare const setStandingEnd: Op<
  { readonly standing: string; readonly until: string | null },
  { readonly standing: StandingId; readonly until: WatchEnd | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | StandingUnknown | NotJoined | ActStanding | DayRefused,
  "authored"
>;

/** Takes something standing, or a reading under way, that paused because the member behind it left the team or their
 *  browser was never read, and puts the caller behind it: it goes on, and presents as them. It never passes to anyone
 *  by itself. Admitted to a session of a member who holds contribute and, where it is a project's, has joined it. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const takeOverStanding: Op<
  { readonly standing: string },
  { readonly standing: StandingId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | StandingUnknown | NotJoined | ActStanding,
  "authored"
>;

// ---- rows ----

/** A row's id within the record: opaque, and the same for every version of the row. */
export type RowId = Branded<string, "RowId">;

/** What a cell reads as, by its column's role: an amount as decimal text with its currency, or a day; `null` for a
 *  column of words; or `undetermined` where it cannot be read so. Nothing is guessed. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellRead =
  | { readonly amount: string; readonly currency: string }
  | { readonly day: string }
  | { readonly undetermined: true }
  | null;

/** One cell: its column's heading and role, exactly what the source wrote, and what that reads as. */
export type Cell = {
  readonly heading: string;
  readonly role: ColumnRole;
  readonly written: string;
  readonly read: CellRead;
};

/** One version of a row: the document it is kept in and its place there; the file of the source it was read from and
 *  the line it stood on, counted from 1 with the headings; when it was read; its cells; and why it is held from use,
 *  `null` where it is not, its cells being then left empty. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type RowVersion = {
  readonly document: InformationId;
  readonly place: AsJson<SheetRangeExtent>;
  readonly source: SourceFile;
  readonly line: number;
  readonly at: Instant;
  readonly cells: readonly Cell[];
  readonly heldFrom: ForeignCode | null;
};

/** A person or organization of the team's registry that holds a number standing in the row: the column and the entity.
 *  A name alone matches nobody. From it a screen follows the row into the other dimensions. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type RowMatch = { readonly heading: string; readonly entity: EntityId };

/** One row: its id and register; its latest version, and how many there are; whether it stands as last read, or was
 *  gone from the register at its last whole reading, since when; whom its numbers match in the registry; and the limit
 *  on its use, which goes with it wherever it is shown. It is what the register says, and no fact, money or connection
 *  of the record's. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:j89whz — Until rows are read into facts, a ledger's rows are not connections, and a read says so by its search level
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
export type RegisterRow = {
  readonly row: RowId;
  readonly register: RegisterId;
  readonly latest: RowVersion;
  readonly versions: number;
  readonly goneSince: Instant | null;
  readonly matches: readonly RowMatch[];
  readonly useLimit: UseLimit | null;
};

/** What a search covered of one register: when it was last read, as `RegisterHeld` says it; and, of the imports the
 *  call may see, the parts and filters by which rows came in, none meaning that every row held was searched and nothing
 *  more can be said. A row not found may stand in the register all the same, unless one of them brought it in whole. */
// canon:wwwc20 — A "no" always says which kind it is
// canon:m3nb22 — A count is a disclosure
export type Searched = {
  readonly register: RegisterId;
  readonly lastRead: Instant;
  readonly by: readonly { readonly parts: readonly string[] | null; readonly filter: RowFilter }[];
};

/** Takes registers (`null` for all that are held), a filter, whether to leave out rows gone from their register, an
 *  order (the latest day first, the largest amount first, or as the register has them), a position (or `null`) and a
 *  limit, and answers the rows held that meet it; what was searched; and whether some row met all but a bound on an
 *  amount or day that cannot be read. A register whose columns cannot answer a field is passed over and named in
 *  `cannot`.
 *
 *  It reads what is held and asks no source anything. What was searched for is written nowhere: not in a log, a count
 *  or a refusal. No row comes into any other search of the record's by itself. Admitted to a member's session, and to
 *  the assistant once the assisted part has come. */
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
/** The row was removed, and a mark stands in its place; the detail says on what ground and when. */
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

/** The import has no reading of that id. */
export type ReadingUnknown = "reading_unknown";

/** Takes an import, one of its readings, which rows to read (those it added, those that read otherwise than before, or
 *  those gone), a position (or `null`) and a limit, and answers them. For one that reads otherwise, `before` is the
 *  version it replaced; for any other it is `null`. A difference is what the register did, and never says what it
 *  means. Admitted as `searchRegisters` is. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export declare const readingRows: Op<
  {
    readonly import: string;
    readonly reading: string;
    readonly which: "added" | "changed" | "gone";
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<{ readonly row: RegisterRow; readonly before: RowVersion | null }>,
  ArgumentsMalformed | ImportUnknown | ReadingUnknown | PositionMalformed | AssistedWaits,
  "look"
>;

// ---- a row as evidence ----

/** The row's document is held from use. */
export type RowHeld = "row_held";

/** Takes a row and which of its versions (by the document it is kept in, `null` for the latest), and makes the whole
 *  row a piece of content, or finds the one that stands, answering how anything cites it. The piece is of the kept
 *  file, whose cells are the source's own bytes as text, so no reading by a machine lowers it. Admitted to a session of
 *  a member who holds contribute. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:hf5a4g — Every reference points at content, in one target vocabulary
export declare const citeRow: Op<
  { readonly row: string; readonly document: string | null },
  PieceNamed,
  ArgumentsMalformed | NotASession | CapabilityMissing | RowUnknown | RowRemovedAlready | DocumentUnknown | RowHeld,
  "authored"
>;

/** A cited row as it travels in a case: that it is an extract; the register's name, who publishes it and its address;
 *  the headings and cells cited, as written; the file it was read from, with its fingerprint, date and the row's line;
 *  the fingerprint of the kept file it is cited in, which does not travel; the headings left out as it arrived; the
 *  names that may be a person's, so that whoever prepares the case weighs each; and the limit on its use, which is
 *  printed with it. A checker holds the cells to what the case quotes, and says that the file itself must be obtained
 *  from its source to go further. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
export type RowExtract = {
  readonly is: "register_extract";
  readonly register: { readonly name: string; readonly source: string; readonly address: string };
  readonly cells: readonly { readonly heading: string; readonly written: string }[];
  readonly source: SourceFile;
  readonly line: number;
  readonly kept: Sha256Hex;
  readonly leftOut: readonly string[];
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

/** The number in that column is of no kind the registry keeps, so nothing but a name would join the row to anyone. */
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

/** What removing a row did: the row; the ground; whether a litigation hold covered it; and the copies of the kept
 *  files, each in the place of one that held it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemoved = {
  readonly row: RowId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly copies: readonly InformationId[];
};

/** Takes a row, a ground and a reason, and removes the row in every version. Each kept file that held it gives way to a
 *  redacted copy in which the row's cells are empty, so that every other row keeps its place, and whatever cites the
 *  file is flagged. A mark stays, with the ground, by whom and when, and the row's key as a digest alone: no later
 *  reading brings that row in again. The source's own file is not reached. The reason is kept for good, so it never
 *  holds what was removed. Under a litigation hold the confidential ground is refused, and the others proceed, as
 *  `intake/capture`'s `expungeDocument` has it. Admitted to a session of a member who holds contribute; it cannot be
 *  taken back. */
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
  | GroundIncomplete
  | ReasonMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
>;

// ---- watching a filer, a license or a docket by its number ----

/** The register cannot be asked for one number of that kind (`Register.asksOne`). Where its rows are open to all, a
 *  project may bring in the rows with that number, which are then watched. */
export type NoAnswerForOne = "no_answer_for_one";
/** The number is blank, too long or holds no digit. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export type IdentifierUnnamed = "identifier_unnamed";

/** Takes a register, what kind of number it is and the number, and answers what to follow: the address at which the
 *  register answers for that number alone, made from what the profiles say of it, and whom the registry holds it for.
 *  The member then follows it by `slice/following`'s `followSubject`, which tells them once of each reading that finds
 *  a change, and stops it by `stopFollow`. It fetches nothing. Admitted to a member's session. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export declare const identifierSubject: Op<
  { readonly register: string; readonly is: IdentifierIs; readonly value: string },
  Extract<FollowSubject, { readonly of: "register_query" }>,
  ArgumentsMalformed | NotASession | RegisterUnknown | NoAnswerForOne | IdentifierUnnamed,
  "look"
>;

// ---- alerts from an outside service ----

/** An alert service this program speaks to: CourtListener, of the Free Law Project, for federal court dockets. */
// canon:6w0wxd — Public registers
export type AlertServiceName = "courtlistener";

/** An alert service as members see it: its name and host; what kind of number it is asked by; whether the team
 *  connected it, by whom and when; how many alerts it can serve in a day on a free key, and how many are asked for. */
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export type AlertService = {
  readonly service: AlertServiceName;
  readonly host: string;
  readonly by: IdentifierIs;
  readonly connected: { readonly by: Actor; readonly at: Instant } | null;
  readonly most: number;
  readonly full: boolean;
};

/** Takes nothing, and answers the services. `full` says that the team's alerts together reach the most, and never whose
 *  they are. Admitted to a member's session. */
// canon:m3nb22 — A count is a disclosure
export declare const alertServices: Op<
  Record<never, never>,
  readonly AlertService[],
  ArgumentsMalformed | NotASession,
  "look"
>;

/** No service of that name is known. */
export type ServiceUnknown = "service_unknown";
/** The service refused the key. */
export type KeyRefused = "key_refused";
/** No key is set to seal secrets under, so none is kept. */
export type KeysUnready = "keys_unready";

/** Takes a service and the team's own free key to it, tries the key once, seals it and turns the service on, in place
 *  of a key held before. The key is never shown again to anyone. A key that is charged for is not to be given, and the
 *  screen says so, since the service is asked with nobody present. Off until a member does this. Admitted to a session
 *  of a member who holds contribute. */
// canon:6w0wxd — Public registers
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export declare const connectAlerts: Op<
  { readonly service: AlertServiceName; readonly key: string },
  AlertService,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ServiceUnknown
  | SecretMalformed
  | KeyRefused
  | KeysUnready
  | SourceUnread,
  "authored"
>;

/** The service is not connected. */
export type NotConnected = "not_connected";

/** Takes a service, destroys its key and turns it off: every alert it served stands, and does not run until the team
 *  connects it again. Admitted to a session of a member who holds contribute. */
export declare const disconnectAlerts: Op<
  { readonly service: AlertServiceName },
  AlertService,
  ArgumentsMalformed | NotASession | CapabilityMissing | ServiceUnknown | NotConnected,
  "authored"
>;

/** Why an alert is not being asked about now: as operations says of an act, or that its service is off or refuses the
 *  key. */
export type AlertNotRunning =
  | Extract<
      NotRunning,
      "fetching_paused" | "pause_unread" | "member_gone" | "stopped" | "ended" | "project_deactivated"
    >
  | NotConnected
  | KeyRefused;

/** One alert: its id; the service and the number; its project, `null` for none; the member behind it; whether it runs,
 *  or why not; its last day, `null` for none; when the service last answered; and what it last told of: how many
 *  entries since the time before, and when the newest was entered there. What a service says is its own word: no
 *  receipt, no capture and nothing to cite. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type Alert = {
  readonly alert: AlertId;
  readonly service: AlertServiceName;
  readonly identifier: string;
  readonly project: Id<string> | null;
  readonly behind: Behind;
  readonly running:
    | { readonly runs: true }
    | { readonly runs: false; readonly why: readonly [AlertNotRunning, ...AlertNotRunning[]] };
  readonly until: WatchEnd | null;
  readonly asked: Instant | null;
  readonly told: { readonly entries: number; readonly newest: string | null; readonly at: Instant } | null;
};

/** The team's alerts together reach the most the service serves (`AlertService.most`). */
// canon:m3nb22 — A count is a disclosure
export type AlertsFull = "alerts_full";

/** Takes a service, one number, a project (`null` for none) and a last day (or `null`), and asks to be told of new
 *  entries; one number has one alert in each project, and one of no project, and where it stood, `stood` says so. The
 *  service is asked once a day. Admitted to a session of a member who holds contribute and, where a project is named,
 *  has joined it. */
// canon:6w0wxd — Public registers
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export declare const askForAlert: Op<
  {
    readonly service: AlertServiceName;
    readonly identifier: string;
    readonly project: string | null;
    readonly until: string | null;
  },
  { readonly alert: Alert; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ServiceUnknown
  | NotConnected
  | AlertsFull
  | IdentifierUnnamed
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
>;

/** Takes an alert and stops it. Admitted to any session of a member who may see it. */
export declare const stopAlert: Op<
  { readonly alert: string },
  Alert,
  ArgumentsMalformed | NotASession | StandingUnknown | ActStanding,
  "authored"
>;

/** Takes a project (`null` for any), a position (or `null`) and a limit, and answers the alerts, the latest told first;
 *  and how the pause stands. Admitted to a member's session and to the assistant. */
export declare const alerts: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<Alert>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
>;

// ---- the assisted part ----

/** What a member asks the assistant for: an answer found across the registers, in their own words; which of the team's
 *  people and organizations the rows held may be about; or what in the registers a project might watch. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:6w0wxd — Public registers
export type RegisterWork =
  | { readonly want: "search"; readonly words: string; readonly registers: readonly string[] | null }
  | { readonly want: "matches"; readonly registers: readonly string[] | null; readonly project: string | null }
  | { readonly want: "watches"; readonly project: string };

/** What the assistant proposes, and why, never more than it could be shown to rest on: a search to run, of rows held; a
 *  match, by a number that stands in the row, as `matchRow` takes one; or a number to watch for a project, as
 *  `identifierSubject` takes one. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type RegisterProposal = { readonly why: string } & (
  | { readonly propose: "search"; readonly registers: readonly string[] | null; readonly filter: RowFilter }
  | { readonly propose: "match"; readonly row: string; readonly heading: string; readonly entity: string }
  | {
      readonly propose: "watch";
      readonly register: string;
      readonly is: IdentifierIs;
      readonly value: string;
      readonly project: string;
    }
);

/** The kind of work whose results `proposeForRegisters` receives; accepting one vouches for no statement. */
export declare const REGISTER_WORK: WorkKind<RegisterWork, RegisterProposal>;

/** Takes what a member wants, and asks for it to be worked out, answering the request's id; nothing here starts a run.
 *  Until the assisted part has come it is refused. Admitted to a session of a member who holds contribute and, where a
 *  project is named, has joined it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const askForRegisters: Op<
  RegisterWork,
  { readonly request: WorkRequestId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | AssistedWaits
  | RegisterUnknown
  | ProjectUnknown
  | NotJoined
  | ReasonMalformed
  | RouteAbsent
  | ForeignCode,
  "authored"
>;

/** Why a proposal is not held. */
export type RegisterProposalRefused =
  | AssistedWaits
  | RegisterUnknown
  | FilterMalformed
  | FilterUnanswerable
  | RowUnknown
  | RowRemovedAlready
  | NotAnIdentifier
  | NameAlone
  | EntityUnknown
  | NoAnswerForOne
  | IdentifierUnnamed
  | ProjectUnknown
  | ReasonMalformed;

/** Takes a proposal and the request it answers (or `null`), judges it as the act it proposes would, and holds it,
 *  changing nothing. One about a project is held only from a call that sees it. Admitted to a member's session and to
 *  the assistant. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export declare const proposeForRegisters: Op<
  Proposed<RegisterProposal>,
  ProposalHeld,
  ArgumentsMalformed | RegisterProposalRefused,
  "propose"
>;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, newest first,
 *  to a call that sees the project each names. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export declare const openRegisterProposals: Op<
  OpenProposalsAsked,
  RegistersPage<OpenProposal<RegisterProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** No open proposal of that id is held, or the call may not see it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal and how it is taken, as proposed or changed, and does what it says as the caller's own act: a
 *  search is answered to be run by `searchRegisters`, and written nowhere; a match is made by `matchRow`; a watch is a
 *  follow made by `slice/following`'s `followSubject`, for the project. That act's own refusal is passed on, and the
 *  proposal then stays open. Admitted to a session of a member who holds contribute and, for a watch, has joined the
 *  project. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export declare const acceptForRegisters: Op<
  Acceptance<RegisterProposal>,
  | { readonly took: "search"; readonly registers: readonly RegisterId[] | null; readonly filter: RowFilter }
  | { readonly took: "match"; readonly row: RegisterRow }
  | { readonly took: "watch"; readonly follow: FollowId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | NotJoined
  | RegisterProposalRefused
  | ForeignCode,
  "authored"
>;

/** Takes a proposal and a reason (or `null`), and sets it aside. Admitted to a session of a member who holds contribute
 *  and sees it. */
export declare const declineForRegisters: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | ReasonMalformed,
  "authored"
>;

// ---- for the packages below and above ----

/** How the turns of a watched import stand, as `slice/following` keeps them: when it is next read, `null` where no turn
 *  is to come; and whether it is read, or why not. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type InterestTurn = { readonly next: Instant | null } & (
  | { readonly runs: true }
  | {
      readonly runs: false;
      readonly why: readonly [InterestNotRead, ...InterestNotRead[]];
    }
);
/** Why a watched import is not read, in operations' words. */
export type InterestNotRead = Extract<
  NotRunning,
  "fetching_paused" | "pause_unread" | "member_gone" | "browser_unread" | "ended" | "project_deactivated"
>;
/** Answers how an interest's turns stand. */
export type InterestTurns = (interest: ImportId) => InterestTurn;
/** Takes the handle and the reader of turns `slice/following` offers, and registers it; there is one. Until it is, a
 *  watched import is told as having no turn to come, and is read only when a member reads it again. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export declare const registerInterestTurns: (registers: Registers, turns: InterestTurns) => Outcome<true, SlotFilled>;

/** One stated interest as following takes it: the import, its project, the member behind it, how often it is read, and
 *  its last day. */
export type StatedInterest = {
  readonly interest: ImportId;
  readonly project: Id<string>;
  readonly behind: Behind;
  readonly every: "weekly";
  readonly until: string | null;
};

/** What reading an interest came to: it goes on, and is asked of again; it was read whole, with the
 *  counts; the source served nothing new; or it was cut, and why. */
export type InterestRead =
  | { readonly came: "going_on" }
  | { readonly came: "read"; readonly reading: ReadingId; readonly rows: ImportReading["rows"] }
  | { readonly came: "unchanged" }
  | { readonly came: "cut"; readonly reading: ReadingId; readonly cut: ReadingCut };

/** The interests projects have stated, and how each is read. `standing` answers a page of those watched, in the order
 *  of their ids. `read` begins a reading in the scheduler's call by the import's own filter, or says how the one under
 *  way stands: one call asks of the source no more than one stretch.
 *
 *  Following keeps the turns, asks the pause, orders what is due and tells the project once for each reading that found
 *  rows added, changed or gone, with the counts, as it tells of a register it follows. Neither writes a follow. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:k96jgc — Following watches and captures, and never says what a change means
export type InterestSource = {
  readonly standing: (after: ImportId | null, limit: number) => readonly StatedInterest[];
  readonly read: (ctx: CallContext, interest: ImportId) => Promise<InterestRead>;
};
/** Takes the handle, and returns the source for the slot `slice/following` declares. Until following is given it
 *  nothing is read by itself. Internal: it applies no sight. */
export declare const interestSource: (registers: Registers) => InterestSource;

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the readings
 *  under way, the watched imports and the alerts they stand behind. The root joins it with those of `slice/operations`
 *  and `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const standingBehind: (registers: Registers) => PauseReader;

/** What content asks of a document that is a register's kept file, in place of a reading of it: whether it is one; how
 *  many rows and columns it has, the headings' row counted; and the cells of a stretch of rows, at most 1,000, as
 *  written. Its text is no machine's, so its chain is that of a delimited file read by its own bytes. */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export type RowPlaces = {
  readonly holds: (document: Id<string>) => boolean;
  readonly size: (document: Id<string>) => { readonly rows: number; readonly columns: number } | null;
  readonly cells: (
    ctx: CallContext,
    document: Id<string>,
    first: number,
    last: number,
  ) => Promise<Outcome<readonly (readonly string[])[], DocumentUnknown | NotARow | RowHeld>>;
};
/** Takes the handle, and returns those answers. Given to `intake/acquisition` too, `holds` tells it that the document
 *  is not to be read into the text of the record. */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export declare const rowPlaces: (registers: Registers) => RowPlaces;

/** Takes the handle, the call's context and at most `REGISTERS_PAGE_MAX` rows, and returns each in the order asked, or
 *  `null` for one not held, removed or held from use; more than that is a defect and throws. It is for the packages
 *  that read rows into money or other facts, which they do only at a member's request. */
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export declare const rowsNamed: (
  registers: Registers,
  ctx: CallContext,
  rows: readonly RowId[],
) => Promise<readonly (RegisterRow | null)[]>;

/** Takes the handle, and returns whether a document may be in an export: `false` for a kept file of a register of which
 *  no list is exported (`UseLimit.noList`), whose place in the export states its register, filter, source and
 *  fingerprints, so that whoever takes the record up can bring it in again; and `true` for any other. `slice/export`
 *  asks it of every document, for a full export as for a rendering. */
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
export declare const listExported: (registers: Registers) => (document: Id<string>) => boolean;

// ---- what members are told ----

/** What an item about an import that ended says: that it is ready, or that it was cut, and why. */
export type ImportEndedCode = "ready" | "cut" | ReadingCut["why"];
/** What an item about something paused says: which of the two, and that the member behind it left. */
export type StandingPausedCode = "import" | "alert" | "member_gone";
/** What an item about an alert says: how many entries the service has that it had not before, and that this is the
 *  service's own word. */
export type AlertCameCode = "new_entries" | "by_the_service";
/** What an item about alerts that do not run says: that the service refuses the key, or does not answer. */
export type AlertsUnreadCode = KeyRefused | "unreachable";

/** A reading a member began has ended: a Status item, once, told to that member alone. It offers `searchRegisters` and
 *  `readingRows`, and for one that was cut `readImportAgain`. What a watched reading found is told by following. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export declare const IMPORT_ENDED: ItemKind<ImportEndedCode>;

/** A reading, a watched import or an alert paused because the member behind it left: a To-do, addressed to its
 *  project's owners, or for one of no project to nobody yet. It leaves by `takeOverStanding`, or by the act that ends
 *  it: `stopReading`, `setWatched` or `stopAlert`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const STANDING_PAUSED: ItemKind<StandingPausedCode>;

/** A service told of new entries: a Noticed item, one for each time it did, whatever the number of entries. An alert of
 *  a project is told to all who see it; one of no project to the member behind it alone. It says that something is
 *  there, and offers capturing the docket's page, which is what can be cited. */
// canon:6w0wxd — Public registers
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:k96jgc — Following watches and captures, and never says what a change means
export declare const ALERT_CAME: ItemKind<AlertCameCode>;

/** A service refuses the team's key, or has not answered for two days: a Status item, told to the member who connected
 *  it. It offers `connectAlerts`. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export declare const ALERTS_UNREAD: ItemKind<AlertsUnreadCode>;

/** The kinds of item registers puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see what it is about. */
// canon:m3nb22 — A count is a disclosure
export declare const REGISTERS_ITEMS: readonly [
  typeof IMPORT_ENDED,
  typeof STANDING_PAUSED,
  typeof ALERT_CAME,
  typeof ALERTS_UNREAD,
];
