// The one starter of what members follow, for every test's world: `slice/follow-readings`, `slice/following` and
// `slice/watches`, each over the holds the world gives it and over what `tools/world-capture`, `tools/world-acquisition`
// and `tools/world-standing-acts` answered. A world says what is true in it, and takes the handles; which package
// starts, and with what, stands here alone. It stands apart from `tools/world`, which starts none of them.
import type { Fetching } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ContributeReader,
  CustodyReader,
  EveryProjectReader,
  HiddenReader,
  JoinedReader,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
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
import {
  FOLLOW_READINGS_PACKAGE,
  FOLLOW_READINGS_READINGS,
  type FollowReadings,
  followReadingsRebuild,
  startFollowReadings,
} from "@civicsmith/slice-follow-readings";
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
import {
  startWatches,
  WATCHES_ITEMS,
  WATCHES_PACKAGE,
  WATCHES_READINGS,
  type Watches,
  watchesRebuild,
} from "@civicsmith/slice-watches";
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
  /** What `startAcquisitionFamily` answered, or these two of it. */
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
  /** The next three serve `slice/watches` alone, to judge which member is asked whether to keep a watch. A world that
   *  links none to a plan leaves them out: asked for then, each throws and says so. */
  readonly hidden?: HiddenReader;
  readonly everyProject?: EveryProjectReader;
  readonly whole?: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The three handles. The slots stay the world's to fill, each with the handle of the package whose item it is, and so
 *  do the readers it gives others. */
export type FollowingFamily = {
  readonly readings: FollowReadings;
  readonly following: Following;
  readonly watches: Watches;
};

type Member = { readonly of: OfTheFamily; readonly bundles: Bundles; readonly kinds: Kinds; readonly items: ItemKinds };
const READINGS: Member = { of: FOLLOW_READINGS_PACKAGE, bundles: [], kinds: [], items: [] };
const FOLLOWING: Member = {
  of: FOLLOWING_PACKAGE,
  bundles: [FOLLOW_BUNDLE],
  kinds: [FOLLOW_WORK],
  items: FOLLOWING_ITEMS,
};
const WATCHES: Member = { of: WATCHES_PACKAGE, bundles: [], kinds: [], items: WATCHES_ITEMS };

function valueOf<T>(of: OfTheFamily, outcome: { readonly ok: true; readonly value: T } | { readonly ok: false }): T {
  if (!outcome.ok) throw new Error(`${of.name} was refused: ${JSON.stringify(outcome)}`);
  return outcome.value;
}

const notGiven = (what: string) => (): never => {
  throw new Error(`this world gives no \`${what}\`, which slice/watches asks for once a watch is linked to a plan`);
};

/** Starts the family over what a world gives. A refusal ends the test and shows itself whole. */
export function startFollowingFamily(given: FollowingFamilyGiven): FollowingFamily {
  const { capturing, gathering, reviewing, withholding } = given.capture;
  const { text, acquiring } = given.acquisition;
  const { acts, operating } = given.standingActs;
  const { fetching, safety, provenance, looks, entities, time, calendar, norms, obligations } = given;
  const { contribute, position, joined, owners, activeProject, custody, activeMember, demandKnown } = given;
  const { view, zone, clock, randomness } = given;
  const heldBy = ({ of, bundles }: Member) => ({ ...given.holds(of), record: given.recordOf(of, bundles) });

  const readings = valueOf(
    READINGS.of,
    startFollowReadings({
      ...heldBy(READINGS),
      fetching,
      capturing,
      gathering,
      reviewing,
      withholding,
      safety,
      text,
      acquiring,
      provenance,
      looks,
      acts,
      operating,
      entities,
      time,
      view,
      zone,
      contribute,
      position,
      activeProject,
      clock,
      randomness,
    }),
  );
  const following = valueOf(
    FOLLOWING.of,
    startFollowing({
      ...heldBy(FOLLOWING),
      work: given.workOf(FOLLOWING.of, FOLLOWING.kinds),
      items: given.itemsOf(FOLLOWING.of, FOLLOWING.items),
      readings,
      fetching,
      capturing,
      acts,
      entities,
      time,
      norms,
      zone,
      contribute,
      position,
      owners,
      activeMember,
      demandKnown,
      clock,
      randomness,
    }),
  );
  const watches = valueOf(
    WATCHES.of,
    startWatches({
      ...heldBy(WATCHES),
      items: given.itemsOf(WATCHES.of, WATCHES.items),
      following,
      capturing,
      reviewing,
      withholding,
      acts,
      operating,
      entities,
      time,
      calendar,
      obligations,
      view,
      zone,
      contribute,
      position,
      joined,
      owners,
      custody,
      hidden: given.hidden ?? notGiven("hidden"),
      everyProject: given.everyProject ?? notGiven("everyProject"),
      whole: given.whole ?? notGiven("whole"),
      activeMember,
      demandKnown,
      clock,
      randomness,
    }),
  );
  return { readings, following, watches };
}

/** Each package of the family with the bundles, the kinds of work and the kinds of items that its holds are made with,
 *  for a world that makes its holds from lists of its own. */
export const FOLLOWING_FAMILY_HOLDS: readonly Member[] = [READINGS, FOLLOWING, WATCHES];

/** The declarations of the family, for the lists a world keeps: what it binds, what a package above depends on, and
 *  whose items it reads. */
export const FOLLOWING_FAMILY: readonly OfTheFamily[] = FOLLOWING_FAMILY_HOLDS.map(({ of }) => of);

/** The packages of the family that say how they forget a document, for the `forgetters` a world gives
 *  `startCaptureFamily`: one named there that never says it would let no document be expunged. */
export const FOLLOWING_FAMILY_FORGETTERS: readonly PackageName[] = [READINGS.of.name, WATCHES.of.name];

/** The packages of the family whose rows rest on documents, for the `resting` a world gives `startCaptureFamily`. Under
 *  each name it then registers `followsResting(readings)`. */
export const FOLLOWING_FAMILY_RESTING: readonly PackageName[] = [READINGS.of.name];

/** What the family's exported rows name, for a world that makes an export or puts one back. */
export const FOLLOWING_FAMILY_READINGS: readonly OwnerReadings[] = [
  FOLLOW_READINGS_READINGS,
  FOLLOWING_READINGS,
  WATCHES_READINGS,
];

/** What the family does over its own tables once a team's copy is put back, in the order it is done. */
export const followingFamilyRebuilds = ({ readings, following, watches }: FollowingFamily): readonly OwnerRebuild[] => [
  followingRebuild(following),
  followReadingsRebuild(readings),
  watchesRebuild(watches),
];
