// Edges read from their target's side: every live bundle's edge to a bundle, where the reach is and in each team-wide
// scope the kernel reaches.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Sight } from "@civicsmith/kernel-ops";
import { type Row, read, type Scope } from "@civicsmith/kernel-store";
import type { DerivedEdge, EdgeKind, EdgeStatus } from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import { inSight, query, type Reach, restrictionIn, statement } from "./rows.ts";
import { EDGES, RELEASES, RESTRICTIONS } from "./tables.ts";

/** The team-wide scopes, in the order the record reads them. */
export const TEAM_WIDE: readonly Scope[] = ["head", "corpus", "meaning", "published"];

/** An edge held by a live bundle, read from its target's side, with the project its holder is recorded under and the
 *  projects its holder's sight is restricted to (`null` for none, or when its restriction was released). */
export type HeldEdge = {
  readonly derived: DerivedEdge;
  readonly project: string | null;
  readonly restrictedTo: readonly string[] | null;
};

/** Every edge whose target the bundle is, held where the reach is and in each team-wide scope the kernel reaches, from
 *  holders in the sight given (`null` for every holder, the record's own read), the sight applied in each statement. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export function edgesTo(kernel: Kernel, reach: Reach, bundle: string, sight: Sight | null): readonly HeldEdge[] {
  const held: HeldEdge[] = [];
  const collect = (rows: readonly Row[]) => {
    for (const row of rows) {
      held.push({
        project: row.project === null ? null : String(row.project),
        restrictedTo: restrictionIn(row.restricted),
        derived: Object.freeze({
          from: String(row.source) as Id<string>,
          edge: Object.freeze({
            kind: String(row.kind) as EdgeKind,
            target: bundle as Id<string>,
            status: String(row.status) as EdgeStatus,
            note: String(row.note),
          }),
        }),
      });
    }
  };
  collect(
    query(
      reach,
      statement`SELECT e.*, r.projects AS restricted FROM ${EDGES} AS e LEFT JOIN ${RESTRICTIONS} AS r ON r.bundle = e.source AND NOT EXISTS (SELECT 1 FROM ${RELEASES} AS l WHERE l.bundle = r.bundle) WHERE e.target = ${bundle} AND e.project IS ${reach.project} AND ${inSight(sight, "e.source")} ORDER BY e.source, e.position`,
    ),
  );
  for (const scope of TEAM_WIDE) {
    if (scope === reach.scope) continue;
    const store = kernel.handleOn(scope, null);
    if (store === null) continue;
    const rows = read(
      store,
      statement`SELECT e.*, r.projects AS restricted FROM ${EDGES} AS e LEFT JOIN ${RESTRICTIONS} AS r ON r.bundle = e.source AND NOT EXISTS (SELECT 1 FROM ${RELEASES} AS l WHERE l.bundle = r.bundle) WHERE e.target = ${bundle} AND ${inSight(sight, "e.source")} ORDER BY e.source, e.position`,
    );
    if (!rows.ok) throw new Error(`record: its own statement is refused (${rows.code})`);
    collect(rows.value);
  }
  return held;
}
