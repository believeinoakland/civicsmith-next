// Versions as data: which legs two of them share, what moved between them, whether one regroups the other's legs, and
// the digest that freezes one.

import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { Author, BasisVersion, Ground, Leg, VersionDifference } from "../contract.ts";
import { targetFields } from "./targets.ts";
import { AXES } from "./values.ts";

// The forms below are made field by field, so that a wider object given as a version, such as one that carries its
// state, freezes the same composition.
const authorForm = (by: Author): JsonValue =>
  by.by === "member" ? { by: "member", member: by.member } : { by: "machine" };

const statedForm = (leg: Leg): JsonValue =>
  Object.fromEntries(AXES.flatMap((axis) => (leg.stated[axis] === undefined ? [] : [[axis, leg.stated[axis]]])));

const groundForm = (ground: Ground): JsonValue => ({
  label: ground.label,
  assertedBy: ground.assertedBy,
  at: ground.at,
  statement: ground.statement,
});

const legForm = (leg: Leg): JsonValue => ({
  target: targetFields(leg.target),
  role: leg.role,
  ground: leg.ground,
  stated: statedForm(leg),
  hunch: leg.hunch,
  applied: leg.applied.map(({ statement, effect }) => ({
    statement,
    effect: effect.did === "lowered" ? { did: "lowered", axis: effect.axis, to: effect.to } : { did: effect.did },
  })),
  note: leg.note,
  by: authorForm(leg.by),
  at: leg.at,
});

// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export function compositionDigest(version: BasisVersion): Sha256Hex {
  const { regrouped } = version;
  return sha256(
    canonicalJson({
      name: version.name,
      description: version.description,
      claim: version.claim,
      derivedFrom: version.derivedFrom,
      by: authorForm(version.by),
      at: version.at,
      regrouped: regrouped === null ? null : { by: regrouped.by, at: regrouped.at, why: regrouped.why },
      legs: version.legs.map(legForm),
      grounds: version.grounds.map(groundForm),
    }),
  );
}

const identity = (leg: Leg): string => canonicalJson([leg.role, targetFields(leg.target)]);
const placed = (leg: Leg): string => canonicalJson([leg.ground, statedForm(leg), leg.hunch]);

/** The legs two lists share, by place in each. One passage may serve two sets of reasons, so a list may hold a leg
 *  twice: those that stand exactly as before are paired first, and the rest in their order. */
function shared(first: readonly Leg[], second: readonly Leg[]): readonly { first: number; second: number }[] {
  const pairs = new Map<number, number>();
  const taken = new Set<number>();
  for (const alike of [(leg: Leg) => identity(leg) + placed(leg), identity]) {
    const waiting = new Map<string, number[]>();
    second.forEach((leg, place) => {
      if (taken.has(place)) return;
      const key = alike(leg);
      const places = waiting.get(key);
      if (places === undefined) waiting.set(key, [place]);
      else places.push(place);
    });
    // Taken from the end, so each list is turned about to give its earliest place first.
    for (const places of waiting.values()) places.reverse();
    first.forEach((leg, place) => {
      if (pairs.has(place)) return;
      const match = waiting.get(alike(leg))?.pop();
      if (match === undefined) return;
      pairs.set(place, match);
      taken.add(match);
    });
  }
  return [...pairs].sort(([a], [b]) => a - b).map(([a, b]) => ({ first: a, second: b }));
}

// Grounds are a set: the order they are declared in says nothing.
const groundSet = (grounds: readonly Ground[]): string =>
  canonicalJson(grounds.map((ground) => canonicalJson(groundForm(ground))).sort());

// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export function compareVersions(first: BasisVersion, second: BasisVersion): VersionDifference {
  const pairs = shared(first.legs, second.legs);
  const kept = { first: new Set(pairs.map((pair) => pair.first)), second: new Set(pairs.map((pair) => pair.second)) };
  const fields: VersionDifference["fields"][number][] = [];
  if (first.claim !== second.claim) fields.push("claim");
  if (first.description !== second.description) fields.push("description");
  if (groundSet(first.grounds) !== groundSet(second.grounds)) fields.push("grounds");
  return {
    fields,
    onlyFirst: [...first.legs.keys()].filter((place) => !kept.first.has(place)),
    onlySecond: [...second.legs.keys()].filter((place) => !kept.second.has(place)),
    moved: pairs.filter((pair) => placed(first.legs[pair.first] as Leg) !== placed(second.legs[pair.second] as Leg)),
  };
}

/** Whether a version groups the legs it shares with its origin differently: two that stood together no longer do, or
 *  two that did not now do, or one goes into a ground or out of every one. Renaming a ground, and adding or leaving
 *  out a leg, group nothing differently. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export function regroups(origin: readonly Leg[], version: readonly Leg[]): boolean {
  const renamed = new Map<string | null, string | null>([[null, null]]);
  const from = new Map<string | null, string | null>([[null, null]]);
  for (const pair of shared(origin, version)) {
    const before = (origin[pair.first] as Leg).ground;
    const after = (version[pair.second] as Leg).ground;
    if (!renamed.has(before) && !from.has(after)) {
      renamed.set(before, after);
      from.set(after, before);
    }
    if (renamed.get(before) !== after || from.get(after) !== before) return true;
  }
  return false;
}
