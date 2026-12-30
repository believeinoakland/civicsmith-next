// The one starter of `substrate/norms` and `substrate/norm-binding`, for every test's world: each over the holds the
// world gives it. A world says what is true in it, and takes the two handles; which of the two needs what stands here
// alone. It stands apart from `tools/world`, which rests on packages whose own tests start norms.
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { Clock, MeaningScope, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { WorkHold, WorkKind } from "@civicsmith/kernel-work";
import type { Entities, EntityId, JurisdictionReader } from "@civicsmith/substrate-entities";
import {
  NORM_BINDING_PACKAGE,
  NORMS_WORK_KIND,
  type NormBindings,
  type PartsReader,
  startNormBinding,
  type TakenBackReader,
} from "@civicsmith/substrate-norm-binding";
import { NORM_BUNDLE, NORMS_PACKAGE, type Norms, startNorms } from "@civicsmith/substrate-norms";
import type { Time } from "@civicsmith/substrate-time";

/** One of the two packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly WorkKind<JsonValue, JsonValue>[];

/** What a world gives. The first five make a package's own hold by its declaration, and each is asked at most once for
 *  each package. `readAs` answers the office read in a corrected one's place (`officeReadAs`): a world where an office is
 *  corrected gives it, and without it every body is read as itself. `partsOf` answers what a body is part of
 *  (`PartsReader`): without it none is part of another. `takenBackBy` answers what took an event back (`TakenBackReader`):
 *  without it nothing did. */
export type NormsFamilyGiven = {
  readonly storeOf: (of: OfTheFamily) => PackageStore;
  readonly opsOf: (of: OfTheFamily) => PackageOps;
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly time: Time;
  readonly jurisdiction: JurisdictionReader;
  readonly readAs?: (body: EntityId) => EntityId;
  readonly partsOf?: PartsReader;
  readonly takenBackBy?: TakenBackReader;
  readonly clock: Clock;
};

/** The two handles. `norms` is open for the layers' kinds: the world registers its layers, and then calls
 *  `openNorms`. */
export type NormsFamily = { readonly norms: Norms; readonly bindings: NormBindings };

const NORMS = { of: NORMS_PACKAGE, bundles: [NORM_BUNDLE], kinds: [] };
const BINDING = { of: NORM_BINDING_PACKAGE, bundles: [], kinds: [NORMS_WORK_KIND] };

const NO_PARTS: PartsReader = () => ({ lines: [], removed: [] });

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the norms family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the two over what a world gives, in the order the composition root starts them. */
export function startNormsFamily(given: NormsFamilyGiven): NormsFamily {
  const { storeOf, opsOf, recordOf, dimensionOf, workOf, ...rest } = given;
  const { readAs = (body) => body, partsOf = NO_PARTS, takenBackBy = () => [], ...both } = rest;
  const norms = made(
    startNorms({
      ...both,
      store: storeOf(NORMS.of),
      ops: opsOf(NORMS.of),
      record: recordOf(NORMS.of, NORMS.bundles),
      dimension: dimensionOf(NORMS.of),
    }),
  );
  const bindings = made(
    startNormBinding({
      ...both,
      store: storeOf(BINDING.of),
      ops: opsOf(BINDING.of),
      record: recordOf(BINDING.of, BINDING.bundles),
      work: workOf(BINDING.of, BINDING.kinds),
      norms,
      partsOf,
      takenBackBy,
      readAs,
    }),
  );
  return { norms, bindings };
}

/** The two declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const NORMS_FAMILY: readonly OfTheFamily[] = [NORMS.of, BINDING.of];

/** The two with the bundles and the kinds of work that each one's holds are made with, for a world that makes its holds
 *  from lists of its own. */
export const NORMS_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
}[] = [NORMS, BINDING];
