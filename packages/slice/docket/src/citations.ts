// Section E: the passages a published case cites that a newer copy of their document no longer holds.
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { PHASE, type Run, type State } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const citationsMovedRun: Run<typeof C.citationsMoved> = notBuilt;

export const citedConsumer = (_state: State): ConsumerSpec => ({
  name: "docket-cited",
  phase: PHASE,
  wake: () => null,
  due: () => null,
  holdsItself: false,
  run: notBuilt,
});
