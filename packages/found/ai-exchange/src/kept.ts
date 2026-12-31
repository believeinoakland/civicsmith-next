import type { Counts, Job, JsonValue, Outcome, State } from "../contract.ts";

const unbuilt = (): never => {
  throw new Error("not built yet");
};
export const takenUp = (_: Job, __: JsonValue): State | null => unbuilt();
export const outcomeOf = (_: Job, __: State): Outcome | null => unbuilt();
export const countsOf = (_: Job, __: State): Counts => unbuilt();
