// Starting: what is registered with other packages, every op provided, and the handle made.
import { registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { sayBearingRun, sideBySideRun } from "./bearings.ts";
import * as D from "./declare.ts";
import { dimensionOf } from "./dimension.ts";
import { holdRun, hypothesesRun, hypothesisFor, readRun, reviseRun, withdrawRun } from "./hypotheses.ts";
import { Look } from "./named.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startUnderstanding: typeof C.startUnderstanding = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    // From here a hypothesis' id is one the record knows, and `heldAndVisible` answers for it.
    [
      "kernel/record",
      () =>
        registerRowKind(start.record, D.HYPOTHESIS_ID, (id, ctx) => hypothesisFor(new Look(state, ctx), id) !== null),
    ],
    [
      "kernel/dimension",
      () => {
        const kinds = registerDimension(start.dimension, dimensionOf(state));
        if (kinds.ok) state.hunch = kinds.value[0] ?? null;
        return kinds;
      },
    ],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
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
  const { PARSE } = D;
  const provided = [
    provide(D.holdHypothesis, PARSE.holdHypothesis, holdRun),
    provide(D.reviseHypothesis, PARSE.reviseHypothesis, reviseRun),
    provide(D.withdrawHypothesis, PARSE.withdrawHypothesis, withdrawRun),
    provide(D.hypotheses, PARSE.hypotheses, hypothesesRun),
    provide(D.readHypothesis, PARSE.readHypothesis, readRun),
    provide(D.sayBearing, PARSE.sayBearing, sayBearingRun),
    provide(D.weighSideBySide, PARSE.weighSideBySide, sideBySideRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Understanding);
};
