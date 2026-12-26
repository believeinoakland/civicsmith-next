// How a breach stands now, as `slice/determinations` has it.
import { type BreachStands, breachStands } from "@civicsmith/slice-determinations";
import type { State } from "./state.ts";

/** How the breach of a determination that is held stands. */
export function breachOf(state: State, determination: string): BreachStands["is"] {
  const stands = breachStands(state.given.determinations, determination as never);
  if (stands === null) throw new TypeError("escalation: a determination that was just read is held no more");
  return stands.is;
}
