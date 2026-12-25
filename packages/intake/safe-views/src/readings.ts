// What this package's exported rows name: it exports none, since a view is made again where it is asked for.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SAFE_VIEWS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
