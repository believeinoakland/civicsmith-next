// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { keep, runIn, State } from "./state.ts";
import { DEED, FEED, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** No row names a file, a text the record holds or an entry of a history: a passage is named by its document's id. */
export const ACTION_DATES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((one) => one.exportClass !== "never" && one.derivedFrom.length === 0).map((one) => [
        one.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** The feed is made again, each act in the order done, from a place past any given before: no place travels, so it goes
 *  on from the time itself, which no count of acts has reached. That a date's passing was told is a line of the history,
 *  so it isn't told again. */
export const actionDatesRebuild: typeof C.actionDatesRebuild = (dates) => {
  const state = State.of(dates);
  return {
    owner: PACKAGE_NAME,
    tables: [FEED.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${FEED}`);
        const from = Math.max(state.given.clock.now(), Number(state.kept("position") ?? 0));
        runIn(
          tx,
          sql`INSERT INTO ${FEED} (position, act, action) SELECT ${from} + row_number() OVER (ORDER BY write_order), act, action FROM ${DEED}`,
        );
        const [{ count = 0 } = {}] = state.rows(sql`SELECT count(*) AS count FROM ${DEED}`);
        keep(tx, "position", from + Number(count));
        return accept(true);
      });
      return null;
    },
  };
};
