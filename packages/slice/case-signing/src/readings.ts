// What the exported rows name, and what is done over the tables once a team's copy is put back.
import type { Id } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { owe, publicSince, type Reason, signingsOf, stop } from "./signings.ts";
import { runIn, State } from "./state.ts";
import { JUDGMENT, OWING, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const CASE_SIGNING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const PUT_BACK: Reason = { why: "not_held", changed: ["put_back"], failed: [] };
/** One project a call. What left with no copy is not here: the signatures, the files' states and what was left to do,
 *  which is made again of each signing whose edition is public. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const caseSigningRebuild: typeof C.caseSigningRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [OWING.name],
    rebuild: (after) => {
      const project = state.given.everyProject().find((one: Id<string>) => after === null || one > after);
      if (project === undefined) return null;
      for (const signing of signingsOf(state, project)) {
        if (signing.stoppedAt !== null) continue;
        if (publicSince(state, signing) === null) stop(state, signing, PUT_BACK, null);
        else state.transact(project, null, (tx) => accept(owe(tx, signing, state.instant())));
      }
      // An edition published after the copy was made may withhold a source that nobody here knows of.
      state.transact(project, null, (tx) => {
        runIn(tx, sql`UPDATE ${JUDGMENT} SET lapsed = 1 WHERE project = ${project} AND tells = 0`);
        return accept(true);
      });
      return project;
    },
  };
};
