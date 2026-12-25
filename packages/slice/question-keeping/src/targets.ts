// What a leg names: its key, the ids it names, whether a call may see them, and to whom they are limited.
import { canonicalJson, type Id, type JsonValue, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import { bundleHistory, heldAndVisible, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { CALCULATION_ID, calculationForCase, calculationsOutside } from "@civicsmith/substrate-analysis";
import { dutiesOutside, OBLIGATION_ID, obligationOf } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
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

/** The ids a target names, each of which the leg has an edge to, and by all of which it is seen: a connection by both
 *  its ends, since its own id names no row; an occurrence by its obligation; a published finding by its case. */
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

/** Whether a call sees what is limited to these projects. One whose material is kept from the caller withholds it,
 *  though it sees another (`Sight` of `kernel/ops`). */
export function sightHolds(ctx: CallContext, limited: C.TargetLimit): boolean {
  if (limited === null) return true;
  if (limited === "purged") return false;
  const { projects, keptAway = [] } = ctx.sight;
  if (projects === "all") return true;
  return limited.some((one) => projects.includes(one)) && !limited.some((one) => keptAway.includes(one));
}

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
  if (heldAndVisible(record, ctx, id).ok) return true;
  // Held, and out of this call's sight.
  if (heldAndVisible(record, whole(), id).ok) return false;
  if (stood?.limited === "purged" || purgedBundle(record, id)) return false;
  const limited = wholeRestriction(record, id);
  if (limited !== null) return sightHolds(ctx, limited);
  // Whom everybody could see, or what a purge cleared before a copy was made: a purge leaves no history.
  if (bundleHistory(record, whole(), id, 0, 1).ok) return true;
  if (bundle || wasBundle(state, id)) return false;
  return stood !== null && sightHolds(ctx, stood.limited);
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

/** Whether everybody who reads what is limited to `readers` may read what is limited to `limited`. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const readByAll = (readers: readonly Id<string>[] | null, limited: C.TargetLimit): boolean =>
  limited === null || (limited !== "purged" && readers !== null && readers.every((one) => limited.includes(one)));

/** Every text in an answer that could be an id. */
function* idsIn(value: unknown): Generator<Id<string>> {
  if (typeof value === "string") {
    if (/^[A-Z]{2,}-\d{4}-/.test(value)) yield value as Id<string>;
  } else if (typeof value === "object" && value !== null) for (const one of Object.values(value)) yield* idsIn(one);
}
/** Those who may see each of two things. */
const both = (a: C.TargetLimit, b: C.TargetLimit): C.TargetLimit => {
  if (a === "purged" || b === "purged") return "purged";
  if (a === null || b === null) return a ?? b;
  return a.filter((one) => b.includes(one));
};

/** To whom an id is limited now. The record says it of a bundle. Of a calculation or an obligation, which are rows,
 *  no owner says to which projects, but only how it stands with whoever sees none of some (`OutsideReader`): so the
 *  projects are gathered from what the row names, and the owner is asked whether they do limit it. */
function idLimit(state: State, id: Id<string>, passed: ReadonlySet<string>): C.TargetLimit {
  const { record, analysis, obligations, hidden, whole } = state.given;
  if (purgedBundle(record, id)) return "purged";
  if (hidden(id)?.hidden) return [id];
  const limited = wholeRestriction(record, id);
  if (limited !== null || passed.has(id)) return limited;
  const row = parseId(CALCULATION_ID, id).ok
    ? calculationForCase(analysis, whole(), id)
    : parseId(OBLIGATION_ID, id).ok
      ? obligationOf(obligations, whole(), id, state.instant().slice(0, 10))
      : null;
  if (row === null || !row.ok) return null;
  const seen = new Set([...passed, id]);
  let within: C.TargetLimit = null;
  const named = new Set<Id<string>>();
  for (const one of new Set(idsIn(row.value))) {
    const its = one === id ? null : idLimit(state, one, seen);
    if (its !== null && its !== "purged") {
      within = both(within, its);
      for (const project of its) named.add(project);
    }
  }
  if (within === null) return null;
  const stands: OutsideReader = (asked) => (one) =>
    standsOutside(record, {
      [CALCULATION_ID.prefix]: calculationsOutside(analysis, hidden, stands),
      [OBLIGATION_ID.prefix]: dutiesOutside(obligations, whole),
    })(asked)(one);
  const projects = [...named];
  const outside = stands({ documents: [], within: projects, projects })(id);
  // What can't be told is taken as limited: nobody is then shown what they might not have seen.
  return outside === "hidden" || outside === null ? within : null;
}
export function limitOfTarget(state: State, target: LegTarget): C.TargetLimit {
  return namedBy(target)
    .map((id) => idLimit(state, id, new Set()))
    .reduce(both, null);
}
export const targetLimit: typeof C.targetLimit = (held, target) => limitOfTarget(State.of(held), target);
