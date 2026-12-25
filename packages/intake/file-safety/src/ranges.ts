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

/** How many bytes of a range lie within a file of a size; 0 for one that does not begin there or is malformed. */
const within = (size: number, offset: number, length: number): number =>
  Number.isInteger(offset) && Number.isInteger(length) && offset >= 0 && length >= 1
    ? Math.max(0, Math.min(length, size - offset))
    : 0;

/** Reads a range of a file, cut at the end of the file as it was captured. Where the storage gives another number of
 *  bytes than stand there, what it holds is other bytes: the file is withdrawn for that, and the range refused as one
 *  that may be had later, which is so where the file was found whole since this read began. So whoever may read only a
 *  file in use asks again whether it is, before they tell what this answered. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:tnxf4b — The removal of cited material is never silent
export async function rangeOf(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  offset: number,
  length: number,
): Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable>> {
  const begun = lookBegun(state, row);
  const got = await state.given.raw.read(row.file, offset, length);
  if (!got.ok && got.code !== "range_malformed") return got;
  if ((got.ok ? got.value.length : 0) === within(row.bytes, offset, length)) return got;
  markAltered(state, ctx, row, begun);
  await state.arm();
  return refuse("files_unavailable");
}

/** A captured file as this package's readers read it, by ranges. */
export const sourceOf = (state: SafetyState, ctx: CallContext, row: FileRow): RangeSource => ({
  size: row.bytes,
  read: async (offset, length) => {
    if (length === 0) return new Uint8Array();
    const got = await rangeOf(state, ctx, row, offset, length);
    if (!got.ok) throw new Error(`file safety: the file could not be read (${got.code})`);
    return got.value;
  },
});
