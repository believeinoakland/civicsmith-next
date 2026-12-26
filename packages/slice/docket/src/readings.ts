// What the exported rows name: of an act, the filing's history; and nothing of any other row.
import { type OwnerReadings, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { ACT, TABLES } from "./tables.ts";

const entryOf = (filing: string, act: number): string => `${filing}/${act}`;
/** An act is an entry of its filing's history, written over the act before. */
const acts: TableReading = {
  says: ["history"],
  read: ({ filing, act }) => {
    if (typeof filing !== "string" || typeof act !== "number") return null;
    const base = act === 1 ? null : entryOf(filing, act - 1);
    const history = [{ item: filing, entry: entryOf(filing, act), place: act, base }];
    return { names: [], texts: [], wholes: [], history, standsAt: [] };
  },
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [
        table.name,
        table === ACT ? acts : SAYS_NOTHING,
      ]),
    ),
  ),
  // No act is ever removed, and a text of a filing is no text that a digest names.
  accounts: () => ({ items: [], texts: [] }),
});
