// Starting: the two ops provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type LookNature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PARSE, readWebPage, searchWeb } from "./declare.ts";
import { readRun } from "./page.ts";
import { searchRun } from "./searches.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startRunWeb: typeof C.startRunWeb = (start) => {
  const state = new State(start);
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string>(
    op: Op<A, T, K, LookNature>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const provided = [
    ["search_web", provide(searchWeb, PARSE.searchWeb, searchRun)],
    ["read_web_page", provide(readWebPage, PARSE.readWebPage, readRun)],
  ] as const;
  for (const [of, one] of provided) if (!one.ok) return refuse(one.code, { of });
  return accept(state as object as C.RunWeb);
};
