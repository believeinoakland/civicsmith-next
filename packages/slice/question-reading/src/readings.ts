// What the exported rows name, and, once it is written, what is done over the tables once a copy is put back.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";

// None of these rows leaves with a copy, so none has a reading.
export const QUESTION_READING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
