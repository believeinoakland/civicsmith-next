// Starting export: its ops provided, its producers of items registered, its handle made, and what ended exports were
// worked from cleared, the parts of complete copies let go of with it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type AuthoredNature,
  type CallContext,
  type DryRunMismatch,
  type LookNature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { fileKindOf, type Scope } from "@civicsmith/kernel-store";
import type { Exporting, ExportStart } from "../contract.ts";
import { askForCompleteCopyRun, completeCopyAskedRun, letGo, withdrawCompleteCopyRun } from "./asking.ts";
import { EXPORTED_FILES } from "./constants.ts";
import {
  askForCompleteCopy,
  beginExport,
  completeCopyAsked,
  completeExport,
  exportFiles,
  exportLog,
  exportNotices,
  exportProgress,
  leftOutNotices,
  makeManifest,
  manifestPart,
  parserOf,
  takeFile,
  takeMarkers,
  takePage,
  takeRendering,
  takeSourcePage,
  withdrawCompleteCopy,
} from "./declare.ts";
import { exportFilesRun, takeFileRun } from "./files.ts";
import { producersOf } from "./items.ts";
import { beginExportRun, exportLogRun, exportNoticesRun, leftOutNoticesRun } from "./log.ts";
import { completeExportRun, exportProgressRun, makeManifestRun, manifestPartRun } from "./manifest.ts";
import { accept, must } from "./outcome.ts";
import { takeRenderingRun } from "./render.ts";
import { sweep } from "./run.ts";
import { takeSourcePageRun } from "./sources.ts";
import { ExportState } from "./state.ts";
import { takeMarkersRun, takePageRun } from "./take.ts";

type Provided = Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch | "standing_check_mismatch">;

export function startExport(start: ExportStart): Outcome<Exporting, OpNotOwned | OpNameTaken | DryRunMismatch> {
  if (EXPORTED_FILES.some((files) => fileKindOf(start[files]) !== files))
    throw new TypeError("export: a file store was given in another's place");
  const state = new ExportState(start);
  // Serving any call closes registration, so that every page of an export is read by the same readings.
  const provide = <A, T extends JsonValue, C extends string, N extends AuthoredNature | LookNature>(
    op: Op<A, T, C, N>,
    run: (ctx: CallContext, args: A) => Outcome<T, C> | Promise<Outcome<T, C>>,
  ): Provided =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        state.isClosed = true;
        const args = parserOf(op)(given);
        return args.ok ? run(ctx, args.value) : args;
      },
      null,
      null,
    );
  const provisions: readonly Provided[] = [
    provide(completeCopyAsked, (ctx) => completeCopyAskedRun(state, ctx)),
    provide(askForCompleteCopy, (ctx, args) => askForCompleteCopyRun(state, ctx, args)),
    provide(withdrawCompleteCopy, (ctx, args) => withdrawCompleteCopyRun(state, ctx, args)),
    provide(beginExport, (ctx, args) => beginExportRun(state, ctx, args)),
    provide(takePage, (ctx, args) => takePageRun(state, ctx, args)),
    provide(takeMarkers, (ctx, args) => takeMarkersRun(state, ctx, { ...args, scope: args.scope as Scope })),
    provide(takeFile, (ctx, args) => takeFileRun(state, ctx, args)),
    provide(takeSourcePage, (ctx, args) => takeSourcePageRun(state, ctx, args)),
    provide(exportFiles, (_ctx, args) => exportFilesRun(state, args)),
    provide(exportProgress, (_ctx, args) => exportProgressRun(state, args)),
    provide(makeManifest, (ctx, args) => makeManifestRun(state, ctx, args)),
    provide(completeExport, (ctx, args) => completeExportRun(state, ctx, args)),
    provide(manifestPart, (_ctx, args) => manifestPartRun(state, args)),
    provide(exportLog, (ctx, args) => exportLogRun(state, ctx, args)),
    provide(exportNotices, (ctx) => exportNoticesRun(state, ctx)),
    provide(leftOutNotices, (ctx) => leftOutNoticesRun(state, ctx)),
    provide(takeRendering, (ctx, args) => takeRenderingRun(state, ctx, args)),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "standing_check_mismatch") throw new TypeError("export: an op was given a standing check");
    return { ok: false, code: provided.code };
  }
  for (const one of producersOf(state)) must(registerItemProducer(start.items, one), `the producer ${one.name}`);
  state.write(null, (_tx, query) => {
    sweep(state, query);
    return accept(true);
  });
  letGo(state);
  return accept(state as unknown as Exporting);
}
