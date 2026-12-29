// How the values of a column of people are told outside the team, by one telling or by several side by side, so that
// nobody's value can be worked out, and no number of a value of fewer than ten people. The steps are public, so a reader
// may reason back from what was joined, or from what was told at all, too.
import type * as C from "../contract.ts";
import { byText, isStated, keyOf } from "./values.ts";

type Act = C.ActsOfNumbers[number];
/** A telling: its acts whose person is known, by their keys; and the values joined, each with whether it has fewer than
 *  ten people. */
export type Telling = { readonly acts: ReadonlyMap<string, Act>; readonly joined: ReadonlyMap<string, boolean> };
export const tellingOf = (acts: C.ActsOfNumbers, joined: Iterable<readonly [string, boolean]>): Telling => ({
  acts: new Map(acts.filter(({ person }) => person !== null).map((one) => [one.act, one])),
  joined: new Map(joined),
});

const TEN = 10;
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
 * is one thing in one set and another in another. Such sets are found here for each number of each joined value, and for
 * the whole of each with fewer than ten, in one of three ways. In all of them every act joined is of a person who has no
 * other (`nobodySingledOut` finds the others a place among the values told by themselves), so of those joined an act is
 * a person. J is all the acts joined, F how many of these values have fewer than ten, M the others. As what is told by
 * itself is the same in each, it is enough to say what is joined.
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
  const sums = [...groupedBy(joinedActs(one), ({ counts }) => counts).values()].map((acts) => acts.length);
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

/** A value told by itself: what it is in each telling, which differs only where a document's word was corrected; and of
 *  each class of acts how many it has. */
type Row = { readonly values: readonly string[]; readonly acts: ReadonlyMap<string, number> };
/** How many acts of each class one person has. */
type Has = readonly (readonly [of: string, many: number])[];
const actsIn = (has: Has): number => sum(has.map(([, many]) => many));

/** The values told by themselves while people are given places in them: `room`, the acts not yet given to one of these;
 *  `people`, how many people a number then has, if whoever has the room has one act each. */
class Places {
  readonly #left: ReadonlyMap<Row, Map<string, { readonly room: number; readonly people: number }>>;
  constructor(rows: readonly Row[]) {
    this.#left = new Map(
      rows.map((row) => [row, new Map([...row.acts].map(([of, many]) => [of, { room: many, people: many }]))]),
    );
  }
  /** What is left over at the least if this person is put there: below none, they can't be. */
  spare(has: Has, row: Row): number {
    const over = has.map(([of, many]) => {
      const { room, people } = this.#left.get(row)?.get(of) ?? { room: 0, people: 0 };
      return Math.min(room - many, people - many + 1 - TEN);
    });
    return Math.min(...over);
  }
  put(has: Has, row: Row): boolean {
    if (this.spare(has, row) < 0) return false;
    const left = this.#left.get(row);
    for (const [of, many] of has) {
      const { room, people } = left?.get(of) ?? { room: 0, people: 0 };
      left?.set(of, { room: room - many, people: people - many + 1 });
    }
    return true;
  }
}
/** Whether everybody with several acts finds a place, each where the most is left over; one of them, or somebody with a
 *  single act, where it is said. */
function allPlaced(rows: readonly Row[], several: readonly Has[], one?: { readonly has: Has; readonly row: Row }) {
  const places = new Places(rows);
  if (one !== undefined && !places.put(one.has, one.row)) return false;
  const itself = one === undefined ? -1 : several.indexOf(one.has);
  return several.every((has, at) => {
    if (at === itself) return true;
    const spare = rows.map((row) => places.spare(has, row));
    const best = rows[spare.indexOf(Math.max(...spare))];
    return best !== undefined && places.put(has, best);
  });
}

/**
 * Whether tellings side by side keep the rule: one that is to be told, or it and all that is public beside it. Every act
 * is of one class: the number it counts in, or none, in each telling. So acts that came, acts that left and acts whose
 * outcome was corrected are each a class, and every number told is a sum of classes.
 *
 * It asks, of each value told by itself, that each class has none of its acts, or acts of ten people or more; the same of
 * those joined; that no number joined can be worked out (`hidden`); and that everybody can be of two values at least that
 * a document states, in each telling that counts an act of theirs, unless it shows that no document states theirs.
 *
 * The proof that nobody's value can be worked out. The reader knows of every act whose it is and its class, and every
 * step here, but no value. To them a value can be all that some placing of the people gives, in which every class of
 * every value told by itself keeps its number of acts and has ten people or more, and in which those joined have only
 * people of a single act, set out as `hidden` has it. In such a placing the numbers told are the same, and so is each
 * answer of these steps: whether a value has a number of fewer than ten people is the same by what was just said, and all
 * else is judged by the numbers of the classes, by who has which acts, and by what is told, which are the same.
 * `allPlaced` finds such placings from these alone, and never from where anybody stands. It gives a place to everybody
 * who has several acts. What is left over in each class, and what is joined, is then just as many acts as there are
 * people with one act of it, so they fill it, any of them anywhere. Two placings with a person in two values are two
 * things that theirs can be. So it holds for each person, however many have several acts, and for those joined.
 *
 * It isn't enough that somebody in fact could change places with people of one act each in another value. Of W, with ten
 * people of one act, and B, with thirty acts, three of them P's, P can change with three of W; but W would then have
 * eight people and be joined. As W is told by itself, P is of B.
 */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
export function nobodySingledOut(tellings: readonly Telling[]): boolean {
  if (!tellings.every((one, at) => tellings.slice(at + 1).every((other) => joinedAgree(one, other)))) return false;
  if (!tellings.every(joinedHides)) return false;

  const acts = [...new Map(tellings.flatMap(({ acts: all }) => [...all])).keys()].map((act) => {
    const there = tellings.map((one) => one.acts.get(act));
    const values = there.map((one) => (one === undefined ? "" : keyOf(one.is)));
    const known = [...new Set(values.filter((one) => one !== ""))];
    return {
      // The person as the first telling has them, which is the one asked about.
      act: there.find((one) => one !== undefined) as Act,
      joined: there.some((one, at) => one !== undefined && tellings[at]?.joined.has(keyOf(one.is))),
      of: there.map((one) => one?.counts ?? "").join(" "),
      // One whose value never changed stands with all of that value, also in a telling that doesn't count the act.
      values: known.length === 1 ? values.map(() => known[0] as string) : values,
    };
  });
  const inTelling = (of: string, at: number): boolean => of.split(" ")[at] !== "";
  const together = groupedBy(
    acts.filter(({ joined }) => joined),
    ({ of }) => of,
  );
  const tables = [
    ...groupedBy(
      acts.filter(({ joined }) => !joined),
      ({ values }) => JSON.stringify(values),
    ),
  ]
    .sort(([one], [other]) => (one < other ? -1 : 1))
    .map(([, all]) => ({ values: all[0]?.values ?? [], classes: groupedBy(all, ({ of }) => of) }));
  const cells = [together, ...tables.map(({ classes }) => classes)].flatMap((classes) => [...classes.values()]);
  if (cells.some((cell) => peopleOf(cell.map(({ act }) => act)) < TEN)) return false;

  const rows = tables.map(
    ({ values, classes }): Row => ({ values, acts: new Map([...classes].map(([of, all]) => [of, all.length])) }),
  );
  const everybody = [...groupedBy(acts, ({ act }) => act.person).values()]
    .map((all): Has => [...groupedBy(all, ({ of }) => of)].map(([of, some]) => [of, some.length] as const).sort())
    .map((has) => ({ has, text: JSON.stringify(has) }))
    .sort((one, other) => actsIn(other.has) - actsIn(one.has) || (one.text < other.text ? -1 : 1));
  const several = everybody.map(({ has }) => has).filter((has) => actsIn(has) > 1);
  if (!allPlaced(rows, several)) return false;

  const joinedStated = ({ joined }: Telling): boolean => [...joined.keys()].some(isStated);
  return [...new Map(everybody.map(({ has, text }) => [text, has])).values()].every((has) => {
    const may = rows.filter((row) => allPlaced(rows, several, { has, row }));
    return tellings.every((one, at) => {
      const counted = has.filter(([of]) => inTelling(of, at));
      const canBeJoined = (of: string): boolean => together.has(of) && joinedStated(one);
      const noneStated = ([of]: Has[number]): boolean =>
        !canBeJoined(of) && !rows.some(({ values, acts: many }) => many.has(of) && isStated(values[at] ?? ""));
      if (counted.length === 0 || counted.some(noneStated)) return true;
      const values = new Set(may.map((row) => row.values[at] ?? "").filter(isStated));
      return values.size + (actsIn(has) === 1 && counted.some(([of]) => canBeJoined(of)) ? 1 : 0) > 1;
    });
  });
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
