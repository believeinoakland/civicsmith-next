// Members' reminders of milestones. Each is its member's own: nobody else is told that there is one, and no consumer
// goes through them, so what ends one is worked out as it is read (`REMINDER` of `milestone-table.ts`).
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { reminderStands } from "./milestone-table.ts";
import { runIn, State } from "./state.ts";
import { REMINDER } from "./tables.ts";

export type Reminder = {
  readonly milestone: C.MilestoneKey;
  readonly on: string;
  /** Since when its member had been in the project, without a break, as they set it. */
  readonly joinedSince: string;
  readonly at: Instant;
};
const reminderKept = (row: Row): Reminder => ({
  milestone: String(row.milestone) as C.MilestoneKey,
  on: String(row.on_day),
  joinedSince: String(row.joined_since),
  at: String(row.at) as Instant,
});
/** The caller's own reminders that stand, by the milestone each is of: none for anybody but a member, in whose queue
 *  alone they are. */
export function remindersOf({ state, ctx, project }: Eyes): ReadonlyMap<C.MilestoneKey, Reminder> {
  if (ctx.class !== "interface") return new Map();
  const now = { today: state.today(), joinedSince: state.given.joinedSince(project, ctx.caller) };
  return new Map(
    state
      .rows(project, sql`SELECT * FROM ${REMINDER} WHERE project = ${project} AND member = ${ctx.caller}`)
      .map(reminderKept)
      .filter((one) => ["set", "due"].includes(reminderStands(one, now)))
      .map((one) => [one.milestone, one]),
  );
}

/** Sets the caller's reminder of a milestone, or lets go of it, in the caller's transaction. */
export function setReminder(
  state: State,
  tx: Transaction,
  { ctx, project }: Eyes,
  {
    milestone,
    on,
    bundle,
  }: {
    readonly milestone: C.MilestoneKey;
    readonly on: string | null;
    readonly bundle: Id<string> | null;
  },
): void {
  forgetEnded(state, tx, project);
  const since = state.given.joinedSince(project, ctx.caller);
  if (since === null) throw new TypeError("project-journal: a member who may act in a project hasn't joined it");
  if (on === null)
    runIn(
      tx,
      sql`DELETE FROM ${REMINDER} WHERE project = ${project} AND member = ${ctx.caller} AND milestone = ${milestone}`,
    );
  else
    runIn(
      tx,
      sql`INSERT INTO ${REMINDER} (project, member, milestone, bundle, on_day, joined_since, at) VALUES (${project}, ${ctx.caller}, ${milestone}, ${bundle}, ${on}, ${since}, ${state.instant()}) ON CONFLICT (project, member, milestone) DO UPDATE SET on_day = excluded.on_day, joined_since = excluded.joined_since, at = excluded.at`,
    );
}
/** Forgets every reminder set before its member left who is back, whoever acts here: none of before stands, and none is
 *  told of when they leave again. */
export function forgetEnded(state: State, tx: Transaction, project: Id<string>): void {
  for (const row of runIn(tx, sql`SELECT DISTINCT member, joined_since FROM ${REMINDER} WHERE project = ${project}`)) {
    const member = String(row.member) as Actor;
    const since = state.given.joinedSince(project, member);
    if (since !== null && since !== row.joined_since)
      runIn(
        tx,
        sql`DELETE FROM ${REMINDER} WHERE project = ${project} AND member = ${member} AND joined_since = ${String(row.joined_since)}`,
      );
  }
}

/** The milestones of which a member who is out of the project had asked to be reminded as they left; none for one who
 *  is in it. */
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
export const remindersLeft: typeof C.remindersLeft = (journal, project, member) => {
  const state = State.of(journal);
  if (state.given.joinedSince(project, member) !== null) return [];
  // Those of a time before were ended, and told of, as they left before.
  const since = state.given.lastJoined(project, member);
  return state
    .rows(
      project,
      sql`SELECT milestone FROM ${REMINDER} WHERE project = ${project} AND member = ${member} AND joined_since = ${since} ORDER BY on_day, milestone`,
    )
    .map((row) => String(row.milestone) as C.MilestoneKey);
};
