// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { startAnew } from "./consumer.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { State } from "./state.ts";
import { TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** No row names a file, a text or a history: a document is named by its id, which is the record's to follow. */
export const NORM_ANSWERS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table states what it is derived from. What was noted, the places found, the feed and the secret never leave, so the
 *  consumer begins anew, and its first round notes how each reads then. The feed follows the clock, and goes on past every
 *  position given before. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const normAnswersRebuild: typeof C.normAnswersRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      state.transact(null, (tx) => accept(startAnew(tx)));
      state.makeSecret();
      return null;
    },
  };
};
