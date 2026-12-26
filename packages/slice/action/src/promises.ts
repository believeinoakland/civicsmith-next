// What the team promised somebody, and that a promise binds no more.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { actionOfAct } from "@civicsmith/slice-action-keeping";
import type * as C from "../contract.ts";
import { acting, actRefused, type State, writes } from "./state.ts";
import { accept, idsOf, refuse, TEXT_MAX, wordingOf } from "./values.ts";

type ActRefused = NotASession | CapabilityMissing | C.ActionUnknown | PositionCode | C.TextMalformed;
function promiseIn({ promises }: C.ActionHeld, act: C.ActionActId): C.PromiseShown {
  const one = promises.find(({ promise }) => promise === act);
  if (one === undefined) throw new TypeError("action: a promise just written to is not there");
  return one;
}

// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export async function recordPromiseRun(
  state: State,
  ctx: CallContext,
  given: { readonly action: string; readonly kind: C.PromiseKind; readonly says: C.Wording },
): Promise<Outcome<{ readonly promise: C.PromiseShown }, ActRefused, OffendingItems>> {
  return state.transact(ctx, (tx) => {
    const held = acting(state, ctx, given.action);
    if (!held.ok) return held;
    const says = wordingOf(given.says, "says", TEXT_MAX.note);
    if (!says.ok) return says;
    const write = { write: "promise", kind: given.kind, says: says.value } as const;
    const done = writes(state, tx, ctx, held.value.action, write, []);
    return done.ok ? accept({ promise: promiseIn(done.value.action, done.value.act) }) : done;
  });
}
export async function endPromiseRun(
  state: State,
  ctx: CallContext,
  given: { readonly promise: string; readonly why: C.Wording },
): Promise<Outcome<{ readonly promise: C.PromiseShown }, ActRefused | C.PromiseUnknown, OffendingItems>> {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refused;
    const made = actionOfAct(state.handle, ctx, given.promise);
    if (made === null) return refuse("promise_unknown", { items: idsOf(given.promise) });
    const held = acting(state, ctx, made.action);
    if (!held.ok) return held;
    const why = wordingOf(given.why, "why", TEXT_MAX.long);
    if (!why.ok) return why;
    const write = { write: "promise_ended", promise: made.act, why: why.value } as const;
    const done = writes(state, tx, ctx, held.value.action, write, ["promise_unknown"]);
    return done.ok ? accept({ promise: promiseIn(done.value.action, made.act) }) : done;
  });
}
