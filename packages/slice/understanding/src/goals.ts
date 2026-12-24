// Goals: bounded pursuits, declared for every member to see, and the projects whose objectives a member said each breaks
// into.
import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aspirationSeen } from "./aspirations.ts";
import type { ActRefused } from "./hypotheses.ts";
import { GOAL_ID, goalId, newAct, newId } from "./ids.ts";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, runIn, tell, UnderstandingState } from "./state.ts";
import { GOAL, GOAL_ACT, LINK } from "./tables.ts";
import { bit, limitOf, textOrNull } from "./values.ts";
import { keepWords, personsMeant, wordingOf, wordingOrLeft, written, writtenOrNone } from "./wording.ts";

type Shown = { readonly goal: C.Goal };

// ---- as they are read ----

/** The latest each project was said of a goal, where its objective serves it, the earliest linked first. */
export const linksOf = (state: UnderstandingState, goal: string): readonly Row[] =>
  state
    .rows(
      sql`SELECT * FROM ${LINK} l WHERE goal = ${goal} AND n = (SELECT max(n) FROM ${LINK} m WHERE m.goal = l.goal AND m.project = l.project) ORDER BY n`,
    )
    .filter((row) => bit(row.serves));

// canon:2ymgp9 — Goal
// canon:m3nb22 — A count is a disclosure
function shownOf(eyes: Eyes, row: Row): C.Goal {
  const { state } = eyes;
  const goal = String(row.goal);
  const closed = state.row(sql`SELECT * FROM ${GOAL_ACT} WHERE goal = ${goal} AND did = 'closed'`);
  const under = textOrNull<C.AspirationId>(row.under);
  return {
    goal: goal as C.GoalId,
    statement: written(state, row.words_act, "statement"),
    bounds: written(state, row.words_act, "bounds"),
    under: under !== null && eyes.aspiration(under) !== null ? under : null,
    objectives: linksOf(state, goal)
      .filter((one) => eyes.learnsOf(String(one.project)))
      .map((one) => ({
        project: String(one.project) as Id<string>,
        by: String(one.by_actor) as Actor,
        at: String(one.at) as Instant,
        why: writtenOrNone(state, one.act, "why"),
      })),
    state: String(row.state) as C.GoalState,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    changedAt: String(row.changed_at) as Instant,
    closed:
      closed === null
        ? null
        : {
            why: written(state, closed.act, "why"),
            by: String(closed.by_actor) as Actor,
            at: String(closed.at) as Instant,
          },
  };
}
export function goalHeld(state: UnderstandingState, value: unknown): Row | null {
  const id = goalId(value);
  return id === null ? null : state.row(sql`SELECT * FROM ${GOAL} WHERE goal = ${id}`);
}
function shownNow(state: UnderstandingState, ctx: CallContext, id: string): Shown {
  const row = goalHeld(state, id);
  if (row === null) throw new TypeError("understanding: a goal just written is not held");
  return { goal: shownOf(new Eyes(state, ctx), row) };
}
export function goalOf(understanding: C.Understanding, ctx: CallContext, id: unknown): Judged<C.Goal, C.GoalUnknown> {
  const state = UnderstandingState.of(understanding);
  const row = ctx.class === "stranger" ? null : goalHeld(state, id);
  return row === null ? refuse("goal_unknown") : accept(shownOf(new Eyes(state, ctx), row));
}

// ---- the acts ----

type Said = { readonly statement: C.Wording; readonly bounds: C.Wording };
async function saidRead(
  eyes: Eyes,
  asked: Said & { readonly acknowledged: readonly string[] },
): Promise<Judged<Said, "person_unacknowledged" | C.TextMalformed>> {
  const statement = wordingOf(asked.statement, TEXT_MAX.statement);
  const bounds = wordingOf(asked.bounds, TEXT_MAX.statement);
  if (statement === null || bounds === null) return refuse("text_malformed");
  const meant = await personsMeant(eyes, `${statement.words}\n${bounds.words}`, [], asked.acknowledged);
  return meant.ok ? accept({ statement, bounds }) : meant;
}
type Act = {
  readonly goal: string;
  readonly did: "opened" | "revised" | "closed";
  readonly words: readonly (readonly ["statement" | "bounds" | "why", C.Wording])[];
};
function keepAct(state: UnderstandingState, tx: Transaction, ctx: CallContext, { goal, did, words }: Act): string {
  const act = newAct(state);
  runIn(
    tx,
    sql`INSERT INTO ${GOAL_ACT} (act, goal, did, by_actor, at) VALUES (${act}, ${goal}, ${did}, ${ctx.caller}, ${state.instant()})`,
  );
  for (const [field, given] of words) keepWords(tx, { act, field, kind: "goal", thing: goal, bundle: null }, given);
  tell(state, tx, { did: "goal_changed", by: ctx.caller, of: goal });
  return act;
}

// canon:rzh4br — A member declares a goal
export async function declareRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Said & { readonly under: string | null; readonly acknowledged: readonly string[] },
): Answer<Shown, ActRefused | C.AspirationUnknown | C.AspirationRetired | "person_unacknowledged" | C.TextMalformed> {
  const judge = (
    eyes: Eyes,
  ): Judged<Row | null, "not_a_session" | "capability_missing" | C.AspirationUnknown | C.AspirationRetired> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const under = args.under === null ? null : aspirationSeen(eyes, args.under);
    if (args.under !== null && under === null) return refuse("aspiration_unknown");
    return under?.state === "retired" ? refuse("aspiration_retired") : accept(under);
  };
  const eyes = new Eyes(state, ctx);
  const first = judge(eyes);
  if (!first.ok) return first;
  const said = await saidRead(eyes, args);
  if (!said.ok) return said;
  const done = state.transact(ctx, (tx) => {
    const again = judge(new Eyes(state, ctx));
    if (!again.ok) return again;
    const [goal, at] = [newId(state, tx, GOAL_ID), state.instant()];
    const { statement, bounds } = said.value;
    const words = [["statement", statement] as const, ["bounds", bounds] as const];
    const act = keepAct(state, tx, ctx, { goal, did: "opened", words });
    runIn(
      tx,
      sql`INSERT INTO ${GOAL} (goal, words_act, under, state, by_actor, at, changed_at) VALUES (${goal}, ${act}, ${textOrNull(again.value?.aspiration)}, 'open', ${ctx.caller}, ${at}, ${at})`,
    );
    return accept(goal);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

type Open = "not_a_session" | "capability_missing" | C.GoalUnknown | C.GoalClosed;
/** An open goal a contributing member may change, or why they may not. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
function openGoal(state: UnderstandingState, ctx: CallContext, id: string): Judged<Row, Open> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const row = goalHeld(state, id);
  if (row === null) return refuse("goal_unknown");
  return row.state === "closed" ? refuse("goal_closed") : accept(row);
}

export async function reviseRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Said & {
    readonly goal: string;
    readonly reason: C.Wording;
    readonly acknowledged: readonly string[];
    readonly was: string;
  },
): Answer<Shown, ActRefused | Open | C.Moved | "person_unacknowledged" | C.TextMalformed> {
  const judge = (): Judged<Row, Open | C.Moved> => {
    const row = openGoal(state, ctx, args.goal);
    return row.ok && row.value.words_act !== args.was ? refuse("moved") : row;
  };
  const first = judge();
  if (!first.ok) return first;
  const said = await saidRead(new Eyes(state, ctx), args);
  if (!said.ok) return said;
  const why = wordingOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const done = state.transact(ctx, (tx) => {
    const again = judge();
    if (!again.ok) return again;
    const goal = String(again.value.goal);
    const { statement, bounds } = said.value;
    const words = [["statement", statement] as const, ["bounds", bounds] as const, ["why", why] as const];
    const act = keepAct(state, tx, ctx, { goal, did: "revised", words });
    const at = state.instantAfter(String(again.value.changed_at));
    runIn(tx, sql`UPDATE ${GOAL} SET words_act = ${act}, changed_at = ${at} WHERE goal = ${goal}`);
    return accept(goal);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export async function linkRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly goal: string;
    readonly project: string;
    readonly serves: boolean;
    readonly why: C.Wording | null;
  },
): Answer<Shown, ActRefused | PositionCode | Open | C.LinkUnchanged | C.TextMalformed> {
  const done = state.transact(ctx, (tx) => {
    const { project, serves } = args;
    const position = actRefused(state, ctx) ?? positionRefused(state, ctx, project);
    if (position !== null) return refuse(position);
    const row = openGoal(state, ctx, args.goal);
    if (!row.ok) return row;
    const goal = String(row.value.goal);
    if (linksOf(state, goal).some((one) => one.project === project) === serves) return refuse("link_unchanged");
    const why = wordingOrLeft(args.why, TEXT_MAX.reason);
    if (why === undefined) return refuse("text_malformed");
    const act = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${LINK} (act, goal, project, serves, by_actor, at) VALUES (${act}, ${goal}, ${project}, ${serves ? 1 : 0}, ${ctx.caller}, ${state.instant()})`,
    );
    if (why !== null) keepWords(tx, { act, field: "why", kind: "objective_link", thing: goal, bundle: project }, why);
    tell(state, tx, { did: "goal_changed", by: ctx.caller, project, of: goal });
    return accept(goal);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

export async function closeRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly goal: string; readonly reason: C.Wording },
): Answer<Shown, ActRefused | Open | C.TextMalformed> {
  const done = state.transact(ctx, (tx) => {
    const row = openGoal(state, ctx, args.goal);
    if (!row.ok) return row;
    const why = wordingOf(args.reason, TEXT_MAX.reason);
    if (why === null) return refuse("text_malformed");
    const goal = String(row.value.goal);
    keepAct(state, tx, ctx, { goal, did: "closed", words: [["why", why]] });
    const at = state.instantAfter(String(row.value.changed_at));
    runIn(tx, sql`UPDATE ${GOAL} SET state = 'closed', changed_at = ${at} WHERE goal = ${goal}`);
    return accept(goal);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

// ---- the reads ----

export async function readRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly goal: string },
): Answer<Shown, C.GoalUnknown> {
  const row = goalHeld(state, args.goal);
  return row === null ? refuse("goal_unknown") : accept({ goal: shownOf(new Eyes(state, ctx), row) });
}

export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly under: string | null;
    readonly state: C.GoalState | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.UnderstandingPage<C.Goal>, C.AspirationUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  if (args.under !== null && aspirationSeen(eyes, args.under) === null) return refuse("aspiration_unknown");
  const list = ["goals", args.under, args.state];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const rows = state.rows(
    sql`SELECT * FROM ${GOAL} WHERE n < ${from.value ?? Number.MAX_SAFE_INTEGER} AND (${args.under} IS NULL OR under = ${args.under}) AND (${args.state} IS NULL OR state = ${args.state}) ORDER BY n DESC LIMIT ${most + 1}`,
  );
  return accept(
    await pageOf(
      state,
      list,
      rows,
      most,
      ({ n }) => Number(n),
      (row) => shownOf(eyes, row),
    ),
  );
}
