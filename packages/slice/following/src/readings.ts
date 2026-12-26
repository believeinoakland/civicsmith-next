// What the exported rows name, and what is done over the tables once a copy is put back.
import { instantAt } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { State } from "./state.ts";
import { TABLES } from "./tables.ts";
import { upkeepPart } from "./upkeep.ts";

export const FOLLOWING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table is made from another, so there is the day's upkeep alone, a part in each call. What the feed of words
 *  expunged under a hold needs is in how its positions are numbered (`UNDER_HOLD`). */
export const followingRebuild: typeof C.followingRebuild = (following) => {
  const state = State.of(following);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => (upkeepPart(state, instantAt(state.given.clock.now(), "millisecond")).isDone ? null : "upkeep"),
  };
};
