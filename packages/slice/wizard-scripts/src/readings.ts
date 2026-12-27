// What the exported rows name; and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { restand } from "./standing.ts";
import { State } from "./state.ts";
import { STANDING, TABLES, VERSION } from "./tables.ts";
import { accept } from "./values.ts";

export const WIZARD_SCRIPTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ derivedFrom }) => derivedFrom.length === 0).map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const BATCH = 100;
export const wizardScriptsRebuild: typeof C.wizardScriptsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [STANDING.name],
    rebuild: (after) => {
      const scripts = state
        .rows(
          sql`SELECT script FROM ${VERSION} WHERE version = 1 AND script > ${after ?? ""} ORDER BY script LIMIT ${BATCH}`,
        )
        .map(({ script }) => String(script));
      state.transact(null, (tx) => {
        for (const script of scripts) restand(tx, script);
        return accept(true);
      });
      return scripts.length < BATCH ? null : (scripts.at(-1) ?? null);
    },
  };
};
