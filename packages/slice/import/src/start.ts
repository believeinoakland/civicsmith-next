// Starting import: its kind of row registered with the record, what its acts cover with fetch and provenance, its reader
// of accepted findings with question-reading, its producer of items and its consumers, every op provided, and its
// handle made.
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { registerRowKind } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKindOf } from "@civicsmith/kernel-store";
import { registerAcceptedFindings } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { acceptedFindings } from "./acceptances.ts";
import { acceptRun, keepRun, withdrawRun } from "./accepting.ts";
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
import { checkDue, checkOn } from "./checking.ts";
import * as D from "./declare.ts";
import { editionOf, isGone } from "./editions.ts";
import { expungeRun } from "./expunge.ts";
import { fileDue, fileOn, fileRun } from "./filing.ts";
import { clearRun, flagRun } from "./flags.ts";
import { IMPORTED_EDITION_ID } from "./ids.ts";
import { producer } from "./items.ts";
import { actsSeen, mandates } from "./mandates.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  calculationsRun,
  caseRun,
  casesRun,
  checkRun,
  editionRun,
  editionsRun,
  findingsRun,
  gapsRun,
  historyRun,
  materialsRun,
} from "./reads.ts";
import { endRun, listRun, pairRun, readRun, startRun } from "./rerunning.ts";
import { ImportState } from "./state.ts";
import {
  docketsDue,
  entriesRun,
  readDockets,
  readNowRun,
  stopRun as stopWatchingRun,
  watchReadRun,
  watchRun,
} from "./watching.ts";
import { applyRun, takeOffRun, weighRun } from "./weighing.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** After the packages whose work these rest on: capture files what a case brought before it is scanned. */
const PHASE = must(parsePhase(6), "the phase of import's consumers");
// canon:m7q03v — What hangs on the alarm
// canon:mx4jbd — A consumer declares when it wakes, whether it is due, and what to do; the work is its owner's
function consumersOf(state: ImportState): readonly ConsumerSpec[] {
  const consumer = (
    name: C.ImportConsumer,
    due: (state: ImportState) => ReturnType<ConsumerSpec["wake"]>,
    run: (state: ImportState, ctx: CallContext) => ReturnType<ConsumerSpec["run"]>,
  ): ConsumerSpec => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => due(state),
    due: () => due(state),
    run: (ctx) => run(state, ctx),
  });
  return [
    consumer("import-bring", bringDue, bringOn),
    consumer("import-check", checkDue, checkOn),
    consumer("import-file", fileDue, fileOn),
    consumer("import-dockets", docketsDue, readDockets),
  ];
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startImport: typeof C.startImport = (start) => {
  const state = new ImportState(start);
  const held: object = state;
  if (fileKindOf(start.files) !== "imported")
    throw new TypeError("import: the file store given is not of imported files");
  // Drawn now, so that no read has to.
  state.secret();
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () =>
        // canon:aj9ta0 — Every edge's target resolves
        registerRowKind(
          start.record,
          IMPORTED_EDITION_ID,
          (id, ctx) => ctx.class !== "stranger" && (editionOf(state, id) !== null || isGone(state, id)),
        ),
    ],
    ["kernel/provenance", () => registerActReader(start.provenance, "import", actsSeen(state))],
    ["intake/fetch", () => registerMandateReader(start.fetching, "import", mandates(state))],
    ["slice/question-reading", () => registerAcceptedFindings(start.reading, acceptedFindings(held as C.Importing))],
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
      state: ImportState,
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
    provide(D.importedCases, PARSE.importedCases, casesRun),
    provide(D.importedCase, PARSE.importedCase, caseRun),
    provide(D.importedEditions, PARSE.importedEditions, editionsRun),
    provide(D.importedEdition, PARSE.importedEdition, editionRun),
    provide(D.importedCheck, PARSE.importedCheck, checkRun),
    provide(D.importedFindings, PARSE.importedFindings, findingsRun),
    provide(D.importedGaps, PARSE.importedGaps, gapsRun),
    provide(D.importedCalculations, PARSE.importedCalculations, calculationsRun),
    provide(D.importedMaterials, PARSE.importedMaterials, materialsRun),
    provide(D.fileMaterials, PARSE.fileMaterials, fileRun),
    provide(D.weighImported, PARSE.weighImported, weighRun),
    provide(D.applyOwnStatement, PARSE.applyOwnStatement, applyRun),
    provide(D.takeOffStatement, PARSE.takeOffStatement, takeOffRun),
    provide(D.acceptImported, PARSE.acceptImported, acceptRun),
    provide(D.withdrawAcceptance, PARSE.withdrawAcceptance, withdrawRun),
    provide(D.keepAcceptance, PARSE.keepAcceptance, keepRun),
    provide(D.flagImported, PARSE.flagImported, flagRun),
    provide(D.clearFlag, PARSE.clearFlag, clearRun),
    provide(D.importHistory, PARSE.importHistory, historyRun),
    provide(D.watchDocket, PARSE.watchDocket, watchRun),
    provide(D.stopWatching, PARSE.stopWatching, stopWatchingRun),
    provide(D.readDocketNow, PARSE.readDocketNow, readNowRun),
    provide(D.docketWatch, PARSE.docketWatch, watchReadRun),
    provide(D.docketSeen, PARSE.docketSeen, entriesRun),
    provide(D.startRerun, PARSE.startRerun, startRun),
    provide(D.endRerun, PARSE.endRerun, endRun),
    provide(D.pairFinding, PARSE.pairFinding, pairRun),
    provide(D.readRerun, PARSE.readRerun, readRun),
    provide(D.reruns, PARSE.reruns, listRun),
    provide(D.expungeImported, PARSE.expungeImported, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(held as C.Importing);
};
