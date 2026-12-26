// What the exported rows name, and what is done over the tables once a team's copy is put back.
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import { registerRead } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { lookAtLeaving } from "./reading.ts";
import { endedIn, fileInHand, movedIn, type Run, runOf, underWay, workOf } from "./runs.ts";
import { runIn, State } from "./state.ts";
import { TABLES, UNDER_HOLD, WORDS_EXPUNGED, WORK } from "./tables.ts";
import { accept } from "./values.ts";

// No row here names a file, a text or an entry of a history: an import's and an alert's are the record's.
export const REGISTER_IMPORTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Has a reading that was under way go on in the copy. What it had set aside didn't come along, so its file begins anew,
 *  also where rows of it were being kept: those are compared again, and the ones that are held by then are. Once every
 *  file was kept, it waits for them as before. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function goesOn(state: State, run: Run): void {
  if (workOf(state, run.run) !== null) return;
  const read = registerRead(state.given.list, run.register);
  const isAsBefore = read.ok && read.value.stamp === run.stamp;
  state.transact(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${WORK} (run, register, read, due) VALUES (${run.run}, ${run.register}, ${JSON.stringify(read.ok ? read.value : null)}, ${state.instant()})`,
    );
    // The file it had asked for was looked at in part, and is asked for again.
    const looked = (): void => lookAtLeaving(state, tx, null, run, fileInHand(run).served);
    if (read.ok && (run.state === "verdict" || run.state === "taking")) return accept(true);
    if (!isAsBefore) {
      endedIn(state, tx, run, { why: "register_changed" }, looked);
      return accept(true);
    }
    // What was being kept is as stale as any that is no longer what is held.
    if (run.state === "keeping") movedIn(state, tx, run, null, "stale");
    const now = run.state === "keeping" ? runOf(state, "reading", run.run) : run;
    if (now !== null) movedIn(state, tx, now, null, "begun_anew", { also: looked });
    return accept(true);
  });
}

// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const registerImportsRebuild: typeof C.registerImportsRebuild = (importing) => {
  const state = State.of(importing);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [WORK.name],
    rebuild: () => {
      for (const run of underWay(state)) if (run.kind === "reading") goesOn(state, run);
      // The feed of what was done under a hold goes on past the last position it gave, which was no higher than the
      // number of all such acts: a row put there and taken away has the table count on from it.
      state.transact(null, (tx) => {
        const [acts] = runIn(tx, sql`SELECT COUNT(*) AS n FROM ${WORDS_EXPUNGED}`);
        const [given] = runIn(tx, sql`SELECT COALESCE(MAX(position), 0) AS n FROM ${UNDER_HOLD}`);
        const last = Number(acts?.n);
        if (last > Number(given?.n)) {
          runIn(tx, sql`INSERT INTO ${UNDER_HOLD} (position, act, hold) VALUES (${last}, '', 'unknown')`);
          runIn(tx, sql`DELETE FROM ${UNDER_HOLD} WHERE position = ${last}`);
        }
        return accept(true);
      });
      return null;
    },
  };
};
