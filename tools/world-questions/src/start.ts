// The one starter of `slice/question-keeping`, `slice/inquiry`, `slice/question-reading` and `slice/citing`, for every
// test's world: each over the holds the world gives it. A world says what is true in it, and takes the handles of the
// three and what the family makes for others; which of them needs what, and which starts first, stands here alone. It
// stands apart from `tools/world`, which rests on packages whose own tests start inquiry.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Capturing } from "@civicsmith/intake-capture";
import type { Interpreting, PurposeWordsReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ContributeReader,
  EveryProjectReader,
  HiddenReader,
  PositionReader,
  ProjectFence,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { QuestionCheck } from "@civicsmith/kernel-credentials";
import type { DimensionHold, DimensionsReader } from "@civicsmith/kernel-dimension";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Bias } from "@civicsmith/slice-bias";
import {
  bindQuestionOpener,
  CITING_ITEMS,
  CITING_PACKAGE,
  CITING_READINGS,
  type Citing,
  type QuestionOpener,
  startCiting,
  VERSION_WORK,
} from "@civicsmith/slice-citing";
import type { CitedReader, Contents } from "@civicsmith/slice-content";
import {
  type DemandKindReader,
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_READINGS,
  INQUIRY_TYPES,
  type Inquiries,
  type InstanceNamer,
  type OwnMatterReader,
  startInquiry,
} from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import {
  QUESTION_KEEPING_PACKAGE,
  QUESTION_KEEPING_READINGS,
  startQuestionKeeping,
} from "@civicsmith/slice-question-keeping";
import {
  citedReader,
  purposeWordsReader,
  QUESTION_READING_PACKAGE,
  QUESTION_READING_READINGS,
  type QuestionReading,
  questionCheck,
  restingReader,
  startQuestionReading,
} from "@civicsmith/slice-question-reading";
import { type Analysis, calculationsOutside } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";
import { dutiesOutside, type Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly (typeof VERSION_WORK)[];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first five make a package's own holds by its declaration, and each is asked at most once for
 *  each package. */
export type QuestionFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  readonly dimensions: DimensionsReader;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly provenance: Provenance;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly sources: Sources;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly money: Money;
  readonly time: Time;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly everyProject: EveryProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
  /** How the rows that legs of a world's questions name stand, by the letters their ids begin with, beside obligations
   *  and calculations. Left out, nobody is told to whom a leg on another row is limited, and it is shown to no one. */
  readonly rows?: Readonly<Record<string, OutsideReader>>;
  /** What a question was raised from is called. Left out, an item names none of it. */
  readonly named?: InstanceNamer;
};

/** The handles of the three that others use, and what the family makes for the packages beneath and above it. A world
 *  registers the readers it needs itself, since some leave one out on purpose. */
export type QuestionFamily = {
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  /** For `registerCited` of `slice/content`. */
  readonly cited: CitedReader;
  /** For `registerRestingReader` of `intake/withholding`, under each name of `QUESTION_FAMILY_RESTING`. */
  readonly resting: RestingReader;
  /** For `registerPurposeWords` of `intake/interpretation`. */
  readonly purposeWords: PurposeWordsReader;
  /** For `registerQuestionCheck` of `kernel/credentials`. */
  readonly questionCheck: QuestionCheck;
  /** Makes a package's hold on the questions it opens. Asked once for each package. */
  readonly openerOf: (owner: PackageName) => QuestionOpener;
};

const QUESTION_KEEPING = { of: QUESTION_KEEPING_PACKAGE, bundles: INQUIRY_TYPES, kinds: [], items: [] };
const INQUIRY = { of: INQUIRY_PACKAGE, bundles: [], kinds: [], items: INQUIRY_ITEMS };
const QUESTION_READING = { of: QUESTION_READING_PACKAGE, bundles: [], kinds: [], items: [] };
const CITING = { of: CITING_PACKAGE, bundles: [], kinds: [VERSION_WORK], items: CITING_ITEMS };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the question family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the family over what a world gives, in the order the composition root starts it. */
export function startQuestionFamily(given: QuestionFamilyGiven): QuestionFamily {
  const { holds, recordOf, dimensionOf, workOf, itemsOf, rows = {}, named = async () => null, ...rest } = given;
  const record = recordOf(QUESTION_KEEPING.of, QUESTION_KEEPING.bundles);
  const stands: OutsideReader = (asked) =>
    standsOutside(record, {
      DUT: dutiesOutside(rest.obligations, rest.whole),
      CALC: calculationsOutside(rest.analysis, rest.hidden, stands),
      ...rows,
    })(asked);
  const work = workOf(QUESTION_KEEPING.of, QUESTION_KEEPING.kinds);
  const { held, writing } = made(
    startQuestionKeeping({ ...rest, ...holds(QUESTION_KEEPING.of), record, work, stands }),
  );
  const inquiries = made(
    startInquiry({
      ...rest,
      ...holds(INQUIRY.of),
      items: itemsOf(INQUIRY.of, INQUIRY.items),
      held,
      writing,
      named,
    }),
  );
  const reading = made(
    startQuestionReading({
      ...rest,
      ...holds(QUESTION_READING.of),
      record: recordOf(QUESTION_READING.of, QUESTION_READING.bundles),
      dimension: dimensionOf(QUESTION_READING.of),
      held,
      inquiries,
    }),
  );
  const citing = made(
    startCiting({
      ...rest,
      ...holds(CITING.of),
      // A world has no assistant, so nothing was found, and what an AI had read isn't kept.
      finds: () => [],
      proposalsRead: (_, proposals) => proposals.map(() => ({ read: [], cut: true })),
      work: workOf(CITING.of, CITING.kinds),
      items: itemsOf(CITING.of, CITING.items),
      held,
      writing,
      inquiries,
      reading,
    }),
  );
  return {
    inquiries,
    reading,
    citing,
    cited: citedReader(reading),
    resting: restingReader(reading),
    purposeWords: purposeWordsReader(reading),
    questionCheck: questionCheck(reading),
    openerOf: (owner) => made(bindQuestionOpener(citing, owner)),
  };
}

/** The declarations of the family, for the lists a world keeps: what it binds, and what a package above depends on. */
export const QUESTION_FAMILY: readonly OfTheFamily[] = [
  QUESTION_KEEPING.of,
  INQUIRY.of,
  QUESTION_READING.of,
  CITING.of,
];

/** Each with the bundles, the kinds of work and the kinds of items that its holds are made with, for a world that makes
 *  its holds from lists of its own. */
export const QUESTION_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
  readonly items: ItemKinds;
}[] = [QUESTION_KEEPING, INQUIRY, QUESTION_READING, CITING];

/** The packages of the family whose own things may rest on a document, for the `resting` a world gives
 *  `startCaptureFamily`: one named there whose reader is never registered would let no document be limited. */
export const QUESTION_FAMILY_RESTING: readonly PackageName[] = [INQUIRY.of.name];

/** What the family's exported rows name, in the order of the declarations, for a world that makes an export or puts one
 *  back. */
export const QUESTION_FAMILY_READINGS: readonly OwnerReadings[] = [
  QUESTION_KEEPING_READINGS,
  INQUIRY_READINGS,
  QUESTION_READING_READINGS,
  CITING_READINGS,
];
