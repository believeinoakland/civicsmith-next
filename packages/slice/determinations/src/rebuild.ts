// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { forgetHeard, oweWhole } from "./consumer.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { CURE_TOLD, IN_COPY, NOTED, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** The files and texts of the bundles are the record's rows, and it says what they name. */
export const DETERMINATIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table states what it is derived from. What the consumer keeps to find its way never leaves, so it is begun anew:
 *  its first round looks at everything, and so notes what reads undetermined then, which is nothing that a look settled.
 *  Both feeds follow the clock, and go on past every position given before. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const determinationsRebuild: typeof C.determinationsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      state.transact(null, (tx) => {
        for (const table of [NOTED, IN_COPY, CURE_TOLD]) runIn(tx, sql`DELETE FROM ${table}`);
        forgetHeard(tx);
        return accept(oweWhole(tx));
      });
      state.makeSecret();
      return null;
    },
  };
};
