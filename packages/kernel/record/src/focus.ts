// The projects a bundle belongs to for a litigation hold: the one it is recorded under, or, for a team-wide bundle,
// those its owner says: the one it names as its focus, and those whose confidential material it was captured from.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { BundleUnknown, FocusUnknown, FocusUnregistered, RecordHold } from "../contract.ts";
import { projectReaches } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { query, type Reach, restrictionHeld } from "./rows.ts";
import { BUNDLES, DELETIONS, VERSIONS } from "./tables.ts";
import { readReach, readReaches } from "./write.ts";

const isId = (value: unknown): value is Id<string> => typeof value === "string" && value.trim() !== "";

/** The type of a bundle held where the reach is, `null` where its rows no longer say it; or `undefined` where none is
 *  held. A deleted bundle is held too, since a purge reaches its history; so is one whose rows an expunging removed in
 *  part, of a type nobody can say. */
function typeHeld(reach: Reach, bundle: string): string | null | undefined {
  const [row] = query(
    reach,
    sql`SELECT coalesce((SELECT type FROM ${BUNDLES} WHERE id = ${bundle} AND project IS ${reach.project}), (SELECT type FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project})) AS type, EXISTS (SELECT 1 FROM ${VERSIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}) AS versions`,
  );
  const type = row?.type ?? null;
  return type === null && Number(row?.versions) !== 1 ? undefined : (type as string | null);
}

/** The scope of every project, for a team-wide package's hold; none for one opened on a project, which reaches no
 *  other; or `null` where the projects can't be read. */
function everyProjectReach({ kernel, project }: Hold): readonly Reach[] | null {
  if (project !== null || !kernel.scopes.has("project")) return [];
  const reader = kernel.declared.everyProject;
  if (reader === null) return null;
  try {
    return projectReaches(kernel, reader());
  } catch {
    return null;
  }
}

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function focusOf(
  given: RecordHold,
  bundle: Id<string>,
): Outcome<readonly Id<string>[], BundleUnknown | FocusUnknown | FocusUnregistered> {
  const hold = Hold.of(given);
  if (readReach(hold) === null || typeof bundle !== "string") return refuse("bundle_unknown");
  for (const reach of readReaches(hold)) {
    const type = typeHeld(reach, bundle);
    if (type === undefined) continue;
    if (reach.project !== null) return accept(Object.freeze([reach.project as Id<string>]));
    if (type === null) return refuse("focus_unknown");
    const reader = hold.kernel.declared.type(type)?.focus ?? null;
    if (reader === null) return refuse("focus_unregistered");
    let answer: unknown;
    try {
      answer = reader(bundle, restrictionHeld(reach, bundle));
    } catch {
      return refuse("focus_unknown");
    }
    if (typeof answer !== "object" || answer === null) return refuse("focus_unknown");
    const { ok, value } = answer as { readonly ok?: unknown; readonly value?: unknown };
    if (ok !== true || !Array.isArray(value) || !value.every(isId)) return refuse("focus_unknown");
    return accept(Object.freeze([...new Set(value)]));
  }
  // An id is issued once, so the first project that holds it is the only one.
  const projects = everyProjectReach(hold);
  if (projects === null) return refuse("focus_unknown");
  const within = projects.find((reach) => typeHeld(reach, bundle) !== undefined);
  return within === undefined ? refuse("bundle_unknown") : accept(Object.freeze([within.project as Id<string>]));
}
