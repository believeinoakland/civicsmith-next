import { type KindRegistration, keptTexts, openNorms, registerLayer } from "@civicsmith/substrate-norms";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { startNormsFamily } from "@civicsmith/world-norms";
import { dimensionOf } from "./kernel-dimension.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { timeOf } from "./substrate-time.ts";
import { keptOf, packageName, starter, value, type World } from "./world.ts";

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

/** Norms, whom they bind, and policies start together, since norms open only once every layer is registered. The layers
 *  of law, of judgments and of standards are stood in for by their kinds alone, every standard being one whose text is
 *  kept inside the team: `laws` is law's hold, by which a law's own detail is written. */
const started = starter("substrate-policies", (w) => {
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => w.holds(of).store,
    opsOf: (of) => w.holds(of).ops,
    recordOf: (of, bundles) => w.holds(of).record(bundles),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    provenance: provenanceOf(w),
    entities: entitiesOf(w),
    time: timeOf(w),
    jurisdiction: w.jurisdiction,
    clock: w.clock,
  });
  const laws = value(
    registerLayer(norms, layer("substrate-law", [kind("statute", true), kind("ordinance", true), kind("court")])),
  );
  value(registerLayer(norms, layer("substrate-judgments", [kind("agency")])));
  const standard: KindRegistration = { ...kind("standard"), unbound: "benchmark", textKeptInTeam: () => true };
  value(registerLayer(norms, layer("substrate-standards", [standard])));
  const policies = value(
    startPolicies(w.holds(POLICIES_PACKAGE).ops, norms, w.jurisdiction, entitiesOf(w), w.authority.sees),
  );
  value(openNorms(norms));
  keptOf(w).texts = () => keptTexts(norms);
  return { norms, bindings, laws, policies };
});
export const normsOf = (w: World) => started(w).norms;
/** Whom a norm binds, and what is proposed of norms. */
export const bindingsOf = (w: World) => started(w).bindings;
export const lawsOf = (w: World) => started(w).laws;
export const policiesOf = (w: World) => started(w).policies;
