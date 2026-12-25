// What the exported rows say to whoever checks an export, and what is done over them once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type { StandingActs } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { ActsState, setReached } from "./state.ts";
import { REACHED, TABLES, UNDER_HOLD } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const STANDING_ACTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** The feed of what was expunged under a hold leaves with no copy, nor the last position given in it. Each position was
 *  the present as it was given, so the present is past them all. */
export function standingActsRebuild(acts: StandingActs): OwnerRebuild {
  const state = ActsState.of(acts);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([REACHED.name]),
    rebuild: (): null => {
      const last = Math.max(state.reached(UNDER_HOLD.name), state.now());
      state.write(null, (tx) => setReached(tx, UNDER_HOLD.name, last));
      return null;
    },
  });
}
