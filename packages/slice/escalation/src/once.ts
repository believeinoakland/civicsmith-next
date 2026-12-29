// What a call works out once and hands on, found again until anything is written: each determination, as it is so and as
// the call sees it. The two are different answers, and are kept under two keys.
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type DeterminationHeld, determinationOf } from "@civicsmith/slice-determinations";
import type { State } from "./state.ts";

type Held = DeterminationHeld | null;
const read = ({ given }: State, ctx: CallContext, determination: string): Held => {
  const found = determinationOf(given.determinations, ctx, determination);
  return found.ok ? found.value : null;
};
/** A determination as the whole record has it, for what is shown to nobody; `null` where it can't be read. */
export const heldWhole = (state: State, determination: string): Held =>
  onceInCall(state.given.ops, state.within, `held ${determination}`, () =>
    read(state, state.given.whole(), determination),
  );
/** The same as the call sees it; `null` for one that it may not. */
export const heldSeen = (state: State, ctx: CallContext, determination: string): Held =>
  onceInCall(state.given.ops, ctx, `seen ${determination}`, () => read(state, ctx, determination));
