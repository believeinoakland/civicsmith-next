// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the actions
// as they are held, and this package over both. It starts no `slice/action`, whose handle reads as
// `slice/action-keeping`'s, which it is; and `datesOf` stands in for `slice/action-dates` until that has its code.
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import type { Actions } from "@civicsmith/slice-action";
import type { ActionDates, ClockHeld } from "@civicsmith/slice-action-dates";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, entriesOf, startActionKeeping } from "@civicsmith/slice-action-keeping";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, packageName, starter, value } from "@civicsmith/world";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import { ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "../../contract.ts";
import type { Courses } from "./stand-in/action-dates.ts";

export const actionsOf = starter("slice-action-keeping", (w) => {
  const own = w.holds(ACTION_KEEPING_PACKAGE);
  const { authority } = w;
  return value(
    startActionKeeping({
      store: own.store,
      ops: own.ops,
      record: own.record(ACTION_TYPES),
      determinations: determinationsOf(w),
      successes: successesOf(w),
      steps: stepsOf(w),
      obligations: obligationsOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      profiles: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The dates of actions, which a test states ready worked out. */
export const datesOf = starter("the dates of actions", (w): { held: readonly ClockHeld[] } & Courses => {
  const dates: { held: readonly ClockHeld[] } & Courses = {
    held: [],
    courseOf: (ctx, action) => {
      const entries = entriesOf(actionsOf(w).held, ctx, action);
      return entries.ok
        ? { ok: true, value: { entries: entries.value, dates: dates.held.filter((one) => one.action === action) } }
        : entries;
    },
  };
  return dates;
});

export const escalationsOf = starter("slice-escalation", (w) => {
  const own = w.holds(ESCALATION_PACKAGE);
  const { authority } = w;
  return value(
    startEscalation({
      store: own.store,
      ops: own.ops,
      record: own.record(ESCALATION_TYPES),
      items: own.items([]),
      stances: stancesOf(w),
      actions: actionsOf(w).held as unknown as Actions,
      dates: datesOf(w) as unknown as ActionDates,
      determinations: determinationsOf(w),
      organisations: organisationsOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      joined: authority.joined,
      owners: authority.owners,
      counselMatter: authority.counselMatter,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The package that writes actions, `slice/action`, in whose place a test writes them. */
export const ABOVE: PackageDeclaration<"meaning"> = {
  name: packageName("slice-action"),
  ...{ scope: "meaning", tables: [], idKinds: [], dependsOn: [] },
};

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  escalationsOf(w);
  w.holds(ABOVE).store;
  return w;
}
