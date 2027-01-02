// The contract of `slice/register-imports`: bringing rows in from a public register. It works out what bringing some in
// would add; brings them in, whole or by a filter, as a member's act that goes on by itself; and keeps each import with
// its filter and its readings. What a project brought in is what it has said it is interested in, and
// `slice/follow-readings` has it read again. It also makes what a member follows of one filer, license or docket, and
// asks an outside alert service about dockets, with the team's own key.
// What registers there are, and the rows held of them, are `slice/registers`'. This package writes no row and says of
// none how it stands: it reads the source's file by what that contract offers, and has each stretch of it compared,
// marked and kept there. What a file covers, its own date and where it stands are said there too, once a member has
// confirmed the first here, before any row comes in.
// Everything here is done by fixed steps: no AI is ever asked.
// It lives in the corpus. The rows an import brings in are the whole team's, and so are the files that keep them. For
// which project, and by what filter, is told only to those who see that project, and every read here answers a call
// that may not see an import, a plan or an alert as though it had never been.
//
// Rule: what a refusal tells. Where a code below says that a fact is told, the refusal carries it by that name
// (`RefusalFact` of `kernel/ops`), and what a package beneath told of its own refusal is passed on with it. No fact is
// told of a thing hidden from the caller.

import type { FileUnread } from "@civicsmith/found-register-files";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  JoinedReader,
  NotASession,
  NotJoined,
  PauseReader,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { SecretMalformed, SecretPurpose, SecretsHold } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import type { DespiteHold, DocumentNotInUse } from "@civicsmith/kernel-passages";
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
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  RouteAbsent,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  FollowId,
  FollowSubject,
  IdentifierIs,
  InterestSource,
  InterestTurn,
  InterestTurns,
} from "@civicsmith/slice-follow-readings";
import type { Following } from "@civicsmith/slice-following";
import type { DemandKindUnlisted, KnownDemand, Looks } from "@civicsmith/slice-looks";
import type { DayRefused, WatchEnd } from "@civicsmith/slice-operations";
import type { RegisterList } from "@civicsmith/slice-register-list";
import type {
  ActRequired,
  AssistedWaits,
  ColumnLeftOut,
  ColumnsUnsaid,
  DocumentLimited,
  Figure,
  FileCovers,
  FileMisstated,
  FileSaid,
  FileSettled,
  FilterMalformed,
  FilterUnanswerable,
  NameAlone,
  NoLongerListed,
  NotAnIdentifier,
  NotThatRegister,
  OfficersWait,
  PartUnknown,
  ReadingId,
  RegisterId,
  RegisterRow,
  Registers,
  RegistersPage,
  RegisterUnknown,
  RowFilter,
  RowRemovedAlready,
  RowUnknown,
  RowVersion,
  SourceFile,
  SourceUnread,
} from "@civicsmith/slice-registers";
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
import type { Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import {
  ALERT_ID as ALERT_IDImpl,
  ALERT_KEY as ALERT_KEYImpl,
  acceptForRegisters as acceptForRegistersImpl,
  alertServices as alertServicesImpl,
  alerts as alertsImpl,
  askForAlert as askForAlertImpl,
  askForRegisters as askForRegistersImpl,
  connectAlerts as connectAlertsImpl,
  declineForRegisters as declineForRegistersImpl,
  disconnectAlerts as disconnectAlertsImpl,
  expungeRegisterWords as expungeRegisterWordsImpl,
  IMPORT_ID as IMPORT_IDImpl,
  identifierSubject as identifierSubjectImpl,
  importHeldRegister as importHeldRegisterImpl,
  importReadings as importReadingsImpl,
  importRegister as importRegisterImpl,
  imports as importsImpl,
  openRegisterProposals as openRegisterProposalsImpl,
  planHeldImport as planHeldImportImpl,
  planImport as planImportImpl,
  prefillFilter as prefillFilterImpl,
  proposeForRegisters as proposeForRegistersImpl,
  REGISTER_IMPORTS_BUNDLES as REGISTER_IMPORTS_BUNDLESImpl,
  REGISTER_IMPORTS_PACKAGE as REGISTER_IMPORTS_PACKAGEImpl,
  REGISTER_WORK as REGISTER_WORKImpl,
  readHeldImportAgain as readHeldImportAgainImpl,
  readImportAgain as readImportAgainImpl,
  readingRows as readingRowsImpl,
  readPlan as readPlanImpl,
  setStandingEnd as setStandingEndImpl,
  setWatched as setWatchedImpl,
  stopAlert as stopAlertImpl,
  stopCounting as stopCountingImpl,
  stopReading as stopReadingImpl,
  takeOverStanding as takeOverStandingImpl,
} from "./src/declare.ts";
import { REGISTERS_FREE_WORDS as REGISTERS_FREE_WORDSImpl } from "./src/free-words.ts";
import {
  interestSource as interestSourceImpl,
  registerInterestTurns as registerInterestTurnsImpl,
} from "./src/interests.ts";
import {
  ALERT_CAME as ALERT_CAMEImpl,
  ALERTS_UNREAD as ALERTS_UNREADImpl,
  IMPORT_ENDED as IMPORT_ENDEDImpl,
  REGISTERS_ITEMS as REGISTERS_ITEMSImpl,
  STANDING_PAUSED as STANDING_PAUSEDImpl,
} from "./src/items.ts";
import {
  REGISTER_IMPORTS_READINGS as REGISTER_IMPORTS_READINGSImpl,
  registerImportsRebuild as registerImportsRebuildImpl,
} from "./src/readings.ts";
import {
  registerImportsResting as registerImportsRestingImpl,
  standingBehind as standingBehindImpl,
} from "./src/resting.ts";
import {
  registerProjectFacts as registerProjectFactsImpl,
  startRegisterImports as startRegisterImportsImpl,
} from "./src/start.ts";
import {
  registerProposalsExpungedUnderHold as registerProposalsExpungedUnderHoldImpl,
  registerWordsExpungedUnderHold as registerWordsExpungedUnderHoldImpl,
} from "./src/words.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, the two kinds of id and its
 *  dependencies. Exported are the imports with their filters and readings, and the alerts, each of a project marked
 *  with it; that an alert service was connected, by whom and when; and the marks `expungeRegisterWords` leaves. Never
 *  exported are plans and their counts, claims, what a reading set aside, proposals, everything of an assisted
 *  search, the key of a service, and which words were expunged under a hold. None asks who gave the team something,
 *  so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTER_IMPORTS_PACKAGE: PackageDeclaration<CorpusScope> = REGISTER_IMPORTS_PACKAGEImpl;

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

/** The two bundle types, an import and an alert, given by the composition root to `kernel/record`'s
 *  `bindRecordPackage`. Each is written by a member's own act and its changes stay in its history. An import is
 *  `watched` or `kept`, and an alert `standing` or `stopped`; entering `watched` or `standing` binds, so only a member
 *  enters it. One made for a project names it as its focus and is created restricted to it, hidden or discoverable, and
 *  is released by nobody. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export const REGISTER_IMPORTS_BUNDLES: readonly [BundleType, BundleType] = REGISTER_IMPORTS_BUNDLESImpl;

/** What the key of an alert service is sealed for, given by the root to `bindSecretsPackage`. It opens in a member's
 *  session and in the scheduler's calls. */
export const ALERT_KEY: SecretPurpose = ALERT_KEYImpl;

/** This package's handle, given by the composition root to what fills its slots or reads by it. */
export type RegisterImports = Branded<object, "RegisterImports">;

/** What is given at startup: the store handle; this package's own space of derived files, where a reading sets rows
 *  aside; its holds on ops, the record (with `REGISTER_IMPORTS_BUNDLES`), the scheduler, work (with `REGISTER_WORK`),
 *  the catalog of items (with `REGISTERS_ITEMS`) and sealed secrets (with `ALERT_KEY`); the handles of registers, the
 *  list of registers, fetch, capture, review (the documents held), text
 *  (what of a document is kept inside the team), withholding, file safety, provenance, the log of
 *  looks, standing acts (the pause), following and entities; the reader of the active profiles' view; the team's time
 *  zone, `null` for none, when days are read in UTC; the readers of the contribute capability, of a caller's position
 *  in a project, of whether a member has joined one, of a project's owners, of whether it is active, of whether it is
 *  hidden, by which `slice/registers` is told whether every member could see an import (`AskedOfFile`), and of who is
 *  active; whether a kind of lawful demand is one the profiles list; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RegisterImportsStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly secrets: SecretsHold;
  readonly registers: Registers;
  readonly list: RegisterList;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly text: TextKeeping;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly acts: StandingActs;
  readonly following: Following;
  readonly entities: Entities;
  readonly view: ViewReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeProject: ActiveProjectReader;
  readonly hidden: HiddenReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package registers with the scheduler. Each takes a claim, which expires by itself, before it creates
 *  anything; works in pieces, and writes last that a piece is done, so that a reading stopped anywhere goes on from
 *  there and ends with the same rows; and leaves nothing that a second run would double. One with nothing to do wants
 *  no wake.
 *
 *  **What each costs a team.** `register-imports`: the requests one reading takes, a few for a register served by a
 *  query and one for each stretch of a large file, and the whole of that file read though a filter keeps little of it,
 *  since most sources cannot be asked for part; the plan says how much first (`ImportPlan`). A count costs the same
 *  requests as the reading it counts for. `register-alerts`: one request a day for each alert, on the team's own key,
 *  and one more for each twenty new entries past the first; and where no answer comes one an hour, for all its alerts
 *  together, until one does.
 *  `register-upkeep`: no request; once a day its own tables. None asks an AI. What the rows brought in cost,
 *  `slice/registers` says (`RegisterRowsConsumer`). A team that brought in no register and asked for no alert pays
 *  nothing. */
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
  /** Goes on with the readings under way, one that waits for its kept files' verdict and rows among them (`keptOf` of
   *  `slice/registers`), and the counts plans asked for, those a member began before those begun by a watch. The pause
   *  of unattended fetching stops only the latter. */
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  | "register-imports"
  /** Asks the alert services about the dockets asked for. The pause stops it. */
  | "register-alerts"
  /** Ends what has reached its last day, once, and forgets plans over a week old, a count that still goes on with
   *  them. */
  | "register-upkeep";

/** Takes what is given; registers with fetch what an import, a plan's count and an alert cover, and with provenance and
 *  the log of looks who may see one; with the record the focus of an import and an alert, and a judge that releases
 *  none; with `slice/registers` the imports a call may see, and by what filter a reading asked a file
 *  (`registerImportsSeen`); with withholding its forgetter, by which a reading or a plan that takes an expunged
 *  document ends, and one of a part a kept file of which went begins its file anew, in that commit; registers its
 *  consumers and the producers of `REGISTERS_ITEMS`; with `kernel/work` what removes an AI's words from its proposals
 *  once something that its run had read is expunged; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, after `slice/registers`. The root then gives `interestSource` to
 *  following and `registerImportsResting` to withholding, and joins `standingBehind` with those of standing acts and
 *  following. Among withholding's forgetters it stands before `slice/registers`, whom it asks what the document was. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startRegisterImports: (
  start: RegisterImportsStart,
) => Outcome<
  RegisterImports,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startRegisterImportsImpl;

/** What this package's exported rows say to whoever checks an export of the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTER_IMPORTS_READINGS: OwnerReadings = REGISTER_IMPORTS_READINGSImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back, after
 *  `registersRebuild` of `slice/registers`. A copy brings back each import with its readings, and each alert. It does
 *  not bring what a reading had set aside, so one that was under way begins its file anew; nor plans; nor a service's
 *  key, so its alerts say `not_connected` until a member gives it again; nor a member's browser, so a watched reading
 *  says `browser_unread` until it is read. The feed here goes on past the last position given. The rebuild arms no
 *  alarm. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registerImportsRebuild: (importing: RegisterImports) => OwnerRebuild = registerImportsRebuildImpl;

// ---- a filter begun from a project ----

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
export const registerProjectFacts: (
  importing: RegisterImports,
  reader: ProjectFactsReader,
) => Outcome<true, SlotFilled> = registerProjectFactsImpl;

/** Takes a register and a project, and answers a filter filled in from what the project is about, as far as the
 *  register's columns allow: by number where the registry holds one of that register's for a person or organization,
 *  and by name where it does not; which fields were filled; `without`, whom of them the filter does not ask for, since
 *  a row must meet every field, so that one known by a number and one known by a name alone can't be asked for at once,
 *  or the register keeps no column for them; and `unread` where the project's facts could not be read. It is a
 *  beginning for the member to change, and brings nothing in. Admitted to a member's session. */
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

/** What a member says of the file of one part (`FileSettled` of `slice/registers`). */
export type PartSettled = FileSettled & { readonly part: string };

/** One file a plan is of: its part; what it says of itself, by its name and address alone where the plan didn't open
 *  it, which `opened` tells; what it is taken to cover, `null` where neither it nor the member says, when nothing held
 *  is set against it and it can't be begun; and the better file of the same data, read already, as `WhyLesser` of
 *  `slice/registers` has it, the latest of them, `null` for none the call may see (`filesOfRegister` there). The screen
 *  shows what the file says, with its words, and asks the member to confirm or correct what it covers. Where there is a
 *  better one, it says so, asks why this one is brought in, and says that whoever reads the file reads the reason. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export type PlanFile = {
  readonly part: string;
  readonly said: FileSaid;
  readonly covers: FileCovers | null;
  readonly opened: boolean;
  readonly better: SourceFile | null;
};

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
   *  `names` is given; where any other words in it are a name the registry holds for a person, as `AsksByName` of
   *  `slice/following` reads one; or where the register was named by a member, whose word alone says what a column
   *  holds, and an organization asked for is none the registry holds. It is judged again before each reading. A name
   *  the registry does not hold, asked as a place or a kind of entry, cannot be told, so the screen states the rule. */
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
 *  parts, the filter, where from and for whom; its files; how many bytes are asked of the source, and how many would be
 *  kept; how many rows would be added, how many held already read otherwise there, how many of those held would get a
 *  version behind the one shown, and how many are held as they stand; about how many minutes it takes, `null` where
 *  nothing tells; whether the source serves the file in stretches, which one too large to be read in one go needs
 *  (`source_whole`), `null` where that is not known; which columns are left out; whether it would then be watched, how
 *  often and what each reading asks of the source, or why not, an import that stands already being told as it is; and
 *  how the count stands.
 *
 *  Each figure says whether it was stated, counted or estimated. An estimate comes from a part of the register, and the
 *  minutes from the pace of earlier readings that changed what is held or that the call may see, of no others; neither
 *  is a promise. With a plan for a project the screen says that the rows will be the whole team's, and that which rows
 *  are kept together can show others what was asked for and by whom, as any capture's receipt does, though never for
 *  which project. */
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
  readonly files: readonly PlanFile[];
  readonly asks: Figure;
  readonly keeps: Figure;
  readonly adds: Figure;
  readonly changes: Figure;
  readonly behind: Figure;
  readonly holds: Figure;
  readonly minutes: number | null;
  readonly inStretches: boolean | null;
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly watched:
    | { readonly watched: true; readonly every: "weekly"; readonly asks: Figure }
    | { readonly watched: false; readonly why: NotWatched };
  readonly counted: PlanCount;
};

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
  | FileUnread
  | FileMisstated
  | ReasonMalformed
  | ProjectUnknown
  | NotJoined;

/** The register's site would have to be asked: the plan is from there, or the register keeps its headings at an address
 *  of their own. `planImport`, `importRegister` and `readImportAgain` do that, and say that it goes out. */
export type SiteNeeded = "site_needed";

/** Takes a register, its parts (`null` for all), a filter, where from and for whom, what the member says already of its
 *  files, none for no part, and how to count, and answers the plan, worked out by what each file is taken to cover.
 *  `estimate`: from the source's own figures and a small part of the register, at once. `count`: every row, by reading
 *  the whole of what is asked and keeping none of it, which for a large register takes as long as bringing it in; the
 *  plan is answered with its count going on, and read again by `readPlan`. A count is a member's act, which the pause
 *  does not stop; its end is told (`IMPORT_ENDED`). It reads and compares as a reading does, by the same table
 *  (`ImportReading`), and ends once all is compared; a file it opens that says another period than the plan showed ends
 *  it (`period_unconfirmed`), and the plan then shows what that file says.
 *
 *  Every file a count asks of the source is in the log of looks (`slice/looks`), under the plan, however the count
 *  ends, and seen there by the plan's maker alone, also once the plan is forgotten. An estimate is the member's own
 *  look at how big it is, as `measureRegister` of `slice/registers` is, and is in no log. Admitted to a session of a
 *  member who holds contribute and, for a project, has joined it; what it asks of the source cannot be taken back. Of a
 *  document, the site is asked for the headings alone, where the register has them at an address of their own. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:x2ecqv — A member's own search, view or read is not an observation
export const planImport: Op<
  {
    readonly register: string;
    readonly parts: readonly string[] | null;
    readonly filter: RowFilter;
    readonly from: ImportFrom;
    readonly for: ImportFor;
    readonly stated: readonly PartSettled[];
    readonly by: "estimate" | "count";
  },
  ImportPlan,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportRefused | SourceUnread,
  "authored"
> = planImportImpl;

/** As `planImport`, of a document that the record holds, and asks no site anything, now or as its count goes on; refused
 *  with `SiteNeeded` where it would have to. Its weight says that nothing leaves. Admitted as `planImport` is. */
// canon:x2ecqv — A member's own search, view or read is not an observation
export const planHeldImport: Op<
  {
    readonly register: string;
    readonly parts: readonly string[] | null;
    readonly filter: RowFilter;
    readonly document: string;
    readonly for: ImportFor;
    readonly stated: readonly PartSettled[];
    readonly by: "estimate" | "count";
  },
  ImportPlan,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportRefused | SourceUnread | SiteNeeded,
  "authored"
> = planHeldImportImpl;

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

/** Why a reading ended without all it was to read. What it had brought in by then stays. */
export type ReadingCut =
  /** The source refused, failed or could not be reached, or gave what can't be read; or the document it is read from
   *  was removed, limited to projects or put out of use. `code` is then of `intake/fetch`, `found/register-files`, or
   *  the package that keeps the document. */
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
  /** The file of a part, once opened, says that it covers something else than the member who asked for the reading had
   *  been shown and confirmed: `said` is what it says. No row of it came in. The member confirms or corrects that, and
   *  has it read again (`readImportAgain`). A reading nobody asked for is never cut so. */
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  | { readonly why: "period_unconfirmed"; readonly part: string; readonly said: FileSaid }
  /** File safety holds what was kept from use. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | { readonly why: "held_from_use" }
  /** A member stopped it. */
  | { readonly why: "stopped"; readonly by: Actor };

/** One reading of a register for an import: its id; when it began and ended, `null` while it goes on; as whom it
 *  presents, and why it was begun; what it is doing, `waiting` never saying for what; the files read, each with what it
 *  covers, its date, where it stands and why it came in beside a better one (`SourceFile`), by whose lack the screen
 *  asks for the reason (`settleFile`); the documents kept of them (`keptOf` of `slice/registers`); how many bytes and
 *  rows were read so far; what came of the rows: added, read otherwise than before, held and given a version behind the
 *  one shown, gone from the register, not found (`RowStanding` of `slice/registers`), held as they stood,
 *  `undetermined`, those that did not fit the headings, lacked the key or were too long, or of which the filter can't
 *  be told (`RowArrived.wanted`) and nothing is held, and `passedOver`, those a member removed (`RowRemovedAlready`);
 *  the columns left out; the parts `unsaid`, which a reading nobody asked for opened and passed over, since no member
 *  confirmed what they cover and nothing in them says it, so that the screen asks for that (`readImportAgain`); and how
 *  many cells of each kept column held a telephone number or a street address, which was left out of them
 *  (`PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`).
 *
 *  `membersOnly` says that a text kept inside the team lies in a document that the words of its files can come from:
 *  each that a reading of the same part of the register, or of the same bytes, for whichever import, was read from or
 *  keeps rows in, and each that holds the bytes of such a file. It is judged as it is told, and of a reading whole. Such
 *  words are given to no caller but a member, signed in or away, and the scheduler's own call. To any other, what the file
 *  said of its period in a `cut` is then `null`, though it says it; in the `cut` and in `files` the words of its date and
 *  of its standing are `null`, with where these stand, and a file they are left out of says so for itself; and `leftOut`
 *  and `emptied` are empty, since they name its headings. The rest is told. Of a file read at its source, which itself is
 *  not held, no more than this is known: where no reading of the part was from a document or kept a row, and no document
 *  held is of the same bytes, or the reading was cut before the last of them came, nothing tells that a document held
 *  has the same words, and they are told.
 *
 *  A row held that the import covers is looked for by its key whatever it now says, so one amended until the filter no
 *  longer meets it is read otherwise, kept so and not called gone.
 *
 *  **How it goes on.** What is named here and declared elsewhere is `slice/registers`'. File by file, each step written
 *  last that it is done, so that one stopped anywhere goes on from there and ends with the same rows, counts and files:
 *
 *  | It is | `doing` | Moved on by | To |
 *  |---|---|---|---|
 *  | to do | `waiting` | its turn; `partStands` answers, and the source or the document is asked | arriving |
 *  | | | the source says the file is unchanged | the next file to do; after the last, done, noted, with nothing compared (`noteRead`) |
 *  | arriving | `reading` | the file is opened: what it was met by is noted (`noteFileMet` of `slice/register-list`), also where it can't be read; what it covers is settled, as below, and the rows it covers are listed (`rowsMeeting`) | arriving |
 *  | | | it says it covers something else than the member who asked was shown | cut at once (`period_unconfirmed`) |
 *  | | | nobody asked for the reading, and neither the file nor a member says what it covers (`unsaid`) | the next file to do; after the last, the verdict or done |
 *  | | | a stretch set aside, with the place in the file | arriving; after the last, aside |
 *  | | | the source holds us off, or our own pace does | arriving, asked again at a set time; no failure |
 *  | | | the source fails | arriving; at the fifth failure in a row, cut |
 *  | | | what came can't be read (`FileUnread`), or is served only whole and too large (`source_whole`) | cut at once: a second try would end so |
 *  | | | the source serves another file than it did (its validators differ) | cut |
 *  | aside | `waiting` | no other reading or count that isn't paused compares or keeps rows of the part, and `partStands` answers | comparing |
 *  | | | it answers that a member settled this very file to cover something else (`PartHeld`) | to do, anew, by that |
 *  | comparing | `reading` | a stretch compared and marked | comparing; after the last, keeping; of a count, done |
 *  | | | a stretch, or in keeping a file, is stale (`ComparedStale`), or another took the part while this one was paused | aside, and on from where it was by what `partStands` answers |
 *  | keeping | `reading` | a file kept (`keepRows`) | keeping; after the last, the next file to do, or the verdict |
 *  | the verdict | `awaiting_verdict` | file safety released each that wasn't expunged | taking rows |
 *  | | | it holds one from use | cut |
 *  | taking rows | `taking_rows` | each file kept is `ready`, or was expunged | done, noted (`noteRead`) |
 *  | | | file safety holds one from use after all | cut |
 *
 *  Nothing leads out of `done` and `cut`. From any other state it is cut by a stop, by headings or a register that
 *  changed, by a document that went, was limited or put out of use. What it set aside goes in the same commit, and no
 *  write of an earlier turn fits after it. A watched one that is paused, or whose member left or whose browser was
 *  never read, stays where it is and says why, which is no failure. Until its file is being kept, a row or a kept file
 *  of the part removed, or a copy put back, has the file begin anew, since what was set aside may hold what was
 *  removed. A cut stops no file already being kept: its rows still come in.
 *
 *  **What a file covers.** What a member confirmed for its part as the import was begun or last read again, or, if
 *  later, settled of a file it read (`settleFile`), holds for each file that says the same of itself, says nothing, or
 *  says only what the member had been shown when they confirmed it, by the plan, by a reading cut for it or by the file
 *  settled: so a member's correction isn't undone by the same words. A file that says another is not read on in a
 *  reading a member asked for, which is cut and says so. In one nobody started it is taken to cover what it says,
 *  stands beside the others, and is marked as confirmed by nobody; and one that says nothing is passed over.
 *
 *  **Readings that cross, and older files.** No file is refused or cut for its age, nor begun anew for another's. Each
 *  takes its place as `FileOrder` has it, whichever was asked for first; an older one moves no row that is shown and
 *  flags nothing.
 *
 *  Failures in a row are counted anew with any byte that comes past those that had come. Bytes, rows, `undetermined`, `emptied` and `passedOver`
 *  are kept for each file and counted anew when it begins anew. `added`, `changed` and `behind` are what `keptOf`
 *  answers.
 *
 *  **When the source may say "unchanged".** It is asked so only of a file this import last read whole, by the same
 *  stamp, where nothing of the part came in or moved since: else what others brought in would never be judged.
 *
 *  **Which file is asked.** Where every number a filter asks for has an address of its own (`rowsFor`), and the register
 *  is of one part, since an answer doesn't say which part its rows are of, each number's
 *  answer is a file, and speaks for the rows of that number alone. A number whose space nobody said is asked at each
 *  space's address. Otherwise the whole of a part is read.
 *
 *  **What the log of looks has.** Each file asked of the source is one look, under the import, written in the commit in
 *  which the reading of it ends, whole, cut or stopped, as partial where only some of it was read; each time the source
 *  gave nothing is one more; and one it says is unchanged is noted on the look before. A document read is none.
 *
 *  **What is kept.** As the source's file arrives, the columns left out and the rows not wanted are dropped, and only
 *  then is anything stored; the file as served is known by its fingerprint and not held. What is kept is delimited text
 *  with the source's headings and its cells as `Cell` has them, in files of at most `KEPT_FILE_MAX`, each a capture
 *  with its receipt, held until file safety releases it. A row held already as it stands is not stored again. A row
 *  gone is marked and never removed. While a packed file is read, the place to go on from (`ReadFrom` of
 *  `found/register-files`) holds up to 32 KB of its text as the source wrote it. It stands in a working table that
 *  nothing lists, searches or exports, each over the one before, and is deleted as the reading ends, however it does.
 *
 *  **What a kept file tells.** Its name and its receipt say the register, by its id where a member named it, its part,
 *  the columns left out, the source file and when, and that it is part of that file: never the filter, the project or
 *  that there is one; though the address of an answer for one number holds that number, as its rows do. It is evidence
 *  and the team's, so whoever reads it sees which rows were kept together, and that remains.
 *
 *  **What cites a row.** Where the last word of a row is another now, as it reads otherwise, is gone or is not found,
 *  each kept file it stands in is set `modified` at its source, by whichever import that was found, and what cites the
 *  file is flagged, by `intake/capture`'s `recordSourceStatus`. The row says whether it is the one
 *  (`RegisterRow.standing`). */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:nnapet — The store is accretive
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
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
    readonly behind: number;
    readonly gone: number;
    readonly notFound: number;
    readonly held: number;
    readonly undetermined: number;
    readonly passedOver: number;
  };
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly unsaid: readonly string[];
  readonly emptied: readonly { readonly heading: string; readonly cells: number }[];
  readonly membersOnly?: true;
};

/** One import: its id; the register and its parts; the filter, kept with it; what the files of each part are taken to
 *  cover where they don't say another (`ImportReading`); for whom; the member behind it; whether it is watched, with
 *  its turns as `slice/follow-readings` keeps them (`InterestTurn`), and `browser_unread` while its reading waits for
 *  that; or why not; its last day, `null` for none; and its last reading.
 *
 *  | Watched | By | Then |
 *  |---|---|---|
 *  | not yet | `importRegister`, for a project, where nothing forbids it (`NotWatched`) | watched |
 *  | yes | `setWatched`, off | not, `member_chose`; bringing it in again leaves it so |
 *  | yes | its last day passes | not, `ended`; the same |
 *  | yes | the register is listed no longer, or is behind an account or a fee now; its file proves too large and is served only whole; or a name is found in the filter | not, and why |
 *  | not | `setWatched`, on, where nothing forbids it | watched, the caller behind it |
 *
 *  Only a member's act puts it on. No act removes an import: a reading of it is stopped (`stopReading`), its watching
 *  ended (`setWatched`), and its filter, its history and the addresses in the log of looks stay.
 *
 *  It is told whole to whoever may see it. To others no answer, count, item or refusal says that there is one; the rows
 *  it brought in are theirs to read, as any evidence is, and that they are held is all that shows. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:fycvfs — A project's interest in material is a property of the project
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:jarf3z — A follow, a watch, a request, a sweep or a register's import is stopped, never removed whole
export type RegisterImport = {
  readonly import: ImportId;
  readonly register: RegisterId;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly covers: readonly { readonly part: string; readonly covers: FileCovers }[];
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

/** What the register says of itself has changed since the plan was made, or a file is confirmed to cover something else
 *  than the plan was worked out by: plan it again. */
export type PlanStale = "plan_stale";

/** Nobody said what the files of a part cover; told as the fact `part`. No row of an import comes in before a member
 *  has. Where neither the file nor its source says, a member can name the period by the first and the last day of its
 *  rows. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export type PeriodUnconfirmed = "period_unconfirmed";

/** Takes a plan of the caller's; what the file of each of its parts covers, as the member confirms it; and a reason for
 *  bringing in a file where a better one is held (`PlanFile.better`), `null` for none given, which refuses nothing, and
 *  can be given later (`settleFile`), and which is refused where it begins with a web address, as there; and begins
 *  what the plan says, answering the import, which goes on by itself. An import of the same register, parts and filter
 *  for the same project or for the team is one: where it stands already, it is answered with `stood`, and read again,
 *  unless a reading of it is under way, which goes on as its last with no second begun: what is confirmed, said and
 *  given as a reason here then holds for each file of it none of whose rows is being kept yet, where it reads from the
 *  same place, and what is confirmed for every reading after it. One whose watching a member
 *  ended, or whose last day has passed, is not watched again by this, as the plan said: `setWatched` does that.
 *
 *  What a project brings in anew is its stated interest, so it is watched wherever it can be (`NotWatched`), which the
 *  plan said; `setWatched` ends that. Admitted to a session of a member who holds contribute and, for a project, has
 *  joined it; never to a machine. A plan begun twice, or two that say the same, come to one import and one reading: the
 *  second answers `stood`. Any such member may read ahead for the team, once shown its size. Of a plan from a document,
 *  the site is asked for the headings alone, where the register has them at an address of their own. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const importRegister: Op<
  {
    readonly plan: string;
    readonly confirmed: readonly { readonly part: string; readonly covers: FileCovers }[];
    readonly reason: string | null;
  },
  { readonly import: RegisterImport; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PlanUnknown
  | PlanCounting
  | PlanStale
  | PeriodUnconfirmed
  | ImportRefused,
  "authored"
> = importRegisterImpl;

/** As `importRegister`, of a plan from a document that the record holds, and asks no site anything, now or as the
 *  reading goes on; refused with `SiteNeeded` where it would have to. Its weight has no effect outside. What is kept of the rows is
 *  a document like any other, whose fingerprint alone a timestamp service is sent (`intake/attestations`). A reading
 *  that another act began goes on as it was begun. Admitted as `importRegister` is, and begun by either, two that say
 *  the same come to one import and one reading. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:9vkpjy — Every act on a project checks the actor's own position
export const importHeldRegister: Op<
  {
    readonly plan: string;
    readonly confirmed: readonly { readonly part: string; readonly covers: FileCovers }[];
    readonly reason: string | null;
  },
  { readonly import: RegisterImport; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PlanUnknown
  | PlanCounting
  | PlanStale
  | PeriodUnconfirmed
  | ImportRefused
  | SiteNeeded,
  "authored"
> = importHeldRegisterImpl;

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

/** Takes an import, where from (its source, or a document), what the member says of its files, none for a part that
 *  goes by what was confirmed for it, and a reason as `importRegister` does, and reads it again now by its own filter,
 *  as the caller's act, whatever its filter asks by and whether or not it is watched or fetching paused. It goes on by
 *  itself; a file that says another period than the member confirmed ends it (`period_unconfirmed` of `ReadingCut`).
 *  Of a document, the site is asked for the headings alone, where the register has them at an address of their own.
 *  Admitted to a session of a member who holds contribute and, where the import is a project's, has joined it. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export const readImportAgain: Op<
  {
    readonly import: string;
    readonly from: ImportFrom;
    readonly stated: readonly PartSettled[];
    readonly reason: string | null;
  },
  RegisterImport,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | ReadingUnderWay
  | Exclude<ImportRefused, RegisterUnknown | ProjectUnknown | FilterMalformed>,
  "authored"
> = readImportAgainImpl;

/** As `readImportAgain`, of a document that the record holds, and asks no site anything, now or as the reading goes on;
 *  refused with `SiteNeeded` where it would have to. Its weight has no effect outside. What is kept is stamped as
 *  `importHeldRegister` says. Admitted as `readImportAgain` is. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export const readHeldImportAgain: Op<
  {
    readonly import: string;
    readonly document: string;
    readonly stated: readonly PartSettled[];
    readonly reason: string | null;
  },
  RegisterImport,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | ReadingUnderWay
  | SiteNeeded
  | Exclude<ImportRefused, RegisterUnknown | ProjectUnknown | FilterMalformed>,
  "authored"
> = readHeldImportAgainImpl;

/** Takes an import, and stops its reading under way: what came in stays, and the reading says it was cut. A file being
 *  kept comes in all the same. Admitted to any session of a member who may see the import. */
export const stopReading: Op<
  { readonly import: string },
  RegisterImport,
  ArgumentsMalformed | NotASession | ImportUnknown | NothingUnderWay,
  "authored"
> = stopReadingImpl;

/** The import cannot be watched; told as the fact `reason`, a code of `NotWatched`. */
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
 *  browser was never read, and puts the caller behind it: it goes on, and presents as them. Who stands behind a watched
 *  import and who began its reading may be two members: whichever of the two is paused is taken over, and both where
 *  both are. A file of the source's in hand as the member before is asked for again as the caller, unless all of it is
 *  kept. It never passes to anyone by itself. Admitted to a session of a member who holds contribute and, where it
 *  is a project's, has joined it. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeOverStanding: Op<
  { readonly standing: string },
  { readonly standing: StandingId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | StandingUnknown | NotJoined | ActStanding,
  "authored"
> = takeOverStandingImpl;

// ---- the rows of a reading ----

/** The import has no reading of that id. */
export type ReadingUnknown = "reading_unknown";

/** Takes an import, one of its readings, which rows to read (those it added, those that read otherwise than before,
 *  those that got a version behind the one shown, those gone, or those not found), a position (or `null`) and a limit,
 *  and answers them. For one that reads otherwise, `before` is the version it replaced, and for one that got a version
 *  behind, `behind` is that; for any other both are `null`. After those of a reading that was a watched import's turn
 *  come the rows that others added or moved so since the turn before, as `interestSource` counts them, each as it
 *  stands now, `before` being the version before the last. A difference is what the register did, and never what the
 *  profiles have since learned of an address (`Cell` of `slice/registers`); and it never says what it means. Admitted
 *  as `searchRegisters` of `slice/registers` is. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export const readingRows: Op<
  {
    readonly import: string;
    readonly reading: string;
    readonly which: "added" | "changed" | "behind" | "gone" | "not_found";
    readonly after: string | null;
    readonly limit: number;
  },
  RegistersPage<{
    readonly row: RegisterRow;
    readonly before: RowVersion | null;
    readonly behind: RowVersion | null;
  }>,
  ArgumentsMalformed | ImportUnknown | ReadingUnknown | PositionMalformed | AssistedWaits,
  "look"
> = readingRowsImpl;

// ---- removing what members wrote ----

/** What members wrote that may be removed: what was said of a register they named. */
export type RegisterWordsItem = { readonly register: string };

/** The register holds no words but those that stand now, which are corrected first (`correctRegister` of
 *  `slice/registers`); or no member named one of that id. The cases are not told apart. */
export type NothingToExpunge = "nothing_to_expunge";

/** Takes a register a member named, a ground and a reason, and removes every version of what was said of it before the
 *  one that stands, all in one transaction, or nothing goes. A name, a source or an address that only those had goes
 *  from the versions of its rows too (`forgetNamedWords` of `slice/registers`), and from what a reading keeps of the
 *  register. The rows stay, each file with the address it was served at, and so does each import. The log of looks
 *  (`slice/looks`) stays as it is, with each address that was asked, and so do the attempts of `intake/fetch`, which
 *  name the address and no member, project or act. A mark stays, with the ground, by whom and when, and the reason is
 *  kept for good, so it never holds what was removed, and one that begins with a web address, which might be a paid
 *  result's and nothing more, is refused (`reason_malformed`). A register belongs to no project, so any litigation hold
 *  in the team is asked about. What it does to the confidential ground `slice/litigation-holds` says ("what is covered,
 *  and what is locked"); the others proceed, the mark keeping what was answered (`registerWordsExpungedUnderHold`). A
 *  lawful demand only of a kind an active profile lists. Admitted to a
 *  session of a member who holds contribute; rung: terminal; it asks for the member's password, and can never be
 *  undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeRegisterWords: Op<
  { readonly of: RegisterWordsItem; readonly ground: ExpungeGround; readonly reason: string },
  { readonly expunged: RegisterWordsItem; readonly underHold: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingToExpunge
  | DemandKindUnlisted
  | GroundIncomplete
  | ReasonMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeRegisterWordsImpl;

/** A place in the feed `registerWordsExpungedUnderHold` answers: opaque. */
export type RegisterWordsPosition = Branded<number, "RegisterWordsPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts of
 *  `expungeRegisterWords` made while a litigation hold stood, or could not be asked, in order, each once, for the
 *  package that keeps the holds, which alone can tell the hold's placer and the administrators: that it was made, on
 *  what ground, by whom and when, and never of what. It is of no project, and any hold in the team covers it. `next` is
 *  the position to read the next page after (the one given, when none is returned). It leaves with no export. Internal:
 *  it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerWordsExpungedUnderHold: (
  importing: RegisterImports,
  after: RegisterWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: RegisterWordsPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: RegisterWordsPosition | null;
} = registerWordsExpungedUnderHoldImpl;

/** A place in the feed `registerProposalsExpungedUnderHold` answers: opaque. */
export type RegisterProposalsPosition = Branded<number, "RegisterProposalsPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns each proposal of an AI's
 *  whose words went while a litigation hold stood, or could not be asked, since something that the AI's run had read was
 *  expunged: as `registerWordsExpungedUnderHold`, for the same package, and never of what was proposed. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerProposalsExpungedUnderHold: (
  importing: RegisterImports,
  after: RegisterProposalsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<RegisterProposalsPosition>[];
  readonly next: RegisterProposalsPosition | null;
} = registerProposalsExpungedUnderHoldImpl;

// ---- watching a filer, a license or a docket by its number ----

/** The register cannot be asked for one number of that kind (`Register.asksOne` of `slice/registers`). Where its rows
 *  are open to all, a project may bring in the rows with that number, which are then watched. */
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
 *  connected it, by whom and when; how many alerts it can serve in a day on a free key, and how many are asked for.
 *
 *  | It is | By | Then |
 *  |---|---|---|
 *  | off | `connectAlerts` | connected |
 *  | connected | `disconnectAlerts` | off, its key destroyed |
 *  | connected | an answer that refuses the key | refusing it (`key_refused`), until `connectAlerts` is given another |
 *  | connected | no answer | unreachable, since the first that failed; told after two days; ended by any answer |
 *  | connected | no key to open sealed secrets by is set | connected, its alerts `keys_unready` until one is |
 *  | connected | its key can be opened no more | off, its key destroyed |
 *
 *  That one number gets no answer holds up no other: those that are due are asked about first. */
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
 *  key, or that the key can't be opened, no sealing key being set. */
export type AlertNotRunning =
  | Extract<
      NotRunning,
      "fetching_paused" | "pause_unread" | "member_gone" | "stopped" | "ended" | "project_deactivated"
    >
  | NotConnected
  | KeyRefused
  | KeysUnready;

/** One alert: its id; the service and the number; its project, `null` for none; the member behind it; whether it runs,
 *  or why not; its last day, `null` for none; when the service last answered; and what it last told of: how many
 *  entries since the time before, and when the newest was entered there. What a service says is its own word: no
 *  receipt, no capture and nothing to cite.
 *
 *  | It is | By | Then |
 *  |---|---|---|
 *  | none | `askForAlert` | standing |
 *  | standing | `stopAlert` | stopped |
 *  | standing | its last day passes | ended |
 *  | stopped, ended | `askForAlert`, for the same number and project | standing, as now asked, the caller behind it |
 *
 *  Its first answer, and the first after it stands again or went unread for two weeks, says from when entries are new,
 *  and tells nothing. */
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
 *  number is given by many courts; any other is `identifier_unnamed`. One number has one alert in each project, and one
 *  of no project, and where it stood, `stood` says so; a stopped or ended one stands again as now asked. The service is
 *  asked once a day, and again after an hour or more where it gave no answer (`RegistersConsumer`). Admitted to a
 *  session of a member who holds contribute and, where a project is named, has joined it. */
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
 *  **A search asked for here is kept,** unlike one a member makes by `searchRegisters` of `slice/registers`, and the
 *  screen says so before it is asked: the member's words go to whoever does the work, and the search proposed is kept
 *  with how it was taken up. Both are seen by the member who asked and nobody else, are in no export, and are told in
 *  no count or item. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:6w0wxd — Public registers
export type RegisterWork =
  | { readonly want: "search"; readonly words: string; readonly registers: readonly string[] | null }
  | { readonly want: "matches"; readonly registers: readonly string[] | null; readonly project: string | null }
  | { readonly want: "watches"; readonly project: string };

/** What the assistant proposes, and why, never more than it could be shown to rest on: a search to run, of rows held; a
 *  match, by a number that stands in the row, as `matchRow` of `slice/registers` takes one; or a number to watch for a
 *  project, as `identifierSubject` takes one. An AI may give no reason, a text of nothing; a member gives one. */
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

/** Where an AI's own words stand in what it proposes (rule of `kernel/work`: on what a machine's words rest). Whatever a
 *  search is to find, numbers, amounts and days among them, and a number to watch are the proposal itself, so whoever may
 *  not see all that the AI's run had read is told of no such proposal. Why stands beside: a match, and a search that names
 *  registers alone, is told without it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const REGISTERS_FREE_WORDS: FreeWords = REGISTERS_FREE_WORDSImpl;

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
 *  changing nothing. One about a project is held only from a call that sees it; and a search from the assistant only in
 *  answer to a request, since a run's call names no member whose the search would be: any other is
 *  `arguments_malformed`. What the assistant sends in a run over a project is that project's, whatever it says, and only
 *  a call that sees the project is told of it; its words, only one that may see all that the run had read
 *  (`REGISTERS_FREE_WORDS`). A purge of the project takes it. Admitted to a member's session and to the assistant. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const proposeForRegisters: Op<
  Proposed<RegisterProposal>,
  ProposalHeld,
  ArgumentsMalformed | RegisterProposalRefused,
  "propose"
> = proposeForRegistersImpl;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, or with
 *  `aside` those set aside, newest first, to a call that sees the project each is of, a search only to the member who
 *  asked for it, or in whose session it was proposed; by `about`, those alone for projects, or of runs over questions,
 *  named. An AI's words, and why another member set its proposal aside, are told as `REGISTERS_FREE_WORDS` says; what a
 *  member took up as proposed, or left as it was in an edit all of which the call may see, is theirs. A match whose row
 *  was removed is in neither, and what was said of it goes. A page may hold fewer than the limit where words went while it
 *  was read. A position is one of a proposal that the call is told of. Admitted to a member's session
 *  and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openRegisterProposals: Op<
  ProposalsAsked,
  RegistersPage<OpenProposal<RegisterProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openRegisterProposalsImpl;

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, another act is just
 *  taking it up, the row it would match was removed, the call may not see it or is not told of it
 *  (`REGISTERS_FREE_WORDS`), or its words went, or were kept from the call, just as it was taken up; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal, set aside or not, and how it is taken, as proposed or changed, and does what it says as the
 *  caller's own act: what is taken as proposed is what the caller is told, which may be without why. A search is answered to be run by `searchRegisters` of `slice/registers`, which writes nothing
 *  more of it than the proposal already does (`RegisterWork`); a match is made by its `matchRow`; a watch is a follow
 *  made by `slice/following`'s `followSubject`, for the project. That act's own refusal is passed on, and the proposal
 *  then stands as it stood. Admitted to a session of a member who holds contribute and, for a watch, has joined the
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

/** Takes a proposal and a reason (or `null`), and sets it aside: it is no longer open, and it is kept apart
 *  with who set it aside, when and why, until a member takes it up. A reason that begins with a web address is refused.
 *  Admitted to a session of a member who holds contribute and sees it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const declineForRegisters: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | ReasonMalformed,
  "authored"
> = declineForRegistersImpl;

// ---- for the packages below and above ----

/** How the turns of a watched import stand, and why one is not read, as `slice/follow-readings` keeps and tells
 *  them. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type { InterestNotRead, InterestTurn, InterestTurns } from "@civicsmith/slice-follow-readings";

/** Takes the handle and the reader of turns `slice/follow-readings` offers, and registers it; there is one. Until it
 *  is, a watched import is told as having no turn to come, and is read only when a member reads it again. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const registerInterestTurns: (importing: RegisterImports, turns: InterestTurns) => Outcome<true, SlotFilled> =
  registerInterestTurnsImpl;

/** Takes the handle, and returns the source for the slot `slice/follow-readings` declares, by which the interests
 *  projects have stated are read: those watched whose last day has not passed. One call of its `read` asks of the
 *  source no more than one stretch; `covers` answers only while a reading a watch began is under way; and `rowsOf` is
 *  `readingRows`. Until it is given nothing is read by itself. One reading of an import is under way at a time, whoever
 *  asks: where a member or `register-imports` has it in hand, `read` answers `going_on`. `unchanged` is answered where
 *  the source said so of every file, and nothing else came in.
 *
 *  **What a turn found** is what its project hasn't been told: what was made of the rows its filter covers, in the data
 *  it read, since the turn before that ended whole, by its own reading or by any other that ended by then, one of
 *  another import or a turn that was cut among them; each row once, as it stands now, and none that a member's own
 *  reading of the import, which is no turn, told that member of. Of a part that the import reads whole for the first
 *  time, the rows its reading adds are what was asked for and no change, so they aren't counted. Where others'
 *  readings count, it is worked out over several calls, which ask nothing of the source. How a reading ended is
 *  answered alike when it is asked again. Internal: it applies no sight. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export const interestSource: (importing: RegisterImports) => InterestSource = interestSourceImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the readings
 *  under way, the watched imports and the alerts they stand behind. The root joins it with those of
 *  `slice/standing-acts` and `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (importing: RegisterImports) => PauseReader = standingBehindImpl;

/** Takes the handle, and returns what withholding asks before a document is limited to projects
 *  (`registerRestingReader`): each import with a reading under way, and each plan with a count, that takes rows from
 *  one of the documents and is seen by somebody who sees none of those projects, from the commit in which it began.
 *  What rests on a document by rows held or being kept, which a cut does not stop, `slice/registers` says
 *  (`registersResting`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registerImportsResting: (importing: RegisterImports) => RestingReader = registerImportsRestingImpl;

// ---- what members are told ----

/** What an item about a reading or a count that ended says: that the import is ready, or the plan counted; or that it
 *  was cut, and why. Each comes with `register`, its name, `null` where none of the id is listed any more; and, for a
 *  reading, with `reading`, its id, and `added` and `changed`, its rows, all three `null` for a count. */
export type ImportEndedCode = "ready" | "counted" | "cut" | ReadingCut["why"];

/** What an item about something paused says: which of the two, and that the member behind it left. Each comes with
 *  `of`, the register's name or the docket's number. */
export type StandingPausedCode = "import" | "alert" | "member_gone";

/** What an item about an alert says: how many entries the service has that it had not before, and that this is the
 *  service's own word. Each comes with `docket`, the number; `host`, the service's; `entries`, how many; and `newest`,
 *  when the newest was entered there, or `null`. */
export type AlertCameCode = "new_entries" | "by_the_service";

/** What an item about alerts that do not run says: that the service refuses the key, or does not answer. Each
 *  comes with `host`, the service's. */
export type AlertsUnreadCode = KeyRefused | "unreachable";

/** A reading or a count a member began has ended: a Status item, once, told to that member alone. For a reading it
 *  offers `searchRegisters` of `slice/registers` and `readingRows`, and for one that was cut `readImportAgain`; for a
 *  count, `readPlan` and `importRegister`. What a watched reading found is told by `slice/following`. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const IMPORT_ENDED: ItemKind<ImportEndedCode> = IMPORT_ENDEDImpl;

/** A reading, a watched import or an alert paused because the member behind it left: a To-do, addressed to its
 *  project's owners, or for one of no project to nobody yet: any member who may take it over sees it. It leaves by
 *  `takeOverStanding`, or by the act that ends it: `stopReading`, `setWatched` or `stopAlert`. */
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

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who may see what it is about. */
// canon:m3nb22 — A count is a disclosure
export const REGISTERS_ITEMS: readonly [
  typeof IMPORT_ENDED,
  typeof STANDING_PAUSED,
  typeof ALERT_CAME,
  typeof ALERTS_UNREAD,
] = REGISTERS_ITEMSImpl;
