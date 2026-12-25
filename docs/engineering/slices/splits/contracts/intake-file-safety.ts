// What the contract of `intake/file-safety` gains for the family of `intake/acquisition`, and nothing else of it: whether
// stored bytes are still those captured is that package's fact alone, and `intake/text`, `intake/interpretation` and
// `intake/acquisition` rest on it. It lands before the code of those three.
//
// In the comment on `startFileSafety`, after "and does both again each week, a safe copy's scan too": ", and each day of a
// file held for `file_altered`, until it is the captured one again". The items stand after `useChangesAfter`.

import type { FileAbsent } from "@civicsmith/intake-captured-files";
import type { DocumentUnknown, FileSafety, FileUnknown } from "@civicsmith/intake-file-safety";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { FilesUnavailable } from "@civicsmith/kernel-store";

// ---- whether stored bytes are still those captured ----

/** Whether a file's stored bytes are those captured, as reading all of them says: they are; they are not; or they are
 *  still being read. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type BytesJudged = "captured" | "altered" | "under_way";
/** Takes the handle, the call's context, a document, one of its files (`null` for its capture) that a worker said is not
 *  the bytes captured, and when it said so, and judges that by reading the stored file whole; or refuses. `altered`: the
 *  file is held for `file_altered` now, by this reading or another, in a commit that does all a withdrawal does
 *  (`useChangesAfter`). `captured`: one begun at that instant or later found it whole. `under_way`: it is too large for
 *  this call, or another call reads it; `file-scan` ends it, and whoever waits asks again with the same instant. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:tnxf4b — The removal of cited material is never silent
export declare const judgeBytes: (
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  since: Instant,
) => Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>>;
/** Takes the handle, a document and one of its files, and returns the instant at which its bytes were last found to be
 *  those captured after they had been found altered, `null` where they never were. What was read of the file before then
 *  may be of other bytes, and whoever keeps it gives it no more. Internal: it applies no sight. */
export declare const soundSince: (safety: FileSafety, document: Id<string>, file: Sha256Hex | null) => Instant | null;
