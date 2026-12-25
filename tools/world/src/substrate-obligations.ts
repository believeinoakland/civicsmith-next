import {
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  registerHypothesisTest,
  startObligations,
} from "@civicsmith/substrate-obligations";
import { dimensionOf } from "./kernel-dimension.ts";
import { calendarOf } from "./substrate-calendar.ts";
import { contractsOf } from "./substrate-contracts.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { bindingsOf, normsOf } from "./substrate-policies.ts";
import { timeOf } from "./substrate-time.ts";
import { starter, value } from "./world.ts";

export const obligationsOf = starter("substrate-obligations", (w) => {
  const own = w.holds(OBLIGATIONS_PACKAGE);
  const obligations = value(
    startObligations({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, OBLIGATIONS_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work(OBLIGATIONS_WORK_KINDS),
      entities: entitiesOf(w),
      time: timeOf(w),
      calendar: calendarOf(w),
      money: moneyOf(w),
      organisations: organisationsOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      contracts: contractsOf(w),
      jurisdiction: w.jurisdiction,
      position: w.authority.position,
      clock: w.clock,
    }),
  );
  value(registerHypothesisTest(obligations, () => false));
  return obligations;
});
