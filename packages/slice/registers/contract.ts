// The contract of `slice/registers`: the public registers a team can bring in, those Civicsmith knows and those a
// member names. It says what each is and how big; works out what bringing one in would add; brings it in, whole or by a
// filter, as a member's act that goes on by itself; and keeps its rows, to be searched, set against an earlier reading,
// and cited as evidence. What a project brought in is what it has said it is interested in, and `slice/following` has
// it read again. It also asks an outside alert service about dockets, with the team's own key.
// Everything here is done by fixed steps: no AI is ever asked. A row is what a register says, never a finding, a fact
// or a connection, until a member makes it one elsewhere.
// It lives in the corpus. Rows are evidence and the whole team's, whoever brought them in, and so are the files that
// keep them; for which project, and by what filter, is told only to those who see that project, and every read answers
// one that is not seen as absent. What the evidence shows by itself stays: that these rows are held, and which are kept
// in one file (`ImportReading`).

import type { AreaRead, View } from "@civicsmith/found-jurisdictions";
import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, OwnHost } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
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
import type { DocumentNotInUse } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileStore,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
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
import type { Contents, PieceNamed, RowPlaces, UseLimit } from "@civicsmith/slice-content";
import type {
  FollowId,
  FollowSubject,
  IdentifierIs,
  InterestNotRead,
  InterestSource,
  InterestTurn,
  InterestTurns,
} from "@civicsmith/slice-follow-readings";
import type { Following } from "@civicsmith/slice-following";
import type { DemandKindUnlisted, KnownDemand, Looks } from "@civicsmith/slice-looks";
import type { DayRefused, WatchEnd } from "@civicsmith/slice-operations";
import type {
  ActStanding,
  Behind,
  NotRunning,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  SlotFilled,
  StandingActs,
} from "@civicsmith/slice-standing-acts";
import type { AsJson, Entities, EntityId, EntityUnknown, SpaceUnknown } from "@civicsmith/substrate-entities";
import {
  ALERT_KEY as ALERT_KEYImpl,
  acceptForRegisters as acceptForRegistersImpl,
  alertServices as alertServicesImpl,
  alerts as alertsImpl,
  askForAlert as askForAlertImpl,
  askForRegisters as askForRegistersImpl,
  citeRow as citeRowImpl,
  connectAlerts as connectAlertsImpl,
  correctRegister as correctRegisterImpl,
  declineForRegisters as declineForRegistersImpl,
  disconnectAlerts as disconnectAlertsImpl,
  expungeRegisterWords as expungeRegisterWordsImpl,
  identifierSubject as identifierSubjectImpl,
  importReadings as importReadingsImpl,
  importRegister as importRegisterImpl,
  imports as importsImpl,
  lookAtRegister as lookAtRegisterImpl,
  matchRow as matchRowImpl,
  measureRegister as measureRegisterImpl,
  nameRegister as nameRegisterImpl,
  openRegisterProposals as openRegisterProposalsImpl,
  planImport as planImportImpl,
  prefillFilter as prefillFilterImpl,
  proposeForRegisters as proposeForRegistersImpl,
  REGISTER_WORK as REGISTER_WORKImpl,
  REGISTERS_PACKAGE as REGISTERS_PACKAGEImpl,
  readImportAgain as readImportAgainImpl,
  readingRows as readingRowsImpl,
  readPlan as readPlanImpl,
  readRow as readRowImpl,
  registers as registersImpl,
  removeRow as removeRowImpl,
  searchRegisters as searchRegistersImpl,
  setStandingEnd as setStandingEndImpl,
  setWatched as setWatchedImpl,
  stopAlert as stopAlertImpl,
  stopCounting as stopCountingImpl,
  stopReading as stopReadingImpl,
  takeOverStanding as takeOverStandingImpl,
} from "./src/declare.ts";
import { REGISTERS_WAIT as REGISTERS_WAITImpl } from "./src/describing.ts";
import {
  extractOf as extractOfImpl,
  registersResting as registersRestingImpl,
  rowPlaces as rowPlacesImpl,
  rowsMovedAfter as rowsMovedAfterImpl,
  rowsNamed as rowsNamedImpl,
  rowsRemovedUnderHold as rowsRemovedUnderHoldImpl,
  rowsTakenFrom as rowsTakenFromImpl,
} from "./src/evidence.ts";
import {
  ALERT_ID as ALERT_IDImpl,
  IMPORT_ID as IMPORT_IDImpl,
  NAMED_REGISTER_ID as NAMED_REGISTER_IDImpl,
  REGISTERS_BUNDLES as REGISTERS_BUNDLESImpl,
} from "./src/ids.ts";
import { interestSource as interestSourceImpl, standingBehind as standingBehindImpl } from "./src/interests.ts";
import {
  ALERT_CAME as ALERT_CAMEImpl,
  ALERTS_UNREAD as ALERTS_UNREADImpl,
  IMPORT_ENDED as IMPORT_ENDEDImpl,
  REGISTERS_ITEMS as REGISTERS_ITEMSImpl,
  STANDING_PAUSED as STANDING_PAUSEDImpl,
} from "./src/items.ts";
import { ADDRESS_LEFT_OUT as ADDRESS_LEFT_OUTImpl, PHONE_LEFT_OUT as PHONE_LEFT_OUTImpl } from "./src/keeping.ts";
import {
  REGISTERS_READINGS as REGISTERS_READINGSImpl,
  registersRebuild as registersRebuildImpl,
} from "./src/readings.ts";
import {
  registerInterestTurns as registerInterestTurnsImpl,
  registerProjectFacts as registerProjectFactsImpl,
  startRegisters as startRegistersImpl,
} from "./src/start.ts";
import {
  FILTER_LIMITS as FILTER_LIMITSImpl,
  KEPT_FILE_MAX as KEPT_FILE_MAXImpl,
  REGISTER_LIMITS as REGISTER_LIMITSImpl,
  REGISTERS_PAGE_MAX as REGISTERS_PAGE_MAXImpl,
  ROWS_ANSWER_MAX as ROWS_ANSWER_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What registers declares to the store and to ops: its name, the corpus, its tables, its id kinds and its
 *  dependencies. Registers a member named, imports with their filters and readings, and alerts are exported, each of a
 *  project marked with it; so are the marks left where a row was removed, and of each row what no file says: its id,
 *  the place of each version, how it stands and which reading found it so. Its cells are not: they are made again from
 *  the files kept, which are exported as every document is, whoever they name. Plans,
 *  claims, proposals not taken up and everything of an assisted search never are. No table keeps what a member searched
 *  for by `searchRegisters`; what an assisted search keeps, `RegisterWork` says. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:x2ecqv — A member's own search, view or read is not an observation
export const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope> = REGISTERS_PACKAGEImpl;

/** The id kind of a register a member named: prefix `NREG`, opaque. */
export const NAMED_REGISTER_ID: IdKind<"NREG"> = NAMED_REGISTER_IDImpl;
/** The id kind of an import: prefix `RIMP`, opaque, so that no gap tells of one the reader may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const IMPORT_ID: IdKind<"RIMP"> = IMPORT_IDImpl;
/** The id kind of an alert asked for: prefix `RALERT`, opaque, for the same reason. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ALERT_ID: IdKind<"RALERT"> = ALERT_IDImpl;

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
export const REGISTERS_BUNDLES: readonly [BundleType, BundleType, BundleType] = REGISTERS_BUNDLESImpl;

/** What the key of an alert service is sealed for, given by the root to `bindSecretsPackage`. It opens in a member's
 *  session and in the scheduler's calls. */
export const ALERT_KEY: SecretPurpose = ALERT_KEYImpl;

/** Registers' handle, given by the composition root to the packages that fill its slots or read by it. */
export type Registers = Branded<object, "Registers">;

/** What the active profiles say of one public register, as last read at its source (`read`): the key it is listed under; what it is of, its name, who
 *  publishes it, the address a person reads it at, who may read it, and on what basis they say so; its files, each a
 *  part, with the sizes its source states; how they are written; what each column holds, or why it is left out; the
 *  columns that together tell one row from another; the key of the limit on its use, `null` for none; the addresses it
 *  answers at for one number of a kind, `{value}` standing where the number goes, for a member to follow; and those at
 *  which it gives the rows with one number, written as its files are, by which a filter that asks for numbers alone is
 *  read in place of the whole. */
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

/** What registers is given at startup: its store handle; its own space of derived files, where the indexes of its rows
 *  and what a reading sets aside are held; its holds on ops, the record (with `REGISTERS_BUNDLES`), the scheduler, work
 *  (with `REGISTER_WORK`), the catalog of items (with `REGISTERS_ITEMS`) and sealed secrets (with `ALERT_KEY`); the
 *  handles of fetch, capture, gathering (by which a part of a register is kept), review (the documents held),
 *  withholding (a document that gives way to its copy, or is expunged), file safety, provenance, the log of looks,
 *  standing acts (which tells whether unattended fetching is paused), content, following and entities; the reader of
 *  the active profiles' view, and of the registers they list; the team's time zone, `null` for none, when days are read
 *  in UTC; the readers of the contribute capability, of a caller's position in a project, of whether a member has
 *  joined one, of a project's owners, of whether it is active and of who is active; whether a kind of lawful demand is
 *  one the profiles list; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegistersStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly secrets: SecretsHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly acts: StandingActs;
  readonly contents: Contents;
  readonly following: Following;
  readonly entities: Entities;
  readonly view: ViewReader;
  readonly listed: ListedReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeProject: ActiveProjectReader;
  readonly demandKnown: KnownDemand;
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
 *  since most sources cannot be asked for part; the plan says how much first (`ImportPlan`). A count costs the same
 *  requests as the reading it counts for. `register-rows`: no request; it reads each kept file once. `register-alerts`:
 *  one request a day for each alert, on the team's own key. `register-upkeep`: no request; once a day its own rows.
 *  None asks an AI. A team that brought in no register and asked for no alert pays nothing. */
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
  /** Goes on with the readings under way and the counts plans asked for, those a member began before those begun by a
   *  watch. The pause of unattended fetching stops only the latter. */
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
 *  may see one; with the record the focus of an import and an alert, and a judge that releases none; with withholding
 *  its forgetter, which does what `RowRemovedAlready` says of a document that is removed; registers its consumers and
 *  the producers of `REGISTERS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after those it depends on. The root then gives `interestSource` to following,
 *  `rowPlaces` to content and `rowsTakenFrom` to capture, and joins `standingBehind` with those of operations and
 *  following. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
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
/** Takes the handle, and returns what registers does once a team's copy is put back: the indexes of its rows, which never
 *  travel, are made again from the kept files as each comes into use, and a reading that was under way begins its file
 *  anew. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registersRebuild: (registers: Registers) => OwnerRebuild = registersRebuildImpl;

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

/** That a column holds one part of a name written over several: a word that is the same on every column of that name,
 *  such as `contributor`, and which part this is. A column that holds an organization's name whole or a person's family
 *  name, as some registers have it, is `family`. */
export type NamePart = {
  readonly of: string;
  readonly is: "title" | "given" | "middle" | "family" | "suffix";
};
/** In which order a source writes a day in figures, with or without marks between them, such as `MMDDYYYY`. */
export type DayOrder = "year_month_day" | "month_day_year" | "day_month_year";

/** What a column holds, which decides what can be searched by it: a name, which may be a person's, whole (`part` is
 *  `null`) or in part; a name that is always an organization's; a number, of what kind, and the space of the active
 *  profiles it belongs to, `null` where nobody has said; an amount, in the currency given; a day, and the order it is
 *  written in, `null` where nobody has said, when only a day that reads one way is read; a place wider than a street,
 *  the town, the state or country (`region`) and the postal code said to be so, `null` for any other; a street address, of which only what
 *  `ADDRESS_LEFT_OUT` says is kept; what kind of filing or entry the row is; or other words. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type ColumnRole =
  | { readonly holds: "organization" | "address" | "entry_kind" | "words" }
  | { readonly holds: "place"; readonly is: "town" | "region" | "postal_code" | null }
  | { readonly holds: "name"; readonly part: NamePart | null }
  | { readonly holds: "day"; readonly order: DayOrder | null }
  | { readonly holds: "identifier"; readonly is: IdentifierIs; readonly space: string | null }
  | { readonly holds: "amount"; readonly currency: string };

/** Why a column is never kept: it holds a telephone number, whoever's it is; or nobody has said what it holds. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type ColumnLeftOut = "phone" | "not_said";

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
 *  whose headings are those, has that limit whatever was said of it, from the moment either is known. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:qcvbre — Never deception, fake accounts or automated collection against a platform's terms; the law's limits on using a source are kept
export type { UseLimit };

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

/** What the team holds of a register, from the moment a file of it is kept: how many rows stand as last read; and when
 *  it was last read, by a reading that changed what is held (a row came in, read otherwise or was not found) or one the
 *  call may see. So no row says it was found otherwise later than this. That somebody read it again and found nothing
 *  is told to nobody else. Which parts, and for whom, is told by the imports the call may see. */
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
export const REGISTERS_PAGE_MAX: 200 = REGISTERS_PAGE_MAXImpl;
/** The most bytes of rows one answer holds, their cells counted: a page of rows ends before the next would pass it, and
 *  holds one row at least. */
export const ROWS_ANSWER_MAX: 4_194_304 = ROWS_ANSWER_MAXImpl;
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
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export const measureRegister: Op<
  { readonly register: string },
  Register,
  ArgumentsMalformed | NotASession | CapabilityMissing | RegisterUnknown | NoLongerListed | ActRequired | SourceUnread,
  "authored"
> = measureRegisterImpl;

// ---- a register a member names ----

/** How a register's file is written: rows of delimited text, in an encoding (`null` to tell it from the bytes), the
 *  headings in its first row, at another address or, for a file that states none, as given; one sheet of a spreadsheet,
 *  by its name, with the row its headings stand on, counted from 1, and no larger than a spreadsheet may be; or a list
 *  of rows in JSON, whose fields are its headings. An address that answers in pages is read for the page it serves and
 *  no other, which the screen says. */
export type RegisterForm =
  | {
      readonly as: "delimited";
      readonly encoding: "utf-8" | "utf-16" | "windows-1252" | null;
      readonly delimiter: "comma" | "tab" | "pipe" | "semicolon";
      readonly headings:
        | { readonly stand: "first_row" }
        | { readonly stand: "at_address"; readonly address: string }
        | { readonly stand: "given"; readonly headings: readonly string[] };
    }
  | { readonly as: "spreadsheet"; readonly sheet: string; readonly headingsRow: number }
  | { readonly as: "json_rows" };

/** What was found in a register's file: how it is written, as far as could be told, and the file within an archive that
 *  was looked at, `null` for none; its size; each column's heading, and whether that or its first rows read as
 *  a street address or a telephone number, `null` for neither; and the limit the profiles give such a file, `null` for none. No cell is
 *  answered or kept. */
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
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  readonly readsStreets: boolean;
};

/** Takes a file, at its address or as a document the record holds, which is how one behind an account or a fee is
 *  looked at; the file within an archive (`null` for none); and how it is written (`null` to be told). It reads the
 *  beginning as the caller's own act and answers what was found, so that the member can say what each column holds.
 *  Admitted to a session of a member who
 *  holds contribute; its effect outside the record cannot be taken back. */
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

/** One file of a register a member names: its name, its address, `null` for one not open, and the file within an
 *  archive, `null` for none. */
export type RegisterFile = {
  readonly name: string;
  readonly address: string | null;
  readonly inside: string | null;
};

/** What a member says of a register that is not listed: what it is of, its name, who publishes it and the address a
 *  person reads it at; who may read it; the limit its source puts on its use, `null` for none known; and how its rows
 *  are to be read, `null` to say so later: its files, each a part, with its name, its address, `null` for one not open,
 *  and the file within an archive; how they are written, all alike; what each column holds, by its heading; and the
 *  columns that together tell one row from another, none where nothing does (`RowId`). A column left unsaid is left
 *  out. */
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

/** The most characters of a name or a heading, the most columns and the most files of a register, and the most bytes of
 *  one row's kept cells: a longer row is not taken, and is counted `undetermined`, as is a record of more than 8,388,608
 *  characters in its source, whatever its columns. */
export const REGISTER_LIMITS: {
  readonly nameChars: 200;
  readonly headingChars: 200;
  readonly columns: 500;
  readonly files: 200;
  readonly rowBytes: 1_048_576;
} = REGISTER_LIMITSImpl;
/** Something said of the register is blank or too long, a heading is repeated, the key names a column not kept, two
 *  columns are the same part of one name, two files have one name, a limit states no words, or a file of an open
 *  register has no address; the detail names the field. */
export type StatementMalformed = "statement_malformed";
/** A column said to be kept reads, by its heading, as a telephone number, or as a street address while it is said to
 *  hold something else; the detail names it. The first is left out of every import, and the second is kept only as a
 *  column that holds an `address`. Cells are judged one by one as they arrive, whatever their column. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type ColumnIsContact = "column_is_contact";
/** What stands in a kept file in place of each telephone number, wherever in a cell it stood. It is judged of each cell
 *  as it arrives, before anything is stored, in every column but those of numbers, amounts and days, by
 *  `found/jurisdictions`' `contactFinder`; the reading counts the cells by column. Whose a number is, the source seldom
 *  says, so an office's is left out as a person's is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const PHONE_LEFT_OUT: "[telephone number left out]" = PHONE_LEFT_OUTImpl;
/** What stands in a kept file in place of each street address, found and counted as a telephone number is, and of every
 *  cell of a column that holds an `address`. In place of a cell that was an address and nothing else there follows, with
 *  a space before it and "; " between them, what is kept of it (`AddressKept`): the town, the postal code, the
 *  neighborhood and the council district, each `undetermined` where it can't be told, a neighborhood and a district
 *  with the code that says why in parentheses after it. They are worked out as the cell
 *  arrives, by `localityReader` over the active profiles, with the town, the state and the postal code of the row's own columns
 *  where the cell gives none; the address is sent nowhere and stored nowhere. An address that only a person would know
 *  for one, such as "100 Broadway" in a column of other words, is not found, which the screen says. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const ADDRESS_LEFT_OUT: "[street address left out]" = ADDRESS_LEFT_OUTImpl;
/** What is kept of an address: never the house number, the unit or the street. A town or a postal code is `null` where
 *  it can't be told; a neighborhood and a council district are as `localityReader` answers them, each with the bases it
 *  was worked out by, or with why it can't be told. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:8ghvb1 — Undetermined is a first-class answer
export type AddressKept = {
  readonly town: string | null;
  readonly postalCode: string | null;
  readonly neighborhood: AreaRead;
  readonly district: AreaRead;
};
/** A register is listed already at that address; the detail names it. */
export type RegisterListed = "register_listed";

/** Takes what a member says of a register, and lists it for the team, marked as named by them. Nothing is fetched and
 *  nothing brought in. That it is a public register, and what its columns hold, is the member's word. A paid
 *  people-search service is none, and the screen says so. Admitted to a session of a member who holds contribute. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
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
/** The team holds something of it (`Register.held`), so its files, its key and what its kept columns hold stay as they
 *  are: another reading of either would not be the same register. Name it anew. It is refused for nothing else, so it
 *  tells of no import. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RegisterInUse = "register_in_use";

/** Takes a register a member named and what is said of it now, whole, and writes that in place of what was said, the
 *  earlier kept in its history. Its name, its source and a limit a member stated may be corrected at any time. A
 *  reading that had kept nothing yet goes by what was said when it began, and is cut (`register_changed`); a later one
 *  goes by what is said now. Admitted to a session of a member who holds contribute. */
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

// ---- which rows ----

/** Which rows are wanted. Every field given must hold of a row, and a list holds where any of its entries does.
 *  `names`: all the words of an entry stand in one name of the row, an organization's or a person's, in any order,
 *  whatever their case and accents, the columns that are parts of one name being read together (`NamePart`).
 *  `organizations`: likewise, in a column that is always an organization's. `identifiers`: the number as the register
 *  writes it, whole, in a column of that kind and of that space; `space` may be `null` only where one register is
 *  asked, and then any column of that kind is, since two registers may give one number to different filers. `amount`
 *  and `days`: between the two, both included, `null` for no bound; amounts as decimal text, days as `YYYY-MM-DD`.
 *  `places`: how a place begins, or the town, postal code, neighborhood or council district kept of an address. `entryKinds`: whole. A row whose amount or day cannot be read meets no bound on it,
 *  and is counted apart. With every field `null` it is every row. */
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
/** The most entries of one list in a filter, and the most characters of an entry. */
export const FILTER_LIMITS: { readonly entries: 200; readonly entryChars: 200 } = FILTER_LIMITSImpl;
/** A list is empty or too long, an entry blank or too long, a number holds no digit or, where several registers are
 *  asked, states no space, a bound is no amount or day, or the first bound is after the second; the detail names the
 *  field. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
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
export const registerProjectFacts: (registers: Registers, reader: ProjectFactsReader) => Outcome<true, SlotFilled> =
  registerProjectFactsImpl;

/** Takes a register and a project, and answers a filter filled in from what the project is about, as far as the
 *  register's columns allow: by number where the registry holds one of that register's for a person or organization,
 *  and by name where it does not; which fields were filled; `without`, whom of them the filter does not ask for, since a row
 *  must meet every field, so that one known by a number and one known by a name alone can't be asked for at once, or the
 *  register keeps no column for them; and `unread` where the project's facts could not be read.
 *  It is a beginning for the member to change, and brings nothing in. Admitted to a member's session. */
export const prefillFilter: Op<
  { readonly register: string; readonly project: string },
  {
    readonly filter: RowFilter;
    readonly filled: readonly (keyof RowFilter)[];
    readonly without: readonly EntityId[];
    readonly unread: boolean;
  },
  ArgumentsMalformed | NotASession | RegisterUnknown | ProjectUnknown,
  "look"
> = prefillFilterImpl;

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
  /** The filter asks by a name that may be a person's: such a search is made only when a member makes it. It does where
   *  `names` is given; where any other words in it are a name the registry holds for a person, as following's
   *  `AsksByName` reads one; or where the register was named by a member, whose word alone says what a column holds,
   *  and an organization asked for is none the registry holds. It is judged again before each reading. A name the
   *  registry does not hold, asked as a place or a kind of entry, cannot be told, so the screen states the rule. */
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  | "asks_by_name"
  /** The rows came from a document, or the register is behind an account or a fee. */
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  | "act_required"
  /** The profiles list the register no longer. */
  | "no_longer_listed"
  /** The source serves the file only whole, and it is too large to be read so (`ReadingCut`). */
  | "source_whole"
  /** Its last day has passed. */
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  | "ended"
  /** A member said not to. */
  | "member_chose";

/** The id of a plan: opaque, and good for its maker alone. */
export type PlanId = Branded<string, "PlanId">;

/** How a plan's count of every row stands: none was asked for; it goes on, with what was read so far; it was finished;
 *  or it ended without, and why, `member_gone` where the plan's maker left the team. One that ended leaves the figures
 *  as they were estimated, never a part counted as the whole, and the plan may be begun on them. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type PlanCount =
  | { readonly count: "not_asked" }
  | {
      readonly count: "going_on";
      readonly since: Instant;
      readonly bytesRead: number;
      readonly rowsRead: number;
    }
  | { readonly count: "done"; readonly at: Instant }
  | { readonly count: "ended"; readonly at: Instant; readonly cut: ReadingCut | { readonly why: "member_gone" } };

/** What bringing a register in would do, worked out before anything is brought in: the plan's id; the register, its
 *  parts, the filter, where from and for whom; how many bytes are asked of the source, and how many would be kept; how
 *  many rows would be added, how many held already read otherwise there, and how many are held as they stand; about how
 *  many minutes it takes, `null` where nothing tells; whether the source serves the file in stretches, which one too
 *  large to be read in one go needs (`source_whole`), `null` where that is not known; which columns are left out;
 *  whether it would then be watched, how often and what each reading asks of the source, or why not, an import that
 *  stands already being told as it is; and how the count stands.
 *
 *  Each figure says whether it was stated, counted or estimated. An estimate comes from a part of the register, and the
 *  minutes from the pace of earlier readings; neither is a promise. With a plan for a project the screen says that the
 *  rows will be the whole team's, and that which rows are kept together can show others what was asked for and by whom,
 *  as any capture's receipt does, though never for which project. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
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
  readonly inStretches: boolean | null;
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly watched:
    | { readonly watched: true; readonly every: "weekly"; readonly asks: Figure }
    | { readonly watched: false; readonly why: NotWatched };
  readonly counted: PlanCount;
};

/** The register has no part of that key; the detail names it. */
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

/** Why an import cannot be planned, or begun, as asked. */
export type ImportRefused =
  | RegisterUnknown
  | NoLongerListed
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
 *  in; the plan is answered with its count going on, and read again by `readPlan`. A count is a member's
 *  act, which the pause does not stop; its end is told (`IMPORT_ENDED`). Admitted to a session of a member who holds
 *  contribute and, for a project, has joined it; what it asks of the source cannot be taken back. */
export const planImport: Op<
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
> = planImportImpl;

/** The caller made no plan of that id, or it is over a week old. */
export type PlanUnknown = "plan_unknown";

/** Takes a plan of the caller's, and answers it as far as it has been counted. Admitted to a member's session. */
export const readPlan: Op<
  { readonly plan: string },
  ImportPlan,
  ArgumentsMalformed | NotASession | PlanUnknown,
  "look"
> = readPlanImpl;

/** Takes a plan of the caller's, and stops its count. Admitted to any session of its maker. */
export const stopCounting: Op<
  { readonly plan: string },
  ImportPlan,
  ArgumentsMalformed | NotASession | PlanUnknown | NothingUnderWay,
  "authored"
> = stopCountingImpl;

// ---- bringing one in ----

/** Where a file came from. `served`: from an address, when, and when the source says it was last changed, `null` where
 *  it does not say. `given`: a member was given it, on the day they brought it in, and `published` is the address they
 *  say it is published at, `null` where they say none, which is their word. Nothing is stated that is not known. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export type FileOrigin =
  | {
      readonly came: "served";
      readonly address: string;
      readonly at: Instant;
      readonly changed: string | null;
    }
  | { readonly came: "given"; readonly at: Instant; readonly published: string | null };

/** The file rows were read from, as it came: from where; the document of the record it is held as, `null` where this
 *  program read it at its source and did not hold it; the file within an archive, `null` for none; how many bytes, and
 *  their SHA-256, taken over every byte as it passed, whatever was kept; and whether that is of the whole file, of the
 *  one file within its archive, or of the source's answer to a query. Whoever obtains the same file can check a row
 *  against it. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type SourceFile = {
  readonly origin: FileOrigin;
  readonly document: InformationId | null;
  readonly inside: string | null;
  readonly bytes: number;
  readonly sha256: Sha256Hex;
  readonly of: "file" | "file_in_archive" | "answer";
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
  /** What is said of the register changed, so that the filter asks a column it no longer keeps, or the reading had
   *  begun by what was said before. */
  | { readonly why: "register_changed" }
  /** The source serves the file only whole, and it is too large to be read so in one go; a second try would end the
   *  same way. A member may capture the file and bring it in from that document. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  | { readonly why: "source_whole" }
  /** File safety holds what was kept from use. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | { readonly why: "held_from_use" }
  /** A member stopped it. */
  | { readonly why: "stopped"; readonly by: Actor };

/** One reading of a register for an import: its id; when it began and ended, `null` while it goes on; as whom it
 *  presents, and why it was begun; what it is doing; the files read; the documents kept of them; how many bytes and
 *  rows were read so far; what came of the rows: added, read otherwise than before, gone from the register, not found
 *  (`RowStanding`), held as they stood, `undetermined`, those that did not fit the headings, lacked the key or were too
 *  long, and `passedOver`, those a member removed (`RowRemovedAlready`); the columns left out, and how many cells of
 *  each kept column held a telephone number or a street address, which was left out of them (`PHONE_LEFT_OUT`,
 *  `ADDRESS_LEFT_OUT`).
 *
 *  A row held that the import covers is looked for by its key whatever it now says, so one amended until the filter no
 *  longer meets it is read otherwise, kept so and not called gone.
 *
 *  **What is kept.** As the source's file arrives, the columns left out and the rows not wanted are dropped, and only
 *  then is anything stored; the file as served is known by its fingerprint and not held. What is kept is delimited text
 *  with the source's headings and its cells as `Cell` has them, in files of at most `KEPT_FILE_MAX`, each a capture with its
 *  receipt, held until file safety releases it. A row held already as it stands is not stored again. A row gone is
 *  marked and never removed.
 *
 *  **What a kept file tells.** Its name and its receipt say the register, its part, the columns left out, the source
 *  file and when, and that it is part of that file: never the filter, the project or that there is one. It is evidence
 *  and the team's, so whoever reads it sees which rows were kept together, and that remains.
 *
 *  **What cites a row.** Where a row reads otherwise, is gone or is not found, each kept file it stands in is set
 *  `modified` at its source, by whichever import that was found, and what cites the file is flagged, by
 *  `intake/capture`'s `recordSourceStatus`. The row says whether it is the one (`RegisterRow.standing`). */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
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
    readonly notFound: number;
    readonly held: number;
    readonly undetermined: number;
    readonly passedOver: number;
  };
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly emptied: readonly { readonly heading: string; readonly cells: number }[];
};
/** The largest file kept, in bytes: the published limit of a spreadsheet, so that each is read whole. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export const KEPT_FILE_MAX: number = KEPT_FILE_MAXImpl;

/** One import: its id; the register and its parts; the filter, kept with it; for whom; the member behind it; whether it
 *  is watched, with its turns as following keeps them (`InterestTurn`), and `browser_unread` while its reading waits
 *  for that; or why not; its last day, `null` for none; and
 *  its last reading.
 *
 *  It is told whole to whoever may see it. To others no answer, count, item or refusal says that there is one; the rows
 *  it brought in are theirs to read, as any evidence is, and that they are held is all that shows. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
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

/** The plan's count goes on: wait for it, or stop it (`stopCounting`). */
export type PlanCounting = "plan_counting";
/** What the register says of itself has changed since the plan was made: plan it again. */
export type PlanStale = "plan_stale";

/** Takes a plan of the caller's, and begins what it says, answering the import, which goes on by itself. An import of
 *  the same register, parts and filter for the same project or for the team is one: where it stands already, it is
 *  answered with `stood`, and read again, unless a reading of it is under way, which goes on as its last with no second
 *  begun. One whose watching a member ended, or whose last day has passed, is not watched again by this, as the plan
 *  said: `setWatched` does that.
 *
 *  What a project brings in anew is its stated interest, so it is watched wherever it can be (`NotWatched`), which the
 *  plan said; `setWatched` ends that. Admitted to a session of a member who holds contribute and, for a project, has
 *  joined it; never to a machine. Any such member may read ahead for the team, once shown its size. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:9vkpjy — Every act on a project checks the actor's own position
export const importRegister: Op<
  { readonly plan: string },
  { readonly import: RegisterImport; readonly stood: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | PlanUnknown | PlanCounting | PlanStale | ImportRefused,
  "authored"
> = importRegisterImpl;

/** No import of that id is held, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportUnknown = "import_unknown";

/** Takes a register and a project (each `null` for any), whether to read watched ones alone, a position (or `null`) and
 *  a limit, and answers the imports, the last read first; and how the pause stands. One that is watched and not being
 *  read is listed with why. Admitted to a member's session and to the assistant. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const imports: Op<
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
> = importsImpl;

/** Takes an import, a position (or `null`) and a limit, and answers its readings, newest first. Admitted to a member's
 *  session and to the assistant. */
export const importReadings: Op<
  { readonly import: string; readonly after: string | null; readonly limit: number },
  RegistersPage<ImportReading>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = importReadingsImpl;

/** A reading of the import is under way. */
export type ReadingUnderWay = "reading_under_way";
/** No reading of the import is under way. */
export type NothingUnderWay = "nothing_under_way";

/** Takes an import and where from (its source, or a newer document), and reads it again now by its own filter, as the
 *  caller's act, whatever its filter asks by and whether or not it is watched or fetching paused. It goes on by itself.
 *  Admitted to a session of a member who holds contribute and, where the import is a project's, has joined it. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export const readImportAgain: Op<
  { readonly import: string; readonly from: ImportFrom },
  RegisterImport,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | ReadingUnderWay
  | Exclude<ImportRefused, RegisterUnknown | ProjectUnknown | FilterMalformed>,
  "authored"
> = readImportAgainImpl;

/** Takes an import, and stops its reading under way: what came in stays, and the reading says it was cut. Admitted to
 *  any session of a member who may see the import. */
export const stopReading: Op<
  { readonly import: string },
  RegisterImport,
  ArgumentsMalformed | NotASession | ImportUnknown | NothingUnderWay,
  "authored"
> = stopReadingImpl;

/** The import cannot be watched; the detail says why, as `NotWatched` does. */
export type Unwatchable = "unwatchable";

/** Takes an import and whether it is watched, and sets that. Taking it off says that the project's interest in changes
 *  has ended; the rows stay. Taking it off is admitted to any session of a member who may see the import; setting it
 *  on, to one of a member who holds contribute and has joined the project, who is then behind it; it clears a last day
 *  that has passed. */
// canon:6w0wxd — Public registers
export const setWatched: Op<
  { readonly import: string; readonly watched: boolean },
  RegisterImport,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | NotJoined | Unwatchable,
  "authored"
> = setWatchedImpl;

/** What is standing here: a watched import, or an alert. */
export type StandingId = ImportId | AlertId;
/** Nothing standing of that id is held, or the call may not see it; the two answer alike. */
export type StandingUnknown = "standing_unknown";

/** Takes something standing and a day, or `null` to state none, and sets the last day it runs, after which it ends by
 *  itself. Admitted to a session of a member who holds contribute and, where it is a project's, has joined it. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export const setStandingEnd: Op<
  { readonly standing: string; readonly until: string | null },
  { readonly standing: StandingId; readonly until: WatchEnd | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | StandingUnknown | NotJoined | ActStanding | DayRefused,
  "authored"
> = setStandingEndImpl;

/** Takes something standing, or a reading under way, that paused because the member behind it left the team or their
 *  browser was never read, and puts the caller behind it: it goes on, and presents as them. It never passes to anyone
 *  by itself. Admitted to a session of a member who holds contribute and, where it is a project's, has joined it. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeOverStanding: Op<
  { readonly standing: string },
  { readonly standing: StandingId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | StandingUnknown | NotJoined | ActStanding,
  "authored"
> = takeOverStandingImpl;

// ---- rows ----

/** A row's id within the record: opaque, and the same for every version of the row.
 *
 *  **How a row is known again.** By its key, within its part. Where the register has no key, or a key stands on more
 *  than one row of a file, as an original and its amendment may, each such row is known by its kept cells as written,
 *  and rows alike in all of them by how many there are. No row is dropped or taken for another's change. A row known by
 *  its cells has one version: written otherwise it is another row, and the first is then `not_found`. */
// canon:nnapet — The store is accretive
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowId = Branded<string, "RowId">;

/** What a cell reads as, by its column's role: an amount as decimal text with its currency, a day, or what was kept of
 *  an address, in whatever column one stood; `null` for a column of words; or `undetermined` where it cannot be read so. Nothing is guessed. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellRead =
  | { readonly amount: string; readonly currency: string }
  | { readonly day: string }
  | { readonly address: AddressKept }
  | { readonly undetermined: true }
  | null;

/** One cell: its column's heading and role; what the source wrote, with `PHONE_LEFT_OUT` or `ADDRESS_LEFT_OUT` and what
 *  that says in the place of each telephone number and street address, a postal code only as far as `localityReader`
 *  keeps one, and `null` where nothing but a telephone number stood; and what that reads as. */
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
 *  The number is compared within its column's space, and one of no space matches nobody, nor does a name alone. From it
 *  a screen follows the row into the other dimensions. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type RowMatch = { readonly heading: string; readonly entity: EntityId };

/** How a row stands in its register, as far as was last read; each of the others with since when.
 *  `stands`: it was there. `gone`: a file of the register read whole has no row of its key. `not_found`: it was looked
 *  for and not found, and whether it is gone or reads otherwise cannot be told, since the source was asked by a filter
 *  and answers only what meets it, or the row is known by its cells alone. `not_read`: it is looked for no longer,
 *  since a document it stood in was removed, or a new key does not tell it. */
// canon:8ghvb1 — Undetermined is a first-class answer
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
 *  of the imports the call may see, the parts and filters by which rows came in. `others` is the same of every
 *  register, whether or not there are any: this list is never said to be all by which rows came in, and none in it
 *  means only that the call sees none. A row not found may stand in the register all the same, unless one of them
 *  brought it in whole. */
// canon:wwwc20 — A "no" always says which kind it is
// canon:m3nb22 — A count is a disclosure
export type Searched = {
  readonly register: RegisterId;
  readonly lastRead: Instant;
  readonly by: readonly { readonly parts: readonly string[] | null; readonly filter: RowFilter }[];
  readonly others: "not_told";
};

/** Takes registers (`null` for all that are held), a filter, whether to leave out rows not known to stand in their
 *  register now, an order (the latest day first, the largest amount first, or as the register has them), a position (or
 *  `null`) and a limit, and answers the rows held that meet it; what was searched; and whether some row met all but a
 *  bound on an amount or day that cannot be read. A register whose columns cannot answer a field is passed over and
 *  named in `cannot`.
 *
 *  It reads what is held and asks no source anything. What is searched for here is written nowhere: not in a log, a
 *  count or a refusal. No row comes into any other search of the record's by itself. Admitted to a member's session,
 *  and to the assistant once the assisted part has come. */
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
  },
  ArgumentsMalformed | RegisterUnknown | FilterMalformed | PositionMalformed | AssistedWaits,
  "look"
> = searchRegistersImpl;

/** No row of that id is held. */
export type RowUnknown = "row_unknown";
/** The row was removed, and a mark stands in its place; the detail says on what ground and when.
 *
 *  A row is removed by `removeRow`; or with the last document that kept it, when that is expunged through
 *  `intake/withholding`. Either way the mark keeps what the row was known by, as a digest alone, and no reading, of
 *  whatever import, brings the row in again: it is passed over, and nothing reopens it. A row that stood in an expunged
 *  document and is kept in another too keeps those versions, and is passed over likewise (`RowStanding`, `not_read`). A
 *  kept file given up for its redacted copy removes only the rows whose cells the copy no longer has. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemovedAlready = "row_removed";

/** Takes a row, a position (or `null`) and a limit, and answers the row and its versions, newest first. Admitted as
 *  `searchRegisters` is. */
export const readRow: Op<
  { readonly row: string; readonly after: string | null; readonly limit: number },
  RegistersPage<RowVersion> & { readonly row: RegisterRow },
  ArgumentsMalformed | RowUnknown | RowRemovedAlready | PositionMalformed | AssistedWaits,
  "look"
> = readRowImpl;

/** The import has no reading of that id. */
export type ReadingUnknown = "reading_unknown";

/** Takes an import, one of its readings, which rows to read (those it added, those that read otherwise than before,
 *  those gone, or those not found), a position (or `null`) and a limit, and answers them. For one that reads otherwise,
 *  `before` is the version it replaced; for any other it is `null`. A difference is what the register did, and never
 *  says what it means. Admitted as `searchRegisters` is. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export const readingRows: Op<
  {
    readonly import: string;
    readonly reading: string;
    readonly which: "added" | "changed" | "gone" | "not_found";
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<{ readonly row: RegisterRow; readonly before: RowVersion | null }>,
  ArgumentsMalformed | ImportUnknown | ReadingUnknown | PositionMalformed | AssistedWaits,
  "look"
> = readingRowsImpl;

// ---- a row as evidence ----

/** The row's document is held from use. */
export type RowHeld = "row_held";

/** Takes a row and which of its versions (by the document it is kept in, `null` for the latest), and makes the whole
 *  row a piece of content, or finds the one that stands, answering how anything cites it, and the limit on its use,
 *  which whatever shows the piece shows with it (`RowPlaces.limitOn`). The piece is of the kept
 *  file, whose cells are the source's own bytes as text, so no reading by a machine lowers it. Admitted to a session of
 *  a member who holds contribute. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:hf5a4g — Every reference points at content, in one target vocabulary
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const citeRow: Op<
  { readonly row: string; readonly document: string | null },
  PieceNamed & { readonly useLimit: UseLimit | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | RowUnknown | RowRemovedAlready | DocumentUnknown | RowHeld,
  "authored"
> = citeRowImpl;

/** A cited row as it travels in a case: that it is an extract; the register as it was described when the row was read;
 *  the headings and cells cited, `written` as `Cell` has it; the file it was read from, with its date and the row's
 *  line, and with its fingerprint and size, each `null` of a source's answer to a query from which a column or something
 *  of any cell, cited or not, was left out as it arrived, since what was left out could be found from them by trying; the fingerprint of the kept file it is cited in, which does not travel; the
 *  headings left out as it arrived; how the row stands in the register now, and whether a later version of it is held
 *  than the one cited; the names that may be a person's, so that whoever prepares the case weighs each; and the limit
 *  on its use, which is printed with it. A checker holds the cells to what the case quotes, and says that the file
 *  itself must be obtained from its source to go further. */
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

/** What removing a row did: the row; the ground; whether a litigation hold covered it; the copies of the kept files,
 *  each in the place of one that held it; and the documents the caller may see that a version of it was taken from and
 *  that hold it still, each of which stays as it is, readable, until a member redacts or expunges it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowRemoved = {
  readonly row: RowId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly copies: readonly InformationId[];
  readonly stillHeld: readonly InformationId[];
};

/** Takes a row, a ground and a reason, and removes the row in every version. Each kept file that held it gives way to a
 *  redacted copy in which the row's cells are empty, so that every other row keeps its place, and whatever cites the
 *  file is flagged. A mark stays, with the ground, by whom and when, and no later reading brings that row in again
 *  (`RowRemovedAlready`). The file at the source is not reached, nor a document of the record it was taken from, which
 *  is answered. The reason is kept for good, so it never holds what was removed, and one that begins with a web address, which
 *  might be a paid result's and nothing more, is refused (`reason_malformed`). Under a litigation hold the
 *  confidential ground is refused, and the others proceed, as `intake/withholding`'s `expungeDocument` has it, whoever
 *  placed the hold and the administrators being told where the material is unlawful to hold (`rowsRemovedUnderHold`).
 *  Admitted to a session of a member who holds contribute; it cannot be taken back. */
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
  | DemandKindUnlisted
  | GroundIncomplete
  | ReasonMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = removeRowImpl;

/** What members wrote here that may be removed: what was said of a register they named, or the filter of an import. */
export type RegisterWordsItem = { readonly register: string } | { readonly import: string };
/** The register holds no words but those that stand now, which are corrected first (`correctRegister`); or nothing of
 *  that id is held that the call may see. The cases are not told apart. */
export type NothingToExpunge = "nothing_to_expunge";
/** Takes words members wrote here, a ground and a reason, and removes them. Of a register: every version of what was said
 *  of it before the one that stands. Of an import: the import itself, with its filter, its history and its turns, which
 *  no answer then tells of, with every address the log of looks says was asked for it or for a count of the same filter,
 *  whoever's plan it was; the rows it brought in stay. A mark stays, with the ground, by whom and when, and the reason
 *  is kept for good, so it never holds what was removed, nor begins with a web address (`reason_malformed`). Under a litigation hold the confidential ground is refused, and
 *  the others proceed: a hold on the register's own entry; for an import any hold in the team, since a count belongs to
 *  nothing a hold names. A lawful demand only of a kind an active profile lists. Admitted to a session of a member who
 *  holds contribute and, for an import of a project, has joined it; it cannot be taken back. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeRegisterWords: Op<
  { readonly of: RegisterWordsItem; readonly ground: ExpungeGround; readonly reason: string },
  { readonly expunged: RegisterWordsItem; readonly underHold: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingToExpunge
  | NotJoined
  | DemandKindUnlisted
  | GroundIncomplete
  | ReasonMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeRegisterWordsImpl;

/** A place in the list `rowsRemovedUnderHold` answers: opaque. */
export type RowRemovalPosition = Branded<number, "RowRemovalPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the rows removed by
 *  `removeRow` while a litigation hold covered them, or could not be asked, one for each act, for the package that
 *  keeps the holds, which alone can tell the hold's placer and the administrators. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const rowsRemovedUnderHold: (
  registers: Registers,
  after: RowRemovalPosition | null,
  limit: number,
) => {
  readonly removed: readonly {
    readonly position: RowRemovalPosition;
    readonly row: RowId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: RowRemovalPosition | null;
} = rowsRemovedUnderHoldImpl;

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
export const rowsMovedAfter: (
  registers: Registers,
  after: RowMovePosition | null,
  limit: number,
) => { readonly moved: readonly RowMoved[]; readonly next: RowMovePosition | null } = rowsMovedAfterImpl;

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
export const identifierSubject: Op<
  { readonly register: string; readonly is: IdentifierIs; readonly value: string },
  Extract<FollowSubject, { readonly of: "register_query" }>,
  ArgumentsMalformed | NotASession | RegisterUnknown | NoAnswerForOne | IdentifierUnnamed,
  "look"
> = identifierSubjectImpl;

// ---- alerts from an outside service ----

/** An alert service this program speaks to: CourtListener, of the Free Law Project, for federal court dockets. What it
 *  says is its own word and no evidence, and it is asked only on the team's own free key. */
// canon:6w0wxd — Public registers
// canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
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
export const alertServices: Op<
  Record<never, never>,
  readonly AlertService[],
  ArgumentsMalformed | NotASession,
  "look"
> = alertServicesImpl;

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
export const connectAlerts: Op<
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
> = connectAlertsImpl;

/** The service is not connected. */
export type NotConnected = "not_connected";

/** Takes a service, destroys its key and turns it off: every alert it served stands, and does not run until the team
 *  connects it again. Admitted to a session of a member who holds contribute. */
export const disconnectAlerts: Op<
  { readonly service: AlertServiceName },
  AlertService,
  ArgumentsMalformed | NotASession | CapabilityMissing | ServiceUnknown | NotConnected,
  "authored"
> = disconnectAlertsImpl;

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
 *  entries. The number is the service's own for the docket, in digits, as its page's address has it, since a case's
 *  number is given by many courts; any other is `identifier_unnamed`. One number has one alert in each project, and one of no project, and where it stood, `stood` says so. The
 *  service is asked once a day. Admitted to a session of a member who holds contribute and, where a project is named,
 *  has joined it. */
// canon:6w0wxd — Public registers
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export const askForAlert: Op<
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
> = askForAlertImpl;

/** Takes an alert and stops it. Admitted to any session of a member who may see it. */
export const stopAlert: Op<
  { readonly alert: string },
  Alert,
  ArgumentsMalformed | NotASession | StandingUnknown | ActStanding,
  "authored"
> = stopAlertImpl;

/** Takes a project (`null` for any), a position (or `null`) and a limit, and answers the alerts, the latest told first;
 *  and how the pause stands. Admitted to a member's session and to the assistant. */
export const alerts: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<Alert>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = alertsImpl;

// ---- the assisted part ----

/** What a member asks the assistant for: an answer found across the registers, in their own words; which of the team's
 *  people and organizations the rows held may be about; or what in the registers a project might watch.
 *
 *  **A search asked for here is kept,** unlike one a member makes by `searchRegisters`, and the screen says so before
 *  it is asked: the member's words go to whoever does the work, and the search proposed is kept with how it was taken
 *  up. Both are seen by the member who asked and nobody else, are in no export, and are told in no count or item. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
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
export const REGISTER_WORK: WorkKind<RegisterWork, RegisterProposal> = REGISTER_WORKImpl;

/** Takes what a member wants, and asks for it to be worked out, answering the request's id; nothing here starts a run.
 *  Until the assisted part has come it is refused. Admitted to a session of a member who holds contribute and, where a
 *  project is named, has joined it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForRegisters: Op<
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
> = askForRegistersImpl;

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
export const proposeForRegisters: Op<
  Proposed<RegisterProposal>,
  ProposalHeld,
  ArgumentsMalformed | RegisterProposalRefused,
  "propose"
> = proposeForRegistersImpl;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, newest first,
 *  to a call that sees the project each names, a search only to the member who asked for it, or in whose session it was
 *  proposed. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openRegisterProposals: Op<
  OpenProposalsAsked,
  RegistersPage<OpenProposal<RegisterProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openRegisterProposalsImpl;

/** No open proposal of that id is held, or the call may not see it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal and how it is taken, as proposed or changed, and does what it says as the caller's own act: a
 *  search is answered to be run by `searchRegisters`, which writes nothing more of it than the proposal already does
 *  (`RegisterWork`); a match is made by `matchRow`; a watch is a
 *  follow made by `slice/following`'s `followSubject`, for the project. That act's own refusal is passed on, and the
 *  proposal then stays open. Admitted to a session of a member who holds contribute and, for a watch, has joined the
 *  project. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const acceptForRegisters: Op<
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
> = acceptForRegistersImpl;

/** Takes a proposal and a reason (or `null`), and sets it aside. Admitted to a session of a member who holds contribute
 *  and sees it. */
export const declineForRegisters: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | ReasonMalformed,
  "authored"
> = declineForRegistersImpl;

// ---- for the packages below and above ----

/** How the turns of a watched import stand, and why one is not read, as `slice/following` keeps and tells them. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type { InterestNotRead, InterestTurn, InterestTurns };
/** Takes the handle and the reader of turns `slice/following` offers, and registers it; there is one. Until it is, a
 *  watched import is told as having no turn to come, and is read only when a member reads it again. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const registerInterestTurns: (registers: Registers, turns: InterestTurns) => Outcome<true, SlotFilled> =
  registerInterestTurnsImpl;

/** Takes the handle, and returns the source for the slot `slice/following` declares, by which the interests projects have
 *  stated are read: those watched whose last day has not passed. One call of its `read` asks of the source no more than
 *  one stretch; `covers` answers only while a reading a watch began is under way; and `rowsOf` is `readingRows`. Until
 *  following is given it nothing is read by itself. Internal: it applies no sight. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export const interestSource: (registers: Registers) => InterestSource = interestSourceImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the readings
 *  under way, the watched imports and the alerts they stand behind. The root joins it with those of `slice/operations`
 *  and `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (registers: Registers) => PauseReader = standingBehindImpl;

/** Takes the handle, and returns what `slice/content` asks of a document that is a register's kept file, at most
 *  `ROWS_ANSWER_MAX` bytes of cells at a time. Given to `intake/acquisition` too, as its `registerRegisterFiles`,
 *  `holds` tells it that the document is not to be read into the text of the record. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const rowPlaces: (registers: Registers) => RowPlaces = rowPlacesImpl;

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
 *  team's taken from it, and a reading under way that takes them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const registersResting: (registers: Registers) => RestingReader = registersRestingImpl;

/** Takes the handle, and returns whether rows the whole team holds were taken from a document. While they are,
 *  something outside any project rests on it, so it is not limited to projects afterward: the package that limits a
 *  document asks this first. It tells nothing the rows do not (`SourceFile.document`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const rowsTakenFrom: (registers: Registers) => (document: Id<string>) => boolean = rowsTakenFromImpl;

// ---- what members are told ----

/** What an item about a reading or a count that ended says: that the import is ready, or the plan counted; or that it
 *  was cut, and why. */
export type ImportEndedCode = "ready" | "counted" | "cut" | ReadingCut["why"];
/** What an item about something paused says: which of the two, and that the member behind it left. */
export type StandingPausedCode = "import" | "alert" | "member_gone";
/** What an item about an alert says: how many entries the service has that it had not before, and that this is the
 *  service's own word. */
export type AlertCameCode = "new_entries" | "by_the_service";
/** What an item about alerts that do not run says: that the service refuses the key, or does not answer. */
export type AlertsUnreadCode = KeyRefused | "unreachable";

/** A reading or a count a member began has ended: a Status item, once, told to that member alone. For a reading it
 *  offers `searchRegisters` and `readingRows`, and for one that was cut `readImportAgain`; for a count, `readPlan` and
 *  `importRegister`. What a watched reading found is told by following. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const IMPORT_ENDED: ItemKind<ImportEndedCode> = IMPORT_ENDEDImpl;

/** A reading, a watched import or an alert paused because the member behind it left: a To-do, addressed to its
 *  project's owners, or for one of no project to nobody yet. It leaves by `takeOverStanding`, or by the act that ends
 *  it: `stopReading`, `setWatched` or `stopAlert`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const STANDING_PAUSED: ItemKind<StandingPausedCode> = STANDING_PAUSEDImpl;

/** A service told of new entries: a Noticed item, one for each time it did, whatever the number of entries. An alert of
 *  a project is told to all who see it; one of no project to the member behind it alone. It says that something is
 *  there, and offers capturing the docket's page, which is what can be cited. */
// canon:6w0wxd — Public registers
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:k96jgc — Following watches and captures, and never says what a change means
export const ALERT_CAME: ItemKind<AlertCameCode> = ALERT_CAMEImpl;

/** A service refuses the team's key, or has not answered for two days: a Status item, told to the member behind each
 *  alert it stops, for their own, and to nobody else, the member who connected the service included, since that an
 *  alert stands is not theirs to know. It offers `connectAlerts`. */
// canon:m3nb22 — A count is a disclosure
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const ALERTS_UNREAD: ItemKind<AlertsUnreadCode> = ALERTS_UNREADImpl;

/** The kinds of item registers puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see what it is about. */
// canon:m3nb22 — A count is a disclosure
export const REGISTERS_ITEMS: readonly [
  typeof IMPORT_ENDED,
  typeof STANDING_PAUSED,
  typeof ALERT_CAME,
  typeof ALERTS_UNREAD,
] = REGISTERS_ITEMSImpl;
