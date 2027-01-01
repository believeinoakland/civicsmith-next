// The one starter of `slice/contradiction` and `slice/contradiction-acts`, for every test's world: each over the holds
// the world gives it, with what contradiction makes for the packages beneath registered. A world says what is true in
// it, and takes the two handles; which of the two needs what, and which starts first, stands here alone. It stands apart
// from `tools/world`, which starts far more than a world of its own may want.
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import { type Reviewing, registerContested } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import { registerRestingReader, type WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ContributeReader,
  HiddenReader,
  OwnMatterReader,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Citing, QuestionOpener } from "@civicsmith/slice-citing";
import type { Contents } from "@civicsmith/slice-content";
import {
  CONTRADICTION_PACKAGE,
  type Contradictions,
  contestedReader,
  restingReader,
  startContradiction,
  UNSEEN_ITEMS,
} from "@civicsmith/slice-contradiction";
import {
  CONTRADICTION_ACTS_PACKAGE,
  CONTRADICTION_ITEMS,
  CONTRADICTION_WORK,
  type ContradictionActs,
  startContradictionActs,
} from "@civicsmith/slice-contradiction-acts";
import type { DemandKindReader, Inquiries } from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";

/** One package of the family, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Kinds = readonly (typeof CONTRADICTION_WORK)[number][];
type ItemKinds = readonly ItemKind<string>[];

/** What a world gives. The first six make a package's own holds by its declaration, or by its name, and each is asked at
 *  most once for each package. `resting` are the packages the world gave `startCaptureFamily` by that name: the reader
 *  of what rests on a document is registered under each name of `CONTRADICTION_FAMILY_RESTING` that is among them. An
 *  amount in these worlds is read from a passage and never from a table's row, so the starter itself says that no table
 *  is bound and that none was declared from any document; and no answer in them shares a cover name, so it says that
 *  nobody has one. */
export type ContradictionFamilyGiven = {
  readonly holds: (of: OfTheFamily) => {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly scheduler: SchedulerHold;
  };
  readonly recordOf: (of: OfTheFamily) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly itemsOf: (of: OfTheFamily, kinds: ItemKinds) => ItemHold;
  readonly openerOf: (owner: PackageName) => QuestionOpener;
  readonly resting: readonly PackageName[];
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly contents: Contents;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly money: Money;
  readonly norms: Norms;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly ownMatter: OwnMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The two handles. What the first gives the second, by which a candidate is raised and acted on, no world is given. */
export type ContradictionFamily = {
  readonly contradictions: Contradictions;
  readonly acts: ContradictionActs;
};

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(done: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!done.ok) throw new Error(`contradiction's family was refused: ${JSON.stringify(done)}`);
  return done.value;
}

/** Starts the family over what a world gives, in the order the composition root starts it, and registers with
 *  `intake/review` and `intake/withholding` what contradiction makes for them. */
export function startContradictionFamily(given: ContradictionFamilyGiven): ContradictionFamily {
  const { holds, recordOf, dimensionOf, workOf, itemsOf, openerOf, resting, reviewing, ...rest } = given;
  const { contradictions, acting } = made(
    startContradiction({
      ...rest,
      bindings: () => ({ ok: true, value: null }),
      tables: () => [],
      cover: () => null,
      ...holds(CONTRADICTION_PACKAGE),
      record: recordOf(CONTRADICTION_PACKAGE),
      dimension: dimensionOf(CONTRADICTION_PACKAGE),
      work: workOf(CONTRADICTION_PACKAGE, []),
      items: itemsOf(CONTRADICTION_PACKAGE, UNSEEN_ITEMS),
    }),
  );
  const acts = made(
    startContradictionActs({
      ...rest,
      ...holds(CONTRADICTION_ACTS_PACKAGE),
      acting,
      record: recordOf(CONTRADICTION_ACTS_PACKAGE),
      work: workOf(CONTRADICTION_ACTS_PACKAGE, CONTRADICTION_WORK),
      items: itemsOf(CONTRADICTION_ACTS_PACKAGE, CONTRADICTION_ITEMS),
      opener: openerOf(CONTRADICTION_ACTS_PACKAGE.name),
    }),
  );
  for (const name of CONTRADICTION_FAMILY_RESTING)
    if (resting.includes(name)) made(registerRestingReader(rest.withholding, name, restingReader(contradictions)));
  made(registerContested(reviewing, contestedReader(contradictions)));
  return { contradictions, acts };
}

/** The declarations of the family, for the lists a world keeps: what it binds, and what a package above depends on. */
export const CONTRADICTION_FAMILY: readonly OfTheFamily[] = [CONTRADICTION_PACKAGE, CONTRADICTION_ACTS_PACKAGE];

/** The packages of the family whose own things may rest on a document, for the `resting` a world gives
 *  `startCaptureFamily`: one named there whose reader is never registered would let no document be limited. */
export const CONTRADICTION_FAMILY_RESTING: readonly PackageName[] = [CONTRADICTION_PACKAGE.name];
