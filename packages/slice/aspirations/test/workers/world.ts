// The world of this package's tests: what it rests on, `slice/understanding` among it, started by hand here since no
// starter has it; and itself over that.
import { standsOutside } from "@civicsmith/kernel-passages";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import {
  HYPOTHESIS_WORK,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
} from "@civicsmith/slice-understanding";
import { MONEY_SUMS_PACKAGE, startMoneySums } from "@civicsmith/substrate-money-sums";
import { PATTERNS_PACKAGE, startPatterns } from "@civicsmith/substrate-patterns";
import { knownBy } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type ArgsOf,
  actor,
  world as begin,
  type Given,
  starter,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import { withholdingOf } from "@civicsmith/world/intake-capture";
import { dimensionOf } from "@civicsmith/world/kernel-dimension";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { interestChecksOf } from "@civicsmith/world/substrate-interest-checks";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { traverseOf } from "@civicsmith/world/substrate-traverse";
import { ASPIRATIONS_PACKAGE, declareAspiration, declareGoal, startAspirations } from "../../contract.ts";

/** What every package started here is given alike: its own holds, authority's readers and the rest of the world's. */
const given = (w: World, declaration: PackageDeclaration) => {
  const own = w.holds(declaration);
  return {
    ...w.authority,
    store: own.store,
    ops: own.ops,
    scheduler: own.scheduler,
    record: own.record(),
    jurisdiction: w.jurisdiction,
    demandKinds: w.demandKinds,
    clock: w.clock,
    randomness: w.randomness,
    whole: w.whole,
  };
};

const stepsOf = starter("slice-steps", (w) => {
  const own = w.holds(STEPS_PACKAGE);
  return value(
    startSteps({
      ...given(w, STEPS_PACKAGE),
      work: own.work([STEP_WORK]),
      items: own.items(STEPS_ITEMS),
      inquiries: inquiriesOf(w),
      looks: looksOf(w),
      contents: contentsOf(w),
      entities: entitiesOf(w),
    }),
  );
});
const moneySumsOf = starter("substrate-money-sums", (w) =>
  value(
    startMoneySums({
      ...given(w, MONEY_SUMS_PACKAGE),
      money: moneyOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      traverse: traverseOf(w),
      fiscalYear: () => null,
    }),
  ),
);
const patternsOf = starter("substrate-patterns", (w) =>
  value(startPatterns({ ...given(w, PATTERNS_PACKAGE), time: timeOf(w), obligations: obligationsOf(w) })),
);
export const understandingOf = starter("slice-understanding", (w) => {
  const own = w.holds(UNDERSTANDING_PACKAGE);
  return value(
    startUnderstanding({
      ...given(w, UNDERSTANDING_PACKAGE),
      work: own.work([HYPOTHESIS_WORK]),
      items: own.items(UNDERSTANDING_ITEMS),
      dimension: dimensionOf(w, UNDERSTANDING_PACKAGE),
      opener: openerOf(w, UNDERSTANDING_PACKAGE.name),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      steps: stepsOf(w),
      contents: contentsOf(w),
      withholding: withholdingOf(w),
      entities: entitiesOf(w),
      money: moneyOf(w),
      moneySums: moneySumsOf(w),
      checks: interestChecksOf(w),
      patterns: patternsOf(w),
      obligations: obligationsOf(w),
      knewEvent: (ctx, event, at) => knownBy(timeOf(w), ctx, event, at).length > 0,
      stands: standsOutside(w.reader, {}),
    }),
  );
});
export const aspiringOf = starter("slice-aspirations", (w) =>
  value(
    startAspirations({
      ...given(w, ASPIRATIONS_PACKAGE),
      custody: () => ({
        administrators: [...w.here.members].flatMap(([name, one]) => (one.administers ? [actor(name)] : [])),
        founder: null,
      }),
      understanding: understandingOf(w),
      inquiries: inquiriesOf(w),
      entities: entitiesOf(w),
      calendar: calendarOf(w),
    }),
  ),
);

export function world(state: DurableObjectState, env: CasesEnv, of: Given = {}) {
  const w = begin(state, env, of);
  aspiringOf(w);
  return w;
}

// ---- what a test does before what it is about ----

/** Words as a member gives them, no machine's draft. */
export const say = (words: string) => ({ words, drafted: null });

type Declared = Partial<ArgsOf<typeof declareAspiration>>;
/** Has a member declare an aspiration, and answers it. */
export const aspired = async (
  w: World,
  scope: ArgsOf<typeof declareAspiration>["scope"],
  words: string,
  over: Declared = {},
  who: Who = "ann",
) =>
  (
    await w.done(who, declareAspiration, {
      scope,
      statement: say(words),
      entities: [],
      progressions: [],
      acknowledged: [],
      ...over,
    })
  ).aspiration;
/** Has a member declare a goal, and answers it. */
export const aimed = async (w: World, words: string, under: string | null = null, who: Who = "ann") =>
  (
    await w.done(who, declareGoal, {
      statement: say(words),
      bounds: say("Until the council votes."),
      under,
      acknowledged: [],
    })
  ).goal;
