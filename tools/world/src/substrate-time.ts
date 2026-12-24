import { registerHypothesisTest, startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { traverseOf } from "./substrate-traverse.ts";
import { starter, value } from "./world.ts";

export const timeOf = starter("substrate-time", (w) => {
  const own = w.holds(TIME_PACKAGE);
  const time = value(
    startTime({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, TIME_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work([TIME_WORK_KIND]),
      entities: entitiesOf(w),
      traverse: traverseOf(w),
      jurisdiction: w.jurisdiction as never,
      clock: w.clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));
  return time;
});
