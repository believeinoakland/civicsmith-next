// What a leg names: its key, the ids it names, whether a call may see them, and to whom they are limited.
import { canonicalJson, type Id, type JsonValue, parseId, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible, limitLetsIn, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { ENTITY_ID } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { isTold } from "./raised.ts";
import { State } from "./state.ts";
import { LEG_NAMES } from "./tables.ts";

/** The target is already in its one spelling, so equal targets are equal as JSON. */
export const legKeyOf: typeof C.legKeyOf = (target, role) =>
  sha256(canonicalJson({ role, target } as unknown as JsonValue)) as string as C.LegKey;

const thingOf = (target: LegTarget): string => canonicalJson(target as unknown as JsonValue);
/** Tells of a target whether the question holds that thing as a hunch: whether a leg on it, in either role, live or
 *  withdrawn, has the mark. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export function hunchesOf({
  live,
  withdrawn,
}: Pick<C.HeldQuestion, "live" | "withdrawn">): (target: LegTarget) => boolean {
  const marked = [...live.legs, ...withdrawn.map(({ leg }) => leg)].filter(({ hunch }) => hunch);
  const things = new Set(marked.map(({ target }) => thingOf(target)));
  return (target) => things.size > 0 && things.has(thingOf(target));
}

/** Whether an id is an entity's. It is no object of the record, and every caller is answered it. */
export const isEntity = (id: Id<string>): boolean => parseId(ENTITY_ID, id).ok;

/** The ids a target names, each of which but an entity the leg has an edge to, and by all of which it is seen: a
 *  connection by both its ends, since its own id names no row; an occurrence by its obligation; a published finding by
 *  its case. */
export function namedBy(target: LegTarget): readonly Id<string>[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return target.from === target.to ? [target.from] : [target.from, target.to];
  }
}

/** Whether a call sees what is limited in confidence to these projects: its caller has joined one. One whose material is kept from the caller withholds it,
 *  though it sees another (`Sight` of `kernel/ops`). */
export const limitSeen: typeof C.limitSeen = (ctx, limited) => {
  if (limited === null) return true;
  if (limited === "purged") return false;
  const joined = joinedOf(ctx.sight);
  const { keptAway = [] } = ctx.sight;
  if (joined === "all") return true;
  return limited.some((one) => joined.includes(one)) && !limited.some((one) => keptAway.includes(one));
};

/** Whether the record held an id as a bundle when a leg that names it was written. */
const wasBundle = (state: State, id: Id<string>): boolean =>
  state.rows(sql`SELECT 1 FROM ${LEG_NAMES} WHERE name = ${id} AND bundle = 1 LIMIT 1`).length > 0;

/** The kinds of target that are always a bundle, so that no row need say so. */
const BUNDLES: ReadonlySet<LegTarget["kind"]> = new Set(["content", "inquiry", "standard"]);

// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function idSeen(
  state: State,
  ctx: CallContext,
  id: Id<string>,
  stood: C.LegStood | null,
  bundle: boolean,
): boolean {
  const { record, whole } = state.given;
  if (isEntity(id)) return true;
  // A question that stands in an AI's words is there only for whoever may be told them.
  if (heldAndVisible(record, ctx, id).ok) return isTold(state, ctx, id);
  // Held, and out of this call's sight.
  if (heldAndVisible(record, whole(), id).ok) return false;
  if (stood?.limited === "purged" || purgedBundle(record, id)) return false;
  const limited = wholeRestriction(record, id);
  if (limited !== null) return limitLetsIn(record, ctx.sight, id, limited);
  // Whom everybody could see, or what a purge cleared before a copy was made: a purge leaves no history.
  if (bundleHistory(record, whole(), id, 0, 1).ok) return true;
  if (bundle || wasBundle(state, id)) return false;
  return stood !== null && limitSeen(ctx, stood.limited);
}

export function targetSeen(
  state: State,
  ctx: CallContext,
  target: LegTarget,
  stood: C.LegStood | null,
): "seen" | "withheld" {
  const bundle = BUNDLES.has(target.kind);
  const started = stood?.startedBy ?? null;
  const seen =
    namedBy(target).every((id) => idSeen(state, ctx, id, stood, bundle)) &&
    (started === null || idSeen(state, ctx, started, stood, false));
  return seen ? "seen" : "withheld";
}
export const targetsSeen: typeof C.targetsSeen = (held, ctx, targets) => {
  const state = State.of(held);
  return targets.map(({ target, stood }) => targetSeen(state, ctx, target, stood));
};

// canon:wtjztg — The evidence stays shared, with named exceptions
export const seenByAll: typeof C.seenByAll = (readers, limited) =>
  limited === null || (limited !== "purged" && readers !== null && readers.every((one) => limited.includes(one)));

/** Those who may see each of two things. */
const both = (a: C.TargetLimit, b: C.TargetLimit): C.TargetLimit => {
  if (a === "purged" || b === "purged") return "purged";
  if (a === null || b === null) return a ?? b;
  return a.filter((one) => b.includes(one));
};

/** To whom an id is limited now. The record says it of a bundle, and everybody sees an entity. Of a row its owner is
 *  asked how it stands with whoever sees none of some projects (`OutsideReader`): whoever sees none at all, and then
 *  whoever sees one alone. What can't be told, and what is held no longer, is answered with no project at all, so
 *  that no member is later shown by it what they might not have seen, but for a row whose limit was kept with a leg. */
// canon:wtjztg — The evidence stays shared, with named exceptions
function idLimit(state: State, id: Id<string>, stood: C.LegStood | null = null): C.TargetLimit {
  const { record, whole, stands, everyProject } = state.given;
  if (purgedBundle(record, id)) return "purged";
  const limited = wholeRestriction(record, id);
  if (limited !== null) return limited;
  if (isEntity(id) || bundleHistory(record, whole(), id, 0, 1).ok) return null;
  if (!heldAndVisible(record, whole(), id).ok) return stood === null ? [] : stood.limited;
  const projects = everyProject();
  const seenBy = (within: readonly Id<string>[]): boolean => {
    const outside = stands({ documents: [], within, projects })(id);
    return outside !== null && outside !== "hidden";
  };
  return seenBy(projects) ? null : projects.filter((one) => seenBy(projects.filter((other) => other !== one)));
}
/** The kinds of target that every member sees: what another team published, and what this one did. */
const OPEN: ReadonlySet<LegTarget["kind"]> = new Set(["published_case", "imported_finding"]);
export const targetLimit: typeof C.targetLimit = (held, target) =>
  OPEN.has(target.kind)
    ? null
    : namedBy(target)
        .map((id) => idLimit(State.of(held), id))
        .reduce(both, null);
/** Each limit stands by itself: whoever sees one thing by one project and another by a second sees both, though no
 *  project sees them all. */
export const legsLimit: typeof C.legsLimit = (held, legs) => {
  const limits = legs
    .filter(({ target }) => !OPEN.has(target.kind))
    .flatMap(({ target, stood }) =>
      [...namedBy(target), ...(stood?.startedBy ? [stood.startedBy] : [])].map((id) =>
        idLimit(State.of(held), id, stood),
      ),
    )
    .filter((limit) => limit !== null);
  return [...new Map(limits.map((limit) => [JSON.stringify(limit), limit])).values()];
};
