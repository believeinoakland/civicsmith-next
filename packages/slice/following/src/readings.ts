// What following's exported rows say to whoever checks an export, and what it does once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { Found } from "@civicsmith/slice-operations";
import type { Following } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { plan } from "./schedule.ts";
import { FollowingState, runIn } from "./state.ts";
import { FOLLOWED, LOOK, MEETING, READING, STEP, TABLES } from "./tables.ts";
import { written } from "./values.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FOLLOWING_READINGS: OwnerReadings = Object.freeze({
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

/** Lets go of the captures under way as the copy was taken, which do not travel: a look that waited for one says that
 *  nothing came of it, and its address is asked again. Every other look that waits is asked about at once, and each
 *  day's work is done anew, by which the coming meetings are worked out. */
export function followingRebuild(following: Following): OwnerRebuild {
  const state = FollowingState.of(following);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([MEETING.name]),
    rebuild: (): null => {
      state.write(null, (tx) => {
        const now = state.now();
        runIn(
          tx,
          sql`UPDATE ${LOOK} SET word = ${LOST.found}, found = ${written(LOST)}, settled = 1, check_ms = NULL WHERE settled = 0 AND document IS NULL`,
        );
        runIn(tx, sql`UPDATE ${LOOK} SET check_ms = ${now} WHERE settled = 0`);
        for (const { followed } of runIn(
          tx,
          sql`UPDATE ${STEP} SET state = 'todo' WHERE state = 'open' AND reading IN (SELECT reading FROM ${READING} WHERE cut = 0 AND settled IS NULL) RETURNING followed`,
        )) {
          runIn(tx, sql`UPDATE ${FOLLOWED} SET hold_ms = NULL WHERE followed = ${followed ?? null}`);
          plan(state, tx, String(followed));
        }
        runIn(tx, sql`UPDATE ${STEP} SET state = 'failed' WHERE state = 'open'`);
        runIn(tx, sql`UPDATE ${READING} SET hand_ms = ${now} WHERE hand_ms IS NOT NULL`);
      });
      return null;
    },
  });
}
