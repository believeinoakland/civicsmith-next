// The one consumer. No feed tells that nobody can be told any more of what is under a flag, so the flags are read once a
// day while one stands. When they were read is kept for each project, in the transaction that cleared what it found.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearSpent, isFlagged } from "./flags.ts";
import { runIn, type State } from "./state.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

const DAY = 24 * 60 * 60 * 1000;
/** How many projects one firing reads. */
const BATCH = 50;
const READ = "flags read";

/** The projects with a flag, each with when its flags are next read, the one that waits longest first. */
const toRead = (state: State): readonly { readonly project: Id<string>; readonly at: Instant }[] =>
  state.given
    .everyProject()
    .filter((project) => isFlagged(state, project))
    .map((project) => {
      const [row] = state.rows(project, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = ${READ}`);
      const at = row === undefined ? 0 : Date.parse(String(row.value)) + DAY;
      return { project, at: instantAt(at, "millisecond") };
    })
    .toSorted((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const flagsConsumer = (state: State): ConsumerSpec => {
  const next = (): Instant | null => toRead(state)[0]?.at ?? null;
  return {
    name: "project-journal-flags" satisfies C.ProjectJournalConsumer,
    // After the cascades that flag anything were replayed (`project-cascades`).
    phase: must(parsePhase(9), "a phase"),
    wake: next,
    due: next,
    holdsItself: false,
    async run(ctx) {
      const now = state.instant();
      const batch = toRead(state)
        .filter(({ at }) => at <= now)
        .slice(0, BATCH);
      for (const { project } of batch)
        state.transact(project, ctx, (tx) => {
          clearSpent(state, tx, ctx, project);
          runIn(
            tx,
            sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${READ}, ${now}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
          );
          return accept(true);
        });
      return { endedRows: batch.length > 0 };
    },
  };
};
