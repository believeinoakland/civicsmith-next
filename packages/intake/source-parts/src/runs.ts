// The shape of the work behind an op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Nature, Op } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

export type RunOf<O> =
  O extends Op<infer A, infer T extends JsonValue, infer K extends string, Nature>
    ? (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K>>
    : never;
