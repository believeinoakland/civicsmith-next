// What the exported rows name.
import { type OwnerReadings, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { ACT, TABLES } from "./tables.ts";

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
const ACTS: TableReading = {
  says: ["history"],
  read({ filing, place }) {
    if (typeof filing !== "string" || !Number.isSafeInteger(place) || Number(place) < 1) return null;
    const at = Number(place);
    const entry = (n: number) => `${filing}#${n}`;
    return {
      ...NOTHING,
      history: [{ item: filing, entry: entry(at), place: at, base: at === 1 ? null : entry(at - 1) }],
    };
  },
};
export const DOCKET_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [
        table.name,
        table === ACT ? ACTS : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
