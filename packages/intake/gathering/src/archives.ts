// A captured archive: whether a file is one that is opened, its row as it is filed, whether its bytes are sound, and what
// is removed with it.
import { detectFormat } from "@civicsmith/found-formats";
import type { PackedFormat, RangeSource } from "@civicsmith/found-formats-container";
import { type FileKept, filesTaken, keptFiles, letFilesGo } from "@civicsmith/intake-captured-files";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Work } from "./consumers.ts";
import { keep, runIn, type State } from "./state.ts";
import { ARCHIVE, BEGUN, ENTRY, SOUND } from "./tables.ts";
import { accept } from "./values.ts";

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

// ---- whether its bytes are sound ----

/** How far the files taken in were read, as a name of what is kept. */
const TAKEN = "files_taken";
const BATCH = 200;
const taken = (state: State, limit: number) => {
  const after = state.kept(TAKEN);
  const position = (after === null ? null : Number(after)) as Parameters<typeof filesTaken>[1];
  return filesTaken(state.given.fileHold, position, limit);
};

/** Hears which files were given as sound: an archive is opened only after that, since of a TAR nothing else would show
 *  that a byte of it changed. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const soundArchives: Work = {
  wake: (state) => (taken(state, 1).files.length === 0 ? null : state.now()),
  run: async (state, ctx) => {
    let heard = false;
    for (;;) {
      const { files, next } = taken(state, BATCH);
      if (files.length === 0 || next === null) return heard;
      heard = true;
      state.transact(ctx, (tx) => {
        for (const { is, capture, sound } of files) if (is === "document") hear(state, tx, capture, sound);
        return accept(keep(tx, TAKEN, next));
      });
    }
  },
};
/** The same bytes are held once, so what is heard of them holds for every archive that is those bytes. */
function hear(state: State, tx: Transaction, capture: Sha256Hex, sound: boolean): void {
  const now = state.instant();
  if (sound) {
    runIn(
      tx,
      sql`INSERT INTO ${SOUND} (document) SELECT document FROM ${ARCHIVE} WHERE capture = ${capture} ON CONFLICT (document) DO NOTHING`,
    );
    runIn(
      tx,
      sql`UPDATE ${ARCHIVE} SET waits = 'not_opened', since = ${now} WHERE capture = ${capture} AND waits = 'file_unsound'`,
    );
    return;
  }
  runIn(tx, sql`DELETE FROM ${SOUND} WHERE document IN (SELECT document FROM ${ARCHIVE} WHERE capture = ${capture})`);
  runIn(
    tx,
    sql`UPDATE ${ARCHIVE} SET state = 'waiting', waits = 'file_unsound', since = ${now} WHERE capture = ${capture} AND waits IS NOT 'file_unsound'
      AND (state = 'waiting' OR EXISTS (SELECT 1 FROM ${ENTRY} e WHERE e.document = ${ARCHIVE}.document AND e.state = 'waiting'))`,
  );
}

// ---- what is removed ----

/** Removes what is held of an archive as its document is, letting go the files cut from it. The documents they became
 *  stay. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetArchive(
  state: State,
  tx: Transaction,
  document: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): void {
  for (const table of [ENTRY, ARCHIVE]) {
    const left = expunge(tx, table, { document }, ground, by, hold);
    if (!left.ok && left.code !== "nothing_to_expunge")
      throw new TypeError(`gathering: the expunging of an archive was refused (${left.code})`);
  }
  runIn(tx, sql`DELETE FROM ${SOUND} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${BEGUN} WHERE document = ${document}`);
  letFilesGo(state.given.fileHold, tx, { document: document as Id<string>, as: "entry" }, null);
}
