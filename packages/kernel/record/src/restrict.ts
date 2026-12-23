// Restricting to named projects the sight of bundles the whole team could see, as whom the owner of their type says,
// while nothing outside those projects cites one of them.
import { type Id, type Instant, instantAt, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  KeptOnDocuments,
  LimitAsked,
  OutsideReader,
  ProjectsUnreadable,
  ReasonMissing,
  RecordHold,
  Restricted,
  Restricting,
  RestrictionCited,
  RestrictionEntry,
  RestrictionHeld,
  RestrictionJudge,
  RestrictionJudgeMisplaced,
  RestrictionJudgeRegistered,
  RestrictionMalformed,
  RestrictionNotAllowed,
  RestrictionNotProject,
  RestrictionUnseen,
  StandsOutside,
  TypeNotOwned,
} from "../contract.ts";
import { citingAny, edgesHere, edgesTo, type HeldEdge, TEAM_WIDE } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { wholeRestriction } from "./reads.ts";
import { rowKindOf } from "./row-kinds.ts";
import { type Reach, restrictionOf, restrictionTurn, shownTo, turnEntry, visible } from "./rows.ts";
import { RESTRICTIONS } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, type Live, liveOf, projectsAsked, writeReach } from "./write.ts";

const isOf = (ids: readonly Id<string>[], one: string): boolean => ids.some((id) => id === one);

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function registerRestrictionJudge(
  given: RecordHold,
  type: ObjectTypeName,
  judge: RestrictionJudge,
): Outcome<true, TypeNotOwned | RestrictionJudgeRegistered | RestrictionJudgeMisplaced> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (typeof judge !== "function") throw new TypeError("record: a judge of restrictions is a function");
  if (!hold.pkg.types.has(type)) return refuse("type_not_owned");
  if (hold.pkg.scope === "project") return refuse("restriction_judge_misplaced");
  if (hold.kernel.restrictionJudges.has(type)) return refuse("restriction_judge_registered");
  hold.kernel.restrictionJudges.set(type, judge);
  return accept(true);
}

/** Whether the member whose own call it is may restrict the bundle, as the owner of its type judges; with no judge, or
 *  one that fails, nobody may. */
function allows(kernel: Kernel, ctx: CallContext, type: string, bundle: Id<string>): boolean {
  if (ctx.class !== "interface") return false;
  try {
    return kernel.restrictionJudges.get(type)?.(ctx, bundle) === true;
  } catch {
    return false;
  }
}

/** Every edge that cites the bundle, whoever may see its holder: held where the reach is, in each team-wide scope and
 *  in each project's given. */
function citing(kernel: Kernel, reach: Reach, bundle: string, projects: readonly Id<string>[]): readonly HeldEdge[] {
  const inProjects = projects.flatMap((project): readonly HeldEdge[] => {
    const store = kernel.handleOn("project", project);
    return store === null ? [] : edgesHere({ store, scope: "project", project, tx: null }, bundle, null);
  });
  return [...edgesTo(kernel, reach, bundle, null), ...inProjects].filter(
    ({ derived }) => derived.edge.status !== "severed",
  );
}

/** What outside the projects named cites one of the bundles: held by a bundle that is none of them and that somebody
 *  sees who sees none of those projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function citedOutside(
  kernel: Kernel,
  reach: Reach,
  bundles: readonly Id<string>[],
  within: readonly Id<string>[],
  projects: readonly Id<string>[],
): readonly HeldEdge[] {
  return bundles
    .flatMap((bundle) => citing(kernel, reach, bundle, projects))
    .filter(({ derived }) => !bundles.includes(derived.from))
    .filter(isSeenBeyond(within));
}

/** Whether somebody sees a holder who sees none of the projects named. */
const isSeenBeyond =
  (within: readonly Id<string>[]) =>
  ({ project, restrictedTo }: Pick<HeldEdge, "project" | "restrictedTo">): boolean =>
    project === null ? !(restrictedTo?.every((one) => isOf(within, one)) ?? false) : !isOf(within, project);

/** The holders of those edges that the caller sees, each once. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
const seenAmong = (sight: Sight, held: readonly HeldEdge[]): readonly Id<string>[] =>
  [
    ...new Set(
      held
        .filter(({ project, restrictedTo }) => visible(sight, project, restrictedTo))
        .map(({ derived }) => derived.from),
    ),
  ].sort();

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
  if (hold.pkg.scope === "project") throw new TypeError("record: a bundle kept in a project's scope is not restricted");
  const each = [...new Set(bundles)];
  if (each.length === 0) throw new TypeError("record: a restriction is of at least one bundle");
  const asked = projectsAsked(hold.kernel, reach, ctx, restrictedTo);
  if (!asked.ok) {
    if (asked.code === "restriction_misplaced") throw new TypeError("record: a team-wide hold is on no project");
    return refuse(asked.code);
  }
  if (!isOneSentence(reason)) return refuse("reason_missing");
  const live: Live[] = [];
  for (const bundle of each) {
    const one = liveOf(hold, reach, ctx, bundle);
    if (one === null) return refuse("bundle_unknown");
    if (!hold.pkg.types.has(one.row.type)) return refuse("type_not_owned");
    if (restrictionOf(reach, bundle) !== null) return refuse("restriction_held");
    if (!allows(hold.kernel, ctx, one.row.type, bundle)) return refuse("restriction_not_allowed");
    live.push(one);
  }
  const outside = citedOutside(hold.kernel, reach, each, asked.value, projects);
  if (outside.length > 0) return refuse("restriction_cited", { citedBy: seenAmong(ctx.sight, outside) });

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
    restrictedTo: shownTo(ctx.sight, restrictedTo) ?? [],
    by: ctx.caller,
    at,
    reason,
  });
}

// ---- what other packages keep that rests on what is to be restricted ----

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const documentOutside =
  (given: RecordHold, { documents, within }: LimitAsked): ((bundle: Id<string>) => StandsOutside) =>
  (bundle) => {
    if (isOf(documents, bundle)) return "goes";
    const held = wholeRestriction(given, bundle);
    return held?.every((project) => isOf(within, project)) ? "hidden" : "apart";
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const standsOutside =
  (given: RecordHold, rows: Readonly<Record<string, OutsideReader>>): OutsideReader =>
  (asked) => {
    const { kernel } = Hold.of(given);
    const registered = new Set([...kernel.rowKinds.values()].map(({ kind }) => kind.prefix));
    const unknown = Object.keys(rows).find((prefix) => !registered.has(prefix));
    if (unknown !== undefined) throw new TypeError(`record: ${unknown} is the prefix of no registered row kind`);
    const bundle = documentOutside(given, asked);
    // Each reader begins as it is first asked, since one may itself ask this one of what its rows rest on.
    const begun = new Map<string, ReturnType<OutsideReader>>();
    return (id) => {
      const prefix = rowKindOf(kernel, id)?.kind.prefix;
      if (prefix === undefined) return bundle(id);
      const reader = begun.get(prefix) ?? rows[prefix]?.(asked);
      if (reader === undefined) return null;
      begun.set(prefix, reader);
      return reader(id);
    };
  };

export function outsideTogether(on: readonly StandsOutside[]): StandsOutside {
  if (!on.includes("goes") && !on.includes("loses")) return on.includes("hidden") ? "hidden" : "apart";
  return on.includes("goes") || on.includes("hidden") ? "goes" : "loses";
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:qa6me6 — An edge is written on the object that depends on its target
export function restingOutside(
  given: RecordHold,
  { documents, within, projects }: LimitAsked,
  kept: readonly KeptOnDocuments[],
): readonly Id<string>[] {
  const { kernel } = Hold.of(given);
  const found = new Set<Id<string>>();
  const going: Id<string>[] = [];
  for (const { id, on } of kept) {
    const isTouched = on.includes("goes") || on.includes("loses");
    if (!isTouched || on.includes("hidden")) continue;
    if (on.includes("loses") || on.includes("apart")) found.add(id);
    else going.push(id);
  }
  if (going.length === 0) return [...found];
  // What goes with the documents is nobody's loss but whoever's, outside, still cites it.
  const teamWide = TEAM_WIDE.map((scope) => ({ store: kernel.handleOn(scope, null), scope, project: null }));
  const ofProjects = projects.map((project) => ({
    store: kernel.handleOn("project", project),
    scope: "project" as const,
    project,
  }));
  for (const { store, scope, project } of [...teamWide, ...ofProjects]) {
    if (store === null) continue;
    const holders = citingAny({ store, scope, project, tx: null }, going).filter(isSeenBeyond(within));
    for (const { from } of holders) if (!isOf(documents, from)) found.add(from);
  }
  return [...found];
}
