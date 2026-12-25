// What this package's exported rows name, for whoever sends an export and whoever receives one.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { CITING_PACKAGE } from "./declare.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CITING_READINGS: OwnerReadings = Object.freeze({
  owner: CITING_PACKAGE.name,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
