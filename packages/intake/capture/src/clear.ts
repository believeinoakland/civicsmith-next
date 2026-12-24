// Removing the files that no row names any longer.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

/** When a file next may be cleared: one let go, one whose intent or spool ran out, or one a purge left. */
export const nextClear = (_state: State, _now: Instant): Instant | null => untilWritten("nextClear", null);
/** Removes such files, each marked first in a transaction that saw that nothing names it, its open uploads abandoned. */
export const clearFiles = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("clearFiles");
