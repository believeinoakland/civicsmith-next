import {
  registerDayReader,
  registerHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { starter, value } from "./world.ts";

/** What a test says of whether the passage cited for a day gives it: that can't be told, where it says nothing. */
export const daysReadOf = starter("what passages give", (): { gives: (day: string) => boolean | null } => ({
  gives: () => null,
}));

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
      jurisdiction: w.jurisdiction as never,
      clock: w.clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));
  const days = daysReadOf(w);
  value(registerDayReader(time, async (_ctx, _passage, date) => days.gives(date.value)));
  return time;
});
