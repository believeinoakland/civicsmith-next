// The shape of what runs an op, taken from the op's own declaration in the contract.
import type { CallContext, Op } from "@civicsmith/kernel-ops";
import type { Answer } from "./outcome.ts";
import type { DocketState } from "./state.ts";

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

/** What runs an op, given its arguments as the op's own parser read them. */
export type RunOf<O> =
  O extends Op<infer A, infer T, infer C, infer _N>
    ? (state: DocketState, ctx: CallContext, args: A) => Answer<T, C>
    : never;
