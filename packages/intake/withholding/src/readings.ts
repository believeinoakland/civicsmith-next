// What the exported rows name: the file of each redacted copy that waits.
import { type OwnerReadings, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { REDACTION, TABLES } from "./tables.ts";

const NOTHING = { names: [], texts: [], wholes: [], history: [], standsAt: [] } as const;
/** An approved copy is a document's own file, which capture's rows name, and of one that is gone nothing is kept. */
const waitingCopy: TableReading = Object.freeze({
  says: ["names"] as const,
  read: ({ state, copy, bytes }: Parameters<TableReading["read"]>[0]) => {
    if (state === "approved" || state === "gone") return NOTHING;
    if (state !== "waiting" || typeof copy !== "string" || typeof bytes !== "number") return null;
    return { ...NOTHING, names: [{ held: "file", files: "captured", sha256: copy as never, size: bytes } as const] };
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WITHHOLDING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [
        table.name,
        table === REDACTION ? waitingCopy : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
