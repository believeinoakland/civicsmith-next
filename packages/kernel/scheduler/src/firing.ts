// A firing: the due consumers run in registry order within the budget, then the alarm is set outright.
import type { CallContext } from "@civicsmith/kernel-ops";
import { admitPackageCaller } from "@civicsmith/kernel-ops";
import {
  type ConsumerName,
  type ConsumerRun,
  DUE_GRACE_MILLISECONDS,
  type FiringReport,
  type Scheduler,
} from "../contract.ts";
import { armSettled, forgetDeadCalls, weigh } from "./alarm.ts";
import { Recollection, type Remembered } from "./memory.ts";
import { type Consumer, type LateCall, SchedulerState, wakeOf } from "./state.ts";
import { epochOf, instantOf, settlesWithin } from "./time.ts";

/** What one firing has done so far, reported at its end. */
type Tally = {
  readonly ran: ConsumerName[];
  readonly threw: ConsumerName[];
  readonly held: ConsumerName[];
};

/** Holds the consumer when its wake did not advance over its run and is already past, unless the run ended rows or
 *  the consumer keeps its own rule; otherwise releases it. */
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
function judgeHold(
  state: SchedulerState,
  remembered: Remembered,
  tally: Tally,
  consumer: Consumer,
  wakeBefore: number | null,
  run: ConsumerRun | null,
): void {
  const now = state.now();
  const after = wakeOf(consumer, instantOf(now)).at;
  const stuck = wakeBefore !== null && after !== null && after <= wakeBefore && after <= now;
  if (stuck && !consumer.spec.holdsItself && run?.endedRows !== true) {
    remembered.held[consumer.name] = after;
    tally.held.push(consumer.name);
  } else {
    delete remembered.held[consumer.name];
  }
}

/** Whether the consumer is due at the firing's moment plus the grace; a due that throws is reported and read as not
 *  due. A held consumer is not due until its wake changes, which releases it. */
// canon:mgrwrm — Due
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function isDue(state: SchedulerState, remembered: Remembered, consumer: Consumer, moment: number): boolean | "threw" {
  if (Object.hasOwn(remembered.held, consumer.name)) {
    if (wakeOf(consumer, instantOf(state.now())).at === remembered.held[consumer.name]) return false;
    delete remembered.held[consumer.name];
  }
  try {
    const due = consumer.spec.due(instantOf(moment));
    if (due === null) return false;
    if (due === "every_firing") return true;
    return epochOf(due) <= moment + DUE_GRACE_MILLISECONDS;
  } catch {
    return "threw";
  }
}

/** Starts the consumer's run and keeps it as a call of this instance, whose settling arms the alarm when it outlasts
 *  the firing. A run that throws, synchronously or not, settles as thrown. */
// canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
function call(state: SchedulerState, ctx: CallContext, consumer: Consumer, began: number): LateCall {
  const wakeBefore = wakeOf(consumer, instantOf(began)).at;
  const running = (async () => consumer.spec.run(ctx, instantOf(began)))();
  const entry: LateCall = { began, wakeBefore, running, settled: null, armed: null };
  const settle = (settled: LateCall["settled"]) => {
    entry.settled = settled;
    // Settled while a firing runs, it is taken by that firing or armed for when it ends (`armUntaken`).
    if (state.late.get(consumer.name) === entry && state.firing === null) {
      entry.armed = armSettled(state, consumer).catch(() => undefined);
    }
  };
  void running.then(
    (ran) => settle({ ran }),
    () => settle({ threw: true }),
  );
  return entry;
}

/** Takes the results of the calls of this instance that outlasted an earlier firing and have settled since, reporting
 *  each under its consumer's name. Returns the names taken, which this firing does not start again. */
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
async function takeSettled(state: SchedulerState, remembered: Remembered, tally: Tally): Promise<Set<string>> {
  const taken = new Set<string>();
  for (const [name, entry] of [...state.late]) {
    const consumer = state.consumers.get(name);
    if (entry.settled === null || consumer === undefined) continue;
    await entry.armed;
    state.late.delete(name);
    delete remembered.inFlight[name];
    taken.add(name);
    if ("threw" in entry.settled) tally.threw.push(consumer.name);
    else tally.ran.push(consumer.name);
    judgeHold(state, remembered, tally, consumer, entry.wakeBefore, "ran" in entry.settled ? entry.settled.ran : null);
  }
  return taken;
}

/** The registry in order, beginning at the consumer the previous firing stopped before when its budget ran out. */
// canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
function rotated(state: SchedulerState, from: string | null): Consumer[] {
  const order = state.ordered();
  const at = from === null ? -1 : order.findIndex((consumer) => consumer.name === from);
  return at > 0 ? [...order.slice(at), ...order.slice(0, at)] : order;
}

// canon:06a5jy — Firing
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
// canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
// canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
// canon:wc98ny — While a firing runs, the alarm is never read or set in the past
// canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
// canon:dvbx9r — A firing is idempotent on re-entry
// canon:fgp5z2 — A firing, step by step
export async function fire(scheduler: Scheduler): Promise<FiringReport> {
  const state = SchedulerState.of(scheduler);
  // One firing at a time in an instance: one asked for while another runs follows it.
  while (state.firing !== null) await state.firing.catch(() => undefined);
  const running = once(state);
  state.firing = running;
  let report: FiringReport;
  try {
    report = await running;
  } finally {
    state.firing = null;
  }
  const next = await armUntaken(state);
  return next === undefined ? report : { ...report, next: next === null ? null : instantOf(next) };
}

/** Arms the alarm for the late calls that settled while the firing ran, after it last took settled calls, so the
 *  firing that takes their results comes. Returns the instant the alarm is set for when any was armed. */
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
async function armUntaken(state: SchedulerState): Promise<number | null | undefined> {
  const arming: Promise<void>[] = [];
  for (const [name, entry] of state.late) {
    const consumer = state.consumers.get(name);
    if (entry.settled === null || entry.armed !== null || consumer === undefined) continue;
    entry.armed = armSettled(state, consumer).catch(() => undefined);
    arming.push(entry.armed);
  }
  if (arming.length === 0) return undefined;
  await Promise.all(arming);
  return await state.alarm.get();
}

async function once(state: SchedulerState): Promise<FiringReport> {
  const moment = state.now();
  const tally: Tally = { ran: [], threw: [], held: [] };
  const recollection = await Recollection.read(state.memory);
  const remembered = recollection.state;
  forgetDeadCalls(state, remembered);
  const admitted = await admitPackageCaller(state.ops, state.credential);
  let budgetSpent = false;
  if (admitted.ok) {
    const taken = await takeSettled(state, remembered, tally);
    const order = rotated(state, remembered.next);
    remembered.next = null;
    const dueOf = (consumer: Consumer): boolean => {
      if (state.running(consumer.name) || taken.has(consumer.name)) return false;
      const due = isDue(state, remembered, consumer, moment);
      if (due === "threw") tally.threw.push(consumer.name);
      return due === true;
    };
    for (let i = 0; i < order.length; i++) {
      const consumer = order[i] as Consumer;
      if (!dueOf(consumer)) continue;
      const left = state.budget - (state.now() - moment);
      if (left <= 0) {
        budgetSpent = true;
        remembered.next = consumer.name;
        break;
      }
      const began = Math.max(state.now(), moment);
      remembered.began[consumer.name] = began;
      const entry = call(state, admitted.value, consumer, began);
      state.late.set(consumer.name, entry);
      if (!(await settlesWithin(entry.running, left))) {
        remembered.inFlight[consumer.name] = began;
        // The consumers after it are asked whether they are due, so the report says whether any was left unstarted,
        // and the next firing begins at the consumer after it.
        if (order.slice(i + 1).some(dueOf)) {
          budgetSpent = true;
          remembered.next = order[i + 1]?.name ?? null;
        }
        break;
      }
      // Settled within the budget: its outcome is read here, and its settling arms nothing.
      state.late.delete(consumer.name);
      const outcome = await entry.running.then(
        (ran) => ({ ran }),
        () => null,
      );
      if (outcome === null) tally.threw.push(consumer.name);
      else tally.ran.push(consumer.name);
      judgeHold(state, remembered, tally, consumer, entry.wakeBefore, outcome?.ran ?? null);
    }
    // A late call that settled while this firing ran is taken here, before the reconcile weighs its wake.
    await takeSettled(state, remembered, tally);
  }
  // The alarm fired and is spent, so the next is set outright, over every consumer's wake. A firing refused admission
  // ran nothing, so a wake already past would only set the alarm at now again: it weighs the wakes still to come, and
  // the owed work waits for the watchdog or a request to heal the alarm.
  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  // canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
  const only = admitted.ok ? "every_wake" : "wakes_to_come";
  const { earliest, threw } = weigh(state, remembered, state.ordered(), instantOf(state.now()), only);
  for (const consumer of threw) if (!tally.threw.includes(consumer.name)) tally.threw.push(consumer.name);
  const next = earliest === null ? null : Math.max(earliest, state.now());
  if (next === null) await state.alarm.remove();
  else await state.alarm.set(next);
  // A firing refused admission did not complete, so health counts it as none.
  if (admitted.ok) remembered.lastCompleted = state.now();
  for (const name of Object.keys(remembered.began)) if (!state.consumers.has(name)) delete remembered.began[name];
  await recollection.keep();
  return {
    began: instantOf(moment),
    ran: tally.ran,
    threw: tally.threw,
    held: tally.held,
    inFlight: [...state.late].filter(([, entry]) => entry.settled === null).map(([name]) => name as ConsumerName),
    budgetSpent,
    admission: admitted.ok ? null : admitted.code,
    next: next === null ? null : instantOf(next),
  };
}
