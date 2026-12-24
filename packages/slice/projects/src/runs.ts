// The shape of what runs an op, taken from the op's own declaration in the contract.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Op } from "@civicsmith/kernel-ops";
import type { ProjectsState } from "./state.ts";

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

/** What runs an op, given its arguments as the op's own parser read them. */
export type RunOf<O> =
  O extends Op<infer A, infer T, infer C, infer _N>
    ? (
        state: ProjectsState,
        ctx: CallContext,
        args: A,
      ) => Promise<Outcome<T, C, { readonly items?: readonly Id<string>[] }>>
    : never;

/** What a call of another package's op that looks answers, for one read page after page. */
export type ReadOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? Outcome<T, string> : never;
