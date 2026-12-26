// A range of a captured file as this package reads one: whole, or found to be of other bytes than those captured.
import type { RangeSource } from "@civicsmith/found-formats-container";
import type { FileAbsent } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { FilesUnavailable, RangeMalformed } from "@civicsmith/kernel-store";
import { markAltered } from "./arrivals.ts";
import type { FileRow } from "./files.ts";
import { lookBegun } from "./notes.ts";
import { refuse } from "./outcome.ts";
import type { SafetyState } from "./state.ts";

/** How many bytes of a range lie within a file of a size; 0 for one that does not begin there or is malformed, as the store judges it. */
const within = (size: number, offset: number, length: number): number =>
  Number.isSafeInteger(offset) && Number.isSafeInteger(length) && offset >= 0 && length >= 1
    ? Math.max(0, Math.min(length, size - offset))
    : 0;

/** Why a file's bytes were not read: the storage did not give them, or what it holds is other bytes. */
export type Unread = "file_unreadable" | "file_altered";

/** Reads a range of a file, cut at the end of the file as it was captured. Where the storage gives another number of
 *  bytes than stand there, what it holds is other bytes, and the file is withdrawn for that. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:tnxf4b — The removal of cited material is never silent
async function rangeRead(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  offset: number,
  length: number,
): Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable | "file_altered">> {
  const begun = lookBegun(state, row);
  const got = await state.given.raw.read(row.file, offset, length);
  if (!got.ok && got.code !== "range_malformed") return got;
  if ((got.ok ? got.value.length : 0) === within(row.bytes, offset, length)) return got;
  markAltered(state, ctx, row, begun);
  await state.arm();
  return refuse("file_altered");
}

/** Reads a range as `rangeRead` does, one of other bytes refused as one that may be had later, which is so where the
 *  file was found whole since this read began. So whoever may read only a file in use asks again whether it is, before
 *  they tell what this answered. */
export async function rangeOf(
  ...asked: Parameters<typeof rangeRead>
): Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable>> {
  const read = await rangeRead(...asked);
  return read.ok ? read : refuse(read.code === "file_altered" ? "files_unavailable" : read.code);
}

/** A captured file by ranges, which remembers whether one could not be read, and why: a reader of a format may take a
 *  failed read for a damaged file. */
export type CapturedSource = RangeSource & { readonly unread: () => Unread | null };

export function sourceOf(state: SafetyState, ctx: CallContext, row: FileRow): CapturedSource {
  let unread: Unread | null = null;
  return {
    size: row.bytes,
    unread: () => unread,
    read: async (offset, length) => {
      if (length === 0) return new Uint8Array();
      const got = await rangeRead(state, ctx, row, offset, length);
      if (got.ok) return got.value;
      if (unread !== "file_altered") unread = got.code === "file_altered" ? got.code : "file_unreadable";
      throw new Error(`file safety: the file could not be read (${got.code})`);
    },
  };
}
