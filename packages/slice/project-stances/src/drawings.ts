// How a project's drawing on a question stands, as `slice/inquiry` is told it, and under which number. The number is
// worked out and kept nowhere else than beside the drawing told last (TOLD), since a copy put back has the bundles alone.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DrawingChanged } from "@civicsmith/slice-inquiry";
import { heldIn, type StanceHeld } from "./documents.ts";
import { isEntry, type Stance, versionTold } from "./stance-table.ts";
import { runIn, type State } from "./state.ts";
import { ACT, TOLD } from "./tables.ts";
import { standingOf } from "./versions.ts";

/** How far each entry raises a drawing's number, which leaves room for the two below. */
const PER_ENTRY = 3;
/** A drawing as it stands, with its number: three for each entry of the stance, and one more for each of the two things
 *  that an expunging, there or here, may have taken from the latest since: the name of the version stood on, whose digest
 *  is told in its place, and the claim adopted. So it rises with every change, and none is given twice. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function drawingNow(state: State, project: Id<string>, stance: Stance): DrawingChanged {
  const { bundle, question, stands, concluded, acts } = stance;
  const standing = stands === null ? null : standingOf(state, state.given.whole(), question, stands);
  const claim = concluded === null ? null : (standing?.claim ?? null);
  const gone = [stands !== null && standing === null, concluded !== null && claim === null];
  const order = PER_ENTRY * acts.filter(isEntry).length + gone.filter(Boolean).length;
  return {
    message: `${bundle}.${order}`,
    project,
    question,
    order,
    drawing: {
      draws: stance.state !== "left",
      stands: stands === null ? null : versionTold(standing === null ? { ...stands, name: null } : stands),
      concluded: concluded === null ? null : { claim, by: concluded.by, at: concluded.at },
    },
  };
}
/** The stances of a project with an entry that `slice/inquiry` wasn't told of. That something else was taken from the
 *  latest entry since, the feed of questions tells (`consumers.ts`). */
export const untoldOf = (state: State, project: Id<string>): readonly StanceHeld[] =>
  state
    .rows(
      project,
      sql`SELECT a.bundle, a.question FROM ${ACT} a LEFT JOIN ${TOLD} t ON t.bundle = a.bundle WHERE a.project = ${project} AND a.question IS NOT NULL AND a.did NOT IN ('expunged', 'flag_looked_at') GROUP BY a.bundle, a.question HAVING ${PER_ENTRY} * count(*) > coalesce(max(t.told), 0) ORDER BY min(a.n)`,
    )
    .map(heldIn);
/** Whether a drawing is still to be told under its number. */
export function isUntold(state: State, bundle: Id<string>, { project, order }: DrawingChanged): boolean {
  const [row] = state.rows(project, sql`SELECT told FROM ${TOLD} WHERE bundle = ${bundle}`);
  return row === undefined || Number(row.told) < order;
}
/** Keeps that a drawing was told, once it was. */
export const keepTold = (tx: Transaction, bundle: Id<string>, { project, question, order }: DrawingChanged): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${TOLD} (bundle, project, question, told) VALUES (${bundle}, ${project}, ${question}, ${order}) ON CONFLICT (bundle) DO UPDATE SET told = max(told, excluded.told)`,
  );
