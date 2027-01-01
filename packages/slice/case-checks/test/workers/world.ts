// The world of this package's tests: what it rests on, started by the shared starters where there is one and by hand
// where there is none, `slice/case-evidence` over it for real, and itself over all of that. The two slots are filled by
// hand, with what a test puts in `SLOTS`.

import { registerRegisterFiles } from "@civicsmith/intake-text";
import type { QuotedGone } from "@civicsmith/intake-withholding";
import { bindSecretsPackage } from "@civicsmith/kernel-credentials";
import type { RuleMovement } from "@civicsmith/slice-case-check-forms";
import { CASE_EVIDENCE_ITEMS, CASE_EVIDENCE_PACKAGE, startCaseEvidence } from "@civicsmith/slice-case-evidence";
import { registerRowPlaces } from "@civicsmith/slice-content";
import {
  ALERT_KEY,
  REGISTER_IMPORTS_BUNDLES,
  REGISTER_IMPORTS_PACKAGE,
  REGISTER_WORK,
  REGISTERS_ITEMS,
  startRegisterImports,
} from "@civicsmith/slice-register-imports";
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
import { credentialsOf } from "@civicsmith/world/kernel-credentials";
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

/** The public registers whose rows a finding may cite, with their list and what brings them in. What brings one in
 *  unasked is not started, since `tools/world` answers for every unattended fetch: a test brings a file in as a
 *  member. */
export const registersOf = starter("slice-registers", (w) => {
  const { contribute, position, joined, owners, activeProject, hidden, activeMember } = w.authority;
  const contents = contentsOf(w);
  const alike = {
    capturing: capturingOf(w),
    reviewing: reviewingOf(w),
    withholding: withholdingOf(w),
    safety: safetyOf(w),
    entities: entitiesOf(w),
    view: () => w.jurisdiction().view,
    zone: () => null,
    contribute,
    demandKnown: w.demandKnown,
    clock: w.clock,
    randomness: w.randomness,
  };
  const its = w.holds(REGISTER_LIST_PACKAGE);
  const list = value(
    startRegisterList({
      ...alike,
      store: its.store,
      ops: its.ops,
      record: its.record(REGISTERS_BUNDLES),
      fetching: fetchingOf(w),
      time: timeOf(w),
      listed: () => ({ registers: [], limits: [], words: [] }),
    }),
  );
  const own = w.holds(REGISTERS_PACKAGE);
  const registers = value(
    startRegisters({
      ...alike,
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      derived: w.files("derived", REGISTERS_PACKAGE.name),
      record: own.record(),
      list,
      gathering: gatheringOf(w),
      text: textKeepingOf(w),
      contents,
    }),
  );
  value(registerRowPlaces(contents, rowPlaces(registers)));
  value(registerRegisterFiles(textKeepingOf(w), rowPlaces(registers).holds));
  const mine = w.holds(REGISTER_IMPORTS_PACKAGE);
  value(
    startRegisterImports({
      ...alike,
      store: mine.store,
      ops: mine.ops,
      scheduler: mine.scheduler,
      derived: w.files("derived", REGISTER_IMPORTS_PACKAGE.name),
      record: mine.record(REGISTER_IMPORTS_BUNDLES),
      work: mine.work([REGISTER_WORK]),
      items: mine.items(REGISTERS_ITEMS),
      secrets: value(bindSecretsPackage(credentialsOf(w).sealed, REGISTER_IMPORTS_PACKAGE.name, [ALERT_KEY])),
      registers,
      list,
      fetching: fetchingOf(w),
      provenance: provenanceOf(w),
      looks: looksOf(w),
      text: textKeepingOf(w),
      acts: {} as never,
      following: {} as never,
      position,
      joined,
      owners,
      activeProject,
      hidden,
      activeMember,
    }),
  );
  return registers;
});

type Could = ReturnType<C.DeterminationsForCases["couldBring"]>;
/** What the two slots answer of a case, and the project's stake as it stands, which a test may change at any moment. */
export type Slots = {
  stake: ReturnType<C.CaseChecksStart["stake"]>;
  /** What the project concerns. */
  concerns: readonly string[];
  outward: ReturnType<C.OutwardActsReader>;
  determined: Awaited<ReturnType<C.DeterminationsForCases["read"]>>;
  /** What is stated of a determination by how the case carries what it rests on; `null` for `determined` as it is. */
  stating: ((stated: C.StatedInCase) => Slots["determined"]) | null;
  /** What the rules could bring, and what they need of it as it is carried: nothing, unless a test says otherwise. */
  could: Could | ((rules: C.RulesAsked["rules"]) => Could);
  /** By which rules each of what the second slot answers was asked, the last of each. */
  asked: Partial<Record<Exclude<keyof C.DeterminationsForCases, "published">, object | null>>;
  settles: (can: C.CarriedInCase) => ReturnType<C.DeterminationsForCases["settles"]>;
  /** Whose acts these are, given how the case states its findings. */
  offices: (states: C.FindingStatedAs) => ReturnType<C.DeterminationsForCases["offices"]>;
  /** How often what each slot gives moved. */
  moved: { outward: number; determined: number };
  /** Which of what is determined it says moved, with that; none where a test names none. */
  which: readonly RuleMovement[];
  /** Whether what a slot gave was removed for good. */
  gone: boolean;
  /** What the second slot names of what was removed for good. */
  named: readonly QuotedGone[];
  /** The words of the second slot that a case was last asked about by. */
  words: readonly object[];
  /** What a case told of its acts when it was last asked whether it moved. */
  acts: readonly { readonly determination: string; readonly fitted: boolean }[];
  /** What each determination and outcome rests on. */
  restsOn: ReturnType<C.DeterminationsForCases["restsOn"]>[number];
  /** What is told went of each determination and outcome. */
  removed: ReturnType<C.DeterminationsForCases["removed"]>[number];
  /** Whether nobody may be told of what the slots give. */
  hides: boolean;
  /** What the package that keeps outcomes was told is published, and whether it can be told at all. */
  published: [string, readonly string[], object][];
  isAway: boolean;
  over: readonly (C.OutcomeOver | C.OutcomeStands | null)[] | null;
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
    stating: null,
    could: [],
    asked: {},
    settles: () => ({ brings: [], holdBack: [] }),
    offices: () => [],
    moved: { outward: 0, determined: 0 },
    which: [],
    gone: false,
    named: [],
    words: [],
    acts: [],
    restsOn: [],
    removed: [],
    hides: false,
    published: [],
    isAway: false,
    over: [],
  }),
);

export const checksOf = starter("slice-case-checks", (w) => {
  const own = w.holds(C.CASE_CHECKS_PACKAGE);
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
    C.startCaseChecks({
      likeCases: likeCasesOf(w),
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
      cover: authority.cover,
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
      : { moved: Number(after ?? 0) < slots.moved[which], expunged: slots.gone, next: String(slots.moved[which]) };
  const seen = (_ctx: unknown, _project: string, named: readonly unknown[]) => named.map(() => !slots.hides);
  value(C.registerOutwardActs(checking, { read: () => slots.outward, sees: seen, movedAfter: movedAfter("outward") }));
  value(
    C.registerDeterminations(checking, {
      couldBring: (_ctx, _project, { rules }) => {
        slots.asked.couldBring = rules;
        return typeof slots.could === "function" ? slots.could(rules) : slots.could;
      },
      settles: (_project, { rules }, _states, can) => {
        slots.asked.settles = rules;
        return slots.settles(can);
      },
      read: async (_ctx, _project, { rules }, stated) => {
        slots.asked.read = rules;
        return slots.stating?.(stated) ?? slots.determined;
      },
      over: async () => slotsOf(w).over,
      offices: (_ctx, _project, { rules }, states) => {
        slots.asked.offices = rules;
        return slots.offices(states);
      },
      sees: (ctx, project, named, had) => {
        slots.asked.sees = had;
        return seen(ctx, project, named);
      },
      restsOn: (_project, named, rules) => {
        slots.asked.restsOn = rules;
        return named.map(() => slots.restsOn);
      },
      removed: (_ctx, _project, named, rules) => {
        slots.asked.removed = rules;
        return named.map(() => slots.removed);
      },
      published: (project, carried, as) => {
        if (slots.isAway) throw new Error("it can't be told");
        slots.published.push([project, carried, as]);
      },
      movedAfter: (project, of, after) => {
        [slots.words, slots.acts] = [of.words, of.acts];
        slots.asked.movedAfter = of.rules;
        const now = movedAfter("determined")(project, of, after);
        if (now === null) return null;
        const { named: gone, which: rules } = slots;
        return {
          ...now,
          ...(gone.length > 0 && { expunged: true, gone }),
          ...(now.moved && rules.length > 0 && { rules }),
        };
      },
    }),
  );
  return checking;
});

/** The team's own address, by which a case says where it is asked about. */
export const HOME = "https://oakland.example.org";

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const forgetters = [...DRAFTS_FORGETTERS, REGISTERS_PACKAGE.name, REGISTER_IMPORTS_PACKAGE.name];
  const w = begin(state, env, { forgetters, ...given });
  DOORS.set(w, HOME);
  checksOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle), pass: apart(state, w.pass) });
}
