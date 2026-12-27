// What a call works out once and hands on. Until `kernel/ops` keeps it for a call, the work is done each time: this file
// alone changes then (docs/engineering/slices/contracts/determinations-answers.md, section 4).
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

/** The answer of `work`, found again under `key` within the call. What is so goes under a key that says `held`, and what
 *  the call may see under one that says `seen`. */
export const onceIn = <T>(_state: State, _within: CallContext | null, _key: string, work: () => T): T => work();
