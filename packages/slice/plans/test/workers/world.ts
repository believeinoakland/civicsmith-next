// The world of this package's tests: what it rests on, started by the shared starters, and itself over it.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type Who, type World } from "@civicsmith/world";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf } from "@civicsmith/world-actions";
import { PLAN_TYPES, PLANS_PACKAGE, type PlanId, startPlans } from "../../contract.ts";
import { runIn, State } from "../../src/state.ts";
import { beginPlan, tellRecord } from "../../src/surface.ts";
import { MATTER } from "../../src/tables.ts";
import { absent, actionsOf } from "./family.ts";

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
      dates: absent("slice/action-dates"),
      holds: absent("slice/litigation-holds"),
      determinations: determinationsOf(w),
      escalations: absent("slice/escalation"),
      filings: absent("slice/filings"),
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

export function world(state: DurableObjectState, env: CasesEnv): World {
  const w = begin(state, env);
  plansOf(w);
  return w;
}

/** A plan opened by a member, about a question. It stands in for `openPlan` until that act has its code. */
export async function opened(
  w: World,
  who: Who,
  {
    project,
    title,
    question,
  }: { readonly project: Id<string> | null; readonly title: string; readonly question: string },
): Promise<{ readonly plan: PlanId; readonly act: string; readonly matter: string }> {
  const ctx = await w.as(who);
  const state = State.of(plansOf(w));
  const matter = `MATTER-2026-${title
    .toLowerCase()
    .replaceAll(/[^a-z]/g, "")
    .padEnd(16, "a")
    .slice(0, 16)}`;
  return value(
    state.transact(ctx, (tx) => {
      const act = beginPlan(tx, state, ctx, { project, title: { words: title, drafted: null } });
      runIn(
        tx,
        sql`INSERT INTO ${MATTER} (matter, plan, question, infraction, act) VALUES (${matter}, ${act.plan}, ${question}, 0, ${act.act})`,
      );
      act.done("opened", { on: null, said: {}, why: null });
      tellRecord(tx, state, ctx, act.plan);
      return { ok: true as const, value: { plan: act.plan, act: act.act, matter } };
    }),
  );
}
