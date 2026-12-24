// The files members bring, part by part, and the sources that hold no bytes.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Kept } from "./keep.ts";
import type { Run, State } from "./state.ts";
import type { UploadRow } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const beginUploadRun: Run<typeof C.beginUpload> = () => notWritten("beginUploadRun");
export const putUploadPartRun: Run<typeof C.putUploadPart> = () => notWritten("putUploadPartRun");
export const finishUploadRun: Run<typeof C.finishUpload> = () => notWritten("finishUploadRun");
export const openUploadsRun: Run<typeof C.openUploads> = () => notWritten("openUploadsRun");
export const abandonUploadRun: Run<typeof C.abandonUpload> = () => notWritten("abandonUploadRun");
export const recordUncapturedRun: Run<typeof C.recordUncaptured> = () => notWritten("recordUncapturedRun");

/** An upload of the caller's own whose parts have all come, its bytes held and found to be its digest's, for an act
 *  that takes it in place of filing it; one that is not is dropped, as `finishUpload` drops it. */
export const uploadHeld = (
  _state: State,
  _ctx: CallContext,
  _upload: string,
): Promise<
  Outcome<
    { readonly row: UploadRow; readonly kept: Kept },
    C.UploadUnknown | C.UploadIncomplete | C.DigestMismatch | C.FilesUnavailable
  >
> => notWritten("uploadHeld");
/** Ends an upload in the transaction that took its bytes; `false` where it is open no more, and nothing is to be taken. */
export const spendUpload = (_tx: Transaction, _state: State, _upload: C.UploadId): boolean => notWritten("spendUpload");

/** When the next upload is dropped, nothing new having come for seven days. */
export const nextUpload = (_state: State, _now: Instant): Instant | null => untilWritten("nextUpload", null);
/** Drops such uploads with their parts. */
export const dropUploads = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("dropUploads");
