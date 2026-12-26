// Starting: every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { suggestOfficesRun } from "./addressees.ts";
import { changeActionRun, changeWithReasonRun, moveActionRun } from "./changing.ts";
import * as D from "./declare.ts";
import { actionKindsRun } from "./kinds.ts";
import { ACTION_PARSE as PARSE } from "./parsing.ts";
import { State } from "./state.ts";
import { createActionRun } from "./stated.ts";
import { accept, refuse } from "./values.ts";

export const startActions: typeof C.startActions = (start) => {
  const state = new State(start);
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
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
    provide(D.suggestOffices, PARSE.suggestOffices, suggestOfficesRun),
    provide(D.actionKinds, PARSE.actionKinds, actionKindsRun),
    provide(D.createAction, PARSE.createAction, createActionRun),
    provide(D.changeAction, PARSE.changeAction, changeActionRun),
    provide(D.changeWithReason, PARSE.changeWithReason, changeWithReasonRun),
    provide(D.moveAction, PARSE.moveAction, moveActionRun),
  ];
  for (const one of provided) {
    if (one.ok) continue;
    if (one.code === "standing_check_mismatch") throw new TypeError("action: an op without a target was given a check");
    return refuse(one.code);
  }
  return accept(state.handle);
};
