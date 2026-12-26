// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { keptOf, moveLook } from "./looks.ts";
import { ASKED_MOST, lookAgain, runIn, State } from "./state.ts";
import { LOST } from "./states.ts";
import { ADDRESS, LOOK, TABLES, TURN } from "./tables.ts";
import { remakeTurn } from "./turns.ts";
import { accept } from "./values.ts";

export const FOLLOW_READINGS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Every table that is made again is named by its rule. The first call lets go of what was lost with the old copy; that
 *  one and each after it work out the turns of a page of what is kept, whose position is the last id. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const followReadingsRebuild: typeof C.followReadingsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [TURN.name],
    rebuild: (after) => {
      const ids = state.source?.kept(after as C.FollowedId | null, ASKED_MOST) ?? [];
      const standing = state.source?.standing(ids) ?? [];
      state.transact(null, (tx) => {
        if (after === null) {
          runIn(tx, sql`DELETE FROM ${TURN}`);
          loseCaptures(state, tx);
          // How far each feed was read didn't travel either, so all that waits is looked at.
          lookAgain(tx, null);
        }
        for (const one of standing) if (one !== null) remakeTurn(state, tx, one);
        return accept(true);
      });
      return ids.at(-1) ?? null;
    },
  };
};

/** Judges each look whose capture was under way as the copy was taken: nothing was sent. */
function loseCaptures(state: State, tx: Transaction): void {
  const waits = runIn(
    tx,
    sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.state = 'asked' AND l.request IS NOT NULL ORDER BY l.n`,
  );
  for (const look of waits.map(keptOf))
    moveLook(tx, look, "judged", { found: { found: "not_sent", why: "act_not_in_force" }, request: LOST });
}
