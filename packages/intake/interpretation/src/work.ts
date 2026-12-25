// What this package does when it is called: the consumers it registers, and the ops it provides, each op's arguments read
// by its own parser, so that a package's call is held to what a request is.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { interpretRun, openRun } from "./asking.ts";
import { proposedRun } from "./bearing.ts";
import { cellsRun } from "./cells.ts";
import { comparingRun } from "./comparing.ts";
import {
  acceptReading,
  askForReading,
  cellsIn,
  compareCaptures,
  contentOf,
  declineReading,
  documentsNaming,
  interpretedParts,
  interpretPart,
  openPart,
  openReadingProposals,
  PARSE,
  proposedParts,
  proposeReading,
  statedReadings,
  stateReading,
  withdrawStated,
} from "./ops.ts";
import { partsRun } from "./parts.ts";
import { acceptRun, askRun, declineRun, openRun as openProposalsRun, proposeRun, stateRun } from "./proposals.ts";
import { contentRead, namingRun } from "./saying.ts";
import type { State } from "./state.ts";
import { statedRun, withdrawRun } from "./stated.ts";
import { partConsumers } from "./turns.ts";

export type Provided = Outcome<unknown, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch>;

/** Provides an op by its parser and what runs it. */
export const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
  state: State,
  op: Op<A, T, K, N>,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
): Provided =>
  provideOp(
    state.given.ops,
    op,
    async (ctx, given) => {
      const args = parse(given);
      return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    },
    null,
    null,
  );

export const consumersOf = (state: State): readonly ConsumerSpec[] => partConsumers(state);
export const providedOf = (state: State): readonly Provided[] => [
  provide(state, contentOf, PARSE.contentOf, async (_, ctx, args) =>
    contentRead(state as object as C.Interpreting, ctx, { ...args, document: args.document as Id<string> }),
  ),
  provide(state, documentsNaming, PARSE.documentsNaming, async (_, ctx, args) => namingRun(state, ctx, args)),
  provide(state, compareCaptures, PARSE.compareCaptures, comparingRun),
  provide(state, interpretedParts, PARSE.interpretedParts, async (_, ctx, args) => partsRun(state, ctx, args)),
  provide(state, openPart, PARSE.openPart, openRun),
  provide(state, interpretPart, PARSE.interpretPart, interpretRun),
  provide(state, proposedParts, PARSE.proposedParts, async (_, ctx, args) => proposedRun(state, ctx, args)),
  provide(state, cellsIn, PARSE.cellsIn, cellsRun),
  provide(state, askForReading, PARSE.askForReading, askRun),
  provide(state, proposeReading, PARSE.proposeReading, async (_, ctx, args) => proposeRun(state, ctx, args)),
  provide(state, openReadingProposals, PARSE.openReadingProposals, async (_, ctx, args) =>
    openProposalsRun(state, ctx, args),
  ),
  provide(state, acceptReading, PARSE.acceptReading, acceptRun),
  provide(state, declineReading, PARSE.declineReading, async (_, ctx, args) => declineRun(state, ctx, args)),
  provide(state, stateReading, PARSE.stateReading, stateRun),
  provide(state, withdrawStated, PARSE.withdrawStated, withdrawRun),
  provide(state, statedReadings, PARSE.statedReadings, async (_, ctx, args) => statedRun(state, ctx, args)),
];
