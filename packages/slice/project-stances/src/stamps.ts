// The stamp of what a member was shown to look at again: the names of it, which tell nothing of what was withheld.
import type * as C from "../contract.ts";

const BEGINS = "look";
export const stampOf = (names: readonly string[]): C.LookStamp =>
  [BEGINS, ...names.toSorted()].join(".") as C.LookStamp;
/** The names in a stamp; none in what is no stamp, or where a member was shown nothing. */
export const namesIn = (stamp: string | null): ReadonlySet<string> => {
  const [begins, ...names] = (stamp ?? "").split(".");
  return new Set(begins === BEGINS ? names : []);
};
/** Whether a member who looks again was shown everything that they would be shown now, by the stamp of each. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const isAllShown = (now: C.LookStamp, given: string): boolean => {
  const shown = namesIn(given);
  return [...namesIn(now)].every((name) => shown.has(name));
};
