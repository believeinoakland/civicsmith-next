// What a run's member does while it works: they say that they are there, direct it to use a sign-in of theirs, and have
// their open page open the place for it.
import type { SourcePlace } from "@civicsmith/intake-fetch";
import { openSourceSignIn, sourceLogins } from "@civicsmith/intake-member-sign-ins";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems, type RunId } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { act } from "./declare.ts";
import { move } from "./moves.ts";
import { closesOpenings, directed, directedAt, holdOpening, samePlace } from "./openings.ts";
import { carryOn } from "./owed.ts";
import { parseLogin, parseOpening, parseRun } from "./parsing.ts";
import { mayBeAttended, type Run, runAt } from "./runs.ts";
import { shownRun } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { LOGIN, WORK } from "./tables.ts";
import { accept, must, refuse, written } from "./values.ts";
import { openRunOf } from "./waiting.ts";

export const attendRun: typeof C.attendRun = act("attend_run", parseRun, {
  rung: null,
  ground: "observation",
  neverUndone: false,
});
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export async function attends(state: State, ctx: CallContext, args: { readonly run: string }) {
  const open = await openRunOf(state, ctx, args.run);
  if (!open.ok) return open;
  const { n, run } = open.value;
  const wentOn = state.transact(ctx, (tx) => {
    // One whose provider is down is chosen for again, so that whoever is there now is told so and offered the others.
    const wait = runAt(state, n)?.work?.wait?.for;
    const waits = wait === "member" || (wait === "paused" && mayBeAttended(open.value));
    if (waits) must(move(state, tx, n, { event: "resumed" }), "a run that waits");
    runIn(tx, sql`UPDATE ${WORK} SET attended = ${state.instant()} WHERE n = ${n}`);
    return accept(waits);
  });
  if (wentOn.ok && wentOn.value) await carryOn(state, n);
  return accept({ run: run as RunId });
}

/** Has a wait for a sign-in say at which place the run is directed now, or at none. */
function redirected(state: State, ctx: CallContext, n: number, place: SourcePlace, use: boolean): void {
  state.transact(ctx, (tx) => {
    const wait = runAt(state, n)?.work?.wait ?? null;
    if (wait?.for !== "login") return accept(true);
    const is = wait.directed;
    const now = use ? (is ?? place) : is !== null && samePlace(is, place) ? null : is;
    runIn(tx, sql`UPDATE ${WORK} SET wait = ${written({ ...wait, directed: now })} WHERE n = ${n}`);
    return accept(true);
  });
}

export const directRunLogin: typeof C.directRunLogin = act("direct_run_login", parseLogin, {
  rung: "reversible",
  neverUndone: false,
});
export async function directs(
  state: State,
  ctx: CallContext,
  { run: asked, place, use }: { readonly run: string; readonly place: SourcePlace; readonly use: boolean },
): Promise<Outcome<C.RunShown, "not_a_session" | "run_absent" | "run_closed" | "login_not_callers">> {
  const open = await openRunOf(state, ctx, asked);
  if (!open.ok) return open;
  const run = open.value;
  if (use) {
    const places = await call(state.given.ops, ctx, sourceLogins, {});
    if (!places.ok || !places.value.some((one) => samePlace(one, place))) return refuse("login_not_callers");
  }
  const { site, whose } = place;
  state.transact(ctx, (tx) => {
    // The direction is of the session that gave it, and ends with that.
    if (use && runAt(state, run.n)?.end === null)
      runIn(
        tx,
        sql`INSERT INTO ${LOGIN} (n, site, whose, project, session, at) VALUES (${run.n}, ${site}, ${whose}, ${run.project}, ${String(ctx.session)}, ${state.instant()}) ON CONFLICT (n, site, whose) DO UPDATE SET session = excluded.session, at = excluded.at`,
      );
    if (!use) runIn(tx, sql`DELETE FROM ${LOGIN} WHERE n = ${run.n} AND site = ${site} AND whose = ${whose}`);
    return accept(true);
  });
  redirected(state, ctx, run.n, place, use);
  if (!use) await closesOpenings(state, run, place);
  const now = runAt(state, run.n);
  return accept(
    await shownRun(state, ctx, { run: must(now === null ? refuse("absent") : accept(now), "the run"), as: "member" }),
  );
}

export const openRunLogin: typeof C.openRunLogin = act("open_run_login", parseOpening, {
  rung: null,
  ground: "machinery",
  neverUndone: false,
});
type Secret = Parameters<typeof openSourceSignIn>[2]["secret"];
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export async function opensLogin(
  state: State,
  ctx: CallContext,
  { run: asked, place, secret }: { readonly run: string; readonly place: SourcePlace; readonly secret: unknown },
): Promise<
  Outcome<
    { readonly until: Instant },
    "not_a_session" | "run_absent" | "run_closed" | "not_waited" | "login_not_callers" | ForeignCode,
    OffendingItems
  >
> {
  const open = await openRunOf(state, ctx, asked);
  if (!open.ok) return open;
  const run = open.value;
  const { wait } = run.work;
  if (wait?.for !== "login" || wait.directed === null || !samePlace(wait.directed, place)) return refuse("not_waited");
  if (!directedAt(state, run, place)) {
    // The session that directed it is over, and the direction with it.
    redirected(state, ctx, run.n, place, false);
    return refuse("not_waited");
  }
  const opened = await openSourceSignIn(state.given.signIns, ctx, {
    place,
    run: run.run as string as Parameters<typeof openSourceSignIn>[2]["run"],
    secret: secret as Secret,
  });
  if (!opened.ok) {
    const code = opened.code as string as ForeignCode;
    if ("fault" in opened) return refuse(code, { browser: opened.fault });
    return "until" in opened ? refuse(code, { askAgain: opened.until }) : refuse(code);
  }
  const { opening, until } = opened.value;
  const wentOn = state.transact(ctx, (tx): Outcome<Run, "not_waited"> => {
    const now = runAt(state, run.n);
    if (now?.work?.wait?.for !== "login" || !directed(state, run).some((one) => samePlace(one, place)))
      return refuse("not_waited");
    const moved = move(state, tx, run.n, { event: "resumed" });
    runIn(tx, sql`UPDATE ${WORK} SET attended = ${state.instant()} WHERE n = ${run.n}`);
    return moved.ok ? moved : refuse("not_waited");
  });
  holdOpening(state, run, place, { opening, until });
  if (!wentOn.ok) {
    await closesOpenings(state, run, place);
    return wentOn;
  }
  await carryOn(state, run.n);
  return accept({ until });
}
