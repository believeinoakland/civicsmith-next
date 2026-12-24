// Opening a case from what is here of it: the archives and files a bringing in has, or the files of an edition held,
// laid out as archives of their own so that the checker reads only what it asks for.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import { MANIFEST_PATH, type Manifest, readManifest } from "@civicsmith/slice-case-judging";
import { CASE_PART_BYTES } from "@civicsmith/slice-publication";
import { type OpenCaseFile, type OpenRefused, openCaseFile } from "@civicsmith/tool-case-checker";
import type { Edition } from "./editions.ts";
import { piecedFile, storedFile, type Trouble, wholeFile } from "./files.ts";
import { textOf } from "./platform.ts";
import type { ImportState } from "./state.ts";
import { FILE, GIVEN, HELD } from "./tables.ts";
import { numberOrNull, textOrNull } from "./values.ts";
import { archiveOf, crc32, type ReadRange, type Zipped } from "./zip.ts";

export type Source = Parameters<typeof openCaseFile>[0][number];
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
        read: row.part === null ? piecedFile(state, bringing, file, trouble) : storedFile(state, sha, trouble),
      };
    });

export type Opened =
  { readonly ok: true; readonly value: OpenCaseFile; readonly archives: readonly GivenFile[] } | OpenRefused;
/** Opens the case the archives among some files are of. Each is known to be one by holding a case's manifest, whatever it
 *  is called, since a document may be a ZIP file too. The signed text may be one of the files beside them, or `held`
 *  here. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export async function openGiven(
  files: readonly GivenFile[],
  held: { readonly sha: Sha256Hex; readonly read: ReadRange; readonly bytes: number } | null,
  trouble: Trouble,
): Promise<Opened> {
  const opened = await openOf(files, held);
  trouble.check();
  return opened;
}
async function openOf(
  files: readonly GivenFile[],
  held: { readonly sha: Sha256Hex; readonly read: ReadRange; readonly bytes: number } | null,
): Promise<Opened> {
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

// ---- an edition held ----

/** How many files one archive laid out here holds, which its reader's own bounds allow. */
const FILES_MOST = 5000;
/** The files of an edition as archives: each holds the manifest, and as many files as one may. */
export async function partsOf(
  state: ImportState,
  edition: Edition,
  trouble: Trouble,
): Promise<readonly Source[] | null> {
  const manifest = await wholeOf(state, edition.manifest);
  if (manifest === null) return null;
  const first: Zipped = {
    path: MANIFEST_PATH,
    bytes: manifest.length,
    crc: crc32(0, manifest),
    read: async (offset, length) => manifest.subarray(offset, offset + length),
  };
  const all: Zipped[][] = [[first]];
  let bytes = 0;
  for (const row of state.rows(sql`SELECT * FROM ${HELD} WHERE edition = ${edition.id} AND listed = 1 ORDER BY path`)) {
    const file: Zipped = {
      path: String(row.path),
      bytes: Number(row.bytes),
      crc: Number(row.crc),
      read: storedFile(state, String(row.sha) as Sha256Hex, trouble),
    };
    const last = all.at(-1) as Zipped[];
    if (last.length > 1 && (bytes + file.bytes > CASE_PART_BYTES || last.length >= FILES_MOST)) {
      all.push([first, file]);
      bytes = file.bytes;
    } else {
      last.push(file);
      bytes += file.bytes;
    }
  }
  return all.map((files) => archiveOf(files));
}
/** The originals given beside an edition of what it names and does not carry. */
export const originalsOf = (state: ImportState, edition: string, trouble: Trouble): readonly Source[] =>
  state
    .rows(sql`SELECT sha, bytes FROM ${HELD} WHERE edition = ${edition} AND listed = 0 ORDER BY path`)
    .map((row) => source(storedFile(state, String(row.sha) as Sha256Hex, trouble), Number(row.bytes)));

/** A whole stored file of a size that is bounded where it is read, `null` where it is gone. */
async function wholeOf(state: ImportState, sha: Sha256Hex, most = 16 * 1024 * 1024): Promise<Uint8Array | null> {
  const bytes = await storedFile(state, sha)(0, most);
  return bytes.length === 0 ? null : bytes;
}
export async function manifestOf(state: ImportState, sha: Sha256Hex): Promise<Manifest | null> {
  const bytes = await wholeOf(state, sha);
  const text = bytes === null ? null : textOf(bytes);
  const read = text === null ? null : readManifest(text);
  return read?.ok === true ? read.value : null;
}
/** The case document of an edition held, `null` where its text is gone from the store. */
export async function documentOf(state: ImportState, edition: Edition): Promise<CaseDocument | null> {
  const row = state.row(
    sql`SELECT h.sha, h.bytes FROM ${HELD} h JOIN ${FILE} f ON f.edition = h.edition AND f.path = h.path WHERE h.edition = ${edition.id} AND h.sha = ${edition.document} LIMIT 1`,
  );
  const bytes = row === null ? null : await wholeFile(state, String(row.sha) as Sha256Hex, Number(row.bytes));
  const text = bytes === null ? null : textOf(bytes);
  const read = text === null ? null : readCaseDocument(text);
  return read?.ok === true ? read.value : null;
}
