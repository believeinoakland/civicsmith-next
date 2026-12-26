// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the actions
// as they are held, and this package over both. It starts no `slice/action` and no `slice/action-dates`: the handle of
// the first reads as `slice/action-keeping`'s, which it is, and of the second nothing here asks.
import type { Actions } from "@civicsmith/slice-action";
import type { ActionDates } from "@civicsmith/slice-action-dates";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, startActionKeeping } from "@civicsmith/slice-action-keeping";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import { ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "../../contract.ts";

const actionsOf = starter("slice-action-keeping", (w) => {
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
      dates: {} as ActionDates,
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

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  escalationsOf(w);
  return w;
}
