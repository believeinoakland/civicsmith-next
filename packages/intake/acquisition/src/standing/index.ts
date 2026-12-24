// How a document stands: following whether it is in use, the consumers' runs, what others are told as a reading ends,
// and removing it for good. What this section offers the others and the contract; its work stands in the files beside.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { STANDING_OPS } from "../ops-standing.ts";
import { PACKAGE_NAME } from "../package.ts";
import type { Workers } from "../queue.ts";
import { TABLES } from "../tables.ts";
import { accept, refuse } from "../values.ts";
import { bytesWorker } from "./altered.ts";
import { leavingWorkers } from "./leaving.ts";
import { textShown } from "./shown.ts";

export const standingHandlers: Handlers<typeof STANDING_OPS> = {
  textOf: async (state, ctx, { document }) => {
    const shown = textShown(state, ctx, document);
    return shown === null ? refuse("document_unknown") : accept(shown);
  },
};

/** What `text-reading` does beside reading: rows that no longer stand, a register's kept file, and bytes in doubt. */
export const standingWorkers: Pick<Workers, "clearing" | "leaving" | "bytes"> = {
  ...leavingWorkers,
  bytes: bytesWorker,
};

export { type Ending, readingItems, readingsAfter, textEnded } from "./ended.ts";
/** What `text-reading` follows before it takes up its lane: whether each document is in use. */
export { followUse, useWaits } from "./following.ts";
export { acquisitionRebuild, unitsHeld } from "./held.ts";
export { forgetText } from "./leaving.ts";
export { captureAsked, heldSource, mentionSource, repairReader } from "./looked.ts";
export { againOf, betterOf, textShown, textStateOf, textStatesOf } from "./shown.ts";

/** That no exported row names anything a check follows. */
export const ACQUISITION_READINGS: typeof C.ACQUISITION_READINGS = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
}) satisfies OwnerReadings;
