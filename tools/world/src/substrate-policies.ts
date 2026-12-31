import {
  type KindRegistration,
  keptTexts,
  type LayerRegistration,
  openNorms,
  registerLayer,
  takenBackBy,
} from "@civicsmith/substrate-norms";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { STANDARDS_PACKAGE, startStandards } from "@civicsmith/substrate-standards";
import { startNormsFamily } from "@civicsmith/world-norms";
import { dimensionOf, everyDimension } from "./kernel-dimension.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { timeOf } from "./substrate-time.ts";
import { keptOf, packageName, readAsOf, starter, value, type World } from "./world.ts";

const kind = (k: KindRegistration["kind"], imposes = false): KindRegistration => ({
  kind: k,
  imposes,
  restrictable: false,
  textKeptInTeam: null,
});
const layer = (words: string, kinds: readonly KindRegistration[], roles: LayerRegistration["roles"] = []) => ({
  layer: packageName(words),
  kinds,
  roles,
  own: [],
  detail: {},
});

/** Norms, whom they bind, standards and policies start together, since norms open only once every layer is registered. The layers
 *  of law and of judgments are stood in for by their kinds, and what repeals, renumbers or recodifies a law: `laws` is law's hold,
 *  by which that and a law's own detail are written. */
const started = starter("substrate-policies", (w) => {
  const reading = readAsOf(w);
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
    readAs: (body) => reading.office(body),
    partsOf: (ctx, body) => reading.parts(ctx, body),
    takenBackBy: takenBackBy(timeOf(w), everyDimension(w)),
    clock: w.clock,
  });
  const laws = value(
    registerLayer(
      norms,
      layer(
        "substrate-law",
        [kind("statute", true), kind("ordinance", true), kind("court")],
        (["repeals", "renumbers", "recodifies"] as const).map((role) => ({ role, from: null, to: null })),
      ),
    ),
  );
  value(registerLayer(norms, layer("substrate-judgments", [kind("agency")])));
  const policies = value(
    startPolicies(w.holds(POLICIES_PACKAGE).ops, norms, w.jurisdiction, entitiesOf(w), w.authority.sees),
  );
  const standards = value(startStandards(w.holds(STANDARDS_PACKAGE).ops, norms, bindings));
  value(openNorms(norms));
  keptOf(w).texts = () => keptTexts(norms);
  return { norms, bindings, laws, policies, standards };
});
export const normsOf = (w: World) => started(w).norms;
/** Whom a norm binds, and what is proposed of norms. */
export const bindingsOf = (w: World) => started(w).bindings;
export const lawsOf = (w: World) => started(w).laws;
export const policiesOf = (w: World) => started(w).policies;
export const standardsOf = (w: World) => started(w).standards;
