// Time as a package's cases keep it: a clock that stands still but for the waits asked of the platform's timers, which end
// as soon as nothing else is left to do. A wait of an hour takes no longer than one of a millisecond. A world makes one
// clock by `keepTime`, and gives its packages every bucket through `timeless`.
import type { Clock } from "@civicsmith/kernel-store";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

/** The instant every case begins at. */
export const START = Date.UTC(2026, 11, 22, 9, 30, 0, 0);

const later = globalThis.setTimeout.bind(globalThis);

export type TestClock = Clock & {
  advance(milliseconds: number): void;
  /** How long the platform's timers were asked to wait, in the order they ended. */
  readonly waited: number[];
};

/** A wait this long is a firing's own budget: it is given up when the firing ends, and never runs out. */
const NEVER = 30 * MINUTE;

/** The waits now for what is real, while which time stands still: a bucket's answer, a stream that unpacks a file, a
 *  digest. However long they take, none loses to a wait of seconds that takes no time here. A wait that isn't counted
 *  loses to the shortest one, on any machine: what the platform answers later is counted here, all of it. */
let waiting = 0;

function awaited<T>(answer: Promise<T>): Promise<T> {
  waiting += 1;
  return answer.finally(() => {
    waiting -= 1;
  });
}

/** Has the methods of a platform's object that answer later count as waits for what is real. */
function counted(on: object, ...names: readonly string[]): void {
  for (const name of names) {
    const usual = Reflect.get(on, name) as (this: unknown, ...given: readonly unknown[]) => unknown;
    Object.defineProperty(on, name, {
      configurable: true,
      value(this: unknown, ...given: readonly unknown[]) {
        const answer = Reflect.apply(usual, this, given);
        return answer instanceof Promise ? awaited(answer) : answer;
      },
    });
  }
}
counted(ReadableStreamDefaultReader.prototype, "read", "cancel");
counted(WritableStreamDefaultWriter.prototype, "write", "close", "abort");
counted(Response.prototype, "arrayBuffer");
counted(Blob.prototype, "arrayBuffer");
const ciphers = Object.getPrototypeOf(crypto.subtle) as object;
counted(ciphers, "digest", "encrypt", "decrypt", "sign", "verify");
counted(ciphers, "importKey", "exportKey", "deriveKey", "deriveBits");
const digestOf = Object.getOwnPropertyDescriptor(crypto.DigestStream.prototype, "digest")?.get;
Object.defineProperty(crypto.DigestStream.prototype, "digest", {
  configurable: true,
  get(this: unknown) {
    return awaited(Reflect.apply(digestOf as () => Promise<ArrayBuffer>, this, []));
  },
});

/** An object of the platform's whose answers take none of the cases' time: a bucket, and what it gives that answers
 *  later in its turn, as a file does whose bytes are read and an upload in parts. */
export const timeless = <T extends object>(from: T): T =>
  new Proxy(from, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) => {
        const answer = Reflect.apply(held, target, given) as unknown;
        return answer instanceof Promise ? awaited(answer.then(answersLater)) : answersLater(answer);
      };
    },
  });
const answersLater = (got: unknown): unknown =>
  typeof got === "object" && got !== null && ("arrayBuffer" in got || "uploadPart" in got) ? timeless(got) : got;

type Timer = { readonly at: number; readonly order: number; readonly asked: number; readonly call: () => void };

/** Makes a clock that begins at the instant given, and puts its timers in the platform's place. */
export function keepTime(from: number): TestClock {
  let now = from;
  let order = 0;
  let pumping = false;
  const timers = new Map<number, Timer>();
  const waited: number[] = [];
  // Asked of the platform's own timer, this runs once all that waits for nothing is done.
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
