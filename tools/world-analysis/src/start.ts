// The one starter of `substrate/datasets` and `substrate/analysis`, for every test's world: each over the holds the world
// gives it. A world says what is true in it, and takes the two handles; which of the two needs what stands here alone.
// It stands apart from `tools/world`, which rests on packages whose own tests start analysis. The machine's patterns are
// `substrate/patterns`', which no world of another package needs.
import type { PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, MeaningScope, OwnerReadings, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { WorkHold, WorkKind } from "@civicsmith/kernel-work";
import {
  ANALYSIS_PACKAGE,
  ANALYSIS_READINGS,
  ANALYSIS_WORK_KINDS,
  type Analysis,
  registerHypothesisTest,
  type SheetEngine,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import {
  type CaptureReader,
  DATASETS_PACKAGE,
  DATASETS_READINGS,
  type Datasets,
  registerHypothesisTest as registerDatasetsHypothesisTest,
  startDatasets,
} from "@civicsmith/substrate-datasets";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";

/** One of the two packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly WorkKind<JsonValue, JsonValue>[];

/** What a world gives. The first four make a package's own holds by its declaration, and each is asked at most once for
 *  each package. `entities`, `organisations` and `contribute` are asked for no more: worlds that still give them drop
 *  them at their next change. */
export type AnalysisFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly entities?: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations?: Organisations;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly policies: Policies;
  readonly jurisdiction: JurisdictionReader;
  readonly contribute?: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly sheets: SheetEngine | null;
  readonly clock: Clock;
};

/** The two handles. */
export type AnalysisFamily = { readonly datasets: Datasets; readonly analysis: Analysis };

const DATASETS = { of: DATASETS_PACKAGE, bundles: [], kinds: [] };
const ANALYSIS = { of: ANALYSIS_PACKAGE, bundles: [], kinds: ANALYSIS_WORK_KINDS };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the analysis family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the family over what a world gives, and registers with each the test of hypotheses, by which no id here names
 *  one. */
export function startAnalysisFamily(given: AnalysisFamilyGiven): AnalysisFamily {
  const { time, money, obligations, norms, bindings, policies, jurisdiction } = given;
  const { position, fence, captures, sheets, clock } = given;
  const datasets = made(
    startDatasets({
      ...given.holds(DATASETS.of),
      record: given.recordOf(DATASETS.of, DATASETS.bundles),
      money,
      time,
      obligations,
      jurisdiction,
      position,
      fence,
      captures,
      // No text of these worlds is kept inside the team.
      keptFrom: () => () => null,
      randomness: { fill: (bytes) => void bytes.set(bytes.map(() => Math.floor(Math.random() * 256))) },
      clock,
    }),
  );
  const analysis = made(
    startAnalysis({
      ...given.holds(ANALYSIS.of),
      record: given.recordOf(ANALYSIS.of, ANALYSIS.bundles),
      dimension: given.dimensionOf(ANALYSIS.of),
      work: given.workOf(ANALYSIS.of, ANALYSIS.kinds),
      datasets,
      time,
      money,
      obligations,
      norms,
      bindings,
      policies,
      jurisdiction,
      position,
      fence,
      captures,
      keptFrom: () => () => null,
      sheets,
      clock,
    }),
  );
  made(registerDatasetsHypothesisTest(datasets, () => false));
  made(registerHypothesisTest(analysis, () => false));
  return { datasets, analysis };
}

/** The two declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const ANALYSIS_FAMILY: readonly OfTheFamily[] = [DATASETS.of, ANALYSIS.of];

/** The two with the bundles and the kinds of work that each one's holds are made with, for a world that makes its holds
 *  from lists of its own. */
export const ANALYSIS_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
}[] = [DATASETS, ANALYSIS];

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const ANALYSIS_FAMILY_READINGS: readonly OwnerReadings[] = [DATASETS_READINGS, ANALYSIS_READINGS];
