// Opening a case from what is here of it: the archives and files a bringing in has, or the files of an edition held,
// laid out as archives of their own so that the checker reads only what it asks for.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type OpenCaseFile, type OpenRefused, openCaseFile } from "@civicsmith/tool-case-checker";
import { piecedFile, storedFile, type Trouble } from "./files.ts";
import type { ImportState } from "./state.ts";
import { GIVEN } from "./tables.ts";
import { numberOrNull, textOrNull } from "./values.ts";
import { type ReadRange } from "./zip.ts";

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
