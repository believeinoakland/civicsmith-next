// The one starter of `intake/inbox` and `intake/sources`, for every test's world: each over the holds the world gives it
// and over what `tools/world-capture` answered. A world says what is true in it, and takes the two handles; which of the
// two needs what, and which starts first, stands here alone. It stands apart from `tools/world`, which rests on packages
// whose own tests start sources, and from `tools/world-capture`, on which the tests of sources rest.
import {
  type ActiveMember,
  INBOX_PACKAGE,
  INBOX_READINGS,
  type Inbox,
  SOURCES_ITEMS,
  startInbox,
  type WaitingForgetter,
} from "@civicsmith/intake-inbox";
import {
  SOURCES_PACKAGE,
  SOURCES_READINGS,
  type Sources,
  startSources,
  WITHDRAWAL_ITEMS,
} from "@civicsmith/intake-sources";
import type { KnownDemand } from "@civicsmith/intake-withholding";
import type { ContributeReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { CaptureFamily } from "@civicsmith/world-capture";

/** One of the two packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<CorpusScope>;

type Bundles = readonly BundleType[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first three make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type SourcesFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  /** What `startCaptureFamily` answered, or these four of it. */
  readonly capture: Pick<CaptureFamily, "capturing" | "gathering" | "withholding" | "waitingFiles">;
  /** Removes the safe view of a file that waited; does nothing in a world that makes none. */
  readonly forgetWaiting: WaitingForgetter;
  /** Asked still, though neither takes it: it goes with the next change of the worlds. */
  readonly provenance: Provenance;
  /** The key knockers' secrets are digested under, at least 32 characters. */
  readonly secretKey: string;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMember;
  readonly owners: ProjectReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The two handles. */
export type SourcesFamily = { readonly inbox: Inbox; readonly sources: Sources };

const INBOX = { of: INBOX_PACKAGE, bundles: [], items: SOURCES_ITEMS };
const SOURCES = { of: SOURCES_PACKAGE, bundles: [], items: WITHDRAWAL_ITEMS };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the sources family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the two over what a world gives, in the order the composition root starts them. The team's day is UTC's. */
export function startSourcesFamily(given: SourcesFamilyGiven): SourcesFamily {
  const { holds, recordOf, itemsOf, capture, forgetWaiting, provenance: _, secretKey, ...rest } = given;
  const { capturing, gathering, withholding, waitingFiles } = capture;
  const inbox = made(
    startInbox({
      ...rest,
      ...holds(INBOX.of),
      record: recordOf(INBOX.of, INBOX.bundles),
      items: itemsOf(INBOX.of, INBOX.items),
      waiting: waitingFiles,
      forgetWaiting,
      capturing,
      gathering,
      withholding,
      secretKey,
    }),
  );
  const sources = made(
    startSources({
      ...rest,
      ...holds(SOURCES.of),
      inbox,
      record: recordOf(SOURCES.of, SOURCES.bundles),
      items: itemsOf(SOURCES.of, SOURCES.items),
      capturing,
      withholding,
      localDay: (at) => new Date(at).toISOString().slice(0, 10),
    }),
  );
  return { inbox, sources };
}

/** The two declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const SOURCES_FAMILY: readonly OfTheFamily[] = [INBOX.of, SOURCES.of];

/** The two with the bundles and the kinds of items that each one's holds are made with, for a world that makes its holds
 *  from lists of its own. */
export const SOURCES_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly items: ItemKinds;
}[] = [INBOX, SOURCES];

/** What the family's exported rows name, for a world that makes an export or puts one back. */
export const SOURCES_FAMILY_READINGS: readonly OwnerReadings[] = [INBOX_READINGS, SOURCES_READINGS];
