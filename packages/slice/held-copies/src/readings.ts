// What the exported rows name, and what is done once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { KEPT, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const HELD_COPIES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

export const heldCopiesRebuild: typeof C.heldCopiesRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [KEPT.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${KEPT} (name, value) VALUES ('put-back', ${state.instant()}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
        );
        return accept(true);
      });
      return null;
    },
  };
};
