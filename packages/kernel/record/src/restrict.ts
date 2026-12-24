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
import { edgesHere, edgesInProjects, type HeldEdge } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { rowKindOf } from "./row-kinds.ts";
import { bundleRow, type Reach, restrictionOf, restrictionTurn, shownTo, turnEntry, visible } from "./rows.ts";
import { RESTRICTIONS } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { AUTHORED, add, feed, type Live, liveOf, projectsAsked, readReaches, writeReach } from "./write.ts";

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

/** Every edge not severed that cites what the id names, whoever may see its holder: held in the reaches given and in
 *  each project's scope given. */
const citing = (
  kernel: Kernel,
  reaches: readonly Reach[],
  id: string,
  projects: readonly Id<string>[],
): readonly HeldEdge[] =>
  [...reaches.flatMap((reach) => edgesHere(reach, id, null)), ...edgesInProjects(kernel, projects, id)].filter(
    ({ derived }) => derived.edge.status !== "severed",
  );

/** Whether only who sees one of the projects named sees a bundle of that restriction. */
const onlyWithin = (restrictedTo: readonly string[] | null, within: readonly string[]): boolean =>
  restrictedTo?.every((project) => within.includes(project)) ?? false;

/** What outside the projects named cites one of the ids: held by a bundle that is none of the documents to be
 *  restricted and that somebody sees who sees none of those projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
const citedOutside = (
  kernel: Kernel,
  reaches: readonly Reach[],
  cited: readonly Id<string>[],
  { documents, within, projects }: LimitAsked,
): readonly HeldEdge[] =>
  cited
    .flatMap((id) => citing(kernel, reaches, id, projects))
    .filter(({ derived }) => !documents.includes(derived.from))
    .filter(({ project, restrictedTo }) =>
      project === null ? !onlyWithin(restrictedTo, within) : !within.some((one) => one === project),
    );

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
  const reaches = [reach, ...readReaches(hold).filter(({ scope }) => scope !== reach.scope)];
  const outside = citedOutside(hold.kernel, reaches, each, { documents: each, within: asked.value, projects });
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

/** Whether the bundle is recorded in that project's scope, where only who sees the project sees it. */
function heldInProject(kernel: Kernel, project: Id<string>, bundle: Id<string>): boolean {
  const store = kernel.handleOn("project", project);
  return store !== null && bundleRow({ store, scope: "project", project, tx: null }, bundle) !== null;
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const documentOutside =
  (given: RecordHold, { documents, within }: LimitAsked) =>
  (bundle: Id<string>): StandsOutside => {
    if (documents.includes(bundle)) return "goes";
    const hold = Hold.of(given);
    const hidden =
      readReaches(hold).some((reach) => onlyWithin(restrictionOf(reach, bundle), within)) ||
      within.some((project) => heldInProject(hold.kernel, project, bundle));
    return hidden ? "hidden" : "apart";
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

/** Whether something that stands so rests on one of the documents. */
const rests = (stands: StandsOutside): boolean => stands === "goes" || stands === "loses";

/** Whether who sees none of the projects named sees it still. */
const seenStill = (stands: StandsOutside): boolean => stands === "apart" || stands === "loses";

export function outsideTogether(on: readonly StandsOutside[]): StandsOutside {
  if (on.every(seenStill)) return on.some(rests) ? "loses" : "apart";
  return on.some(rests) ? "goes" : "hidden";
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function restingOutside(
  given: RecordHold,
  asked: LimitAsked,
  kept: readonly KeptOnDocuments[],
): readonly Id<string>[] {
  const hold = Hold.of(given);
  const resting = kept.filter(({ on }) => on.some(rests));
  const stays = resting.filter(({ on }) => on.some(seenStill)).map(({ id }) => id);
  const goes = resting.filter(({ on }) => !on.some(seenStill)).map(({ id }) => id);
  const citers = citedOutside(hold.kernel, readReaches(hold), goes, asked).map(({ derived }) => derived.from);
  return Object.freeze([...new Set([...stays, ...citers])].sort());
}
