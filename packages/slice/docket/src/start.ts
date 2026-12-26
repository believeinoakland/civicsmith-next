// Starting: every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { declineRun, markRun, restateRun, takeBackRun } from "./acts.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunging.ts";
import { arrivalsRun, fileRun } from "./filing.ts";
import { filingsRun, readRun } from "./reads.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startDocket: typeof C.startDocket = (start) => {
  const state = new State(start);
  state.secret();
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
    provide(D.arrivalsToName, PARSE.arrivalsToName, arrivalsRun),
    provide(D.fileToDocket, PARSE.fileToDocket, fileRun),
    provide(D.filings, PARSE.filings, filingsRun),
    provide(D.readFiling, PARSE.readFiling, readRun),
    provide(D.restateFiling, PARSE.restateFiling, restateRun),
    provide(D.takeBackFiling, PARSE.takeBackFiling, takeBackRun),
    provide(D.declineFiling, PARSE.declineFiling, declineRun),
    provide(D.markPressure, PARSE.markPressure, markRun),
    provide(D.expungeFromDocket, PARSE.expungeFromDocket, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  const held: object = state;
  return accept(held as C.Docket);
};
