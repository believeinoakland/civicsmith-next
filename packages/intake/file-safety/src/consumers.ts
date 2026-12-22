// The work file safety leaves for the alarm, each kind with when it is next due by what is stored.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { copiesDue, doCopies } from "./copy.ts";
import { checksDue, runChecks } from "./deeper.ts";
import { clearDue, clearLoose } from "./derived.ts";
import { figuresDue, keepLists, listsDue, sendFigures } from "./lists.ts";
import { must } from "./outcome.ts";
import { scan, scanDue } from "./scan.ts";
import type { SafetyState } from "./state.ts";
import { at, RUN_MS } from "./values.ts";
import { makeViews, viewsDue } from "./view.ts";

/** Files are scanned before anything is made of what came in, so that what is released goes on at the same firing. */
const PHASE: Phase = must(parsePhase(1), "the phase of file safety's consumers");

type Run = (state: SafetyState, ctx: CallContext, until: number) => Promise<boolean>;

const instantOf = (due: number | null): Instant | null => (due === null ? null : at(due));

const first = (...dues: readonly (number | null)[]): number | null => {
  const known = dues.filter((due) => due !== null);
  return known.length === 0 ? null : Math.min(...known);
};

const CONSUMERS: readonly (readonly [string, (state: SafetyState) => number | null, Run])[] = [
  ["file-scan", scanDue, scan],
  [
    "file-view",
    (state) => first(viewsDue(state), copiesDue(state, "waiting")),
    async (state, ctx, until) => {
      const views = await makeViews(state, ctx, until);
      return (await doCopies(state, ctx, until, "waiting")) || views;
    },
  ],
  ["file-deeper", checksDue, runChecks],
  ["file-lists", listsDue, keepLists],
  ["file-forward", figuresDue, sendFigures],
  ["file-clear", clearDue, (state, _ctx, until) => clearLoose(state, until)],
];

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: SafetyState): readonly ConsumerSpec[] =>
  CONSUMERS.map(([name, due, run]) => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => instantOf(due(state)),
    due: () => instantOf(due(state)),
    run: async (ctx) => ({ endedRows: await run(state, ctx, state.now() + RUN_MS) }),
  }));
