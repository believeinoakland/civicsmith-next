// What the exported rows name: no file, text or history. A row that points to a version names it by its number.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { TABLES } from "./tables.ts";

export const QUESTION_KEEPING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
