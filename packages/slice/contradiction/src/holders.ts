// Which projects hold a side: those that draw on what states or rests on it, whose own conclusion it is, or to which
// what it is of is limited; and where it lies in the work of each. Nothing here applies a call's sight but `liesAt`.
import type { Id } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type { LiesAt, Side } from "../contract.ts";
import { PLACES_MOST } from "./limits.ts";
import { passageSide, questionIn } from "./sides.ts";
import type { Eyes } from "./sight.ts";

type Resting = { readonly question: QuestionId; readonly leg: LegKey | null };

/** The questions that state a side, or have a leg on it in their live basis or an accepted version, each leg once. A
 *  hunch rests on nothing. Which questions depend on a document or a norm the record says, and what of it each names
 *  its own bases: no table here copies either. */
export function restingOn(whole: Eyes, side: Side): readonly Resting[] {
  const own = questionIn(side);
  if (own !== null) return [{ question: own, leg: null }];
  const target = "rule" in side ? (side.rule.norm as string as Id<string>) : whole.documentOf(side);
  if (target === null) return [];
  const isOn = (named: LegTarget): boolean => {
    if ("rule" in side)
      return (
        named.kind === "standard" &&
        named.norm === side.rule.norm &&
        (named.portion === null || named.portion === side.rule.portion)
      );
    if (named.kind !== "content" || named.document !== target) return false;
    return whole.isWithin(passageSide(named.document, named.address), side);
  };
  return whole.dependents(target).flatMap((question) => {
    const legs = whole
      .bases(question)
      .flatMap((basis) => basis.legs.filter(({ hunch, target: named }) => !hunch && isOn(named)));
    return [...new Set(legs.map(({ leg }) => leg))].sort().map((leg) => ({ question, leg }));
  });
}

export type Holder = {
  readonly project: Id<string>;
  /** That it only rests on what others may see: neither its own conclusion nor limited to it. */
  readonly restsOnly: boolean;
};
/** Every project that holds a side, hidden ones included. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export function holdersOf(whole: Eyes, side: Side): readonly Holder[] {
  const own = new Set<string>(whole.limitedTo(side) ?? []);
  // A conclusion is its project's alone: another that draws on the question doesn't rest on it.
  const drawing =
    "conclusion" in side
      ? []
      : restingOn(whole, side).flatMap(({ question }) => whole.drawings(question).map(({ project }) => project));
  return [...new Set<string>([...own, ...drawing])]
    .sort()
    .map((project) => ({ project: project as Id<string>, restsOnly: !own.has(project) }));
}

/** Where a side lies in a project's work, as the call may see it, and whether in more places than are answered. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export function liesAt(
  eyes: Eyes,
  whole: Eyes,
  side: Side,
  project: string,
): { readonly liesAt: readonly LiesAt[]; readonly liesElsewhere: boolean } {
  const places = restingOn(whole, side).filter(
    ({ question }) =>
      eyes.thing(question) &&
      ("conclusion" in side || whole.drawings(question).some((drawing) => drawing.project === project)),
  );
  return { liesAt: places.slice(0, PLACES_MOST), liesElsewhere: places.length > PLACES_MOST };
}

/** What both sides of a pair are held by, each project once, by id: the order of the sides follows ids drawn at random. */
export function holdersOfBoth(whole: Eyes, a: Side, b: Side): readonly Holder[] {
  const held = new Map<string, Holder>();
  for (const one of [...holdersOf(whole, a), ...holdersOf(whole, b)]) {
    const before = held.get(one.project);
    held.set(one.project, before === undefined || before.restsOnly ? one : before);
  }
  return [...held.values()].sort((one, other) => (one.project < other.project ? -1 : 1));
}

/** Whether not every member may see both sides, so that some project may be kept from one. */
export const isKeptFromSome = (whole: Eyes, a: Side, b: Side): boolean =>
  whole.limitedTo(a) !== null || whole.limitedTo(b) !== null;
