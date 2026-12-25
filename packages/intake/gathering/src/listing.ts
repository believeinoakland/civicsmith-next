// The files an archive states, as rows of our own: listed here, or by the archive worker where that takes more memory
// than there is here.
import {
  type ArchiveRow,
  decodeText,
  listArchive,
  listPacked,
  type PackedFormat,
  type PackedRow,
} from "@civicsmith/found-formats-container";
import { keptFiles } from "@civicsmith/intake-captured-files";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { type ArchiveFormat, rangesOf } from "./archives.ts";
import type { State } from "./state.ts";

/** Why an archive can't be gone on with: its bytes are not the ones captured, or are no archive's; it is refused whole;
 *  the archive worker is needed, and isn't there or doesn't answer; or the files can't be reached now. */
export type Stopped =
  | { readonly stopped: "unsound" | "no_archive" | "unreached" }
  | { readonly stopped: "refused"; readonly why: C.ArchiveRefused; readonly limit: number | null }
  | { readonly stopped: "waits"; readonly why: "needs_memory" | "no_archive_worker" };

/** An entry as the archive states it. `listed` is the row to cut it by, `null` for one that is not to be cut. */
export type EntryStated = {
  readonly place: number;
  readonly name: string | null;
  readonly bytes: number;
  readonly listed: ArchiveRow | PackedRow | null;
  readonly state: "waiting" | "no_file" | "not_filed";
  readonly what: "folder" | "link" | "special" | null;
  readonly why: string | null;
  readonly limit: number | null;
};
export type Listed = {
  readonly stopped: null;
  readonly entries: readonly EntryStated[];
  readonly tar: boolean;
  readonly large: boolean;
};

/** Why a captured file could not be read. */
export async function unread(state: State, capture: Sha256Hex): Promise<Stopped> {
  const files = keptFiles(state.given.fileHold);
  if (files.known(capture) === null) return { stopped: "unsound" };
  const read = await files.read(capture, 0, 1);
  return { stopped: !read.ok && read.code === "file_absent" ? "unsound" : "unreached" };
}

const NO_FILE = {
  directory: "folder",
  symlink: "link",
  // canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
  "hard-link": "link",
  special: "special",
} as const;
/** A name as the archive states it, whatever its bytes: one that is no valid text keeps what can be read of it. */
function nameOf({ name, nameRaw }: Pick<ArchiveRow | PackedRow, "name" | "nameRaw">): string | null {
  if (name !== null) return name.replace(/\p{Cs}/gu, "\uFFFD");
  if (nameRaw === "") return null;
  const bytes = Uint8Array.from(nameRaw.match(/../g) ?? [], (one) => Number.parseInt(one, 16));
  const read = decodeText(bytes, { declared: "utf-8" });
  return read.ok ? read.text : nameRaw;
}
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
function stated(row: ArchiveRow | PackedRow): EntryStated {
  const { index: place, verdict } = row;
  const bytes = "size" in row ? row.size : row.uncompressed;
  const none = { place, name: nameOf(row), bytes, listed: null, what: null, why: null, limit: null } as const;
  if (verdict === "ok") return { ...none, state: "waiting", listed: row };
  if (verdict in NO_FILE) return { ...none, state: "no_file", what: NO_FILE[verdict as keyof typeof NO_FILE] };
  return { ...none, state: "not_filed", why: verdict, limit: "limit" in row ? (row.limit ?? null) : null };
}
const refused = (one: { readonly code: string; readonly limit?: number }): Stopped => ({
  stopped: "refused",
  why: one.code as C.ArchiveRefused,
  limit: one.limit ?? null,
});

/** Lists an archive; `large` where the main program is known not to have the memory for it. */
export async function list(
  state: State,
  capture: Sha256Hex,
  bytes: number,
  format: ArchiveFormat,
  large: boolean,
): Promise<Listed | Stopped> {
  const ranges = rangesOf(state, { capture, bytes });
  if (format === "zip") {
    const found = await listArchive(ranges);
    if (!found.ok) return found.code === "source-unreadable" ? unread(state, capture) : refused(found);
    if (found.verdict !== "ok") return refused({ ...found, code: found.verdict });
    return { stopped: null, entries: found.entries.map(stated), tar: false, large: false };
  }
  if (!large) {
    const found = await listPacked(ranges, format);
    if (found.ok) return { stopped: null, entries: found.entries.map(stated), tar: found.tar, large: false };
    if (found.code === "source-unreadable") return unread(state, capture);
    if (found.code === "not-the-format") return { stopped: "no_archive" };
    if (found.code !== "over-inline-bound") return refused(found);
  }
  return listByWorker(state, capture, format);
}

// ---- the archive worker ----

/** The archive as the worker is told of it, and the worker; `null` where this installation has none. */
export function workerFor(state: State, capture: Sha256Hex) {
  const { largeArchives } = state.given;
  if (largeArchives === null) return null;
  const { worker, keyOf } = largeArchives;
  return { worker, archive: { digest: capture, key: keyOf(capture) } };
}
/** Why the worker did nothing. What it says of itself, or of the way to it, says nothing of the archive, which waits. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export async function unanswered(
  state: State,
  capture: Sha256Hex,
  no: { readonly code: string; readonly limit?: number },
): Promise<Stopped> {
  switch (no.code) {
    case "worker-absent":
      return { stopped: "waits", why: "no_archive_worker" };
    case "digest-mismatch":
      return { stopped: "unsound" };
    case "file-not-found": {
      const why = await unread(state, capture);
      return why.stopped === "unsound" ? why : { stopped: "waits", why: "needs_memory" };
    }
    case "over-limit":
      return refused(no);
    default:
      return { stopped: "waits", why: "needs_memory" };
  }
}
/** What the worker says of the archive itself. */
const REFUSALS: readonly string[] = [
  "archive-truncated",
  "archive-corrupt",
  "archive-method-unsupported",
  "archive-encrypted",
  "archive-ambiguous",
  "multi-disk-unsupported",
] satisfies readonly C.ArchiveRefused[];

async function listByWorker(state: State, capture: Sha256Hex, format: PackedFormat): Promise<Listed | Stopped> {
  const large = workerFor(state, capture);
  if (large === null) return { stopped: "waits", why: "no_archive_worker" };
  const found = await large.worker.list(large.archive, format);
  if (found.ok) {
    const { entries, tar } = found.listing;
    return { stopped: null, entries: entries.map(stated), tar, large: true };
  }
  if (found.code === "not-the-format") return { stopped: "no_archive" };
  return REFUSALS.includes(found.code) ? refused(found) : unanswered(state, capture, found);
}
