// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { State } from "./state.ts";
import { TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ASPIRATIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass === "exported").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** No table here is made from another, and the feeds go on past the last position given by the row that left (`GIVEN`
 *  of `tables.ts`), so nothing is left to do. */
export const aspirationsRebuild: typeof C.aspirationsRebuild = (handle) => {
  State.of(handle);
  return { owner: PACKAGE_NAME, tables: [], rebuild: () => null };
};
