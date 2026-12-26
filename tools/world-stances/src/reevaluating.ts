// `slice/reevaluation` in a world of `tools/world`, with the docket, other teams' cases and the steps that
// it reads. `tools/world` starts none of them, so they are started here by hand.
import type { BundleType } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { DOCKET_ITEMS, DOCKET_PACKAGE, RESPONSE_WORK, startDocket } from "@civicsmith/slice-docket";
import { IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import { IMPORT_KEEPING_PACKAGE, startImportKeeping } from "@civicsmith/slice-import-keeping";
import { REEVALUATION_ITEMS, REEVALUATION_PACKAGE, startReevaluation } from "@civicsmith/slice-reevaluation";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import { at, starter, value, type World } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, gatheringOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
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

const started = starter("slice-reevaluation", (w) => {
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
  const { held, writing } = value(
    startImportKeeping({ ...gives, ...own(IMPORT_KEEPING_PACKAGE), files: w.files("imported") }),
  );
  const importing = value(
    startImport({
      ...gives,
      ...own(IMPORT_PACKAGE),
      held,
      writing,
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
  const reevaluating = value(
    startReevaluation({
      ...gives,
      ...own(REEVALUATION_PACKAGE),
      items: w.holds(REEVALUATION_PACKAGE).items(REEVALUATION_ITEMS),
      published: publicDocketOf(w),
      docket,
      importing: importing.importing,
      steps,
      norms: normsOf(w),
      obligations: obligationsOf(w),
      analysis: analysisOf(w),
    }),
  );
  const beneathArrivals = { held, writing, within: importing.within };
  return { reevaluating, importing: importing.importing, beneathArrivals, docket, steps };
});
export const reevaluatingOf = (w: World) => started(w).reevaluating;
/** Other teams' cases, and how this team stands to each. */
export const importingOf = (w: World) => started(w).importing;
/** What `slice/import-arrivals`, which isn't started here, is given of other teams' cases. */
export const beneathArrivalsOf = (w: World) => started(w).beneathArrivals;
/** A published case's docket, and the steps, whose handles the packages above take as well. */
export const docketOf = (w: World) => started(w).docket;
export const stepsOf = (w: World) => started(w).steps;
