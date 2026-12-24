// Starting determinations: what the record is told of its bundles, its producer of items, its consumer, every op
// provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import {
  registerCheck,
  registerEdgeKind,
  registerFileReferences,
  registerFocusReader,
  registerReleaseJudge,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { CURES, focusOf, formedCheck } from "./bundles.ts";
import { carriedRun, carryRun, withdrawRun } from "./carrying.ts";
import { asideRun, askRun, fromRun, openRun, proposeRun } from "./comparing.ts";
import { addressedRun, ofRun, recordRun, reviseRun } from "./consequences.ts";
import { standingConsumer } from "./consumer.ts";
import { endRun, linkRun } from "./cures.ts";
import * as D from "./declare.ts";
import { determineRun, reevaluateRun, supersedeRun } from "./determining.ts";
import { expungeRun } from "./expunge.ts";
import { TYPES } from "./ids.ts";
import { producer } from "./items.ts";
import { accept, refuse } from "./outcome.ts";
import { listRun, readRun } from "./reading.ts";
import { DeterminationsState } from "./state.ts";
import * as success from "./success.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startDeterminations: typeof C.startDeterminations = (start) => {
  const state = new DeterminationsState(start);
  const held: object = state;
  const handle = held as C.Determinations;
  // Drawn now, so that no read has to.
  state.secret();
  const { record, items, scheduler } = start;
  // canon:8cyw13 — The vocabulary of edge kinds is closed
  const cures = (): Registered => {
    const kind = registerEdgeKind(record, CURES.name, CURES.meaning);
    if (kind.ok) state.cures = kind.value;
    return kind;
  };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", cures],
    ["kernel/record", () => registerCheck(record, formedCheck)],
    ...Object.values(TYPES).flatMap(({ name }) => [
      ["kernel/record", () => registerFocusReader(record, name, focusOf)] as const,
      // What a project's publisher opens is read here, and the record's own restriction stays: nothing cites it from
      // outside.
      ["kernel/record", () => registerReleaseJudge(record, name, () => false)] as const,
      ["kernel/record", () => registerFileReferences(record, name, () => [])] as const,
    ]),
    ["kernel/notice", () => registerItemProducer(items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(scheduler, standingConsumer(state))],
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
      state: DeterminationsState,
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
    provide(D.determine, PARSE.determine, determineRun),
    provide(D.supersede, PARSE.supersede, supersedeRun),
    provide(D.reevaluate, PARSE.reevaluate, reevaluateRun),
    provide(D.readDetermination, PARSE.readDetermination, readRun),
    provide(D.determinations, PARSE.determinations, listRun),
    provide(D.askForComparison, PARSE.askForComparison, askRun),
    provide(D.proposeComparison, PARSE.proposeComparison, proposeRun),
    provide(D.openComparisons, PARSE.openComparisons, openRun),
    provide(D.setComparisonAside, PARSE.setComparisonAside, asideRun),
    provide(D.comparisonFrom, PARSE.comparisonFrom, fromRun),
    provide(D.recordConsequence, PARSE.recordConsequence, recordRun),
    provide(D.reviseConsequence, PARSE.reviseConsequence, reviseRun),
    provide(D.stateAddressed, PARSE.stateAddressed, addressedRun),
    provide(D.consequencesOf, PARSE.consequencesOf, ofRun),
    provide(D.linkCure, PARSE.linkCure, linkRun),
    provide(D.endCure, PARSE.endCure, endRun),
    provide(D.recordSuccess, PARSE.recordSuccess, success.recordRun),
    provide(D.successRecords, PARSE.successRecords, success.listRun),
    provide(D.readSuccess, PARSE.readSuccess, success.readRun),
    provide(D.carryOutcome, PARSE.carryOutcome, carryRun),
    provide(D.withdrawCarried, PARSE.withdrawCarried, withdrawRun),
    provide(D.outcomesCarried, PARSE.outcomesCarried, carriedRun),
    provide(D.expungeFromDeterminations, PARSE.expungeFromDeterminations, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handle);
};
