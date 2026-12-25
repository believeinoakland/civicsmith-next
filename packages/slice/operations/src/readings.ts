// What operations' exported rows say to whoever checks an export, and what it does once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import { noteTurn } from "@civicsmith/slice-standing-acts";
import type { Found, Operating } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { heldAct } from "./sight.ts";
import { OperationsState, runIn, setReached } from "./state.ts";
import { LOOK, NEWS, REACHED, RUN, RUN_LINK, RUN_PAGE, TABLES } from "./tables.ts";
import { written } from "./values.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const OPERATIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** The capture a look waited for does not travel, so what it would have found is not known. */
const LOST: Found = { found: "not_sent", why: "act_not_in_force" };

/** Starts the feed of news again past the last position a row carries; and lets go of the captures under way as the copy
 *  was taken, which do not travel: a look that waited for one says that nothing came of it, and its act looks again. */
export function operationsRebuild(operating: Operating): OwnerRebuild {
  const state = OperationsState.of(operating);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([REACHED.name]),
    rebuild: (): null => {
      state.write(null, (tx) => {
        const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${NEWS}`);
        const position = Math.max(Number(last?.position ?? 0), state.reached("news"));
        if (position > 0) setReached(tx, "news", position);
        const now = state.now();
        const lost = runIn(
          tx,
          sql`UPDATE ${LOOK} SET word = ${LOST.found}, found = ${written(LOST)}, settled = 1, check_ms = NULL WHERE settled = 0 AND document IS NULL RETURNING act`,
        );
        for (const name of new Set(lost.map(({ act }) => String(act)))) {
          const act = heldAct(state, name);
          if (act !== null) noteTurn(state.hold(act.kind), tx, act, { turn: "put_off", next: state.instant() });
        }
        runIn(tx, sql`UPDATE ${LOOK} SET check_ms = ${now} WHERE settled = 0`);
        runIn(
          tx,
          sql`UPDATE ${RUN_PAGE} SET read = 'not_reached' WHERE read = 'waiting' AND document IS NULL AND EXISTS (SELECT 1 FROM ${RUN} r WHERE r.sweep = ${RUN_PAGE}.sweep AND r.n = ${RUN_PAGE}.n AND r.ended IS NULL)`,
        );
        runIn(tx, sql`UPDATE ${RUN_LINK} SET state = 'fetched' WHERE state = 'waiting'`);
        runIn(tx, sql`UPDATE ${RUN} SET check_ms = ${now} WHERE ended IS NULL`);
      });
      return null;
    },
  });
}
