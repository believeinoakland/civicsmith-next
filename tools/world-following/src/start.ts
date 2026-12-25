// The one starter of what members follow, for every test's world: `slice/following`, over the holds the world gives it
// and over what `tools/world-capture`, `tools/world-acquisition` and `tools/world-standing-acts` answered. A world says
// what is true in it, and takes the handles; which package starts, and with what, stands here alone, so that a world
// need not change as `slice/follow-readings` and `slice/watches` take their code. It stands apart from `tools/world`,
// which starts none of them.
import type { Fetching } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ContributeReader,
  CustodyReader,
  JoinedReader,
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
  Randomness,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { FollowReadings } from "@civicsmith/slice-follow-readings";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  FOLLOWING_READINGS,
  type Following,
  followingRebuild,
  startFollowing,
} from "@civicsmith/slice-following";
import type { KnownDemand, Looks } from "@civicsmith/slice-looks";
import type { Watches } from "@civicsmith/slice-watches";
import type { Calendar } from "@civicsmith/substrate-calendar";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Time } from "@civicsmith/substrate-time";
import type { AcquisitionFamily } from "@civicsmith/world-acquisition";
import type { CaptureFamily } from "@civicsmith/world-capture";
import type { StandingActsFamily } from "@civicsmith/world-standing-acts";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<CorpusScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly (typeof FOLLOW_WORK)[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first four make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type FollowingFamilyGiven = {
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
  /** What `startAcquisitionFamily` answered, or these two of it. Nothing takes `acquiring` yet: the contract to be of
   *  `slice/follow-readings` does. */
  readonly acquisition: Pick<AcquisitionFamily, "text" | "acquiring">;
  /** What `startStandingActsFamily` answered, or these two of it. */
  readonly standingActs: Pick<StandingActsFamily, "acts" | "operating">;
  readonly fetching: Fetching;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly entities: Entities;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly view: ViewReader;
  /** The zone the team's days are read in, `null` while it has stated none. */
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeProject: ActiveProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The three handles, one thrice for now. The slots stay the world's to fill, each with the handle of the package whose
 *  item it is, and so do the readers it gives others. */
export type FollowingFamily = {
  readonly readings: FollowReadings;
  readonly following: Following;
  readonly watches: Watches;
};

const FOLLOWING = {
  of: FOLLOWING_PACKAGE,
  bundles: [FOLLOW_BUNDLE],
  kinds: [FOLLOW_WORK],
  items: FOLLOWING_ITEMS,
};

/** Starts the family over what a world gives. A refusal ends the test and shows itself whole. */
export function startFollowingFamily(given: FollowingFamilyGiven): FollowingFamily {
  const { holds, recordOf, workOf, itemsOf, capture, acquisition, standingActs, ...rest } = given;
  const { capturing, gathering, reviewing, withholding } = capture;
  const { acts, operating } = standingActs;
  const started = startFollowing({
    ...rest,
    ...holds(FOLLOWING.of),
    record: recordOf(FOLLOWING.of, FOLLOWING.bundles),
    work: workOf(FOLLOWING.of, FOLLOWING.kinds),
    items: itemsOf(FOLLOWING.of, FOLLOWING.items),
    capturing,
    gathering,
    reviewing,
    withholding,
    text: acquisition.text,
    acts,
    operating,
  });
  if (!started.ok) throw new Error(`the family of following was refused: ${JSON.stringify(started)}`);
  return { readings: started.value, following: started.value, watches: started.value };
}

/** The declarations of the family, for the lists a world keeps: what it binds, what a package above depends on, and
 *  whose items it reads. */
export const FOLLOWING_FAMILY: readonly OfTheFamily[] = [FOLLOWING.of];

/** Each with the bundles, the kinds of work and the kinds of items that its holds are made with, for a world that makes
 *  its holds from lists of its own. */
export const FOLLOWING_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
  readonly items: ItemKinds;
}[] = [FOLLOWING];

/** The packages of the family that say how they forget a document, for the `forgetters` a world gives
 *  `startCaptureFamily`: one named there that never says it would let no document be expunged. */
export const FOLLOWING_FAMILY_FORGETTERS: readonly PackageName[] = [FOLLOWING.of.name];

/** The packages of the family whose rows rest on documents, for the `resting` a world gives `startCaptureFamily`. Under
 *  each name it then registers `followsResting(readings)`. */
export const FOLLOWING_FAMILY_RESTING: readonly PackageName[] = [FOLLOWING.of.name];

/** What the family's exported rows name, for a world that makes an export or puts one back. */
export const FOLLOWING_FAMILY_READINGS: readonly OwnerReadings[] = [FOLLOWING_READINGS];

/** What the family does over its own tables once a team's copy is put back, in the order it is done. */
export const followingFamilyRebuilds = ({ following }: FollowingFamily): readonly OwnerRebuild[] => [
  followingRebuild(following),
];
