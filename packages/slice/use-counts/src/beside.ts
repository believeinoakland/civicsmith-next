// Whether numbers by a column of people may be told beside those that are public already.
import type * as C from "../contract.ts";
import { nobodySingledOut, type Telling, tellingOf } from "./groups.ts";
import { byText, keyOf } from "./values.ts";

type Told = NonNullable<C.EarlierNumbers["told"]>;
const telling = (acts: C.ActsOfNumbers, told: Told | null): Telling =>
  tellingOf(
    acts,
    (told?.joined?.values ?? []).map(({ is, fewerThanTen }) => [keyOf(is), fewerThanTen]),
  );
/** All that is told, and of which acts, as a text that is the same for the same. */
const textOf = (acts: C.ActsOfNumbers, { groups, joined, personUnknown }: Told): string =>
  JSON.stringify([
    acts.map(({ act, counts }) => JSON.stringify([act, counts])).sort(),
    [...groups].sort(byText).map(({ is, of }) => [keyOf(is), of]),
    joined && [[...joined.values].sort(byText).map(({ is, fewerThanTen }) => [keyOf(is), fewerThanTen]), joined.of],
    personUnknown,
  ]);

/** Whether every number told of a value by itself in both, and its whole, is the same in both or differs by ten or more;
 *  asked only of two that have an act in common. */
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
function farApart(
  now: { readonly acts: C.ActsOfNumbers; readonly told: Told },
  was: { readonly acts: C.ActsOfNumbers; readonly told: Told },
): boolean {
  const known = (acts: C.ActsOfNumbers) => acts.filter(({ person }) => person !== null).map(({ act }) => act);
  const there = new Set(known(was.acts));
  if (!known(now.acts).some((act) => there.has(act))) return true;
  const joined = new Set([now.told, was.told].flatMap((told) => told.joined?.values ?? []).map(({ is }) => keyOf(is)));
  const rows = ({ groups }: Told) =>
    new Map(groups.map(({ is, of }) => [keyOf(is), [...of, of.reduce((all, one) => all + one, 0)]]));
  const [mine, theirs] = [rows(now.told), rows(was.told)];
  return [...new Set([...mine.keys(), ...theirs.keys()])].every((value) => {
    const [one, other] = [mine.get(value) ?? [], theirs.get(value) ?? []];
    const longer = one.length > other.length ? one : other;
    const by = longer.map((_, at) => Math.abs((one[at] ?? 0) - (other[at] ?? 0)));
    return joined.has(value) || by.every((change) => change === 0 || change >= 10);
  });
}

// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export const besideEarlier: typeof C.besideEarlier = ({ acts, told }, earlier) => {
  const mine = "notGiven" in told ? null : textOf(acts, told);
  const before = earlier.flatMap((one): readonly C.ToldBefore[] => {
    if (one.told === null) return [];
    const same = one.sameColumn && textOf(one.acts, one.told) === mine;
    return [same ? { in: one.in, same } : { in: one.in, wrong: one.wrong }];
  });
  if ("notGiven" in told) return { told: false, before };
  // That no numbers by another column were given says nothing of this one.
  const compared = earlier.filter((one) => one.sameColumn || one.told !== null);
  const given =
    before.some((one) => "same" in one) ||
    (compared.every(
      (one) => one.sameColumn && (one.told === null || farApart({ acts, told }, { acts: one.acts, told: one.told })),
    ) &&
      nobodySingledOut([telling(acts, told), ...compared.map((one) => telling(one.acts, one.told))]));
  return { told: given, before };
};
