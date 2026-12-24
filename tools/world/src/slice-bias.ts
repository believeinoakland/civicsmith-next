import { BIAS_BUNDLE, BIAS_PACKAGE, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import { entitiesOf } from "./substrate-entities.ts";
import { starter, value } from "./world.ts";

export const biasOf = starter("slice-bias", (w) => {
  const own = w.holds(BIAS_PACKAGE);
  return value(
    startBias({
      store: own.store,
      ops: own.ops,
      record: own.record([BIAS_BUNDLE]),
      scheduler: own.scheduler,
      work: own.work([POLICY_STATEMENTS_WORK]),
      entities: entitiesOf(w),
      projects: w.authority.owners,
      position: w.authority.position,
      active: w.authority.activeMember,
      contribute: w.authority.contribute,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
