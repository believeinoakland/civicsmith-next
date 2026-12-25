// Starting restore: its ops provided, its producer of items registered, and its handle made.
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
import { fileKindOf } from "@civicsmith/kernel-store";
import { EXPORTED_FILES } from "@civicsmith/slice-export";
import type { RestoreStart, Restoring } from "../contract.ts";
import { beginRestorationRun, givePartRun, readCopyRun } from "./begin.ts";
import {
  beginRestoration,
  checkPage,
  checkSourcePage,
  completeRestoration,
  filesWanted,
  firstInChoices,
  giveFile,
  givePart,
  judgeCopy,
  letFirstIn,
  letInNotices,
  parserOf,
  readCopy,
  restorationLog,
  restorationProgress,
  writePage,
  writeSourcePage,
} from "./declare.ts";
import { filesWantedRun, giveFileRun } from "./files.ts";
import { producerOf } from "./items.ts";
import { judgeCopyRun } from "./judge.ts";
import { firstInChoicesRun, letFirstInRun, letInNoticesRun } from "./let-in.ts";
import { accept, must } from "./outcome.ts";
import { checkPageRun } from "./pages.ts";
import { checkSourcePageRun, writeSourcePageRun } from "./source-pages.ts";
import { RestoreState } from "./state.ts";
import { completeRestorationRun, restorationLogRun, restorationProgressRun, writePageRun } from "./write.ts";

type Provided = Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch | "standing_check_mismatch">;

export function startRestore(start: RestoreStart): Outcome<Restoring, OpNotOwned | OpNameTaken | DryRunMismatch> {
  if (EXPORTED_FILES.some((files) => fileKindOf(start[files]) !== files))
    throw new TypeError("restore: a file store was given in another's place");
  const state = new RestoreState(start);
  // Serving any call closes registration, so that every page of a copy is read by the same readings.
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
    provide(readCopy, (_ctx, args) => readCopyRun(state, args)),
    provide(beginRestoration, (ctx, args) => beginRestorationRun(state, ctx, args)),
    provide(givePart, (ctx, args) => givePartRun(state, ctx, args)),
    provide(checkPage, (ctx, args) => checkPageRun(state, ctx, args)),
    provide(checkSourcePage, (ctx, args) => checkSourcePageRun(state, ctx, args)),
    provide(giveFile, (ctx, args) => giveFileRun(state, ctx, args)),
    provide(filesWanted, () => filesWantedRun(state)),
    provide(judgeCopy, (ctx) => judgeCopyRun(state, ctx)),
    provide(writePage, (ctx, args) => writePageRun(state, ctx, args)),
    provide(writeSourcePage, (ctx, args) => writeSourcePageRun(state, ctx, args)),
    provide(completeRestoration, (ctx) => completeRestorationRun(state, ctx)),
    provide(letFirstIn, (ctx, args) => letFirstInRun(state, ctx, args)),
    provide(firstInChoices, () => firstInChoicesRun(state)),
    provide(letInNotices, (ctx) => letInNoticesRun(state, ctx)),
    provide(restorationProgress, () => restorationProgressRun(state)),
    provide(restorationLog, (ctx) => restorationLogRun(state, ctx)),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "standing_check_mismatch") throw new TypeError("restore: an op was given a standing check");
    return { ok: false, code: provided.code };
  }
  must(registerItemProducer(start.items, producerOf(state)), "the producer of items");
  return accept(state as unknown as Restoring);
}
