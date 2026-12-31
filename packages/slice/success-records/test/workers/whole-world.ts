// The world of a whole case: `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation` for real over the
// world of this package, whose own slot fills theirs, as `app/plane` does. The team's outward acts alone are stood in for.

import { beginUpload, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { recordGiver } from "@civicsmith/intake-sources";
import { registerRegisterFiles } from "@civicsmith/intake-text";
import {
  CASE_CHECKS_PACKAGE,
  registerDeterminations,
  registerOutwardActs,
  startCaseChecks,
} from "@civicsmith/slice-case-checks";
import { CASE_EVIDENCE_ITEMS, CASE_EVIDENCE_PACKAGE, startCaseEvidence } from "@civicsmith/slice-case-evidence";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  registerPreparationHolds,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import { registerRowPlaces } from "@civicsmith/slice-content";
import { REGISTER_LIST_PACKAGE, REGISTERS_BUNDLES, startRegisterList } from "@civicsmith/slice-register-list";
import { REGISTERS_PACKAGE, rowPlaces, startRegisters } from "@civicsmith/slice-registers";
import { bindingResolver } from "@civicsmith/substrate-datasets";
import { registerPositionReader, registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { starter, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import {
  arrivedAt,
  capture,
  capturingOf,
  gatheringOf,
  reviewingOf,
  withholdingOf,
} from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionsOf } from "@civicsmith/world/slice-contradiction";
import { citingOf, inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf, publicDocketOf } from "@civicsmith/world/slice-publication";
import { analysisOf, datasetsOf } from "@civicsmith/world/substrate-analysis";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf, standardsOf } from "@civicsmith/world/substrate-policies";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { timeOf } from "@civicsmith/world/substrate-time";
import { answersOf } from "@civicsmith/world-determinations";
import {
  caseDraftsOf,
  DOORS,
  DRAFTS_FORGETTERS,
  networkOf,
  publicReadOf,
  renditionsOf,
  reviewCopiesOf,
} from "@civicsmith/world-drafts";
import { stancesOf } from "@civicsmith/world-stances";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { docketDocumentsOf, docketSigningOf, importingOf } from "@civicsmith/world-stances/reevaluating";
import { determinationsForCases } from "../../contract.ts";
import { successesOf, world } from "./world.ts";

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
      registers: registersOf(w),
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

/** The public registers whose rows a finding may cite; none is brought in here. */
export const registersOf = starter("slice-registers", (w) => {
  const its = w.holds(REGISTER_LIST_PACKAGE);
  const own = w.holds(REGISTERS_PACKAGE);
  const contents = contentsOf(w);
  const { contribute } = w.authority;
  const view = () => w.jurisdiction().view;
  const list = value(
    startRegisterList({
      store: its.store,
      ops: its.ops,
      record: its.record(REGISTERS_BUNDLES),
      fetching: fetchingOf(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      safety: safetyOf(w),
      time: timeOf(w),
      view,
      listed: () => ({ registers: [], limits: [], words: [] }),
      contribute,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const registers = value(
    startRegisters({
      store: own.store,
      derived: w.files("derived", REGISTERS_PACKAGE.name),
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      list,
      capturing: capturingOf(w),
      gathering: gatheringOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      safety: safetyOf(w),
      text: textKeepingOf(w),
      contents,
      entities: entitiesOf(w),
      view,
      zone: () => null,
      contribute,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerRowPlaces(contents, rowPlaces(registers)));
  value(registerRegisterFiles(textKeepingOf(w), rowPlaces(registers).holds));
  return registers;
});

export const checksOf = starter("slice-case-checks", (w) => {
  const own = w.holds(CASE_CHECKS_PACKAGE);
  const { authority } = w;
  const organisations = organisationsOf(w);
  value(registerPositionReader(organisations, authority.position));
  // Every project here concerns whatever a test registers, so that a member's tie to it can be disclosed there.
  value(
    registerProjectConcerns(organisations, {
      projects: () => [],
      concerns: () => ({ entities: [], moneyFacts: [], published: false }),
    }),
  );
  const checking = value(
    startCaseChecks({
      likeCases: likeCasesOf(w),
      cover: authority.cover,
      store: own.store,
      ops: own.ops,
      evidencing: evidenceOf(w),
      caseDrafts: caseDraftsOf(w),
      copies: reviewCopiesOf(w),
      docketSigning: docketSigningOf(w),
      docketDocuments: docketDocumentsOf(w),
      docket: publicDocketOf(w),
      publication: publicationOf(w),
      publicRead: publicReadOf(w),
      calendar: calendarOf(w),
      answers: answersOf(w),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      citing: citingOf(w),
      reading: questionReadingOf(w),
      contradictions: contradictionsOf(w),
      importing: importingOf(w),
      registers: registersOf(w),
      network: networkOf(w),
      bias: biasOf(w),
      looks: looksOf(w),
      contents: contentsOf(w),
      renditions: renditionsOf(w),
      gathering: gatheringOf(w),
      withholding: withholdingOf(w),
      safety: safetyOf(w),
      text: textKeepingOf(w),
      sources: sourcesOf(w),
      provenance: provenanceOf(w),
      entities: entitiesOf(w),
      organisations,
      ties: tiesOf(w),
      time: timeOf(w),
      money: moneyOf(w),
      analysis: analysisOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      standards: standardsOf(w),
      obligations: obligationsOf(w),
      contribute: authority.contribute,
      position: authority.position,
      counselMatter: authority.counselMatter,
      ownMatter: authority.ownMatter,
      owners: authority.owners,
      joined: authority.joined,
      hidden: authority.hidden,
      stake: () => ({ stake: null, since: null }),
      team: w.team,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const nothing = { acts: [], risk: "undetermined" } as const;
  value(
    registerOutwardActs(checking, {
      read: () => nothing,
      sees: (_ctx, _project, acts) => acts.map(() => true),
      movedAfter: (_project, _of, after) => ({ moved: false, expunged: false, next: after ?? "0" }),
    }),
  );
  value(registerDeterminations(checking, determinationsForCases(successesOf(w))));
  return checking;
});

export const preparationOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(CASE_PREPARATION_PACKAGE);
  const { authority } = w;
  const preparing = value(
    startCasePreparation({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_PREPARATION_ITEMS),
      evidencing: evidenceOf(w),
      checking: checksOf(w),
      caseDrafts: caseDraftsOf(w),
      copies: reviewCopiesOf(w),
      publication: publicationOf(w),
      citing: citingOf(w),
      away: ((member: string) => ({ away: member })) as never,
      contribute: authority.contribute,
      position: authority.position,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      owners: authority.owners,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // A hold on a project, or on anything in it, is the world's own (`w.here.hold`), as for its drafts.
  value(registerPreparationHolds(preparing, () => (typeof w.here.hold === "string" ? true : w.here.hold)));
  return preparing;
});

/** Where the papers of this world are published, each at an address of its own. */
const PAPERS = "https://papers.port-ellery.example.org";
/** The worlds in which a member brings papers in by hand now, from nobody, so that they may limit one afterwards. */
export const byHand = new WeakSet<World>();
/** A world in which a case is written, checked and prepared. */
export function wholeWorld(state: DurableObjectState, env: CasesEnv): World {
  const forgetters = [...DRAFTS_FORGETTERS, REGISTERS_PACKAGE.name];
  const w = world(state, env, { forgetters });
  DOORS.set(w, "https://port-ellery.example.org");
  preparationOf(w);
  // Whatever a member brings in here is captured from where it is published: of a paper that came by hand a case has to
  // say who had it, which is no matter of these tests.
  const { done } = w;
  const uploads = new Map<string, Uint8Array>();
  const brings = async (who: Who, op: unknown, args: object) => {
    const { upload = `upload-${uploads.size}`, bytes } = args as { upload?: string; bytes?: Uint8Array };
    if (byHand.has(w)) {
      const made = await done(who, op as never, args as never);
      if (op !== finishUpload) return made;
      const { document } = made as { readonly document: string };
      const giver = { giver: "no_one", reason: "It lay on the counter." } as const;
      await done(who, recordGiver, { document, arrived: arrivedAt(w, document), ...giver } as never);
      return made;
    }
    if (op === beginUpload || op === putUploadPart) {
      uploads.set(upload, typeof bytes === "object" ? bytes : new Uint8Array());
      return { upload };
    }
    if (op !== finishUpload) return done(who, op as never, args as never);
    return capture(w, `${PAPERS}/${upload}`, new TextDecoder().decode(uploads.get(upload)), who);
  };
  return Object.assign(w, { done: brings as World["done"] });
}
