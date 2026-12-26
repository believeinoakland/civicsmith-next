// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./package.ts";
import { State } from "./state.ts";
import { TABLES } from "./tables.ts";

/** The document of a success is the record's row, and the record says what it names. */
export const SUCCESS_RECORDS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table states what it is derived from. The places in both feeds are made of the clock (`placeAfter`), so they go on
 *  past every one given before, and the secret of a page's positions is drawn anew at the first page. */
export const successRecordsRebuild: typeof C.successRecordsRebuild = (successes) => {
  State.of(successes);
  return { owner: PACKAGE_NAME, tables: [], rebuild: () => null };
};
