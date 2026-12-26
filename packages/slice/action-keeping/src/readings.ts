// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { derive } from "./derive.ts";
import { keep, runIn, State } from "./state.ts";
import { ACTION, DEED, DERIVED, FEED, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** No row names a file, a text the record holds or an entry of a history: what an action rests on is told by the edges
 *  of its bundle, which the record exports. */
export const ACTION_KEEPING_READINGS: OwnerReadings = Object.freeze({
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

const AT_ONCE = 100;
/** First the feed, each act in the order done, from a place past any given before: no place travels, so it goes on from
 *  the time itself, which no count of acts has reached. Then each action is worked out, so many a call. */
export const actionKeepingRebuild: typeof C.actionKeepingRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: DERIVED.map((one) => one.name),
    rebuild: (after) => {
      if (after === null) {
        state.transact((tx) => {
          for (const table of DERIVED) runIn(tx, sql`DELETE FROM ${table}`);
          const from = Math.max(state.given.clock.now(), Number(state.kept("position") ?? 0));
          runIn(
            tx,
            sql`INSERT INTO ${FEED} (position, act, action) SELECT ${from} + row_number() OVER (ORDER BY write_order), act, action FROM ${DEED}`,
          );
          const [{ count = 0 } = {}] = state.rows(sql`SELECT count(*) AS count FROM ${DEED}`);
          keep(tx, "position", from + Number(count));
          return accept(true);
        });
        return "0";
      }
      const next = state.rows(
        sql`SELECT action, write_order FROM ${ACTION} WHERE write_order > ${Number(after)} ORDER BY write_order LIMIT ${AT_ONCE}`,
      );
      state.transact((tx) => {
        for (const { action } of next) derive(state, tx, action as C.ActionId);
        return accept(true);
      });
      return next.length < AT_ONCE ? null : String(next.at(-1)?.write_order);
    },
  };
};
