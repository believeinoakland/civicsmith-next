// When the next reading of something followed is due, and why it is not read. The turn is kept on its row, worked out
// anew by whatever moves it; whether it is read is worked out at each read, from its owners' durable state.
import { dayRange, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WatchEnd } from "@civicsmith/slice-operations";
import type { Behind } from "@civicsmith/slice-standing-acts";
import type { FollowRunning, FollowSettings, FollowSubject, NotRead } from "../contract.ts";
import { isClosed } from "./address.ts";
import { bodyAt } from "./legislative.ts";
import { pauseNow } from "./pausing.ts";
import { policyText } from "./policy-text.ts";
import { isPolicy } from "./sight.ts";
import { asked, type FollowingState, runIn } from "./state.ts";
import { FOLLOWED, READING, STEP } from "./tables.ts";
import { at, DAY, json, msOf, numberOrNull, textOrNull } from "./values.ts";

export const subjectOf = (row: Row): FollowSubject => json<FollowSubject>(row.subject);
export const settingsOf = (row: Row): FollowSettings => json<FollowSettings>(row.settings);

/** The addresses a subject names; none for a body, whose addresses are made from its records, or for a policy. */
export function addressesOf(subject: FollowSubject): readonly string[] {
  if (subject.of === "body") return [];
  return subject.of === "policy_portal" ? subject.listings : [subject.address];
}

/** The one address a policy's watch reads. */
export const policyAddress = (row: Row): string => json<{ readonly address: string }>(row.subject).address;

// ---- the next turn ----

export const stands = (row: Row): boolean => row.state === "standing";

/** When the reading under way began, where it still has an address to ask; or `null`. */
const goesOnSince = (tx: Transaction, followed: string): number | null => {
  const [row] = runIn(
    tx,
    sql`SELECT r.began_ms FROM ${READING} r WHERE r.followed = ${followed} AND r.settled IS NULL AND r.cut = 0 AND EXISTS (SELECT 1 FROM ${STEP} s WHERE s.reading = r.reading AND s.state = 'todo') ORDER BY r.reading DESC LIMIT 1`,
  );
  return numberOrNull(row?.began_ms);
};

/** Works out the next turn from the row as the transaction leaves it, and keeps it there. A reading that still has an
 *  address to ask goes on at once; the next is counted from the end of the last. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export function plan(state: FollowingState, tx: Transaction, followed: string): Row {
  const [row] = runIn(tx, sql`SELECT * FROM ${FOLLOWED} WHERE followed = ${followed}`);
  if (row === undefined) throw new TypeError("following: the row of something followed is gone");
  const read = numberOrNull(row.read_ms);
  const hold = numberOrNull(row.hold_ms);
  const next = goesOnSince(tx, followed) ?? (read === null ? Number(row.set_ms) : read + Number(row.every_ms));
  const ends = numberOrNull(row.ended_ms);
  const turn = hold !== null && hold > (read ?? 0) ? Math.max(hold, next) : next;
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  const due = stands(row) && (ends === null || (turn < ends && state.now() < ends)) ? turn : null;
  const [planned] = runIn(tx, sql`UPDATE ${FOLLOWED} SET due = ${due} WHERE followed = ${followed} RETURNING *`);
  return planned as Row;
}

// ---- days ----

/** The zone the team's days are read in; UTC while it has stated none. */
const zoneOf = (state: FollowingState): string => asked(() => state.given.zone()) ?? "UTC";

export const dayOf = (state: FollowingState, ms: number): string => {
  const now = new Date(ms).toISOString();
  const day = localDay(now, zoneOf(state));
  return typeof day === "string" ? day : now.slice(0, 10);
};
export const today = (state: FollowingState): string => dayOf(state, state.now());

export const isDay = (day: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(day) && isCalendarDate(day);
/** Whether a value is a calendar day that is not past in the team's zone. */
export const isDayToCome = (state: FollowingState, day: string): boolean => isDay(day) && day >= today(state);

/** The moment a day ends in the team's zone. */
export function endOf(state: FollowingState, day: string): number {
  const asOf = `${new Date(state.now()).toISOString().slice(0, 19)}Z`;
  const range = dayRange(day, day, zoneOf(state), asOf);
  return "end" in range ? msOf(range.end) : Date.parse(`${day}T00:00:00Z`) + DAY;
}

export const hasEnded = (state: FollowingState, row: Row): boolean =>
  row.ended_ms !== null && Number(row.ended_ms) <= state.now();

/** Whether it is read, or would be once nothing pauses it: it stands, and its last day has not passed. */
export const isLive = (state: FollowingState, row: Row): boolean => stands(row) && !hasEnded(state, row);

export const endTold = (row: Row): WatchEnd | null =>
  row.ended_day === null
    ? null
    : {
        day: String(row.ended_day),
        by: String(row.ended_by) as Actor,
        at: String(row.ended_at) as Instant,
      };

// ---- whether it is read ----

export function behindOf(state: FollowingState, row: Row): Behind {
  const member = String(row.behind) as Actor;
  return { member, since: String(row.behind_at) as Instant, active: asked(() => state.given.activeMember(member)) };
}

/** Whether every address it would ask is closed. */
export function isShut(state: FollowingState, row: Row): boolean {
  const addresses = isPolicy(row) ? [policyAddress(row)] : addressesOf(subjectOf(row));
  return addresses.length > 0 && addresses.every((address) => isClosed(state, address));
}

/** Why no reading can begin, found only by a call: a body the profiles no longer address, or a policy that is over. */
export function barredBy(state: FollowingState, ctx: CallContext, row: Row): "body_unread" | "policy_over" | null {
  if (row.kind === "body") return bodyAt(state, ctx, String(row.about)) === null ? "body_unread" : null;
  if (!isPolicy(row)) return null;
  const text = policyText(state, ctx, String(row.about));
  return text.ok ? null : "policy_over";
}

/** Every reason something followed is not read now. Where no call asks, what only a call can find is told as the last
 *  run found it. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function whyNot(state: FollowingState, row: Row, ctx: CallContext | null): readonly NotRead[] {
  const why: NotRead[] = [];
  const paused = pauseNow(state);
  if (paused !== null) why.push(paused === "pause_unread" ? paused : "fetching_paused");
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  if (behindOf(state, row).active !== true) why.push("member_gone");
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  if (row.blocked !== null) why.push("browser_unread");
  if (!stands(row)) why.push(isPolicy(row) ? "policy_over" : "stopped");
  if (hasEnded(state, row)) why.push("ended");
  const project = textOrNull<Id<string>>(row.project);
  if (project !== null && asked(() => state.given.activeProject(project)) !== true) why.push("project_deactivated");
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  if (!isPolicy(row) && row.kind !== "body" && settingsOf(row).access !== "open") why.push("act_required");
  const barred = ctx === null ? textOrNull<"body_unread" | "policy_over">(row.barred) : barredBy(state, ctx, row);
  if (barred !== null && !why.includes(barred)) why.push(barred);
  if (isShut(state, row)) why.push("address_closed");
  return why;
}

/** The next turn as it is told: none where there is no turn to come. */
export const dueOf = (state: FollowingState, row: Row): number | null =>
  row.due === null || !isLive(state, row) ? null : Number(row.due);

/** Whether a turn has waited longer than one whole cadence of its own. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function isOverdue(state: FollowingState, row: Row): boolean {
  const due = dueOf(state, row);
  return due !== null && state.now() - due > Number(row.every_ms);
}

export function runningOf(state: FollowingState, ctx: CallContext, row: Row): FollowRunning {
  const why = whyNot(state, row, ctx);
  const due = why.includes("policy_over") ? null : dueOf(state, row);
  const turn = {
    next: due === null ? null : at(due),
    due: due !== null && due <= state.now(),
    overdue: due !== null && isOverdue(state, row),
  };
  const [first, ...more] = why;
  return first === undefined ? { ...turn, runs: true } : { ...turn, runs: false, why: [first, ...more] };
}
