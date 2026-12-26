// What the exported rows name: ids alone, and no file, text or history.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { TABLES } from "./tables.ts";

export const DOCKET_SIGNING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(TABLES.filter((one) => one.exportClass !== "never").map((one) => [one.name, SAYS_NOTHING])),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
