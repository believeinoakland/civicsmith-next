// Reconciling and arming the one alarm, the watchdog, healing on a request, and the operating signal.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Health, Scheduler, SchedulerHold, WatchReport } from "../contract.ts";
import { Recollection, type Remembered } from "./memory.ts";
import { type Consumer, Hold, SchedulerState, wakeOf } from "./state.ts";
import { epochOf, instantOf } from "./time.ts";

/** An alarm whose instant is further past than this is spent: the platform stops running an alarm whose runs it
 *  killed too often and goes on reporting its instant, so only setting it afresh starts it again. A live alarm that
 *  is due is run well within this. */
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export const SPENT_AFTER_MILLISECONDS = 60_000;

/** How often, at most, a request heals the alarm. */
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export const HEAL_EVERY_MILLISECONDS = 5_000;

export const spent = (at: number, now: number): boolean => at < now - SPENT_AFTER_MILLISECONDS;

/** What a weighing of wakes found: the earliest wake wanted, or `null`, and the consumers whose wake threw. */
export type Weighed = { readonly earliest: number | null; readonly threw: readonly Consumer[] };

/** What a past wake wants of the alarm, read from the consumer's due asked now: nothing when the consumer is not due at
 *  all, or its due throws, since the consumer is idle; its due when that is later, since it can do no work before;
 *  otherwise the wake itself. So a past wake whose consumer will not run cannot keep the alarm firing. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function pastWants(consumer: Consumer, wake: number, now: Instant): number | null {
  try {
    const due = consumer.spec.due(now);
    if (due === null) return null;
    return due === "every_firing" ? wake : Math.max(wake, epochOf(due));
  } catch {
    return null;
  }
}

/** Asks each consumer's wake afresh and returns the earliest. A consumer whose call is still running wants nothing:
 *  the firing that takes its result weighs it. A held consumer wants nothing until its wake changes, which releases
 *  it in the state given. A wake already past wants what `pastWants` reads, or nothing when only wakes still to come
 *  are weighed. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:2nt1gv — A reconcile weighs every consumer's wake, not only those that just ran
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export function weigh(
  state: SchedulerState,
  remembered: Remembered,
  consumers: Iterable<Consumer>,
  now: Instant,
  only: "every_wake" | "wakes_to_come" = "every_wake",
): Weighed {
  let earliest: number | null = null;
  const threw: Consumer[] = [];
  const moment = epochOf(now);
  for (const consumer of consumers) {
    if (state.running(consumer.name)) continue;
    const wake = wakeOf(consumer, now);
    if (wake.threw) threw.push(consumer);
    if (Object.hasOwn(remembered.held, consumer.name)) {
      if (remembered.held[consumer.name] === wake.at) continue;
      delete remembered.held[consumer.name];
    }
    let wants = wake.at;
    if (wants !== null && wants <= moment) wants = only === "wakes_to_come" ? null : pastWants(consumer, wants, now);
    if (wants !== null && (earliest === null || wants < earliest)) earliest = wants;
  }
  return { earliest, threw };
}

/** Sets the alarm to the instant given, or deletes it for `null`, writing only when that changes what is set. An
 *  instant already past is set at now, so the alarm is never set in the past. Returns the instant set, or `null`. */
// canon:wc98ny — While a firing runs, the alarm is never read or set in the past
export async function setOutright(
  state: SchedulerState,
  want: number | null,
  current: number | null,
): Promise<number | null> {
  if (want === null) {
    if (current !== null) await state.alarm.remove();
    return null;
  }
  const at = Math.max(want, state.now());
  if (at !== current) await state.alarm.set(at);
  return at;
}

/** Drops the remembered in-flight calls this instance is not running: such a call died with the instance that made
 *  it, and its consumer is asked afresh whether it is due. */
// canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
export function forgetDeadCalls(state: SchedulerState, remembered: Remembered): void {
  for (const name of Object.keys(remembered.inFlight)) {
    if (!state.late.has(name)) delete remembered.inFlight[name];
  }
}

const instantOrNull = (at: number | null): Instant | null => (at === null ? null : instantOf(at));

// canon:446hnh — At a start the instance reconciles the alarm from durable state
// canon:ah7f0t — Reconcile
// canon:2nt1gv — A reconcile weighs every consumer's wake, not only those that just ran
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:18xbfb — An idle instance holds no alarm and spends nothing
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export async function start(scheduler: Scheduler): Promise<Instant | null> {
  const state = SchedulerState.of(scheduler);
  state.closed = true;
  const recollection = await Recollection.read(state.memory);
  const remembered = recollection.state;
  remembered.held = {};
  forgetDeadCalls(state, remembered);
  const { earliest } = weigh(state, remembered, state.ordered(), instantOf(state.now()));
  const at = await setOutright(state, earliest, await state.alarm.get());
  await recollection.keep();
  return instantOrNull(at);
}

/** Pulls the alarm to the instant given when that is earlier than the alarm set, or when none is set or the one set is
 *  spent: a spent alarm is one the platform no longer runs, so it holds nothing to move later. Returns the instant the
 *  alarm is set for, or `null`. */
// canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:8v5qqb — The watchdog, and healing the alarm on a request
async function pullEarlier(state: SchedulerState, want: number | null): Promise<number | null> {
  const current = await state.alarm.get();
  if (want === null) return current;
  const now = state.now();
  const at = Math.max(want, now);
  if (current !== null && current <= at && !spent(current, now)) return current;
  await state.alarm.set(at);
  return at;
}

// canon:h8yhzs — Arming the alarm
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
// canon:wc98ny — While a firing runs, the alarm is never read or set in the past
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export async function arm(hold: SchedulerHold): Promise<Instant | null> {
  const { scheduler: state, declaration } = Hold.of(hold);
  // Inside a firing the platform holds no alarm, and the firing's own reconcile weighs every wake at its end.
  if (state.firing !== null) return null;
  const recollection = await Recollection.read(state.memory);
  const remembered = recollection.state;
  const own = state.ordered().filter((consumer) => consumer.owner === declaration.name);
  for (const consumer of own) delete remembered.held[consumer.name];
  const { earliest } = weigh(state, remembered, own, instantOf(state.now()));
  const at = await pullEarlier(state, earliest);
  await recollection.keep();
  return instantOrNull(at);
}

/** Arms the alarm for a consumer whose late call has settled, so the firing that takes its result comes. Made outside
 *  a firing only: a call that settles while a firing runs is taken by that firing, or armed for when it ends. */
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
export async function armSettled(state: SchedulerState, consumer: Consumer): Promise<void> {
  const wake = wakeOf(consumer, instantOf(state.now()));
  await pullEarlier(state, wake.at ?? state.now());
}

/** The earliest wake already come that a consumer not held and not in flight wants, or `null` when no work is owed.
 *  Asks the wakes only; changes nothing it is given but the held consumers whose wake changed. */
function owedSince(state: SchedulerState, remembered: Remembered, now: number): number | null {
  const { earliest } = weigh(state, remembered, state.ordered(), instantOf(now));
  return earliest !== null && earliest <= now ? earliest : null;
}

/** The watchdog's cycle, read from the instants it last ran: the longest interval between them, so one doubled or
 *  early call does not pass for the cycle. `null` until it has run twice. */
export function cycleOf(remembered: Remembered): number | null {
  let cycle: number | null = null;
  const runs = remembered.watchdog;
  for (let i = 1; i < runs.length; i++) {
    const interval = (runs[i] ?? 0) - (runs[i - 1] ?? 0);
    if (interval > 0 && (cycle === null || interval > cycle)) cycle = interval;
  }
  return cycle;
}

/** Whether work is owed and no firing has completed for two of the watchdog's cycles: the oldest owed wake and the
 *  last completed firing are both at least two cycles old. Asks the wakes only when the last firing is that old. */
// canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
function stalled(state: SchedulerState, remembered: Remembered, now: number): boolean {
  const cycle = cycleOf(remembered);
  if (cycle === null) return false;
  const quiet = (since: number) => now - since >= 2 * cycle;
  if (remembered.lastCompleted !== null && !quiet(remembered.lastCompleted)) return false;
  const owed = owedSince(state, remembered, now);
  return owed !== null && quiet(owed);
}

// canon:p1ge9z — Owed work never runs on a fixed-interval trigger; the one allowed is a watchdog that runs no work
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export async function watch(scheduler: Scheduler): Promise<WatchReport> {
  const state = SchedulerState.of(scheduler);
  const now = state.now();
  const recollection = await Recollection.read(state.memory);
  const remembered = recollection.state;
  remembered.watchdog = [...remembered.watchdog.filter((ran) => ran < now), now];
  let rearmed = false;
  // A firing running now holds no alarm and sets the next one at its end.
  if (state.firing === null) {
    forgetDeadCalls(state, remembered);
    const current = await state.alarm.get();
    const dead = current === null || spent(current, now);
    if (dead || (current > now && stalled(state, remembered, now))) {
      const { earliest } = weigh(state, remembered, state.ordered(), instantOf(now));
      const at = earliest === null ? null : Math.max(earliest, now);
      if (at === null) {
        if (current !== null) await state.alarm.remove();
      } else if (at !== current) {
        await state.alarm.set(at);
        rearmed = true;
      }
    }
  }
  await recollection.keep();
  return { rearmed };
}

// canon:8v5qqb — The watchdog, and healing the alarm on a request
export async function heal(scheduler: Scheduler): Promise<Instant | null> {
  const state = SchedulerState.of(scheduler);
  if (state.firing !== null) return null;
  const now = state.now();
  const current = await state.alarm.get();
  if (state.lastHeal !== null && now - state.lastHeal < HEAL_EVERY_MILLISECONDS && now >= state.lastHeal) {
    return instantOrNull(current);
  }
  state.lastHeal = now;
  const recollection = await Recollection.read(state.memory);
  const remembered = recollection.state;
  forgetDeadCalls(state, remembered);
  let at = current;
  if (current === null || spent(current, now)) {
    const { earliest } = weigh(state, remembered, state.ordered(), instantOf(now));
    at = await setOutright(state, earliest, current);
  } else if (current > now && owedSince(state, remembered, now) !== null) {
    await state.alarm.set(now);
    at = now;
  }
  await recollection.keep();
  return instantOrNull(at);
}

// canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
export async function health(scheduler: Scheduler): Promise<Health> {
  const state = SchedulerState.of(scheduler);
  const remembered = (await Recollection.read(state.memory)).state;
  forgetDeadCalls(state, remembered);
  return {
    stalled: stalled(state, remembered, state.now()),
    lastCompleted: instantOrNull(remembered.lastCompleted),
  };
}
