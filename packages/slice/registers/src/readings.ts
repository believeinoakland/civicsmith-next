// What registers' exported rows say to whoever checks an export, and what it does once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { Registers } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { sumArrived, uncount } from "./reading.ts";
import { RegistersState, runIn } from "./state.ts";
import { FILE, READING, SEGMENT, TABLES } from "./tables.ts";
import { textOrNull } from "./values.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REGISTERS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Has the index of every kept file made again as each is released here, since none travels, and has a reading under way
 *  as the copy was taken begin the file it was at anew: what it had set aside does not travel either. */
export function registersRebuild(registers: Registers): OwnerRebuild {
  const state = RegistersState.of(registers);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([]),
    rebuild: (): null => {
      state.write(null, (tx) => {
        runIn(tx, sql`UPDATE ${SEGMENT} SET changes = 'again' WHERE state = 'ready' AND changes IS NULL`);
        runIn(tx, sql`UPDATE ${SEGMENT} SET state = 'filed' WHERE state = 'ready'`);
        // Each such file is counted from its beginning again, so what was counted of it goes with it.
        const files = runIn(
          tx,
          sql`SELECT f.reading, f.cursor FROM ${FILE} f JOIN ${READING} r ON r.reading = f.reading WHERE f.doing <> 'done' AND r.doing NOT IN ('done', 'cut')`,
        );
        for (const { reading, cursor } of files) uncount(tx, Number(reading), textOrNull(cursor));
        runIn(
          tx,
          sql`UPDATE ${FILE} SET doing = 'todo', cursor = NULL, tally = NULL, source = NULL WHERE doing <> 'done' AND reading IN (SELECT reading FROM ${READING} WHERE doing NOT IN ('done', 'cut'))`,
        );
        for (const reading of new Set(files.map((file) => Number(file.reading)))) sumArrived(tx, reading);
        runIn(tx, sql`UPDATE ${READING} SET claim = NULL, due = ${state.now()} WHERE doing IN ('waiting', 'reading')`);
      });
      return null;
    },
  });
}
