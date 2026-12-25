// What the exported rows name: the one table whose rows travel says only whether the gatekeeper is on.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { GATEKEEPER } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INBOX_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [GATEKEEPER.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});
