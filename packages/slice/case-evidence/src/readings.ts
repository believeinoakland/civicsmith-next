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
        const [row] = state.rows(
          project,
          sql`SELECT max(n) AS n FROM (SELECT max(act) AS n FROM ${CREDIT} WHERE project = ${project} UNION ALL SELECT max(act) FROM ${LEFT_OUT} WHERE project = ${project} UNION ALL SELECT max(act) FROM ${KNOWS} WHERE project = ${project} UNION ALL SELECT max(act) FROM ${LOOK} WHERE project = ${project} UNION ALL SELECT max(act) FROM ${ASKED_AGAIN} WHERE project = ${project} UNION ALL SELECT max(position) FROM ${EXPUNGED} WHERE project = ${project})`,
        );
        if (row?.n == null) continue;
        const last = Math.max(Number(row.n), Number(state.kept(project, LAST_ACT) ?? 0));
        state.transact(null, project, (tx) => accept(keep(tx, project, LAST_ACT, last)));
        state.secret(project);
      }
      return null;
    },
  };
};
