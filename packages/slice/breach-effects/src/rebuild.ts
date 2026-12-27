// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { CURE_TOLD, IN_COPY, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** The files and texts of the bundles are the record's rows, and it says what they name. */
export const BREACH_EFFECTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table states what it is derived from. Which newer copies the pieces were compared with, and how each cure stood when
 *  that was last told, never leave, so both are begun anew by the next round of `slice/determinations`. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const breachEffectsRebuild: typeof C.breachEffectsRebuild = (handle) => ({
  owner: PACKAGE_NAME,
  tables: [],
  rebuild: () => {
    State.of(handle).transact(null, (tx) => {
      for (const table of [IN_COPY, CURE_TOLD]) runIn(tx, sql`DELETE FROM ${table}`);
      return accept(true);
    });
    return null;
  },
});
