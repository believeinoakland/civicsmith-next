// The shape of what runs an op, taken from the op's own declaration in the contract.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import type { DraftsState } from "./state.ts";

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;

/** What runs an op, given its arguments as the op's own parser read them. */
export type RunOf<O> =
  O extends Op<infer A, infer T, infer C, infer _N>
    ? (state: DraftsState, ctx: CallContext, args: A) => Promise<Outcome<T, C, OffendingItems>>
    : never;
