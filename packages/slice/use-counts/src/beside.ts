// Whether numbers by a column of people may be told beside those that are public already.
import type * as C from "../contract.ts";
import { keyOf } from "./values.ts";

type Told = C.EarlierNumbers["told"];
/** Where each act counts, by its key. */
type Acts = ReadonlyMap<string, number>;
const actsOf = (acts: C.ActsOfNumbers): Acts => new Map(acts.map(({ act, counts }) => [act, counts]));
/** The place of an act that isn't counted. */
const NOWHERE = -1;

/** Whether the acts that changed from one telling to another all left one place or all reached one, and no place both lost
 *  and gained. Then of each value the acts that went one way are the change of one number told of it, or of its whole; so
 *  no sum and no difference tells more of them than those numbers do. */
function oneWay(one: Acts, other: Acts): boolean {
  const left = new Set<number>();
  const reached = new Set<number>();
  for (const act of new Set([...one.keys(), ...other.keys()])) {
    const [from, to] = [one.get(act) ?? NOWHERE, other.get(act) ?? NOWHERE];
    if (from === to) continue;
    left.add(from);
    reached.add(to);
  }
  return (left.size < 2 || reached.size < 2) && [...left].every((place) => !reached.has(place));
}
const sameActs = (one: Acts, other: Acts): boolean =>
  one.size === other.size && [...one].every(([act, counts]) => other.get(act) === counts);

const joinedAs = ({ joined }: Told): string =>
  JSON.stringify(joined && [joined.values.map(({ is, fewerThanTen }) => [keyOf(is), fewerThanTen]), joined.of]);
/** The numbers of each value told by itself, and last its whole. */
const rowsOf = ({ groups }: Told): ReadonlyMap<string, readonly number[]> =>
  new Map(groups.map(({ is, of }) => [keyOf(is), [...of, of.reduce((all, one) => all + one, 0)]]));

/** Whether the numbers differ so that nobody is singled out. The numbers joined are the same in both, so they are of the
 *  same acts, and the sets of values by which `src/groups.ts` proves that none can be worked out serve for both. */
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
function farApart(now: Told, was: Told): boolean {
  if (joinedAs(now) !== joinedAs(was)) return false;
  const [rows, before] = [rowsOf(now), rowsOf(was)];
  const lengths = new Set([...rows.values(), ...before.values()].map((row) => row.length));
  if (lengths.size > 1) return false;
  const values = [...new Set([...rows.keys(), ...before.keys()])];
  return Array.from({ length: [...lengths][0] ?? 0 }, (_, at) => at).every((at) => {
    const changes = values.map((value) => ({
      stated: value.startsWith("="),
      by: Math.abs((rows.get(value)?.[at] ?? 0) - (before.get(value)?.[at] ?? 0)),
    }));
    const changed = changes.filter(({ by }) => by > 0);
    return changed.every(({ by }) => by >= 10) && changed.filter(({ stated }) => stated).length !== 1;
  });
}

export const besideEarlier: typeof C.besideEarlier = (now, earlier) => {
  const { told } = now;
  const acts = actsOf(now.acts);
  const others = earlier.map((one) => ({ ...one, by: actsOf(one.acts) }));
  const isSame = (one: (typeof others)[number]): boolean =>
    !("notGiven" in told) &&
    one.sameColumn &&
    sameActs(acts, one.by) &&
    joinedAs(told) === joinedAs(one.told) &&
    JSON.stringify([...rowsOf(told)].sort()) === JSON.stringify([...rowsOf(one.told)].sort());
  const before = others.map(
    (one): C.ToldBefore => (isSame(one) ? { in: one.in, same: true } : { in: one.in, wrong: one.wrong }),
  );
  if ("notGiven" in told) return { told: false, before };
  const given =
    others.some(isSame) ||
    others.every(
      (one, at) =>
        one.sameColumn &&
        oneWay(one.by, acts) &&
        farApart(told, one.told) &&
        others.slice(at + 1).every((other) => oneWay(one.by, other.by)),
    );
  return { told: given, before };
};
