// The links of watches to the plans that set them running: made and taken back by members, and answered once each when
// the plan ends.
import type { CapabilityMissing, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type DayRefused, setWatchEnd } from "@civicsmith/slice-operations";
import { type PositionMalformed, stopAct } from "@civicsmith/slice-standing-acts";
import type {
  Following,
  FollowingPage,
  LinkAnswered,
  LinkUnknown,
  MatterUnknown,
  NotAsked,
  PlanClosed,
  PlanUnknown,
  WatchLink,
  WatchLinkId,
  WatchOver,
  WatchRef,
  WatchReliedOn,
  WatchUnknown,
} from "../contract.ts";
import { hasJoined, mayContribute, mayJoinIn, setEnd, stop } from "./acting.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { dayOf, isDayToCome } from "./schedule.ts";
import { followedRow } from "./sight.ts";
import { asked, FollowingState, runIn } from "./state.ts";
import { LINK } from "./tables.ts";
import { json, msOf, pageOf, written, writtenOrNull } from "./values.ts";
import { askedNow, linkOf, linksAsked, refOf, reliedOn, seesLink, watchSeen } from "./watched.ts";

/** A plan the call sees, or `null`. */
function planSeen(state: FollowingState, ctx: CallContext, plan: string) {
  const { plans } = state.slots;
  if (plans === null || asked(() => plans.seen(ctx, plan as Id<string>)) !== true) return null;
  return asked(() => plans.standing(plan as Id<string>));
}

const linkRow = (state: FollowingState, id: string): Row | null =>
  state.row(sql`SELECT * FROM ${LINK} WHERE id = ${id} AND taken_back IS NULL`);

type LinkAsked = { readonly plan: string; readonly matters: readonly string[] | null; readonly watch: WatchRef };

// canon:d3dtqn — Only a member links a watch to the plan that set it running
export async function linkWatch(
  state: FollowingState,
  ctx: CallContext,
  { plan, matters, watch }: LinkAsked,
): Promise<
  Outcome<
    { readonly link: WatchLink; readonly stood: boolean },
    PlanUnknown | NotJoined | PlanClosed | MatterUnknown | WatchUnknown | WatchOver
  >
> {
  const held = planSeen(state, ctx, plan);
  if (held === null) return refuse("plan_unknown");
  if (mayJoinIn(state, ctx, held.project) !== null) return refuse("not_joined");
  if (held.closed !== null) return refuse("plan_closed");
  if (matters !== null && (matters.length === 0 || !matters.every((one) => held.matters.includes(one as Id<string>))))
    return refuse("matter_unknown");
  const seen = watchSeen(state, ctx, watch);
  if (seen === null) return refuse("watch_unknown");
  if (seen.ended) return refuse("watch_over");
  const stood = state.row(
    sql`SELECT * FROM ${LINK} WHERE plan = ${plan} AND kind = ${watch.of} AND watch = ${watch.id} AND taken_back IS NULL AND answer IS NULL`,
  );
  const id = stood === null ? state.newId("link") : String(stood.id);
  if (stood === null)
    state.write(ctx.caller, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${LINK} (id, project, plan, matters, kind, watch, by, at) VALUES (${id}, ${held.project}, ${plan}, ${writtenOrNull(matters === null ? null : [...new Set(matters)])}, ${watch.of}, ${watch.id}, ${ctx.caller}, ${state.instant()})`,
      ),
    );
  const link = linkOf(state, ctx, linkRow(state, id) as Row);
  if (link === null) throw new TypeError("following: a link just made is out of its maker's sight");
  return accept({ link, stood: stood !== null });
}

// canon:d3dtqn — Only a member links a watch to the plan that set it running
export async function unlinkWatch(
  state: FollowingState,
  ctx: CallContext,
  { link }: { readonly link: string },
): Promise<Outcome<{ readonly link: WatchLinkId }, LinkUnknown | NotJoined | LinkAnswered>> {
  const row = linkRow(state, link);
  if (row === null || !seesLink(state, ctx, row)) return refuse("link_unknown");
  if (mayJoinIn(state, ctx, row.project === null ? null : String(row.project)) !== null) return refuse("not_joined");
  if (row.answer !== null) return refuse("link_answered");
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${LINK} SET taken_back = ${written({ by: ctx.caller, at: state.instant() })} WHERE id = ${link}`,
    ),
  );
  return accept({ link: link as WatchLinkId });
}

// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export async function planWatches(
  state: FollowingState,
  ctx: CallContext,
  { plan, after, limit }: { readonly plan: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<FollowingPage<WatchLink>, PlanUnknown | PositionMalformed>> {
  if (planSeen(state, ctx, plan) === null) return refuse("plan_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    state.rows(sql`SELECT * FROM ${LINK} WHERE plan = ${plan} AND taken_back IS NULL AND n < ${from} ORDER BY n DESC`),
    limit,
    (row) => linkOf(state, ctx, row),
    ({ n }) => state.shown(Number(n)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// ---- the question ----

type Answer = { readonly keep: string } | "stop";
type AnswerCode =
  | "arguments_malformed"
  | CapabilityMissing
  | NotJoined
  | LinkUnknown
  | NotAsked
  | WatchReliedOn
  | DayRefused
  | ForeignCode;

/** Keeps a watch until a day or stops it, by its own owner's act in the caller's name, answering the owner's code where
 *  it refuses. Of a duty nothing ends but the caller's own being told of it, which the answer itself says. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
async function carryOut(
  state: FollowingState,
  ctx: CallContext,
  watch: WatchRef,
  answer: Answer,
): Promise<AnswerCode | null> {
  const id = watch.id as Id<string>;
  switch (watch.of) {
    case "duty":
      return null;
    case "follow": {
      const row = followedRow(state, id);
      if (row === null) return "link_unknown";
      if (answer === "stop") {
        state.write(ctx.caller, (tx) => stop(state, tx, ctx, id, null));
        return null;
      }
      const missing = mayContribute(state, ctx) ?? hasJoined(state, ctx, row);
      if (missing !== null) return missing;
      state.write(ctx.caller, (tx) => setEnd(state, tx, ctx, id, answer.keep));
      await state.arm();
      return null;
    }
    case "address": {
      const done =
        answer === "stop"
          ? await call(state.given.ops, ctx, stopAct, { act: id, reason: null })
          : await call(state.given.ops, ctx, setWatchEnd, { watch: id, until: answer.keep });
      return done.ok ? null : (done.code as string as ForeignCode);
    }
    case "question": {
      const { questions } = state.slots;
      if (questions === null) return "link_unknown";
      const done = answer === "stop" ? await questions.stop(ctx, id) : await questions.keep(ctx, id, answer.keep);
      return done.ok ? null : done.code;
    }
  }
}

const answerWritten = (
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  links: readonly Row[],
  answer: Answer,
): void => {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(answered_n), 0) AS n FROM ${LINK}`);
  const order = Number(last?.n) + 1;
  for (const { id } of links)
    runIn(
      tx,
      sql`UPDATE ${LINK} SET answer = ${written(answer)}, answered_by = ${ctx.caller}, answered_at = ${state.instant()}, answered_n = ${order} WHERE id = ${id ?? null} AND answer IS NULL`,
    );
};

// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export async function answerWatchQuestion(
  state: FollowingState,
  ctx: CallContext,
  { link, answer }: { readonly link: string; readonly answer: Answer },
): Promise<Outcome<WatchLink, AnswerCode>> {
  const row = linkRow(state, link);
  if (row === null || !seesLink(state, ctx, row)) return refuse("link_unknown");
  if (askedNow(state, ctx, row) === null) return refuse("not_asked");
  const watch = refOf(row);
  if (reliedOn(state, watch, String(row.plan))) return refuse("watch_relied_on");
  if (answer !== "stop" && !isDayToCome(state, answer.keep)) return refuse("day_refused");
  // Which links are asked is told before the watch is stopped, after which none is.
  const due = linksAsked(state, ctx, watch);
  const refused = await carryOut(state, ctx, watch, answer);
  if (refused !== null) return refuse(refused);
  state.write(ctx.caller, (tx) => answerWritten(state, tx, ctx, due, answer));
  const told = linkOf(state, ctx, linkRow(state, link) as Row);
  if (told === null) throw new TypeError("following: a link just answered is out of its answerer's sight");
  return accept(told);
}

/** From when a member is no longer told of a duty, by what they answered of it last; or `null` where they are told as
 *  ever, having answered nothing or having linked it since to a plan whose question they have not answered. */
// canon:m3nb22 — A count is a disclosure
export function dutyTold(
  following: Following,
  member: Actor,
  duty: Id<string>,
): { readonly until: string; readonly since: ReturnType<FollowingState["instant"]> } | null {
  const state = FollowingState.of(following);
  const last = state.row(
    sql`SELECT * FROM ${LINK} WHERE kind = 'duty' AND watch = ${duty} AND answered_by = ${member} AND taken_back IS NULL ORDER BY answered_n DESC, n DESC LIMIT 1`,
  );
  if (last === null) return null;
  const since = state.row(
    sql`SELECT 1 AS linked FROM ${LINK} WHERE kind = 'duty' AND watch = ${duty} AND by = ${member} AND taken_back IS NULL AND answer IS NULL AND at >= ${String(last.answered_at)} LIMIT 1`,
  );
  if (since !== null) return null;
  const answer = json<Answer>(last.answer);
  const at = String(last.answered_at) as ReturnType<FollowingState["instant"]>;
  return { until: answer === "stop" ? dayOf(state, msOf(at)) : answer.keep, since: at };
}
