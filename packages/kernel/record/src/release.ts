// Releasing a restricted bundle to the team: an owner of one of its projects, with a reason, once and for good.
import { type Id, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  ProjectsUnreadable,
  ReasonMissing,
  RecordHold,
  Release,
  Released,
  ReleaseEntry,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  TypeNotOwned,
} from "../contract.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { restrictionOf, shownTo } from "./rows.ts";
import { RELEASES } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, liveOf, writeReach } from "./write.ts";

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function releaseRestriction(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  release: Release,
): Outcome<
  Released,
  BundleUnknown | TypeNotOwned | ReasonMissing | ReleaseUnrestricted | ReleaseNotOwner | ProjectsUnreadable
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx);
  const live = liveOf(hold, reach, ctx, release.bundle);
  if (live === null) return refuse("bundle_unknown");
  if (!hold.pkg.types.has(live.row.type)) return refuse("type_not_owned");
  const restrictedTo = restrictionOf(reach, release.bundle);
  if (restrictedTo === null) return refuse("release_unrestricted");
  if (!isOneSentence(release.reason)) return refuse("reason_missing");
  const reader = hold.kernel.projectReader;
  if (reader === null) return refuse("projects_unreadable");
  // A member's own act, as an owner of one of the projects whose material the bundle keeps the sight of.
  const ownerOf =
    ctx.class === "interface"
      ? restrictedTo.find((project) => reader(project)?.owners.includes(ctx.caller) === true)
      : undefined;
  if (ownerOf === undefined) return refuse("release_not_owner");
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  add(reach, RELEASES, {
    bundle: release.bundle,
    project: reach.project,
    owner_of: ownerOf,
    by_actor: ctx.caller,
    at,
    reason: release.reason,
  });
  feed(
    reach,
    ctx,
    { bundle: release.bundle, type: live.row.type, change: "released", entry: live.row.version, writer: AUTHORED },
    live.row.version,
    at,
  );
  const entry: ReleaseEntry = Object.freeze({
    bundle: release.bundle as Id<string>,
    restrictedTo: shownTo(ctx.sight, restrictedTo) ?? [],
    ownerOf,
    by: ctx.caller,
    at,
    reason: release.reason,
  });
  return accept(Object.freeze({ landed: "released", entry }));
}
