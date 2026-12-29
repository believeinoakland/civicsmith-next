// What recording a reply sets going: said before, done as the reply stands, and told after. Everything here is asked in
// the call of the member who records it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { askForWork, newRequestId, type WorkRequestId } from "@civicsmith/kernel-work";
import { type ActionId, actionOf, entryOf, linkedTo, placeOf, type ResponseRecorded } from "@civicsmith/slice-action";
import { type PlanId, plansReached } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { PLAN_WORK } from "./declare.ts";
import { asking, cameOf, cameTo, mayAsk, passedOver, planSeen, State } from "./state.ts";
import { accept, refuseOf } from "./values.ts";

type Place = { readonly action: ActionId; readonly project: Id<string> | null; readonly linked: readonly Id<string>[] };
/** The open plans a reply there reaches and for which the caller could ask for options, in the order they are taken. The
 *  rest of what is reached is never told of. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
const plansFor = (state: State, ctx: CallContext, { action, project, linked }: Place): readonly PlanId[] =>
  plansReached(state.given.plans, { action, project, linked }).filter((plan) => {
    const at = planSeen(state, ctx, plan);
    return at !== null && mayAsk(at, "reply");
  });

export async function beforeRun(state: State, ctx: CallContext, asked: { readonly action: string }) {
  const { actions } = state.given;
  const held = actionOf(actions, ctx, asked.action);
  if (!held.ok) return refuseOf("action_unknown", [asked.action]);
  const none = (why: Extract<C.BeforeReply, { readonly none: unknown }>["none"]): ReturnType<typeof answer> =>
    answer({ plans: [], none: why });
  const answer = (value: C.BeforeReply) => accept(value);
  const { action } = held.value;
  const project = placeOf(actions, action)?.project ?? null;
  const { runs } = state;
  const plans = plansFor(state, ctx, { action, project, linked: project === null ? [] : linkedTo(actions, project) });
  if (runs === null || plans.length === 0) return none(null);
  if (!(await runs.on(ctx, project))) return none("reply_runs_off");
  const ready: PlanId[] = [];
  let why: Exclude<Awaited<ReturnType<C.ReplyRuns["stands"]>>, "ready"> | null = null;
  for (const plan of plans) {
    const stands = await runs.stands(ctx, plan);
    if (stands === "ready") ready.push(plan);
    else why ??= stands;
  }
  if (ready.length === 0) return none(why);
  const takes = await runs.takes(ctx, project, ready);
  // The runs would start all the same: `start` alone judges the account, so what can't be told is only what they take.
  return answer(
    takes.ok ? { plans: ready, takes: takes.value as C.EstimateShown } : { plans: ready, untold: takes.code },
  );
}

/** Each plan is taken in turn, and stands by itself: what fails on one keeps no other from its run. The rows of all of
 *  them stand before the first is waited for, so that a stop leaves none untold. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const replyFollower: typeof C.replyFollower = (handle) => async (ctx, reply) => {
  const state = State.of(handle);
  const { runs } = state;
  if (runs === null || !(await runs.on(ctx, reply.project))) return;
  const reached = plansFor(state, ctx, reply).map((plan) => ({ plan, id: newRequestId(state.given.work) }));
  if (reached.length === 0) return;
  asking(state, ctx, reply.entry, reached);
  const failed: unknown[] = [];
  for (const { plan, id } of reached) {
    try {
      await followOne(state, runs, ctx, reply, plan, id);
    } catch (error) {
      failed.push(error);
    }
  }
  if (failed.length > 0) throw failed[0];
};

async function followOne(
  state: State,
  runs: C.ReplyRuns,
  ctx: CallContext,
  { action, entry, project }: ResponseRecorded,
  plan: PlanId,
  id: WorkRequestId,
): Promise<void> {
  const notAsked = (code: string) =>
    cameTo(state, ctx, entry, plan, { came: "not_asked", request: null, run: null, code });
  const stands = await runs.stands(ctx, plan);
  // What was judged before the waiting is judged again, since the plan may have closed meanwhile.
  const at = planSeen(state, ctx, plan);
  if (at === null || !mayAsk(at, "reply")) return passedOver(state, ctx, entry, plan);
  if (stands !== "ready") return notAsked(stands);
  const ask = { plan, reply: { action, entry } };
  const asked = await askForWork(state.given.work, ctx, PLAN_WORK, ask, plan, id);
  // No route has kept a request that was refused, so there is none.
  if (!asked.ok) return notAsked(asked.code);
  const started = await runs.start(ctx, project, { id, ask });
  cameTo(
    state,
    ctx,
    entry,
    plan,
    started.ok
      ? { came: "run", request: id, run: started.value, code: null }
      : { came: "refused", request: id, run: null, code: started.code },
  );
}

/** The receipt. A plan the member sees no more is left out, and to anybody else there is none. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export async function startedRun(state: State, ctx: CallContext, asked: { readonly entry: string }) {
  const entry = entryOf(state.given.actions, ctx, asked.entry);
  if (!entry.ok) return refuseOf("entry_unknown", [asked.entry]);
  const plans = cameOf(state, ctx, entry.value.entry).flatMap(
    ({ plan: id, came, request, run, code }): readonly C.ReplyRun[] => {
      const at = planSeen(state, ctx, id);
      if (at === null) return [];
      const { plan } = at;
      if (came === "run") return [{ plan, run: run as RunId }];
      if (came === "not_asked") return [{ plan, notAsked: code as C.RunGoing }];
      if (came === "refused") return [{ plan, request: request as WorkRequestId, refused: code as C.RunGoing }];
      return [{ plan, request: request as WorkRequestId, cutShort: true }];
    },
  );
  return accept({ plans });
}
