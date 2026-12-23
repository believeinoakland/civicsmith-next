// Which projects hold a side: those that draw on what states or rests on it, whose own conclusion it is, or to which
// what it is of is limited; and where it lies in the work of each. Nothing here applies a call's sight but `liesAt`.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type { LiesAt, Side } from "../contract.ts";
import { PLACES_MOST } from "./limits.ts";
import { passageSide, questionIn } from "./sides.ts";
import type { Eyes } from "./sight.ts";
import { HELD_LEG } from "./tables.ts";

type Resting = { readonly question: QuestionId; readonly leg: LegKey | null };

/** The questions that state a side, or have a leg on it in their live basis or an accepted version, each leg once. */
export function restingOn(whole: Eyes, side: Side): readonly Resting[] {
  const own = questionIn(side);
  if (own !== null) return [{ question: own, leg: null }];
  const { state } = whole;
  const legs = (kind: string, target: string, place: string | null): readonly Resting[] =>
    state
      .rows(
        sql`SELECT DISTINCT question, leg, place FROM ${HELD_LEG} WHERE kind = ${kind} AND target = ${target} AND (${place} IS NULL OR place = ${place} OR place = '') ORDER BY question, leg`,
      )
      .filter((row) => {
        if (kind !== "content") return true;
        return whole.isWithin(passageSide(target, String(row.place)), side);
      })
      .map((row) => ({ question: String(row.question) as QuestionId, leg: String(row.leg) as LegKey }));
  if ("rule" in side) return legs("standard", side.rule.norm, side.rule.portion);
  const document = whole.documentOf(side);
  return document === null ? [] : legs("content", document, null);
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
