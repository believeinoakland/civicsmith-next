// The world of this package's tests: the three packages of a prepared case over `tools/world-drafts`, and
// `slice/projects`, each started by its own start, and this package over them. The two slots of `slice/case-checks` are
// filled by hand, with what a test puts in `slotsOf`; and a test may have something happen, or fail, while a call waits:
// as those slots are read, or as the file store is asked (`hooksOf`).

import { registerRegisterFiles } from "@civicsmith/intake-text";
import { CREDENTIALS_PACKAGE, type KeyEntry, keyRoster } from "@civicsmith/kernel-credentials";
import { provideOp } from "@civicsmith/kernel-ops";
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
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  registerPreparationHolds,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import { registerRowPlaces } from "@civicsmith/slice-content";
import { PROJECTS_ITEMS, PROJECTS_PACKAGE, PROJECTS_TYPES, startProjects } from "@civicsmith/slice-projects";
import { REGISTER_LIST_PACKAGE, REGISTERS_BUNDLES, startRegisterList } from "@civicsmith/slice-register-list";
import { REGISTERS_PACKAGE, rowPlaces, startRegisters } from "@civicsmith/slice-registers";
import { bindingResolver } from "@civicsmith/substrate-datasets";
import { ENTITIES_PACKAGE, registerEntityRows } from "@civicsmith/substrate-entities";
import { registerPositionReader, registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import {
  captureFamilyOf,
  capturingOf,
  gatheringOf,
  reviewingOf,
  withholdingOf,
} from "@civicsmith/world/intake-capture";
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
import { joiningOf, leaveLife, leaveOpened, stancesOf } from "@civicsmith/world-stances";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { docketDocumentsOf, docketSigningOf, importingOf, stepsOf } from "@civicsmith/world-stances/reevaluating";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import { CASE_SIGNING_ITEMS, CASE_SIGNING_PACKAGE, startCaseSigning } from "../../contract.ts";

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
      contribute: authority.contribute,
      position: authority.position,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      cover: authority.cover,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      time: timeOf(w),
      money: moneyOf(w),
      dimensions: everyDimension(w),
      bindingOf: bindingResolver(datasetsOf(w)),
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
  /** What the package that keeps outcomes was told is published, and whether it can be told at all. */
  published: [string, readonly string[], object][];
  /** Whether `slice/projects` can't read the stake now. */
  isStakeUnread: boolean;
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
    published: [],
    isStakeUnread: false,
  }),
);

/** What a test has happen while a call waits, or in the place of an answer. */
export type Hooks = {
  /** As a case is judged whole, in the midst of it; once. */
  judging?: (() => Promise<void> | void) | undefined;
  /** Before each request to the file store, with how it is asked and for what. */
  files?: ((asks: string, key: string) => Promise<void> | void) | undefined;
  /** Before each part of a file is put. */
  parts?: (() => void) | undefined;
  /** As an upload that won't be finished is given up. */
  abandons?: (() => Promise<void> | void) | undefined;
  /** Whether this package is cut off as it next asks the time; once. */
  isCut?: boolean | undefined;
  /** As a published project's stake is read, which is right after an edition is out; once. */
  stake?: (() => void) | undefined;
};
const heldHooks = new WeakMap<World, Hooks>();
export const hooksOf = (w: World): Hooks => heldHooks.get(w) ?? {};
/** Runs a hook that is good once, taking it away first, so that what it does doesn't come back to it. */
function once(hooks: Hooks, which: "judging" | "stake"): Promise<void> | void {
  const its = hooks[which];
  hooks[which] = undefined;
  return its?.();
}
function isCutNow(hooks: Hooks): boolean {
  const isCut = hooks.isCut === true;
  hooks.isCut = false;
  return isCut;
}
const cutOff = (): never => {
  throw new Error("cut off");
};
type Held = (...given: readonly unknown[]) => unknown;
/** The bucket, which tells the hook of each request before it is made; what the hook throws, it fails by. */
const hooked = (bucket: R2Bucket, hooks: Hooks): R2Bucket =>
  new Proxy(bucket, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as Held;
      // An upload is taken up without a wait, and each part of it is asked of what that answers.
      if (name === "resumeMultipartUpload")
        return (...given: readonly unknown[]) => inParts(held.apply(target, [...given]), hooks);
      return async (...given: readonly unknown[]) => {
        await hooks.files?.(String(name), String(given[0]));
        return held.apply(target, [...given]);
      };
    },
  });
const inParts = (upload: unknown, hooks: Hooks): object =>
  new Proxy(upload as object, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as Held;
      if (typeof held !== "function") return held;
      return async (...given: readonly unknown[]) => {
        if (name === "uploadPart") hooks.parts?.();
        if (name === "abort") await hooks.abandons?.();
        return held.apply(target, [...given]);
      };
    },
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
  const hooks = hooksOf(w);
  /** One that a test made no number of can't be told. */
  const movedAfter = (which: keyof Slots["moved"]) => (_project: string, _of: object, after: string | null) => {
    const moved = slots.moved[which];
    return Number.isNaN(moved) ? null : { moved: Number(after ?? 0) < moved, expunged: false, next: String(moved) };
  };
  const seen = (_ctx: unknown, _project: string, named: readonly unknown[]) => named.map(() => true);
  value(registerOutwardActs(checking, { read: () => slots.outward, sees: seen, movedAfter: movedAfter("outward") }));
  value(
    registerDeterminations(checking, {
      couldBring: () => [],
      settles: () => ({ brings: [], holdBack: [] }),
      read: async () => {
        await once(hooks, "judging");
        return slots.determined;
      },
      offices: () => [],
      over: async () => [],
      sees: seen,
      restsOn: (_project, named) => named.map(() => []),
      removed: (_ctx, _project, named) => named.map(() => []),
      published: (project, carried, as) => void slots.published.push([project, carried, as]),
      movedAfter: movedAfter("determined"),
    }),
  );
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

/** The standing acts, of which `slice/projects` reads the news. */
const operatingOf = starter("slice-operations", (w) =>
  startStandingActsFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, bundles) => w.holds(of).record(bundles),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: captureFamilyOf(w),
    acquisition: { text: textKeepingOf(w), interpreting: interpretingOf(w) },
    fetching: fetchingOf(w),
    safety: safetyOf(w),
    provenance: provenanceOf(w),
    looks: looksOf(w),
    contribute: w.authority.contribute,
    position: w.authority.position,
    owners: w.authority.owners,
    custody: (() => []) as never,
    activeMember: w.authority.activeMember,
    demandKnown: w.demandKnown,
    zone: () => null,
    clock: w.clock,
  }),
);
/** `slice/projects`, for the stake it shows at the public door. What it asks of the packages that nobody writes in here,
 *  a project's journal and what is understood, it never asks. */
export const projectsOf = starter("slice-projects", (w) => {
  const own = w.holds(PROJECTS_PACKAGE);
  const { authority } = w;
  const { acts, operating } = operatingOf(w);
  const slots = slotsOf(w);
  const hooks = hooksOf(w);
  const unasked = {} as never;
  return value(
    startProjects({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECTS_TYPES),
      scheduler: own.scheduler,
      items: own.items(PROJECTS_ITEMS),
      stances: stancesOf(w),
      stancesJoining: joiningOf(w),
      journal: unasked,
      journalJoining: unasked,
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      steps: stepsOf(w),
      understanding: unasked,
      aspiring: unasked,
      caseDrafts: caseDraftsOf(w),
      publication: publicationOf(w),
      publicRead: publicReadOf(w),
      operating,
      acts,
      capturing: capturingOf(w),
      entities: entitiesOf(w),
      calendar: calendarOf(w),
      money: moneyOf(w),
      ties: tiesOf(w),
      time: timeOf(w),
      contribute: authority.contribute,
      owners: authority.owners,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      fence: authority.fence as never,
      lifecycle: () => ({ active: true, by: null, at: null }),
      stake: () => {
        void once(hooks, "stake");
        return slots.isStakeUnread ? null : (slots.stake as never);
      },
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
});

/** The roster of keys, which `tools/world` leaves out: each member's own, as `keyOf` makes them. */
const rosterOf = starter("the roster of keys", (w) => {
  const { keys } = credentialsOf(w);
  value(
    provideOp(
      w.holds(CREDENTIALS_PACKAGE).ops,
      keyRoster,
      async (_ctx, { member }) => ({
        ok: true,
        value: [...(keys.get(member ?? "") ?? [])].map((key) => ({ key, accepted: true }) as unknown as KeyEntry),
      }),
      null,
      null,
    ),
  );
  return true;
});

export const signingOf = starter("slice-case-signing", (w) => {
  const own = w.holds(CASE_SIGNING_PACKAGE);
  rosterOf(w);
  return value(
    startCaseSigning({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_SIGNING_ITEMS),
      record: own.record(),
      preparing: preparationOf(w),
      publication: publicationOf(w),
      caseDrafts: caseDraftsOf(w),
      stances: stancesOf(w),
      projects: projectsOf(w),
      reading: questionReadingOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      everyProject: w.authority.everyProject,
      whole: w.whole,
      clock: { now: () => (isCutNow(hooksOf(w)) ? cutOff() : w.clock.now()) },
      randomness: w.randomness,
    }),
  );
});

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const hooks: Hooks = {};
  const forgetters = [...DRAFTS_FORGETTERS, REGISTERS_PACKAGE.name, ...STANDING_ACTS_FAMILY_FORGETTERS];
  const w = begin(state, { ...env, FILES: hooked(env.FILES, hooks) }, { forgetters, standsBehind: true, ...given });
  heldHooks.set(w, hooks);
  // The team's own address, by which a case says where it is asked about.
  DOORS.set(w, "https://oakland.example.org");
  leaveLife(w);
  leaveOpened(w);
  // The record answers for entities, as in the program.
  value(registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record()));
  signingOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused });
}
