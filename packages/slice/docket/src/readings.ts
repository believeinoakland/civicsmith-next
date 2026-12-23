// What the docket's exported rows name, for whoever sends an export and whoever receives one: documents, cases, entries
// and filings by their ids, and no file. No table is made from others, so a copy put back has nothing to make again.
import { type OwnerReadings, type Row, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { ACT, TABLES } from "./tables.ts";

/** A filing's acts are its history. */
const HISTORY: TableReading = Object.freeze({
  says: Object.freeze(["history"] as const),
  read: ({ act, filing, place, base }: Row) =>
    typeof act !== "number" || typeof filing !== "string" || typeof place !== "number"
      ? null
      : {
          names: [],
          texts: [],
          wholes: [],
          history: [{ item: filing, entry: String(act), place, base: base == null ? null : String(base) }],
          standsAt: [],
        },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [
        table.name,
        table === ACT ? HISTORY : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
