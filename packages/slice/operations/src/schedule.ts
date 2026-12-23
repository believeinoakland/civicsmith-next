// When an act's next turn is, and why it does not run. The turn is kept on its row, worked out anew by whatever moves
// it; whether the act runs is worked out at each read, from its owners' durable state.
import { dayRange, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  Behind,
  Frequency,
  FrequencySet,
  NotRunning,
  RequestFields,
  Running,
  Schedule,
  SweepFields,
} from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { pauseNow } from "./pausing.ts";
import { asked, type OperationsState, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import {
  at,
  DAY,
  FREQUENCIES,
  HOUR,
  INTERVAL_HOURS,
  isSet,
  json,
  jsonOrNull,
  msOf,
  numberOrNull,
  QUIET_LOOKS,
  textOrNull,
} from "./values.ts";

// ---- a watch's frequency ----

const LADDER = ["daily", "weekly", "monthly"] as const;

/** What governs how often a watched address is looked at. */
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
export function scheduleOf(act: Row): Schedule {
  const watching = textOrNull<"membership" | "substance" | "unmonitorable">(act.watching);
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  if (watching === "unmonitorable") return { governs: "nothing", watching };
  const own = jsonOrNull<FrequencySet>(act.own);
  if (own !== null && own.frequency !== null) {
    // canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
    const frequency = FREQUENCIES.includes(own.frequency) ? own.frequency : "monthly";
    return { governs: "own", set: { ...own, frequency } };
  }
  if (watching === null) return { governs: "unread", now: "weekly" };
  const degraded = isSet(act.degraded);
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  const kind = watching === "membership" && !degraded ? "membership" : "substance";
  const starts = kind === "membership" ? "daily" : "weekly";
  const from = LADDER.indexOf(starts);
  const quiet = Number(act.quiet);
  const steps = Math.min(Math.floor(quiet / QUIET_LOOKS), LADDER.length - 1 - from) as 0 | 1 | 2;
  return {
    governs: "contract",
    watching: kind,
    degraded,
    starts,
    now: LADDER[from + steps] ?? "monthly",
    steps,
    quiet,
  };
}

/** How often an act is looked at, or `null` where it has no frequency. One that asks once is asked for daily until its
 *  document is held. */
function frequencyOf(act: Row): Frequency | null {
  if (act.kind === "sweep") return json<SweepFields>(act.fields).cadence;
  if (act.kind === "request") {
    const { cadence } = json<RequestFields>(act.fields);
    return cadence === "once" ? "daily" : FREQUENCIES.includes(cadence) ? cadence : "monthly";
  }
  const schedule = scheduleOf(act);
  if (schedule.governs === "nothing") return null;
  return schedule.governs === "own" ? schedule.set.frequency : schedule.now;
}

/** Whether a request that asks once has its document. */
export const isDone = (act: Row): boolean =>
  act.kind === "request" && act.against !== null && json<RequestFields>(act.fields).cadence === "once";

/** Whether an act stands, or a sweep is in force. */
export const stands = (act: Row): boolean => act.state === "standing" || act.state === "in_force";

// ---- the next turn ----

/** When a document should next be looked at for its body's meetings. */
// canon:n3n7eb — Ask for a document to be monitored
const meetingAfter = (state: OperationsState, document: unknown, after: number): number | null => {
  const next = asked(() => state.slots.meetings?.(String(document) as Id<string>, at(after)));
  const ms = next === null ? Number.NaN : msOf(next);
  return ms > after ? ms : null;
};

type Turn = { readonly due: number | null; readonly every: number | null; readonly untold: boolean };
const NONE: Turn = { due: null, every: null, untold: false };

/** An act's next turn and its interval. */
function turnOf(state: OperationsState, act: Row): Turn {
  if (!stands(act) || isDone(act)) return NONE;
  const frequency = frequencyOf(act);
  if (frequency === null) return NONE;
  const looked = numberOrNull(act.looked_ms);
  const within = ({ due, every, untold }: Turn): Turn => {
    const held = numberOrNull(act.hold_ms);
    const next = held !== null && held > (looked ?? 0) ? held : due;
    const ends = numberOrNull(act.ended_ms);
    // canon:068rfb — A watched address may be given an end date, after which it is never due
    return next !== null && ends !== null && next >= ends ? { ...NONE, every } : { due: next, every, untold };
  };
  if (frequency !== "per_meeting") {
    const every = INTERVAL_HOURS[frequency] * HOUR;
    return within({ due: looked === null ? Number(act.set_ms) : looked + every, every, untold: false });
  }
  const from = looked ?? Number(act.set_ms);
  const next = act.against === null ? null : meetingAfter(state, act.against, from);
  if (next === null) return { ...NONE, untold: true };
  const then = meetingAfter(state, act.against, next);
  return within({
    due: looked === null ? Number(act.set_ms) : next,
    every: then === null ? null : then - next,
    untold: false,
  });
}

/** Works out an act's next turn from its row as the transaction leaves it, and keeps it there. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
export function plan(state: OperationsState, tx: Transaction, act: string): Row {
  const [row] = runIn(tx, sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  if (row === undefined) throw new TypeError("operations: an act's row is gone");
  const { due, every, untold } = turnOf(state, row);
  const [planned] = runIn(
    tx,
    sql`UPDATE ${ACT} SET due = ${due}, every_ms = ${every}, untold = ${untold ? 1 : 0} WHERE act = ${act} RETURNING *`,
  );
  return planned as Row;
}

// ---- days ----

/** The zone the team's days are read in; UTC while it has stated none. */
const zoneOf = (state: OperationsState): string => asked(() => state.given.zone()) ?? "UTC";

export const today = (state: OperationsState): string => {
  const now = new Date(state.now()).toISOString();
  const day = localDay(now, zoneOf(state));
  return typeof day === "string" ? day : now.slice(0, 10);
};

/** Whether a value is a calendar day that is not past in the team's zone. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export const isDayToCome = (state: OperationsState, day: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) && isCalendarDate(day) && day >= today(state);

/** The moment a day ends in the team's zone. */
export function endOf(state: OperationsState, day: string): number {
  const asOf = `${new Date(state.now()).toISOString().slice(0, 19)}Z`;
  const range = dayRange(day, day, zoneOf(state), asOf);
  return "end" in range ? msOf(range.end) : Date.parse(`${day}T00:00:00Z`) + DAY;
}

export const hasEnded = (state: OperationsState, act: Row): boolean =>
  act.ended_ms !== null && Number(act.ended_ms) <= state.now();

/** Whether an act has a turn of its own to come, whatever keeps it from it now: it stands, its last day has not passed,
 *  and it does not have already the one document it asked for once. */
export const looksItself = (state: OperationsState, act: Row): boolean =>
  stands(act) && !hasEnded(state, act) && !isDone(act);

// ---- whether it runs ----

export function behindOf(state: OperationsState, act: Row): Behind {
  const member = String(act.behind) as Actor;
  return { member, since: String(act.behind_at) as Instant, active: asked(() => state.given.activeMember(member)) };
}

/** Whether a project's standing keeps an act from running: that of a sweep, and of a watch that stands for its
 *  investigation. An unfilled or unreadable slot never lets one run. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
function projectStops(state: OperationsState, act: Row): NotRunning | null {
  if (act.project === null || (act.kind !== "sweep" && act.basis !== "investigation")) return null;
  switch (asked(() => state.slots.standing?.(String(act.project) as Id<string>))) {
    case "open":
      return null;
    case "closed":
      return "project_closed";
    case "deactivated":
      return "project_deactivated";
    default:
      return "project_unread";
  }
}

/** Every reason an act does not run now; but whether a sweep's backlog holds it, where `counting` is `false`, since that
 *  is counted over every document it brought in. */
export function whyNot(state: OperationsState, act: Row, counting = true): readonly NotRunning[] {
  const why: NotRunning[] = [];
  const paused = pauseNow(state);
  if (paused !== null) why.push(paused === "pause_unread" ? paused : "fetching_paused");
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  if (behindOf(state, act).active !== true) why.push("member_gone");
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  if (act.blocked !== null) why.push("browser_unread");
  if (act.kind === "sweep") {
    if (!stands(act)) why.push("not_in_force");
  } else if (!stands(act)) why.push("stopped");
  if (hasEnded(state, act)) why.push("ended");
  if (act.watching === "unmonitorable") why.push("unwatchable");
  if (isSet(act.untold)) why.push("meetings_unread");
  if (isDone(act)) why.push("done");
  const project = projectStops(state, act);
  if (project !== null) why.push(project);
  if (counting && act.kind === "sweep" && stands(act)) {
    // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
    const waiting = backlogOf(state, String(act.act));
    if (waiting === null) why.push("backlog_unread");
    else if (waiting >= json<SweepFields>(act.fields).budget.backlog) why.push("backlog_full");
  }
  return why;
}

/** An act's next turn as it is told: none once its last day has passed. */
export const dueOf = (state: OperationsState, act: Row): number | null =>
  act.due === null || hasEnded(state, act) ? null : Number(act.due);

/** Whether an act's turn has waited longer than one whole interval of its own. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function isOverdue(state: OperationsState, act: Row): boolean {
  const due = dueOf(state, act);
  return due !== null && act.every_ms !== null && state.now() - due > Number(act.every_ms);
}

export function runningOf(state: OperationsState, act: Row): Running {
  const due = dueOf(state, act);
  const turn = {
    next: due === null ? null : at(due),
    due: due !== null && due <= state.now(),
    overdue: isOverdue(state, act),
  };
  const [first, ...more] = whyNot(state, act);
  return first === undefined ? { ...turn, runs: true } : { ...turn, runs: false, why: [first, ...more] };
}
