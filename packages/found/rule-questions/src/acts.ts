// Whether two acts, as they are told, are one; and whether what is told of one fits another too.
import type { ActNamed, Numbered, ThingNamed } from "../contract.ts";

/** The kinds that happen once to a thing, each with the space of the numbers that such a thing has: one contract is
 *  awarded once, and paid or voted on many times; and out of one fund many contracts are awarded in an evening. */
const ONCE: ReadonlyMap<string, string> = new Map([
  ["award", "contract"],
  ["renewal", "contract"],
  ["termination", "contract"],
  ["expiry", "contract"],
  ["adoption", "enactment"],
  ["enactment", "enactment"],
]);
const spaceOf = ({ scheme }: Numbered): string | undefined => scheme.split("/")[1];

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
  const space = first.kind === null || first.kind !== second.kind ? undefined : ONCE.get(first.kind);
  if (space === undefined || day === null || day !== dayOf(second.days)) return false;
  if (!areAlikeByNumber(first.concerned, second.concerned)) return false;
  const its = numbersOf(first.concerned).filter((one) => spaceOf(one) === space);
  if (!shareOne(its, numbersOf(second.concerned))) return false;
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
/** Whether one thing as it is told would be told of another: the same name, and every number told. */
const fitsThing = (told: ThingNamed, held: ThingNamed): boolean =>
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
    if (other === null || its.kind !== other.kind || !meet(its.days, other.days)) return false;
    if (!its.rows.every((one) => isIn(other.rows, one))) return false;
  }
  return (["concerned", "parties"] as const).every((part) =>
    told[part].every((one) => held[part].some((another) => fitsThing(one, another))),
  );
}
