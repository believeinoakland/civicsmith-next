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
} from "@civicsmith/slice-basis";
import type { Chain } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import type { Reader } from "./reader.ts";
import { type Stance, versionTold } from "./stance-table.ts";
import { accept, must, refuse } from "./values.ts";

type AppliedAct = Stance["applied"][number];
/** A statement applied, as it is told, but for one that would tell the reader of a source. */
export const appliedShown = (reader: Reader, acts: readonly AppliedAct[]): readonly C.AppliedInProject[] =>
  acts.flatMap(({ act, statement, effect, leg, fingerprint, by, at }) =>
    effect === null || fingerprint === null || reader.eyes.tells(act)
      ? []
      : [{ statement, effect, leg, fingerprint, by, at }],
  );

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
  const strength = chain === null ? UNREAD : freezeStrength(graded(factsUnder(reader.stances(), chain), question));
  const legs = chain?.findings.get(question)?.legs ?? [];
  const facts = chain?.facts.get(question) ?? [];
  const isShown = legs.map(({ seen, target }) => seen && !reader.tellsOf(target));
  const counts = (role: LegFacts["role"]): number => facts.filter((leg, i) => isShown[i] && leg.role === role).length;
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
  };
}

const LETTERS = "ABCD";
/** Whether an effect would raise the letter that a leg, or the claim (`null`), has on its axis with none of the
 *  statements on it counted; or that there is no such leg which the caller may see, in the basis the project reads. */
export async function judgeEffect(
  reader: Reader,
  stance: Stance,
  leg: string | null,
  effect: AppliedStatement["effect"],
): Promise<Outcome<true, "leg_unknown" | "effect_malformed">> {
  const { question, stands } = stance;
  const read = await reader.chain(question, stands === null ? null : versionTold(stands).version);
  if (!read.ok) return leg === null ? accept(true) : refuse("leg_unknown");
  const chain = read.value;
  const legs = chain.findings.get(question)?.legs ?? [];
  const place = legs.findIndex((one) => one.leg === leg && one.seen);
  if (leg !== null && place < 0) return refuse("leg_unknown");
  if (effect.did !== "lowered") return accept(true);
  const facts = new Map(factsUnder(reader.stances(), chain));
  if (leg !== null)
    facts.set(
      question,
      (facts.get(question) ?? []).map((one, i) => (i === place ? { ...one, applied: [] } : one)),
    );
  const letter = letterAt(graded(facts, question), effect.axis, leg === null ? null : place);
  return letter !== null && LETTERS.indexOf(effect.to) < LETTERS.indexOf(letter)
    ? refuse("effect_malformed")
    : accept(true);
}
function letterAt(strength: Strength, axis: Axis, place: number | null): string | null {
  const read = strength.axes[axis];
  if (place === null) return read.letter;
  const leg = read.legs.find((one) => one.leg === place);
  return leg?.state === "counted" ? leg.letter : null;
}
