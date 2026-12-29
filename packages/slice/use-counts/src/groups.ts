// How the values of a column of people are told outside the team, so that no number of theirs from one to nine can be
// worked out. The steps are public, so a reader may reason back from what was joined, too.
import type * as C from "../contract.ts";
import { byText, keyOf } from "./values.ts";

type Row = C.GroupNumbers & { readonly all: number };
const sum = (numbers: readonly number[]): number => numbers.reduce((all, one) => all + one, 0);
const stated = ({ is }: C.GroupNumbers): boolean => "value" in is;

/**
 * Whether no number of a joined value can be worked out, judged by what is told alone: how many of those joined have
 * fewer than ten acts and how many have ten or more, the numbers of all of them, each none or ten and more, and the
 * number of acts of the smallest value told by itself.
 *
 * The proof. A number can't be worked out if, among all the sets of values of which these steps tell the very same, it
 * is one thing in one set and another in another. Such sets are found here for each number of each joined value, and for
 * the whole of each with fewer than ten, in one of three ways. J is all the acts joined, F how many of these values have
 * fewer than ten, M the others. As what is told by itself is the same in each, it is enough to say what is joined.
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
 */
function hidden(few: number, many: number, sums: readonly number[], nextAll: number): boolean {
  const all = sum(sums);
  if (many === 0) return few < all && all < 9 * few;
  if (many === 1) return few > 0 && Math.max(few, all - nextAll + 1) <= Math.min(8, all - 11);
  const largest = Math.max(...sums);
  return all - largest > many && largest > 9 * many + few;
}

/** Whether what would be told keeps the rule: `joined` told together, and `alone`, from the smallest, by themselves. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
function keeps(joined: readonly Row[], alone: readonly Row[], kinds: readonly number[]): boolean {
  const sums = kinds.map((at) => sum(joined.map(({ of }) => of[at] ?? 0)));
  // How many places are told in which an act of this number, whose value is stated, can lie.
  const places = (at: number): number =>
    alone.filter((row) => stated(row) && (row.of[at] ?? 0) > 0).length +
    ((sums[at] ?? 0) > 0 && joined.some(stated) ? 1 : 0);
  if (kinds.some((at) => places(at) === 1)) return false;
  if (joined.length === 0) return true;
  const next = alone.find(({ all }) => all > 0);
  if (next === undefined || sums.some((one) => one > 0 && one < 10)) return false;
  const few = joined.filter(({ all }) => all < 10).length;
  return hidden(few, joined.length - few, sums, next.all);
}

const wellFormed = (values: readonly C.GroupNumbers[]): boolean =>
  new Set(values.map(({ is }) => keyOf(is))).size === values.length &&
  values.every(
    ({ of }) => of.length === values[0]?.of.length && of.every((one) => Number.isSafeInteger(one) && one >= 0),
  );

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export const groupsOutside: typeof C.groupsOutside = (values, people) => {
  if (!wellFormed(values)) return { ok: false, code: "count_malformed" };
  const kinds = (values[0]?.of ?? []).map((_, at) => at);
  const rows: readonly Row[] = values.map((one) => ({ ...one, all: sum(one.of) })).sort(byText);
  const notGiven = { ok: true, told: { notGiven: "tells_of_one" } } as const;
  if (sum(rows.map(({ all }) => all)) !== people) return notGiven;
  const small = ({ of }: Row): boolean => of.some((one) => one > 0 && one < 10);
  const joined = rows.filter(small);
  // The sort is stable, so of two alike the first by its text is joined first. A value of no act hides nothing.
  const alone = rows.filter((row) => !small(row)).sort((one, other) => one.all - other.all);
  while (!keeps(joined, alone, kinds)) {
    const at = alone.findIndex(({ all }) => all > 0);
    if (at < 0) return notGiven;
    joined.push(...alone.splice(at, 1));
  }
  const groups = alone.sort(byText).map(({ is, of }) => ({ is, of }));
  if (joined.length === 0) return { ok: true, told: { groups, joined: null } };
  const marked = joined.sort(byText).map(({ is, all }) => ({ is, fewerThanTen: all < 10 }));
  const of = kinds.map((at) => sum(joined.map((row) => row.of[at] ?? 0)));
  return { ok: true, told: { groups, joined: { values: marked, of } } };
};
