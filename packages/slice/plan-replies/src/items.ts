// What members are told: that a plan was marked after a reply. An item is derived at each reading, under the caller's own
// sight.
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PlanAt, type PlanId, planWhole, readActionPlan, repliesThatMarked } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { askForOptions, PACKAGE_NAME } from "./declare.ts";
import { mayAsk, planSeen, runStarted, type State } from "./state.ts";
import { accept, must } from "./values.ts";

const MARKED = must(
  declareItemKind<C.PlanMarkedCode>({
    owner: PACKAGE_NAME,
    name: "plan_marked",
    // Never given to another kind: what members did with items is kept under it.
    id: "plan-reply-1",
    aboutBody: false,
    machineWork: false,
    says: ["marked_after_reply"],
    class: "status",
  }),
  "the kind of item for a plan marked after a reply",
);
export const PLAN_REPLIES_ITEMS: typeof C.PLAN_REPLIES_ITEMS = Object.freeze([MARKED] as const);

type Titled = { readonly at: PlanAt; readonly title: string | null };
/** A plan with its title, or `null` where the call may not see one that it has. */
async function titled(state: State, ctx: CallContext, plan: PlanId): Promise<Titled | null> {
  const at = planSeen(state, ctx, plan);
  const whole = at === null ? null : await planWhole(state.given.plans, ctx, plan);
  if (at === null || whole === null || !whole.ok) return null;
  const { words, gone } = whole.value.title;
  return words === null && gone !== "expunged" ? null : { at, title: words };
}

// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export const producer = (state: State): ItemProducerSpec => ({
  name: "plan_replies",
  raises: PLAN_REPLIES_ITEMS,
  async read(ctx, after, limit) {
    const plans = new Map<PlanId, Titled | null>();
    const items: Item<C.PlanMarkedCode>[] = [];
    let next = after;
    // A page is filled past what the call may not see, so that its length tells nothing of that.
    do {
      const page = repliesThatMarked(state.given.plans, ctx, next, limit - items.length);
      for (const { plan, reply, at: raised } of page.items) {
        if (!plans.has(plan)) plans.set(plan, await titled(state, ctx, plan));
        const seen = plans.get(plan) ?? null;
        if (seen === null) continue;
        const on = { kind: "plan", id: plan };
        const code = { code: "marked_after_reply", values: {} } as const;
        items.push({
          kind: MARKED,
          key: `${plan}/${reply}`,
          subject: { ...on, title: seen.title },
          instances: [],
          case: seen.at.project === null ? null : { kind: "project", id: seen.at.project },
          summary: code,
          detail: code,
          basis: { rests: [{ kind: "entry", id: reply }], derivation: null },
          door: [{ op: readActionPlan, on }],
          options: mayAsk(seen.at, "hand") && !runStarted(state, reply, plan) ? [{ op: askForOptions, on }] : [],
          raised: { at: raised },
          deadline: null,
          addressed: "all_who_see",
        });
      }
      next = page.next;
    } while (next !== null && items.length < limit);
    return accept({ items, next });
  },
});
