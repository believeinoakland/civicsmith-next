// What a team's copy is told of this package's tables, and what is made again of them once one is put back.
import type { Id } from "@civicsmith/kernel-grammar";
import { changesAfter, type FeedPosition } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Holds, isDid } from "./acts.ts";
import { PACKAGE_NAME, TYPE_OF } from "./declare.ts";
import { held, rowOf } from "./documents.ts";
import { runIn, State } from "./state.ts";
import { ACT, KEPT, UNDER_HOLD } from "./tables.ts";
import { accept } from "./values.ts";
import { tellUnderHold } from "./words.ts";

/** No table's rows leave, so none needs a reading, and no tombstone in one accounts for anything that does. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECT_JOURNAL_READINGS: typeof C.PROJECT_JOURNAL_READINGS = Object.freeze({
  owner: PACKAGE_NAME,
  tables: {},
  accounts: () => ({ items: [], texts: [] }),
});

/** Every bundle of the project's that is this package's, from the record's own feed, oldest first. */
function bundlesOf(state: State, project: Id<string>): ReadonlyMap<Id<string>, Holds> {
  const all = new Map<Id<string>, Holds>();
  let after: FeedPosition | null = null;
  for (;;) {
    const page: ReturnType<typeof changesAfter> = changesAfter(state.record(project), after, 500, state.given.whole());
    if (page.changes.length === 0) return all;
    for (const { bundle, type } of page.changes)
      if (Object.hasOwn(TYPE_OF, type)) all.set(bundle, type as string as Holds);
    after = page.next;
  }
}
/** Makes the index of acts, the last place given and what went under a hold anew from the acts, in one commit for each
 *  project, whose id is the position. Given again it comes to the same. */
export const projectJournalRebuild: typeof C.projectJournalRebuild = (journal) => {
  const state = State.of(journal);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [ACT, UNDER_HOLD, KEPT].map(({ name }) => name),
    rebuild: (after) => {
      const [project, next] = [...state.given.everyProject()].sort().filter((one) => after === null || one > after);
      if (project === undefined) return null;
      const bundles = [...bundlesOf(state, project)].flatMap(([bundle, holds]) => {
        const acts = held(state, project, bundle)?.acts;
        return acts === undefined ? [] : [{ bundle, holds, acts }];
      });
      const all = bundles.flatMap(({ acts }) => acts).sort((a, b) => a.n - b.n);
      state.transact(project, null, (tx) => {
        for (const table of [ACT, UNDER_HOLD, KEPT]) runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project}`);
        for (const { bundle, holds, acts } of bundles) for (const act of acts) rowOf(tx, project, bundle, holds, act);
        for (const { by, at, ground, hold } of all.filter(isDid("expunged")))
          if (hold !== "clear") tellUnderHold(tx, project, { by, at, ground, hold });
        const last = String(all.at(-1)?.n ?? 0);
        runIn(tx, sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, 'last', ${last})`);
        return accept(true);
      });
      return next === undefined ? null : project;
    },
  };
};
