// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { CASE_DRAFTS_PACKAGE } from "@civicsmith/slice-case-drafts";
import { bindingResolver } from "@civicsmith/substrate-datasets";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, packageName, starter, value, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, gatheringOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { contentsOf } from "@civicsmith/world/slice-content";
import { questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf, datasetsOf } from "@civicsmith/world/substrate-analysis";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { timeOf } from "@civicsmith/world/substrate-time";
import { caseDraftsOf, DRAFTS_FORGETTERS, renditionsOf, reviewCopiesOf } from "@civicsmith/world-drafts";
import { stancesOf } from "@civicsmith/world-stances";
import { CASE_EVIDENCE_ITEMS, CASE_EVIDENCE_PACKAGE, startCaseEvidence } from "../../contract.ts";

export const evidenceOf = starter("slice-case-evidence", (w) => {
  const own = w.holds(CASE_EVIDENCE_PACKAGE);
  const { authority } = w;
  return value(
    startCaseEvidence({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_EVIDENCE_ITEMS),
      caseDrafts: caseDraftsOf(w),
      copies: reviewCopiesOf(w),
      publication: publicationOf(w),
      stances: stancesOf(w),
      reading: questionReadingOf(w),
      contents: contentsOf(w),
      renditions: renditionsOf(w),
      // Nothing here asks a register: what a row states is told to whoever composes the case.
      registers: {} as never,
      capturing: capturingOf(w),
      gathering: gatheringOf(w),
      withholding: withholdingOf(w),
      attesting: attestingOf(w),
      safety: safetyOf(w),
      text: textKeepingOf(w),
      sources: sourcesOf(w),
      provenance: provenanceOf(w),
      analysis: analysisOf(w),
      norms: normsOf(w),
      obligations: obligationsOf(w),
      ties: tiesOf(w),
      time: timeOf(w),
      money: moneyOf(w),
      dimensions: everyDimension(w),
      bindingOf: bindingResolver(datasetsOf(w)),
      contribute: authority.contribute,
      position: authority.position,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      cover: authority.cover,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
});

/** The package above, which prepares a case and closes it, in its project's scope. */
export const PREPARING: PackageDeclaration<"project"> = {
  name: packageName("slice-preparing"),
  scope: "project",
  tables: [],
  idKinds: [],
  dependsOn: [CASE_DRAFTS_PACKAGE.name, CASE_EVIDENCE_PACKAGE.name],
};

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const w = begin(state, env, { forgetters: DRAFTS_FORGETTERS, ...given });
  evidenceOf(w);
  // Bound with every other, before the first call.
  void w.holds(PREPARING).store;
  return w;
}
