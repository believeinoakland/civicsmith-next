// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import assert from "node:assert/strict";
import { AUTHORITY_PACKAGE, projectMarks } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { provideOp } from "@civicsmith/kernel-ops";
import type { ActionId } from "@civicsmith/slice-action";
import { ENTITIES_PACKAGE, registerEntityRows } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { type ArgsOf, world as begin, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf } from "@civicsmith/world-actions";
import {
  type Disposition,
  decideOptions,
  layOutScenario,
  type MatterAsked,
  type OptionAsked,
  type OptionShown,
  openPlan,
  type PhaseAsked,
  PLAN_TYPES,
  PLANS_PACKAGE,
  type PlanId,
  type PlanShown,
  type ScenarioShown,
  startOption,
  startPlans,
  writeOption,
} from "../../contract.ts";
import { actOn, type Working } from "../../src/acting.ts";
import { settleReviewed } from "../../src/marks.ts";
import { planShown } from "../../src/shown.ts";
import { doorOf } from "../../src/sight.ts";
import { State } from "../../src/state.ts";
import { breathe } from "./deeds.ts";
import { absent, actionsOf, datesOf, escalationsOf, filingsOf, holdsOf } from "./family.ts";

export const plansOf = starter("slice-plans", (w: World) => {
  const own = w.holds(PLANS_PACKAGE);
  const { authority } = w;
  value(registerEntityRows(entitiesOf(w), w.holds(ENTITIES_PACKAGE).record()));
  return value(
    startPlans({
      store: own.store,
      ops: own.ops,
      record: own.record(PLAN_TYPES),
      scheduler: own.scheduler,
      items: absent("the kinds of item"),
      stances: stancesOf(w),
      journal: absent("slice/project-journal"),
      actions: actionsOf(w),
      dates: datesOf(w),
      holds: holdsOf(w),
      determinations: determinationsOf(w),
      escalations: escalationsOf(w),
      filings: filingsOf(w),
      inquiries: inquiriesOf(w),
      watches: absent("slice/watches"),
      obligations: obligationsOf(w),
      norms: normsOf(w),
      time: timeOf(w),
      calendar: calendarOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      counselMatter: authority.counselMatter,
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      short: async () => false,
      demandKinds: w.demandKinds,
      zone: () => "America/Los_Angeles",
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The kinds of work each project declares, which authority's own read tells. This stands in for it, since the world
 *  starts no authority. */
const marksOf = starter("the marks of projects", (w: World) =>
  value(
    provideOp(
      w.holds(AUTHORITY_PACKAGE).ops,
      projectMarks,
      async (_ctx, { project }) => ({
        ok: true as const,
        value: { project, counselMatter: false, kinds: ["fixing"] as const, stake: null, history: [] },
      }),
      null,
      null,
    ),
  ),
);
export function world(state: DurableObjectState, env: CasesEnv): World {
  const w = begin(state, env, { jurisdiction: "test-port-ellery" });
  plansOf(w);
  marksOf(w);
  return w;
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

/** A plan as a member reads it. It stands in for `readActionPlan`. */
export async function reads(w: World, plan: string, who: Who = "ann"): Promise<PlanShown> {
  const door = doorOf(State.of(plansOf(w)), await w.as(who), plan);
  assert.ok(door);
  return planShown(door);
}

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
/** A member looks the plan over as they read it, or as it read before. It stands in for `recordReview` as far as that
 *  settles marks, until that op has its code. */
export async function reviews(w: World, plan: string, over: string | null = null, who: Who = "ann"): Promise<void> {
  const seen = over ?? (await reads(w, plan, who)).seen;
  const write = ({ tx, door, stillSo, begin }: Working) => {
    const act = begin();
    const review = act.done("reviewed", { on: null, said: {}, why: act.write("decided", words("We go on.")) });
    if (stillSo) settleReviewed(tx, door, review);
    return { ok: true as const, value: true };
  };
  value(await actOn(State.of(plansOf(w)), await w.as(who), { plan, seen, overStale: true, write }));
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
