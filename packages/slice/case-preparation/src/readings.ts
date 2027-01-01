// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { isPublished, unended } from "./held.ts";
import { keep, nextAct, runIn, State } from "./state.ts";
import { DEALT, ENDED, KEPT, TABLES } from "./tables.ts";
import { accept } from "./values.ts";
import { writeVoid } from "./voiding.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_PREPARATION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** A project a call, by its id. A second time over the same rows finds each case ended, and changes nothing. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const casePreparationRebuild: typeof C.casePreparationRebuild = (preparing) => {
  const state = State.of(preparing);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [DEALT.name, KEPT.name],
    rebuild(after) {
      const [project, next] = [...state.given.everyProject()].sort().filter((one) => after === null || one > after);
      if (project === undefined) return null;
      const open = unended(state, project).map((held) => ({ held, isOut: isPublished(state, held) }));
      state.transact(null, project, (tx) => {
        for (const { held, isOut } of open) {
          if (!isOut) writeVoid(state, tx, held, { why: ["put_back"], findings: [], rules: [] }, null, null);
          // Published and never closed before the copy was made: the consumer goes over it, and closes it.
          else
            runIn(
              tx,
              sql`INSERT INTO ${DEALT} (project, preparation, mark, looked) VALUES (${project}, ${held.preparation}, 'null', ${held.at}) ON CONFLICT DO NOTHING`,
            );
        }
        // Whether the outcomes of what was closed had been told is not in a copy, and they can be told twice.
        const closed = runIn(
          tx,
          sql`SELECT 1 AS one FROM ${ENDED} WHERE project = ${project} AND became = 'published'`,
        );
        if (closed.length > 0) keep(tx, project, "outcomes_owed", state.instant());
        keep(tx, project, "last_act", nextAct(state, tx, project));
        return accept(true);
      });
      return next === undefined ? null : project;
    },
  };
};
