// What this package's rows name for an export, which is nothing; and its tables made again from the bundles once a copy
// is put back, but for the one that travels.
import type { Id } from "@civicsmith/kernel-grammar";
import { type BundleView, changesAfter, type FeedPosition, readBundle } from "@civicsmith/kernel-record";
import {
  type OwnerReadings,
  type OwnerRebuild,
  SAYS_NOTHING,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TO_TELL_ALL } from "./consumers.ts";
import { type ActKept, actAt, actKept, BAR, STANCE_TYPE } from "./documents.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./ids.ts";
import { ask } from "./needs-look.ts";
import { keep, runIn, State } from "./state.ts";
import { ACT, KEPT, NEEDS_LOOK, REBUILT, REPLAYED } from "./tables.ts";
import { accept } from "./values.ts";

export const PROJECT_STANCES_READINGS: typeof C.PROJECT_STANCES_READINGS = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [REPLAYED.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
}) satisfies OwnerReadings;

const PAGE = 100;
/** The bundles of this package's that a page of a project's changes tells of, as they are live. */
function bundlesOf(state: State, project: Id<string>, after: FeedPosition | null) {
  const hold = state.record(project);
  const { changes, next } = changesAfter(hold, after, PAGE, state.given.whole());
  const ids = new Set(changes.filter(({ type }) => type === BAR || type === STANCE_TYPE).map(({ bundle }) => bundle));
  const held: BundleView[] = [...ids].flatMap((bundle) => {
    const read = readBundle(hold, state.given.whole(), bundle);
    return read.ok ? [read.value] : [];
  });
  return { held, next: changes.length === 0 ? null : next };
}
const actsIn = (state: State, project: Id<string>, { id, files }: BundleView): readonly ActKept[] =>
  files
    .map(({ path }) => actAt(path))
    .flatMap((act) => (act === null ? [] : [actKept(state, project, id, act)]))
    .toSorted((a, b) => a.n - b.n);

function putBack(state: State, tx: Transaction, project: Id<string>, bundle: Id<string>, acts: readonly ActKept[]) {
  for (const { n, act, question, did } of acts)
    runIn(
      tx,
      sql`INSERT INTO ${ACT} (project, n, act, bundle, question, did) VALUES (${project}, ${n}, ${act}, ${bundle}, ${question}, ${did}) ON CONFLICT (act) DO NOTHING`,
    );
  // What moved while the copy was away, the consumer finds as it looks at each version stood on.
  const stood = acts.findLast(({ did }) => did === "stood_on" || did === "concluded");
  if (stood != null && stood.question !== null)
    ask(tx, project, { bundle: bundle as C.StanceId, question: stood.question }, stood.at);
  const last = Math.max(Number(state.kept(project, "last") ?? 0), ...acts.map(({ n }) => n));
  if (acts.length > 0) keep(tx, project, "last", last);
}

/** A part is one page of one project's changes; the first of a project empties its tables, so that nothing the bundles
 *  don't say is left. Every place kept in a feed goes with them, and each consumer reads from the start. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectStancesRebuild: typeof C.projectStancesRebuild = (stances): OwnerRebuild => {
  const state = State.of(stances);
  return {
    owner: PACKAGE_NAME,
    tables: [ACT.name],
    inPart: [NEEDS_LOOK.name, KEPT.name],
    rebuild(after) {
      const every = state.given.everyProject();
      const [project, place] =
        after === null ? [every[0], null] : (JSON.parse(after) as [Id<string>, FeedPosition | null]);
      if (project === undefined) return null;
      const { held, next } = bundlesOf(state, project, place);
      const read = held.map((view) => ({ bundle: view.id, acts: actsIn(state, project, view) }));
      transact(state.store(project), { producedBy: PRODUCED_BY, actor: state.given.whole().caller }, (tx) => {
        if (place === null) {
          for (const table of REBUILT) runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project}`);
          keep(tx, project, TO_TELL_ALL, "all");
        }
        for (const { bundle, acts } of read) putBack(state, tx, project, bundle, acts);
        return accept(true);
      });
      if (next !== null) return JSON.stringify([project, next]);
      const following = every.find((one) => one > project);
      return following === undefined ? null : JSON.stringify([following, null]);
    },
  };
};
