// Starting this package: what it removes with an edition registered with import, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerWrittenOn } from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import * as D from "./declare.ts";
import { expungeRun, writtenOn } from "./expunge.ts";
import { accept, refuse } from "./outcome.ts";
import { endRun, listRun, pairRun, readRun, startRun } from "./rerunning.ts";
import { LensState } from "./state.ts";
import { applyRun, takeOffRun, weighRun } from "./weighing.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startImportLens: typeof C.startImportLens = (start) => {
  const state = new LensState(start);
  const handle: object = state;
  // Drawn now, so that no read has to.
  state.secret();
  const slot = registerWrittenOn(start.within, writtenOn(state));
  if (!slot.ok) return refuse("registration_refused", { package: "slice/import", packageCode: slot.code });

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: LensState, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.weighImported, PARSE.weighImported, weighRun),
    provide(D.applyOwnStatement, PARSE.applyOwnStatement, applyRun),
    provide(D.takeOffStatement, PARSE.takeOffStatement, takeOffRun),
    provide(D.expungeAppliedWords, PARSE.expungeAppliedWords, expungeRun),
    provide(D.startRerun, PARSE.startRerun, startRun),
    provide(D.endRerun, PARSE.endRerun, endRun),
    provide(D.pairFinding, PARSE.pairFinding, pairRun),
    provide(D.readRerun, PARSE.readRerun, readRun),
    provide(D.reruns, PARSE.reruns, listRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handle as C.ImportLens);
};
