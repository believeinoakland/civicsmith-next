// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { FEED_NAMES } from "./feeds.ts";
import { positionOf } from "./heard.ts";
import { runIn, State } from "./state.ts";
import {
  CONTESTING,
  EDITION,
  KEPT,
  LEAVING,
  LISTED,
  LOOKED,
  MOVED_CALCULATION,
  NAMED,
  NOBODYS,
  RESTS,
  TABLES,
} from "./tables.ts";
import { accept } from "./values.ts";

export const REEVALUATION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table states what it is derived from: what the consumer keeps to find its way never leaves, and it makes that again
 *  by reading every feed from the start and looking at each finding whole. Both feeds here follow the clock, and so go
 *  on past every position given. */
export const reevaluationRebuild: typeof C.reevaluationRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      state.transact(null, (tx) => {
        for (const table of [RESTS, NAMED, MOVED_CALCULATION, LOOKED, LISTED, NOBODYS, CONTESTING, EDITION, LEAVING])
          runIn(tx, sql`DELETE FROM ${table}`);
        for (const feed of FEED_NAMES) runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${positionOf(feed)}`);
        return accept(true);
      });
      return null;
    },
  };
};
