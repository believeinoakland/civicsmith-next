import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { timeOf } from "./substrate-time.ts";
import { traverseOf } from "./substrate-traverse.ts";
import { starter, value } from "./world.ts";

export const calendarOf = starter("substrate-calendar", (w) => {
  const own = w.holds(CALENDAR_PACKAGE);
  return value(
    startCalendar({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, CALENDAR_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      entities: entitiesOf(w),
      time: timeOf(w),
      traverse: traverseOf(w),
      jurisdiction: w.jurisdiction as never,
      clock: w.clock,
    }),
  );
});
