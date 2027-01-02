// Edges read from their target's side: every live bundle's edge to a bundle, where the reach is and in each team-wide
// scope the kernel reaches, and in the projects' scopes a retirement, a deletion or a limit asks about.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Sight } from "@civicsmith/kernel-ops";
import type { Row, Scope } from "@civicsmith/kernel-store";
import type { DerivedEdge, EdgeKind, EdgeStatus } from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import { Fragment, inSight, query, type Reach, restrictionIn, STANDS, statement } from "./rows.ts";
import { EDGES, RESTRICTIONS } from "./tables.ts";

/** The team-wide scopes, in the order the record reads them. */
export const TEAM_WIDE: readonly Scope[] = ["head", "corpus", "meaning", "published"];

/** An edge held by a live bundle, read from its target's side, with the project its holder is recorded under and the
 *  projects its holder's sight is restricted to (`null` for none, or when its restriction was released). */
export type HeldEdge = {
  readonly derived: DerivedEdge;
  readonly project: string | null;
  readonly restrictedTo: readonly Id<string>[] | null;
};

const heldIn = (rows: readonly Row[]): readonly HeldEdge[] =>
  rows.map((row) => ({
    project: row.project === null ? null : String(row.project),
    restrictedTo: restrictionIn(row.restricted),
    derived: Object.freeze({
      from: String(row.source) as Id<string>,
      edge: Object.freeze({
        kind: String(row.kind) as EdgeKind,
        target: String(row.target) as Id<string>,
        status: String(row.status) as EdgeStatus,
        note: String(row.note),
      }),
    }),
  }));

/** The condition on an edge's holder that any holder meets: the record's own read, which hides none. */
const ANY_HOLDER = inSight([], null, "e.source");

/** Every edge whose target and holder meet the conditions, held where the reach is and nowhere else. */
const edgesWhere = (reach: Reach, target: Fragment, holders: Fragment): readonly HeldEdge[] =>
  heldIn(
    query(
      reach,
      statement`SELECT e.*, r.projects AS restricted FROM ${EDGES} AS e LEFT JOIN ${RESTRICTIONS} AS r ON r.bundle = e.source AND ${STANDS} WHERE ${target} AND e.project IS ${reach.project} AND ${holders} ORDER BY e.source, e.position`,
    ),
  );

/** Every edge whose target the bundle is, held where the reach is and nowhere else. */
const edgesHere = (reach: Reach, bundle: string, holders: Fragment): readonly HeldEdge[] =>
  edgesWhere(reach, new Fragment(["e.target = ", ""], [bundle]), holders);

/** How many targets one statement asks for. They are bound as one list, which the platform holds to 2 MB. */
const TARGETS_AT_ONCE = 1_000;

/** Every edge whose target is one of the ids, however many, held in the reaches given, whoever may see its holder. */
export function edgesToAny(reaches: readonly Reach[], targets: readonly string[]): readonly HeldEdge[] {
  const each = [...new Set(targets)];
  const held: HeldEdge[] = [];
  for (let from = 0; from < each.length; from += TARGETS_AT_ONCE) {
    const list = JSON.stringify(each.slice(from, from + TARGETS_AT_ONCE));
    const among = new Fragment(["e.target IN (SELECT value FROM json_each(", "))"], [list]);
    for (const reach of reaches) for (const edge of edgesWhere(reach, among, ANY_HOLDER)) held.push(edge);
  }
  return held;
}

/** Every edge whose target the bundle is, held where the reach is and in each team-wide scope the kernel reaches, from
 *  holders in the sight given (`null` for every holder, the record's own read), the sight applied in each statement. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export function edgesTo(kernel: Kernel, reach: Reach, bundle: string, sight: Sight | null): readonly HeldEdge[] {
  const holders = inSight(kernel.declared.ownWork, sight, "e.source");
  const held: HeldEdge[] = [...edgesHere(reach, bundle, holders)];
  for (const scope of TEAM_WIDE) {
    if (scope === reach.scope) continue;
    const store = kernel.handleOn(scope, null);
    if (store === null) continue;
    held.push(...edgesHere({ store, scope, project: null, tx: null }, bundle, holders));
  }
  return held;
}

/** The scopes of the projects given, as the record reads them; one it has no handle on is left out. */
export const projectReaches = (kernel: Kernel, projects: readonly Id<string>[]): readonly Reach[] =>
  projects.flatMap((project) => {
    const store = kernel.handleOn("project", project);
    return store === null ? [] : [{ store, scope: "project", project, tx: null }];
  });

/** Every edge whose target the bundle is, held in the scopes of the projects given, whoever may see its holder. */
const edgesInProjects = (kernel: Kernel, projects: readonly Id<string>[], bundle: string): readonly HeldEdge[] =>
  projectReaches(kernel, projects).flatMap((reach) => edgesHere(reach, bundle, ANY_HOLDER));

/** Every edge to a bundle kept where the reach is, from another bundle the sight holds, held in projects' scopes other
 *  than the reach's own. Nothing outside a project cites into it, so for a bundle kept in one there is none. A sight of
 *  every project is resolved by the registered reader, without which nobody can tell what cites the bundle. */
export function edgesInSeenProjects(kernel: Kernel, reach: Reach, bundle: string, sight: Sight): readonly HeldEdge[] {
  if (reach.project !== null || !kernel.scopes.has("project")) return [];
  if (sight.projects !== "all") return edgesInProjects(kernel, sight.projects, bundle);
  const reader = kernel.declared.everyProject;
  if (reader === null) throw new TypeError("record: no reader of every project is registered");
  return edgesInProjects(kernel, reader(), bundle);
}

/** The other bundles the sight holds that cite the bundle by a live edge, in whatever scope they are held, each once. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function citersSeen(kernel: Kernel, reach: Reach, bundle: string, sight: Sight): readonly Id<string>[] {
  const live = [...edgesTo(kernel, reach, bundle, sight), ...edgesInSeenProjects(kernel, reach, bundle, sight)].filter(
    ({ derived }) => derived.edge.status !== "severed" && derived.from !== bundle,
  );
  return [...new Set(live.map(({ derived }) => derived.from))].sort();
}
