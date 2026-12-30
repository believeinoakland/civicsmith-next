// The contract of `slice/restore`: putting a team's copy back. The holder of the root of trust gives an export to a new
// and empty copy, which checks it whole, trusting nothing it says of itself, and only then writes a row of it. The
// export is given twice: its pages first to be checked, each noted and not kept, and then to be written, each known by
// its fingerprint to be the page that was checked. Its files are held as they arrive, each under the digest of its
// bytes, and nothing names one until the rows are written. Every step is a small call, and a broken connection, or a
// restart, goes on from where it stood. Its own tables live in the head.
//
// A complete copy brings what is held of sources too, and the words that may name who gave something, locked, in the
// parts that `intake/source-parts` made of it. Their pages are given twice as every page is: to be checked, and none is
// kept; and, once the whole copy is found good, to be kept there, sealed. So a copy that is refused, or given up for
// another, leaves none of them behind. Nobody can open a part here: its member does, in the new Civicsmith, then or
// later.

import type { SourceParts } from "@civicsmith/intake-source-parts";
import type { AdministratorAbsent, FirstEntry, FirstEntryChoices, ResetIssued } from "@civicsmith/kernel-credentials";
import type { Branded, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  CopyDisturbed,
  CopyNotEmpty,
  FileStore,
  FilesUnavailable,
  HeadScope,
  MigrationFailed,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  PageOutOfOrder,
  Restorer,
  RowMalformed,
  Scope,
  UploadLost,
} from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  CopySigned,
  ExportCounts,
  ExportedFiles,
  ExportId,
  ExportVerdict,
  FileAltered,
  FormUnknown,
  KindUnread,
  LeftOutStated,
  ManifestAltered,
  ManifestMalformed,
  NotAnAdministrator,
  PageAltered,
  PageMalformed,
  PageMisplaced,
  PartFault,
  ReadingsRegistered,
  ReasonMalformed,
  SlotClosed,
  SourcePageAltered,
  TeamCopyKind,
} from "@civicsmith/slice-export";
import {
  FILES_LISTED as FILES_LISTEDImpl,
  LOG_LISTED as LOG_LISTEDImpl,
  RESTORE_RANGE_BYTES as RESTORE_RANGE_BYTESImpl,
} from "./src/constants.ts";
import {
  beginRestoration as beginRestorationImpl,
  checkPage as checkPageImpl,
  checkSourcePage as checkSourcePageImpl,
  completeRestoration as completeRestorationImpl,
  filesWanted as filesWantedImpl,
  firstInChoices as firstInChoicesImpl,
  giveFile as giveFileImpl,
  givePart as givePartImpl,
  judgeCopy as judgeCopyImpl,
  letFirstIn as letFirstInImpl,
  letInNotices as letInNoticesImpl,
  RESTORE_PACKAGE as RESTORE_PACKAGEImpl,
  readCopy as readCopyImpl,
  restorationLog as restorationLogImpl,
  restorationProgress as restorationProgressImpl,
  writePage as writePageImpl,
  writeSourcePage as writeSourcePageImpl,
} from "./src/declare.ts";
import { FIRST_IN_NAMED as FIRST_IN_NAMEDImpl, RESTORE_ITEMS as RESTORE_ITEMSImpl } from "./src/items.ts";
import { startRestore as startRestoreImpl } from "./src/start.ts";
import {
  registerOwnerRebuild as registerOwnerRebuildImpl,
  registerRestoredReadings as registerRestoredReadingsImpl,
  restorationUnderway as restorationUnderwayImpl,
  restoreUnready as restoreUnreadyImpl,
} from "./src/state.ts";
import { RESTORE_READINGS as RESTORE_READINGSImpl } from "./src/tables.ts";

// ---- binding ----

/** What restore declares to the store and to ops: its name, the head scope, its tables and its dependencies. Its log is
 *  append-only, exempt from purge and exported for administrators only; the tables it works from are never exported. */
export const RESTORE_PACKAGE: PackageDeclaration<HeadScope> = RESTORE_PACKAGEImpl;

/** What restore's own rows name, for an export: no file, text or history. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RESTORE_READINGS: OwnerReadings = RESTORE_READINGSImpl;

/** Restore's handle, held by the composition root alone. */
export type Restoring = Branded<object, "Restoring">;

/** What restore is given at startup: its store handle and ops hold; the one writer of every declared table, which the
 *  composition root names it for (`nameRestorer`); its hold on the catalog of items, bound with `RESTORE_ITEMS`; the
 *  team's captured, published and imported files; what lets an administrator in (`firstEntry`); the handle of
 *  `intake/source-parts`, which is told of each copy put back and keeps the parts of a complete one closed; and the
 *  clock. */
export type RestoreStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly restorer: Restorer;
  readonly items: ItemHold;
  readonly captured: FileStore;
  readonly published: FileStore;
  readonly imported: FileStore;
  readonly firstEntry: FirstEntry;
  readonly sourceParts: SourceParts;
  readonly clock: Clock;
};

/** Takes what restore is given, provides every op below, registers the producer of `RESTORE_ITEMS`, and returns the
 *  handle, or refuses as `provideOp` does. Called once, at startup, in every copy. */
export const startRestore: (start: RestoreStart) => Outcome<Restoring, OpNotOwned | OpNameTaken | DryRunMismatch> =
  startRestoreImpl;

/** Takes the handle and a package's readings, the same its contract offers for sending an export, and registers them:
 *  what a copy's rows name is read by this Civicsmith's own readers and never by what came with the copy. They may
 *  state more than travels today: a table whose class has become `never` is still read in the copies that carry its
 *  rows, by the reading its owner had for it, and without one no such copy is verified. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const registerRestoredReadings: (
  restoring: Restoring,
  readings: OwnerReadings,
) => Outcome<true, ReadingsRegistered | SlotClosed> = registerRestoredReadingsImpl;

/** That package's rebuild is already registered. */
export type RebuildRegistered = "rebuild_registered";

/** Takes the handle and what a package rebuilds, which its owner's contract offers, and registers it. The composition
 *  root registers one for every package that keeps a table rebuilt from others, or that must start again what it keeps
 *  in a table whose rows never leave. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const registerOwnerRebuild: (
  restoring: Restoring,
  rebuild: OwnerRebuild,
) => Outcome<true, RebuildRegistered | SlotClosed> = registerOwnerRebuildImpl;

/** Why a table is not ready to be put back: no reading states its rows; it is rebuilt from others, and nothing
 *  registered rebuilds it, nor does the store; or a rebuild names it and its owner declares no such table as rebuilt, or,
 *  for one named as given again in part, as never leaving. */
export type RestoreFault = "reading_unstated" | "rebuild_unstated" | "rebuild_undeclared";

/** Takes the handle, and returns every table not ready to be put back. While any is, no restoration begins. The
 *  composition root's own test holds this empty. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const restoreUnready: (
  restoring: Restoring,
) => readonly { readonly owner: PackageName; readonly table: string; readonly fault: RestoreFault }[] =
  restoreUnreadyImpl;

/** Takes the handle, and returns whether rows are being written into this copy, or its tables rebuilt, so that it holds
 *  a part of a record and not one. While it is so the composition root answers every other call, the public's included,
 *  that the copy is being put back, and arms no alarm. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export const restorationUnderway: (restoring: Restoring) => boolean = restorationUnderwayImpl;

// ---- codes ----

/** A table is not ready to be put back (`restoreUnready`). */
export type RestoreUnready = "restore_unready";
/** No restoration was begun in this copy. */
export type RestorationUnbegun = "restoration_unbegun";
/** The restoration is not at the step the op belongs to; `restorationProgress` answers which it is at. */
export type StepOther = "step_other";
/** The copy was taken from a Civicsmith whose tables cannot all be put back into this one; `readCopy` names them. */
export type CopyMisfits = "copy_misfits";
/** A page or a file is still to be given; `restorationProgress` answers what. */
export type CopyIncomplete = "copy_incomplete";
/** The manifest does not list that page, or that file as held whole. */
export type Unlisted = "unlisted";
/** The range is not the next one of the file, or is not as long as it should be: `RESTORE_RANGE_BYTES`, or what is left
 *  of the file. */
export type RangeOther = "range_other";

// ---- what a copy would bring ----
//
// Every op of this section and of the next two admits the operator's class alone: an administrator's session, and every
// other caller, is refused `class_refused` before any argument is read. Each is recorded as the operator's, and cannot
// say which person held the credential.

/** A table as a copy states it, or as this Civicsmith declares it. */
export type TableAt = { readonly scope: Scope; readonly owner: PackageName; readonly table: string };

/** Why a table of a copy cannot be put back here: it carries rows, or a complete copy has it in its parts, and this
 *  Civicsmith keeps no such table; its rows are of a later release's shape; it says it is rebuilt from others, and here nothing rebuilds it; its rows leave only
 *  locked here (`leaves_locked`), and the copy states that it carries them open, or what they are rebuilt from, so that
 *  none of them, and no marker of one, is taken from it (`table_only_locked`); or the copy states it twice. A copy that
 *  a later release took waits for this one to be updated. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type Misfit = "table_unknown" | "table_newer" | "table_not_rebuilt" | "table_only_locked" | "table_repeated";

/** Why a table comes back empty: its rows never leave the team, in any copy, so what it held is to be entered again;
 *  or they are a source's, or words that may name who gave something, which leave only in a complete copy, and there
 *  locked: a reduced one holds none of them (`only_locked`), and those of a complete one are kept closed here,
 *  whatever of them was locked, until the members who may see them open their parts (`kept_closed`); or the copy does
 *  not state it, as one an earlier release took does not state a table added since; or the copy withheld its rows,
 *  stating that they stay out of it, though here they travel: an earlier release may have kept them back, or whoever
 *  made the copy left them out, and nothing here can tell which. `in_part` is a table whose rows never leave and that
 *  does not come back empty: its owner gives it again those of its rows that stand in a table that travels too
 *  (`OwnerRebuild.inPart`), as leads that were shared, and the rest is lost. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type NotCarried = "never_leaves" | "only_locked" | "kept_closed" | "in_part" | "unstated" | "withheld";

/** What a copy is, and what putting it back would bring: the export it is, its kind, the team that made it, when it was begun and
 *  its manifest made, and how much it carries; the tables that cannot be put back, any of which stops it; and the
 *  tables that would come back empty, or in part; and what the copy says it leaves out of what members wrote, which each
 *  of them alone can have kept, `null` for a copy made before exports said it; what it leaves out by its kind
 *  (`lacksOf` of `slice/export`); and what was signed for a complete one, as its manifest states it, `null` for a
 *  reduced one. Until the copy is judged nobody has checked that signature, and no copy can prove by itself whose key
 *  it is by, or that it was given for this copy. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type CopyRead = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
  readonly team: TeamSlug | null;
  readonly fingerprint: Sha256Hex;
  readonly began: Instant;
  readonly made: Instant;
  readonly counts: ExportCounts;
  readonly misfits: readonly (TableAt & { readonly why: Misfit })[];
  readonly empty: readonly (TableAt & { readonly why: NotCarried })[];
  readonly leftOut: readonly LeftOutStated[] | null;
  readonly lacks: readonly string[];
  readonly signed: CopySigned | null;
};

/** Takes a copy's manifest as its canonical JSON text, and answers what putting the copy back would bring, so that
 *  whoever holds it reads what will be missing before anything is given. It checks nothing but the manifest's form. */
export const readCopy: Op<
  { readonly manifest: string },
  CopyRead,
  ArgumentsMalformed | ManifestMalformed | FormUnknown | KindUnread,
  "look"
> = readCopyImpl;

// ---- giving a copy to be checked ----

/** The bytes of a file one call takes, save its last: 8 MiB. */
export const RESTORE_RANGE_BYTES: 8_388_608 = RESTORE_RANGE_BYTESImpl;
/** The most files one answer of `filesWanted` lists. */
export const FILES_LISTED: 1000 = FILES_LISTEDImpl;

/** Takes a copy's manifest as its canonical JSON text, the fingerprint that manifest should have, as the log of the
 *  copy it was taken from states it (`null` when that is not known, which the verdict then says), and a reason, and
 *  begins putting the copy back; or refuses, and nothing is changed. It begins only in a new copy: no row of any table
 *  that travels, no id issued, nothing expunged or purged, no founder's claim taken. A table whose class has become
 *  `never` since the copy was taken is to be as empty, where the copy carries its rows. Begun again
 *  before the copy is found verified, it starts over with the manifest then given, and forgets the pages noted of the
 *  one before. The act is reasoned, no rung being assigned it. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const beginRestoration: Op<
  { readonly manifest: string; readonly fingerprint: string | null; readonly reason: string },
  { readonly export: ExportId; readonly parts: number },
  | ArgumentsMalformed
  | ReasonMalformed
  | RestoreUnready
  | CopyNotEmpty
  | ManifestMalformed
  | FormUnknown
  | KindUnread
  | ManifestAltered
  | CopyMisfits,
  "authored"
> = beginRestorationImpl;

/** Takes the next part of the manifest by its number, and its body, and answers how many are had. One given again is
 *  answered alike. With the last, the pages and files listed are held to the tables stated and to the counts, as
 *  `verifyExport` holds them, and where any is at fault the copy is judged there: the restoration is `refused`. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const givePart: Op<
  { readonly part: number; readonly body: string },
  { readonly had: number },
  ArgumentsMalformed | RestorationUnbegun | StepOther | PartFault | PageOutOfOrder,
  "authored"
> = givePartImpl;

/** A page as it is given: the table it is of, or the scope whose markers it holds, with `owner` and `table` both `null`;
 *  its number; and its body. */
export type PageGiven = {
  readonly scope: string;
  readonly owner: string | null;
  readonly table: string | null;
  readonly index: number;
  readonly body: string;
};

/** Takes the next page of a table, or of a scope's markers, checks it against its entry in the manifest, notes what its
 *  rows name and what is at fault in them, and answers how many pages of it are had. The page itself is not kept. A
 *  body that is not the page listed is refused, and may be given again; a fault of the rows is found when the copy is
 *  judged. A page given again is answered alike. Tables may be given in any order. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const checkPage: Op<
  PageGiven,
  { readonly had: number },
  | ArgumentsMalformed
  | RestorationUnbegun
  | StepOther
  | Unlisted
  | PageOutOfOrder
  | PageAltered
  | PageMalformed
  | PageMisplaced,
  "authored"
> = checkPageImpl;

/** A page of a complete copy's parts as it is given: its part and its number in it, each from 0, and its bytes, sealed,
 *  in base64. */
export type SourcePageGiven = { readonly part: number; readonly page: number; readonly body: string };

/** Takes the next page of a complete copy's parts, checks its bytes against its entry in the manifest, and answers how
 *  many of all the parts' pages are had. The page is not kept. They are given in the order of the parts and then of the
 *  pages; one given again is answered alike, and one that is not the page listed is refused and may be given again.
 *  What is in it nobody here can tell. A reduced copy lists none. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const checkSourcePage: Op<
  SourcePageGiven,
  { readonly had: number },
  ArgumentsMalformed | RestorationUnbegun | StepOther | Unlisted | PageOutOfOrder | SourcePageAltered,
  "authored"
> = checkSourcePageImpl;

/** Takes a file the manifest lists as held whole, an offset and the bytes from there in base64, holds the file under its
 *  digest once its last range is had, and answers the offset to give next, or `null` when it is held. Ranges are given
 *  in order from 0; a file of no bytes is given as one empty range. Bytes that are not the file's are refused, and it is
 *  given again from 0. A file held stays held though the restoration be refused or begun again, and no row names it. One
 *  that the copy at last put back does not hold is removed before a row of that is written, a published one too, as it
 *  may hold what was expunged, or destroyed in an edition, since. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const giveFile: Op<
  { readonly files: string; readonly sha256: string; readonly offset: number; readonly bytes: string },
  { readonly next: number | null },
  | ArgumentsMalformed
  | RestorationUnbegun
  | StepOther
  | Unlisted
  | RangeOther
  | FileAltered
  | UploadLost
  | FilesUnavailable,
  "authored"
> = giveFileImpl;

/** Takes nothing, and answers files still to be given, in the order of their digests, at most `FILES_LISTED`, each with
 *  the offset to give next; none when every file is held. A file the manifest says was held in parts, or not at all, is
 *  not given. */
export const filesWanted: Op<
  Record<never, never>,
  {
    readonly files: readonly {
      readonly files: ExportedFiles;
      readonly sha256: Sha256Hex;
      readonly size: number;
      readonly next: number;
    }[];
  },
  RestorationUnbegun,
  "look"
> = filesWantedImpl;

/** Takes nothing, and judges the copy once every page and file was given, as much as one call may; it is called until
 *  it answers the verdict, whose findings and remarks are those `verifyExport` gives of the same copy, in an order of
 *  their own, but for two things. That a table is not declared here, or is not stated, or is stated otherwise than it is
 *  declared, is told by `readCopy` where it carries no rows, since another release may have stated it so; and where any
 *  declared here is not stated as declared, the verdict says that the tables were not checked (`tables_unknown`). And
 *  rows of a table that is rebuilt here from others are not put back, so with no reading they are not read, and then no
 *  file is said to be named by no row. A file is judged by the digest it was
 *  held under, and one held in parts by its parts read in order. Of a complete copy the signature is checked here too.
 *  A copy not verified is `refused`, and no row of it is
 *  ever written: what is at fault is mended in the copy, and the restoration begun again. One verified, with remarks or
 *  without, is ready to be written, and from then on the new copy takes no other. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const judgeCopy: Op<
  Record<never, never>,
  { readonly verdict: ExportVerdict | null },
  RestorationUnbegun | StepOther | CopyIncomplete | CopyNotEmpty | FilesUnavailable,
  "authored"
> = judgeCopyImpl;

// ---- writing it ----

/** Takes the next page of a table, or of a scope's markers, once more, and writes its rows into this copy as they were
 *  read, whoever they are for, or its markers; and answers how many pages of it are written. Only a page the verified
 *  manifest fingerprints is written. One given again is answered alike. Rows taken by an earlier release are brought
 *  forward by their owners' own migrations when the restoration is completed. A page of a table this Civicsmith rebuilds
 *  from others is passed over. `row_malformed` says that this copy's tables cannot hold a row the check passed, which is
 *  a fault of the program. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export const writePage: Op<
  PageGiven,
  { readonly had: number },
  | ArgumentsMalformed
  | RestorationUnbegun
  | StepOther
  | Unlisted
  | PageOutOfOrder
  | PageAltered
  | PageMalformed
  | PageMisplaced
  | RowMalformed,
  "authored"
> = writePageImpl;

/** Takes the next page of a complete copy's parts once more, and has it kept, sealed, by `intake/source-parts`; and
 *  answers how many of all the parts' pages are kept. Only a page the verified manifest fingerprints is, and one given
 *  again is answered alike. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const writeSourcePage: Op<
  SourcePageGiven,
  { readonly had: number },
  ArgumentsMalformed | RestorationUnbegun | StepOther | Unlisted | PageOutOfOrder | SourcePageAltered,
  "authored"
> = writeSourcePageImpl;

/** Takes nothing, and completes the restoration once every page is written, as much as one call may; it is called until
 *  it answers when it was completed. It finds whether anything else wrote in the copy while its rows were written,
 *  brings rows of an earlier release forward, and has every owner rebuild what is rebuilt, each after the packages it
 *  rebuilds from. Every id the copy carries is in the ledger, and sequential ids go on past every number the old copy
 *  issued, so none is issued a second time. Before it is completed, `intake/source-parts` is told of the copy, so that
 *  members can be warned of what may be missing (`sourcePartStanding`); a complete copy's parts, every page of which is
 *  kept by then, are closed from that on. It writes the log's entry last. A copy it finds
 *  disturbed, or whose rows cannot be brought forward, is never completed: it is discarded, and another made. Asked
 *  again once completed, it answers the same. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const completeRestoration: Op<
  Record<never, never>,
  { readonly completed: Instant | null },
  RestorationUnbegun | StepOther | CopyIncomplete | CopyDisturbed | MigrationFailed,
  "authored"
> = completeRestorationImpl;

// ---- how far it has come ----

/** The step a restoration is at: `parts` of the manifest are given; the `copy`'s pages and files are given to be checked;
 *  it is being `judged`; it was `refused`; its rows are being `written`, and once they all are, brought forward; tables are being `rebuilt`; or it is
 *  `completed`. */
export type RestoreStep = "parts" | "copy" | "judged" | "refused" | "written" | "rebuilt" | "completed";

/** Takes nothing, and answers how far the restoration has come, so that a broken connection goes on where it stopped:
 *  the manifest's fingerprint; how many of its parts are had; for each table whose rows the copy carries, and each
 *  scope's markers (`owner` and `table` both `null`), how many pages it has, how many are checked and how many written;
 *  how many files are to be given and how many of those are held; of a complete copy, how many pages its parts have in
 *  all, how many of them are checked and how many kept, and `null` for a reduced one; and the verdict, once there is
 *  one. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const restorationProgress: Op<
  Record<never, never>,
  {
    readonly export: ExportId;
    readonly fingerprint: Sha256Hex;
    readonly step: RestoreStep;
    readonly parts: { readonly of: number; readonly had: number };
    readonly pages: readonly {
      readonly scope: Scope;
      readonly owner: PackageName | null;
      readonly table: string | null;
      readonly of: number;
      readonly checked: number;
      readonly written: number;
    }[];
    readonly files: { readonly of: number; readonly held: number };
    readonly sources: { readonly of: number; readonly checked: number; readonly written: number } | null;
    readonly verdict: ExportVerdict | null;
    readonly completed: Instant | null;
  },
  RestorationUnbegun,
  "look"
> = restorationProgressImpl;

// ---- who is let in ----

/** Takes nothing, and answers which administrators have no password in a copy put back, each to be let in by whoever put
 *  it back: the founder, to be named before any other, where they still administer the team; and the others. Only once the
 *  restoration is completed. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const firstInChoices: Op<
  Record<never, never>,
  FirstEntryChoices,
  RestorationUnbegun | StepOther,
  "look"
> = firstInChoicesImpl;

/** Takes a member and a reason, and issues the one-time link with which that administrator chooses a new password; it is
 *  answered this once, to whoever holds the hosting account, who gives it to them, and it opens in any browser. In a copy
 *  put back, where no password came and no browser is known, it is the only way in for an administrator: the first then
 *  makes a link for each member who is none, and each other administrator is let in as the first was. The founder is the
 *  one to name first where they still administer the team; another may be instead, and the reason then says why the
 *  founder was not. In a team at work it is the way back for an administrator who lost their password, their recovery
 *  codes and every browser they had signed in from. It may be asked again, which ends that member's link before; and is
 *  refused while a copy is being put back (`step_other`). Every administrator is told each time, the one let in among
 *  them, with the reason (`FIRST_IN_NAMED`, `letInNotices`). The act is reasoned, no rung being assigned it. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const letFirstIn: Op<
  { readonly member: string; readonly reason: string },
  { readonly member: Actor } & ResetIssued,
  ArgumentsMalformed | ReasonMalformed | StepOther | AdministratorAbsent,
  "authored"
> = letFirstInImpl;

/** One letting in, as every administrator is told of it: the export this copy was put back from, `null` in a team that
 *  came from none; the administrator named, when, the operator it is recorded as and the reason; and when they chose
 *  their password by the link, `null` while they have not, for one whose link another naming ended, and for one of a copy
 *  before this one. */
export type LetInNotice = {
  readonly export: ExportId | null;
  readonly member: Actor;
  readonly at: Instant;
  readonly by: Actor;
  readonly reason: string;
  readonly entered: Instant | null;
};

/** Takes nothing, and answers the notice every administrator's queue shows, the founder's too where another was named:
 *  the namings, newest first, at most `LOG_LISTED`. Admitted to an administrator's session alone. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const letInNotices: Op<
  Record<never, never>,
  { readonly notices: readonly LetInNotice[] },
  NotAnAdministrator,
  "look"
> = letInNoticesImpl;

/** What an item about a naming says: who was given a link to get in (`named`), or, once they chose a password by the link
 *  of that naming, that they got in (`entered`); and in its detail the reason given (`reason_given`). Each comes with the
 *  values `member`, `by` (the operator it is recorded as), `at`, `reason` and `entered` (when, or `null`, as `LetInNotice` has it). */
export type FirstInNamedCode = "named" | "entered" | "reason_given";

/** An administrator was let in by whoever holds the hosting account, once a copy was put back or in a team at work: a
 *  Noticed item of the team's installation,
 *  one a naming, told to the administrators, the founder among them where they still administer, and answered to them
 *  alone. It stays the same item once the one named has chosen a password. No project sets it aside. Every
 *  naming the log holds is told, those of a copy before this one too, each as `letInNotices` answers it. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const FIRST_IN_NAMED: ItemKind<FirstInNamedCode> = FIRST_IN_NAMEDImpl;

/** Restore's kinds of item, which the composition root binds to the catalog. */
export const RESTORE_ITEMS: readonly [ItemKind<FirstInNamedCode>] = RESTORE_ITEMSImpl;

// ---- the log ----

/** The most entries the log answers. */
export const LOG_LISTED: 200 = LOG_LISTEDImpl;

/** One restoration as administrators read it: the export put back, the kind of its copy, when, the operator it is recorded as and the reason;
 *  the manifest's fingerprint, and whether the one given was known from elsewhere, so that this is the copy the team
 *  took; what it carried; how many remarks the check made; and the tables that came back empty, what they held being to
 *  be entered again, but for those of a complete copy's parts, which their members open. Who signed for a complete
 *  copy, the log of exports tells, which came with it. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type RestorationEntry = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
  readonly completed: Instant;
  readonly by: Actor;
  readonly reason: string;
  readonly fingerprint: Sha256Hex;
  readonly known: boolean;
  readonly counts: ExportCounts;
  readonly remarks: number;
  readonly empty: CopyRead["empty"];
};

/** Takes nothing, and answers every restoration this record has been through, newest first, at most `LOG_LISTED`, those
 *  of the copies before this one among them, since the log travels. Admitted to an administrator's session alone. */
export const restorationLog: Op<
  Record<never, never>,
  { readonly entries: readonly RestorationEntry[] },
  NotAnAdministrator,
  "look"
> = restorationLogImpl;
