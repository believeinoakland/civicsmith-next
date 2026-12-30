// How the values of a column of people are told outside the team, by one telling or by several side by side, so that
// nobody's value can be worked out, and no number of one to nine people. The steps are public, so a reader may reason
// back from what was joined, and from an edition that says it gives no numbers, too.
import type * as C from "../contract.ts";
import { byText, isStated, keyOf } from "./values.ts";

type Act = C.ActsOfNumbers[number];
/** A telling: its acts whose person is known, by their keys; and the values joined, each with whether it has fewer than
 *  ten people. An edition that says it gives no numbers is one too, with none joined. */
export type Telling = { readonly acts: ReadonlyMap<string, Act>; readonly joined: ReadonlyMap<string, boolean> };
export const tellingOf = (acts: C.ActsOfNumbers, joined: Iterable<readonly [string, boolean]>): Telling => ({
  acts: new Map(acts.filter(({ person }) => person !== null).map((one) => [one.act, one])),
  joined: new Map(joined),
});

const TEN = 10;
/** How many alike there must be for ten in each of two values. */
const TWENTY = 2 * TEN;
const sum = (numbers: readonly number[]): number => numbers.reduce((all, one) => all + one, 0);
const peopleOf = (acts: readonly Act[]): number => new Set(acts.map(({ person }) => person)).size;
function groupedBy<K, T>(all: Iterable<T>, by: (one: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const one of all) {
    const group = groups.get(by(one));
    if (group === undefined) groups.set(by(one), [one]);
    else group.push(one);
  }
  return groups;
}

/** Whether no number of a joined value can be worked out, judged by what is told alone: how many of those joined have
 * fewer than ten people and how many have ten or more, the numbers of all of them, each none or ten and more, and the
 * number of acts of the smallest value told by itself.
 *
 * The proof. A number can't be worked out if, among all the sets of values of which these steps tell the very same, it
 * is one thing in one set and another in another, or ten or more in one. Such sets are found here for each number of
 * each joined value, and for the whole of each, in one of three ways; and what is said of a number holds of several of
 * one value together, too. In all of them every act joined is of a person who has no other (`nobodySingledOut` finds the
 * others a place among the values told by themselves), so of those joined an act is a person. J is all the acts joined, F
 * how many of these values have fewer than ten, M the others. As what is told by itself is the same in each, it is
 * enough to say what is joined.
 *
 * In the first and the third way every joined value has a number from one to nine. Then each is joined for itself, these
 * steps ask this function at once of just these values, and it answers the same, since it goes by what is told.
 *
 * 1. M = 0. Take any wholes from 1 to 9 that add up to J; numbers that fit them and the sums always exist. As
 *    F < J < 9F, each whole can be two things. Where one number alone isn't none, it is the whole. Else the others add up
 *    to ten or more, so each number of a value can be 0, and can be its whole.
 * 2. M = 1. Give the F values S acts together, S from F to 9, and the one the rest. If the one then has a number from
 *    one to nine, all are joined for themselves, as above. If not, the F values are joined first; at most nine acts
 *    can't be told, so the smallest of the others is joined, and that is the one, as J - S is less than any told by
 *    itself. It has ten or more, as J - S >= 10. Two such S lie side by side, so each whole is 1 in one set and 2 in
 *    another, or for F = 1 is S. Where two numbers aren't none, all S acts can lie in either, as each has ten or more.
 * 3. M > 1, by two numbers at least. L is the largest number, E the sum of the others. Each value of fewer than ten
 *    gets one act, in L; each of the others nine in L and one in E. What is over of L goes to one of the M, which keeps
 *    its one in E, and what is over of E to another, which keeps its nine in L: so each still has a number from one to
 *    nine, and ten or more in all. One act at least is over of each. So a value of fewer than ten can have two in L, or
 *    one in E, in any of its numbers, and none in L. One of the M can have nine in L or more, by which of them gets what
 *    is over; and in any one number of E one act, or none where E has several, or more than one where it has one.
 *
 * Of several tellings with the same joined, the sets of the one whose smallest value is the smallest serve for all.
 */
function hidden(few: number, many: number, sums: readonly number[], nextAll: number): boolean {
  const all = sum(sums);
  if (many === 0) return few < all && all < 9 * few;
  if (many === 1) return few > 0 && Math.max(few, all - nextAll + 1) <= Math.min(8, all - 11);
  const largest = Math.max(...sums);
  return all - largest > many && largest > 9 * many + few;
}

const isJoined = ({ joined }: Telling, { is }: Act): boolean => joined.has(keyOf(is));
const joinedActs = (one: Telling): readonly Act[] => [...one.acts.values()].filter((act) => isJoined(one, act));

function joinedHides(one: Telling): boolean {
  if (one.joined.size === 0) return true;
  const alone = groupedBy(
    [...one.acts.values()].filter((act) => !isJoined(one, act)),
    ({ is }) => keyOf(is),
  );
  if (alone.size === 0) return false;
  const few = [...one.joined.values()].filter((fewerThanTen) => fewerThanTen).length;
  const numbers = [...groupedBy(joinedActs(one), ({ counts }) => counts).values()];
  if (numbers.some((acts) => peopleOf(acts) < TEN)) return false;
  const sums = numbers.map((acts) => acts.length);
  return hidden(few, one.joined.size - few, sums, Math.min(...[...alone.values()].map((acts) => acts.length)));
}

/** Whether two tellings have the very same joined, value for value and act for act; or none of the acts joined in the
 *  one is counted in the other at all. Else what the one tells by itself would tell of what the other joins. */
function joinedAgree(one: Telling, other: Telling): boolean {
  const [mine, theirs] = [joinedActs(one), joinedActs(other)];
  if (!mine.some(({ act }) => other.acts.has(act)) && !theirs.some(({ act }) => one.acts.has(act))) return true;
  const text = ({ joined }: Telling, acts: readonly Act[]): string =>
    JSON.stringify([[...joined].sort(), acts.map(({ act, counts }) => [act, counts]).sort()]);
  return text(one, mine) === text(other, theirs);
}

/** An act beside its fellows: its class, the number it counts in, or none, in each telling; its value in each, which
 *  differs only where a document's word was corrected, and as one text; and whether that is joined. */
type Placed = {
  readonly person: string | null;
  readonly of: string;
  readonly values: readonly string[];
  readonly value: string;
  readonly joined: boolean;
};
function placedOf(tellings: readonly Telling[]): readonly Placed[] {
  return [...new Set(tellings.flatMap(({ acts }) => [...acts.keys()]))].map((act) => {
    const there = tellings.map((one) => one.acts.get(act));
    const told = there.map((one) => (one === undefined ? "" : keyOf(one.is)));
    const known = [...new Set(told.filter((one) => one !== ""))];
    // One whose value never changed stands with all of that value, also in a telling that doesn't count the act.
    const values = known.length === 1 ? told.map(() => known[0] as string) : told;
    return {
      // The person as the first telling has them, which is the one asked about.
      person: there.find((one) => one !== undefined)?.person ?? null,
      of: JSON.stringify(there.map((one) => one?.counts ?? null)),
      values,
      value: JSON.stringify(values),
      joined: there.some((one, at) => one !== undefined && tellings[at]?.joined.has(keyOf(one.is))),
    };
  });
}

/** Whether in each telling that counts these acts they have two values that a document states, those joined being one;
 *  or none at all, which shows of nobody more than that. */
const ofTwo = (tellings: readonly Telling[], acts: readonly Placed[]): boolean =>
  tellings.every(({ joined }, at) => {
    const counted = acts.filter(({ of }) => JSON.parse(of)[at] !== null);
    const stated = new Set(
      counted.map((one) => (one.joined ? "" : (one.values[at] ?? ""))).filter((value) => isStated(value)),
    ).size;
    const more = counted.some((one) => one.joined) && [...joined.keys()].some(isStated) ? 1 : 0;
    return stated + more !== 1;
  });
/** Whether all of one kind who have several acts stand by the rule: each of one value alone, told by itself, and of each
 *  value none or ten or more. */
function keepsTens(tellings: readonly Telling[], people: readonly (readonly Placed[])[]): boolean {
  const acts = people.flat();
  return (
    !acts.some(({ joined }) => joined) &&
    people.every((all) => all.every(({ value }) => value === all[0]?.value)) &&
    [...groupedBy(people, (all) => all[0]?.value).values()].every((some) => some.length >= TEN) &&
    ofTwo(tellings, acts)
  );
}

/**
 * Whether tellings side by side keep the rule of the contract: one that is to be told, or it and all that is public
 * beside it. Two people are of one kind who have as many acts of each class. Every number told is a sum of classes.
 *
 * The proof. The reader knows everybody's kind and every step here, but no value. Something can't be worked out if it is
 * one thing in one placing of the people and another in another, and all that is public is the same in both; a number is
 * no small one either where it is none, or ten or more, in one of them.
 *
 * 1. Several tellings. Each kind has none or ten or more of each value, and two values at least. Let people of one kind
 *    change places. How many of each kind each value has stays, and nothing else goes into any step, so every edition says
 *    the same, one that gives no numbers too. So everybody can be of two values. Take any set of people, and how many of
 *    them are of a value. Where the set has a part of a kind that the value has some of, that number can differ. Else it
 *    has all or none of each such kind, and the number is none, or ten or more. Of those joined `hidden` shows the same.
 *
 * 2. One telling, nothing public beside it. Those of kinds of twenty or more who have several acts are as in 1. All the
 *    others with several, the rest, can be put into the one of the two values with room for them, or into the other;
 *    people of one act fill what is left, in any way, and those joined, as `hidden` has it. As ten acts or none are left
 *    everywhere, each value keeps its numbers, of ten people or more; and what is asked of the rest goes by the numbers
 *    told and by who has which acts, but for the kinds of twenty, which stay. So the same is told. A set of people is as
 *    in 1, but for the rest and those of one act: a part of one class can differ in number; all of some classes are ten or
 *    more of a value while the rest are in another, or there are none, and then only the rest can bring some.
 *
 * 3. An edition that says it gives no numbers, all else being public already. Before it everybody could be of two values,
 *    and any number two things or no small one. Take any placing that fits what was public. If it isn't given there
 *    either, it still fits. If it would be given there, 1 holds in that placing. Now look at the kinds as they were at the
 *    last edition with numbers of its own, not the same again. If one of them has fallen into several since, let two people of different parts and
 *    different values change places, again and again, until a part has only nine of a value, or eight: up to that edition
 *    nothing changes, and from where they fell apart no numbers can be given, as was said. If people came, put them all into
 *    one value: the same. Nobody asked about need move, as nine or eight stay; and every number is in the first placing
 *    none, or ten or more, and stays so, or is another with nine than with eight. If no kind fell apart and nobody came,
 *    each kind has its tens in every placing that fits, and 1 holds as it stands.
 *    The first edition of all that gives no numbers doesn't say so, which is why there are numbers before it.
 */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export function nobodySingledOut(tellings: readonly Telling[]): boolean {
  if (!tellings.every((one, at) => tellings.slice(at + 1).every((other) => joinedAgree(one, other)))) return false;
  if (!tellings.every(joinedHides)) return false;

  const everybody = [...groupedBy(placedOf(tellings), ({ person }) => person).values()];
  const single = everybody.filter((acts) => acts.length === 1).flat();
  const several = groupedBy(
    everybody.filter((acts) => acts.length > 1),
    (acts) =>
      acts
        .map(({ of }) => of)
        .sort()
        .join(),
  );
  const rest: Placed[] = [];
  for (const people of several.values()) {
    if (tellings.length === 1 && people.length < TWENTY) rest.push(...people.flat());
    else if (!keepsTens(tellings, people)) return false;
  }

  const left = groupedBy([...single, ...rest], ({ of }) => of);
  const byValue = [...left].map(
    ([of, acts]) => [of, groupedBy(acts, ({ joined, value }) => (joined ? "" : value))] as const,
  );
  if (byValue.some(([, values]) => [...values.values()].some((acts) => acts.length < TEN))) return false;
  if (![...groupedBy(single, ({ of }) => of).keys()].every((of) => ofTwo(tellings, left.get(of) ?? []))) return false;
  if (rest.length === 0) return true;
  const theirs = groupedBy(rest, ({ of }) => of);
  const stated = new Map([...single, ...rest].map((one) => [one.value, one]));
  const roomy = [...stated.values()].filter(
    ({ value, values, joined }) =>
      !joined &&
      isStated(values[0] ?? "") &&
      byValue.every(([of, acts]) => {
        const many = theirs.get(of)?.length ?? 0;
        return many === 0 || (acts.get(value)?.length ?? 0) >= many + TEN;
      }),
  );
  return roomy.length > 1;
}

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export const groupsOutside: typeof C.groupsOutside = (acts, numbers) => {
  if (
    new Set(acts.map(({ act }) => act)).size !== acts.length ||
    acts.some(({ counts }) => !Number.isSafeInteger(counts) || counts < 0 || counts >= numbers)
  )
    return { ok: false, code: "count_malformed" };
  const numbersOf = (some: readonly Act[]): readonly number[] =>
    Array.from({ length: numbers }, (_, at) => some.filter(({ counts }) => counts === at).length);
  const known = acts.filter(({ person }) => person !== null);
  const unknown = acts.filter(({ person }) => person === null);
  const rows = [...groupedBy(known, ({ is }) => keyOf(is)).values()]
    .map((all) => ({ is: (all[0] as Act).is, all }))
    .sort(byText);
  const small = ({ all }: (typeof rows)[number]): boolean =>
    [...groupedBy(all, ({ counts }) => counts).values()].some((some) => peopleOf(some) < TEN);
  const joined = rows.filter(small);
  // The sort is stable, so of two alike the first by its text is joined first.
  const alone = rows.filter((row) => !small(row)).sort((one, other) => one.all.length - other.all.length);
  const marked = () => joined.map(({ is, all }) => ({ is, fewerThanTen: peopleOf(all) < TEN })).sort(byText);
  while (
    !nobodySingledOut([
      tellingOf(
        known,
        marked().map(({ is, fewerThanTen }) => [keyOf(is), fewerThanTen]),
      ),
    ])
  ) {
    const next = alone.shift();
    if (next === undefined) return { ok: true, told: { notGiven: "tells_of_one" } };
    joined.push(next);
  }
  return {
    ok: true,
    told: {
      groups: alone.sort(byText).map(({ is, all }) => ({ is, of: numbersOf(all) })),
      joined: joined.length === 0 ? null : { values: marked(), of: numbersOf(joined.flatMap(({ all }) => all)) },
      personUnknown: unknown.length === 0 ? null : numbersOf(unknown),
    },
  };
};
