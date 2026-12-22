// Releasing a restricted bundle to the team, with a reason: by an owner of one of its projects, or by whom the owner of
// the bundle's type says.
import { type Id, instantAt, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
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
  ReleaseJudge,
  ReleaseJudgeMisplaced,
  ReleaseJudgeRegistered,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  TypeNotOwned,
} from "../contract.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { restrictionOf, restrictionTurn, shownTo, turnEntry } from "./rows.ts";
import { RELEASES } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, liveOf, writeReach } from "./write.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function registerReleaseJudge(
  given: RecordHold,
  type: ObjectTypeName,
  judge: ReleaseJudge,
): Outcome<true, TypeNotOwned | ReleaseJudgeRegistered | ReleaseJudgeMisplaced> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (typeof judge !== "function") throw new TypeError("record: a judge of releases is a function");
  if (!hold.pkg.types.has(type)) return refuse("type_not_owned");
  if (hold.pkg.scope === "project") return refuse("release_judge_misplaced");
  if (hold.kernel.releaseJudges.has(type)) return refuse("release_judge_registered");
  hold.kernel.releaseJudges.set(type, judge);
  return accept(true);
}

// Whether the member whose own call it is may release the bundle: as the owner of its type judges, a judge that fails
// letting nobody; or, for a type with no judge, as an owner of one of its projects, the one they own.
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function releasable(
  kernel: Kernel,
  ctx: CallContext,
  type: string,
  bundle: Id<string>,
  restrictedTo: readonly Id<string>[],
): Outcome<{ readonly ownerOf: Id<string> | null }, ReleaseNotOwner | ProjectsUnreadable> {
  const judge = kernel.releaseJudges.get(type);
  if (judge === undefined) {
    const reader = kernel.projectReader;
    if (reader === null) return refuse("projects_unreadable");
    const ownerOf =
      ctx.class === "interface"
        ? restrictedTo.find((project) => reader(project)?.owners.includes(ctx.caller) === true)
        : undefined;
    return ownerOf === undefined ? refuse("release_not_owner") : accept({ ownerOf });
  }
  if (ctx.class !== "interface") return refuse("release_not_owner");
  try {
    return judge(ctx, bundle, restrictedTo) === true ? accept({ ownerOf: null }) : refuse("release_not_owner");
  } catch {
    return refuse("release_not_owner");
  }
}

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
  const reach = writeReach(hold, tx, ctx);
  const live = liveOf(hold, reach, ctx, release.bundle);
  if (live === null) return refuse("bundle_unknown");
  if (!hold.pkg.types.has(live.row.type)) return refuse("type_not_owned");
  const restrictedTo = restrictionOf(reach, release.bundle);
  if (restrictedTo === null) return refuse("release_unrestricted");
  if (!isOneSentence(release.reason)) return refuse("reason_missing");
  const may = releasable(hold.kernel, ctx, live.row.type, release.bundle, restrictedTo);
  if (!may.ok) return may;
  const { ownerOf } = may.value;
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const turn = restrictionTurn(reach, release.bundle);
  const { type, version } = live.row;
  add(reach, RELEASES, {
    bundle: release.bundle,
    turn,
    project: reach.project,
    owner_of: ownerOf ?? "",
    by_actor: ctx.caller,
    at,
    reason: release.reason,
  });
  feed(
    reach,
    ctx,
    { bundle: release.bundle, type, change: "released", entry: turnEntry(version, turn), writer: AUTHORED },
    version,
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
