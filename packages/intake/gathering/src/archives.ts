// A captured archive: whether a file is one that is opened, and its row as it is filed.
import { detectFormat } from "@civicsmith/found-formats";
import type { PackedFormat, RangeSource } from "@civicsmith/found-formats-container";
import { type FileKept, keptFiles } from "@civicsmith/intake-captured-files";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { ARCHIVE } from "./tables.ts";

export type ArchiveFormat = "zip" | PackedFormat;
const PACKED: readonly string[] = ["tar", "seven-zip", "gzip", "bzip2", "xz", "zstd"] satisfies readonly PackedFormat[];

/** A captured file to be read by ranges. A range that can't be had rejects, which its reader tells as a source that
 *  could not be read. */
export function rangesOf(state: State, file: Pick<FileKept, "capture" | "bytes">): RangeSource {
  const files = keptFiles(state.given.fileHold);
  return {
    size: file.bytes,
    async read(offset, length) {
      const read = await files.read(file.capture, offset, length);
      if (!read.ok) throw new Error(`gathering: a captured file could not be read (${read.code})`);
      return read.value;
    },
  };
}

/** Which archive a file is that is opened; `no` for one that is none, as a RAR file; `null` where its bytes can't be
 *  reached. Only its bytes say it. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
export async function archiveFormat(state: State, file: FileKept): Promise<ArchiveFormat | "no" | null> {
  if (file.format === "zip") return "zip";
  if (file.format !== null) return "no";
  const found = await detectFormat(rangesOf(state, file), null);
  if (!found.ok) return found.code === "source-unreadable" ? null : "no";
  return found.format === null && PACKED.includes(found.unread) ? (found.unread as PackedFormat) : "no";
}

/** Writes an archive as it is filed, to be opened when its turn comes. One met again that waited for sound bytes has
 *  them now. `format` is `null` for a file that wasn't read yet. */
// canon:kkz2bh — The path of a document
export function writeArchive(
  state: State,
  tx: Transaction,
  document: string,
  file: FileKept,
  format: ArchiveFormat | null,
): void {
  const now = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${ARCHIVE} (document, capture, format, state, waits, since) VALUES (${document}, ${file.capture}, ${format}, 'waiting', 'not_opened', ${now})
      ON CONFLICT (document) DO UPDATE SET waits = 'not_opened', since = ${now} WHERE waits = 'file_unsound'`,
  );
}
