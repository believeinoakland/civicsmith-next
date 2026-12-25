// What the exported rows name: nothing a check follows.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { PUT_BACK } from "./tables.ts";

export const SOURCE_PARTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [PUT_BACK.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});
