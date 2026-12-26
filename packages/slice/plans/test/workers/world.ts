// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import assert from "node:assert/strict";
import { AUTHORITY_PACKAGE, projectMarks } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { provideOp } from "@civicsmith/kernel-ops";
import { allocateId, sql } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf } from "@civicsmith/world-actions";
import {
  type MatterAsked,
  OPTION_ID,
  openPlan,
  PLAN_TYPES,
  PLANS_PACKAGE,
  type PlanId,
  type PlanShown,
  startPlans,
} from "../../contract.ts";
import { planShown } from "../../src/shown.ts";
import { doorOf } from "../../src/sight.ts";
import { appendTo, runIn, State } from "../../src/state.ts";
import { OPTION, OPTION_VERSION } from "../../src/tables.ts";
import { beginAct } from "../../src/words.ts";
import { absent, actionsOf, datesOf, escalationsOf, filingsOf, holdsOf } from "./family.ts";

export const plansOf = starter("slice-plans", (w: World) => {
  const own = w.holds(PLANS_PACKAGE);
  const { authority } = w;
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

/** An option of a plan, chosen, that started an action already held. It stands in for the acts of options. */
export async function started(
  w: World,
  plan: string,
  { serves, action }: { readonly serves: readonly string[]; readonly action: string },
): Promise<void> {
  const ctx = await w.as("ann");
  const state = State.of(plansOf(w));
  value(
    state.transact(ctx, (tx) => {
      const begin = () => beginAct(tx, state, plan as PlanId, ctx.caller, state.instant());
      const wrote = begin();
      const option = value(allocateId(tx, OPTION_ID, 2026, null));
      const summary = wrote.write("summary", { words: "Write to the office", drafted: null });
      wrote.done("option_written", { on: option, said: { version: 1 }, why: summary });
      const start = begin().done("option_started", { on: action, said: { option }, why: null });
      const nothing = { detail: null, to: null, dates: [], tier: null, lobbies: null, takesUp: null };
      const states = JSON.stringify({ summary, category: "other", serves, ...nothing });
      appendTo(tx, OPTION_VERSION, { option, version: 1, plan, act: wrote.act, states });
      runIn(
        tx,
        sql`INSERT INTO ${OPTION} (option, plan, version, started, origin, act) VALUES (${option}, ${plan}, 1, ${start}, ${'{"from":"member"}'}, ${wrote.act})`,
      );
      return { ok: true as const, value: true };
    }),
  );
}
