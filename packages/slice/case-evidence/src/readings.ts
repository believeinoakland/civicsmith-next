// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { keep, LAST_ACT, State } from "./state.ts";
import { ASKED_AGAIN, CREDIT, EXPUNGED, KNOWS, LEFT_OUT, LOOK, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** No row names a file: a timestamp's token stands whole in its own. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_EVIDENCE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** The feed goes on past every number that came with the copy, and each project's secret, which none brought, is drawn
 *  anew. Done again it changes nothing. */
export const caseEvidenceRebuild: typeof C.caseEvidenceRebuild = (evidencing) => {
  const state = State.of(evidencing);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      for (const project of state.given.everyProject()) {
        // One statement a table: the platform bounds how many reads one statement joins.
        const lasts = [
          ...[CREDIT, LEFT_OUT, KNOWS, LOOK, ASKED_AGAIN].map(
            (table) => state.rows(project, sql`SELECT max(act) AS n FROM ${table} WHERE project = ${project}`)[0]?.n,
          ),
          state.rows(project, sql`SELECT max(position) AS n FROM ${EXPUNGED} WHERE project = ${project}`)[0]?.n,
        ].flatMap((n) => (n == null ? [] : [Number(n)]));
        if (lasts.length === 0) continue;
        const last = Math.max(...lasts, Number(state.kept(project, LAST_ACT) ?? 0));
        state.transact(null, project, (tx) => accept(keep(tx, project, LAST_ACT, last)));
        state.secret(project);
      }
      return null;
    },
  };
};
