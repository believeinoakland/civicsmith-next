// How faithful each engine was measured to be. What this section offers the others and the contract; its work stands in the
// files beside this one.
import type { Chain } from "@civicsmith/found-text-chain";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { ENGINE_WORSE } from "../items.ts";
import type { Handlers } from "../ops.ts";
import type { CALIBRATING_OPS } from "../ops-calibrating.ts";
import type { State } from "../state.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();

export const calibratingHandlers: Handlers<typeof CALIBRATING_OPS> = {
  calibrations: unwrittenAsync,
  recordCalibration: unwrittenAsync,
  measureEngine: unwrittenAsync,
  signalEngine: unwrittenAsync,
  restingOnWorse: unwrittenAsync,
};
/** The earliest instant at which the measurement of an engine not yet marked as owed comes due, `null` for none: the wake
 *  of `text-calibration`. UNWRITTEN: none ever does. */
export const nextOwed = (_state: State): Instant | null => null;
/** What `text-calibration` does: marks the engines whose measurement is owed by now, and measures none. */
export const markOwed = (_state: State): void => unwritten();
/** The producer of `ENGINE_WORSE`. */
export const engineItems = (_state: State): ItemProducerSpec => ({
  name: "engines_worse",
  raises: [ENGINE_WORSE],
  read: unwrittenAsync,
});
/** Keeps which calibrations a document's current chain rests on, in place of those before, in the commit that changes the
 *  chain, and as a copy is put back. UNWRITTEN: it does nothing. */
export const restOn = (_state: State, _tx: Transaction, _document: string, _chain: Chain | null): void => undefined;
/** Whether a document's chain rests on a calibration that measures better than the engine's live one, of whatever
 *  version that is. */
export const restsOnWorse = (_state: State, _document: string): boolean => unwritten();

// ---- the contract's own ----

/** UNWRITTEN: no engine is measured. */
export const liveCalibration: typeof C.liveCalibration = () => null;
