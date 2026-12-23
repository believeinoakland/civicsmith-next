// What acquisition's exported rows say to whoever checks an export, and what it makes again once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { Acquiring } from "../contract.ts";
import { clearReading } from "./landing.ts";
import { PACKAGE_NAME } from "./names.ts";
import { termsAgain } from "./naming.ts";
import { AcquisitionState, runIn } from "./state.ts";
import { DOCUMENT, NAMED, READING, TABLES, TERM, WORK } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACQUISITION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const ROWS_AT_ONCE = 500;

/** Makes the words names are found by again; and has every document whose first reading was cut short by the export
 *  read from its start, since the state a reading goes on from never leaves a copy. */
export const acquisitionRebuild = (acquiring: Acquiring): OwnerRebuild => {
  const state = AcquisitionState.of(acquiring);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([TERM.name]),
    inPart: Object.freeze([WORK.name]),
    rebuild: (after: string | null): string | null => {
      const from = after === null ? 0 : Number(after);
      return state.write(null, (tx) => {
        if (after === null) {
          runIn(tx, sql`DELETE FROM ${TERM}`);
          for (const { reading } of runIn(tx, sql`SELECT reading FROM ${READING} WHERE state = 'landing'`)) {
            const [row] = runIn(tx, sql`SELECT document FROM ${READING} WHERE reading = ${reading ?? null}`);
            clearReading(state, tx, String(row?.document) as never, String(reading));
            runIn(tx, sql`UPDATE ${DOCUMENT} SET current = NULL WHERE current = ${reading ?? null}`);
            runIn(tx, sql`DELETE FROM ${READING} WHERE reading = ${reading ?? null}`);
          }
          runIn(
            tx,
            sql`INSERT OR IGNORE INTO ${WORK} (document, kind, since, due) SELECT document, 'first', ${state.now()}, ${state.now()} FROM ${DOCUMENT} WHERE current IS NULL`,
          );
        }
        const rows = runIn(
          tx,
          sql`SELECT named_no, words, document FROM ${NAMED} WHERE named_no > ${from} ORDER BY named_no LIMIT ${ROWS_AT_ONCE}`,
        );
        for (const row of rows) termsAgain(tx, row);
        return rows.length < ROWS_AT_ONCE ? null : String(rows.at(-1)?.named_no);
      });
    },
  });
};
