// What renditions' exported rows say to whoever checks an export.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { SOLD_TEXT_WORD, TABLES } from "./tables.ts";

/** Each word names the captured file that the member looked at. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
const NAMES_FILE: TableReading = Object.freeze({
  says: Object.freeze(["names"] as const),
  read: ({ capture }) => {
    const file = parseSha256(capture);
    if (!file.ok) return null;
    const names = [{ held: "file", files: "captured", sha256: file.value, size: null }] as const;
    return { names, texts: [], wholes: [], history: [], standsAt: [] };
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RENDITIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [
        table.name,
        table === SOLD_TEXT_WORD ? NAMES_FILE : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
