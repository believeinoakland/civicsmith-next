// The one starter of `intake/text`, `intake/interpretation` and `intake/acquisition`, for every test's world: each over
// the holds the world gives it and over what `tools/world-capture` answered. A world says what is true in it, and takes
// the three handles; which of the three needs what, and which starts first, stands here alone. It stands apart from
// `tools/world`, which rests on packages whose own tests start acquisition.
import type { OcrClient } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  ACQUISITION_READINGS,
  type Acquiring,
  acquisitionRebuild,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import {
  INTERPRETATION_PACKAGE,
  INTERPRETATION_READINGS,
  type Interpreting,
  interpretationRebuild,
  READING_WORK,
  startInterpretation,
  type ViewReader,
} from "@civicsmith/intake-interpretation";
import {
  type KeptTexts,
  registerKeptTexts,
  startText,
  TEXT_PACKAGE,
  TEXT_READINGS,
  type TextKeeping,
  textRebuild,
} from "@civicsmith/intake-text";
import type { ContributeReader, PositionReader } from "@civicsmith/kernel-authority";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { PackageOps } from "@civicsmith/kernel-ops";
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
import type { Looks } from "@civicsmith/slice-looks";
import type { CaptureFamily } from "@civicsmith/world-capture";

/** One of the three packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<CorpusScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly (typeof READING_WORK)[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first four make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type AcquisitionFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  /** What `startCaptureFamily` answered, or these three of it. */
  readonly capture: Pick<CaptureFamily, "capturing" | "reviewing" | "withholding">;
  readonly safety: FileSafety;
  readonly looks: Looks;
  /** The workers that read PDFs and scans, each `null` in a world that has none. */
  readonly pdf: PdfWorker | null;
  readonly ocr: OcrClient | null;
  readonly build: string | null;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  /** Which texts are kept inside the team (`keptTexts` of `substrate/norms`); none in a world that leaves it out. */
  readonly kept?: KeptTexts;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The three handles. What a world fills beside them, the index of texts, the listener to readings
 *  and the slots of other packages, it registers itself, with the handle of the package whose item it is. */
export type AcquisitionFamily = {
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly acquiring: Acquiring;
};

const TEXT = { of: TEXT_PACKAGE, bundles: [], kinds: [], items: [] };
const INTERPRETATION = { of: INTERPRETATION_PACKAGE, bundles: [], kinds: [READING_WORK], items: [] };
const ACQUISITION = { of: ACQUISITION_PACKAGE, bundles: [], kinds: [], items: ACQUISITION_ITEMS };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the acquisition family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the three over what a world gives, in the order the composition root starts them. */
export function startAcquisitionFamily(given: AcquisitionFamilyGiven): AcquisitionFamily {
  const { holds, recordOf, workOf, itemsOf, capture } = given;
  const { safety, looks, pdf, ocr, build, view, contribute, position, clock, randomness } = given;
  const { capturing, reviewing, withholding } = capture;
  const beneath = { capturing, withholding, safety, clock, randomness };
  const { text, landing } = made(
    startText({ ...beneath, ...holds(TEXT.of), record: recordOf(TEXT.of, TEXT.bundles), ocr: ocr !== null }),
  );
  registerKeptTexts(text, given.kept ?? (() => () => null));
  const { interpreting, kinds } = made(
    startInterpretation({
      ...beneath,
      ...holds(INTERPRETATION.of),
      record: recordOf(INTERPRETATION.of, INTERPRETATION.bundles),
      work: workOf(INTERPRETATION.of, INTERPRETATION.kinds),
      reviewing,
      text,
      looks,
      view,
      contribute,
    }),
  );
  const acquiring = made(
    startAcquisition({
      ...beneath,
      ...holds(ACQUISITION.of),
      record: recordOf(ACQUISITION.of, ACQUISITION.bundles),
      items: itemsOf(ACQUISITION.of, ACQUISITION.items),
      reviewing,
      looks,
      text,
      landing,
      kinds,
      pdf,
      ocr,
      build,
      contribute,
      position,
    }),
  );
  return { text, interpreting, acquiring };
}

/** The three declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const ACQUISITION_FAMILY: readonly OfTheFamily[] = [TEXT.of, INTERPRETATION.of, ACQUISITION.of];

/** The three with the bundles, the kinds of work and the kinds of items that each one's holds are made with, for a world
 *  that makes its holds from lists of its own. */
export const ACQUISITION_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
  readonly items: ItemKinds;
}[] = [TEXT, INTERPRETATION, ACQUISITION];

/** The packages of the family that say how they forget a document, for the `forgetters` a world gives
 *  `startCaptureFamily`: one named there that never says it would let no document be expunged. */
export const ACQUISITION_FAMILY_FORGETTERS: readonly PackageName[] = [INTERPRETATION, ACQUISITION, TEXT].map(
  ({ of }) => of.name,
);

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const ACQUISITION_FAMILY_READINGS: readonly OwnerReadings[] = [
  TEXT_READINGS,
  INTERPRETATION_READINGS,
  ACQUISITION_READINGS,
];

/** What the family does over its own tables once a team's copy is put back. */
export const acquisitionFamilyRebuilds = ({
  text,
  interpreting,
  acquiring,
}: AcquisitionFamily): readonly OwnerRebuild[] => [
  textRebuild(text),
  interpretationRebuild(interpreting),
  acquisitionRebuild(acquiring),
];
