// The world of this package's tests: what it rests on, started by the shared starters where there is one; and itself
// over it. Beside the real packages it holds rows of a kind of its own, which a test limits and removes at will: how the
// owner of a row answers for it is all that this package knows of one.
import { declareIdKind, type Id } from "@civicsmith/kernel-grammar";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import { heldAndVisible, registerRowKind } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import { calculationsOutside } from "@civicsmith/substrate-analysis";
import { factsOutside } from "@civicsmith/substrate-money";
import { MONEY_SUMS_PACKAGE, registerPositionReader, startMoneySums } from "@civicsmith/substrate-money-sums";
import { dutiesOutside } from "@civicsmith/substrate-obligations";
import { PATTERNS_PACKAGE, startPatterns } from "@civicsmith/substrate-patterns";
import { eventsOutside, knownBy } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type ArgsOf,
  world as begin,
  type Given,
  packageName,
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
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { interestChecksOf } from "@civicsmith/world/substrate-interest-checks";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { traverseOf } from "@civicsmith/world/substrate-traverse";
import {
  type HypothesisId,
  holdHypothesis,
  type NoticedInstance,
  type NoticedReader,
  registerNoticedSource,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

export const stepsOf = starter("slice-steps", (w) => {
  const own = w.holds(STEPS_PACKAGE);
  const { authority } = w;
  return value(
    startSteps({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work([STEP_WORK]),
      items: own.items(STEPS_ITEMS),
      inquiries: inquiriesOf(w),
      looks: looksOf(w),
      contents: contentsOf(w),
      entities: entitiesOf(w),
      contribute: authority.contribute,
      position: authority.position,
      hidden: authority.hidden,
      owners: authority.owners,
      activeMember: authority.activeMember,
      joined: authority.joined,
      fence: authority.fence,
      demandKinds: w.demandKinds,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
export const moneySumsOf = starter("substrate-money-sums", (w) => {
  const own = w.holds(MONEY_SUMS_PACKAGE);
  const sums = value(
    startMoneySums({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      money: moneyOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      traverse: traverseOf(w),
      jurisdiction: w.jurisdiction,
      fiscalYear: () => null,
      contribute: w.authority.contribute,
      whole: w.whole,
      clock: w.clock,
    }),
  );
  value(registerPositionReader(sums, w.authority.position));
  return sums;
});
export const patternsOf = starter("substrate-patterns", (w) => {
  const own = w.holds(PATTERNS_PACKAGE);
  return value(
    startPatterns({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      time: timeOf(w),
      obligations: obligationsOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      clock: w.clock,
    }),
  );
});

// ---- rows of the tests' own ----

const ROW = value(declareIdKind("ROW", "opaque", null, false));
const ROWS: PackageDeclaration<"meaning"> = {
  name: packageName("test-rows"),
  scope: "meaning",
  tables: [],
  idKinds: [ROW],
  dependsOn: [],
};
/** A row held elsewhere: every set of projects any one of which, seen whole, shows it; `null`, that everybody sees it;
 *  and whether its owner can't tell how it stands with whoever sees none of some projects. */
type RowHeld = { limited: readonly (readonly string[])[] | null; isUntold?: boolean };
export const rowsOf = starter("test rows", (w) => {
  const rows = new Map<string, RowHeld>();
  value(
    registerRowKind(w.holds(ROWS).record(), ROW, (id, ctx) => {
      const row = rows.get(id);
      const { projects } = ctx.sight;
      if (row === undefined) return false;
      return (
        projects === "all" ||
        row.limited === null ||
        row.limited.some((set) => set.every((one) => (projects as readonly string[]).includes(one)))
      );
    }),
  );
  return rows;
});
/** Holds a row, and answers its id. */
export function row(w: World, name: string, limited: RowHeld["limited"] = null): string {
  const id = `ROW-2026-${name.padEnd(16, "0")}`;
  rowsOf(w).set(id, { limited });
  return id;
}
const rowsOutside =
  (w: World): OutsideReader =>
  ({ within }) =>
  (id) => {
    const { isUntold = false, limited = null } = rowsOf(w).get(id) ?? {};
    if (isUntold) return null;
    const isSeen =
      limited === null || limited.some((set) => set.every((one) => !(within as readonly string[]).includes(one)));
    return isSeen ? "apart" : "hidden";
  };

// ---- the package itself ----

export const understandingOf = starter("slice-understanding", (w) => {
  const own = w.holds(UNDERSTANDING_PACKAGE);
  const { authority } = w;
  const stands: OutsideReader = (asked) =>
    standsOutside(w.reader, {
      EVT: (some) => eventsOutside(timeOf(w), some),
      MNY: (some) => factsOutside(moneyOf(w), w.whole, some),
      DUT: dutiesOutside(obligationsOf(w), w.whole),
      CALC: calculationsOutside(analysisOf(w), authority.hidden, stands),
      ROW: rowsOutside(w),
    })(asked);
  rowsOf(w);
  return value(
    startUnderstanding({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      work: workOf(w),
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
      contribute: authority.contribute,
      position: authority.position,
      hidden: authority.hidden,
      fence: authority.fence,
      activeMember: authority.activeMember,
      stands,
      everyProject: authority.everyProject,
      knewEvent: (ctx, event, at) => knownBy(timeOf(w), ctx, event, at).length > 0,
      demandKinds: w.demandKinds,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, given);
  understandingOf(w);
  return w;
}

// ---- a source of what was noticed, as a package above registers one ----

/** What a check of the tests' own source found, as the test sets it: each instance is one the caller sees while they
 *  see all it rests on. */
export type Check = {
  readonly check: string;
  version: number;
  readonly project: string | null;
  rate: string | null;
  instances: NoticedInstance[];
};
/** Registers a source under a name, over checks that the test changes at will; `silent` has it answer nothing. */
export function noticing(w: World, name = "tests"): { readonly checks: Check[]; silent: boolean } {
  const held = { checks: [] as Check[], silent: false };
  const seen = (ctx: Parameters<NoticedReader["findings"]>[0], { instances }: Check) =>
    instances.filter(({ rests }) => rests.every((id) => heldAndVisible(w.reader, ctx, id).ok));
  const reader: NoticedReader = {
    async findings(ctx, { only, project }) {
      if (held.silent) return null;
      const items = held.checks
        .filter((one) => one.project === project && (only === null || only.check === one.check))
        .filter((one) => only === null || only.version === one.version)
        .flatMap((one) => {
          const instances = seen(ctx, one);
          if (instances.length === 0) return [];
          const { check, rate, version } = one;
          const said = { derivation: "Two bids came from one address.", denominator: "58 contracts", grade: null };
          // One instance alone, so that the rest is read from `instances`.
          const some = { instances: instances.slice(0, 1), more: instances.length > 1 };
          return [{ ...said, ...some, check, version, project: project, falseAlarms: rate, level: null }];
        });
      return { items, next: null };
    },
    async instances(ctx, { after, check, project, version }) {
      const one = held.checks.find((some) => some.check === check && some.project === project);
      if (held.silent || one === undefined || one.version !== version) return null;
      const from = Number(after ?? 0);
      const items = seen(ctx, one).slice(from, from + 1);
      return { items, next: seen(ctx, one).length > from + 1 ? String(from + 1) : null };
    },
  };
  value(registerNoticedSource(understandingOf(w), name, reader));
  return held;
}
/** An instance that is about nothing in particular, and rests on what is named. */
export const instance = (rests: readonly string[], found: string | null = null): NoticedInstance => ({
  subject: null,
  rests: rests as readonly Id<string>[],
  at: found as NoticedInstance["at"],
  removed: [],
});

/** A text as a member gives one, with no machine's draft of it. */
export const said = (words: string) => ({ words, drafted: null });
/** What a hypothesis states, of the plainest kind but for what is given. */
export const stated = (given: Partial<ArgsOf<typeof holdHypothesis>> = {}) => ({
  kind: "other" as const,
  statement: said("The money went to somebody at the port."),
  joins: null,
  about: [],
  acknowledged: [],
  ...given,
});
/** Has a member hold a hypothesis, and answers its id. */
export const held = async (
  w: World,
  question: string,
  given: Partial<ArgsOf<typeof holdHypothesis>> = {},
  who: Who = "ann",
): Promise<HypothesisId> =>
  (await w.done(who, holdHypothesis, { ...stated(given), question, project: null, fromFinding: null, ...given }))
    .hypothesis.hypothesis;
export const idOf = (id: string): Id<string> => id as Id<string>;
