// What the exported rows name.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";

// None of these rows leaves with a copy, so none has a reading.
export const QUESTION_READING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
