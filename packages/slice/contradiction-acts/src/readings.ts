// What this package's exported rows name, for whoever sends an export and whoever receives one; and what is done over
// its tables once a copy is put back. No row names a file, or a text a check follows.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { MADE, TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_ACTS_READINGS: OwnerReadings = Object.freeze({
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

/** Nothing is done here: how far each feed was read never leaves, so the consumer reads each from its start. */
export const CONTRADICTION_REBUILD: OwnerRebuild = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(MADE.map(({ name }) => name)),
  rebuild: () => null,
});
