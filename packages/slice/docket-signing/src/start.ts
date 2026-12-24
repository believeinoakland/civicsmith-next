// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import * as D from "./declare.ts";
import { docketOwesRun } from "./owed.ts";
import { prepareEntryRun } from "./prepare.ts";
import { type Run, State } from "./state.ts";
import { accept, type Parser, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startDocketSigning: typeof C.startDocketSigning = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: Parser<A>,
    run: Run<Op<A, T, K, N>>,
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
    provide(D.docketOwes, PARSE.docketOwes, docketOwesRun),
    provide(D.prepareEntry, PARSE.prepareEntry, prepareEntryRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.DocketSigning);
};
