// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. Find is
// started here by hand, since `tools/world` stands in for its index.
import type { View } from "@civicsmith/found-jurisdictions";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { openProjector } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { FIND_PACKAGE, registerTeamText, startFind } from "@civicsmith/slice-find";
import {
  type ActKind,
  makeAct,
  OPERATIONS_BUNDLES,
  registerActKind,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  type StandingAct,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import {
  HYPOTHESIS_WORK,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
} from "@civicsmith/slice-understanding";
import { ENTITIES_PACKAGE, registerEntityRows } from "@civicsmith/substrate-entities";
import { knownBy } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, type Given, START, starter, value, type World } from "@civicsmith/world";
import { acquiringOf, interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { dimensionOf, everyDimension } from "@civicsmith/world/kernel-dimension";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { interestChecksOf } from "@civicsmith/world/substrate-interest-checks";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { stancesOf } from "@civicsmith/world-stances";
import { stepsOf } from "@civicsmith/world-stances/reevaluating";
import {
  PROJECT_JOURNAL_ITEMS,
  PROJECT_JOURNAL_PACKAGE,
  PROJECT_JOURNAL_TEAM_TEXTS,
  PROJECT_JOURNAL_TYPES,
  startProjectJournal,
} from "../../contract.ts";

export const findingOf = starter("slice-find", (w) => {
  const own = w.holds(FIND_PACKAGE);
  const scopes = ["corpus", "meaning", "project"] as const;
  return value(
    startFind({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      projector: value(openProjector(w.recordKernel, FIND_PACKAGE.name, scopes)),
      scopes,
      everyProject: w.authority.everyProject,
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
      jurisdiction: w.jurisdiction,
      view: (): View => w.jurisdiction().view,
      readAlike: (entity) => [entity],
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** `slice/understanding`, for the notes that it keeps: what it reads of patterns and sums isn't there. */
const understandingOf = starter("slice-understanding", (w) => {
  const own = w.holds(UNDERSTANDING_PACKAGE);
  const { authority } = w;
  return value(
    startUnderstanding({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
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
      moneySums: null as never,
      checks: interestChecksOf(w),
      patterns: null as never,
      obligations: obligationsOf(w),
      contribute: authority.contribute,
      position: authority.position,
      hidden: authority.hidden,
      fence: authority.fence as never,
      activeMember: authority.activeMember,
      knewEvent: (ctx, event, at) => knownBy(timeOf(w), ctx, event, at).length > 0,
      stands: () => () => null,
      everyProject: authority.everyProject,
      demandKinds: w.demandKinds,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
});

/** `slice/standing-acts`, with kinds of act that keep nothing of their own and never come to a turn. */
const actsStarted = starter("slice-standing-acts", (w) => {
  const own = w.holds(STANDING_ACTS_PACKAGE);
  const { authority } = w;
  const acts = value(
    startStandingActs({
      store: own.store,
      ops: own.ops,
      record: own.record(OPERATIONS_BUNDLES),
      scheduler: own.scheduler,
      items: own.items(STANDING_ACTS_ITEMS),
      fetching: fetchingOf(w),
      capturing: capturingOf(w),
      contribute: authority.contribute,
      position: authority.position,
      owners: authority.owners,
      custody: (() => []) as never,
      activeMember: authority.activeMember,
      demandKnown: w.demandKnown,
      clock: w.clock,
    }),
  );
  const holdOf = (kind: ActKind) =>
    value(
      registerActKind(acts, {
        kind,
        words: ["title"],
        offers: [],
        faults: () => [],
        addresses: () => [],
        fetched: () => null,
        over: () => null,
        pace: () => ({ turns: "every", hours: 24, ends: null }),
        withProject: () => true,
        holds: () => null,
        moved: () => {},
        forget: () => null,
        arm: async () => {},
      }),
    );
  return {
    acts,
    store: own.store,
    holds: { watch: holdOf("watch"), request: holdOf("request"), sweep: holdOf("sweep") },
  };
});
/** Has a member make a standing act for a project. */
export async function standing(w: World, who: string, kind: ActKind, project: Id<string>): Promise<StandingAct> {
  const { store, holds } = actsStarted(w);
  const ctx = await w.as(who);
  const by = { producedBy: { component: STANDING_ACTS_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
  return value(
    transact(store, by, (tx) => makeAct(holds[kind], tx, ctx, { project, fields: { title: kind }, from: null })),
  );
}

const started = starter("slice-project-journal", (w) => {
  const own = w.holds(PROJECT_JOURNAL_PACKAGE);
  const { authority } = w;
  /** Since when a member is in a project, where they left it once and came back; everybody else since the start. */
  const back = new Map<string, Instant>();
  const since = (project: string, member: string) => back.get(`${project} ${member}`) ?? at(START);
  value(registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record()));
  const made = value(
    startProjectJournal({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECT_JOURNAL_TYPES),
      scheduler: own.scheduler,
      items: own.items(PROJECT_JOURNAL_ITEMS),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      steps: stepsOf(w),
      understanding: understandingOf(w),
      contents: contentsOf(w),
      finding: findingOf(w),
      entities: entitiesOf(w),
      acts: actsStarted(w).acts,
      contribute: authority.contribute,
      joined: authority.joined,
      joinedSince: (project, member) => (authority.joined(project, member) ? since(project, member) : null),
      lastJoined: since,
      owners: authority.owners,
      activeMember: authority.activeMember,
      ownMatter: authority.ownMatter,
      everyProject: authority.everyProject,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
  for (const text of PROJECT_JOURNAL_TEAM_TEXTS) value(registerTeamText(findingOf(w), text));
  return { ...made, back };
});
export const journalOf = (w: World) => started(w).journal;
export const joiningOf = (w: World) => started(w).joining;
/** Has a member leave a project. */
export const leave = (w: World, project: Id<string>, member: string): void => {
  w.here.projects.get(project)?.joined.delete(member);
};
/** Has a member who left a project join it again, now. */
export const comeBack = (w: World, project: Id<string>, member: string): void => {
  w.here.projects.get(project)?.joined.add(member);
  started(w).back.set(`${project} ${member}`, at(w.clock.now()));
};

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, { ...given, finds: true, standsBehind: true });
  journalOf(w);
  return w;
}
