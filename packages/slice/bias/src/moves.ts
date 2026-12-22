// Where a bias set may move from each state.
import type { SetState } from "../contract.ts";

/** The states a set may move to from each. */
// canon:8ja166 — A bias set moves only along its permitted states
export const MOVES: Readonly<Record<SetState, readonly SetState[]>> = {
  draft: ["proposed", "retired"],
  proposed: ["draft", "adopted", "retired"],
  adopted: ["retired"],
  retired: [],
};
