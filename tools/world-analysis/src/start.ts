// The one starter of `substrate/datasets` and `substrate/analysis`, and of `substrate/office-acts`, whose reasons and
// decisions datasets puts into its tables, for every test's world: each over the holds the world
// gives it. A world says what is true in it, and takes the two handles; which of them needs what stands here alone.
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
  type KeptReader,
  registerHypothesisTest as registerDatasetsHypothesisTest,
  startDatasets,
} from "@civicsmith/substrate-datasets";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import {
  OFFICE_ACTS_PACKAGE,
  OFFICE_ACTS_READINGS,
  OFFICE_ACTS_WORK_KIND,
  registerTextReader,
  startOfficeActs,
} from "@civicsmith/substrate-office-acts";
import { lineSeenBy, type Organisations } from "@civicsmith/substrate-organisations";
import type { People } from "@civicsmith/substrate-people";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";

/** One of the packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly WorkKind<JsonValue, JsonValue>[];

/** What a world gives. The first three make a package's own holds by its declaration, and each is asked at most once for
 *  each package. `contribute` is asked for no more: worlds that still give it drop it at their next change. */
export type AnalysisFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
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
  /** What of a text is kept inside the team; nothing, where a world doesn't say. */
  readonly keptFrom?: KeptReader;
  readonly clock: Clock;
};

/** The two handles. */
export type AnalysisFamily = { readonly datasets: Datasets; readonly analysis: Analysis };

const OFFICE_ACTS = { of: OFFICE_ACTS_PACKAGE, bundles: [], kinds: [OFFICE_ACTS_WORK_KIND] };
const DATASETS = { of: DATASETS_PACKAGE, bundles: [], kinds: [] };
const ANALYSIS = { of: ANALYSIS_PACKAGE, bundles: [], kinds: [] };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the analysis family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the family over what a world gives, and registers with each the test of hypotheses, by which no id here names
 *  one. */
export function startAnalysisFamily(given: AnalysisFamilyGiven): AnalysisFamily {
  const { time, money, obligations, norms, bindings, policies, jurisdiction } = given;
  const { position, fence, captures, sheets, clock, entities, organisations } = given;
  const keptFrom = given.keptFrom ?? (() => () => null);
  const { store, ops } = given.holds(OFFICE_ACTS.of);
  const officeActs = made(
    startOfficeActs({
      store,
      ops,
      record: given.recordOf(OFFICE_ACTS.of, OFFICE_ACTS.bundles),
      work: given.workOf(OFFICE_ACTS.of, OFFICE_ACTS.kinds),
      obligations,
      time,
      // No office of these worlds was corrected.
      readAs: (office) => office,
      clock,
    }),
  );
  // Nobody reads a text here, so each is taken to hold the words that a test says stand in it.
  made(registerTextReader(officeActs, async () => true));
  const datasets = made(
    startDatasets({
      ...given.holds(DATASETS.of),
      record: given.recordOf(DATASETS.of, DATASETS.bundles),
      money,
      time,
      obligations,
      officeActs,
      entities,
      organisations,
      // No world here classes anybody by where they live, and one that did would be told that people isn't started.
      people: Object.freeze({}) as People,
      jurisdiction,
      position,
      fence,
      captures,
      keptFrom,
      randomness: { fill: (bytes) => void bytes.set(bytes.map(() => Math.floor(Math.random() * 256))) },
      clock,
    }),
  );
  const analysis = made(
    startAnalysis({
      ...given.holds(ANALYSIS.of),
      record: given.recordOf(ANALYSIS.of, ANALYSIS.bundles),
      dimension: given.dimensionOf(ANALYSIS.of),
      datasets,
      time,
      money,
      obligations,
      norms,
      bindings,
      lineSeenBy: (line) => lineSeenBy(organisations, line),
      policies,
      jurisdiction,
      position,
      fence,
      captures,
      keptFrom,
      // No world here reads a passage for a figure, so of each that is typed in it can't be told.
      figures: async () => ({ amount: null, period: null }),
      sheets,
      clock,
    }),
  );
  made(registerDatasetsHypothesisTest(datasets, () => false));
  made(registerHypothesisTest(analysis, () => false));
  return { datasets, analysis };
}

/** The declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const ANALYSIS_FAMILY: readonly OfTheFamily[] = [OFFICE_ACTS.of, DATASETS.of, ANALYSIS.of];

/** Each with the bundles and the kinds of work that each one's holds are made with, for a world that makes its holds
 *  from lists of its own. */
export const ANALYSIS_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
}[] = [OFFICE_ACTS, DATASETS, ANALYSIS];

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const ANALYSIS_FAMILY_READINGS: readonly OwnerReadings[] = [
  OFFICE_ACTS_READINGS,
  DATASETS_READINGS,
  ANALYSIS_READINGS,
];
