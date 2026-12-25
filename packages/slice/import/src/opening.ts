// Opening a case from what a bringing in has of it: the archives and files a member sent, or the archives fetched, read by
// ranges so that the checker reads only what it asks for; and what each of them carries.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { caseFilePath, type Manifest, readManifest } from "@civicsmith/slice-case-judging";
import type { FileWanted } from "@civicsmith/slice-import-keeping";
import { type OpenCaseFile, type OpenRefused, openCaseFile } from "@civicsmith/tool-case-checker";
import { joined, type ReadRange } from "./bytes.ts";
import { piecedFile, storedFile, type Trouble } from "./files.ts";
import { textOf } from "./platform.ts";
import type { ImportState } from "./state.ts";
import { GIVEN } from "./tables.ts";
import { bit, numberOrNull, textOrNull } from "./values.ts";

export const DOCUMENT_PATH = caseFilePath({ is: "case_document" });
/** The most bytes a manifest may have, which its reader holds to the format's own bound. */
export const MANIFEST_MOST = 16 * 1024 * 1024;
/** A manifest put for a bringing in, `null` where it is held no longer. */
export async function manifestOf(state: ImportState, sha: Sha256Hex): Promise<Manifest | null> {
  const text = textOf(await storedFile(state, sha)(0, MANIFEST_MOST));
  const read = text === null ? null : readManifest(text);
  return read?.ok === true ? read.value : null;
}

type Source = Parameters<typeof openCaseFile>[0][number];
const source = (read: ReadRange, size: number): Source => ({ size, read });

/** A file a bringing in has whole, with how it is read. */
export type GivenFile = {
  readonly file: number;
  readonly bytes: number;
  readonly sha: Sha256Hex;
  readonly got: string | null;
  /** Of an archive fetched, which part of the case it is, and the member it was fetched for. */
  readonly part: number | null;
  readonly by: string | null;
  /** Whether the store was told what it carries. */
  readonly isLooked: boolean;
  readonly read: ReadRange;
};
export const givenFiles = (state: ImportState, bringing: string, trouble: Trouble): readonly GivenFile[] =>
  state
    .rows(
      sql`SELECT * FROM ${GIVEN} WHERE bringing = ${bringing} AND state = 'whole' AND sha IS NOT NULL ORDER BY file`,
    )
    .map((row: Row) => {
      const sha = String(row.sha) as Sha256Hex;
      const file = Number(row.file);
      return {
        file,
        bytes: Number(row.bytes),
        sha,
        got: textOrNull(row.got),
        part: numberOrNull(row.part),
        by: textOrNull(row.by_actor),
        isLooked: bit(row.looked),
        read:
          row.part === null
            ? piecedFile(state, bringing, file, trouble)
            : storedFile(state, sha, trouble, () => void trouble.gone.add(file)),
      };
    });

/** The signed text of the case as the store holds it already. */
export type GivenHeld = Pick<GivenFile, "sha" | "read" | "bytes">;
export type Opened =
  { readonly ok: true; readonly value: OpenCaseFile; readonly archives: readonly GivenFile[] } | OpenRefused;
/** Opens the case the archives among some files are of. Each is known to be one by holding a case's manifest, whatever it
 *  is called, since a document may be a ZIP file too. The signed text may be one of the files beside them, or `held`
 *  here. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export async function openGiven(
  files: readonly GivenFile[],
  held: GivenHeld | null,
  trouble: Trouble,
): Promise<Opened> {
  const opened = await openOf(files, held);
  trouble.check();
  return opened;
}
async function openOf(files: readonly GivenFile[], held: GivenHeld | null): Promise<Opened> {
  const archives: GivenFile[] = [];
  let only: Awaited<ReturnType<typeof openCaseFile>> | null = null;
  for (const one of files) {
    const alone = await openCaseFile([source(one.read, one.bytes)], []);
    if (!alone.ok && alone.code === "not_a_case_file") continue;
    archives.push(one);
    only = archives.length === 1 ? alone : null;
  }
  // Where none is an archive of a case, what each was found to be is told of them all.
  const parts = (archives.length === 0 ? files : archives).map(({ read, bytes }) => source(read, bytes));
  const opened = only ?? (await openCaseFile(parts, []));
  if (opened.ok) return { ...opened, archives };
  if (opened.code !== "document_missing") return opened;
  const document = [...files, ...(held === null ? [] : [held])].find(({ sha }) => sha === opened.wanted);
  if (document === undefined) return opened;
  const again = await openCaseFile(parts, [source(document.read, document.bytes)]);
  return again.ok ? { ...again, archives } : again;
}

type Carried = readonly Pick<FileWanted, "path" | "sha256">[];
/** Which of the case's files each file a member sent carries: a document, itself, by the path the manifest gives it, or
 *  by its digest where the case only names it; an archive, the files of each part that it holds. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export async function carriedBy(
  files: readonly GivenFile[],
  opened: { readonly value: OpenCaseFile; readonly archives: readonly GivenFile[] } | null,
): Promise<ReadonlyMap<number, Carried>> {
  const listed = opened?.value.manifest.files ?? [];
  const parts = new Map<number, Manifest["files"][number][]>();
  for (const file of listed) {
    const ofPart = parts.get(file.part);
    if (ofPart === undefined) parts.set(file.part, [file]);
    else ofPart.push(file);
  }
  const isWhole = parts.size === 1 || opened?.archives.length === 1;
  const carried = new Map<number, Carried>();
  let text: Uint8Array | null = null;
  for (const file of files) {
    if (opened?.archives.includes(file) !== true) {
      const is = listed.filter(({ sha256 }) => sha256 === file.sha);
      carried.set(file.file, is.length > 0 ? is : [{ path: file.sha, sha256: file.sha }]);
    } else if (isWhole) carried.set(file.file, listed);
    else {
      text ??= await textIn(opened.value);
      const signed = text;
      const alone = await openCaseFile(
        [source(file.read, file.bytes)],
        [source(async (offset, length) => signed.subarray(offset, offset + length), signed.length)],
      );
      // Of one that can't be opened alone it can't be told, so it may hold any.
      const holds: Manifest["files"][number][] = [];
      for (const ofPart of parts.values())
        if (!alone.ok || (await holdsAny(alone.value, ofPart))) holds.push(...ofPart);
      carried.set(file.file, holds);
    }
  }
  return carried;
}
/** The signed text of a case opened, without which no part of it can be opened alone. */
async function textIn(opened: OpenCaseFile): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  for await (const chunk of opened.file(DOCUMENT_PATH).chunks) parts.push(chunk);
  return joined(...parts);
}
/** Whether an archive opened alone holds a part of the case, told by the smallest file of it. */
async function holdsAny(alone: OpenCaseFile, files: Manifest["files"]): Promise<boolean> {
  const least = files.reduce((so, one) => (one.bytes < so.bytes ? one : so));
  const { chunks, done } = alone.file(least.path);
  for await (const _chunk of chunks);
  const read = await done;
  return read.ok || read.code !== "file_missing";
}
