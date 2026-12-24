import { MONEY_PACKAGE, MONEY_WORK_KINDS, registerHypothesisTest, startMoney } from "@civicsmith/substrate-money";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { timeOf } from "./substrate-time.ts";
import { traverseOf } from "./substrate-traverse.ts";
import { starter, value } from "./world.ts";

export const moneyOf = starter("substrate-money", (w) => {
  const own = w.holds(MONEY_PACKAGE);
  const money = value(
    startMoney({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, MONEY_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work(MONEY_WORK_KINDS),
      entities: entitiesOf(w),
      time: timeOf(w),
      traverse: traverseOf(w),
      jurisdiction: w.jurisdiction,
      fiscalYear: () => null,
      contribute: w.authority.contribute,
      clock: w.clock,
    }),
  );
  value(registerHypothesisTest(money, () => false));
  return money;
});
