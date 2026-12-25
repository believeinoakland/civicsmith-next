// The one starter of capture and of the packages that share its work, for every test's world: `intake/capture`,
// `gathering`, `review` and `withholding`, each over the holds the world gives it. A world says what is true in it, and
// takes the handles; which of the four needs what stands here alone. It stands apart from `tools/world`, which rests on
// packages whose own tests start capture.
import type { Attesting } from "@civicsmith/intake-attestations";
import {
  CAPTURE_PACKAGE,
  CAPTURE_READINGS,
  type Capturing,
  captureRebuild,
  INFORMATION,
  type RawFiles,
  rawFiles,
  registerFileUse,
  startCapture,
  type WaitingFiles,
  waitingFiles,
} from "@civicsmith/intake-capture";
import type { ActiveMemberReader, Fetching } from "@civicsmith/intake-fetch";
import { GATHERING_PACKAGE, type Gathering, startGathering } from "@civicsmith/intake-gathering";
import type { MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import {
  type KnownSystem,
  REVIEW_PACKAGE,
  type Reviewing,
  type SystemOfAddress,
  startReview,
} from "@civicsmith/intake-review";
import {
  CAPTURE_ITEMS,
  type KnownDemand,
  type Redactor,
  startWithholding,
  WITHHOLDING_PACKAGE,
  type WithholdingActs,
} from "@civicsmith/intake-withholding";
import type { ContributeReader, EveryProjectReader, JoinedReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type {
  BundleType,
  EdgeKind,
  ProjectReader,
  RecordHold,
  UseReader,
  UseReaderRegistered,
} from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  FileStore,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<CorpusScope>;

/** What a world gives. The first five are asked for by a package's declaration, each at most once for each package. */
export type CaptureFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, types: readonly BundleType[]) => RecordHold;
  readonly itemsOf: (of: OfTheFamily, kinds: readonly ItemKind<string>[]) => ItemHold;
  /** A package's own space of the files made from the captured ones. */
  readonly derivedOf: (of: OfTheFamily) => FileStore;
  /** The captured files. */
  readonly captured: FileStore;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly attesting: Attesting;
  readonly signIns: MemberSignIns;
  readonly looks: Looks;
  readonly linksTo: EdgeKind;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly everyProject: EveryProjectReader;
  readonly systemOf: SystemOfAddress;
  readonly systemKnown: KnownSystem;
  readonly demandKnown: KnownDemand;
  readonly redactor: Redactor | null;
  /** What reads an archive too large for the main program: nothing asks for it yet. */
  readonly largeArchives: null;
  /** The packages that must forget a document that is expunged. Until each has registered how, none can be. */
  readonly forgetters: readonly PackageName[];
  /** The packages whose own things may rest on a document. Until each has registered its reader, none can be limited. */
  readonly resting: readonly PackageName[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The handles, and what a world takes of the captured files. */
export type CaptureFamily = {
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  /** The captured files as they are, for `intake/file-safety`. */
  readonly rawFiles: RawFiles;
  /** The files that wait outside the record, for `intake/sources`. */
  readonly waitingFiles: WaitingFiles;
  /** Says whether files may be used, in a world that starts no `intake/file-safety`. */
  readonly registerFileUse: (reader: UseReader) => Outcome<true, UseReaderRegistered>;
};

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the capture family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the family over what a world gives, in the order the composition root starts it. */
export function startCaptureFamily(given: CaptureFamilyGiven): CaptureFamily {
  const { holds, recordOf, itemsOf, derivedOf, captured, ...rest } = given;
  const capturing = made(
    startCapture({
      ...rest,
      ...holds(CAPTURE_PACKAGE),
      record: recordOf(CAPTURE_PACKAGE, [INFORMATION]),
      items: itemsOf(CAPTURE_PACKAGE, CAPTURE_ITEMS),
      files: captured,
      derived: derivedOf(CAPTURE_PACKAGE),
    }),
  );
  const gathering = made(
    startGathering({
      ...rest,
      ...holds(GATHERING_PACKAGE),
      record: recordOf(GATHERING_PACKAGE, []),
      capturing,
    }),
  );
  const reviewing = made(
    startReview({
      ...rest,
      ...holds(REVIEW_PACKAGE),
      record: recordOf(REVIEW_PACKAGE, []),
      derived: derivedOf(REVIEW_PACKAGE),
      capturing,
      gathering,
    }),
  );
  const withholding = made(
    startWithholding({
      ...rest,
      ...holds(WITHHOLDING_PACKAGE),
      record: recordOf(WITHHOLDING_PACKAGE, []),
      capturing,
      gathering,
      reviewing,
    }),
  );
  return {
    capturing,
    gathering,
    reviewing,
    withholding,
    rawFiles: rawFiles(capturing),
    waitingFiles: waitingFiles(capturing),
    registerFileUse: (reader) => registerFileUse(capturing, reader),
  };
}

/** The declarations of the family, for the lists a world keeps: what it binds, and what a package above depends on. */
export const CAPTURE_FAMILY: readonly OfTheFamily[] = [
  CAPTURE_PACKAGE,
  GATHERING_PACKAGE,
  REVIEW_PACKAGE,
  WITHHOLDING_PACKAGE,
];

/** What the family's exported rows name, for a world that makes an export or puts one back. */
export const CAPTURE_FAMILY_READINGS: readonly OwnerReadings[] = [CAPTURE_READINGS];

/** What the family does over its own tables once a team's copy is put back. */
export const captureFamilyRebuilds = ({ capturing }: CaptureFamily): readonly OwnerRebuild[] => [
  captureRebuild(capturing),
];
