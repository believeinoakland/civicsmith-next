// When a watch's or a request's turns come, as each is told to `slice/standing-acts`: how often a watched
// address is looked at, when a body next meets, and the days members give.
import { dayRange, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import {
  type ActPace,
  FREQUENCIES,
  type Frequency,
  type FrequencySet,
  INTERVAL_HOURS,
  type StandingAct,
} from "@civicsmith/slice-standing-acts";
import type { RequestFields, Schedule } from "../contract.ts";
import { type Asking, fieldsOf } from "./sight.ts";
import { asked, type OperationsState } from "./state.ts";
import { at, DAY, HOUR, isSet, jsonOrNull, msOf, numberOrNull, QUIET_LOOKS, textOrNull } from "./values.ts";

// ---- a watch's frequency ----

const LADDER = ["daily", "weekly", "monthly"] as const;

/** What governs how often a watched address is looked at. */
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
export function scheduleOf(row: Row): Schedule {
  const watching = textOrNull<"membership" | "substance" | "unmonitorable">(row.watching);
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  if (watching === "unmonitorable") return { governs: "nothing", watching };
  const own = jsonOrNull<FrequencySet>(row.own);
  if (own !== null && own.frequency !== null) {
    // canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
    const frequency = FREQUENCIES.includes(own.frequency) ? own.frequency : "monthly";
    return { governs: "own", set: { ...own, frequency } };
  }
  if (watching === null) return { governs: "unread", now: "weekly" };
  const degraded = isSet(row.degraded);
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  const kind = watching === "membership" && !degraded ? "membership" : "substance";
  const starts = kind === "membership" ? "daily" : "weekly";
  const from = LADDER.indexOf(starts);
  const quiet = Number(row.quiet);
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

/** Whether a request that asks once has its document. */
export const isDone = ({ act, row }: Asking): boolean =>
  act.kind === "request" && row.against !== null && fieldsOf<RequestFields>(act).cadence === "once";

// ---- the turns ----

/** When a document should next be looked at for its body's meetings. */
// canon:n3n7eb — Ask for a document to be monitored
const meetingAfter = (state: OperationsState, document: string, after: number): number | null => {
  const next = asked(() => state.slots.meetings?.(document as Id<string>, at(after)));
  const ms = next === null ? Number.NaN : msOf(next);
  return ms > after ? ms : null;
};

/** How often a watch or a request is looked at, whose turns still come. */
const frequencyOf = ({ act, row }: Asking): Frequency => (act.kind === "request" ? askedFor(act) : watchedAt(row));

/** Whether the turns of a watch or a request come by the meetings of its document's body. */
// canon:n3n7eb — Ask for a document to be monitored
export const followsMeetings = (asking: Asking): boolean =>
  !isDone(asking) && asking.row.watching !== "unmonitorable" && frequencyOf(asking) === "per_meeting";

/** How the turns of a watch or a request come. */
export function paceOf(state: OperationsState, asking: Asking): ActPace {
  const { act, row } = asking;
  const until = numberOrNull(row.ended_ms);
  const ends = until === null ? null : at(until);
  if (isDone(asking)) return { turns: "never", why: "done", ends };
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  if (row.watching === "unmonitorable") return { turns: "never", why: "unwatchable", ends };
  const frequency = frequencyOf(asking);
  if (frequency !== "per_meeting") return { turns: "every", hours: INTERVAL_HOURS[frequency], ends };
  if (act.over === null) return { turns: "untold", ends };
  const next = meetingAfter(state, act.over, msOf(act.turned ?? act.set?.at ?? state.instant()));
  if (next === null) return { turns: "untold", ends };
  const then = meetingAfter(state, act.over, next);
  return { turns: "at", next: at(next), hours: then === null ? null : (then - next) / HOUR, ends };
}

/** How often a request is asked for. One that asks once is asked for daily until its document is held. */
function askedFor(act: StandingAct): keyof typeof INTERVAL_HOURS {
  const { cadence } = fieldsOf<RequestFields>(act);
  return cadence === "once" ? "daily" : known(cadence);
}

// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
const known = (cadence: keyof typeof INTERVAL_HOURS): keyof typeof INTERVAL_HOURS =>
  Object.hasOwn(INTERVAL_HOURS, cadence) ? cadence : "monthly";

/** How often a watch is looked at, whose document can show a change. */
function watchedAt(row: Row): Frequency {
  const schedule = scheduleOf(row);
  if (schedule.governs === "nothing") throw new TypeError("operations: an address that shows no change has no turns");
  return schedule.governs === "own" ? (schedule.set.frequency ?? "monthly") : schedule.now;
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

/** Whether the last day of a watch has passed. */
export const hasEnded = (state: OperationsState, { row }: Asking): boolean =>
  row.ended_ms !== null && Number(row.ended_ms) <= state.now();
