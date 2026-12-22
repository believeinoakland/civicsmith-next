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

type Count = ReadonlyMap<string, number>;

/** How many times each leg stands in each ground, and, under `null`, in none. */
function byGround(legs: readonly Leg[]): ReadonlyMap<string | null, Count> {
  const grounds = new Map<string | null, Map<string, number>>([[null, new Map()]]);
  for (const leg of legs) {
    const held = grounds.get(leg.ground) ?? new Map<string, number>();
    grounds.set(leg.ground, held);
    held.set(identity(leg), (held.get(identity(leg)) ?? 0) + 1);
  }
  return grounds;
}

const inBoth = (first: Count, second: Count): number =>
  [...first].reduce((sum, [leg, times]) => sum + Math.min(times, second.get(leg) ?? 0), 0);

/** The most that pairing each row with a column of its own can add up to: the assignment problem, by the Hungarian
 *  method. Each round takes one more row in, along the cheapest path of changed pairs; a missing cell is worth 0. */
function mostPaired(worth: readonly (readonly number[])[]): number {
  const size = Math.max(worth.length, worth[0]?.length ?? 0);
  // Place 0 stands for "no row" and "no column"; the rest count from 1.
  const zeros = (): number[] => new Array<number>(size + 1).fill(0);
  const cost = (row: number, column: number): number => -(worth[row - 1]?.[column - 1] ?? 0);
  const at = (list: readonly number[], place: number): number => list[place] as number;
  const rowPrice = zeros();
  const columnPrice = zeros();
  const rowOf = zeros();
  for (let row = 1; row <= size; row++) {
    const least = zeros().fill(Number.POSITIVE_INFINITY);
    const cameFrom = zeros();
    const used = new Set<number>();
    rowOf[0] = row;
    let column = 0;
    do {
      used.add(column);
      const current = at(rowOf, column);
      let step = Number.POSITIVE_INFINITY;
      let next = 0;
      for (let other = 1; other <= size; other++) {
        if (used.has(other)) continue;
        const reduced = cost(current, other) - at(rowPrice, current) - at(columnPrice, other);
        if (reduced < at(least, other)) {
          least[other] = reduced;
          cameFrom[other] = column;
        }
        if (at(least, other) < step) {
          step = at(least, other);
          next = other;
        }
      }
      for (let other = 0; other <= size; other++) {
        if (used.has(other)) {
          rowPrice[at(rowOf, other)] = at(rowPrice, at(rowOf, other)) + step;
          columnPrice[other] = at(columnPrice, other) - step;
        } else least[other] = at(least, other) - step;
      }
      column = next;
    } while (at(rowOf, column) !== 0);
    for (; column !== 0; column = at(cameFrom, column)) rowOf[column] = at(rowOf, at(cameFrom, column));
  }
  return rowOf.slice(1).reduce((sum, row, column) => sum - cost(row, column + 1), 0);
}

/** Whether a version groups the legs it shares with its origin differently: two that stood together no longer do, or
 *  two that did not now do, or one goes into a ground or out of every one. Renaming a ground, and adding or leaving
 *  out a leg, group nothing differently. So it groups them the same where the origin's grounds can be paired with the
 *  version's, whatever each is named, with every shared leg in both of a pair. One passage may stand in several
 *  grounds, so the pairing is sought over all of them at once and not leg by leg. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export function regroups(origin: readonly Leg[], version: readonly Leg[]): boolean {
  const [before, after] = [byGround(origin), byGround(version)];
  const all = (legs: readonly Leg[]): Count =>
    byGround(legs.map((leg) => ({ ...leg, ground: null }))).get(null) as Count;
  const named = (grounds: ReadonlyMap<string | null, Count>): Count[] =>
    [...grounds].filter(([label]) => label !== null).map(([, held]) => held);
  const inNone = inBoth(before.get(null) as Count, after.get(null) as Count);
  const worth = named(before).map((first) => named(after).map((second) => inBoth(first, second)));
  return inNone + mostPaired(worth) < inBoth(all(origin), all(version));
}
