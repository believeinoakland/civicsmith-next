// Time as the cases keep it: a clock that stands still but for the waits asked of the platform's timers, which end as
// soon as nothing else is left to do. A wait of an hour takes no longer than one of a millisecond.
import type { Clock } from "@civicsmith/kernel-store";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

/** The instant every case begins at. */
export const START = Date.UTC(2026, 11, 22, 9, 30, 0, 0);

const later = globalThis.setTimeout.bind(globalThis);

/** Waits in real time, for work that goes on past every wait the cases' clock knows of. */
export const really = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => void later(resolve, milliseconds));

export type TestClock = Clock & {
  advance(milliseconds: number): void;
  /** How long the platform's timers were asked to wait, in the order they ended. */
  readonly waited: number[];
};

/** A wait this long is a firing's own budget: it is given up when the firing ends, and never runs out. */
const NEVER = 30 * MINUTE;

/** How long, in real time, work that waits for no timer is given before the next timer ends: unpacking a file is done
 *  off the thread, and must not lose to a wait of seconds that takes no time here. */
const WORK = 20;

/** The calls to a bucket now waiting for its answer, while which time stands still: the bucket is real. */
let waiting = 0;

/** A bucket whose answers take none of the cases' time. */
export const timeless = <T extends object>(bucket: T): T =>
  new Proxy(bucket, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) => {
        const answer = Reflect.apply(held, target, given) as unknown;
        if (!(answer instanceof Promise)) return answer;
        waiting += 1;
        return answer.finally(() => {
          waiting -= 1;
        });
      };
    },
  });

type Timer = { readonly at: number; readonly order: number; readonly asked: number; readonly call: () => void };

/** Makes a clock that begins at the instant given, and puts its timers in the platform's place. */
export function keepTime(from: number): TestClock {
  let now = from;
  let order = 0;
  let pumping = false;
  const timers = new Map<number, Timer>();
  const waited: number[] = [];
  const pump = () => {
    if (waiting > 0) return void later(pump, 0);
    const [id, next] = [...timers]
      .filter(([, { asked }]) => asked < NEVER)
      .reduce<[number, Timer] | []>(
        (first, one) =>
          first[1] === undefined ||
          one[1].at < first[1].at ||
          (one[1].at === first[1].at && one[1].order < first[1].order)
            ? one
            : first,
        [],
      );
    pumping = false;
    if (id === undefined || next === undefined) return;
    timers.delete(id);
    now = Math.max(now, next.at);
    waited.push(next.asked);
    next.call();
    begin();
  };
  const begin = () => {
    if (pumping || ![...timers.values()].some(({ asked }) => asked < NEVER)) return;
    pumping = true;
    later(pump, WORK);
  };
  const place = globalThis as unknown as {
    setTimeout: (call: () => void, milliseconds?: number) => number;
    clearTimeout: (id: number) => void;
  };
  place.setTimeout = (call, milliseconds = 0) => {
    order += 1;
    timers.set(order, { at: now + milliseconds, order, asked: milliseconds, call });
    begin();
    return order;
  };
  place.clearTimeout = (id) => void timers.delete(id);
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
    waited,
  };
}
