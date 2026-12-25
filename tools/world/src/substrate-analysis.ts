import {
  ANALYSIS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  registerHypothesisTest,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { obligationsOf } from "./substrate-obligations.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { bindingsOf, normsOf, policiesOf } from "./substrate-policies.ts";
import { timeOf } from "./substrate-time.ts";
import { starter, value } from "./world.ts";

/** Analysis, with no worker for sheets and no captured workbook to read. */
export const analysisOf = starter("substrate-analysis", (w) => {
  const own = w.holds(ANALYSIS_PACKAGE);
  const analysis = value(
    startAnalysis({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, ANALYSIS_PACKAGE),
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work(ANALYSIS_WORK_KINDS),
      entities: entitiesOf(w),
      time: timeOf(w),
      money: moneyOf(w),
      organisations: organisationsOf(w),
      obligations: obligationsOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      policies: policiesOf(w),
      jurisdiction: w.jurisdiction,
      contribute: w.authority.contribute,
      position: w.authority.position,
      fence: w.authority.fence,
      captures: async () => ({ ok: false, code: "capture_unknown" }),
      sheets: null,
      clock: w.clock,
    }),
  );
  value(registerHypothesisTest(analysis, () => false));
  return analysis;
});
