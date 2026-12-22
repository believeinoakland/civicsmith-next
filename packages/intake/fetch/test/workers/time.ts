// Time as the cases keep it: a clock that stands still but for the waits asked of the platform's timers, which end as
// soon as nothing else is left to do. A wait of an hour takes no longer than one of a millisecond.
import type { Clock } from "@civicsmith/kernel-store";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The instant every case begins at. */
export const START = Date.UTC(2026, 11, 22, 9, 30, 0, 0);

const later = globalThis.setTimeout.bind(globalThis);

export type TestClock = Clock & {
  advance(milliseconds: number): void;
  /** How long the platform's timers were asked to wait, in the order they ended. */
  readonly waited: number[];
};

type Timer = { readonly at: number; readonly order: number; readonly asked: number; readonly call: () => void };

/** Makes a clock that begins at the instant given, and puts its timers in the platform's place. */
export function keepTime(from: number): TestClock {
  let now = from;
  let order = 0;
  let pumping = false;
  const timers = new Map<number, Timer>();
  const waited: number[] = [];
  const pump = () => {
    const [id, next] = [...timers].reduce<[number, Timer] | []>(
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
    if (pumping || timers.size === 0) return;
    pumping = true;
    later(pump, 0);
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
