// What the exported rows name, and what is done over the tables once a team's copy is put back.

import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { moveKept, runIn, State } from "./state.ts";
import { KEPT_FILE, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const REGISTERS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const AT_A_TIME = 500;
/** No table is made from others: a kept file waits again for its index, which is a derived file that no copy has. Both
 *  feeds go on by themselves, since each one's last number comes back with the rows. */
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registersRebuild: typeof C.registersRebuild = (registers) => {
  const state = State.of(registers);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: (after) => {
      const rows = state.rows(
        sql`SELECT n FROM ${KEPT_FILE} WHERE n > ${Number(after ?? 0)} ORDER BY n LIMIT ${AT_A_TIME}`,
      );
      state.transact(null, (tx) => {
        for (const { n } of rows) {
          moveKept(tx, Number(n), "put_back");
          runIn(tx, sql`UPDATE ${KEPT_FILE} SET searched = NULL WHERE n = ${Number(n)}`);
        }
        return accept(true);
      });
      const last = rows.at(-1);
      return last === undefined ? null : String(last.n);
    },
  };
};
