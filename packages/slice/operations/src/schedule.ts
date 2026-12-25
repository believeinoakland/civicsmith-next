// How often a watched address is looked at, when a body next meets, and the days members give.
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

/** When a document should next be looked at for its body's meetings. */
// canon:n3n7eb — Ask for a document to be monitored
const meetingAfter = (state: OperationsState, document: unknown, after: number): number | null => {
  const next = asked(() => state.slots.meetings?.(String(document) as Id<string>, at(after)));
  const ms = next === null ? Number.NaN : msOf(next);
  return ms > after ? ms : null;
};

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

