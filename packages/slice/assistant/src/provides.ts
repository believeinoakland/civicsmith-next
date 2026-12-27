// How an op of this package is provided: one form, by which each part gives its own.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  describeOp,
  type Nature,
  type OffendingItems,
  type Op,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import type { Parser } from "./declare.ts";
import type { State } from "./state.ts";

type Provided = ReturnType<typeof provideOp>;
/** An op, its arguments read by its own parser, so that a package's call is held to what a request is. */
export const provides =
  <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: Parser<A>,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
  (state: State, ops: PackageOps): Provided & { readonly op: string } => ({
    op: describeOp(op).name,
    ...provideOp(
      ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    ),
  });
export type Provides = ReturnType<typeof provides>;
