// Edges read from their target's side: every live bundle's edge to a bundle, where the reach is and in each team-wide
// scope the kernel reaches.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, read, type Scope, sql } from "@civicsmith/kernel-store";
import type { DerivedEdge, EdgeKind, EdgeStatus } from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import { query, type Reach } from "./rows.ts";
import { EDGES } from "./tables.ts";

/** The team-wide scopes, in the order the record reads them. */
export const TEAM_WIDE: readonly Scope[] = ["head", "corpus", "meaning", "published"];

/** An edge held by a live bundle, read from its target's side, with the project its holder is recorded under. */
export type HeldEdge = { readonly derived: DerivedEdge; readonly project: string | null };

/** Every edge whose target the bundle is, held where the reach is and in each team-wide scope the kernel reaches. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export function edgesTo(kernel: Kernel, reach: Reach, bundle: string): readonly HeldEdge[] {
  const held: HeldEdge[] = [];
  const collect = (rows: readonly Row[]) => {
    for (const row of rows) {
      held.push({
        project: row.project === null ? null : String(row.project),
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
      sql`SELECT * FROM ${EDGES} WHERE target = ${bundle} AND project IS ${reach.project} ORDER BY source, position`,
    ),
  );
  for (const scope of TEAM_WIDE) {
    if (scope === reach.scope) continue;
    const store = kernel.handleOn(scope, null);
    if (store === null) continue;
    const rows = read(store, sql`SELECT * FROM ${EDGES} WHERE target = ${bundle} ORDER BY source, position`);
    if (!rows.ok) throw new Error(`record: its own statement is refused (${rows.code})`);
    collect(rows.value);
  }
  return held;
}
