// What capture's exported rows name, for whoever sends an export and whoever receives one: each file a document holds
// as a captured file. Its other rows name none that `held_file` does not.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { HELD_FILE, TABLES } from "./tables.ts";

const HOLDS: TableReading = {
  says: ["names"],
  read: ({ capture, bytes }) =>
    typeof capture !== "string"
      ? null
      : {
          names: [
            {
              held: "file",
              files: "captured",
              sha256: capture as Sha256Hex,
              size: typeof bytes === "number" || typeof bytes === "bigint" ? Number(bytes) : null,
            },
          ],
          texts: [],
          wholes: [],
          history: [],
          standsAt: [],
        },
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0).map(
        (table) => [table.name, table === HELD_FILE ? HOLDS : SAYS_NOTHING],
      ),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
