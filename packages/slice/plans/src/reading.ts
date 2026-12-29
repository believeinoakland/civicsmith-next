// Reading a plan whole, listing plans, and where one stands now.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { pageOf } from "./history.ts";
import { headOf, planShown } from "./shown.ts";
import { type Door, doorOf, mattersSeen } from "./sight.ts";
import { gathered, standsTold } from "./stands.ts";
import { orderAfter, State } from "./state.ts";
import { PLAN } from "./tables.ts";
import { accept, naming, PLANS_PAGE_MAX, refuse } from "./values.ts";

export async function readRun(
  state: State,
  ctx: CallContext,
  { plan }: ArgsOf<typeof C.readActionPlan>,
): Promise<Outcome<{ readonly plan: C.PlanShown }, C.PlanUnknown>> {
  const door = doorOf(state, ctx, plan);
  return door === null ? refuse("plan_unknown", naming(plan)) : accept({ plan: await planShown(door) });
}
export const planWhole: typeof C.planWhole = async (plans, ctx, plan) => {
  const read = await readRun(State.of(plans), ctx, { plan });
  return read.ok ? accept(read.value.plan) : read;
};
export async function whereRun(
  state: State,
  ctx: CallContext,
  { plan }: ArgsOf<typeof C.whereItStands>,
): Promise<Outcome<C.WhereItStands, C.PlanUnknown>> {
  const door = doorOf(state, ctx, plan);
  return door === null ? refuse("plan_unknown", naming(plan)) : accept(await standsTold(door, await gathered(door)));
}

/** Whether a plan is about a thing, as the call sees it: by an id it may not see it is about nothing. */
const isAbout = ({ rows, eyes }: Door, id: string): boolean =>
  mattersSeen(rows, eyes).some(({ about }) =>
    "question" in about ? about.question === id : about.determination === id,
  );
/** The plans the call may see, the newest first, before a place. */
function* seen(
  state: State,
  ctx: CallContext,
  before: number,
  { project, about, state: is }: Pick<ArgsOf<typeof C.plans>, "project" | "about" | "state">,
): Generator<{ readonly n: number; readonly held: Door }> {
  for (let place: number | null = before; place !== null; ) {
    const rows: ReturnType<State["rows"]> = state.rows(
      sql`SELECT n, plan FROM ${PLAN} WHERE n < ${place} AND (${project} IS NULL OR project = ${project}) ORDER BY n DESC LIMIT ${PLANS_PAGE_MAX}`,
    );
    for (const { plan, n } of rows) {
      const door = doorOf(state, ctx, plan);
      if (door === null || (is !== null && door.rows.is !== is) || (about !== null && !isAbout(door, about))) continue;
      yield { n: Number(n), held: door };
    }
    place = rows.length < PLANS_PAGE_MAX ? null : Number(rows.at(-1)?.n);
  }
}
/** A plan as a list has it. That it withholds something is worked out only where it would turn what is said of it, and
 *  then as its page does. */
async function listed(door: Door): Promise<C.PlanListed> {
  const head = headOf(door, true);
  return head.suspectedAlone === "undetermined" ? headOf(door, (await planShown(door)).withheld) : head;
}
// canon:m3nb22 — A count is a disclosure
export async function plansRun(
  state: State,
  ctx: CallContext,
  { after, limit, ...asked }: ArgsOf<typeof C.plans>,
): Promise<Outcome<C.PlansPage<C.PlanListed>, "position_malformed">> {
  const list = "plans";
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const { items, next } = pageOf(state, list, limit, seen(state, ctx, from.value, asked), listed);
  return accept({ items: await Promise.all(items), next });
}
