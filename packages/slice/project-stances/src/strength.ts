// A question as the project reads it: the facts that `slice/question-reading` resolves, the project's own lens applied to
// them, and the one arithmetic of `slice/basis` over both.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AppliedStatement,
  type Axis,
  againstBar,
  type ChainFacts,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
  type LegFacts,
  type Strength,
  supportOf,
} from "@civicsmith/slice-basis";
import { axesRead, type Chain, type StrengthShown } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type Reader, thingsNamed } from "./reader.ts";
import { type Stance, versionTold } from "./stance-table.ts";
import { accept, must, refuse } from "./values.ts";

type AppliedAct = Stance["applied"][number];
/** The statements applied, as they are told, but for those kept from the reader. */
export const appliedShown = (reader: Reader, acts: readonly AppliedAct[]): readonly C.AppliedInProject[] =>
  acts.flatMap((act) => {
    const { statement, effect, leg, fingerprint, by, at } = act;
    return effect === null || fingerprint === null || reader.keeps(act) !== null
      ? []
      : [{ statement, effect, leg, fingerprint, by, at }];
  });

/** The facts of a chain with every statement that the project applied to a leg, on each question of it that the project
 *  draws on and not on the one asked for alone. The team's own, which the facts have already, stay beside them. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
function factsUnder(stances: readonly Stance[], { facts, findings }: Chain): ChainFacts {
  const own = new Map(stances.map(({ question, applied }) => [question as string, applied]));
  return new Map(
    [...facts].map(([key, legs]): readonly [string, readonly LegFacts[]] => {
      const applied = own.get(key) ?? [];
      const keys = findings.get(key)?.legs ?? [];
      if (applied.length === 0) return [key, legs];
      return [
        key,
        legs.map((leg, place) => {
          const here = applied.flatMap(({ leg: on, statement, effect }): readonly AppliedStatement[] =>
            effect !== null && on !== null && on === keys[place]?.leg
              ? [{ statement: statement.statement, effect }]
              : [],
          );
          return here.length === 0 ? leg : { ...leg, applied: [...leg.applied, ...here] };
        }),
      ];
    }),
  );
}
const graded = (facts: ChainFacts, question: string): Strength =>
  must(gradeFinding(GRADING_VERSION, facts, question), "a reading of a question's strength");

const UNREAD: FrozenStrength = Object.freeze({
  capture: { state: "undetermined", letter: null },
  connection: { state: "undetermined", letter: null },
  testimony: { state: "undetermined", letter: null },
});

/** A question as the project reads it: on the version its stance stands on, or on the live basis. A version that was
 *  expunged can't be read, and is never read as another: every axis is then undetermined. A statement on the claim
 *  lowers no letter, since a strength is the legs' alone. The letters are the same for every reader; the legs counted
 *  are those the reader may see. */
// canon:xndp3h — Strength is derived, never stated
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export async function readingUnder(
  reader: Reader,
  question: Id<string>,
  stance: Stance | null,
): Promise<C.ProjectReading> {
  const version = stance?.stands ? versionTold(stance.stands).version : null;
  const read = await reader.chain(question, version);
  const chain = read.ok ? read.value : null;
  const worth = chain === null ? null : graded(factsUnder(reader.stances(), chain), question);
  const strength = worth === null ? UNREAD : freezeStrength(worth);
  const legs = chain?.findings.get(question)?.legs ?? [];
  const facts = chain?.facts.get(question) ?? [];
  const isShown = legs.map(({ seen, target }) => seen && !reader.tellsOf(target));
  const counts = (role: LegFacts["role"]): number => facts.filter((leg, i) => isShown[i] && leg.role === role).length;
  // canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
  const support = worth === null ? ({ state: "undetermined", legs: [] } as const) : supportOf(worth);
  const held = stance?.applied ?? [];
  const isCounted = ({ leg }: AppliedAct): boolean => leg === null || legs.some((one) => one.leg === leg);
  const applied = appliedShown(reader, held.filter(isCounted));
  const idle = appliedShown(
    reader,
    held.filter((one) => !isCounted(one)),
  );
  return {
    version,
    strength,
    against: againstBar(reader.bar(), strength),
    support: { state: support.state, legs: support.legs.flatMap((i) => (isShown[i] ? (legs[i]?.leg ?? []) : [])) },
    supports: counts("supports"),
    cutsAgainst: counts("cuts_against"),
    applied,
    idle,
    withheld:
      applied.length + idle.length < held.length ||
      (chain !== null &&
        (!chain.seen ||
          [...chain.findings.values()].some((one) => one.legs.some(({ target }) => reader.tellsOf(target))))),
    whole: chain?.whole === true,
    removed: await reader.removed(question, version),
  };
}

/** What sets each axis of that reading, and what each leg carries there, of the legs the reader may be told of; `null`
 *  where the version can't be read. */
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
export async function axesUnder(
  reader: Reader,
  question: Id<string>,
  { stands }: Stance,
): Promise<StrengthShown["axes"] | null> {
  const read = await reader.chain(question, stands === null ? null : versionTold(stands).version);
  if (!read.ok) return null;
  const findings = new Map(
    [...read.value.findings].map(([id, one]) => [
      id,
      { ...one, legs: one.legs.map((leg) => ({ ...leg, seen: leg.seen && !reader.tellsOf(leg.target) })) },
    ]),
  );
  return axesRead({ ...read.value, facts: factsUnder(reader.stances(), read.value), findings }, question);
}

const LETTERS = "ABCD";
/** What the leg names that an effect is to fall on, nothing for the claim (`null`); or refuses one that would raise the
 *  letter which that leg, or the claim, has on its axis with none of the statements on it counted, and a leg that isn't
 *  in the basis the project reads, or that the caller may not see. */
export async function judgeEffect(
  reader: Reader,
  stance: Stance,
  leg: string | null,
  effect: AppliedStatement["effect"],
): Promise<Outcome<readonly Id<string>[], "leg_unknown" | "effect_malformed">> {
  const { question, stands } = stance;
  const read = await reader.chain(question, stands === null ? null : versionTold(stands).version);
  if (!read.ok) return leg === null ? accept([]) : refuse("leg_unknown");
  const chain = read.value;
  const legs = chain.findings.get(question)?.legs ?? [];
  const place = legs.findIndex((one) => one.leg === leg && one.seen);
  if (leg !== null && place < 0) return refuse("leg_unknown");
  const target = leg === null ? undefined : legs[place]?.target;
  const names = target === undefined ? [] : thingsNamed(target);
  if (effect.did !== "lowered") return accept(names);
  const facts = new Map(factsUnder(reader.stances(), chain));
  if (leg !== null)
    facts.set(
      question,
      (facts.get(question) ?? []).map((one, i) => (i === place ? { ...one, applied: [] } : one)),
    );
  const letter = letterAt(graded(facts, question), effect.axis, leg === null ? null : place);
  return letter !== null && LETTERS.indexOf(effect.to) < LETTERS.indexOf(letter)
    ? refuse("effect_malformed")
    : accept(names);
}
function letterAt(strength: Strength, axis: Axis, place: number | null): string | null {
  const read = strength.axes[axis];
  if (place === null) return read.letter;
  const leg = read.legs.find((one) => one.leg === place);
  return leg?.state === "counted" ? leg.letter : null;
}
