// The one starter of `slice/public-docket` and `slice/publication`, for every test's world: each over the holds the world
// gives it. A world says what is true in it, and takes the two handles; which of the two needs what, and which starts
// first, stands here alone. How a case or an entry is published with them is in `publishers.ts`. It stands apart from
// `tools/world`, which rests on packages whose own tests start publication.
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { BundleType, ProjectReader, RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  FileStore,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  PublishedScope,
} from "@civicsmith/kernel-store";
import {
  type CaptureReader,
  type ContainersReader,
  PUBLIC_DOCKET_PACKAGE,
  PUBLIC_DOCKET_READINGS,
  type PublicDocket,
  publicDocketRebuild,
  startPublicDocket,
} from "@civicsmith/slice-public-docket";
import {
  type DisplayNameReader,
  PUBLICATION_PACKAGE,
  PUBLICATION_READINGS,
  type Publication,
  publicationRebuild,
  startPublication,
} from "@civicsmith/slice-publication";
import { bytesPublished } from "./bytes.ts";

/** One of the two packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<PublishedScope>;

type Bundles = readonly BundleType[];

/** What a world gives. The first two make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type PublishedFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  /** The team's published files. */
  readonly files: FileStore;
  readonly clock: Clock;
  readonly team: TeamReader;
  readonly displayName: DisplayNameReader;
  readonly projects: ProjectReader;
  /** Of which bytes a document is, for a world with a record of its own to ask. Left out, it is what the publishers
   *  were given, which says nothing of a document stated by a sealed fingerprint. */
  readonly captures?: CaptureReader;
  /** Which archives hold some bytes, for a world that knows of any; none unless given. */
  readonly containers?: ContainersReader;
};

/** The two handles. */
export type PublishedFamily = { readonly docket: PublicDocket; readonly publication: Publication };

const DOCKET = { of: PUBLIC_DOCKET_PACKAGE, bundles: [] };
const PUBLICATION = { of: PUBLICATION_PACKAGE, bundles: [] };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the published family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the two over what a world gives, in the order the composition root starts them. No question is
 *  known to have begun. */
export function startPublishedFamily(given: PublishedFamilyGiven): PublishedFamily {
  const { holds, recordOf, files, displayName, clock, team, projects } = given;
  const published = bytesPublished();
  const { captures = published.captures } = given;
  const { store, ops } = holds(DOCKET.of);
  const { containers = (asked) => asked.map(() => []) } = given;
  const docket = startPublicDocket({ store, ops, clock, team, projects, captures, containers });
  published.areOf(docket);
  const publication = made(
    startPublication({
      ...holds(PUBLICATION.of),
      docket,
      record: recordOf(PUBLICATION.of, PUBLICATION.bundles),
      files,
      clock,
      team,
      displayName,
      projects,
      begun: () => null,
    }),
  );
  return { docket, publication };
}

/** The two declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const PUBLISHED_FAMILY: readonly OfTheFamily[] = [DOCKET.of, PUBLICATION.of];

/** The two with the bundles that each one's hold on the record is made with, for a world that makes its holds from lists
 *  of its own. */
export const PUBLISHED_FAMILY_HOLDS: readonly { readonly of: OfTheFamily; readonly bundles: Bundles }[] = [
  DOCKET,
  PUBLICATION,
];

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const PUBLISHED_FAMILY_READINGS: readonly OwnerReadings[] = [PUBLIC_DOCKET_READINGS, PUBLICATION_READINGS];

/** What the family does over its own tables once a team's copy is put back. */
export const publishedFamilyRebuilds = ({ docket, publication }: PublishedFamily): readonly OwnerRebuild[] => [
  publicDocketRebuild(docket),
  publicationRebuild(publication),
];
