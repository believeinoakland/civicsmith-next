// How one act counts, and the count over all of them and by each column.
import { type OutcomeKind, samePart } from "@civicsmith/found-rule-questions";
import type * as C from "../contract.ts";
import { besideEarlier } from "./beside.ts";
import { groupsOutside } from "./groups.ts";
import { byText, keyOf } from "./values.ts";

const COUNTS: Readonly<Record<OutcomeKind, C.ActCounts>> = Object.freeze({
  followed: "followed",
  not_followed: "not_followed",
  asked_nothing: "asked_nothing",
  undetermined: "not_told",
  no_measure: "not_told",
});
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const countsAs: typeof C.countsAs = (outcome, of) =>
  outcome === null || !samePart(outcome.part, of) ? "not_told" : COUNTS[outcome.reads];

/** The place of each number, in the order of `Tally`. */
const PLACES: Readonly<Record<C.ActCounts, number>> = Object.freeze({
  followed: 0,
  not_followed: 1,
  asked_nothing: 2,
  not_told: 3,
});
type Numbers = readonly number[];
const tally = ([followed = 0, notFollowed = 0, askedNothing = 0, notTold = 0]: Numbers): C.Tally => ({
  followed,
  notFollowed,
  askedNothing,
  notTold,
});
function numbersOf(acts: readonly C.ActCounted[]): Numbers {
  const of = [0, 0, 0, 0];
  for (const { counts } of acts) of[PLACES[counts]] = (of[PLACES[counts]] ?? 0) + 1;
  return of;
}

function groupsBy(acts: readonly C.ActCounted[], at: number): readonly C.GroupNumbers[] {
  const groups = new Map<string, { readonly is: C.SharedValue; readonly acts: C.ActCounted[] }>();
  for (const act of acts) {
    const is = act.values[at]?.is ?? { none: "not_told" };
    const group = groups.get(keyOf(is));
    if (group === undefined) groups.set(keyOf(is), { is, acts: [act] });
    else group.acts.push(act);
  }
  return [...groups.values()].map((group) => ({ is: group.is, of: numbersOf(group.acts) })).sort(byText);
}

const tallied = (groups: readonly C.GroupNumbers[]) => groups.map(({ is, of }) => ({ is, of: tally(of) }));

/** What a column of people tells outside the team, before it is asked whether another is told. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
function toldOutside(acts: readonly C.ActCounted[], at: number, earlier: readonly C.EarlierNumbers[]) {
  const mine = acts.map(({ act, counts, values }) => {
    const { is, person } = values[at] ?? { is: { none: "not_told" } as const, person: null };
    return { act, counts: PLACES[counts], is, person };
  });
  const answer = groupsOutside(mine, 4);
  const told: C.GroupsTold = answer.ok ? answer.told : { notGiven: "tells_of_one" };
  return { told, beside: besideEarlier({ acts: mine, told }, earlier) };
}

// canon:2gfktb — The same recipe over the same inputs gives the same result
export const countUse: typeof C.countUse = (acts, columns, outside) => {
  if (
    acts.some((act) => act.values.length !== columns.length) ||
    new Set(acts.map((act) => act.act)).size !== acts.length ||
    new Set(columns.map((one) => one.column)).size !== columns.length
  )
    return { ok: false, code: "count_malformed" };
  let another = false;
  const keptBack: C.SharedColumn[] = [];
  const shared = columns.flatMap(({ column, called, ofPeople, earlier }, at): readonly C.SharedCounted[] => {
    const is = { column, called, ofPeople };
    if (!outside || !ofPeople)
      return [{ ...is, before: [], groups: tallied(groupsBy(acts, at)), joined: null, personUnknown: null }];
    const { told, beside } = toldOutside(acts, at, earlier);
    const { before } = beside;
    // It is said of every further one, whether it could have been told or not, since that could tell of a person.
    if (another) return [{ ...is, before, notGiven: "another_told" }];
    if ("notGiven" in told || !beside.told) {
      if (before.length > 0) return [{ ...is, before, notGiven: "beside_public" }];
      keptBack.push(is);
      return [];
    }
    another = told.groups.length > 0;
    const joined = told.joined === null ? null : { values: told.joined.values, of: tally(told.joined.of) };
    const personUnknown = told.personUnknown && tally(told.personUnknown);
    return [{ ...is, before, groups: tallied(told.groups), joined, personUnknown }];
  });
  const all = tally(numbersOf(acts));
  return { ok: true, counted: { all, uneven: all.followed > 0 && all.notFollowed > 0, shared }, keptBack };
};
