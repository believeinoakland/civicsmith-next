import { captureReader } from "@civicsmith/intake-file-safety";
import { startAnalysisFamily } from "@civicsmith/world-analysis";
import { safetyOf } from "./intake-file-safety.ts";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { obligationsOf } from "./substrate-obligations.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { bindingsOf, normsOf, policiesOf } from "./substrate-policies.ts";
import { timeOf } from "./substrate-time.ts";
import { starter, type World } from "./world.ts";

/** Analysis and what it counts, with no worker for sheets. */
const started = starter("substrate-analysis", (w) =>
  startAnalysisFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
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
    captures: (...asked) => captureReader(safetyOf(w))(...asked),
    sheets: null,
    clock: w.clock,
  }),
);
export const analysisOf = (w: World) => started(w).analysis;
/** The tables members declare, the sets they freeze, and the draws. */
export const datasetsOf = (w: World) => started(w).datasets;
