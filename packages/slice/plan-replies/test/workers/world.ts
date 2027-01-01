// The world of this package's tests: what stands beneath the actions by the shared starters; the packages of actions,
// escalation, filings, what members follow, and plans, each by its own start; and this one over them. What nothing here
// asks is stood in for: a project's journal, what gathers and checks a case being prepared, and the public door.

import { registerRestingReader } from "@civicsmith/intake-withholding";
import { AUTHORITY_PACKAGE, type ProjectId, projectMarks } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode, provideOp, type RunId } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import {
  ACTION_DATES_ITEMS,
  ACTION_DATES_PACKAGE,
  ACTION_WORK,
  registerReplyFollower,
  startActionDates,
} from "@civicsmith/slice-action-dates";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, startActionKeeping } from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import { ESCALATION_ITEMS, ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "@civicsmith/slice-escalation";
import { FILING_FACTS_PACKAGE, startFilingFacts } from "@civicsmith/slice-filing-facts";
import {
  FILING_TEMPLATES_PACKAGE,
  FILING_TEMPLATES_TYPES,
  startFilingTemplates,
} from "@civicsmith/slice-filing-templates";
import { FILINGS_ITEMS, FILINGS_PACKAGE, FILINGS_TYPES, FILINGS_WORK, startFilings } from "@civicsmith/slice-filings";
import {
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  startLitigationHolds,
} from "@civicsmith/slice-litigation-holds";
import { PLAN_ITEMS, PLAN_TYPES, PLANS_PACKAGE, startPlans } from "@civicsmith/slice-plans";
import { ENTITIES_PACKAGE, registerEntityRows } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, starter, value, type World } from "@civicsmith/world";
import { acquiringOf, interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, gatheringOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import {
  breachEffectsOf,
  determinationsOf,
  docketOf,
  guidesOf,
  importingOf,
  stancesOf,
  stepsOf,
  successesOf,
} from "@civicsmith/world-actions";
import { answersOf } from "@civicsmith/world-determinations";
import { FOLLOWING_FAMILY_FORGETTERS, startFollowingFamily } from "@civicsmith/world-following";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import {
  PLAN_REPLIES_ITEMS,
  PLAN_REPLIES_PACKAGE,
  proposalsResting,
  type ReplyRuns,
  registerReplyRuns,
  replyFollower,
  startPlanReplies,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

/** The zone the team's days are read in. */
export const ZONE = "America/Halifax";

/** What every start here takes of the world, beside its own holds. */
function givenOf(w: World) {
  const { authority, clock, randomness, demandKinds, whole } = w;
  const long = () => at(w.clock.now());
  return {
    ...authority,
    ...{ clock, randomness, demandKinds, whole },
    custody: () => ({ state: "administered", administrators: [], since: null }) as never,
    joinedSince: () => long(),
    lastDeparture: () => null,
    zone: () => ZONE,
    stake: () => null as never,
    jurisdiction: () => w.jurisdiction() as never,
    profiles: () => w.jurisdiction(),
    determinations: determinationsOf(w),
    effects: breachEffectsOf(w),
    stances: stancesOf(w),
    inquiries: inquiriesOf(w),
    reading: questionReadingOf(w),
    entities: entitiesOf(w),
    organisations: organisationsOf(w),
    norms: normsOf(w),
    time: timeOf(w),
    calendar: calendarOf(w),
    obligations: obligationsOf(w),
    steps: stepsOf(w),
  };
}
type Declared = Parameters<World["holds"]>[0];
const ownOf = (
  w: World,
  of: Declared,
  kinds: { types?: readonly unknown[]; work?: readonly unknown[]; items?: readonly unknown[] },
) => {
  const own = w.holds(of);
  return {
    ...{ store: own.store as never, ops: own.ops, scheduler: own.scheduler },
    record: own.record((kinds.types ?? []) as never),
    ...(kinds.work === undefined ? {} : { work: own.work(kinds.work) }),
    ...(kinds.items === undefined ? {} : { items: own.items(kinds.items) }),
  } as { store: never; ops: typeof own.ops; scheduler: typeof own.scheduler; record: ReturnType<typeof own.record> } & {
    work: ReturnType<typeof own.work>;
    items: ReturnType<typeof own.items>;
  };
};

/** The drafts of cases, whose slot for the holds on them is left to `slice/litigation-holds`. */
const draftsOf = starter("slice-case-drafts, for the holds", (w) =>
  value(
    startCaseDrafts({
      ...givenOf(w),
      ...ownOf(w, CASE_DRAFTS_PACKAGE, { work: [DRAFTING_WORK] }),
      bias: biasOf(w),
      publication: publicationOf(w),
      projects: w.authority.everyProject,
    }),
  ),
);

/** The cases being prepared, of which there are none: what checks one and gathers its evidence is never asked. */
const preparingOf = starter("slice-case-preparation", (w) =>
  value(
    startCasePreparation({
      ...givenOf(w),
      ...ownOf(w, CASE_PREPARATION_PACKAGE, { items: CASE_PREPARATION_ITEMS }),
      caseDrafts: draftsOf(w),
      copies: {} as never,
      evidencing: {} as never,
      checking: {} as never,
      ...{ citing: citingOf(w), away: ((member: string) => ({ away: member })) as never },
      publication: publicationOf(w),
    }),
  ),
);

/** The packages of actions. */
export const actionsOf = starter("the packages of actions", (w) => {
  const gives = { ...givenOf(w), successes: successesOf(w), passagesRemoved: () => null };
  const keeping = value(startActionKeeping({ ...gives, ...ownOf(w, ACTION_KEEPING_PACKAGE, { types: ACTION_TYPES }) }));
  const actions = value(
    startActions({
      ...gives,
      ...keeping,
      ...ownOf(w, ACTION_PACKAGE, { items: ACTION_ITEMS }),
      opener: openerOf(w, ACTION_PACKAGE.name),
      citing: citingOf(w),
    }),
  );
  const holds = value(
    startLitigationHolds({
      ...gives,
      ...ownOf(w, LITIGATION_HOLDS_PACKAGE, { items: LITIGATION_HOLDS_ITEMS }),
      opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name),
      actions,
      docket: docketOf(w),
      caseDrafts: draftsOf(w),
      preparing: preparingOf(w),
      cases: () => null,
      aloneIn: () => null,
    }),
  );
  const dates = value(
    startActionDates({
      ...gives,
      ...ownOf(w, ACTION_DATES_PACKAGE, { work: [ACTION_WORK], items: ACTION_DATES_ITEMS }),
      contents: contentsOf(w),
      actions,
      holds,
    }),
  );
  return { actions, holds, dates };
});

/** What members follow, over the acts by which the system fetches. */
const watchesOf = starter("what members follow", (w) => {
  const { authority, clock, randomness, demandKnown } = w;
  const gives = {
    holds: (of: Declared) => w.holds(of) as never,
    recordOf: (of: Declared, types: readonly unknown[]) => w.holds(of).record(types as never),
    workOf: (of: Declared, kinds: readonly unknown[]) => w.holds(of).work(kinds),
    itemsOf: (of: Declared, kinds: readonly unknown[]) => w.holds(of).items(kinds),
    capture: {
      capturing: capturingOf(w),
      gathering: gatheringOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
    },
    acquisition: { text: textKeepingOf(w), acquiring: acquiringOf(w), interpreting: interpretingOf(w) },
    ...{ fetching: fetchingOf(w), safety: safetyOf(w), provenance: provenanceOf(w), looks: looksOf(w) },
    ...authority,
    ...{ custody: givenOf(w).custody, zone: () => ZONE, whole: w.whole, demandKnown, clock, randomness },
  };
  const standingActs = startStandingActsFamily(gives);
  const { entities, time, calendar, norms, obligations } = givenOf(w);
  return startFollowingFamily({
    ...gives,
    ...{ standingActs, entities, time, calendar, norms, obligations },
    view: () => w.jurisdiction().view as never,
  }).watches;
});

/** The plans, with escalation and filings beneath them. */
export const plansOf = starter("slice-plans", (w) => {
  const gives = { ...givenOf(w), ...actionsOf(w) };
  const escalations = value(
    startEscalation({
      ...gives,
      ...ownOf(w, ESCALATION_PACKAGE, { types: ESCALATION_TYPES, items: ESCALATION_ITEMS }),
    }),
  );
  const templates = value(
    startFilingTemplates({ ...gives, ...ownOf(w, FILING_TEMPLATES_PACKAGE, { types: FILING_TEMPLATES_TYPES }) }),
  );
  const facts = startFilingFacts({
    ...gives,
    ...ownOf(w, FILING_FACTS_PACKAGE, {}),
    ...{ likeCases: likeCasesOf(w), answers: answersOf(w), publication: publicationOf(w), importing: importingOf(w) },
    ...{ publicRead: {} as never, capturing: capturingOf(w), texts: textKeepingOf(w), contents: contentsOf(w) },
    analysis: analysisOf(w),
  });
  const filings = value(
    startFilings({
      facts,
      ...gives,
      ...ownOf(w, FILINGS_PACKAGE, { types: FILINGS_TYPES, work: [FILINGS_WORK], items: FILINGS_ITEMS }),
      templates,
      importing: importingOf(w),
      publicRead: {} as never,
      capturing: capturingOf(w),
      withholding: withholdingOf(w),
      texts: textKeepingOf(w),
      contents: contentsOf(w),
    }),
  );
  const own = ownOf(w, PLANS_PACKAGE, { types: PLAN_TYPES, items: PLAN_ITEMS });
  const plans = value(
    startPlans({
      ...gives,
      ...own,
      escalations,
      filings,
      watches: watchesOf(w),
      journal: {} as never,
      short: async () => false,
    }),
  );
  return { plans, escalations, armPlans: () => arm(own.scheduler) };
});

/** What stands in for `slice/assistant`: a test says whether such runs are on, why none may be opened for a plan, and
 *  what comes of starting one; it reads what was asked, in order. */
export type Desk = {
  on: boolean;
  /** Why what the runs would take can't be told, or `null` where it can. */
  untold: string | null;
  /** Why none may be opened for a plan, or that asking throws. */
  readonly stands: Map<string, string | Error>;
  start: (plan: string) => { readonly run: string } | { readonly refused: string };
  readonly asked: string[];
  readonly projects: (string | null)[];
};
const deskOf = starter(
  "the desk",
  (): Desk => ({
    on: true,
    untold: null,
    stands: new Map(),
    start: (plan) => ({ run: `RUN-${plan}` }),
    asked: [],
    projects: [],
  }),
);
const startsOf = (desk: Desk): ReplyRuns => ({
  on: async (_ctx: CallContext, project: Id<string> | null) => {
    desk.asked.push("on");
    desk.projects.push(project);
    return desk.on;
  },
  stands: async (_ctx, plan) => {
    desk.asked.push(`stands ${plan}`);
    const stands = desk.stands.get(plan) ?? "ready";
    if (stands instanceof Error) throw stands;
    return stands as "ready" | ForeignCode;
  },
  takes: async (_ctx, _project, plans) => {
    desk.asked.push(`takes ${plans.join(" ")}`);
    if (desk.untold !== null) return { ok: false, code: desk.untold as ForeignCode };
    return { ok: true, value: { estimate: null, notEstimated: [0], notServed: [] } as never };
  },
  start: async (_ctx, _project, { ask }) => {
    desk.asked.push(`start ${ask.plan}`);
    const came = desk.start(ask.plan);
    // As the assistant's own: a run is going from then on, until a test ends it.
    if ("run" in came) desk.stands.set(ask.plan, "run_going");
    return "run" in came ? { ok: true, value: came.run as RunId } : { ok: false, code: came.refused as ForeignCode };
  },
});

const repliesOf = starter("slice-plan-replies", (w) => {
  const own = { ...ownOf(w, PLAN_REPLIES_PACKAGE, { items: PLAN_REPLIES_ITEMS }), work: workOf(w) };
  const { actions, dates } = actionsOf(w);
  const { plans, escalations, armPlans } = plansOf(w);
  const given = givenOf(w);
  const replies = value(
    startPlanReplies({
      ...given,
      ...own,
      ...{ plans, actions, dates, escalations, armPlans },
      instructions: (run) => (run === "RUN-1" ? ["options-1"] : null),
    }),
  );
  value(registerReplyFollower(dates, replyFollower(replies)));
  value(registerRestingReader(withholdingOf(w), PLAN_REPLIES_PACKAGE.name, proposalsResting(replies)));
  return replies;
});

/** A world with everything started, and the desk that starts runs where `runs` isn't `false`. */
export function world(
  state: DurableObjectState,
  env: CasesEnv,
  { runs = true, jurisdiction }: { readonly runs?: boolean; readonly jurisdiction?: string } = {},
) {
  const w = begin(state, env, {
    standsBehind: true,
    ...(jurisdiction === undefined ? {} : { jurisdiction }),
    resting: [PLAN_REPLIES_PACKAGE.name],
    forgetters: [...STANDING_ACTS_FAMILY_FORGETTERS, ...FOLLOWING_FAMILY_FORGETTERS],
  });
  guidesOf(w);
  value(registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record()));
  // Authority is stood in for: no project declares what kind of work it does.
  const marks = { counselMatter: false, kinds: [], stake: null, history: [] };
  const told = async (_ctx: CallContext, { project }: { readonly project: ProjectId }) =>
    ({ ok: true, value: { project, ...marks } }) as const;
  value(provideOp(w.holds(AUTHORITY_PACKAGE).ops, projectMarks, told, null, null));
  const replies = repliesOf(w);
  const desk = deskOf(w);
  if (runs) value(registerReplyRuns(replies, startsOf(desk)));
  // Each call first has what was written before it stored: the platform allows one storage operation thirty seconds, and
  // the calls of a case would otherwise be one, where in production each request is apart.
  const apart = <Call extends (...given: never[]) => Promise<unknown>>(call: Call): Call =>
    (async (...given: Parameters<Call>) => {
      await state.storage.sync();
      return call(...given);
    }) as unknown as Call;
  const calls = { ask: apart(w.ask), done: apart(w.done), refused: apart(w.refused), items: apart(w.items) };
  return { w: Object.assign(w, calls, { settle: apart(w.settle) }), replies, desk };
}
