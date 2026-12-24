// What the team promised to people, kept on the action for everyone who sees it, and in nothing published.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, act, actedOn, actOn, type Barred } from "./acting.ts";
import { ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { promiseShown } from "./shown.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, runIn } from "./state.ts";
import { PROMISE } from "./tables.ts";
import { judged, keepText } from "./words.ts";
import { keepAct, newAct } from "./write.ts";

type Kept = { readonly promise: string; readonly project: C.ActionListed["project"] };
const answered = (state: ActionState, ctx: CallContext, { promise, project }: Kept) => ({
  promise: promiseShown(new Sight(new Eyes(state, ctx), project), promise),
});

// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export async function promiseRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly kind: C.PromiseKind; readonly says: C.Wording },
): Answer<{ readonly promise: C.PromiseShown }, ActRefused> {
  const done = await actOn(state, ctx, args.action, (tx, action): Judged<Kept, C.TextMalformed> => {
    const says = judged(args.says, ACTION_TEXT_MAX.note);
    if (!says.ok) return says;
    const [kept, at] = [newAct(state), state.instant()];
    keepText(tx, action.id, kept, "says", says.value);
    runIn(
      tx,
      sql`INSERT INTO ${PROMISE} (promise, action, kind, by_actor, at) VALUES (${kept}, ${action.id}, ${args.kind}, ${ctx.caller}, ${at})`,
    );
    keepAct(state, tx, action, { did: "promised", act: kept, by: ctx.caller, at, part: "says" });
    return accept({ promise: kept, project: action.project });
  });
  return done.ok ? accept(answered(state, ctx, done.value)) : done;
}

export async function endPromiseRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly promise: string; readonly why: C.Wording },
): Answer<{ readonly promise: C.PromiseShown }, ActRefused | C.PromiseUnknown> {
  type Codes = Barred | C.TextMalformed | C.PromiseUnknown;
  const done = await act(state, ctx, (tx, eyes): Judged<Kept, Codes> => {
    const row = state.row(sql`SELECT * FROM ${PROMISE} WHERE promise = ${args.promise}`);
    const acted = actedOn(eyes, row === null ? null : String(row.action));
    if (!acted.ok) return refuse(acted.code === "action_unknown" ? "promise_unknown" : acted.code);
    if (row === null || row.ended_at !== null) return refuse("promise_unknown");
    const why = judged(args.why, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    const [kept, at] = [newAct(state), state.instant()];
    const action = acted.value;
    keepText(tx, action.id, kept, "why", why.value);
    runIn(
      tx,
      sql`UPDATE ${PROMISE} SET ended_by = ${ctx.caller}, ended_at = ${at}, ended_act = ${kept} WHERE promise = ${args.promise}`,
    );
    keepAct(state, tx, action, { did: "promise_ended", act: kept, by: ctx.caller, at, part: "why" });
    return accept({ promise: args.promise, project: action.project });
  });
  return done.ok ? accept(answered(state, ctx, done.value)) : done;
}
