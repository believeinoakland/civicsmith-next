// The contract of `intake/file-tools`: the outside security tools a team chooses. It shows the catalog the team's
// scanner holds; keeps each tool an administrator added, with its keys, its budget and what was used of it; tests it;
// and is the one door by which anything reaches a tool, filling the slot that `intake/file-safety` has for it
// (`registerOutsideTools`). It keeps the lists by which web addresses are looked up, sends the team's log tools the
// figures of each hour, and tells the administrators of a tool in trouble and of a copy the scanner left behind. It
// lives in the corpus.
//
// Whether a file may be used, what was found in one, and who may have a document sent to an outside company are
// `intake/file-safety`'s to say. This package answers none of them, and says of each tool alone whose it is, whether
// it is on and whether its budget is spent. A tool is reached through the team's scanner, which never learns of a
// member, a document or a file's name.
//
// **The door.** No file and no address is sent to a tool that is off or spent, nor a limited document's file to an
// outside company's unless whoever asked may have it sent. All of that is asked again after the last wait, and the call
// is counted before it is made. `OutsideTools` of `intake/file-safety` states it in full, and this package keeps it.
// What goes to a tool besides is about no file or address and is not counted: its test, whatever its state but the two
// in which none is made; and, while it is on, spent or not, the asking for its list and the hourly figures. A sandbox
// is asked likewise for what it found in a file it was sent already. A tool's keys are opened for one call, and stand
// in no answer, item or log.
//
// **What a tool goes through,** as `SecurityTool.state` says.
// - `untested`: an administrator added it (`addSecurityTool`), or the catalog offers it again, under the statement
//   its administrator was shown, after it was `not_offered`. It is used for nothing.
// - `on`: it passed a test (`testSecurityTool`). Then a tool of web reputation is owed its list, and every address is
//   looked up again (`lookUpAgain` of `intake/file-safety`, then `armFileSafety`); and a log tool is owed the figures
//   from that hour on, or, where it was on already, from the first it was not sent.
// - `on` and spent (`budgetSpent`): as many calls were counted this month as its budget. It gets nothing more about a
//   file or an address until the next calendar month, which is counted by UTC, and then goes on by itself. What it
//   was sent already is asked for still, and its list and the figures go on.
// - `test_failed`: a test failed, or could not be made, one of a tool that was on too. A test passed turns it on.
// - `switched_off`: it answered a call in another mode than the private one it requires. A test passed turns it on
//   again.
// - `handling_changed`: the catalog's statement is no longer the one its administrator was shown. It is judged before
//   each use, and before a test, which is then not made. It ends by removing the tool and adding it again, or as
//   `not_offered`, where the catalog comes to offer the tool no more.
// - `not_offered`: the catalog refuses it, holds it back or has it no more, judged likewise, or the scanner said so to
//   a call. The catalog alone ends it, by offering the tool again: it is `untested` then under the statement its
//   administrator was shown, and `handling_changed` under another.
// - removed (`removeSecurityTool`), from any state: its row and its keys are gone, it is never called again, and a
//   call that was waiting sends nothing. Its notes and the holds for what it found stay with `intake/file-safety`.
//
// Each time it comes to be `switched_off`, `handling_changed` or `not_offered`, and each month in which one that
// works on every file is spent, the administrators are told (`FILE_TOOLS_ITEMS`).

import type {
  CredentialName,
  FileScanner,
  Handling,
  HeldToolId,
  LicenseCode,
  OfferedToolId,
  RefusedToolId,
  RefusedToolReason,
  Setting,
  SettingName,
  TestFailed,
  TestPassed,
  ToolKind,
} from "@civicsmith/fleet-file-scanner";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety, ScannerAbsent, ScannerUnreachable, ToolId } from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { SecretPurpose, SecretsHold } from "@civicsmith/kernel-credentials";
import type { Branded, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import {
  addSecurityTool as addSecurityToolImpl,
  FILE_TOOLS_PACKAGE as FILE_TOOLS_PACKAGEImpl,
  removeSecurityTool as removeSecurityToolImpl,
  securityTools as securityToolsImpl,
  testSecurityTool as testSecurityToolImpl,
  toolCatalog as toolCatalogImpl,
} from "./src/declare.ts";
import { FILE_TOOLS_ITEMS as FILE_TOOLS_ITEMSImpl } from "./src/items.ts";
import { TOOL_KEY as TOOL_KEYImpl } from "./src/keys.ts";
import { FILE_TOOLS_READINGS as FILE_TOOLS_READINGSImpl } from "./src/readings.ts";
import { startFileTools as startFileToolsImpl } from "./src/start.ts";
import { MONTHLY_BUDGET as MONTHLY_BUDGETImpl } from "./src/values.ts";

// ---- binding ----

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its
 *  tables and its dependencies. The use of a tool is kept by document, so that its count is taken through a reader's
 *  sight, and a purge of the document takes that row; a month's calls together, against the budget, name none. No row
 *  is exported: not the tools, their use, nor the copies left behind. None holds a member beside a document. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:m3nb22 — A count is a disclosure
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FILE_TOOLS_PACKAGE: PackageDeclaration<CorpusScope> = FILE_TOOLS_PACKAGEImpl;

/** What this package's exported rows name, for an export: nothing, since it exports none. The composition root
 *  registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILE_TOOLS_READINGS: OwnerReadings = FILE_TOOLS_READINGSImpl;

/** What the keys of outside tools are sealed for: they open in an administrator's own call, for a tool's test; in a
 *  member's, for what they ask of a tool; and in the scheduler's, for work that goes on by itself. */
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
export const TOOL_KEY: SecretPurpose = TOOL_KEYImpl;

/** This package's handle, which the composition root keeps. No item takes it: what others have of this package is its
 *  ops, and the slot it fills. */
export type FileTools = Branded<object, "FileTools">;

/** The kinds of figure `intake/file-safety` does not count, by the names a log tool is sent them under. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export type OtherFigure = "signin" | "credential" | "rate" | "handover" | "through";

/** Answers those figures from one instant to another, leaving out each it cannot read, or `null` when it can read
 *  none. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export type OtherFiguresReader = (
  from: Instant,
  to: Instant,
) => Promise<{ readonly [Figure in OtherFigure]?: number } | null>;

/** What this package is given at startup: its store handle; the handle of file safety; the handle of withholding, by
 *  which it forgets a document expunged; the scanner's client, which answers `scanner-absent` where the team has none;
 *  its holds on ops, the record (of no bundle type, to tell whether a document is limited or seen), the scheduler, the
 *  sealed secrets, bound with `TOOL_KEY`, and the catalog of what is put before members, bound with `FILE_TOOLS_ITEMS`;
 *  the reader of active members; the reader of the figures other packages count (`null` for none); the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type FileToolsStart = {
  readonly store: PackageStore;
  readonly safety: FileSafety;
  readonly withholding: WithholdingActs;
  readonly scanner: FileScanner;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly secrets: SecretsHold;
  readonly items: ItemHold;
  readonly activeMember: ActiveMemberReader;
  readonly figures: OtherFiguresReader | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with `intake/file-safety` the door to the tools
 *  (`registerOutsideTools`), and with `intake/withholding` what removes the use kept of a document expunged
 *  (`registerDocumentForgetter`); registers its consumers and the producers of `FILE_TOOLS_ITEMS`; provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, after
 *  `intake/file-safety`; the root names this package among the forgetters of `intake/withholding`.
 *
 *  `file-lists` keeps the lists of the web-reputation tools that are on current. `file-forward` sends the team's log
 *  tools the figures of each whole hour, by the names of the scanner's `CountKind`: file safety's own (`figuresOf`), a
 *  view or a copy counted each time it is made and never when it is looked at, and those of `OtherFiguresReader`; one
 *  that cannot be read is left out, never zero. An hour that could not be sent is tried again for as long as file
 *  safety keeps its figures, two days, and is then sent no more. No screen is given them. Each puts off what it takes
 *  up before it asks a tool for anything, writes what completes a piece of work last, waits for no answer past a bound,
 *  and asks nothing twice while an answer is owed. One with nothing to do wants no wake. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:nnpd3w — Web reputation is looked up without the address leaving the team
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startFileTools: (
  start: FileToolsStart,
) => Outcome<
  FileTools,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFileToolsImpl;

// ---- the team's tools ----

/** That an administrator was shown a tool's handling statement, as an opaque value to give back as they add it. It is
 *  of that statement alone. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
export type HandlingSeen = Branded<string, "HandlingSeen">;

/** One tool of the catalog that may be added: its maker and product, `null` for a generic one; what kinds of thing it
 *  does; what it is asked with, and the credentials it takes, by name; the regions it has; the most bytes it takes; how
 *  it handles what it is sent, every part its maker does not state as `not-stated`; the license a team needs; where its
 *  maker says all this; and the value to give back. */
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
export type ToolOffered = {
  readonly offered: OfferedToolId;
  readonly company: string | null;
  readonly product: string | null;
  readonly generic: boolean;
  readonly kinds: readonly ToolKind[];
  readonly settings: readonly AsData<Setting>[];
  readonly credentials: readonly CredentialName[];
  readonly regions: readonly string[];
  readonly maxBytes: number | null;
  readonly handling: AsData<Handling>;
  readonly license: LicenseCode;
  readonly sources: readonly string[];
  readonly seen: HandlingSeen;
};

/** The catalog, as the team's scanner holds it: the day its makers' statements were read; the tools offered; those
 *  refused, with why; and those held back until their makers say whether they share samples. A log tool is sent counts
 *  and no sample, so none is held back, and how its maker treats what it receives is shown as any tool's is. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
export type ToolCatalogShown = {
  readonly readOn: string;
  readonly offered: readonly ToolOffered[];
  readonly refused: readonly { readonly tool: RefusedToolId; readonly why: RefusedToolReason }[];
  readonly heldBack: readonly (HeldToolId | OfferedToolId)[];
};

/** Takes nothing, and answers the catalog. Admitted to an administrator's session. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
// canon:pe24m0 — Security
export const toolCatalog: Op<
  Record<never, never>,
  ToolCatalogShown,
  ArgumentsMalformed | NotASession | NotAnAdministrator | ScannerAbsent | ScannerUnreachable,
  "look"
> = toolCatalogImpl;

/** A tool the team added, never with a secret: its id; which tool; its region and server; how it handles what it is
 *  sent, as its maker or, for a generic one, the administrator states; whether it works on every file by itself,
 *  those of documents limited to projects left out where it is an outside company's (`ToolsAsked` of
 *  `intake/file-safety`); its budget of calls a calendar month; how many of them were made in this one for files the
 *  caller may see; whether the budget is spent, by whatever calls, so that it is used for nothing until the next; who
 *  added it and when; its last test; and whether it is used: `on`, only after a test it passed; `untested`;
 *  `test_failed`; `switched_off`, since it answered in another mode than the private one it requires;
 *  `handling_changed`, since the catalog's statement is no longer the one its administrator was shown; or
 *  `not_offered`, since the catalog now refuses it or holds it back. The last two are judged by the catalog of the
 *  scanner that answers, before anything is sent; a tool in either is sent nothing, and one whose statement changed
 *  is used again once it is removed and added under the new one. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:m3nb22 — A count is a disclosure
export type SecurityTool = {
  readonly tool: ToolId;
  readonly offered: OfferedToolId;
  readonly kinds: readonly ToolKind[];
  readonly region: string | null;
  readonly host: string | null;
  readonly handling: AsData<Handling>;
  readonly everyFile: boolean;
  readonly monthlyBudget: number;
  readonly usedThisMonth: number;
  readonly budgetSpent: boolean;
  readonly addedBy: Actor;
  readonly added: Instant;
  readonly tested: {
    readonly at: Instant;
    readonly outcome: TestPassed | TestFailed | ScannerAbsent | ScannerUnreachable;
    readonly status: number | null;
  } | null;
  readonly state: "untested" | "on" | "test_failed" | "switched_off" | "handling_changed" | "not_offered";
};

/** Takes nothing, and answers the team's tools, in the order they were added. Admitted to an administrator's
 *  session. */
// canon:pe24m0 — Security
export const securityTools: Op<
  Record<never, never>,
  readonly SecurityTool[],
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "look"
> = securityToolsImpl;

/** A tool's budget where none is chosen, and the least and most that may be: calls a calendar month. One that works
 *  on every file makes a call for each file each week, so its budget is to be chosen by how many the team holds. Only
 *  calls about a file or an address are counted. A tool's tests, the lists it is asked for, what a sandbox is asked
 *  of a file it was sent already and the hourly figures a tool is sent are not, so a budget set at the limit of a
 *  paid plan can overrun that plan: the screen that asks for the budget says so. */
export const MONTHLY_BUDGET: { readonly usual: 900; readonly least: 1; readonly most: 100_000 } = MONTHLY_BUDGETImpl;

/** Why a tool was not added. A code that ends in a name says which setting, credential or part of the statement it is
 *  about. */
export type ToolNotAdded =
  /** The catalog has no such tool. */
  | "tool_unlisted"
  /** The tool is refused by name, for the reason the catalog gives. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "tool_refused"
  /** The tool is held back. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "tool_held_back"
  /** The value given back is not of the statement the tool has now. */
  // canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
  | "handling_not_shown"
  /** The maker keeps the files it judges malicious, and that was not confirmed. */
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  | "keeping_not_confirmed"
  /** The administrator states that the generic tool shares samples. A log tool is not asked. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "shares_samples"
  /** The tool was to work on every file and is not on the organization's own servers. */
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  | "not_own_servers"
  | "region_unknown"
  | "host_missing"
  /** The address is no host, carries a user name or a password, is of a private network a public tool cannot be on, or
   *  names a port that cannot be called. */
  | "host_refused"
  | "budget_malformed"
  | "setting_unknown"
  | `setting_missing_${SettingName}`
  | `setting_malformed_${SettingName}`
  | `credential_missing_${CredentialName}`
  | `handling_missing_${"recipient" | "region" | "file_retention" | "result_retention" | "own_servers" | "sharing"}`;

/** No key is set to seal secrets under, so no credential is kept and no tool is added. */
export type SecretsUnready = "secrets_unready";

/** Takes a tool of the catalog, its region and server, its settings and credentials by the names the catalog gives, the
 *  value that says its handling was shown, whether its maker's keeping of malicious files is confirmed, whether it
 *  works on every file by itself, and its monthly budget, and adds it, answering it: it is used for nothing until it
 *  passes a test. A credential is sealed, is sent to that tool alone, and is never shown again. A generic tool's own
 *  handling is stated in its settings. Admitted to an administrator's session. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const addSecurityTool: Op<
  {
    readonly offered: string;
    readonly region: string | null;
    readonly host: string | null;
    readonly settings: Readonly<Record<string, JsonValue>>;
    readonly credentials: Readonly<Record<string, string>>;
    readonly seen: string;
    readonly keepingConfirmed: boolean;
    readonly everyFile: boolean;
    readonly monthlyBudget: number;
  },
  SecurityTool,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | ScannerAbsent
  | ScannerUnreachable
  | ToolNotAdded
  | SecretsUnready,
  "authored"
> = addSecurityToolImpl;

/** The team has no tool of that id. */
export type ToolUnknown = "tool_unknown";

/** Takes a tool, and tests it with its maker's own test, sending no file of the team's, answering the tool: one that
 *  passes is on, one that fails is not used. It is how a tool switched off is turned on again. One that is
 *  `handling_changed` or `not_offered` stays so, untested. Admitted to an administrator's session. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
export const testSecurityTool: Op<
  { readonly tool: string },
  SecurityTool,
  ArgumentsMalformed | NotASession | NotAnAdministrator | ToolUnknown,
  "authored"
> = testSecurityToolImpl;

/** Takes a tool, and removes it with its credentials: it is never called again. Its notes stay, and what it cleared
 *  stays cleared. A hold for what it found or warned of stands and ends as any other does (`releaseHold` of
 *  `intake/file-safety`): one that rests on warnings alone, by members or once the engine that warned finds the file
 *  clean, which it can only when the tool is added again. A setting is changed by removing the tool and adding it
 *  again. Admitted to an administrator's session. */
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
// canon:pe24m0 — Security
// canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
export const removeSecurityTool: Op<
  { readonly tool: string },
  { readonly removed: ToolId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | ToolUnknown,
  "authored"
> = removeSecurityToolImpl;

// ---- what members are told ----

/** What an item about a tool says: that it was switched off for answering in another mode than the private one it
 *  requires; that its handling statement changed, or the catalog offers it no longer, so that it is used for nothing;
 *  or that one that works on every file has spent its budget, so that it scans none until the next month. */
export type ToolTroubleCode = "switched_off" | "handling_changed" | "not_offered" | "budget_spent";

/** What an item about a copy left behind says: that the scanner could not delete it, and its random name. */
export type CopyLeftCode = "copy_left";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A Status item to the administrators for each tool in trouble, once for each time it came to be, and once a month
 *  for a budget. It is open while the trouble lasts, and offers `testSecurityTool` where that can end it, and
 *  `removeSecurityTool`.
 *
 *  A To-do to the administrators for each copy the scanner left in the organization's own storage and could not
 *  delete, since only a person with access to that storage can: it leaves by the general "resolve".
 *
 *  Neither names a file, a document or a member. */
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const FILE_TOOLS_ITEMS: readonly [ItemKind<ToolTroubleCode>, ItemKind<CopyLeftCode>] = FILE_TOOLS_ITEMSImpl;
