import {
  INTEREST_CHECKS_PACKAGE,
  registerPositionReader,
  startInterestChecks,
} from "@civicsmith/substrate-interest-checks";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { timeOf } from "./substrate-time.ts";
import { starter, value } from "./world.ts";

export const interestChecksOf = starter("substrate-interest-checks", (w) => {
  const own = w.holds(INTEREST_CHECKS_PACKAGE);
  const checks = value(
    startInterestChecks({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      entities: entitiesOf(w),
      time: timeOf(w),
      money: moneyOf(w),
      organisations: organisationsOf(w),
      contribute: w.authority.contribute,
      clock: w.clock,
    }),
  );
  value(registerPositionReader(checks, w.authority.position));
  return checks;
});
