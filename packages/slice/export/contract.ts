// The contract of `slice/export`: taking the whole record out, so that a team can leave. The holder of the root of
// trust begins an export, takes every declared table page by page, the markers of removed rows and the files the rows
// name, and completes it, which seals its manifest. Whoever holds the copy checks it, sender and receiver alike, by the
// same pure functions, trusting nothing it says of itself. What never travels is named, never left out in silence, and
// nothing is told of its rows. Every export is logged as it begins, before a row leaves, where administrators read it.
// An export can also be rendered in open standards for events, people and money. Its own tables live in the head.
// Rebuilding the published record needs none of this: anyone does it from what was published.

import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  AdministratorsOnly,
  Clock,
  ComponentVersion,
  Exported,
  ExportedTombstone,
  Exporter,
  FileKind,
  FileStore,
  FilesUnavailable,
  HeadScope,
  NeverExported,
  PackageDeclaration,
  PackageName,
  PackageStore,
  PositionMalformed,
  Randomness,
  RangeMalformed,
  Row,
  RowsWithheld,
  Scope,
  TableName,
  TableUnknown,
} from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";

// ---- binding ----

/** An export's id kind: prefix `EXPT`, opaque. */
export declare const EXPORT_ID: IdKind<"EXPT">;

/** An export's id. */
export type ExportId = Id<"EXPT">;

/** What export declares to the store and to ops: its name, the head scope, its tables, its id kind and its
 *  dependencies. Its log is append-only, exempt from purge and exported for administrators only; the tables it works
 *  from are never exported, and are named by an export as any such table is. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export declare const EXPORT_PACKAGE: PackageDeclaration<HeadScope>;

/** Export's handle, held by the composition root alone. */
export type Exporting = Branded<object, "Exporting">;

/** What export is given at startup: its store handle and ops hold; the one reader of every declared table, which the
 *  composition root names it for (`nameExporter`); the team's captured and published files; the reader of the recorded
 *  producing team; the handles of the dimensions a rendering reads; the clock and randomness. */
export type ExportStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly exporter: Exporter;
  readonly captured: FileStore;
  readonly published: FileStore;
  readonly team: () => TeamSlug | null;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what export is given, provides every op below, and returns the handle, or refuses as `provideOp` does. Called
 *  once, at startup. */
export declare function startExport(start: ExportStart): Outcome<Exporting, OpNotOwned | OpNameTaken | DryRunMismatch>;

// ---- what a row names, as its owner reads it ----

/** A file a row names by the digest of its bytes: one in a file store, with the size its writer stated (`null` when it
 *  states none), or a text the record holds in a row of its own. */
// canon:nh7zae — A stored digest is of the stored bytes
export type NamedBytes =
  | { readonly held: "file"; readonly files: FileKind; readonly sha256: Sha256Hex; readonly size: number | null }
  | { readonly held: "text"; readonly sha256: Sha256Hex; readonly size: number | null };

/** One entry of an item's history: the item, the entry's own key, its place counted from 1 without a gap, and the key
 *  of the entry it was written over, or `null` for the first. */
export type HistoryEntry = {
  readonly item: string;
  readonly entry: string;
  readonly place: number;
  readonly base: string | null;
};

/** What one row says that a check follows: the bytes it names; the texts it holds, each under its digest; the parts, in
 *  order, a whole file's bytes are held in, each a captured file (the list last stated for a whole governs, by
 *  `listing`); the history entries it is; and the entry it says an item now stands at. A list with nothing is empty. */
export type RowNames = {
  readonly names: readonly NamedBytes[];
  readonly texts: readonly { readonly sha256: Sha256Hex; readonly text: string }[];
  readonly wholes: readonly {
    readonly sha256: Sha256Hex;
    readonly listing: number;
    readonly parts: readonly Sha256Hex[];
  }[];
  readonly history: readonly HistoryEntry[];
  readonly standsAt: readonly { readonly item: string; readonly entry: string }[];
};

/** Takes a row of one table as an export carries it, and answers what it names, or `null` for a row it cannot read.
 *  Pure, so that the sender and the receiver read a row alike. */
export type RowReader = (row: Row) => RowNames | null;

/** What a marker accounts for, so that its absence is no fault: the items some of whose history entries were
 *  removed, and the texts. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export type MarkerAccounts = { readonly items: readonly string[]; readonly texts: readonly Sha256Hex[] };

/** One package's statement about its own tables: a reader for each table whose rows name anything of `RowNames`, and a
 *  reader of what a marker in one of its tables accounts for. A table left out names nothing. A package none of whose
 *  tables does states an empty record, and a reader that accounts for nothing. Pure, as every reader here. */
export type OwnerReadings = {
  readonly owner: PackageName;
  readonly tables: Readonly<Record<string, RowReader>>;
  readonly accounts: (marker: ExportedTombstone) => MarkerAccounts;
};

/** That package's readings are already registered. */
export type ReadingsRegistered = "readings_registered";
/** The first export has begun, or a call has been served; registration is closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and a package's readings, which its owner's contract offers, and registers them. The composition
 *  root registers one for every package that declares a table. */
export declare function registerOwnerReadings(
  exporting: Exporting,
  readings: OwnerReadings,
): Outcome<true, ReadingsRegistered | SlotClosed>;

/** Takes the handle and returns every package with a declared table for which no readings are registered. While any is,
 *  no export begins, since a file its rows name would be left out in silence. The composition root's own test holds
 *  this empty. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare function readingsMissing(exporting: Exporting): readonly PackageName[];

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The reason is blank, or longer than `REASON_MAX`. */
export type ReasonMalformed = "reason_malformed";
/** A package that declares a table has no readings registered (`readingsMissing`). */
export type ReadingsUnready = "readings_unready";
/** No export has that id. */
export type ExportUnknown = "export_unknown";
/** The export is past its end, or a purge of the whole store ended it. What was taken stands; more needs a new one. */
export type ExportEnded = "export_ended";
/** Something is still to be taken, or to be taken again; `exportProgress` answers what. */
export type ExportIncomplete = "export_incomplete";
/** The export is not completed, so it has no manifest yet. */
export type ExportOpen = "export_open";
/** The page asked for does not follow the last one taken, or is past the last. */
export type PageOutOfOrder = "page_out_of_order";
/** The export is completed, and what would be answered now is not what its manifest fingerprints: the record has
 *  changed since. A new export carries it as it stands. */
export type ChangedSince = "changed_since";
/** No row this export has taken names that file. Answered alike whether or not the team holds it. */
export type FileUnnamed = "file_unnamed";
/** The manifest has no part of that number. */
export type PartUnknown = "part_unknown";
/** The format is not one of `RENDERING_FORMATS`. */
export type FormatUnknown = "format_unknown";
/** The caller does not administer. Answered alike whether or not an export was ever taken. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export type NotAnAdministrator = "not_an_administrator";

// ---- taking an export ----
//
// Every op of this section admits the operator's class alone: an administrator's session, and every other caller, is
// refused `class_refused` before any argument is read. Each is recorded as the operator's, and cannot say which person
// held the credential. An op that hands something over also writes down what it handed, so it is authored, as
// machinery, and answers it in its receipt.

/** The most characters a reason holds. */
export declare const REASON_MAX: 1000;
/** The days an export may be taken over, from its beginning. */
export declare const EXPORT_DAYS: 14;
/** The most rows a page holds. */
export declare const PAGE_ROWS: 1000;
/** The most bytes of values a page holds, save a single larger row, which travels alone: 256 KiB. */
export declare const PAGE_BYTES: 262_144;
/** The bytes of a file one call hands over, save its last: 4 MiB. */
export declare const FILE_RANGE_BYTES: 4_194_304;

/** A declared table as an export states it. Its rows are carried, marked with their class; or it can be rebuilt, and
 *  carries only what it is rebuilt from; or its rows never leave, and nothing more is said of it, neither whether it
 *  holds any nor whether one was removed. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type TableStated = { readonly scope: Scope; readonly owner: PackageName; readonly table: TableName } & (
  | { readonly carried: "rows"; readonly class: Exported | AdministratorsOnly; readonly key: readonly string[] }
  | {
      readonly carried: "rule";
      readonly class: Exported | AdministratorsOnly;
      readonly derivedFrom: readonly (TableName | PackageName)[];
    }
  | { readonly carried: "none"; readonly class: NeverExported }
);

/** Takes a reason, and begins an export: it writes the log's entry, which administrators are told of from this
 *  moment, before anything leaves, and answers the export, when it ends, and every table every scope declares, read
 *  afresh. Tables are taken in the order answered, so that what a row names is read after it. The record is not
 *  held still: a page is the rows as they stood when it was taken, and a row added behind the reading is not in the
 *  export. The act is reasoned, no rung being assigned it, and its effect cannot be taken back outside the record. */
// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export declare const beginExport: Op<
  { readonly reason: string },
  { readonly export: ExportId; readonly ends: Instant; readonly tables: readonly TableStated[] },
  ArgumentsMalformed | ReasonMalformed | ReadingsUnready,
  "authored"
>;

/** A page of a table as the manifest lists it: where it belongs, its number from 0, how many rows it holds, the size of
 *  its body in UTF-8 bytes and its fingerprint, the SHA-256 of the body. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export type PageEntry = {
  readonly entry: "page";
  readonly scope: Scope;
  readonly owner: PackageName;
  readonly table: TableName;
  readonly index: number;
  readonly rows: number;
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
 *  from one not taken. A row removed by an expunging is not carried. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export declare const takePage: Op<
  {
    readonly export: string;
    readonly scope: string;
    readonly owner: string;
    readonly table: string;
    readonly index: number;
  },
  Taken<PageEntry>,
  ArgumentsMalformed | ExportUnknown | ExportEnded | TableUnknown | RowsWithheld | PageOutOfOrder | ChangedSince,
  "authored"
>;

/** Takes an export, a scope and a page's number, and hands over that page of the scope's markers, one for each row
 *  an expunging removed: its table and key, the ground, by whom and when, and none of the removed content. A marker
 *  in a table whose rows never leave is not carried, and neither the pages nor any answer tells that there was one.
 *  Taken as pages of rows are, a scope with no marker having one empty page. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
export declare const takeMarkers: Op<
  { readonly export: string; readonly scope: string; readonly index: number },
  Taken<MarkersEntry>,
  ArgumentsMalformed | ExportUnknown | ExportEnded | PageOutOfOrder | ChangedSince,
  "authored"
>;

/** Where a file's bytes were found when it was taken: held whole; held only in the parts the record states, which are
 *  files of the export themselves; or not held, though a row names it, which the export says rather than hides. */
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export type FileHolding = "whole" | "in_parts" | "absent";

/** A file as the manifest lists it: its store, its digest, its holding, and its size in bytes, or `null` when it is not
 *  held whole. */
export type FileEntry = {
  readonly entry: "file";
  readonly files: FileKind;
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
 *  `FILE_RANGE_BYTES`. Only a file a carried row taken by this export names is answered: one named only by rows
 *  that never leave does not travel. Ranges are taken in order, and one already taken may be asked again. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:xvmk0h — A source's records are exempt from purge and never leak
export declare const takeFile: Op<
  { readonly export: string; readonly files: string; readonly sha256: string; readonly offset: number },
  FileRange,
  ArgumentsMalformed | ExportUnknown | ExportEnded | FileUnnamed | RangeMalformed | FilesUnavailable | ChangedSince,
  "authored"
>;

/** Takes an export and a position (`null` for the start), and answers the files its rows taken so far name, at most
 *  1,000 a page, each with the offset to ask next, or `null` when it has been taken to its end. */
export declare const exportFiles: Op<
  { readonly export: string; readonly after: string | null },
  {
    readonly files: readonly { readonly files: FileKind; readonly sha256: Sha256Hex; readonly next: number | null }[];
    readonly after: string | null;
  },
  ArgumentsMalformed | ExportUnknown | ExportEnded | PositionMalformed,
  "look"
>;

/** How far one table, or one scope's markers, has been taken: how many pages, whether to the last, and whether an
 *  expunging has since removed a row of it, so that the pages taken are to be destroyed and all taken again from 0. */
export type PartProgress = { readonly pages: number; readonly done: boolean; readonly removed: boolean };

/** Takes an export, and answers what has been taken and what remains, so that a broken connection is resumed where
 *  it stopped: every table whose rows are carried, every scope's markers, and how many files are named and how many
 *  taken. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export declare const exportProgress: Op<
  { readonly export: string },
  {
    readonly began: Instant;
    readonly ends: Instant;
    readonly completed: Instant | null;
    readonly tables: readonly (PartProgress & {
      readonly scope: Scope;
      readonly owner: PackageName;
      readonly table: TableName;
    })[];
    readonly markers: readonly (PartProgress & { readonly scope: Scope })[];
    readonly files: { readonly named: number; readonly taken: number };
  },
  ArgumentsMalformed | ExportUnknown | ExportEnded,
  "look"
>;

// ---- the manifest ----

/** The form of an export this package writes and reads. */
export declare const EXPORT_FORM: 1;
/** The most entries one part of a manifest holds. */
export declare const PART_ENTRIES: 1000;

/** An entry of a manifest: a page of rows, a page of markers, or a file. */
export type ManifestEntry = PageEntry | MarkersEntry | FileEntry;

/** How much an export carries: the tables it states, and the pages, rows, markers and files it hands over, with how
 *  many of the files were not held. Nothing of a table whose rows never leave is counted but the table itself. */
export type ExportCounts = {
  readonly tables: number;
  readonly pages: number;
  readonly rows: number;
  readonly markers: number;
  readonly files: number;
  readonly filesAbsent: number;
};

/** An export's manifest: its form and id, the producing team (`null` where none is recorded), the component that
 *  made it, when it began and was completed, every table declared when it was completed, its counts, and its parts,
 *  each by its number of entries and its fingerprint. The parts list every page and file; the manifest fingerprints
 *  the parts, so its own fingerprint stands for the whole. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:m86wyg — A write names the version of the component that produced it
export type ExportManifest = {
  readonly form: typeof EXPORT_FORM;
  readonly export: ExportId;
  readonly team: TeamSlug | null;
  readonly producedBy: ComponentVersion;
  readonly began: Instant;
  readonly completed: Instant;
  readonly tables: readonly TableStated[];
  readonly counts: ExportCounts;
  readonly parts: readonly { readonly entries: number; readonly fingerprint: Sha256Hex }[];
};

/** Takes an export of which everything has been taken, seals its manifest, writes the manifest's fingerprint and its
 *  counts in the log, and answers the manifest with its fingerprint, the SHA-256 of its canonical JSON. A table taken
 *  whole from which an expunging has since removed a row, or a table declared since the export began, is still to be
 *  taken. Completing again answers the same manifest. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export declare const completeExport: Op<
  { readonly export: string },
  { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex },
  ArgumentsMalformed | ExportUnknown | ExportEnded | ExportIncomplete,
  "authored"
>;

/** Takes a completed export and a part's number, from 0, and answers the part's body, exactly the text its
 *  fingerprint is over: the canonical JSON of its list of `ManifestEntry`. */
export declare const manifestPart: Op<
  { readonly export: string; readonly part: number },
  { readonly part: number; readonly body: string },
  ArgumentsMalformed | ExportUnknown | ExportEnded | ExportOpen | PartUnknown,
  "look"
>;

// ---- the log, and what administrators are told ----

/** One export, as administrators read it: its id, when it began and ends, the operator it is recorded as, and the
 *  reason given; what has left so far, whether or not it was completed, with when anything last left; the formats
 *  it was rendered in; and, once completed, when, with its manifest's fingerprint, by which a copy is known to be
 *  that one. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export type ExportLogEntry = {
  readonly export: ExportId;
  readonly began: Instant;
  readonly ends: Instant;
  readonly by: Actor;
  readonly reason: string;
  readonly taken: { readonly rows: number; readonly files: number; readonly lastAt: Instant | null };
  readonly rendered: readonly RenderingFormat[];
  readonly completed: { readonly at: Instant; readonly fingerprint: Sha256Hex } | null;
};

/** Takes a position (`null` for the newest), and answers the log, newest first, at most 200 a page, with the
 *  position to read the next after, or `null` at its start. Nothing is ever removed from it, by purge or otherwise.
 *  Admitted to an administrator's session alone. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export declare const exportLog: Op<
  { readonly after: string | null },
  { readonly entries: readonly ExportLogEntry[]; readonly after: string | null },
  ArgumentsMalformed | NotAnAdministrator | PositionMalformed,
  "look"
>;

/** The most exports the notice holds. */
// canon:ztvy8h — The export notice is bounded to the newest entries
export declare const NOTICES_MAX: 200;

/** Takes nothing, and answers the notice every administrator's queue shows: the newest exports, newest first, one from
 *  the moment it begins; the bound; and whether the log holds more. Admitted to an administrator's session alone. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:ztvy8h — The export notice is bounded to the newest entries
export declare const exportNotices: Op<
  Record<never, never>,
  { readonly notices: readonly ExportLogEntry[]; readonly bound: typeof NOTICES_MAX; readonly more: boolean },
  NotAnAdministrator,
  "look"
>;

// ---- checking a copy ----
//
// Pure: no store, no call and no clock, so that the program that takes an export, a receiving copy and a stranger's
// machine check alike.

/** The body is not the canonical text of a page in this form. */
export type PageMalformed = "page_malformed";
/** The body's bytes are not those the fingerprint, or the size, is of. */
export type PageAltered = "page_altered";
/** The body is of another export, scope, table or number than its entry, or holds another number of rows. */
export type PageMisplaced = "page_misplaced";

/** Takes an export's id, a page's entry and its body, and returns the rows, or refuses. The body is the canonical
 *  JSON of `{ export, index, owner, rows, scope, table }`, so it verifies nowhere but in its place. A row's value
 *  is written as itself, save bytes, as `{ "bytes": base64 }`; a whole number past what JSON holds exactly, as `{
 *  "integer": text }`; and an infinity, as `{ "real": "inf" }` or `{ "real": "-inf" }`; each is read back as it was
 *  stored. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export declare function readPage(
  of: ExportId,
  entry: PageEntry,
  body: string,
): Outcome<readonly Row[], PageMalformed | PageAltered | PageMisplaced>;

/** Takes an export's id, a page of markers' entry and its body, the canonical JSON of
 *  `{ export, index, markers, scope }`, and returns the markers, or refuses. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export declare function readMarkers(
  of: ExportId,
  entry: MarkersEntry,
  body: string,
): Outcome<readonly ExportedTombstone[], PageMalformed | PageAltered | PageMisplaced>;

/** A copy as whoever checks it holds it. Each read answers `null` for what the copy lacks, and nothing it answers is
 *  trusted. A file is read in pieces, so that none is held whole in memory. */
export interface ExportCopy {
  /** The manifest, as read. */
  manifest(): Promise<unknown>;
  /** The body of the manifest's part of that number. */
  part(index: number): Promise<string | null>;
  /** The body of the page an entry lists. */
  page(entry: PageEntry | MarkersEntry): Promise<string | null>;
  /** The bytes of a file, in order. */
  file(files: FileKind, sha256: Sha256Hex): Promise<AsyncIterable<Uint8Array> | null>;
}

/** What a check finds wrong with a copy. */
export type CheckCode =
  | ManifestMalformed
  | FormUnknown
  | ManifestAltered
  | PartFault
  | PageMissing
  | PageMalformed
  | PageAltered
  | PageMisplaced
  | WithheldCarried
  | TableUnstated
  | TableUnread
  | CountsDiffer
  | RowUnreadable
  | FileUnlisted
  | FileMissing
  | FileAltered
  | TextMissing
  | TextAltered
  | HistoryBroken;

/** The manifest is missing, or is not one. */
export type ManifestMalformed = "manifest_malformed";
/** The manifest is of a form this copy of Civicsmith does not read. */
export type FormUnknown = "form_unknown";
/** The manifest is not the one the fingerprint given is of. */
export type ManifestAltered = "manifest_altered";
/** A part of the manifest is missing, malformed, or not of its fingerprint or number of entries. */
export type PartFault = "part_fault";
/** A page the manifest lists is not in the copy, or a table whose rows are carried, or a scope's markers, is listed
 *  with a page missing from its sequence, or with none. */
export type PageMissing = "page_missing";
/** The manifest lists a page of a table it says carries no rows, or does not state at all. */
export type WithheldCarried = "withheld_carried";
/** A table the checker expects is not stated by the manifest. */
export type TableUnstated = "table_unstated";
/** The checker holds no readings for the package that owns a carried table, so what its rows name was not followed. */
export type TableUnread = "table_unread";
/** A count the manifest states is not the count of what it lists. */
export type CountsDiffer = "counts_differ";
/** A row's owner cannot read it. */
export type RowUnreadable = "row_unreadable";
/** A row names a file the manifest does not list. */
export type FileUnlisted = "file_unlisted";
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

/** What a sound copy cannot show, which is the record's own state and no fault of the copy: a file the sender says
 *  it did not hold, though a row names it; or a file whose bytes are its digest's and not of the size a row states. */
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export type RemarkCode = "absent_at_source" | "size_misstated";

/** Where a finding or a remark lies: whichever of these it has. */
export type CheckPlace = {
  readonly scope?: Scope;
  readonly owner?: string;
  readonly table?: string;
  readonly index?: number;
  readonly files?: FileKind;
  readonly sha256?: string;
  readonly item?: string;
};

/** How much a check answers of its findings and its remarks: the first 1,000 of each. */
export declare const FINDINGS_MAX: 1000;

/** What a check answers: the copy is verified; or everything handed over is, with remarks on what the sender could not
 *  show; or it is not verified, with what was found and where. `total` counts what was found past those listed. The
 *  fingerprint is the one the checker derived from the manifest, `null` where none could be read. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:wwwc20 — A "no" always says which kind it is
export type ExportVerdict = { readonly fingerprint: Sha256Hex | null } & (
  | { readonly verdict: "verified"; readonly counts: ExportCounts }
  | {
      readonly verdict: "verified_with_remarks";
      readonly counts: ExportCounts;
      readonly remarks: readonly { readonly code: RemarkCode; readonly at: CheckPlace }[];
      readonly total: number;
    }
  | {
      readonly verdict: "not_verified";
      readonly findings: readonly { readonly code: CheckCode; readonly at: CheckPlace }[];
      readonly total: number;
    }
);

/** What a check is given: the copy; the readings of the packages whose tables it carries, the checker's own and
 *  never the copy's; the tables the checker expects, or `null` when it expects none in particular; and the
 *  fingerprint the copy's manifest should have, as the log states it, or `null` when it is not known. */
export type CheckGiven = {
  readonly copy: ExportCopy;
  readonly readings: readonly OwnerReadings[];
  readonly expects: readonly { readonly scope: Scope; readonly owner: PackageName; readonly table: string }[] | null;
  readonly fingerprint: Sha256Hex | null;
};

/** Checks a copy whole, trusting nothing it asserts: re-derives the fingerprint of the manifest, of each part and
 *  page and of each file from its bytes; checks that every table's pages run without a gap and that no row travels
 *  of a table that carries none; reads every row by its owner's reader, and follows what it names to the bytes and
 *  to each item's history, a marker standing for a row removed. It writes nothing, and never throws for what a copy
 *  holds. The memory it takes grows with the number of files, texts, markers and history entries, never with their
 *  size. Without the log's fingerprint it shows a copy sound, not that it is the one the team took. It is run by
 *  the sender over what it took, before leaving, and by the receiver. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export declare function verifyExport(given: CheckGiven): Promise<ExportVerdict>;

// ---- renderings in open standards ----

/** A format an export is rendered in: events, as FollowTheMoney or an object-centric event log; people and
 *  organizations, as Popolo or FollowTheMoney; money, as FollowTheMoney, open contracting releases or a fiscal data
 *  package. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:7bexns — Export formats for structure and people, and their timing
export type RenderingFormat =
  "ftm_events" | "ocel" | "popolo" | "ftm_people" | "ftm_money" | "ocds" | "fiscal_data_package";

/** Each format's subject, and the standard and version it follows, by the standard's own name. */
export declare const RENDERING_FORMATS: Readonly<
  Record<
    RenderingFormat,
    { readonly renders: "events" | "people" | "money"; readonly standard: string; readonly version: string }
  >
>;

/** The most records of its subject one part of a rendering holds. */
export declare const RENDERING_RECORDS: 1000;

/** One part of a rendering: its number, from 1; how many items it holds; its body, a whole JSON document in the
 *  standard, with the SHA-256 of its text; and the position to ask the next part after, or `null` for the last. */
export type RenderingPart = {
  readonly format: RenderingFormat;
  readonly part: number;
  readonly items: number;
  readonly body: string;
  readonly fingerprint: Sha256Hex;
  readonly after: string | null;
};

/** Takes an export, a format and a position (`null` for the first part), and hands over the next part of the
 *  rendering, of the record as it stands then, through the reads of the dimension that owns each record. Admitted
 *  to the operator's class alone, as part of an export and logged with it, since it takes the same record out; it
 *  is no part of the manifest.
 *
 *  Only records whose tables travel to anyone are rendered: none marked for administrators only or never exported,
 *  so no member's declared tie; and none withdrawn. Every item carries the id of the record it comes from, and its
 *  citation: the passage, row or fact it rests on, or that it rests on a member's testimony, with the attestation's
 *  id and never the member. A field the record does not hold is left out, never filled, and a period or date not
 *  stated is so. A code stands as its code.
 *
 *  No home address or phone number is rendered: a person's address, contact and locality are never read for it; a
 *  place or a party held only in a document's words is left out, and so is every parcel, since any of them may be a
 *  home; and an item that names one keeps its other fields. An item that names a record in another part names it by
 *  its id, and that record may be rendered in both. A part that is not the whole says so in its own body, in an
 *  extension field that holds the export's id, the part's number and whether another follows. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
// canon:cvdzrd — A full export of the working record needs the root of trust
export declare const takeRendering: Op<
  { readonly export: string; readonly format: string; readonly after: string | null },
  RenderingPart,
  ArgumentsMalformed | ExportUnknown | ExportEnded | FormatUnknown | PositionMalformed,
  "authored"
>;
