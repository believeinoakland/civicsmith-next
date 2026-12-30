// Whether two acts, as they are told, are one; and whether what is told of one fits another too.
import type { ActNamed, Numbered, ThingNamed } from "../contract.ts";

/** The kinds that happen once to a contract, which is paid or voted on many times; and out of one fund many contracts are
 *  awarded in an evening. An adoption isn't among them: an ordinance is adopted once, but several that amend it are adopted
 *  in one evening, and what an adoption concerned doesn't say whether it was adopted or amended. */
const ONCE: ReadonlySet<string | null> = new Set(["award", "renewal", "termination", "expiry"]);
const isOfContract = ({ scheme }: Numbered): boolean => scheme.split("/")[1] === "contract";

const isIn = (all: readonly Numbered[], one: Numbered): boolean =>
  all.some(({ scheme, value }) => scheme === one.scheme && value === one.value);
const shareOne = (first: readonly Numbered[], second: readonly Numbered[]): boolean =>
  first.some((one) => isIn(second, one));
/** Whether one scheme gives the two other numbers and none in common. */
function areNumberedApart(first: readonly Numbered[], second: readonly Numbered[]): boolean {
  const both = new Set(first.map(({ scheme }) => scheme).filter((one) => second.some(({ scheme }) => scheme === one)));
  return [...both].some(
    (scheme) =>
      !shareOne(
        first.filter((one) => one.scheme === scheme),
        second,
      ),
  );
}
const numbersOf = (all: readonly ThingNamed[]): readonly Numbered[] => all.flatMap(({ numbers }) => numbers);
/** Whether each of the one is of the other by a number, and none of the two is left. */
const areAlikeByNumber = (first: readonly ThingNamed[], second: readonly ThingNamed[]): boolean =>
  first.length > 0 &&
  first.length === second.length &&
  first.every(({ numbers }) => second.filter((one) => shareOne(numbers, one.numbers)).length === 1) &&
  second.every(({ numbers }) => first.filter((one) => shareOne(numbers, one.numbers)).length === 1);

/** The one day that a when settles, `null` for a stretch or none. */
const dayOf = (days: ActNamed["days"]): string | null =>
  days !== null && days.first === days.last ? days.first : null;

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export function isSameAct(first: ActNamed, second: ActNamed): boolean {
  // One vote may be judged of two offices, each by its own duty.
  if (!shareOne(first.office.numbers, second.office.numbers)) return false;
  if (shareOne(first.rows, second.rows)) return true;
  if (!first.settles || !second.settles) return false;
  const day = dayOf(first.days);
  if (!ONCE.has(first.kind) || first.kind !== second.kind) return false;
  if (day === null || day !== dayOf(second.days)) return false;
  if (!areAlikeByNumber(first.concerned, second.concerned)) return false;
  if (!shareOne(numbersOf(first.concerned).filter(isOfContract), numbersOf(second.concerned))) return false;
  return !differs(first, second);
}
/** Whether a detail beside those that settle it tells the two apart. */
function differs(first: ActNamed, second: ActNamed): boolean {
  if (areNumberedApart(first.rows, second.rows)) return true;
  if (areNumberedApart(numbersOf(first.parties), numbersOf(second.parties))) return true;
  const [its, other] = [first.within, second.within];
  if (its === null || other === null || its.kind !== other.kind) return false;
  if (shareOne(its.rows, other.rows)) return false;
  const [day, another] = [dayOf(its.days), dayOf(other.days)];
  return areNumberedApart(its.rows, other.rows) || (day !== null && another !== null && day !== another);
}

const spelled = (name: string): string => name.normalize("NFKC").replace(/\s+/gu, " ").trim().toLowerCase();
/** Whether what is told is that it was a person (`ThingNamed`). */
const isPerson = ({ name, numbers }: ThingNamed): boolean => name === null && numbers.length === 0;
/** Whether one thing as it is told would be told of another: the same name, and every number told; or a person each. */
const fitsThing = (told: ThingNamed, held: ThingNamed): boolean =>
  (!isPerson(told) || isPerson(held)) &&
  (told.name === null || (held.name !== null && spelled(told.name) === spelled(held.name))) &&
  told.numbers.every((one) => isIn(held.numbers, one));
const meet = (first: ActNamed["days"], second: ActNamed["days"]): boolean =>
  first === null || (second !== null && first.first <= second.last && second.first <= first.last);

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function fitsToo(told: ActNamed, held: ActNamed): boolean {
  if (told.kind !== null && told.kind !== held.kind) return false;
  if (!meet(told.days, held.days) || !told.rows.every((one) => isIn(held.rows, one))) return false;
  const [its, other] = [told.within, held.within];
  if (its !== null) {
    if (other === null || !meet(its.days, other.days)) return false;
    // One whose kind isn't told may be of any.
    if (its.kind !== null && its.kind !== other.kind) return false;
    if (!its.rows.every((one) => isIn(other.rows, one))) return false;
  }
  return (["concerned", "parties"] as const).every((part) =>
    told[part].every((one) => held[part].some((another) => fitsThing(one, another))),
  );
}
