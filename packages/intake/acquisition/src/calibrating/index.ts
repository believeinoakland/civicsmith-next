// How faithful each engine was measured to be. What this section offers the others and the contract; its work stands in the
// files beside this one.
import type * as C from "../../contract.ts";
import { State } from "../state.ts";
import { liveFor, worseUnder } from "./measured.ts";

export { calibratingHandlers } from "./acts.ts";
/** `nextOwed`: the earliest instant at which the measurement of an engine not yet marked as owed comes due, `null` for none:
 *  the wake of `text-calibration`. `markOwed`: what that does: it marks the engines whose measurement is owed by now, and
 *  measures none. */
export { markOwed, nextOwed } from "./due.ts";
/** The producer of `ENGINE_WORSE`. */
export { engineItems } from "./items.ts";
/** `liveFor`: the live calibration of an engine at a version. `restOn`: keeps which calibrations a document's current chain
 *  rests on, in place of those before, in the commit that changes the chain, and as a copy is put back. */
export { liveFor, restOn } from "./measured.ts";
/** Whether a document's chain rests on a calibration that measures better than the engine's live one, of whatever
 *  version that is. */
export const restsOnWorse = (state: State, document: string): boolean => worseUnder(state, document).length > 0;

// ---- the contract's own ----

export const liveCalibration: typeof C.liveCalibration = (handle, engine, version) =>
  liveFor(State.of(handle), engine, version);
