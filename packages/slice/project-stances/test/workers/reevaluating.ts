// `slice/reevaluation` in this package's world, with the docket, other teams' cases and the steps that
// it reads. `tools/world` starts none of them, so they are started here by hand.
import { FETCH_PACKAGE, startFetch } from "@civicsmith/intake-fetch";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import type { BundleType } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { DOCKET_ITEMS, DOCKET_PACKAGE, RESPONSE_WORK, startDocket } from "@civicsmith/slice-docket";
import { IMPORT_ITEMS, IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import { IMPORT_KEEPING_PACKAGE, startImportKeeping } from "@civicsmith/slice-import-keeping";
import { REEVALUATION_PACKAGE, startReevaluation } from "@civicsmith/slice-reevaluation";
import {
  OPERATIONS_BUNDLES,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import { actor, at, starter, value, type World } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, gatheringOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { inboxOf, sourcesOf } from "@civicsmith/world/intake-sources";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionsOf } from "@civicsmith/world/slice-contradiction";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf, publicDocketOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";

/** Fetch with nobody yet asked whether a request made unattended is allowed, which the standing acts answer: in
 *  `tools/world` that is answered already. It has a kernel of its own, and nothing is fetched through it. */
function ungated(w: World) {
  const { contribute, activeMember, memberContributes } = w.authority;
  return value(
    startFetch({
      store: w.holds(FETCH_PACKAGE).store,
      ops: value(bindOpsPackage(createOps(w.clock), FETCH_PACKAGE)),
      ...{ contribute, activeMember, memberContributes, clock: w.clock, randomness: w.randomness },
      ownHosts: () => [],
      locale: () => null,
      ownNetwork: {} as never,
      browser: {} as never,
      settings: { appetitePerMinute: 60 },
    }),
  );
}

export const reevaluatingOf = starter("slice-reevaluation", (w) => {
  const { authority, clock, randomness, demandKinds, demandKnown, jurisdiction, team } = w;
  const { contribute, position, owners, hidden, counselMatter, activeMember, joined, fence } = authority;
  const own = (of: PackageDeclaration, types: readonly BundleType[] = []) => {
    const { store, ops, scheduler, record } = w.holds(of);
    return { store: store as never, ops, scheduler, record: record(types) };
  };
  const gives = {
    ...{ contribute, position, owners, hidden, counselMatter, activeMember, joined, fence: fence as never },
    ...{ clock, randomness, demandKinds, demandKnown, jurisdiction: () => jurisdiction().view as never, team },
    capturing: capturingOf(w),
    gathering: gatheringOf(w),
    reviewing: reviewingOf(w),
    withholding: withholdingOf(w),
    safety: safetyOf(w),
    provenance: provenanceOf(w),
    contents: contentsOf(w),
    inquiries: inquiriesOf(w),
    reading: questionReadingOf(w),
    contradictions: contradictionsOf(w),
    publication: publicationOf(w),
    looks: looksOf(w),
    entities: entitiesOf(w),
    fetching: fetchingOf(w),
  };
  const docket = value(
    startDocket({
      ...gives,
      ...own(DOCKET_PACKAGE),
      work: w.holds(DOCKET_PACKAGE).work([RESPONSE_WORK]),
      items: w.holds(DOCKET_PACKAGE).items(DOCKET_ITEMS),
      inbox: inboxOf(w),
      sources: sourcesOf(w),
      attesting: attestingOf(w),
      docket: publicDocketOf(w),
      today: () => at(clock.now()).slice(0, 10),
    }),
  );
  const acts = value(
    startStandingActs({
      ...gives,
      ...own(STANDING_ACTS_PACKAGE, OPERATIONS_BUNDLES),
      items: w.holds(STANDING_ACTS_PACKAGE).items(STANDING_ACTS_ITEMS),
      fetching: ungated(w),
      custody: () => ({ administrators: [actor("ann")], founder: null }),
    }),
  );
  const { held, writing } = value(
    startImportKeeping({ ...gives, ...own(IMPORT_KEEPING_PACKAGE), files: w.files("imported") }),
  );
  const importing = value(
    startImport({
      ...gives,
      ...own(IMPORT_PACKAGE),
      items: w.holds(IMPORT_PACKAGE).items(IMPORT_ITEMS),
      held,
      writing,
      acts,
    }),
  );
  const steps = value(
    startSteps({
      ...gives,
      ...own(STEPS_PACKAGE),
      work: w.holds(STEPS_PACKAGE).work([STEP_WORK]),
      items: w.holds(STEPS_PACKAGE).items(STEPS_ITEMS),
    }),
  );
  return value(
    startReevaluation({
      ...gives,
      ...own(REEVALUATION_PACKAGE),
      // Nothing here asks for its items, which its own tests show.
      items: w.holds(REEVALUATION_PACKAGE).items([]) as never,
      published: publicDocketOf(w),
      docket,
      importing: importing.importing,
      steps,
      norms: normsOf(w),
      obligations: obligationsOf(w),
      analysis: analysisOf(w),
    }),
  );
});
