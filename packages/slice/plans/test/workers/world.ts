// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import assert from "node:assert/strict";
import {
  AUTHORITY_PACKAGE,
  ownProjects,
  type ProjectHistoryEntry,
  participants,
  projectHistory,
  projectMarks,
} from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, provideOp } from "@civicsmith/kernel-ops";
import type { ActionId } from "@civicsmith/slice-action";
import { registerPlanReader } from "@civicsmith/slice-watches";
import { ENTITIES_PACKAGE, registerEntityRows } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type ArgsOf,
  actor,
  at,
  world as begin,
  START,
  starter,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { breachEffectsOf, determinationsOf, stancesOf } from "@civicsmith/world-actions";
import { FOLLOWING_FAMILY_FORGETTERS } from "@civicsmith/world-following";
import { STANDING_ACTS_FAMILY_FORGETTERS } from "@civicsmith/world-standing-acts";
import {
  type Disposition,
  decideOptions,
  layOutScenario,
  type MatterAsked,
  type OptionAsked,
  type OptionShown,
  openPlan,
  type PhaseAsked,
  PLAN_ITEMS,
  PLAN_TYPES,
  PLANS_PACKAGE,
  type PlanId,
  type PlanShown,
  planReader,
  readActionPlan,
  recordReview,
  type ScenarioShown,
  startOption,
  startPlans,
  writeOption,
} from "../../contract.ts";
import { breathe } from "./deeds.ts";
import { actionsOf, datesOf, escalationsOf, filingsOf, holdsOf, journalOf, watchesOf } from "./family.ts";

export const plansOf = starter("slice-plans", (w: World) => {
  const own = w.holds(PLANS_PACKAGE);
  const { authority } = w;
  value(registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record()));
  const watches = watchesOf(w);
  const plans = value(
    startPlans({
      store: own.store,
      ops: own.ops,
      record: own.record(PLAN_TYPES),
      scheduler: own.scheduler,
      items: own.items(PLAN_ITEMS),
      stances: stancesOf(w),
      journal: journalOf(w).journal,
      actions: actionsOf(w),
      dates: datesOf(w),
      holds: holdsOf(w),
      determinations: determinationsOf(w),
      effects: breachEffectsOf(w),
      escalations: escalationsOf(w),
      filings: filingsOf(w),
      inquiries: inquiriesOf(w),
      watches,
      obligations: obligationsOf(w),
      norms: normsOf(w),
      time: timeOf(w),
      calendar: calendarOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      counselMatter: authority.counselMatter,
      joined: authority.joined,
      joinedSince: (project, member) =>
        authority.joined(project, member) ? (authorityOf(w).back.get(member) ?? at(START)) : null,
      owners: authority.owners,
      activeMember: authority.activeMember,
      lastDeparture: (member) => authorityOf(w).departed.get(member) ?? null,
      short: async () => false,
      demandKinds: w.demandKinds,
      zone: () => "America/Los_Angeles",
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerPlanReader(watches, planReader(plans)));
  return plans;
});

/** Authority's own reads of a project, of who took part in it and of the caller. These stand in for them, since the
 *  world starts no authority: a test says who left a project in `left`, since when who came back is in theirs in `back`,
 *  and when a member last left the team in `departed`. */
export const authorityOf = starter("the reads of authority", (w: World) => {
  const { ops } = w.holds(AUTHORITY_PACKAGE);
  const left = new Map<string, readonly ProjectHistoryEntry[]>();
  const [back, departed] = [new Map<string, Instant>(), new Map<string, Instant>()];
  const of = (project: string) => w.here.projects.get(project);
  const told = <T>(answer: T) => ({ ok: true as const, value: answer });
  const marks = { counselMatter: false, kinds: ["fixing"] as const, stake: null, history: [] };
  value(provideOp(ops, projectMarks, async (_ctx, { project }) => told({ project, ...marks }), null, null));
  value(provideOp(ops, projectHistory, async (_ctx, { project }) => told(left.get(project) ?? []), null, null));
  const parts = async (_ctx: unknown, { project }: { readonly project: string }) =>
    told(
      [...(of(project)?.owners ?? []), ...(of(project)?.joined ?? [])].map((member) => ({
        ...{ member: actor(member), owner: of(project)?.owners.has(member) === true, joined: true },
        ...{ leaving: null, ownership: null },
      })),
    );
  value(provideOp(ops, participants, parts, null, null));
  const projects = async (ctx: CallContext) =>
    told(
      [...w.here.projects].flatMap(([project, one]) =>
        one.owners.has(ctx.caller) || one.joined.has(ctx.caller)
          ? [
              {
                ...{
                  project,
                  name: `The project ${project.slice(-1)}`,
                  administrator: false,
                  sight: null,
                  active: true,
                },
                position: one.owners.has(ctx.caller) ? ("owner" as const) : ("joined" as const),
              },
            ]
          : [],
      ) as never,
    );
  value(provideOp(ops, ownProjects, projects, null, null));
  return { left, back, departed };
});
export function world(state: DurableObjectState, env: CasesEnv): World {
  const forgetters = [...STANDING_ACTS_FAMILY_FORGETTERS, ...FOLLOWING_FAMILY_FORGETTERS];
  const w = begin(state, env, { jurisdiction: "test-port-ellery", standsBehind: true, forgetters });
  plansOf(w);
  authorityOf(w);
  // Each call first has what was written before it stored: the platform allows one storage operation thirty seconds, and
  // the calls of a case would otherwise be one, where in production each request is apart.
  const apart = <Call extends (...given: never[]) => Promise<unknown>>(call: Call): Call =>
    (async (...given: Parameters<Call>) => {
      await state.storage.sync();
      return call(...given);
    }) as unknown as Call;
  const calls = { ask: apart(w.ask), done: apart(w.done), refused: apart(w.refused), items: apart(w.items) };
  return Object.assign(w, calls, { settle: apart(w.settle) });
}

/** A plan opened by a member, about a question. */
export async function opened(
  w: World,
  who: Who,
  {
    project,
    title,
    question,
  }: { readonly project: Id<string> | null; readonly title: string; readonly question: string },
): Promise<{ readonly plan: PlanId; readonly act: string; readonly matter: string }> {
  const { plan } = await opens(w, { project, title, about: [{ question, infraction: false }] }, who);
  const [matter] = plan.about;
  assert.ok(matter);
  return { plan: plan.plan, act: plan.title.act, matter: matter.matter };
}
type About = MatterAsked["about"];
export const words = (text: string) => ({ words: text, drafted: null });
/** What a member asks who opens a plan about some things, of which none arose from a reply. */
export const opening = ({
  project = TIPS,
  title = "Leases in public",
  about,
}: {
  readonly project?: Id<string> | null;
  readonly title?: string;
  readonly about: readonly About[];
}) => ({ project, title: words(title), matters: about.map((one) => ({ about: one, arose: null })) });
export const opens = async (w: World, given: Parameters<typeof opening>[0], who: Who = "ann") =>
  w.done(who, openPlan, opening(given));

/** A plan as a member reads it. */
export const reads = async (w: World, plan: string, who: Who = "ann"): Promise<PlanShown> =>
  (await w.done(who, readActionPlan, { plan })).plan;

// ---- options ----

/** What an option states where a case says nothing else: something the team would do itself. */
export const option = (serves: readonly string[], states: Partial<OptionAsked> = {}): OptionAsked => ({
  ...{ summary: words("Write to the office"), detail: null, category: "other", serves, to: null, dates: [] },
  ...{ tier: null, lobbies: null, takesUp: null },
  ...states,
});
/** The option as the plan's page has it. */
export const read = async (w: World, plan: string, id: string, who: Who = "ann"): Promise<OptionShown> =>
  (await reads(w, plan, who)).options.find((one) => one.option === id) ?? assert.fail("the option isn't read");
/** What a member asks who writes an option over the plan as they read it now. */
export const writing = async (
  w: World,
  plan: string,
  states: OptionAsked,
  again: string | null = null,
  who: Who = "ann",
) => ({
  ...{ plan, seen: (await reads(w, plan, who)).seen, option: again, states },
  reason: again === null ? null : words("We know more now."),
});
export async function writes(
  w: World,
  plan: string,
  states: OptionAsked,
  again: string | null = null,
  who: Who = "ann",
) {
  await breathe();
  return (await w.done(who, writeOption, await writing(w, plan, states, again, who))).option;
}
type Remind = ArgsOf<typeof decideOptions>["remind"];
export const deciding = async (
  w: World,
  plan: string,
  options: readonly string[],
  as: Disposition,
  remind: Remind = [],
  who: Who = "ann",
) => ({ plan, seen: (await reads(w, plan, who)).seen, options, as, why: words("So we decided."), remind });
export async function decides(...asked: Parameters<typeof deciding>) {
  await breathe();
  const [w, , , , , who = "ann"] = asked;
  return (await w.done(who, decideOptions, await deciding(...asked))).options;
}
type Starting = ArgsOf<typeof startOption>["states"];
export const starting = async (
  w: World,
  plan: string,
  id: string,
  to: Starting["to"],
  states: Partial<Starting> = {},
  who: Who = "ann",
) => ({
  ...{ plan, seen: (await reads(w, plan, who)).seen, option: id, whyFirst: words("The lease is signed tomorrow.") },
  states: {
    ...{ kind: "other", name: words("The lease of the pier"), asks: null, to, rests: [], claimsBreach: false },
    ...{ override: null, replyOwed: null, follows: null, forStep: null },
    ...states,
  },
});
/** An option of a plan, written, chosen and started, that addresses the office that acted and claims its breach. */
export async function started(
  w: World,
  plan: string,
  serves: readonly string[],
  { office, determination }: { readonly office: string; readonly determination: string },
): Promise<ActionId> {
  const to = { is: "office", office } as const;
  const { option: id } = await writes(w, plan, option(serves, { to }));
  await decides(w, plan, [id], "chosen");
  const says = { rests: [{ on: { determination }, as: "rests_on" }], claimsBreach: true, replyOwed: true } as const;
  await breathe();
  return (await w.done("ann", startOption, await starting(w, plan, id, to, says))).action;
}
/** A member looks the plan over as they read it, or as it read before. */
export async function reviews(w: World, plan: string, over: string | null = null, who: Who = "ann") {
  await breathe();
  const seen = over ?? (await reads(w, plan, who)).seen;
  return (await w.done(who, recordReview, { plan, seen, decided: words("We go on.") })).review;
}

// ---- scenarios ----

/** A phase where a case says nothing else: one that starts with its scenario and holds nothing. */
export const phase = (key: string, states: Partial<PhaseAsked> = {}): PhaseAsked => ({
  ...{ key, name: words(`The phase ${key}`), options: [], starts: { on: "start" }, checkpoint: null },
  answersHostile: false,
  ...states,
});
export const checkpoint = (afterDays: number, condition = "The office answered us.") => ({
  afterDays,
  condition: words(condition),
});
/** What a member asks who lays a scenario out over the plan as they read it now. */
export const laying = async (
  w: World,
  plan: string,
  phases: readonly PhaseAsked[],
  again: string | null = null,
  who: Who = "ann",
) => ({ plan, seen: (await reads(w, plan, who)).seen, scenario: again, name: words("If they answer"), phases });
export async function lays(...asked: Parameters<typeof laying>) {
  await breathe();
  const [w, , , , who = "ann"] = asked;
  return (await w.done(who, layOutScenario, await laying(...asked))).scenario;
}
/** The scenario as the plan's page has it. */
export const scenarioRead = async (w: World, plan: string, id: string, who: Who = "ann"): Promise<ScenarioShown> =>
  (await reads(w, plan, who)).scenarios.find(({ scenario }) => scenario === id) ?? assert.fail("it isn't read");
export const judging = async (
  w: World,
  plan: string,
  scenario: string,
  key: string,
  met: boolean,
  note: string | null = null,
  who: Who = "ann",
) => {
  const { seen } = await reads(w, plan, who);
  return { ...{ plan, seen, scenario, phase: key, met }, note: note === null ? null : words(note) };
};
