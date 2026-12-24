// Section E: what the public docket still owes.
import type * as C from "../contract.ts";
import { type Run, State } from "./state.ts";
import type { Feed } from "./still.ts";
import { accept, refuse } from "./values.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const docketOwesRun: Run<typeof C.docketOwes> = notBuilt;
/** Contradiction's feed, of which `CONFLICT` keeps what was heard of and when. */
export const conflictsHeard: Feed = { waits: () => false, take: async () => false };

export const registerLateDisclosures: typeof C.registerLateDisclosures = (handle, reader) => {
  const state = State.of(handle);
  if (state.late !== null) return refuse("late_disclosures_registered");
  state.late = reader;
  return accept(true);
};
