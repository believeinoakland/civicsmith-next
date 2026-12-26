// Reads of any id under the call's sight: whether it is held and seen, as a bundle or as a row another package holds;
// and, with no sight, whether a bundle is held live.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, Sight } from "@civicsmith/kernel-ops";
import type { HeldBundle, HeldRow, IdUnknown, RecordHold, UsesUnreadable } from "../contract.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { rowSeen } from "./row-kinds.ts";
import { type BundleRow, bundleRow, type Reach, restrictionOf, versionRow, visible } from "./rows.ts";
import { heldFor } from "./use.ts";
import { readReach, readReaches, writerReader } from "./write.ts";

type Seen = { readonly reach: Reach; readonly row: BundleRow };

/** A live bundle the sight may see (`null` for the record's own look, which hides none), looked for where the hold is and then in each team-wide scope: its reach and row,
 *  or `null`. A deleted bundle has no live row and so is not found; a project-scoped hold not opened on a project
 *  reaches none, as `onProject` promises. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:s12nnt — The record keeps one set of bundle tables in each scope
export function bundleSeen(hold: Hold, sight: Sight | null, id: string): Seen | null {
  if (readReach(hold) === null) return null;
  for (const reach of readReaches(hold)) {
    if (sight !== null && !visible(sight, reach.project)) continue;
    const row = bundleRow(reach, id);
    if (row === null) continue;
    if (sight !== null && !visible(sight, reach.project, restrictionOf(reach, id))) return null;
    return { reach, row };
  }
  return null;
}

export const bundleHeld = (hold: RecordHold, bundle: Id<string>): boolean =>
  bundleSeen(Hold.of(hold), null, bundle) !== null;

// A bundle held and seen. Its use is asked for only when it is read, and afresh each time: most callers ask only
// whether the bundle is seen, many times in one read, and the answer can be withdrawn.
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function heldBundle(kernel: Kernel, reach: Reach, row: BundleRow): HeldBundle {
  const why = (): ForeignCode | UsesUnreadable | null => {
    const live = bundleRow(reach, row.id);
    const version = live === null ? null : versionRow(reach, row.id, live.version, writerReader(kernel));
    return version === null ? "uses_unreadable" : heldFor(kernel, row.id, version.files);
  };
  return Object.freeze({
    held: "bundle" as const,
    type: row.type,
    project: row.project as Id<string> | null,
    get inUse() {
      return why() === null;
    },
    get heldFor() {
      return why();
    },
  });
}

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function heldAndVisible(
  given: RecordHold,
  ctx: CallContext,
  id: Id<string>,
): Outcome<HeldBundle | HeldRow, IdUnknown> {
  const hold = Hold.of(given);
  if (typeof id !== "string" || id === "") return refuse("id_unknown");
  const bundle = bundleSeen(hold, ctx.sight, id);
  if (bundle !== null) return accept(heldBundle(hold.kernel, bundle.reach, bundle.row));
  const owner = rowSeen(hold.kernel, id, ctx);
  return owner === null ? refuse("id_unknown") : accept(Object.freeze({ held: "row", owner }));
}
