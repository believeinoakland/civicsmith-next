// The files of a captured archive: listed, cut and filed, each by itself.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Packed } from "./kinds.ts";
import type { Run, Standing, State } from "./state.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const archiveEntriesRun: Run<typeof C.archiveEntries> = () => notWritten("archiveEntriesRun");
export const archiveEntriesStanding: Standing<typeof C.archiveEntries> = () => notWritten("archiveEntriesStanding");

/** Writes that a document filed in the open transaction is an archive still to be opened: one of its own, or one that
 *  lies in another, `from` which it was cut. An arrival at a lesser depth has it listed again. */
export const archiveFiled = (
  _tx: Transaction,
  _state: State,
  _document: C.InformationId,
  _packed: Packed,
  _from: { readonly opening: string; readonly depth: number } | null,
): void => untilWritten("archiveFiled", undefined);
/** When an archive next wants to be listed or cut; one that needs more memory than there is wants nothing. */
export const nextArchive = (_state: State, _now: Instant): Instant | null => untilWritten("nextArchive", null);
/** Lists archives and cuts their files, the longest waiting first, each for a bounded turn. */
export const workArchives = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("workArchives");

/** The documents the files of an archive are held as, with no sight applied; `deep` takes in those of the archives
 *  inside it. */
export const filesCut = (_state: State, _document: C.InformationId, _deep: boolean): readonly C.InformationId[] =>
  notWritten("filesCut");
/** How many files of an archive are still to be cut, those of the archives inside it included; 0 for what is none. */
export const filesLeft = (_state: State, _document: C.InformationId): number => untilWritten("filesLeft", 0);
/** How many of its files are not held and won't be: not filed, or in an archive that was refused. */
export const filesMissing = (_state: State, _document: C.InformationId): number => untilWritten("filesMissing", 0);
/** The archives that hold a file of these bytes, the outer ones too, with no sight applied. */
export const entriesHolding = (_state: State, _digest: Sha256Hex): readonly C.InformationId[] =>
  notWritten("entriesHolding");
