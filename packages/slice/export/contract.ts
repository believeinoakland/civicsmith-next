// The contract of `slice/export`: taking the whole record out, so that a team can leave. The holder of the root of
// trust begins an export, takes every declared table page by page, the markers of removed rows and the files the rows
// name, has its manifest made, checks the copy against it, takes again what the check finds torn, and completes it,
// which seals the manifest checked. Sender and receiver check a copy by the same pure functions, trusting nothing it
// says of itself. Every copy says which kind it is: a reduced one, without a source's records or the words that may name
// who gave something; or a complete one, which an administrator signed for and which holds both locked, in the parts
// that `intake/source-parts` makes. What does not travel is named, never left out in silence, and nothing is told of
// its rows but to the member who wrote them.
// Every export is logged as it begins, before a row leaves, where administrators read it. An export can also be rendered
// in open standards for events, people and money. Its own tables live in the head. Rebuilding the
// published record needs none of this: anyone does it from what was published.

// Rule: the states of a complete copy. One is taken at a time, from its signing to its end.
//
// | State | From | Then |
// |---|---|---|
// | signed | `askForCompleteCopy`: an administrator named the day by which passphrases are chosen, and signed | the operator begins the copy, `CHOOSING_DAYS_LEAST` or more before that day ends. Another signing takes its place; `withdrawCompleteCopy`, or the time running out, ends it |
// | choosing | `beginExport`, which has the parts asked for | members choose passphrases until the day has ended; nothing is to be taken yet |
// | making | the day has ended, or the parts are to be made again | the parts are made, unattended |
// | taking | the parts are made | all else is taken, then the parts; the manifest is made, and the copy checked |
// | completed | `completeExport`, which found the signer accepted still and the parts standing. Where the parts don't stand, it is making again, and nobody is told why | the parts are let go of here |
// | ended | `withdrawCompleteCopy`, the export's end, or a purge of the whole store | nobody chooses any more, and the parts are let go of; what was taken stays with whoever took it, and is no copy |
//
// The signer is held to twice, as the copy begins and as it is completed: they administer the team then, and the key
// they signed with is approved. Once it is completed, nothing changes what they signed.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { TeamCopyKind as KindOfCopy, PartsMade, SourceParts } from "@civicsmith/intake-source-parts";
import type { OwnerKeyReader } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { CustodyReader } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  AdministratorsOnly,
  CapturedFiles,
  Clock,
  ComponentVersion,
  ExportClass,
  Exported,
  ExportedTombstone,
  Exporter,
  FileStore,
  FilesUnavailable,
  HeadScope,
  HistoryEntry,
  IdFloor,
  ImportedFiles,
  LeavesLocked,
  NeverExported,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  PublishedFiles,
  Row,
  RowNames,
  RowsWithheld,
  Scope,
  TableName,
  TableReading,
  TableUnknown,
} from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { People } from "@civicsmith/substrate-people";
import type { Time } from "@civicsmith/substrate-time";
import { fromBase64 as fromBase64Impl, toBase64 as toBase64Impl } from "./src/base64.ts";
import { carriedAs as carriedAsImpl } from "./src/carried.ts";
import {
  BEGINNING_DAYS_LEAST as BEGINNING_DAYS_LEASTImpl,
  CHOOSING_DAYS_LEAST as CHOOSING_DAYS_LEASTImpl,
  CHOOSING_DAYS_MOST as CHOOSING_DAYS_MOSTImpl,
  EXPORT_DAYS as EXPORT_DAYSImpl,
  EXPORT_FORM as EXPORT_FORMImpl,
  EXPORT_ID as EXPORT_IDImpl,
  EXPORTED_FILES as EXPORTED_FILESImpl,
  FILE_RANGE_BYTES as FILE_RANGE_BYTESImpl,
  FILES_LISTED as FILES_LISTEDImpl,
  FINDINGS_MAX as FINDINGS_MAXImpl,
  LOG_PAGE as LOG_PAGEImpl,
  MANIFEST_DAYS as MANIFEST_DAYSImpl,
  NOTICES_MAX as NOTICES_MAXImpl,
  PAGE_BYTES as PAGE_BYTESImpl,
  PAGE_ROWS as PAGE_ROWSImpl,
  PART_ENTRIES as PART_ENTRIESImpl,
  REASON_MAX as REASON_MAXImpl,
  RENDERING_RECORDS as RENDERING_RECORDSImpl,
} from "./src/constants.ts";
import {
  askForCompleteCopy as askForCompleteCopyImpl,
  beginExport as beginExportImpl,
  completeCopyAsked as completeCopyAskedImpl,
  completeExport as completeExportImpl,
  EXPORT_PACKAGE as EXPORT_PACKAGEImpl,
  exportFiles as exportFilesImpl,
  exportLog as exportLogImpl,
  exportNotices as exportNoticesImpl,
  exportProgress as exportProgressImpl,
  leftOutNotices as leftOutNoticesImpl,
  makeManifest as makeManifestImpl,
  manifestPart as manifestPartImpl,
  takeFile as takeFileImpl,
  takeMarkers as takeMarkersImpl,
  takePage as takePageImpl,
  takeRendering as takeRenderingImpl,
  takeSourcePage as takeSourcePageImpl,
  withdrawCompleteCopy as withdrawCompleteCopyImpl,
} from "./src/declare.ts";
import {
  EXPORT_BEGUN as EXPORT_BEGUNImpl,
  EXPORT_ITEMS as EXPORT_ITEMSImpl,
  LEADS_LEFT_OUT as LEADS_LEFT_OUTImpl,
} from "./src/items.ts";
import { COPY_LACKS as COPY_LACKSImpl, lacksOf as lacksOfImpl } from "./src/lacks.ts";
import {
  readMarkers as readMarkersImpl,
  readPage as readPageImpl,
  readSourcePage as readSourcePageImpl,
} from "./src/page.ts";
import { RENDERING_FORMATS as RENDERING_FORMATSImpl } from "./src/render.ts";
import { namesOf as namesOfImpl } from "./src/said.ts";
import { isSignedFor as isSignedForImpl } from "./src/signed.ts";
import { startExport as startExportImpl } from "./src/start.ts";
import {
  readingsUnready as readingsUnreadyImpl,
  registerBeforeExport as registerBeforeExportImpl,
  registerLeftOut as registerLeftOutImpl,
  registerOwnerReadings as registerOwnerReadingsImpl,
  sourcesUnready as sourcesUnreadyImpl,
} from "./src/state.ts";
import { EXPORT_READINGS as EXPORT_READINGSImpl } from "./src/tables.ts";
import {
  countEntries as countEntriesImpl,
  isWholeHistory as isWholeHistoryImpl,
  kindOf as kindOfImpl,
  readManifest as readManifestImpl,
  readManifestPart as readManifestPartImpl,
  rowsInOrder as rowsInOrderImpl,
  verifyExport as verifyExportImpl,
} from "./src/verify.ts";

// ---- binding ----

/** An export's id kind: prefix `EXPT`, opaque. */
export const EXPORT_ID: IdKind<"EXPT"> = EXPORT_IDImpl;

/** An export's id. */
export type ExportId = Id<"EXPT">;

/** What export declares to the store and to ops: its name, the head scope, its tables, its id kind and its
 *  dependencies. Its log, with what administrators signed and withdrew, is append-only, exempt from purge and exported
 *  for administrators only; the tables it works
 *  from are never exported, and are named by an export as any such table is. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const EXPORT_PACKAGE: PackageDeclaration<HeadScope> = EXPORT_PACKAGEImpl;

/** What export's own rows name, for an export: no file, text or history. The composition root registers it as it does
 *  every other package's, and a checker gives it with the rest. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const EXPORT_READINGS: OwnerReadings = EXPORT_READINGSImpl;

/** Export's handle, held by the composition root alone. */
export type Exporting = Branded<object, "Exporting">;

/** What export is given at startup: its store handle and ops hold; the one reader of every declared table, which the
 *  composition root names it for (`nameExporter`); its hold on the catalog of items, bound with `EXPORT_ITEMS`; the
 *  team's captured and published files; the reader of the recorded producing team; the handles of the dimensions a
 *  rendering reads; the clock; and, for complete copies, the handle of
 *  `intake/source-parts`, the reader of who administers, whether a
 *  signing key is revoked, and the zone the team's days are read in, UTC's while it has none. */
export type ExportStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly exporter: Exporter;
  readonly items: ItemHold;
  readonly captured: FileStore;
  readonly published: FileStore;
  readonly imported: FileStore;
  readonly team: () => TeamSlug | null;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly people: People;
  readonly clock: Clock;
  readonly sourceParts: SourceParts;
  readonly custody: CustodyReader;
  readonly keys: Pick<OwnerKeyReader, "revoked">;
  readonly zone: () => string;
};

/** Takes what export is given, provides every op below, registers the producers of `EXPORT_ITEMS`, and returns the
 *  handle, or refuses as `provideOp` does. Called once, at startup. It lets go there of the parts of every complete
 *  copy begun in this Civicsmith that ended without a call, by its time or by a purge of the whole store, as each
 *  export that begins does too; and never of those of a copy put back here. */
export const startExport: (start: ExportStart) => Outcome<Exporting, OpNotOwned | OpNameTaken | DryRunMismatch> =
  startExportImpl;

// ---- what a row names, as its owner reads it ----

// The shapes an owner states its readings in are `kernel/store`'s, so that every package below can state its own.

/** That package's readings are already registered. */
export type ReadingsRegistered = "readings_registered";
/** The first export has begun, or a call has been served; registration is closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and a package's readings, which its owner's contract offers, and registers them. The composition
 *  root registers one for every package that declares a table. */
export const registerOwnerReadings: (
  exporting: Exporting,
  readings: OwnerReadings,
) => Outcome<true, ReadingsRegistered | SlotClosed> = registerOwnerReadingsImpl;

// ---- what is left out of what members wrote ----

/** What an export leaves out of what members wrote, by a code: leads their authors have shared with no project. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export type LeftOutCode = "private_leads";

/** What a package leaves out of every export though it is some member's own, as its owner's contract offers it: the
 *  owner; the code; the table, one of the owner's whose rows travel and are only added to, which settle what an export
 *  carries and what it leaves out; and the count of a member's left out, which takes the member and instants and returns, for each in
 *  their order, how much of theirs that table would have left out then. The export asks it for the caller alone. */
export type OwnerLeavesOut = {
  readonly owner: PackageName;
  readonly what: LeftOutCode;
  readonly table: string;
  readonly of: (member: Actor, at: readonly Instant[]) => readonly number[];
};

/** That owner's entry for that code is already registered. */
export type LeftOutRegistered = "left_out_registered";

/** Takes the handle and what a package leaves out, and registers it. The composition root registers one for every
 *  package whose contract offers one. No export begins while the package a `LeftOutCode` is of has tables here and has
 *  not registered it (`readingsUnready`), so that nothing is left out unsaid. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const registerLeftOut: (
  exporting: Exporting,
  leavesOut: OwnerLeavesOut,
) => Outcome<true, LeftOutRegistered | SlotClosed> = registerLeftOutImpl;

/** Takes the handle and work of a package that keeps, in rows that travel, what it otherwise reads of rows that do not,
 *  and registers it: it is run each time an export begins, before any page is taken. Where it throws, no export begins.
 *  The composition root registers one for every package whose contract offers one. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const registerBeforeExport: (exporting: Exporting, work: () => void) => Outcome<true, SlotClosed> =
  registerBeforeExportImpl;

/** Why a table's reading is not ready: its rows travel and no reading states it; or a reading is stated under that
 *  name, or something left out is settled by it (`OwnerLeavesOut`), and the owner declares no table of that name whose
 *  rows travel; or its owner leaves out something members wrote and has not registered it (`registerLeftOut`), said of
 *  each of its tables whose rows travel. */
export type ReadingFault = "unstated" | "undeclared" | "left_out_unregistered";

/** Takes the handle and returns every table whose reading is not ready, those of a package with no readings registered
 *  included. While any is, no export begins and none is completed, since a file its rows name would be left out in
 *  silence. The composition root's own test holds this empty. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const readingsUnready: (
  exporting: Exporting,
) => readonly { readonly owner: PackageName; readonly table: string; readonly fault: ReadingFault }[] =
  readingsUnreadyImpl;

/** Takes the handle and returns every table whose rows leave only locked and whose owner is not registered with
 *  `intake/source-parts` (`lockedOwners`). While any is, no complete copy is signed for, begun or completed, since its
 *  rows would stay out unsaid; a reduced one is. The composition root's own test holds this empty. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const sourcesUnready: (
  exporting: Exporting,
) => readonly { readonly owner: PackageName; readonly table: string }[] = sourcesUnreadyImpl;

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The reason is blank, longer than `REASON_MAX`, or begins with a web address, which nothing could cut here later. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type ReasonMalformed = "reason_malformed";
/** A table's reading is not ready (`readingsUnready`): for a page, that table's; otherwise any table's. */
export type ReadingsUnready = "readings_unready";
/** No export has that id. */
export type ExportUnknown = "export_unknown";
/** The export is past its end, or a purge of the whole store ended it, or an administrator withdrew the complete copy
 *  it was. What was taken stands; more needs a new one. A
 *  completed export's manifest ends later, `MANIFEST_DAYS` after it was sealed. */
export type ExportEnded = "export_ended";
/** Something is still to be taken, or to be taken again; `exportProgress` answers what. */
export type ExportIncomplete = "export_incomplete";
/** No manifest stands: none was made, or something taken since the last was made has dropped it. */
export type ManifestUnmade = "manifest_unmade";
/** The fingerprint given is not that of the manifest that stands. */
export type ManifestOther = "manifest_other";
/** The page asked for does not follow the last one taken, or is past the last. */
export type PageOutOfOrder = "page_out_of_order";
/** The export is completed, and what would be answered now is not what its manifest fingerprints: the record has
 *  changed since. A new export carries it as it stands. */
export type ChangedSince = "changed_since";
/** No row this export has taken names that file, or only rows of pages that no longer stand (`takeFile`). Answered
 *  alike whether or not the team holds it. */
export type FileUnnamed = "file_unnamed";
/** The offset is neither where the file is to be asked next nor the start of a range already taken. */
export type RangeOutOfOrder = "range_out_of_order";
/** The position is not one an earlier answer of the same op gave, for the same export and format where it takes
 *  them. */
export type PositionUnknown = "position_unknown";
/** The manifest has no part of that number. */
export type PartUnknown = "part_unknown";
/** The format is not one of `RENDERING_FORMATS`. */
export type FormatUnknown = "format_unknown";
/** A table that leaves only locked has no owner that locks it (`sourcesUnready`). */
export type SourcesUnready = "sources_unready";
/** No complete copy may be begun: none is signed for here, or the last was withdrawn, has lapsed, or has had its
 *  copy. */
export type AskingAbsent = "asking_absent";
/** Whoever signed for the complete copy doesn't administer the team now, or the key they signed with is not approved
 *  (rule: the states of a complete copy). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type SignerUnaccepted = "signer_unaccepted";
/** The making given is not the one that stands, it has no such part or page, or the parts were let go of. */
export type SourcePageUnknown = "source_page_unknown";
/** The caller does not administer. Answered alike whether or not an export was ever taken. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export type NotAnAdministrator = "not_an_administrator";

// ---- a complete copy, signed for ----
//
// Each op of this section admits an administrator's own signed-in session alone. What the operator does follows in the
// next.

/** The days, of 24 hours, that are left at least to choose passphrases as a complete copy begins. */
export const CHOOSING_DAYS_LEAST: 1 = CHOOSING_DAYS_LEASTImpl;
/** The days, of 24 hours, the operator has at least to begin a copy signed for: so the day named ends no sooner than
 *  these and `CHOOSING_DAYS_LEAST` after the signing. */
export const BEGINNING_DAYS_LEAST: 1 = BEGINNING_DAYS_LEASTImpl;
/** The days, of 24 hours, after which at the latest the day named ends, counted from the signing: so whenever the copy
 *  begins, four days or more of `EXPORT_DAYS` are left to take the parts in. */
export const CHOOSING_DAYS_MOST: 10 = CHOOSING_DAYS_MOSTImpl;

/** What a copy leaves out by its kind: who a source is and all that is held of them (`sources`); the words that
 *  members may read and that may name who gave something (`giver_words`); of a complete copy, instead of these two,
 *  whatever of either nobody who may see it locked in time (`sources_unlocked`), which is said of every one, whether or
 *  not anything did stay out; files still waiting in the inbox (`waiting_files`); the parts of an earlier copy that
 *  was put back here, opened or not (`earlier_parts`); and the copies that a litigation hold keeps locked
 *  (`held_copies`), which is said of every copy, hold or none, so that none tells whether one stands. A reduced copy
 *  leaves out which cover is whose too (`cover_names`), which a complete one holds locked, for administrators. And both
 *  leave out, whether or not there is any, what members wrote or set up that never leaves, for them to enter anew after
 *  a move: the ties they declared (`own_ties`), the contacts that documents state of people (`people_contacts`), their
 *  standing questions (`standing_questions`), their reminders (`reminders`) and the security tools connected
 *  (`security_tools`). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type LacksCode =
  | "sources"
  | "sources_unlocked"
  | "giver_words"
  | "cover_names"
  | "waiting_files"
  | "earlier_parts"
  | "held_copies"
  | "own_ties"
  | "people_contacts"
  | "standing_questions"
  | "reminders"
  | "security_tools";

/** What a copy of each kind leaves out when it is taken here, the one list of it. Whoever asks for a copy, and whoever
 *  signs for one, is told it before they do; a copy's manifest states it as it was then (`lacksOf`). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const COPY_LACKS: Readonly<Record<TeamCopyKind, readonly LacksCode[]>> = COPY_LACKSImpl;

/** What an administrator signed for one complete copy: the number of the asking, one more than the last this team's
 *  record holds; who signed, and when; the day they named, by which passphrases are chosen, and the instant that day
 *  ended or ends, in the team's zone as they signed; the reason they gave; and the key, with its signature in `NS_COPY`
 *  over exactly the text `copyStatement` of `found/signatures` makes of the team, the number, the signer, the day and
 *  the reason. That text holds neither instant and names no export, so the signature alone doesn't prove which copy it
 *  was given for: the team's log ties the two. It stands so in the log, the notice and the copy's manifest. The session
 *  that delivered it is kept beside it in the record. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type CopySigned = {
  readonly asking: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly day: string;
  readonly until: Instant;
  readonly reason: string;
  readonly key: SshPublicKey;
  readonly signature: string;
};

/** That a complete copy was withdrawn: when, by which administrator, and their reason. */
export type CopyWithdrawn = { readonly at: Instant; readonly by: Actor; readonly reason: string };

/** A complete copy signed for, as administrators read it: what was signed; whether the signer is accepted now (rule:
 *  the states of a complete copy); the last instant at which it may begin; its export, once it began; how it was
 *  withdrawn, or `null`; and how it stands: it `waits` to begin; `lapsed`, not begun in time; was `begun`, and is
 *  chosen for, made or taken; was `completed`, `withdrawn`, or `ended` before it was completed; or is from `elsewhere`:
 *  signed for before the record was put back here, which holds neither its completion nor its withdrawal, as of the
 *  very copy that was put back, so nothing of it is begun or withdrawn here. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type CopyAsking = {
  readonly signed: CopySigned;
  readonly accepted: boolean;
  readonly beginsBy: Instant;
  readonly export: ExportId | null;
  readonly withdrawn: CopyWithdrawn | null;
  readonly stands: "waits" | "lapsed" | "begun" | "completed" | "withdrawn" | "ended" | "elsewhere";
};

/** Takes nothing, and answers what an administrator needs to sign for a complete copy: the last one signed for, `null`
 *  where none was; the number the next has; the team, as the text signed names it; the first day and the last that may
 *  be named now; and what a copy of each kind leaves out (`COPY_LACKS`), which is said before anybody signs. Whether
 *  anybody chose a passphrase, or may see a source, is never told. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const completeCopyAsked: Op<
  Record<never, never>,
  {
    readonly last: CopyAsking | null;
    readonly next: number;
    readonly team: TeamSlug | null;
    readonly days: { readonly first: string; readonly last: string };
    readonly lacks: Readonly<Record<TeamCopyKind, readonly LacksCode[]>>;
  },
  NotAnAdministrator,
  "look"
> = completeCopyAskedImpl;

/** The number is not the one this act is for: to sign, the next one, since another administrator signed meanwhile; to
 *  withdraw, the last one signed for. */
export type AskingOther = "asking_other";
/** The day is no calendar day, or ends too soon (`BEGINNING_DAYS_LEAST`) or too late (`CHOOSING_DAYS_MOST`). */
export type DayUnsuitable = "day_unsuitable";
/** A complete copy is being taken here. Another is signed for once that one is completed, withdrawn or ended. */
export type CopyUnderway = "copy_underway";
/** The team that this record is of is not recorded yet (`recordTeam` of `kernel/instance`), so nothing can be signed
 *  for it. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type TeamUnrecorded = "team_unrecorded";
/** The signature is none, or is not by a key of the caller's that is approved, over exactly the text it is to be of. */
export type SignatureRefused = "signature_refused";
/** The complete copy was completed or withdrawn already, has lapsed or ended, or is from `elsewhere` (`CopyAsking`). */
export type AskingOver = "asking_over";

/** Takes the number of the asking, the day by which passphrases are chosen, a reason, and the caller's signature
 *  (`CopySigned`), and signs for one complete copy, which the operator may then begin; it serves for that one and no
 *  other. One signed for before and not begun gives way to it, and can't be begun any more; nor can one here that was
 *  signed for before the record was put back here. Nobody is told until the copy
 *  begins, but administrators, who see it by `completeCopyAsked`. The act is attested, and its effect cannot be taken
 *  back outside the record; it asks for no password, since the key confirms it. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const askForCompleteCopy: Op<
  { readonly asking: number; readonly day: string; readonly reason: string; readonly signature: string },
  CopyAsking,
  | ArgumentsMalformed
  | NotAnAdministrator
  | ReasonMalformed
  | SourcesUnready
  | TeamUnrecorded
  | CopyUnderway
  | AskingOther
  | DayUnsuitable
  | SignatureRefused,
  "authored"
> = askForCompleteCopyImpl;

/** Takes the number of the last asking and a reason, and withdraws that complete copy, whoever signed for it: one that
 *  waits can't be begun any more, and one being taken ends there, is never completed, and lets go of its parts. What
 *  was taken of it stays with whoever took it, every part sealed. The act is reasoned, no rung being assigned it. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const withdrawCompleteCopy: Op<
  { readonly asking: number; readonly reason: string },
  CopyAsking,
  ArgumentsMalformed | NotAnAdministrator | ReasonMalformed | AskingOther | AskingOver,
  "authored"
> = withdrawCompleteCopyImpl;

// ---- taking an export ----
//
// Every op of this section and of the next admits the operator's class alone: an administrator's session, and every
// other caller, is refused `class_refused` before any argument is read. Each is recorded as the operator's, and cannot
// say which person held the credential. An op that hands something over also writes down what it handed, so it is
// authored, as machinery, and answers it in its receipt.

/** The most characters a reason holds. */
export const REASON_MAX: 1000 = REASON_MAXImpl;
/** The days an export may be taken over, from its beginning. */
export const EXPORT_DAYS: 14 = EXPORT_DAYSImpl;
/** The days a sealed manifest and its parts may be asked for, from its sealing, though the export has ended. */
export const MANIFEST_DAYS: 14 = MANIFEST_DAYSImpl;
/** The most rows a page holds. */
export const PAGE_ROWS: 1000 = PAGE_ROWSImpl;
/** The most bytes of values a page holds, save a single larger row, which travels alone: 256 KiB. */
export const PAGE_BYTES: 262_144 = PAGE_BYTESImpl;
/** The most files one answer of `exportFiles` lists. */
export const FILES_LISTED: 1000 = FILES_LISTEDImpl;
/** The bytes of a file one call hands over, save its last: 4 MiB. */
export const FILE_RANGE_BYTES: 4_194_304 = FILE_RANGE_BYTESImpl;

/** A declared table as an export states it. Its rows are carried, marked with their class, in the shape the step of its
 *  migrations left them in; or it can be rebuilt, and
 *  carries only what it is rebuilt from; or no page carries its rows, and its class tells why, so that whoever reads
 *  the copy can tell what it lacks: they never leave; or they leave only locked, and a complete copy holds them in its
 *  parts, whatever of them was locked, and a reduced one lacks them. Nothing more is said of such a table, neither
 *  whether it holds any row nor whether one was removed. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type TableStated = { readonly scope: Scope; readonly owner: PackageName; readonly table: TableName } & (
  | {
      readonly carried: "rows";
      readonly class: Exported | AdministratorsOnly;
      readonly step: number;
      readonly key: readonly string[];
    }
  | {
      readonly carried: "rule";
      readonly class: Exported | AdministratorsOnly;
      readonly derivedFrom: readonly (TableName | PackageName)[];
    }
  | { readonly carried: "none"; readonly class: LeavesLocked | NeverExported }
);

/** Takes a table's class and what it is rebuilt from (empty for one that cannot be), as its declaration states both, and
 *  returns how an export carries it, with its class. It is the one place that says so: whoever states or expects a
 *  table asks it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const carriedAs: (declared: {
  readonly exportClass: ExportClass;
  readonly derivedFrom: readonly string[];
}) => Pick<TableStated, "carried" | "class"> = carriedAsImpl;

/** The kind of a team's copy: `complete`, which an administrator signs for and which holds a source's records, and
 *  the words that may name who gave something, locked; or `reduced`, which holds none of them. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type TeamCopyKind = KindOfCopy;

/** Takes a reason and the kind of copy, `reduced` where none is given, and begins an export: it writes the log's entry,
 *  which administrators are told of from this moment, before anything leaves, and answers the export, its kind, who
 *  signed for a complete one (`null` for a reduced), when it ends, and every table every scope
 *  declares, read afresh. Tables whose readings say `texts` or `wholes` come last, those saying `history` before them, and every
 *  other first, each in the order declared: taken so, what a row names is mostly read after it. The order is advice,
 *  and no other is refused. The record is not held still: a page is the rows as they stood when it was taken, a row
 *  added behind the reading is not in the export, and what that tears among files, texts and histories the check finds
 *  before the export is sealed. A row whose key changes while its table is read may be passed over, or carried under
 *  both keys: the table is then to be taken again (`moved` in `exportProgress`), at most twice, and where its rows
 *  still moved the manifest and every check say so (`unsettled`). Nor are two tables read at one moment: an act that
 *  writes in both may be in one page and not in the other, until the table written in since it was taken is taken again
 *  (`written` in `exportProgress`); what a copy promises of several tables, and what not, `ExportManifest` says (`apart`).
 *  The act is reasoned, no rung being assigned it, and its effect cannot be taken back
 *  outside the record.
 *
 *  A complete copy is the one last signed for (`askForCompleteCopy`), and is refused where none waits, or its signer is
 *  not accepted. As it begins its parts are asked for, and members who may see something that leaves locked are told,
 *  by `intake/source-parts` and nobody else. While it is under way, a complete copy asked for again answers the same
 *  export and the instant it ends, and begins nothing, so that an answer that was lost costs no signature; whether
 *  its signer is accepted still is judged as it is completed. What each kind leaves out is `COPY_LACKS`. */
// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const beginExport: Op<
  { readonly reason: string; readonly kind?: string },
  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly signed: CopySigned | null;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
  ArgumentsMalformed | ReasonMalformed | ReadingsUnready | SourcesUnready | AskingAbsent | SignerUnaccepted,
  "authored"
> = beginExportImpl;

/** A page of a table as the manifest lists it: where it belongs; its table's class, which marks every row of it; its
 *  number from 0; how many rows it holds, and how many of them their owner's reader could not read, so that what they
 *  name is not known; the size of its body in UTF-8 bytes; and its fingerprint, the SHA-256 of the body. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export type PageEntry = {
  readonly entry: "page";
  readonly scope: Scope;
  readonly owner: PackageName;
  readonly table: TableName;
  readonly class: Exported | AdministratorsOnly;
  readonly index: number;
  readonly rows: number;
  readonly unread: number;
  readonly size: number;
  readonly fingerprint: Sha256Hex;
};

/** A page of a scope's markers as the manifest lists it, as `PageEntry` lists one of rows. */
export type MarkersEntry = {
  readonly entry: "markers";
  readonly scope: Scope;
  readonly index: number;
  readonly markers: number;
  readonly size: number;
  readonly fingerprint: Sha256Hex;
};

/** A page handed over: its entry; its body, exactly the text the fingerprint is over, read by `readPage` or
 *  `readMarkers`; whether it is the last; and how many later pages already taken no longer follow it, and are to be
 *  taken again, since the table changed under a page taken twice. */
export type Taken<E extends PageEntry | MarkersEntry> = {
  readonly page: E;
  readonly body: string;
  readonly last: boolean;
  readonly dropped: number;
};

/** Takes an export, a table whose rows are carried and a page's number, and hands over that page, in the order of the
 *  table's key. Pages are taken from 0; one already taken may be asked again, and until the export is completed is read
 *  afresh and replaces what was written down of it. A table with no row has one page, empty, so an empty table is told
 *  from one not taken. A row removed by an expunging is not carried. A page that differs from the one taken before
 *  drops any manifest made, and a table may be taken again whole at any time until the export is completed, which mends
 *  what a check found torn. Where a row was removed or took another key between one page and another, the pages do not
 *  stand together, and `exportProgress` says after the last that the table is to be taken again (`moved`). */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const takePage: Op<
  {
    readonly export: string;
    readonly scope: string;
    readonly owner: string;
    readonly table: string;
    readonly index: number;
  },
  Taken<PageEntry>,
  | ArgumentsMalformed
  | ExportUnknown
  | ExportEnded
  | TableUnknown
  | RowsWithheld
  | ReadingsUnready
  | PageOutOfOrder
  | ChangedSince,
  "authored"
> = takePageImpl;

/** Takes an export, a scope and a page's number, and hands over that page of the scope's markers, one for each row
 *  an expunging removed: its table and key, the ground, by whom and when, and none of the removed content. A marker
 *  in a table whose rows no page carries is not carried, and neither the pages nor any answer tells of it.
 *  Taken as pages of rows are, a scope with no marker having one empty page; since markers are only added, those left
 *  after the last page was taken are had by asking that page again and those after it. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const takeMarkers: Op<
  { readonly export: string; readonly scope: string; readonly index: number },
  Taken<MarkersEntry>,
  ArgumentsMalformed | ExportUnknown | ExportEnded | PageOutOfOrder | ChangedSince,
  "authored"
> = takeMarkersImpl;

/** The file stores whose files travel: the captured, the published and those of other teams' cases this team imported,
 *  which each state in what they were held as. A file derived from a captured one is made again
 *  where the export goes, and no row names it. */
export type ExportedFiles = CapturedFiles | PublishedFiles | ImportedFiles;
/** Each of them, once. */
export const EXPORTED_FILES: readonly ExportedFiles[] = EXPORTED_FILESImpl;

/** Where a file's bytes were found when it was taken: held whole; held only in the parts the record states, which are
 *  files of the export themselves; or not held, though a row names it, which the export says rather than hides. */
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export type FileHolding = "whole" | "in_parts" | "absent";

/** A file as the manifest lists it: its store, its digest, its holding, and its size in bytes, or `null` when it is not
 *  held whole. */
export type FileEntry = {
  readonly entry: "file";
  readonly files: ExportedFiles;
  readonly sha256: Sha256Hex;
  readonly holding: FileHolding;
  readonly size: number | null;
};

/** A range of a file handed over: its holding; the bytes from the offset asked, in base64, empty unless it is held
 *  whole; and the offset to ask next, or `null` when none remains. */
export type FileRange = {
  readonly holding: FileHolding;
  readonly size: number | null;
  readonly bytes: string;
  readonly next: number | null;
};

/** Takes an export, a file by its store and digest, and an offset, and hands over the bytes from there, at most
 *  `FILE_RANGE_BYTES`. Only a file a carried row taken by this export names is answered: one named only by rows that no
 *  page carries does not travel, and one named only by tables that are `removed`, whose rows no longer travel,
 *  or that are to be taken again under another class or key, is not answered until a page taken anew names it, though
 *  `exportFiles` still lists it; once the export is completed, that is `changed_since`. Ranges are taken in order, and
 *  one already taken may be asked again. A file held in parts or not at all is taken by one call, at 0. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const takeFile: Op<
  { readonly export: string; readonly files: string; readonly sha256: string; readonly offset: number },
  FileRange,
  ArgumentsMalformed | ExportUnknown | ExportEnded | FileUnnamed | RangeOutOfOrder | FilesUnavailable | ChangedSince,
  "authored"
> = takeFileImpl;

/** Takes an export and a position (`null` for the start), and answers the files its rows taken so far name, at most
 *  `FILES_LISTED` at once, each with the offset to ask next, or `null` when it has been taken to its end; and each file
 *  handed over, in whole or in part, that no row taken names any more. That one is `removed`: what the copy holds of it
 *  is to be destroyed, no manifest made from then on lists it, and it is answered as unnamed if asked. A file whose
 *  naming row was removed is told so once the table that named it has been taken again to its last page. One told as
 *  removed and named again since is to be taken again from its start. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const exportFiles: Op<
  { readonly export: string; readonly after: string | null },
  {
    readonly files: readonly {
      readonly files: ExportedFiles;
      readonly sha256: Sha256Hex;
      readonly next: number | null;
      readonly removed: boolean;
    }[];
    readonly after: string | null;
  },
  ArgumentsMalformed | ExportUnknown | ExportEnded | PositionUnknown,
  "look"
> = exportFilesImpl;

/** A page of a complete copy's parts as the manifest lists it: its part and its number in it, each from 0; the size of
 *  the sealed page in bytes; and its fingerprint, the SHA-256 of them. Every page of every part is listed once, after
 *  all other entries, in the order of the parts and then of the pages, so none is told apart by where it stands. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type SourcePageEntry = {
  readonly entry: "source_page";
  readonly part: number;
  readonly page: number;
  readonly size: number;
  readonly fingerprint: Sha256Hex;
};

/** Takes a complete copy's export, the making of its parts that `exportProgress` answers, a part and a page, and hands
 *  over that page as it is sealed, its bytes in base64. Pages may be taken in any order, and one again, which is the
 *  same bytes, until the export is completed; the order advised is after everything else, since a page of a making that
 *  no longer stands is taken for nothing. An export of a reduced copy has none. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const takeSourcePage: Op<
  { readonly export: string; readonly making: number; readonly part: number; readonly page: number },
  { readonly page: SourcePageEntry; readonly body: string },
  ArgumentsMalformed | ExportUnknown | ExportEnded | SourcePageUnknown,
  "authored"
> = takeSourcePageImpl;

/** How far the parts of a complete copy are: members are `choosing` passphrases until the instant given; the parts are
 *  in the `making`, for the first time or again; or they are `made`: which making it is, how many parts it has and how
 *  many pages each, and how many of those pages were taken of this making; or the copy is `completed`, and nothing of
 *  them is to be taken any more. Where the making is another than the one taken before, all pages are taken again, and
 *  what was taken of the other is destroyed. That happens by chance too, and neither this nor any other answer says
 *  whether there was a reason. Nor does any say, of whatever copy, whether something its parts hold was expunged once
 *  it was completed: that is never told. */
// canon:m3nb22 — A count is a disclosure
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type SourcePartsProgress = { readonly until: Instant } & (
  | { readonly stands: "choosing" | "making" | "completed" }
  | {
      readonly stands: "made";
      readonly making: number;
      readonly parts: number;
      readonly pages: number;
      readonly taken: number;
    }
);

/** How far one table, or one scope's markers, has been taken: how many pages, and whether to the last. */
export type PartProgress = { readonly pages: number; readonly done: boolean };

/** Takes an export, and answers what has been taken and what remains, so that a broken connection is resumed where it
 *  stopped: its kind, every table whose rows are carried, every scope's markers, and how many files are named, how many of those
 *  are taken, and how many handed over are to be destroyed (`exportFiles`).
 *
 *  A table is `removed` when an expunging, or a purge of one bundle, has removed a row of it since its first page was
 *  taken: the pages taken are to be destroyed, and all taken again from 0. A scope's markers are `stale` when an
 *  expunging has left one that is carried since their last page was taken: the last page is to be asked again, and
 *  those after it. An expunging in a table whose rows no page carries shows in neither, nor in anything else here
 *  (`SourcePartsProgress`). After completion both still tell, until the export ends, that the copy's pages hold what
 *  the record no longer does; the sealed manifest stays as
 *  it is, and only a new export carries the record without it.
 *
 *  A table is `moved` when, by the last page taken, a row of it had been removed or had taken another key since
 *  another page was read, so that one may be in no page or in two: all are to be taken again from 0. It is asked at
 *  most twice of one table; one that still did not hold still is let stand, and the manifest says so (`unsettled`).
 *  One that is being taken again since it was `written` may be told so halfway: its next page is answered all the same,
 *  and the last page settles it.
 *
 *  A table is `written` when it was taken to its last page and something was written in it since a page of it was read,
 *  so that it may hold less of an act than another table does; or when that can't be told, of a page taken before
 *  exports kept it, or of a full-text table. Its pages are best asked again, from 0 to the last, once
 *  everything else is taken: one that is as it was changes nothing, and what those replaced named is taken as ever. It
 *  is asked at most twice of one table, whatever is written meanwhile, and never of a copy completed; none of it need
 *  be done, for a manifest is made without it and names the tables that lack it (`apart`). It is `false` where `removed`
 *  or `moved` says more.
 *
 *  `uncarried` lists each table of which pages were taken and whose rows travel no longer, since its class became one
 *  whose rows no page carries, or no package declares it: those pages are to be destroyed, and none is asked
 *  again. `renderings` lists each format rendered: one is `removed` when an expunging, or a purge of one bundle, has
 *  removed a row of any table that travels since its first part was last taken, whether or not that row was rendered;
 *  every part taken of it is to be destroyed, and all may be taken again from the first.
 *
 *  `sources` says how far the parts of a complete copy are, and is `null` for a reduced one. While passphrases are
 *  chosen nothing is worth taking, since work goes on for days. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:0c6kn6 — Purge
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const exportProgress: Op<
  { readonly export: string },
  {
    readonly kind: TeamCopyKind;
    readonly began: Instant;
    readonly ends: Instant;
    readonly completed: Instant | null;
    readonly tables: readonly (PartProgress & {
      readonly scope: Scope;
      readonly owner: PackageName;
      readonly table: TableName;
      readonly removed: boolean;
      readonly moved: boolean;
      readonly written: boolean;
    })[];
    readonly uncarried: readonly { readonly scope: Scope; readonly owner: PackageName; readonly table: TableName }[];
    readonly markers: readonly (PartProgress & { readonly scope: Scope; readonly stale: boolean })[];
    readonly files: { readonly named: number; readonly taken: number; readonly removed: number };
    readonly renderings: readonly { readonly format: RenderingFormat; readonly removed: boolean }[];
    readonly sources: SourcePartsProgress | null;
  },
  ArgumentsMalformed | ExportUnknown | ExportEnded,
  "look"
> = exportProgressImpl;

// ---- the manifest ----

/** The form of an export this package writes and reads. */
export const EXPORT_FORM: 1 = EXPORT_FORMImpl;
/** The most entries one part of a manifest holds. */
export const PART_ENTRIES: 1000 = PART_ENTRIESImpl;

/** An entry of a manifest: a page of rows, a page of markers, a file, or a page of a complete copy's parts. */
export type ManifestEntry = PageEntry | MarkersEntry | FileEntry | SourcePageEntry;

/** How much an export carries: the tables it states, and the pages (of rows and of markers), rows, markers and files it
 *  hands over, with how many of the rows their owners could not read and how many of the files were not held. Nothing
 *  of a table whose rows no page carries is counted but the table itself. How many pages the parts of a complete
 *  copy have, its manifest's `sources` says, and they are not counted here. */
export type ExportCounts = {
  readonly tables: number;
  readonly pages: number;
  readonly rows: number;
  readonly rowsUnread: number;
  readonly markers: number;
  readonly files: number;
  readonly filesAbsent: number;
};

/** What an export says it leaves out of what members wrote: by whose rule, and what. It is said of every export, so it
 *  tells neither whether the team held any nor how much. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export type LeftOut = { readonly owner: PackageName; readonly what: LeftOutCode };

/** The same as a manifest states it: a copy a later release took may state a code that is no `LeftOutCode` here. */
// canon:k0cnxx — A team can leave
export type LeftOutStated = { readonly owner: PackageName; readonly what: string };

/** An export's manifest: its form and id, its kind (`kindOf`), the producing team (`null` where none is recorded), the component that made
 *  it, when the export began and the manifest was made, every table declared when it was made, the tables whose rows
 *  moved while they were read each time they were taken, of which a row may be missing or carried twice (`unsettled`,
 *  which only a manifest made before exports said it lacks), the tables written in since they were taken, or
 *  of which that can't be told (`apart`, lacking in the same way), what it leaves out of
 *  what members wrote (`leftOut`, which only a manifest made before exports said it lacks), what it leaves out by its
 *  kind (`lacks`, read by `lacksOf`), the numbers from which a copy put back issues sequential ids, so that it issues
 *  none a second
 *  time (`exportIdFloors`), its counts, and its parts, each by its number of entries and its fingerprint. The parts
 *  list every page and file; the manifest fingerprints the parts, so its own fingerprint stands for the whole. A
 *  complete copy's manifest always has its `lacks`; and it, and no other, has what was `signed` for it, and its
 *  `sources`: the parts as they were made, with their making, the pages each has and their locks, whose pages are
 *  listed as `SourcePageEntry`.
 *
 *  Of several tables a copy promises this: all whose rows it carries, but those named in `unsettled` or `apart`, stand
 *  in it as they stood together at one moment, that of the manifest's making (`made`). So an act that wrote in none but
 *  those is in the copy whole or not at all; one done in several commits may be in it as it stood between two of them,
 *  as where it was stopped there. Of a table named it promises no more than of its own pages: an act that wrote in it
 *  too may be in the copy in part, and whoever puts it back looks at that table. Nothing is promised of how what a
 *  complete copy's parts hold stands to the rest, since they are made at a moment of their own. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:m86wyg — A write names the version of the component that produced it
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type ExportManifest = {
  readonly form: typeof EXPORT_FORM;
  readonly export: ExportId;
  readonly kind?: TeamCopyKind;
  readonly team: TeamSlug | null;
  readonly producedBy: ComponentVersion;
  readonly began: Instant;
  readonly made: Instant;
  readonly tables: readonly TableStated[];
  readonly unsettled?: readonly Pick<TableStated, "scope" | "owner" | "table">[];
  readonly apart?: readonly Pick<TableStated, "scope" | "owner" | "table">[];
  readonly leftOut?: readonly LeftOutStated[];
  readonly lacks?: readonly string[];
  readonly signed?: CopySigned;
  readonly sources?: PartsMade;
  readonly ids: readonly IdFloor[];
  readonly counts: ExportCounts;
  readonly parts: readonly { readonly entries: number; readonly fingerprint: Sha256Hex }[];
};

/** Takes a manifest, and returns the kind of its copy: a manifest made before exports said it states none, and its copy
 *  is `reduced`. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const kindOf: (manifest: Pick<ExportManifest, "kind">) => TeamCopyKind = kindOfImpl;

/** Takes a manifest, and returns what its copy leaves out by its kind, as the copy states it: codes of `LacksCode`, or
 *  one a later release adds. One that states nothing is a reduced one's, made before copies stated it, and leaves out
 *  what `COPY_LACKS` says of those. Which tables' rows no page carries, and why, the class of each table stated
 *  tells. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const lacksOf: (manifest: Pick<ExportManifest, "lacks">) => readonly string[] = lacksOfImpl;

/** Takes an export of which everything has been taken, makes its manifest from what was handed over, and answers it
 *  with its fingerprint, the SHA-256 of its canonical JSON, so that the copy is checked with `verifyExport` while
 *  anything in it can still be taken again. A table that is `removed` or `moved`, markers that are `stale`, and a table declared
 *  since the export began are still to be taken, and so is every page of a complete copy's parts, of the making that
 *  `exportProgress` answers. Whatever is taken afterwards that differs drops the manifest, and
 *  another is made; asked again with nothing changed, or once the export is completed, it answers the same one. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const makeManifest: Op<
  { readonly export: string },
  { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex },
  ArgumentsMalformed | ExportUnknown | ExportEnded | ReadingsUnready | ExportIncomplete,
  "authored"
> = makeManifestImpl;

/** Takes an export and the fingerprint of the manifest that stands, seals exactly that manifest, writes its fingerprint
 *  and its counts in the log, and answers when. Something removed, left or declared since it was made, as
 *  `makeManifest` says, is still to be taken first. Nothing is taken anew after this. Completing again answers the
 *  same, until the sealed manifest ends. It cannot know whether the copy was checked, and does not say it was.
 *
 *  A complete copy is completed only while its signer is accepted (rule: the states of a complete copy). Last of all,
 *  once nothing else stands in the way, it settles whether the parts taken stand: where they don't, the manifest is
 *  dropped, the parts are to be taken again, and it is refused as anything still to be taken is. So a copy completed
 *  holds nothing in its parts that had been expunged, or cleared by a purge, by then. Once it is sealed its parts are
 *  let go of. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const completeExport: Op<
  { readonly export: string; readonly fingerprint: string },
  { readonly completed: Instant; readonly fingerprint: Sha256Hex },
  | ArgumentsMalformed
  | ExportUnknown
  | ExportEnded
  | ReadingsUnready
  | SourcesUnready
  | SignerUnaccepted
  | ExportIncomplete
  | ManifestUnmade
  | ManifestOther,
  "authored"
> = completeExportImpl;

/** Takes an export and a part's number, from 0, and answers that part of the manifest that stands, exactly the text its
 *  fingerprint is over: the canonical JSON of its list of `ManifestEntry`. A sealed manifest's parts, and the manifest
 *  from `makeManifest`, are answered for `MANIFEST_DAYS` after it was sealed, though the export has ended. */
export const manifestPart: Op<
  { readonly export: string; readonly part: number },
  { readonly part: number; readonly body: string },
  ArgumentsMalformed | ExportUnknown | ExportEnded | ManifestUnmade | PartUnknown,
  "look"
> = manifestPartImpl;

// ---- the log, and what administrators are told ----

/** One export, as administrators read it: its id, its kind, when it began and ends, the operator it is recorded as, and the
 *  reason given; what was signed for a complete copy, and how it was withdrawn, each `null` where there is none;
 *  what has left so far, a page of the parts counted once however often it was taken, whether or not it was completed,
 *  with when anything last left; the formats
 *  it was rendered in; and, once completed, when, with its manifest's counts and its fingerprint, by which a copy is
 *  known to be that one. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type ExportLogEntry = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
  readonly began: Instant;
  readonly ends: Instant;
  readonly by: Actor;
  readonly reason: string;
  readonly signed: CopySigned | null;
  readonly withdrawn: CopyWithdrawn | null;
  readonly taken: {
    readonly rows: number;
    readonly markers: number;
    readonly files: number;
    readonly sourcePages: number;
    readonly lastAt: Instant | null;
  };
  readonly rendered: readonly RenderingFormat[];
  readonly completed: {
    readonly at: Instant;
    readonly fingerprint: Sha256Hex;
    readonly counts: ExportCounts;
  } | null;
};

/** The most exports one page of the log holds. */
export const LOG_PAGE: 200 = LOG_PAGEImpl;

/** Takes a position (`null` for the newest), and answers the log, newest first, at most `LOG_PAGE` a page, with
 *  the position to read the next after, or `null` at its start. Nothing is ever removed from it, by purge or otherwise.
 *  Admitted to an administrator's session alone. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const exportLog: Op<
  { readonly after: string | null },
  { readonly entries: readonly ExportLogEntry[]; readonly after: string | null },
  ArgumentsMalformed | NotAnAdministrator | PositionUnknown,
  "look"
> = exportLogImpl;

/** The most exports the notice holds. */
// canon:ztvy8h — The export notice is bounded to the newest entries
export const NOTICES_MAX: 200 = NOTICES_MAXImpl;

/** Takes nothing, and answers the notice every administrator's queue shows: the newest exports, newest first, one from
 *  the moment it begins; the bound; and whether the log holds more. Admitted to an administrator's session alone. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:ztvy8h — The export notice is bounded to the newest entries
export const exportNotices: Op<
  Record<never, never>,
  { readonly notices: readonly ExportLogEntry[]; readonly bound: typeof NOTICES_MAX; readonly more: boolean },
  NotAnAdministrator,
  "look"
> = exportNoticesImpl;

// ---- what a member is told ----

/** One export that left out something of the caller's, as they are told: its id, when it began and when it ends; and
 *  what it left out of theirs, with how much, and when what it carries was settled: the instant the last page of the
 *  table that settles it was read. That is `null` until the table is taken to its end, and again while it is to be taken
 *  again: what is counted then is what would be left out now, or was when the export ended, and what the caller shares
 *  meanwhile still leaves. What they share at the very instant it is settled may be counted and leave all the same.
 *  Neither the operator's reason nor anything of another member's is told. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export type LeftOutNotice = {
  readonly export: ExportId;
  readonly began: Instant;
  readonly ends: Instant;
  readonly leftOut: readonly (LeftOut & { readonly count: number; readonly settled: Instant | null })[];
};

/** Takes nothing, and answers the caller the exports that left out something they wrote, newest first, each from the
 *  moment it begins, at most `NOTICES_MAX`; and whether there are more of those. A member nothing was left out of is
 *  answered with none, whether or not an export was taken. Exports taken from an earlier copy of the record, before it
 *  was put back here, are not among them. The queue shows each as an item (`LEADS_LEFT_OUT`). Admits a member's own
 *  session, whether or not they administer. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const leftOutNotices: Op<
  Record<never, never>,
  { readonly notices: readonly LeftOutNotice[]; readonly bound: typeof NOTICES_MAX; readonly more: boolean },
  never,
  "look"
> = leftOutNoticesImpl;

// ---- the items a queue shows ----

/** What an item about an export begun says. Its summary tells the kind of the copy (`complete_begun` or
 *  `reduced_begun`); its detail, the reason given and that the newest exports alone are told of (`reason_given`), or
 *  that besides there are older ones (`reason_given_older_ones`). Of a complete copy the summary says who signed for
 *  it, and, as of each one alike, that something of a source, or of the words that may name who gave something, may stay
 *  out of it and that files waiting in the inbox do.
 *  Each comes with the values `copy` (the kind), `began`,
 *  `by` (the operator it is recorded as), `signer` (`null` for a reduced copy), `reason`, `bound` (`NOTICES_MAX`) and
 *  `more`. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type ExportBegunCode = "complete_begun" | "reduced_begun" | "reason_given" | "reason_given_older_ones";

/** An export was begun: a Noticed item of the team's installation, one an export, keyed by its id, from the moment it
 *  begins, told to the administrators and answered to them alone; the newest `NOTICES_MAX`, as `exportNotices` answers
 *  them. Those the log brought with it when a copy was put back are among them, the one that copy came from too. It
 *  offers `exportLog`, which holds them all. No project sets it aside. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:ztvy8h — The export notice is bounded to the newest entries
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const EXPORT_BEGUN: ItemKind<ExportBegunCode> = EXPORT_BEGUNImpl;

/** What an item about private leads left out says. Its summary tells that an export leaves out so many of the member's
 *  as things stand (`being_left_out`), which holds while the export may still be taken and what it carries of leads is
 *  not settled, so that one shared meanwhile still leaves; or that it left them out (`left_out`). Its detail tells that
 *  the newest exports alone are told of (`newest_told`), or that besides there are older ones that left out theirs
 *  (`newest_told_older_ones`). Each comes with the values `began`, `count`, `bound` (`NOTICES_MAX`) and `more`. */
export type LeadsLeftOutCode = "being_left_out" | "left_out" | "newest_told" | "newest_told_older_ones";

/** An export left out private leads of a member's: a Noticed item of the team's installation, one an export, keyed by its
 *  id, told and answered to that member alone, as `leftOutNotices` answers them. It tells neither the operator's reason
 *  nor anything of another member's, and a member nothing was left out of is answered no item. No project sets it aside. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const LEADS_LEFT_OUT: ItemKind<LeadsLeftOutCode> = LEADS_LEFT_OUTImpl;

/** Export's kinds of item, which the composition root binds to the catalog. */
export const EXPORT_ITEMS: readonly [ItemKind<ExportBegunCode>, ItemKind<LeadsLeftOutCode>] = EXPORT_ITEMSImpl;

// ---- checking a copy ----
//
// Pure: no store, no call and no clock, so that the program that takes an export, a receiving copy and a stranger's
// machine check alike.

/** The body is not the canonical text of a page in this form. */
export type PageMalformed = "page_malformed";
/** The body's bytes are not those the fingerprint, or the size, is of. */
export type PageAltered = "page_altered";
/** The body is of another export, scope, table, class or number than its entry, or holds another number of rows or
 *  markers. */
export type PageMisplaced = "page_misplaced";

/** Takes an export's id, a page's entry and its body, and returns the rows with the class that marks every one, or
 *  refuses. The body is the canonical JSON of `{ class, export, index, owner, rows, scope, table }`, so it verifies
 *  nowhere but in its place, and a page held alone still says whom its rows are for.
 *
 *  A row's value is written by its JavaScript type: null, a string and a finite number as themselves, save negative
 *  zero, as `{ "real": "-0" }`; an infinity, as `{ "real": "inf" }` or `{ "real": "-inf" }`; a bigint, as
 *  `{ "integer": text }`; and bytes, as `{ "bytes": base64 }`. Each is read back as the value the store's reader
 *  gave, which gives every number, whole or not, as a JavaScript number: where a table holds an integer past the safe
 *  integers, that is the nearest one. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const readPage: (
  of: ExportId,
  entry: PageEntry,
  body: string,
) => Outcome<
  { readonly class: Exported | AdministratorsOnly; readonly rows: readonly Row[] },
  PageMalformed | PageAltered | PageMisplaced
> = readPageImpl;

/** Takes an export's id, a page of markers' entry and its body, the canonical JSON of
 *  `{ export, index, markers, scope }`, and returns the markers, or refuses. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const readMarkers: (
  of: ExportId,
  entry: MarkersEntry,
  body: string,
) => Outcome<readonly ExportedTombstone[], PageMalformed | PageAltered | PageMisplaced> = readMarkersImpl;

/** Takes bytes, and returns them as the base64 a page and a file's range are written in: padded, on one line. */
export const toBase64: (bytes: Uint8Array) => string = toBase64Impl;

/** Takes a text, and returns the bytes it spells exactly as `toBase64` writes them, or `null` where it is no such
 *  text. */
export const fromBase64: (text: string) => Uint8Array | null = fromBase64Impl;

/** The bytes are not those a page of a complete copy's parts is listed with, or not as many. */
export type SourcePageAltered = "source_page_altered";

/** Takes the entry of a page of the parts and the page in base64, and returns its bytes, sealed still, or refuses. What
 *  is in it nobody here can tell. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const readSourcePage: (entry: SourcePageEntry, body: string) => Outcome<Uint8Array, SourcePageAltered> =
  readSourcePageImpl;

/** The copy does not hold it. */
export type CopyLacks = "copy_lacks";
/** The copy could not be read just now, so whether it holds it is not known. */
export type CopyUnreadable = "copy_unreadable";

/** A copy as whoever checks it holds it. Nothing it answers is trusted. A read that fails answers `copy_unreadable`,
 *  never `copy_lacks`. */
export interface ExportCopy {
  /** The manifest, as read. */
  manifest(): Promise<Outcome<unknown, CopyLacks | CopyUnreadable>>;
  /** The body of the manifest's part of that number. */
  part(index: number): Promise<Outcome<string, CopyLacks | CopyUnreadable>>;
  /** The body of the page an entry lists. */
  page(entry: PageEntry | MarkersEntry): Promise<Outcome<string, CopyLacks | CopyUnreadable>>;
  /** The bytes of a page of a complete copy's parts, sealed, of the making its manifest states. */
  sourcePage(making: number, entry: SourcePageEntry): Promise<Outcome<Uint8Array, CopyLacks | CopyUnreadable>>;
  /** The bytes of a file from an offset, as many as the copy chooses to give at once, and none only at the file's end;
   *  so that no file is held whole in memory. */
  file(
    files: ExportedFiles,
    sha256: Sha256Hex,
    offset: number,
  ): Promise<Outcome<Uint8Array, CopyLacks | CopyUnreadable>>;
}

/** What a check finds wrong with a copy. */
export type CheckCode =
  | ManifestMalformed
  | FormUnknown
  | KindUnread
  | ManifestAltered
  | PartFault
  | PageMissing
  | PageMalformed
  | PageAltered
  | PageMisplaced
  | WithheldCarried
  | TableUnstated
  | TableMisstated
  | TableUnread
  | CountsDiffer
  | RowUnreadable
  | RowMisplaced
  | FileUnlisted
  | FileStray
  | FileMissing
  | FileAltered
  | TextMissing
  | TextAltered
  | HistoryBroken
  | SignatureFault
  | SourcesMisstated
  | SourcePageMissing
  | SourcePageAltered;

/** The manifest is missing, or is not one; or it says it is a complete copy's and lacks `signed`, `sources` or `lacks`,
 *  or has a lock that is none; or it is a reduced one's, or says no kind, and has `signed` or `sources`. */
export type ManifestMalformed = "manifest_malformed";
/** The manifest is of a form this copy of Civicsmith does not read. */
export type FormUnknown = "form_unknown";
/** The manifest names a kind of copy that this Civicsmith does not know, as one of a later release. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type KindUnread = "kind_unread";
/** The manifest is not the one the fingerprint given is of. */
export type ManifestAltered = "manifest_altered";
/** A part of the manifest is missing, malformed, or not of its fingerprint or number of entries. */
export type PartFault = "part_fault";
/** A page the manifest lists is not in the copy, or a table whose rows are carried, or a scope's markers, is listed
 *  with a page missing from its sequence, or with none. */
export type PageMissing = "page_missing";
/** The manifest lists a page of a table whose rows no page may carry: by what the manifest says, or by what the
 *  checker expects, whatever the manifest says; or of one it does not state at all; or a marker stands in such a
 *  table. */
export type WithheldCarried = "withheld_carried";
/** A table the checker expects is not stated by the manifest. */
export type TableUnstated = "table_unstated";
/** The manifest states a table as carried otherwise, or of another class, than the checker expects; or lists a page of
 *  it under another class than it states. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type TableMisstated = "table_misstated";
/** The checker holds no reading for a carried table, so what its rows name was not followed. */
export type TableUnread = "table_unread";
/** A count the manifest states is not the count of what it lists; or a page's entry states another number of rows
 *  unread (`item` being `unread`) than the checker's own reading could not read. */
export type CountsDiffer = "counts_differ";
/** A row's owner cannot read it. */
export type RowUnreadable = "row_unreadable";
/** A row's key comes earlier than that of the row before it, in the order of the key its table states; or it is that
 *  same row again; or it lacks a column of the key. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export type RowMisplaced = "row_misplaced";
/** A row names a file the manifest does not list. */
export type FileUnlisted = "file_unlisted";
/** The manifest lists a file no row of the copy names, as one only a withheld row names would be. Found only where
 *  every row was read. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type FileStray = "file_stray";
/** The manifest says a file was handed over, or is held in parts, and the copy lacks its bytes or a part. */
export type FileMissing = "file_missing";
/** A file's bytes, or its parts' in order, are not those its digest is of, or not of the size the manifest gives. */
export type FileAltered = "file_altered";
/** A row names a text no row holds, and no marker accounts for it. */
export type TextMissing = "text_missing";
/** A text a row holds is not the one its digest is of. */
export type TextAltered = "text_altered";
/** An item's history has a gap, two entries in one place, an entry over one it does not hold or a later one, a first
 *  entry over another, or stands at an entry it does not hold, and no marker accounts for it. */
export type HistoryBroken = "history_broken";
/** What was signed for a complete copy is not by the key stated, over the text that the copy's own team, number,
 *  signer, day and reason make. The instants beside them are not signed, and nor is which copy it was for, so neither
 *  is found here (`signer_unknown`). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type SignatureFault = "signature_fault";
/** The pages of the parts are not listed as `sources` states them: one is listed that has no place there, or twice, or
 *  out of its order; one part is longer than another; or a reduced copy lists any. */
export type SourcesMisstated = "sources_misstated";
/** A page of the parts is not listed, or is listed and not in the copy. */
export type SourcePageMissing = "source_page_missing";

/** What a check found that is no fault of the copy: a file the sender says it did not hold, though a row names it; a
 *  file whose bytes are its digest's and not of the size a row states; a table the manifest states and the checker
 *  does not expect, as one of a later version, so that whether it should carry rows was not checked; or a table the
 *  manifest says did not hold still while it was read (`unsettled`), so that a row of it may be missing or there twice;
 *  or one the manifest says was, or may have been, written in after it was read (`apart`), so that an act that wrote in it and in others
 *  may be in the copy in part. */
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type RemarkCode = "absent_at_source" | "size_misstated" | "table_unexpected" | "table_unsettled" | "table_apart";

/** What a check could not check, for want of what it was given: whether this is the copy the team took, unaltered
 *  since, with no fingerprint; or whether every table is stated, and as it should be, with no tables expected. And of a
 *  complete copy: whether the key that signed was an administrator's, and whether it was this copy they signed for
 *  (`signer_unknown`), with no fingerprint, since the copy itself brings the list of the team's keys, the text signed
 *  names no copy, and only the log that states the fingerprint tells both; whether the key stated signed it
 *  (`signature_unjudged`), where the machine that checks can't check a signature by such a key, which is no fault of
 *  the copy; and, always, what its parts hold, whose they are, and whether anything stayed out of them
 *  (`parts_sealed`). And of any copy made before copies said which tables were written in while it was taken: whether an
 *  act is in it in part (`moment_unstated`). */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type UncheckedCode =
  | "fingerprint_unknown"
  | "tables_unknown"
  | "signer_unknown"
  | "signature_unjudged"
  | "parts_sealed"
  | "moment_unstated";

/** Where a finding or a remark lies: whichever of these it has. */
export type CheckPlace = {
  readonly scope?: Scope;
  readonly owner?: string;
  readonly table?: string;
  readonly index?: number;
  readonly part?: number;
  readonly page?: number;
  readonly files?: ExportedFiles;
  readonly sha256?: string;
  readonly item?: string;
};

/** How many a check lists of its findings, and of its remarks: the first 1,000 of each. */
export const FINDINGS_MAX: 1000 = FINDINGS_MAXImpl;

/** What a check lists under codes of one kind, each with where it lies, at most `FINDINGS_MAX`; and how many there were
 *  in all, those listed included. */
export type CheckListed<C extends CheckCode | RemarkCode> = {
  readonly listed: readonly { readonly code: C; readonly at: CheckPlace }[];
  readonly total: number;
};

/** What a check answers: the copy is verified; or everything handed over is, with remarks; or it is not verified, with
 *  what was found. Whichever it is, it says what was not checked, which is empty only for a check of a reduced copy
 *  that says which tables were written in meanwhile, and that was given everything, and
 *  carries every remark. The fingerprint is the one the checker derived from the manifest, `null` where none could be
 *  read. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export type ExportVerdict = {
  readonly fingerprint: Sha256Hex | null;
  readonly unchecked: readonly UncheckedCode[];
  readonly remarks: CheckListed<RemarkCode>;
} & (
  | { readonly verdict: "verified" | "verified_with_remarks"; readonly counts: ExportCounts }
  | { readonly verdict: "not_verified"; readonly findings: CheckListed<CheckCode> }
);

/** A table as a checker expects it stated: where it belongs, how it is carried, and its class. A `TableStated` is
 *  one. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type TableExpected = { readonly scope: Scope; readonly owner: PackageName; readonly table: string } & Pick<
  TableStated,
  "carried" | "class"
>;

/** What a check is given: the copy; the readings of the packages whose tables it carries, and every table expected,
 *  both from the checker's own Civicsmith and never from the copy or its sender, the tables `null` when they are not
 *  known; and the fingerprint the copy's manifest should have, as the log states it, or as `makeManifest` answered it
 *  before sealing, or `null` when it is not known. */
export type CheckGiven = {
  readonly copy: ExportCopy;
  readonly readings: readonly OwnerReadings[];
  readonly expects: readonly TableExpected[] | null;
  readonly fingerprint: Sha256Hex | null;
};

/** Checks a copy whole, trusting nothing it asserts: re-derives the fingerprint of the manifest, of each part and page
 *  and of each file from its bytes; checks that the copy is of a kind read here, that every table is stated as
 *  expected, that its pages run without a gap and that no row travels of a table that carries none; holds each table's rows to the order of the key it states; reads
 *  every row by its owner's reader, and follows what it names to the bytes and to each item's history, a marker
 *  standing for a row removed; and finds every file no row names. Of a complete copy it checks the signature too, and
 *  that every page of the parts is there, as many as stated, each of its fingerprint and all parts of one length; what
 *  is in them it says it could not check. It writes nothing, and never throws for what a copy
 *  holds. It gives no verdict while a read of the copy fails, and is then run again. The memory it takes grows with the
 *  number of files, texts, markers and history entries, never with their size. It is run by the sender over what it
 *  took, before the export is completed, when a table it finds torn can still be taken again; and by the receiver. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const verifyExport: (given: CheckGiven) => Promise<Outcome<ExportVerdict, CopyUnreadable>> = verifyExportImpl;

// ---- the parts of a check ----
//
// What `verifyExport` judges by, for a receiver that takes a copy in piece by piece and cannot hold what a whole check
// keeps in memory. Pure, as it is.

/** Takes a value from outside, and returns it as a manifest with the fingerprint derived from it, or refuses it; one of
 *  a form or a kind not read here is refused with its fingerprint. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const readManifest: (
  value: unknown,
) => Outcome<
  { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex },
  ManifestMalformed | FormUnknown | KindUnread,
  { readonly fingerprint?: Sha256Hex }
> = readManifestImpl;

/** Takes a manifest, a part's number and its body, and returns the entries it lists, or refuses a body that is not the
 *  one the manifest fingerprints. */
export const readManifestPart: (
  manifest: ExportManifest,
  part: number,
  body: unknown,
) => Outcome<readonly ManifestEntry[], PartFault> = readManifestPartImpl;

/** Takes a complete copy's manifest, and returns whether what it says was signed is signed by the key it states
 *  (`SignatureFault` where not), or `null` where this machine can't check a signature by such a key
 *  (`signature_unjudged` of `UncheckedCode`). Whose key that is, and whether it was this copy they signed for, it
 *  can't tell. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const isSignedFor: (manifest: Pick<ExportManifest, "team" | "signed">) => Promise<boolean | null> =
  isSignedForImpl;

/** Takes entries, and returns how much they list, the pages of a complete copy's parts passed over. */
export const countEntries: (entries: Iterable<ManifestEntry>) => Omit<ExportCounts, "tables"> = countEntriesImpl;

/** Takes the key a table states, a page's rows and what the page before it answered as `last` (`null` for the first),
 *  and returns how many of the rows are `row_misplaced`, and the mark of the last row for the page after. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const rowsInOrder: (
  key: readonly string[],
  rows: readonly Row[],
  after: string | null,
) => { readonly misplaced: number; readonly last: string | null } = rowsInOrderImpl;

/** Takes a table's reading, a row and its scope, and returns what the row says, or `null` where its owner cannot read
 *  it. Never throws. */
export const namesOf: (reading: TableReading, row: Row, scope: Scope) => RowNames | null = namesOfImpl;

/** Takes the entries of one item's history and those it is said to stand at, and returns whether they are whole: not
 *  `history_broken`. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const isWholeHistory: (
  entries: readonly Pick<HistoryEntry, "entry" | "place" | "base">[],
  standsAt: readonly string[],
) => boolean = isWholeHistoryImpl;

// ---- renderings in open standards ----

/** A format an export is rendered in: events, as FollowTheMoney or an object-centric event log; people and
 *  organizations, as Popolo or FollowTheMoney; money, as FollowTheMoney, open contracting releases or a fiscal data
 *  package. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:7bexns — Structure and people are exported in Popolo and in FollowTheMoney
export type RenderingFormat =
  "ftm_events" | "ocel" | "popolo" | "ftm_people" | "ftm_money" | "ocds" | "fiscal_data_package";

/** Each format's subject, and the standard and version it follows, by the standard's own name. */
export const RENDERING_FORMATS: Readonly<
  Record<
    RenderingFormat,
    { readonly renders: "events" | "people" | "money"; readonly standard: string; readonly version: string }
  >
> = RENDERING_FORMATSImpl;

/** The most records of its subject one part of a rendering holds. */
export const RENDERING_RECORDS: 1000 = RENDERING_RECORDSImpl;

/** What a rendering withholds of a record, since it may be a home: a party or a place held only in a document's words,
 *  or a parcel; or a line's title that holds a digit, since a document may word an address or phone number into it; or,
 *  for the same reason, a source's words on how settled a fact's figure is, where they hold a digit: the standing itself
 *  and the passage the words stand in are rendered. Such words are withheld with their passage too where they lie in a
 *  text kept inside the team and no member's own session asks for the part. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type RenderingWithheld = "party_in_words" | "place_in_words" | "parcel" | "title_in_words" | "standing_in_words";

/** One part of a rendering: its number, from 0; how many items it holds; what it withheld, by the record and what of
 *  it, never the value; its body, a whole JSON document in the standard, with the SHA-256 of its text; and the position
 *  to ask the next part after, or `null` for the last. */
export type RenderingPart = {
  readonly format: RenderingFormat;
  readonly part: number;
  readonly items: number;
  readonly withheld: readonly { readonly record: string; readonly what: RenderingWithheld }[];
  readonly body: string;
  readonly fingerprint: Sha256Hex;
  readonly after: string | null;
};

/** Takes an export, a format and a position (`null` for the first part), and hands over the next part of the rendering,
 *  of the record as it stands then, through the reads of the dimension that owns each record. Admitted to the
 *  operator's class alone, as part of an export and logged with it, since it takes the same record out; it is no part
 *  of the manifest.
 *
 *  Only records whose tables travel to anyone are rendered: none marked for administrators only or never exported, so
 *  no member's declared tie; and none withdrawn. Every item carries the id of the record it comes from, and its
 *  citation: the passage, row or fact it rests on, or that it rests on a member's testimony, with the attestation's id
 *  and never the member. A field the record does not hold is left out, never filled, and a period or date not stated is
 *  so. An event put off, whose new day is not known, is given no day in the standard's own fields; the day it held
 *  stands beside them, with that it was put off. A code stands as its code.
 *
 *  A money fact says whether the words cited for it have its amount, and its year or day (`inText`: `yes`, `no` or
 *  `undetermined`); and one that cites none, being read from another figure, whether those cited for the figure it rests
 *  on in the end have that one's (`beneath`), and neither where no words are cited. What is `no` is what a member entered,
 *  and never the source's own. In a fiscal data package each is a column: `amount_in_text`, `period_in_text`,
 *  `beneath_amount_in_text` and `beneath_period_in_text`.
 *
 *  No home address or phone number is rendered: a person's contact and locality are never read for it; a place
 *  or a party held only in a document's words is left out, and so is every parcel, since any of them may be a home, and
 *  every line's title that holds a digit, a title without one going out as its document words it; and an item that
 *  names one keeps its other fields. Each is named by its record and code, in the part's extension field too, so that a
 *  party withheld is told from one the source does not state; the field also says that contacts and
 *  localities of people are never rendered, whether or not the record holds any. An item that names a record in another
 *  part names it by its id, and that record may be rendered in both. A record of the subject that the standard has no
 *  form for, as a balance where the standard has payments alone, is not made into another thing: the extension field
 *  lists its id, and says that what was bought is never given in the document's own words. The extension field, in
 *  every part's body, also holds the export's id, the part's number and whether another follows. A rendering taken
 *  before a row was removed is told by `exportProgress`. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:6cneqw — A party the source does not state reads "not stated in this source"
// canon:cvdzrd — A full export of the working record needs the root of trust
export const takeRendering: Op<
  { readonly export: string; readonly format: string; readonly after: string | null },
  RenderingPart,
  ArgumentsMalformed | ExportUnknown | ExportEnded | FormatUnknown | PositionUnknown,
  "authored"
> = takeRenderingImpl;
