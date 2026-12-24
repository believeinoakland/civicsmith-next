import { NORMS_WORK_KIND } from "@civicsmith/substrate-norm-binding";
import {
  type KindRegistration,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  openNorms,
  registerLayer,
  startNorms,
} from "@civicsmith/substrate-norms";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { dimensionOf } from "./kernel-dimension.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { timeOf } from "./substrate-time.ts";
import { packageName, starter, value, type World } from "./world.ts";

const kind = (k: KindRegistration["kind"], imposes = false): KindRegistration => ({
  kind: k,
  unbound: "undetermined",
  imposes,
  restrictable: false,
  textKeptInTeam: null,
});
const layer = (words: string, kinds: readonly KindRegistration[]) => ({
  layer: packageName(words),
  kinds,
  roles: [],
  own: [],
  detail: {},
});

/** Norms and policies start together, since norms open only once every layer is registered. The layers of law and of
 *  judgments are stood in for by their kinds alone: `laws` is law's hold, by which a law's own detail is written. */
const started = starter("substrate-policies", (w) => {
  const own = w.holds(NORMS_PACKAGE);
  const norms = value(
    startNorms({
      store: own.store,
      ops: own.ops,
      record: own.record([NORM_BUNDLE]),
      dimension: dimensionOf(w, NORMS_PACKAGE),
      work: own.work([NORMS_WORK_KIND]),
      provenance: provenanceOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      jurisdiction: w.jurisdiction,
      clock: w.clock,
    }),
  );
  const laws = value(
    registerLayer(norms, layer("substrate-law", [kind("statute", true), kind("ordinance", true), kind("court")])),
  );
  value(registerLayer(norms, layer("substrate-judgments", [kind("agency")])));
  const policies = value(
    startPolicies(w.holds(POLICIES_PACKAGE).ops, norms, w.jurisdiction, entitiesOf(w), w.authority.sees),
  );
  value(openNorms(norms));
  return { norms, laws, policies };
});
export const normsOf = (w: World) => started(w).norms;
export const lawsOf = (w: World) => started(w).laws;
export const policiesOf = (w: World) => started(w).policies;
