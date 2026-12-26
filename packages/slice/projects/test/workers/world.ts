// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. Authority is
// stood in for, as `tools/world` does, with the two acts by which it closes and opens a project.
import {
  AUTHORITY_PACKAGE,
  deactivateProject,
  type ProjectId,
  type ProjectLifecycle,
  reactivateProject,
} from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, provideOp } from "@civicsmith/kernel-ops";
import {
  CASE_DRAFTS_PACKAGE,
  type CopyKeeper,
  DRAFTING_WORK,
  registerCopyKeeper,
  startCaseDrafts,
} from "@civicsmith/slice-case-drafts";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, at, world as begin, type Given, starter, value, type World } from "@civicsmith/world";
import { interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { captureFamilyOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { biasOf } from "@civicsmith/world/slice-bias";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { joiningOf, leaveLife, stancesOf } from "@civicsmith/world-stances";
import { stepsOf } from "@civicsmith/world-stances/reevaluating";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import { PROJECTS_PACKAGE, PROJECTS_TYPES, startProjects } from "../../contract.ts";

/** Authority as the acts on a project's life meet it: who last closed or opened each, and a call that is to be cut off
 *  before it lands, or once it has. */
const authorityOf = starter("kernel-authority", (w) => {
  const { ops } = w.holds(AUTHORITY_PACKAGE);
  const last = new Map<Id<string>, { readonly by: string; readonly at: number }>();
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
      last.set(project, { by: ctx.caller, at: w.clock.now() });
      if (next === "after") throw new Error("cut off");
      return { ok: true, value: { project } } as const;
    };
  value(provideOp(ops, deactivateProject, moves(false), null, async () => []));
  value(provideOp(ops, reactivateProject, moves(true), null, async () => []));
  return { lifecycle, cut };
});
/** Has the next call of authority's stop there, before it lands or once it has. */
export const cutOff = (w: World, when: "before" | "after"): void => {
  authorityOf(w).cut.next = when;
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

export const projectsOf = starter("slice-projects", (w) => {
  leaveLife(w);
  const own = w.holds(PROJECTS_PACKAGE);
  const { authority } = w;
  const { acts, operating } = operatingOf(w);
  return value(
    startProjects({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECTS_TYPES),
      scheduler: own.scheduler,
      items: null as never,
      stances: stancesOf(w),
      stancesJoining: joiningOf(w),
      journal: null as never,
      journalJoining: null as never,
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      steps: stepsOf(w),
      understanding: null as never,
      aspiring: null as never,
      caseDrafts: draftsOf(w),
      publication: publicationOf(w),
      publicRead: null as never,
      operating,
      acts,
      entities: entitiesOf(w),
      calendar: calendarOf(w),
      money: moneyOf(w),
      contribute: authority.contribute,
      owners: authority.owners,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      fence: authority.fence as never,
      lifecycle: authorityOf(w).lifecycle,
      stake: () => null,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, { ...given, standsBehind: true, standing: STANDING_ACTS_FAMILY_FORGETTERS });
  projectsOf(w);
  return w;
}
