// Goals, and which project's objective serves which.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, type Row, sql } from "@civicsmith/kernel-store";
import { type ActId, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { reliedOn, unacknowledged, wasRead } from "./aspirations.ts";
import { type ArgsOf, GOAL_ID } from "./declare.ts";
import { actAt, aspirationSeen, aspirationUnknown } from "./held.ts";
import {
  type Act,
  actOf,
  actRefused,
  isInside,
  lastOf,
  mayLearn,
  mayStep,
  NEWEST_FIRST,
  pageOf,
  placeRefused,
  runIn,
  STEPS,
  State,
  write,
  writtenBy,
  writtenIf,
} from "./state.ts";
import { ACT, GOAL } from "./tables.ts";
import { accept, limitOf, must, type RefusedWith, refuse, textOf } from "./values.ts";

/** A goal as it is held: what it is under, whoever may see that, and the acts that made it what it is. */
export type HeldGoal = {
  readonly n: number;
  readonly goal: C.GoalId;
  readonly under: C.AspirationId | null;
  readonly declared: ActId;
  readonly said: ActId;
  readonly closed: ActId | null;
};
export const goalOfRow = (row: Row): HeldGoal => ({ ...row, n: Number(row.n) }) as unknown as HeldGoal;

/** The only way to a goal for a call. Whoever is inside sees every one. */
export function goalHeld(state: State, ctx: CallContext, asked: unknown): HeldGoal | null {
  const id = parseId(GOAL_ID, asked);
  if (!id.ok || !isInside(ctx)) return null;
  const [row] = state.rows(sql`SELECT * FROM ${GOAL} WHERE goal = ${id.value}`);
  return row === undefined ? null : goalOfRow(row);
}
function goalUnknown(asked: unknown): RefusedWith<"goal_unknown"> {
  const id = parseId(GOAL_ID, asked);
  return refuse("goal_unknown", id.ok ? { items: [id.value] } : {});
}
const stateOf = (held: HeldGoal): C.GoalState => (held.closed === null ? "open" : "closed");

/** Every link of a project's objective to a goal, made and ended, the last first: the one place that says which serve
 *  it and which have. It applies no sight. */
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export const linksOf = (state: State, goal: string): readonly Act[] =>
  state
    .rows(sql`SELECT * FROM ${ACT} WHERE thing = ${goal} AND did IN ('linked', 'unlinked') ORDER BY n DESC`)
    .map(actOf);
/** The links that stand, each project once. */
const serving = (links: readonly Act[]): readonly Act[] => lastOf(links).filter((act) => act.did === "linked");

function shownOf(state: State, ctx: CallContext, held: HeldGoal): C.Goal {
  const declared = actAt(state, held.declared);
  const closed = held.closed === null ? null : actAt(state, held.closed);
  // No link moves it: a hidden project's would tell an outsider that something was done.
  const last = closed ?? (held.said === held.declared ? declared : actAt(state, held.said));
  return {
    goal: held.goal,
    statement: writtenBy(state, held.said, "statement"),
    bounds: writtenBy(state, held.said, "bounds"),
    under: held.under === null ? null : (aspirationSeen(state, ctx, held.under)?.aspiration ?? null),
    objectives: serving(linksOf(state, held.goal)).flatMap((act) =>
      act.project === null || !mayLearn(state, ctx, act.project)
        ? []
        : [{ project: act.project, by: act.by, at: act.at, why: writtenIf(state, act, "why") }],
    ),
    state: stateOf(held),
    by: declared.by,
    at: declared.at,
    changedAt: last.at,
    closed: closed === null ? null : { why: writtenBy(state, closed.act, "why"), by: closed.by, at: closed.at },
  };
}
const shownNow = (state: State, ctx: CallContext, goal: string): { readonly goal: C.Goal } => {
  const held = goalHeld(state, ctx, goal);
  return { goal: shownOf(state, ctx, must(held === null ? refuse("goal_missing") : accept(held), goal)) };
};

// canon:rzh4br — A member declares a goal
export async function declareRun(state: State, ctx: CallContext, args: ArgsOf<"declareGoal">) {
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    return args.under === null ? accept(null) : reliedOn(state, ctx, args.under);
  };
  const first = judge();
  if (!first.ok) return first;
  const statement = textOf("statement", args.statement, TEXT_MAX.statement);
  if (!statement.ok) return statement;
  const bounds = textOf("bounds", args.bounds, TEXT_MAX.statement);
  if (!bounds.ok) return bounds;
  const words = [statement.value.words, bounds.value.words];
  const named = await unacknowledged(state, ctx, words, [], args.acknowledged);
  if (named !== null) return named;
  const done = state.transact(ctx, (tx) => {
    const under = judge();
    if (!under.ok) return under;
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const goal: C.GoalId = must(allocateId(tx, GOAL_ID, year, null), "a goal's id");
    const act = write(state, tx, ctx, {
      did: "goal_declared",
      thing: goal,
      project: null,
      texts: { statement: statement.value, bounds: bounds.value },
    });
    runIn(
      tx,
      sql`INSERT INTO ${GOAL} (goal, under, declared, said) VALUES (${goal}, ${under.value?.aspiration ?? null}, ${act}, ${act})`,
    );
    return accept(shownNow(state, ctx, goal));
  });
  if (done.ok && first.value !== null && first.value.project !== null) await arm(state.given.scheduler);
  return done;
}

/** The goal a member's act is on, where the step may be taken from how it stands. */
function toChange(state: State, ctx: CallContext, asked: string, step: keyof typeof STEPS.goal) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const held = goalHeld(state, ctx, asked);
  if (held === null) return goalUnknown(asked);
  return mayStep(STEPS.goal[step], stateOf(held)) ? accept(held) : refuse("goal_closed", { items: [held.goal] });
}

export async function reviseRun(state: State, ctx: CallContext, args: ArgsOf<"reviseGoal">) {
  const judge = () => {
    const held = toChange(state, ctx, args.goal, "revised");
    if (!held.ok) return held;
    return wasRead(state, held.value.said, args.was) ? held : refuse("moved", { items: [held.value.goal] });
  };
  const first = judge();
  if (!first.ok) return first;
  const statement = textOf("statement", args.statement, TEXT_MAX.statement);
  if (!statement.ok) return statement;
  const bounds = textOf("bounds", args.bounds, TEXT_MAX.statement);
  if (!bounds.ok) return bounds;
  const why = textOf("reason", args.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  const words = [statement.value.words, bounds.value.words, why.value.words];
  const named = await unacknowledged(state, ctx, words, [], args.acknowledged);
  if (named !== null) return named;
  return state.transact(ctx, (tx) => {
    const held = judge();
    if (!held.ok) return held;
    const { goal } = held.value;
    const texts = { statement: statement.value, bounds: bounds.value, why: why.value };
    const act = write(state, tx, ctx, { did: "goal_revised", thing: goal, project: null, texts });
    runIn(tx, sql`UPDATE ${GOAL} SET said = ${act} WHERE goal = ${goal}`);
    return accept(shownNow(state, ctx, goal));
  });
}

// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export async function linkRun(state: State, ctx: CallContext, args: ArgsOf<"linkObjective">) {
  return state.transact(ctx, (tx) => {
    const held = toChange(state, ctx, args.goal, "linked");
    if (!held.ok) return held;
    const place = placeRefused(state, ctx, args.project);
    if (place !== null) return place;
    const { goal } = held.value;
    const serves = serving(linksOf(state, goal)).some((act) => act.project === args.project);
    const did = args.serves ? "linked" : "unlinked";
    if (!mayStep(STEPS.link[did], serves ? "serves" : "apart")) return refuse("link_unchanged", { items: [goal] });
    const why = args.why === null ? null : textOf("why", args.why, TEXT_MAX.reason);
    if (why !== null && !why.ok) return why;
    write(state, tx, ctx, {
      did,
      thing: goal,
      project: args.project as Id<string>,
      texts: { why: why?.value ?? null },
    });
    return accept(shownNow(state, ctx, goal));
  });
}

export async function closeRun(state: State, ctx: CallContext, args: ArgsOf<"closeGoal">) {
  return state.transact(ctx, (tx) => {
    const held = toChange(state, ctx, args.goal, "closed");
    if (!held.ok) return held;
    const why = textOf("reason", args.reason, TEXT_MAX.reason);
    if (!why.ok) return why;
    const { goal } = held.value;
    const act = write(state, tx, ctx, { did: "goal_closed", thing: goal, project: null, texts: { why: why.value } });
    runIn(tx, sql`UPDATE ${GOAL} SET closed = ${act} WHERE goal = ${goal}`);
    return accept(shownNow(state, ctx, goal));
  });
}

export async function readRun(state: State, ctx: CallContext, args: ArgsOf<"readGoal">) {
  const held = goalHeld(state, ctx, args.goal);
  return held === null ? goalUnknown(args.goal) : accept({ goal: shownOf(state, ctx, held) });
}
export async function goalsRun(state: State, ctx: CallContext, args: ArgsOf<"goals">) {
  const under = args.under === null ? null : aspirationSeen(state, ctx, args.under);
  if (args.under !== null && under === null) return aspirationUnknown(args.under);
  const only = under?.aspiration ?? null;
  const found = state
    .rows(sql`SELECT * FROM ${GOAL} WHERE ${only} IS NULL OR under = ${only} ORDER BY n DESC`)
    .map(goalOfRow)
    .filter((held) => args.state === null || stateOf(held) === args.state);
  const list = JSON.stringify(["goals", only, args.state]);
  const asked = { after: args.after, limit: limitOf(args.limit, UNDERSTANDING_PAGE_MAX) };
  const page = pageOf(state, list, asked, found, (held) => [NEWEST_FIRST - held.n], 1);
  if (!page.ok) return page;
  return accept({ items: page.value.items.map((held) => shownOf(state, ctx, held)), next: page.value.next });
}

export const goalOf: typeof C.goalOf = (handle, ctx, id) => {
  const state = State.of(handle);
  const held = goalHeld(state, ctx, id);
  return held === null ? refuse("goal_unknown") : accept(shownOf(state, ctx, held));
};
