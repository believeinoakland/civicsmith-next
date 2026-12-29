// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { looksUnsaid } from "./beside.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { COMING, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const WATCHES_READINGS: OwnerReadings = Object.freeze({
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
});

/** The coming meetings are dropped: the consumer then finds every body owed, and a read meanwhile works one out. The
 *  feed of notes needs nothing, since its positions are instants (`flags.ts`), nor does the secret of positions, which
 *  is drawn anew as it is first asked for. */
export const watchesRebuild: typeof C.watchesRebuild = (watches) => {
  const state = State.of(watches);
  return {
    owner: PACKAGE_NAME,
    tables: [COMING.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${COMING}`);
        // Who said that no AI may look through what they hold is in no copy, so none does until each says that it may.
        looksUnsaid(tx);
        return accept(true);
      });
      return null;
    },
  };
};
