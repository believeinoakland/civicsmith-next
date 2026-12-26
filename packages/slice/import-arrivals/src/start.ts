// Starting this package: what its acts cover registered with fetch and provenance, what `slice/import` asks of it, its
// consumers, every op provided, and its handle made.
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { type ConsumerSpec, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import { joinTransaction } from "@civicsmith/kernel-store";
import { registerArrivals } from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import {
  addFileRun,
  bringingsRun,
  checkAgainRun,
  completeRun,
  finishRun,
  importRun,
  openRun,
  putPieceRun,
  stopRun as stopBringingRun,
  takeUpRun,
} from "./acting.ts";
import { bringDue, bringOn } from "./bringing.ts";
import { forgetSaidOf, isAwaited, keepChecked } from "./bringings.ts";
import * as D from "./declare.ts";
import { expungeEntryRun } from "./expunge.ts";
import { producer } from "./items.ts";
import { actsSeen, mandates } from "./mandates.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ArrivalsState, handleOf } from "./state.ts";
import {
  docketsDue,
  entriesRun,
  isWatched,
  readDockets,
  readNowRun,
  stopRun as stopWatchingRun,
  watchReadRun,
  watchRun,
} from "./watching.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** After the packages whose work these rest on: capture files what a case brought before it is scanned. */
const PHASE = must(parsePhase(6), "the phase of import's consumers");
// canon:m7q03v — What hangs on the alarm
// canon:mx4jbd — A consumer declares when it wakes, whether it is due, and what to do; the work is its owner's
function consumersOf(state: ArrivalsState): readonly ConsumerSpec[] {
  const consumer = (
    name: C.ImportConsumer,
    due: (state: ArrivalsState) => ReturnType<ConsumerSpec["wake"]>,
    run: (state: ArrivalsState, ctx: CallContext) => ReturnType<ConsumerSpec["run"]>,
  ): ConsumerSpec => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => due(state),
    due: () => due(state),
    run: (ctx) => run(state, ctx),
  });
  return [consumer("import-bring", bringDue, bringOn), consumer("import-dockets", docketsDue, readDockets)];
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startImportArrivals: typeof C.startImportArrivals = (start) => {
  const state = new ArrivalsState(start);
  // Drawn now, so that no read has to.
  state.secret();
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "slice/import",
      () =>
        registerArrivals(start.within, {
          watched: (imported) => isWatched(state, imported),
          awaited: (edition) => isAwaited(state, edition),
          checked: (its, edition) => keepChecked(state, joinTransaction(its, start.store), edition),
          forgets: (its, imported) => forgetSaidOf(state, joinTransaction(its, start.store), imported),
        }),
    ],
    ["kernel/provenance", () => registerActReader(start.provenance, "import", actsSeen(state))],
    ["intake/fetch", () => registerMandateReader(start.fetching, "import", mandates(state))],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ...consumersOf(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (
      state: ArrivalsState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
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
    provide(D.importFromAddress, PARSE.importFromAddress, importRun),
    provide(D.openBringing, PARSE.openBringing, openRun),
    provide(D.addFile, PARSE.addFile, addFileRun),
    provide(D.putPiece, PARSE.putPiece, putPieceRun),
    provide(D.finishFiles, PARSE.finishFiles, finishRun),
    provide(D.completeWith, PARSE.completeWith, completeRun),
    provide(D.bringings, PARSE.bringings, bringingsRun),
    provide(D.takeUpBringing, PARSE.takeUpBringing, takeUpRun),
    provide(D.stopBringing, PARSE.stopBringing, stopBringingRun),
    provide(D.checkAgain, PARSE.checkAgain, checkAgainRun),
    provide(D.watchDocket, PARSE.watchDocket, watchRun),
    provide(D.stopWatching, PARSE.stopWatching, stopWatchingRun),
    provide(D.readDocketNow, PARSE.readDocketNow, readNowRun),
    provide(D.docketWatch, PARSE.docketWatch, watchReadRun),
    provide(D.docketSeen, PARSE.docketSeen, entriesRun),
    provide(D.expungeDocketEntry, PARSE.expungeDocketEntry, expungeEntryRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handleOf(state));
};
