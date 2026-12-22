// What guides' exported rows name, for whoever sends an export and whoever receives one: no file, and no text a check
// follows. Pure.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const GUIDES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(Object.fromEntries(TABLES.map((table) => [table.name, SAYS_NOTHING]))),
  accounts: () => ({ items: [], texts: [] }),
});
