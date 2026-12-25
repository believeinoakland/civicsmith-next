// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql, type TableReading } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { putDue, State } from "./state.ts";
import { DOCUMENT, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** The classes whose rows no export reads. */
const WITHHELD: ReadonlySet<string> = new Set(["never", "leaves_locked"]);

/** Each document names the file it holds, `null` for a source cited. */
const FILE_HELD: TableReading = {
  says: ["names"],
  read: ({ capture, bytes }) => {
    const nothing = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
    if (capture === null) return nothing;
    if (typeof capture !== "string" || typeof bytes !== "number") return null;
    return {
      ...nothing,
      names: [{ held: "file", files: "captured", sha256: capture as C.Captured["capture"], size: bytes }],
    };
  },
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => !WITHHELD.has(exportClass)).map(({ name }) => [
        name,
        name === DOCUMENT.name ? FILE_HELD : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** How many documents one call marks due. */
const AT_ONCE = 500;
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const captureRebuild: typeof C.captureRebuild = (capturing) => {
  const state = State.of(capturing);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: (after) => {
      const rows = state.rows(
        sql`SELECT n, document FROM ${DOCUMENT} WHERE n > ${Number(after ?? 0)} ORDER BY n LIMIT ${AT_ONCE}`,
      );
      state.transact(null, (tx) => {
        for (const { document } of rows) putDue(tx, String(document));
        return accept(true);
      });
      return rows.length < AT_ONCE ? null : String(rows.at(-1)?.n);
    },
  };
};
