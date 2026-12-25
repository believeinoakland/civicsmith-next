// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { forgetFeed } from "./making.ts";
import { runIn, State } from "./state.ts";
import { TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const REVIEW_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass === "exported" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Every document is due by the feed of `intake/capture` once a copy is put back, so it is enough that the feed is read
 *  from its start. */
export const reviewRebuild: typeof C.reviewRebuild = (handle) => {
  const state = State.of(handle);
  const derived = TABLES.filter((table) => table.derivedFrom.length > 0);
  return {
    owner: PACKAGE_NAME,
    tables: derived.map((table) => table.name),
    rebuild: () => {
      state.transact(null, (tx) => {
        for (const table of derived) runIn(tx, sql`DELETE FROM ${table}`);
        forgetFeed(tx);
        return accept(true);
      });
      return null;
    },
  };
};
