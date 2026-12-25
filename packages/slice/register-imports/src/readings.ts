// What the exported rows name, and, once it is written, what is done over the tables once a copy is put back.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";

// A table whose rows travel gets its reading here as it is written.
export const REGISTER_IMPORTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
