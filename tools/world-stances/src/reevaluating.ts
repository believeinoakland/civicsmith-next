// `slice/reevaluation` in a world of `tools/world`, with the docket, other teams' cases and the steps that
// it reads. `tools/world` starts none of them, so they are started here by hand.
import type { BundleType } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { DOCKET_PACKAGE, startDocket } from "@civicsmith/slice-docket";
import { IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import { IMPORT_KEEPING_PACKAGE, startImportKeeping } from "@civicsmith/slice-import-keeping";
import { REEVALUATION_ITEMS, REEVALUATION_PACKAGE, startReevaluation } from "@civicsmith/slice-reevaluation";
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
import { renditionsOf } from "@civicsmith/world-drafts";

/** A package's own holds, with the kinds of bundle it declares. */
const own = (w: World, of: PackageDeclaration, types: readonly BundleType[] = []) => {
  const { store, ops, scheduler, record } = w.holds(of);
  return { store: store as never, ops, scheduler, record: record(types) };
};
/** What each of these is given of the world alike. */
const given = (w: World) => {
  const { authority, clock, randomness, demandKinds, demandKnown, jurisdiction, team } = w;
  const { contribute, position, owners, hidden, counselMatter, activeMember, joined, fence } = authority;
  return {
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
};

/** The steps, whose handle the packages above take as well. */
export const stepsOf = starter("slice-steps", (w) =>
  value(
    startSteps({
      ...given(w),
      ...own(w, STEPS_PACKAGE),
      work: w.holds(STEPS_PACKAGE).work([STEP_WORK]),
      items: w.holds(STEPS_PACKAGE).items(STEPS_ITEMS),
    }),
  ),
);

/** A published case's docket, as its owners keep it. */
export const docketOf = starter("slice-docket", (w) =>
  value(
    startDocket({
      ...given(w),
      ...own(w, DOCKET_PACKAGE),
      sources: sourcesOf(w),
      attesting: attestingOf(w),
      renditions: renditionsOf(w),
      docket: publicDocketOf(w),
      today: () => at(w.clock.now()).slice(0, 10),
    }),
  ),
);
const importsOf = starter("slice-import", (w) => {
  const { held, writing } = value(
    startImportKeeping({ ...given(w), ...own(w, IMPORT_KEEPING_PACKAGE), files: w.files("imported") }),
  );
  return value(startImport({ ...given(w), ...own(w, IMPORT_PACKAGE), held, writing }));
});
/** Other teams' cases. */
export const importingOf = (w: World) => importsOf(w).importing;

export const reevaluatingOf = starter("slice-reevaluation", (w) => {
  const gives = given(w);
  return value(
    startReevaluation({
      ...gives,
      ...own(w, REEVALUATION_PACKAGE),
      items: w.holds(REEVALUATION_PACKAGE).items(REEVALUATION_ITEMS),
      published: publicDocketOf(w),
      docket: docketOf(w),
      importing: importingOf(w),
      steps: stepsOf(w),
      norms: normsOf(w),
      obligations: obligationsOf(w),
      analysis: analysisOf(w),
    }),
  );
});
