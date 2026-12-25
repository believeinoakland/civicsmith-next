// What the exported rows name: no file, text or history. A row that points to a version names it by its number. And what
// is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql, transact } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ITSELF, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { CHANGE, LAST, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const QUESTION_KEEPING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table here is made from another. A copy's tables were read one after another, so the feed may hold a position past
 *  the last that was kept with it. */
export const questionKeepingRebuild: typeof C.questionKeepingRebuild = (held) => {
  const { store } = State.of(held).given;
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      transact(store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${LAST} (name, position) SELECT 'change', coalesce(max(position), 0) FROM ${CHANGE} WHERE true ON CONFLICT (name) DO UPDATE SET position = max(position, excluded.position)`,
        );
        return accept(true);
      });
      return null;
    },
  };
};
