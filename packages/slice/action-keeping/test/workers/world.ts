// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), and itself
// over it.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, startActionKeeping } from "../../contract.ts";

const started = starter("slice-action-keeping", (w) => {
  const own = w.holds(ACTION_KEEPING_PACKAGE);
  const { authority } = w;
  successesOf(w);
  return value(
    startActionKeeping({
      store: own.store,
      ops: own.ops,
      record: own.record(ACTION_TYPES),
      determinations: determinationsOf(w),
      steps: stepsOf(w),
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
export const heldOf = (w: Parameters<typeof started>[0]) => started(w).held;
export const writingOf = (w: Parameters<typeof started>[0]) => started(w).writing;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  started(w);
  return w;
}
