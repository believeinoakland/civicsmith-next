// What the exported rows name, which is nothing that a check follows; and what is done over the tables once a copy is
// put back.
import { type OwnerReadings, parseActor, run, SAYS_NOTHING, sql, transact } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { State } from "./state.ts";
import { LANDING, TABLES } from "./tables.ts";
import { accept, must } from "./values.ts";

export const TEXT_READINGS: OwnerReadings = Object.freeze({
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

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("intake-text"), "the package's own name as an actor");

/** No table is made from another. A first reading that had not ended, and a whole one beside the text held, never
 *  left the copy (`_waiting`), so the landing that names one is over; one of some pages stands in the text held. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const textRebuild: typeof C.textRebuild = (text) => {
  const state = State.of(text);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      transact(state.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
        must(run(tx, sql`DELETE FROM ${LANDING} WHERE reads <> 'pages'`), "a statement");
        return accept(true);
      });
      return null;
    },
  };
};
