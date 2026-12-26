// `slice/reevaluation` in a world of `tools/world`, with the docket, other teams' cases and the steps that
// it reads. `tools/world` starts none of them, so they are started here by hand.
import type { BundleType } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { DOCKET_PACKAGE, startDocket } from "@civicsmith/slice-docket";
import { DOCKET_SIGNING_ITEMS, DOCKET_SIGNING_PACKAGE, startDocketSigning } from "@civicsmith/slice-docket-signing";
import { IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import { IMPORT_KEEPING_PACKAGE, startImportKeeping } from "@civicsmith/slice-import-keeping";
import { REEVALUATION_ITEMS, REEVALUATION_PACKAGE, startReevaluation } from "@civicsmith/slice-reevaluation";
import type { Renditions } from "@civicsmith/slice-renditions";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import { at, starter, value, type World } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, gatheringOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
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

/** What each package here is given of the world, beside its own holds. */
function givenOf(w: World) {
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
    publicDocket: publicDocketOf(w),
    // Nothing is filed or signed in these worlds, and the copies in which a document travels are asked for by that alone.
    renditions: {} as Renditions,
    today: () => at(clock.now()).slice(0, 10),
    whole: w.whole,
  };
  return { gives, own };
}

/** The steps, whose handle the packages above take as well. */
export const stepsOf = starter("slice-steps", (w) => {
  const { gives, own } = givenOf(w);
  return value(
    startSteps({
      ...gives,
      ...own(STEPS_PACKAGE),
      work: w.holds(STEPS_PACKAGE).work([STEP_WORK]),
      items: w.holds(STEPS_PACKAGE).items(STEPS_ITEMS),
    }),
  );
});

const started = starter("slice-reevaluation", (w) => {
  const { gives, own } = givenOf(w);
  const docket = value(
    startDocket({
      ...gives,
      ...own(DOCKET_PACKAGE),
      sources: sourcesOf(w),
      attesting: attestingOf(w),
      docket: gives.publicDocket,
    }),
  );
  const signing = value(
    startDocketSigning({
      ...gives,
      ...own(DOCKET_SIGNING_PACKAGE),
      items: w.holds(DOCKET_SIGNING_PACKAGE).items(DOCKET_SIGNING_ITEMS),
      docket,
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
  const steps = stepsOf(w);
  const reevaluating = value(
    startReevaluation({
      ...gives,
      ...own(REEVALUATION_PACKAGE),
      items: w.holds(REEVALUATION_PACKAGE).items(REEVALUATION_ITEMS),
      published: gives.publicDocket,
      docket,
      signing,
      importing: importing.importing,
      steps,
      norms: normsOf(w),
      obligations: obligationsOf(w),
      analysis: analysisOf(w),
    }),
  );
  return { reevaluating, importing: importing.importing, keeping: writing };
});
export const reevaluatingOf = (w: World) => started(w).reevaluating;
/** Other teams' cases, and how this team stands to each. */
export const importingOf = (w: World) => started(w).importing;
/** What keeps an edition of another team's, and what its pages say, for a test that has one. */
export const keepingImportsOf = (w: World) => started(w).keeping;
