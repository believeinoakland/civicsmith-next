// What this package's exported rows name, for the check of a team's copy: the files each document holds, and nothing
// else. A redacted copy that waits for approval is one of its original's.

import { parseSha256 } from "@civicsmith/kernel-grammar";
import {
  type OwnerReadings,
  type Row,
  SAYS_NOTHING,
  type TableDeclaration,
  type TableReading,
} from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { DOCUMENT, PART, REDACTION, TABLES } from "./tables.ts";

const nothing = { texts: [], wholes: [], history: [], standsAt: [] } as const;
/** Reads the file a row holds, of any step the table ever had. A row that can't be read is said to be so. */
const holdsAFile = (column: string): TableReading => ({
  says: ["names"],
  read(row: Row) {
    if (row[column] === null) return { names: [], ...nothing };
    const sha256 = parseSha256(row[column]);
    const size = Number(row.bytes ?? Number.NaN);
    if (!sha256.ok || !Number.isSafeInteger(size) || size < 0) return null;
    return { names: [{ held: "file", files: "captured", sha256: sha256.value, size }], ...nothing };
  },
});
const HOLDING: ReadonlyMap<TableDeclaration, TableReading> = new Map<TableDeclaration, TableReading>([
  [DOCUMENT, holdsAFile("capture")],
  [PART, holdsAFile("capture")],
  [REDACTION, holdsAFile("copy")],
]);

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        HOLDING.get(table) ?? SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
