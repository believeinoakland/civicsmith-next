// Restricting to named projects the sight of bundles the whole team could see, as whom the owner of their type says,
// while nothing outside those projects cites one of them.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  ProjectsUnreadable,
  ReasonMissing,
  RecordHold,
  Restricted,
  Restricting,
  RestrictionCited,
  RestrictionEntry,
  RestrictionHeld,
  RestrictionMalformed,
  RestrictionNotAllowed,
  RestrictionNotProject,
  RestrictionUnseen,
  TypeNotOwned,
} from "../contract.ts";
import { edgesToAny, type HeldEdge, projectReaches } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import {
  bundleRow,
  deleted,
  isOwnWork,
  type Reach,
  restrictionOf,
  restrictionTurn,
  shownTo,
  turnEntry,
  visible,
} from "./rows.ts";
import { RESTRICTIONS } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, type Live, liveOf, projectsAsked, readReaches, writeReach } from "./write.ts";

/** Whether the member whose own call it is may restrict the bundle, as the owner of its type judges; with no judge, or
 *  one that fails, nobody may. */
function allows(kernel: Kernel, ctx: CallContext, type: string, bundle: Id<string>): boolean {
  if (ctx.class !== "interface") return false;
  try {
    return kernel.declared.type(type)?.restriction?.(ctx, bundle) === true;
  } catch {
    return false;
  }
}

/** Whether only who sees one of the projects named sees a bundle of that restriction. */
const onlyWithin = (restrictedTo: readonly string[] | null, within: readonly string[]): boolean =>
  restrictedTo?.every((project) => within.includes(project)) ?? false;

/** Where a bundle is held, or was when a gated deletion removed it: the project it is recorded under (`null` for a
 *  team-wide one), and the projects its sight is restricted to. */
type Sighted = Pick<HeldEdge, "project" | "restrictedTo">;

/** Whether somebody who sees none of the projects named sees a bundle so held: the one judge of it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
const outsideSees = ({ project, restrictedTo }: Sighted, within: readonly string[]): boolean =>
  project === null ? !onlyWithin(restrictedTo, within) : !within.includes(project);

/** What outside the projects named cites one of the ids, by an edge not severed: held by a bundle that is none of
 *  those to be restricted and that somebody sees who sees none of those projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function citingFromOutside(
  kernel: Kernel,
  reaches: readonly Reach[],
  cited: readonly Id<string>[],
  { bundles, restrictedTo: within, projects }: Omit<Restricting, "reason">,
): readonly HeldEdge[] {
  const limited = new Set(bundles);
  return edgesToAny([...reaches, ...projectReaches(kernel, projects)], cited).filter(
    (held) => held.derived.edge.status !== "severed" && !limited.has(held.derived.from) && outsideSees(held, within),
  );
}

/** The holders of those edges that the caller sees, each once, and sees to be outside the projects named: one that they
 *  are shown as limited to those alone would tell them that it is limited to a project they don't see. */
// canon:m3nb22 — A count is a disclosure
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
const seenAmong = (
  kernel: Kernel,
  sight: Sight,
  held: readonly HeldEdge[],
  within: readonly string[],
): readonly Id<string>[] =>
  [
    ...new Set(
      held
        .filter(
          ({ project, restrictedTo, derived }) =>
            visible(kernel, sight, project, { bundle: derived.from, to: restrictedTo }) &&
            outsideSees({ project, restrictedTo: shownTo(sight, restrictedTo) }, within),
        )
        .map(({ derived }) => derived.from),
    ),
  ].sort();

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function restrictBundles(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { bundles, restrictedTo, projects, reason }: Restricting,
): Outcome<
  Restricted,
  | BundleUnknown
  | TypeNotOwned
  | ReasonMissing
  | RestrictionMalformed
  | RestrictionUnseen
  | RestrictionNotProject
  | ProjectsUnreadable
  | RestrictionHeld
  | RestrictionNotAllowed
  | RestrictionCited,
  { readonly citedBy?: readonly Id<string>[] }
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  if (hold.scope === "project") throw new TypeError("record: a bundle kept in a project's scope is not restricted");
  const each = [...new Set(bundles)];
  if (each.length === 0) throw new TypeError("record: a restriction is of at least one bundle");
  const asked = projectsAsked(
    hold.kernel,
    reach,
    ctx,
    restrictedTo,
    each.every((bundle) => isOwnWork(hold.kernel, bundle)),
  );
  if (!asked.ok) {
    if (asked.code === "restriction_misplaced") throw new TypeError("record: a team-wide hold is on no project");
    return refuse(asked.code);
  }
  if (!isOneSentence(reason)) return refuse("reason_missing");
  const live: Live[] = [];
  for (const bundle of each) {
    const one = liveOf(hold, reach, ctx, bundle);
    if (one === null) return refuse("bundle_unknown");
    if (hold.typeOf(one.row.type) === null) return refuse("type_not_owned");
    if (restrictionOf(reach, bundle) !== null) return refuse("restriction_held");
    if (!allows(hold.kernel, ctx, one.row.type, bundle)) return refuse("restriction_not_allowed");
    live.push(one);
  }
  const reaches = [reach, ...readReaches(hold).filter(({ scope }) => scope !== reach.scope)];
  const outside = citingFromOutside(hold.kernel, reaches, each, {
    bundles: each,
    restrictedTo: asked.value,
    projects,
  });
  if (outside.length > 0)
    return refuse("restriction_cited", { citedBy: seenAmong(hold.kernel, ctx.sight, outside, asked.value) });

  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const entries = live.map((one) => restrictOne(reach, ctx, one, asked.value, reason, at));
  return accept(Object.freeze({ landed: "restricted", entries: Object.freeze(entries) }));
}

function restrictOne(
  reach: Reach,
  ctx: CallContext,
  { row }: Live,
  restrictedTo: readonly Id<string>[],
  reason: string,
  at: Instant,
): RestrictionEntry {
  const turn = restrictionTurn(reach, row.id) + 1;
  add(reach, RESTRICTIONS, {
    bundle: row.id,
    turn,
    project: reach.project,
    projects: JSON.stringify(restrictedTo),
    by_actor: ctx.caller,
    at,
    reason,
  });
  feed(
    reach,
    ctx,
    { bundle: row.id, type: row.type, change: "restricted", entry: turnEntry(row.version, turn), writer: AUTHORED },
    row.version,
    at,
  );
  return Object.freeze({
    bundle: row.id,
    widened: false,
    restrictedTo: shownTo(ctx.sight, restrictedTo) ?? [],
    by: ctx.caller,
    at,
    reason,
  });
}

/** Where one of the reaches holds the bundle, or held it until a gated deletion, whose history is still seen as the
 *  bundle was; or `null`. */
export function sighted(reaches: readonly Reach[], bundle: Id<string>): Sighted | null {
  for (const reach of reaches) {
    const restrictedTo = restrictionOf(reach, bundle);
    if (restrictedTo !== null || bundleRow(reach, bundle) !== null || deleted(reach, bundle)) {
      return { project: reach.project, restrictedTo };
    }
  }
  return null;
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function seenOutside(given: RecordHold, bundle: Id<string>, within: readonly Id<string>[]): boolean {
  const hold = Hold.of(given);
  const found = sighted([...readReaches(hold), ...projectReaches(hold.kernel, within)], bundle);
  return found === null || outsideSees(found, within);
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function citedOutside(
  given: RecordHold,
  cited: readonly Id<string>[],
  asked: Omit<Restricting, "reason">,
): readonly Id<string>[] {
  const hold = Hold.of(given);
  const held = citingFromOutside(hold.kernel, readReaches(hold), cited, asked);
  return Object.freeze([...new Set(held.map(({ derived }) => derived.from))].sort());
}
