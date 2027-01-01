// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. Authority is
// stood in for, as `tools/world` does, with the two acts by which it closes and opens a project.

import type { View } from "@civicsmith/found-jurisdictions";
import {
  AUTHORITY_PACKAGE,
  deactivateProject,
  type ProjectId,
  type ProjectLifecycle,
  projectHistory,
  projectStanding,
  reactivateProject,
} from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, provideOp } from "@civicsmith/kernel-ops";
import { openProjector } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { ASPIRATIONS_PACKAGE, startAspirations } from "@civicsmith/slice-aspirations";
import {
  CASE_DRAFTS_PACKAGE,
  type CopyKeeper,
  DRAFTING_WORK,
  registerCopyKeeper,
  startCaseDrafts,
} from "@civicsmith/slice-case-drafts";
import { FIND_PACKAGE, registerTeamText, startFind } from "@civicsmith/slice-find";
import { NETWORK_PACKAGE, startNetwork } from "@civicsmith/slice-network";
import {
  PROJECT_JOURNAL_ITEMS,
  PROJECT_JOURNAL_PACKAGE,
  PROJECT_JOURNAL_TEAM_TEXTS,
  PROJECT_JOURNAL_TYPES,
  startProjectJournal,
} from "@civicsmith/slice-project-journal";
import { PUBLIC_READ_ITEMS, PUBLIC_READ_PACKAGE, startPublicRead } from "@civicsmith/slice-public-read";
import {
  HYPOTHESIS_WORK,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
} from "@civicsmith/slice-understanding";
import { MONEY_SUMS_PACKAGE, startMoneySums } from "@civicsmith/substrate-money-sums";
import { knownBy } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, type Given, START, starter, value, type World } from "@civicsmith/world";
import { acquiringOf, interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { captureFamilyOf, capturingOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { dimensionOf, everyDimension } from "@civicsmith/world/kernel-dimension";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf, publicDocketOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { interestChecksOf } from "@civicsmith/world/substrate-interest-checks";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { timeOf } from "@civicsmith/world/substrate-time";
import { traverseOf } from "@civicsmith/world/substrate-traverse";
import { joiningOf, leaveLife, stancesOf } from "@civicsmith/world-stances";
import { stepsOf } from "@civicsmith/world-stances/reevaluating";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import {
  PROJECTS_ITEMS,
  PROJECTS_PACKAGE,
  PROJECTS_TEAM_TEXTS,
  PROJECTS_TYPES,
  startProjects,
} from "../../contract.ts";

/** Authority as the acts on a project's life meet it: who last closed or opened each, and a call that is to be cut off
 *  before it lands, or once it has. */
const authorityOf = starter("kernel-authority", (w) => {
  const { ops } = w.holds(AUTHORITY_PACKAGE);
  const last = new Map<Id<string>, { readonly by: string; readonly at: number }>();
  const history = new Map<Id<string>, { kind: "abandoned" | "reopened"; by: string; at: number }[]>();
  const cut = { next: null as "before" | "after" | null };
  const lifecycle = (project: Id<string>): ProjectLifecycle | null => {
    const one = w.here.projects.get(project);
    if (one === undefined) return null;
    const act = last.get(project);
    return act === undefined
      ? { active: true, by: null, at: null }
      : { active: one.active, by: actor(act.by), at: at(act.at) };
  };
  const moves =
    (active: boolean) =>
    async (ctx: CallContext, { project }: { readonly project: ProjectId }) => {
      const { next } = cut;
      cut.next = null;
      if (next === "before") throw new Error("cut off");
      const one = w.here.projects.get(project);
      if (one?.owners.has(ctx.caller) !== true) return { ok: false, code: "not_an_owner" } as const;
      if (one.active === active) return { ok: false, code: "lifecycle_unchanged" } as const;
      one.active = active;
      const act = { by: ctx.caller, at: w.clock.now() };
      last.set(project, act);
      history.set(project, [...(history.get(project) ?? []), { kind: active ? "reopened" : "abandoned", ...act }]);
      if (next === "after") throw new Error("cut off");
      return { ok: true, value: { project } } as const;
    };
  value(provideOp(ops, deactivateProject, moves(false), null, async () => []));
  value(provideOp(ops, reactivateProject, moves(true), null, async () => []));
  // Its own history is told to those who have joined alone.
  const past = async (ctx: CallContext, { project }: { readonly project: ProjectId }) => {
    const one = w.here.projects.get(project);
    if (one === undefined || (!one.owners.has(ctx.caller) && !one.joined.has(ctx.caller)))
      return { ok: false, code: "not_a_participant" } as const;
    const entries = (history.get(project) ?? []).map(({ kind, by, at: when }) => ({
      ...{ kind, by: actor(by), at: at(when), reason: null, words: null },
    }));
    return { ok: true, value: entries } as const;
  };
  value(provideOp(ops, projectHistory, past, null, null));
  // What a project is called, to a caller who sees it.
  const called = async (ctx: CallContext, { project }: { readonly project: ProjectId }) => {
    const one = w.here.projects.get(project);
    if (one === undefined || (one.hidden && !one.owners.has(ctx.caller) && !one.joined.has(ctx.caller)))
      return { ok: false, code: "project_absent" } as const;
    return { ok: true, value: { project, name: "The tips", position: "joined", active: one.active } } as never;
  };
  value(provideOp(ops, projectStanding, called, null, null));
  return { lifecycle, cut };
});
/** Has the next call of authority's stop there, before it lands or once it has. */
export const cutOff = (w: World, when: "before" | "after"): void => {
  authorityOf(w).cut.next = when;
};

/** The acts of this package that are still to be written before one is cut off as it is; `null` for none. */
const stopping = starter("slice-projects-stop", () => ({ after: null as number | null }));
/** Has the package stop at one of the next acts it writes, counted from the first, with nothing of that one written. */
export const stopAt = (w: World, act: number): void => {
  stopping(w).after = act - 1;
};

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
    zone: () => "America/Los_Angeles",
    clock: w.clock,
  }),
);

const draftsOf = starter("slice-case-drafts", (w) => {
  const { store, ops, scheduler, work } = w.holds(CASE_DRAFTS_PACKAGE);
  const drafts = value(
    startCaseDrafts({
      ...{ store, ops, scheduler, work: work([DRAFTING_WORK]) },
      inquiries: inquiriesOf(w),
      bias: biasOf(w),
      publication: publicationOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      projects: w.authority.everyProject,
      jurisdiction: () => w.jurisdiction().view as never,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // `slice/review-copies`, for drafts that nobody outside reads.
  const keeper: CopyKeeper = {
    takeAway: () => {},
    evidence: async () => false,
    links: () => ({ live: 0, named: null }),
    endLinks: () => 0,
    comments: (_, asked) => asked.map(() => false),
    sees: (_, __, cites) => cites.map(() => true),
  };
  value(registerCopyKeeper(drafts, keeper));
  return drafts;
});

/** What each package started here by hand is given alike: its own holds, authority's readers and the rest. */
const given = (w: World, declaration: PackageDeclaration) => {
  const { store, ops, scheduler } = w.holds(declaration);
  return {
    ...w.authority,
    fence: w.authority.fence as never,
    ...{ store: store as never, ops, scheduler },
    jurisdiction: w.jurisdiction,
    demandKinds: w.demandKinds,
    clock: w.clock,
    randomness: w.randomness,
    whole: w.whole,
  };
};
const sumsOf = starter("substrate-money-sums", (w) =>
  value(
    startMoneySums({
      ...given(w, MONEY_SUMS_PACKAGE),
      record: w.holds(MONEY_SUMS_PACKAGE).record(),
      money: moneyOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      traverse: traverseOf(w),
      fiscalYear: () => null,
    }),
  ),
);
/** `slice/understanding`, for what was adopted and the notes that are shared: no pattern is noticed here. */
const understandingOf = starter("slice-understanding", (w) => {
  const own = w.holds(UNDERSTANDING_PACKAGE);
  return value(
    startUnderstanding({
      ...given(w, UNDERSTANDING_PACKAGE),
      record: own.record(),
      work: own.work([HYPOTHESIS_WORK]),
      items: own.items(UNDERSTANDING_ITEMS),
      dimension: dimensionOf(w, UNDERSTANDING_PACKAGE),
      opener: openerOf(w, UNDERSTANDING_PACKAGE.name),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      steps: stepsOf(w),
      contents: contentsOf(w),
      withholding: withholdingOf(w),
      entities: entitiesOf(w),
      money: moneyOf(w),
      moneySums: sumsOf(w),
      checks: interestChecksOf(w),
      patterns: null as never,
      obligations: obligationsOf(w),
      knewEvent: (ctx, event, at) => knownBy(timeOf(w), ctx, event, at).length > 0,
      stands: () => () => null,
    }),
  );
});
const aspiringOf = starter("slice-aspirations", (w) =>
  value(
    startAspirations({
      ...given(w, ASPIRATIONS_PACKAGE),
      record: w.holds(ASPIRATIONS_PACKAGE).record(),
      custody: () => ({ administrators: [actor("ann")], founder: null }),
      understanding: understandingOf(w),
      inquiries: inquiriesOf(w),
      entities: entitiesOf(w),
      calendar: calendarOf(w),
    }),
  ),
);
/** `slice/find`, by hand, since `tools/world` stands in for its index. */
export const findingOf = starter("slice-find", (w) => {
  const scopes = ["corpus", "meaning", "project"] as const;
  return value(
    startFind({
      ...given(w, FIND_PACKAGE),
      record: w.holds(FIND_PACKAGE).record(),
      projector: value(openProjector(w.recordKernel, FIND_PACKAGE.name, scopes)),
      scopes,
      dimensions: everyDimension(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      provenance: provenanceOf(w),
      text: textKeepingOf(w),
      interpreting: interpretingOf(w),
      acquiring: acquiringOf(w),
      contents: contentsOf(w),
      entities: entitiesOf(w),
      view: (): View => w.jurisdiction().view,
      readAlike: (entity) => [entity],
    }),
  );
});
export const journalOf = starter("slice-project-journal", (w) => {
  const own = w.holds(PROJECT_JOURNAL_PACKAGE);
  return value(
    startProjectJournal({
      ...given(w, PROJECT_JOURNAL_PACKAGE),
      record: own.record(PROJECT_JOURNAL_TYPES),
      items: own.items(PROJECT_JOURNAL_ITEMS),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      steps: stepsOf(w),
      understanding: understandingOf(w),
      contents: contentsOf(w),
      finding: findingOf(w),
      entities: entitiesOf(w),
      acts: operatingOf(w).acts,
      joinedSince: (project, member) => (w.authority.joined(project, member) ? at(START) : null),
      lastJoined: () => at(START),
    }),
  );
});

/** `slice/network`, which `slice/public-read` asks for what was sealed. */
const networkOf = starter("slice-network", (w) => {
  const none = () => [];
  return value(
    startNetwork({
      ...given(w, NETWORK_PACKAGE),
      store: w.holds(NETWORK_PACKAGE).store,
      record: w.holds(NETWORK_PACKAGE).record(),
      projector: value(openProjector(w.recordKernel, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      worked: {
        ...{ steps: none, drafts: () => none, understanding: none, aspirations: none, cures: none },
        ...{ actions: none, dates: none },
        preparations: () => ({ evidence: none, checks: none, prepared: none }),
      },
      publication: publicationOf(w),
      projects: w.authority.everyProject,
      team: w.team,
      attesting: attestingOf(w),
    }),
  );
});
/** `slice/public-read`, for the stake shown beside a case: no domain is asked and no key is read. */
export const publicReadOf = starter("slice-public-read", (w) => {
  const own = w.holds(PUBLIC_READ_PACKAGE);
  return value(
    startPublicRead({
      ...given(w, PUBLIC_READ_PACKAGE),
      store: own.store,
      items: own.items(PUBLIC_READ_ITEMS),
      publication: publicationOf(w),
      docket: publicDocketOf(w),
      network: networkOf(w),
      team: w.team,
      keys: { owners: () => null, revoked: () => null },
      fetching: fetchingOf(w),
      origin: () => null,
      checker: null as never,
    }),
  );
});
/** The stakes that projects declare in their matters, which a test changes at any moment. */
type Stakes = Map<Id<string>, { readonly stake: string | null; readonly since: Instant | null }>;
export const stakesOf = starter("kernel-authority-stakes", (): Stakes => new Map());

export const projectsOf = starter("slice-projects", (w) => {
  leaveLife(w);
  const own = w.holds(PROJECTS_PACKAGE);
  const { authority } = w;
  const { acts, operating } = operatingOf(w);
  const journal = journalOf(w);
  const stakes = stakesOf(w);
  const stop = stopping(w);
  return value(
    startProjects({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECTS_TYPES),
      scheduler: own.scheduler,
      items: own.items(PROJECTS_ITEMS),
      stances: stancesOf(w),
      stancesJoining: joiningOf(w),
      journal: journal.journal,
      journalJoining: journal.joining,
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      steps: stepsOf(w),
      understanding: understandingOf(w),
      aspiring: aspiringOf(w),
      caseDrafts: draftsOf(w),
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
      lifecycle: authorityOf(w).lifecycle,
      stake: (project) =>
        w.here.projects.has(project) ? ((stakes.get(project) ?? { stake: null, since: null }) as never) : null,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: {
        fill: (bytes) => {
          const { after } = stop;
          stop.after = after === null || after === 0 ? null : after - 1;
          if (after === 0) throw new Error("cut off");
          w.randomness.fill(bytes);
        },
      },
      whole: w.whole,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, {
    ...given,
    finds: true,
    standsBehind: true,
    forgetters: STANDING_ACTS_FAMILY_FORGETTERS,
  });
  projectsOf(w);
  for (const text of [...PROJECT_JOURNAL_TEAM_TEXTS, ...PROJECTS_TEAM_TEXTS])
    value(registerTeamText(findingOf(w), text));
  return w;
}
