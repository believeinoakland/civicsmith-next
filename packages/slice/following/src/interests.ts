// The imports of public registers that a project's stated interest has watched: kept and read by the package that brings
// registers in, and given their turns here, under the one pause and in the one order of work that follows have. What a
// reading found is told to the project once.
import type { Mandate } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { Following, InterestNotRead, InterestTurn, InterestTurns, StatedInterest } from "../contract.ts";
import { isClosed } from "./address.ts";
import { pauseNow } from "./pausing.ts";
import { seesProject } from "./sight.ts";
import { add, asked, FollowingState, runIn } from "./state.ts";
import { INTEREST, INTEREST_READ } from "./tables.ts";
import { at, HOUR, MINUTE, WEEK } from "./values.ts";

const PAGE = 100;

/** Every interest stated and not past its last day, in the order of their ids; none while nobody keeps any. */
export function* interestsStated(state: FollowingState): Generator<StatedInterest> {
  const { interests } = state.slots;
  if (interests === null) return;
  for (let after: Id<string> | null = null; ; ) {
    const page: readonly StatedInterest[] = asked(() => interests.standing(after, PAGE)) ?? [];
    yield* page;
    const last = page.at(-1);
    if (last === undefined || page.length < PAGE) return;
    after = last.interest;
  }
}

function statedOf(state: FollowingState, interest: string): StatedInterest | null {
  for (const one of interestsStated(state)) if (one.interest === interest) return one;
  return null;
}

const turnOf = (state: FollowingState, interest: string): Row | null =>
  state.row(sql`SELECT * FROM ${INTEREST} WHERE interest = ${interest}`);

/** When an interest is next read: a week after its last reading or, never read here, after it was first met, since the
 *  import itself was read then; and no sooner than what holds it. */
function dueAt(state: FollowingState, interest: string): number | null {
  const row = turnOf(state, interest);
  return row === null ? null : Math.max(Number(row.read_ms) + WEEK, Number(row.hold_ms ?? 0));
}

/** Why an interest is not read now, apart from its last day. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function whyNot(state: FollowingState, { project, behind }: StatedInterest): readonly InterestNotRead[] {
  const why: InterestNotRead[] = [];
  const paused = pauseNow(state);
  if (paused !== null) why.push(paused === "pause_unread" ? "pause_unread" : "fetching_paused");
  if (asked(() => state.given.activeMember(behind.member)) !== true) why.push("member_gone");
  if (asked(() => state.given.activeProject(project)) !== true) why.push("project_deactivated");
  return why;
}

export const interestTurns = (following: Following): InterestTurns => {
  const state = FollowingState.of(following);
  return (interest): InterestTurn => {
    const stated = statedOf(state, interest);
    if (stated === null) return { next: null, runs: false, why: ["ended"] };
    const next = at(dueAt(state, interest) ?? state.now() + WEEK);
    const [first, ...more] = whyNot(state, stated);
    return first === undefined ? { next, runs: true } : { next, runs: false, why: [first, ...more] };
  };
};

// ---- their turns ----

/** One interest whose turn has come. */
export type InterestDue = { readonly stated: StatedInterest; readonly due: number };

/** The interests that are due and read, and the earliest turn to come. One met here for the first time is written with
 *  its first turn as the run comes to it, so it wants a run at once. */
export function interestsDue(state: FollowingState): {
  readonly due: readonly InterestDue[];
  readonly unmet: readonly StatedInterest[];
  readonly next: number | null;
} {
  const due: InterestDue[] = [];
  const unmet: StatedInterest[] = [];
  let next: number | null = null;
  for (const stated of interestsStated(state)) {
    const turn = dueAt(state, stated.interest);
    if (turn === null) unmet.push(stated);
    else if (whyNot(state, stated).length > 0) continue;
    else if (turn <= state.now()) due.push({ stated, due: turn });
    else next = next === null ? turn : Math.min(next, turn);
  }
  return { due, unmet, next };
}

/** Writes the first turn of interests met here for the first time. */
export function meetInterests(state: FollowingState, unmet: readonly StatedInterest[]): void {
  for (const { interest, project } of unmet)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${INTEREST} (interest, project, read_ms) VALUES (${interest}, ${project}, ${state.now()}) ON CONFLICT (interest) DO NOTHING`,
      ),
    );
}

/** Has an interest's turn wait until the instant given. */
export const holdInterest = (state: FollowingState, interest: string, until: number): void =>
  state.write(null, (tx) => {
    runIn(tx, sql`UPDATE ${INTEREST} SET hold_ms = ${until} WHERE interest = ${interest}`);
  });

/** Takes one turn of an interest: has it read, or gone on with, by whoever keeps it, and writes what the reading found
 *  before the turn is counted as taken. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:rmtktn — The consequences of a change are written before the record of the change
export async function takeInterest(
  state: FollowingState,
  ctx: CallContext,
  { interest }: StatedInterest,
): Promise<void> {
  const { interests } = state.slots;
  const turn = dueAt(state, interest);
  const stated = statedOf(state, interest);
  if (interests === null || stated === null || turn === null || turn > state.now()) return;
  if (whyNot(state, stated).length > 0) return;
  // Should the reading throw, its turn waits, so that it cannot hold the alarm open.
  holdInterest(state, interest, state.now() + HOUR);
  const told = await interests.read(ctx, interest);
  if (told.came === "going_on") return holdInterest(state, interest, state.now() + MINUTE);
  state.write(null, (tx) => {
    if (told.came === "read") {
      const { added, changed, gone, notFound } = told.rows;
      const isTold = state.row(
        sql`SELECT 1 AS told FROM ${INTEREST_READ} WHERE interest = ${interest} AND reading = ${told.reading}`,
      );
      if (isTold === null && added + changed + gone + notFound > 0)
        add(tx, INTEREST_READ, {
          interest,
          reading: told.reading,
          project: stated.project,
          at: state.instant(),
          added,
          changed,
          gone,
          not_found: notFound,
        });
    }
    runIn(tx, sql`UPDATE ${INTEREST} SET read_ms = ${state.now()}, hold_ms = NULL WHERE interest = ${interest}`);
  });
}

// ---- what they may fetch, and who sees them ----

/** What an interest authorizes in the scheduler's call, or `null` for an id that is none stated now. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export function interestMandate(state: FollowingState, ctx: CallContext, interest: string): Mandate | null {
  const { interests } = state.slots;
  const stated = ctx.class === "scheduler" ? statedOf(state, interest) : null;
  if (interests === null || stated === null) return null;
  if (whyNot(state, stated).some((why) => why === "project_deactivated")) return null;
  return {
    member: stated.behind.member as Actor,
    covers: (address, reached) =>
      !isClosed(state, address) && asked(() => interests.covers(stated.interest, address, reached)) === true,
    finishes: false,
    directsLogin: () => false,
  };
}

/** Whether a call may see an interest that had its turns here, by its project; `null` for an id that never had. */
export function seesInterest(state: FollowingState, ctx: CallContext, interest: string): boolean | null {
  const project = turnOf(state, interest)?.project;
  if (project == null) return null;
  return ctx.class === "scheduler" || ctx.class === "operator" || seesProject(ctx, String(project));
}
