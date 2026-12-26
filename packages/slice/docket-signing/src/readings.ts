// What the exported rows name. No table is declared yet, so no reading is stated.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";

export const DOCKET_SIGNING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
