// The world of this package's tests: what it rests on, started by the shared starters where there is one and by hand
// where there is none, `slice/case-evidence` and `slice/case-checks` over it for real, and itself over all of that. The
// two slots of `slice/case-checks` are filled by hand, with what a test puts in `slotsOf`.

import { registerRegisterFiles } from "@civicsmith/intake-text";
import type { RuleMovement } from "@civicsmith/slice-case-check-forms";
import {
  CASE_CHECKS_PACKAGE,
  type CaseChecksStart,
  type DeterminationsForCases,
  type OutwardActsReader,
  registerDeterminations,
  registerOutwardActs,
  startCaseChecks,
} from "@civicsmith/slice-case-checks";
import { CASE_EVIDENCE_ITEMS, CASE_EVIDENCE_PACKAGE, startCaseEvidence } from "@civicsmith/slice-case-evidence";
import { registerRowPlaces } from "@civicsmith/slice-content";
import { REGISTER_LIST_PACKAGE, REGISTERS_BUNDLES, startRegisterList } from "@civicsmith/slice-register-list";
import { REGISTERS_PACKAGE, rowPlaces, startRegisters } from "@civicsmith/slice-registers";
import { bindingResolver } from "@civicsmith/substrate-datasets";
import { registerPositionReader, registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, gatheringOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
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
import { answersOf } from "@civicsmith/world-answers";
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
import * as C from "../../contract.ts";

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

/** What the two slots answer of a case, and the project's stake as it stands, which a test may change at any moment. */
export type Slots = {
  stake: ReturnType<CaseChecksStart["stake"]>;
  /** What the project concerns. */
  concerns: readonly string[];
  outward: ReturnType<OutwardActsReader>;
  determined: Awaited<ReturnType<DeterminationsForCases["read"]>>;
  /** How often what each slot gives moved. */
  moved: { outward: number; determined: number };
  /** Which of what is determined it says moved, with that; none where a test names none. */
  which: readonly RuleMovement[];
  /** What the package that keeps outcomes was told is published, and whether it can be told at all. */
  published: [string, readonly string[], object][];
  isAway: boolean;
};
export const NOTHING_DETERMINED: NonNullable<Slots["determined"]> = {
  determinations: [],
  outcomes: [],
  undetermined: [],
  ended: [],
  waiting: [],
  carried: [],
  drafted: [],
  unseen: false,
  otherwise: [],
  unstated: [],
  notGiven: [],
  leftOut: null,
  against: [],
  unmentioned: [],
  unbroken: [],
  whyOut: [],
  unshown: [],
  acts: [],
  causeless: [],
  shownNoMore: [],
};
export const slotsOf = starter(
  "the slots",
  (): Slots => ({
    stake: { stake: null, since: null },
    concerns: [],
    outward: { acts: [], risk: "undetermined" },
    determined: NOTHING_DETERMINED,
    moved: { outward: 0, determined: 0 },
    which: [],
    published: [],
    isAway: false,
  }),
);

export const checksOf = starter("slice-case-checks", (w) => {
  const own = w.holds(CASE_CHECKS_PACKAGE);
  const { authority } = w;
  const organisations = organisationsOf(w);
  value(registerPositionReader(organisations, authority.position));
  // Every project here concerns whatever a test registers, so that a member's tie to it can be disclosed there.
  value(
    registerProjectConcerns(organisations, {
      projects: () => [],
      concerns: () => ({ entities: slotsOf(w).concerns as never, moneyFacts: [], published: false }),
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
      stake: () => slotsOf(w).stake,
      team: w.team,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const slots = slotsOf(w);
  /** One that a test made no number of can't be told. */
  const movedAfter = (which: keyof Slots["moved"]) => (_project: string, _of: object, after: string | null) =>
    Number.isNaN(slots.moved[which])
      ? null
      : { moved: Number(after ?? 0) < slots.moved[which], expunged: false, next: String(slots.moved[which]) };
  const seen = (_ctx: unknown, _project: string, named: readonly unknown[]) => named.map(() => true);
  value(registerOutwardActs(checking, { read: () => slots.outward, sees: seen, movedAfter: movedAfter("outward") }));
  value(
    registerDeterminations(checking, {
      couldBring: () => [],
      settles: () => ({ brings: [], holdBack: [] }),
      read: async () => slots.determined,
      offices: () => [],
      over: async () => [],
      sees: seen,
      restsOn: (_project, named) => named.map(() => []),
      removed: (_ctx, _project, named) => named.map(() => []),
      published: (project, carried, as) => {
        if (slots.isAway) throw new Error("it can't be told");
        slots.published.push([project, carried, as]);
      },
      movedAfter: (project, of, after) => {
        const now = movedAfter("determined")(project, of, after);
        return now?.moved && slots.which.length > 0 ? { ...now, rules: slots.which } : now;
      },
    }),
  );
  return checking;
});

export const preparationOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(C.CASE_PREPARATION_PACKAGE);
  const { authority } = w;
  const preparing = value(
    C.startCasePreparation({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(C.CASE_PREPARATION_ITEMS),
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
  value(C.registerPreparationHolds(preparing, () => (typeof w.here.hold === "string" ? true : w.here.hold)));
  return preparing;
});

/** The team's own address, by which a case says where it is asked about. */
export const HOME = "https://oakland.example.org";

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const forgetters = [...DRAFTS_FORGETTERS, REGISTERS_PACKAGE.name];
  const w = begin(state, env, { forgetters, ...given });
  DOORS.set(w, HOME);
  preparationOf(w);
  return w;
}
