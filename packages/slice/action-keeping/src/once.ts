// What a call works out once and hands on, found again until anything is written: the determinations an action rests on.
// What the call sees of them and what is so are two answers, and are kept under two keys.
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type DeterminationHeld, type DeterminationId, determinationsHeld } from "@civicsmith/slice-determinations";
import type { OutcomeAccepted } from "../contract.ts";
import type { State } from "./state.ts";

type Judged = readonly (DeterminationHeld | null)[];

/** Each as the call sees it, `null` for one that it may not. */
export const judgedSeen = ({ given }: State, ctx: CallContext, ids: readonly DeterminationId[]): Judged =>
  ids.length === 0
    ? []
    : onceInCall(given.ops, ctx, `seen ${ids.join(" ")}`, () => determinationsHeld(given.determinations, ctx, ids));
/** Each as the whole record has it, for what is shown to nobody; `within` is the call in which that is asked. */
export const judgedWhole = ({ given }: State, within: CallContext | null, ids: readonly DeterminationId[]): Judged =>
  ids.length === 0
    ? []
    : onceInCall(given.ops, within, `held ${ids.join(" ")}`, () =>
        determinationsHeld(given.determinations, given.whole(), ids),
      );
/** Which outcomes the accepted cases of other teams state, which every imported case is read for. */
export const acceptedNow = ({ given }: State, within: CallContext | null): readonly OutcomeAccepted[] =>
  onceInCall(given.ops, within, "outcomes accepted", () => given.accepted?.() ?? []);
