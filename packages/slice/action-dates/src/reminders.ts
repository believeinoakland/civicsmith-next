// A member's own reminders. How one stands (the contract's rule) is this table, and nothing keeps a state beside it:
//
// | It is | When | Moved on by |
// |---|---|---|
// | none | the member asked for none, and answered none | `remindMe` with a day: set |
// | set | its day is to come | its day: come. `remindMe`: another day, or answered with none |
// | come | its day is today or past | `remindMe`: a later day, set again; or none, answered |
// | answered | it was answered with none, which is kept | `remindMe` with a day: set |
// | ended | its date was settled or taken back, or its member no longer sees the action | a date reopened: `remindMe` |
//
// Settling a date takes the days asked of it away in the same commit; that a date was taken back, or that a member no
// longer sees its action, is read as it is asked.
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { HeldClock } from "./held.ts";
import { runIn, type State } from "./state.ts";
import { REMINDER } from "./tables.ts";
import { textOf } from "./values.ts";

export type ReminderStands = "none" | "set" | "come" | "answered" | "ended";
export type Reminder = { readonly stands: ReminderStands; readonly on: string | null };

const NONE: Reminder = { stands: "none", on: null };
/** The reminder a member has of a date. `over` is whether the date is settled or taken back, or out of their sight. */
export function reminderOf(state: State, clock: string, member: Actor, over: boolean): Reminder {
  const [row] = state.rows(sql`SELECT on_day FROM ${REMINDER} WHERE clock = ${clock} AND member = ${member}`);
  if (row === undefined) return NONE;
  const on = textOf(row.on_day);
  if (over) return { stands: "ended", on: null };
  if (on === null) return { stands: "answered", on: null };
  return { stands: on > state.today() ? "set" : "come", on };
}
/** Keeps the day a member asked for, or that they want none, in place of what they had. */
export const askReminder = (state: State, tx: Transaction, clock: HeldClock, member: Actor, on: string | null): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${REMINDER} (clock, member, action, on_day, at) VALUES (${clock.clock}, ${member}, ${clock.action}, ${on}, ${state.instant()}) ON CONFLICT (clock, member) DO UPDATE SET on_day = excluded.on_day, at = excluded.at`,
  );
/** Ends every reminder of a date, each member's; that somebody wanted none is kept. */
export const endReminders = (tx: Transaction, clock: string): void =>
  void runIn(tx, sql`DELETE FROM ${REMINDER} WHERE clock = ${clock} AND on_day IS NOT NULL`);
/** The actions of whose dates a member set a reminder that hasn't been answered with none. */
export const remindedOf = (state: State, member: Actor): readonly string[] =>
  state
    .rows(sql`SELECT DISTINCT action FROM ${REMINDER} WHERE member = ${member} AND on_day IS NOT NULL`)
    .map((row) => String(row.action));
