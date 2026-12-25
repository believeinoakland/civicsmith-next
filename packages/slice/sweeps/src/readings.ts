// What sweeps' exported rows say to whoever checks an export, and what it does once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { Sweeps } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { runIn, SweepsState } from "./state.ts";
import { RUN, RUN_LINK, RUN_PAGE, TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SWEEPS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Lets go of the captures under way as the copy was taken, which do not travel: a run that goes on asks for each again,
 *  and its fetch is counted once. */
export function sweepsRebuild(sweeping: Sweeps): OwnerRebuild {
  const state = SweepsState.of(sweeping);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([]),
    rebuild: (): null => {
      state.write(null, (tx) => {
        const now = state.now();
        const pages = runIn(
          tx,
          sql`UPDATE ${RUN_PAGE} SET read = 'not_reached', found = NULL, word = NULL, moved_to = NULL, asked_ms = NULL WHERE read = 'waiting' AND document IS NULL AND found IS NOT NULL AND (sweep, n) IN (SELECT sweep, n FROM ${RUN} WHERE ended IS NULL) RETURNING sweep, n`,
        );
        const links = runIn(
          tx,
          sql`UPDATE ${RUN_LINK} SET state = 'todo', found = NULL, moved_to = NULL, asked_ms = NULL WHERE state = 'waiting' AND (sweep, n) IN (SELECT sweep, n FROM ${RUN} WHERE ended IS NULL) RETURNING sweep, n`,
        );
        for (const { sweep = null, n = null } of [...pages, ...links])
          runIn(tx, sql`UPDATE ${RUN} SET asked = asked - 1, fetch_ms = ${now} WHERE sweep = ${sweep} AND n = ${n}`);
        runIn(tx, sql`UPDATE ${RUN_LINK} SET state = 'fetched', words = NULL WHERE state = 'waiting'`);
        runIn(tx, sql`UPDATE ${RUN} SET check_ms = ${now} WHERE ended IS NULL`);
      });
      return null;
    },
  });
}
