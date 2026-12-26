// What this package's exported rows name, for whoever sends an export and whoever receives one: each file of an
// imported case, by its digest.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { EDITION, HELD, TABLES } from "./tables.ts";

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
/** The reading of a table each row of which names one file of an imported case. */
// canon:nh7zae — A stored digest is of the stored bytes
const naming = (column: string, sized: string | null): TableReading => ({
  says: ["names"],
  read: (row) => {
    const sha256 = row[column];
    if (typeof sha256 !== "string") return null;
    const size = sized === null ? null : Number(row[sized]);
    return { ...NOTHING, names: [{ held: "file", files: "imported", sha256: sha256 as Sha256Hex, size }] };
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_KEEPING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    ...Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
    [EDITION.name]: naming("manifest", null),
    [HELD.name]: naming("sha", "bytes"),
  }),
  accounts: () => ({ items: [], texts: [] }),
});
