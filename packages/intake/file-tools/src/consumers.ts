// The work this package leaves for the alarm, each kind with when it is next due by what is stored.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { figuresDue, keepLists, listsDue, sendFigures } from "./lists.ts";
import { must } from "./outcome.ts";
import type { ToolsState } from "./state.ts";
import { at, RUN_MS } from "./values.ts";

/** After what arrived was taken up and scanned. */
const PHASE: Phase = must(parsePhase(2), "the phase of this package's consumers");

type Run = (state: ToolsState, ctx: CallContext, until: number) => Promise<boolean>;

const CONSUMERS: readonly (readonly [string, (state: ToolsState) => number | null, Run])[] = [
  ["file-lists", listsDue, keepLists],
  ["file-forward", figuresDue, sendFigures],
];

const instantOf = (due: number | null): Instant | null => (due === null ? null : at(due));

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: ToolsState): readonly ConsumerSpec[] =>
  CONSUMERS.map(([name, due, run]) => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => instantOf(due(state)),
    due: () => instantOf(due(state)),
    run: async (ctx) => ({ endedRows: await run(state, ctx, state.now() + RUN_MS) }),
  }));
