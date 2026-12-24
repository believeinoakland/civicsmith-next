// What this package's exported rows name, for the check of a team's copy: the files each document holds, and nothing
// else. A redacted copy that waits is no document yet, and its row names nothing.

import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { DOCUMENT, PART, TABLES } from "./tables.ts";

const nothing = { texts: [], wholes: [], history: [], standsAt: [] } as const;
/** Reads the file a row holds, of any step the table ever had. A row that can't be read is said to be so. */
const holdsAFile: TableReading = {
  says: ["names"],
  read(row: Row) {
    if (row.capture === null) return { names: [], ...nothing };
    const sha256 = parseSha256(row.capture);
    const size = Number(row.bytes ?? Number.NaN);
    if (!sha256.ok || !Number.isSafeInteger(size) || size < 0) return null;
    return { names: [{ held: "file", files: "captured", sha256: sha256.value, size }], ...nothing };
  },
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        table === DOCUMENT || table === PART ? holdsAFile : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
