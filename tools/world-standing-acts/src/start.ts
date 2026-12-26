// The one starter of the acts by which the system fetches on its own, for every test's world: `slice/standing-acts`, then
// `slice/operations`, then `slice/sweeps`, over the holds the world gives each and over what `tools/world-capture` and
// `tools/world-acquisition` answered. A world says what is true in it, and takes the handles; which package starts, and
// with what, stands here alone. It stands apart from `tools/world`, which starts none of them.
import type { Fetching } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ContributeReader,
  CustodyReader,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { KnownDemand, Looks } from "@civicsmith/slice-looks";
import {
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  OPERATIONS_READINGS,
  type Operating,
  operationsRebuild,
  startOperations,
} from "@civicsmith/slice-operations";
import {
  OPERATIONS_BUNDLES,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  STANDING_ACTS_READINGS,
  type StandingActs,
  standingActsRebuild,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import {
  STANDING_WORK,
  SWEEPS_ITEMS,
  SWEEPS_PACKAGE,
  SWEEPS_READINGS,
  type Sweeps,
  startSweeps,
  sweepsRebuild,
} from "@civicsmith/slice-sweeps";
import type { AcquisitionFamily } from "@civicsmith/world-acquisition";
import type { CaptureFamily } from "@civicsmith/world-capture";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<CorpusScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly (typeof STANDING_WORK)[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first four make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type StandingActsFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  /** What `startCaptureFamily` answered, or these four of it. */
  readonly capture: Pick<CaptureFamily, "capturing" | "gathering" | "reviewing" | "withholding">;
  /** What `startAcquisitionFamily` answered, or these two of it. */
  readonly acquisition: Pick<AcquisitionFamily, "text" | "interpreting">;
  readonly fetching: Fetching;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  /** The zone the team's days are read in, `null` while it has stated none. */
  readonly zone: () => string | null;
  readonly clock: Clock;
};

/** The handles. The slots stay the world's to fill, each with the handle of the package whose item
 *  it is. */
export type StandingActsFamily = {
  readonly acts: StandingActs;
  readonly operating: Operating;
  readonly sweeping: Sweeps;
};

const ACTS = { of: STANDING_ACTS_PACKAGE, bundles: OPERATIONS_BUNDLES, kinds: [], items: STANDING_ACTS_ITEMS };
const OPERATIONS = { of: OPERATIONS_PACKAGE, bundles: [], kinds: [], items: OPERATIONS_ITEMS };
const SWEEPS = { of: SWEEPS_PACKAGE, bundles: [], kinds: [STANDING_WORK], items: SWEEPS_ITEMS };

/** Starts the family over what a world gives. A refusal ends the test and shows itself whole. */
export function startStandingActsFamily(given: StandingActsFamilyGiven): StandingActsFamily {
  const { holds, recordOf, workOf, itemsOf, capture, acquisition, ...stated } = given;
  const { custody, activeMember, demandKnown, ...rest } = stated;
  const { capturing, gathering, reviewing, withholding } = capture;
  const { text, interpreting } = acquisition;
  const { fetching, contribute, position, owners, clock } = rest;
  const acts = started(
    startStandingActs({
      ...holds(ACTS.of),
      record: recordOf(ACTS.of, ACTS.bundles),
      items: itemsOf(ACTS.of, ACTS.items),
      fetching,
      capturing,
      contribute,
      position,
      owners,
      custody,
      activeMember,
      demandKnown,
      clock,
    }),
  );
  const operating = started(
    startOperations({
      ...rest,
      acts,
      ...holds(OPERATIONS.of),
      record: recordOf(OPERATIONS.of, OPERATIONS.bundles),
      items: itemsOf(OPERATIONS.of, OPERATIONS.items),
      capturing,
      gathering,
      reviewing,
      withholding,
      text,
      interpreting,
    }),
  );
  const sweeping = started(
    startSweeps({
      ...rest,
      acts,
      operating,
      ...holds(SWEEPS.of),
      record: recordOf(SWEEPS.of, SWEEPS.bundles),
      work: workOf(SWEEPS.of, SWEEPS.kinds),
      items: itemsOf(SWEEPS.of, SWEEPS.items),
      capturing,
      gathering,
      reviewing,
      withholding,
      text,
    }),
  );
  return { acts, operating, sweeping };
}

function started<T>(outcome: { readonly ok: true; readonly value: T } | { readonly ok: false }): T {
  if (!outcome.ok) throw new Error(`the family of standing acts was refused: ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** The declarations of the family, for the lists a world keeps: what it binds, and what a package above depends on. */
export const STANDING_ACTS_FAMILY: readonly OfTheFamily[] = [ACTS.of, OPERATIONS.of, SWEEPS.of];

/** Each with the bundles, the kinds of work and the kinds of items that its holds are made with, for a world that makes
 *  its holds from lists of its own. */
export const STANDING_ACTS_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
  readonly items: ItemKinds;
}[] = [ACTS, OPERATIONS, SWEEPS];

/** The packages of the family that say how they forget a document, for the `forgetters` a world gives
 *  `startCaptureFamily`: one named there that never says it would let no document be expunged. */
export const STANDING_ACTS_FAMILY_FORGETTERS: readonly PackageName[] = [OPERATIONS.of.name, SWEEPS.of.name];

/** What the family's exported rows name, for a world that makes an export or puts one back. */
export const STANDING_ACTS_FAMILY_READINGS: readonly OwnerReadings[] = [
  STANDING_ACTS_READINGS,
  OPERATIONS_READINGS,
  SWEEPS_READINGS,
];

/** What the family does over its own tables once a team's copy is put back. */
export const standingActsFamilyRebuilds = ({
  acts,
  operating,
  sweeping,
}: StandingActsFamily): readonly OwnerRebuild[] => [
  standingActsRebuild(acts),
  operationsRebuild(operating),
  sweepsRebuild(sweeping),
];
