// Widening a restricted bundle's sight to more projects, with a reason: by whoever may release it, or by a package that
// keeps the sight of a bundle as wide as that of what it was made of.
import { type Id, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  ProjectsUnreadable,
  ReasonMissing,
  RecordHold,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  RestrictionCovers,
  RestrictionEntry,
  RestrictionMalformed,
  RestrictionNotProject,
  TypeNotOwned,
  Widened,
  Widening,
} from "../contract.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { releasable } from "./release.ts";
import { sighted } from "./restrict.ts";
import { type Reach, restrictionOf, restrictionTurn, shownTo, turnEntry } from "./rows.ts";
import { RESTRICTIONS } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, listedProjects, liveOf, readReaches, writeReach } from "./write.ts";

/** Whether each of the bundles something was made of is held for the whole team, and is seen in every project named: it
 *  is open, or is itself restricted to all of them at least. So nothing is seen by more people than its material. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
const seenInEach = (
  reaches: readonly Reach[],
  material: readonly Id<string>[],
  projects: readonly Id<string>[],
): boolean =>
  material.every((bundle) => {
    const found = sighted(reaches, bundle);
    if (found === null || found.project !== null) return false;
    const { restrictedTo } = found;
    return restrictedTo === null || projects.every((project) => restrictedTo.includes(project));
  });

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function widenRestriction(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { bundle, projects: asked, reason, follows }: Widening,
): Outcome<
  Widened,
  | BundleUnknown
  | TypeNotOwned
  | ReasonMissing
  | RestrictionMalformed
  | RestrictionNotProject
  | ProjectsUnreadable
  | ReleaseUnrestricted
  | ReleaseNotOwner
  | RestrictionCovers
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  if (follows?.length === 0) throw new TypeError("record: what follows its material names at least one bundle of it");
  const live = liveOf(hold, reach, ctx, bundle);
  if (live === null) return refuse("bundle_unknown");
  const { type, version } = live.row;
  if (hold.typeOf(type) === null) return refuse("type_not_owned");
  if (!isOneSentence(reason)) return refuse("reason_missing");
  const projects = listedProjects(asked);
  if (projects === null) return refuse("restriction_malformed");
  const reader = hold.kernel.declared.project;
  if (reader === null) return refuse("projects_unreadable");
  if (!projects.every((project) => reader(project) !== null)) return refuse("restriction_not_project");
  const before = restrictionOf(reach, bundle);
  if (before === null) return refuse("release_unrestricted");
  if (follows === undefined) {
    const may = releasable(hold.kernel, ctx, type, bundle, before);
    if (!may.ok) return may;
  } else {
    const reaches = [reach, ...readReaches(hold).filter(({ scope }) => scope !== reach.scope)];
    if (!seenInEach(reaches, follows, projects)) return refuse("release_not_owner");
  }
  const added = projects.filter((project) => !before.includes(project));
  if (added.length === 0) return refuse("restriction_covers");

  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const turn = restrictionTurn(reach, bundle) + 1;
  add(reach, RESTRICTIONS, {
    bundle,
    turn,
    project: reach.project,
    projects: JSON.stringify([...before, ...added]),
    by_actor: ctx.caller,
    at,
    reason,
    added: JSON.stringify(added),
  });
  feed(reach, ctx, { bundle, type, change: "widened", entry: turnEntry(version, turn), writer: AUTHORED }, version, at);
  const entry: RestrictionEntry = Object.freeze({
    bundle,
    widened: true,
    restrictedTo: shownTo(ctx.sight, added) ?? [],
    by: ctx.caller,
    at,
    reason,
  });
  return accept(Object.freeze({ landed: "widened", entry }));
}
