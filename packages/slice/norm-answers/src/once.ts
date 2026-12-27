// What a call works out once and hands on, found again until anything is written: the work of `kernel/ops`.
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

/** The answer of `work`, which is plain data, found again under `key` within the one working that the state is of
 *  (`State.apart`), or else within the call: the one named, or the one the state answers. What is so goes under a key that
 *  says `held`, and nothing here says what the call may see. */
export function onceIn<T>(state: State, within: CallContext | null, key: string, work: () => T): T {
  const { found } = state;
  if (found?.has(key) === true) return found.get(key) as T;
  const answer = onceInCall(state.given.ops, found === null ? (within ?? state.within) : null, key, work);
  found?.set(key, answer);
  return answer;
}
