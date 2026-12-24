import { startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { traverseOf } from "./substrate-traverse.ts";
import { starter, value } from "./world.ts";

export const tiesOf = starter("substrate-ties", (w) => {
  const own = w.holds(TIES_PACKAGE);
  return value(
    startTies({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, TIES_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work([THEME_PLACEMENT_WORK]),
      entities: entitiesOf(w),
      traverse: traverseOf(w),
      jurisdiction: w.jurisdiction as never,
      origin: () => ({ origin: null }),
      clock: w.clock,
    }),
  );
});
