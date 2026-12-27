// What a call works out once and hands on, found again until anything is written: the work of `kernel/ops`.
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

/** The answer of `work`, which is plain data, found again under `key` within the call: the one named, or the one the state
 *  is of. What is so goes under a key that says `held`, and nothing here says what the call may see. */
export const onceIn = <T>(state: State, within: CallContext | null, key: string, work: () => T): T =>
  onceInCall(state.given.ops, within ?? state.within, key, work);
