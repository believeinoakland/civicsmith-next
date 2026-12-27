// What is kept for each call of what was worked out in it: plain data, frozen, as of one count of writes, and for all
// calls together no more than a bound.

/** The most that is kept for all calls together, in bytes as `weigh` reckons them. */
export const MOST_KEPT = 8 * 1024 * 1024;

// What the engine takes for a list or a record, and for each thing one holds, beside the texts: a reckoning, not a
// measure.
const OBJECT_BYTES = 64;
const SLOT_BYTES = 16;

type Weighed = { readonly bytes: number; readonly found: readonly object[] };

const isPlain = (value: object): boolean => {
  if (Array.isArray(value)) return true;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

// Goes through an answer: how much it holds, and its lists and records, without those in `whole`, which were gone
// through before. Anything but plain data is a defect and throws, before any of it is frozen.
function weigh(answer: unknown, whole: WeakSet<object>): Weighed {
  const found = new Set<object>();
  const left: unknown[] = [answer];
  let bytes = 0;
  while (left.length > 0) {
    const value = left.pop();
    bytes += SLOT_BYTES;
    if (typeof value === "string") bytes += 2 * value.length;
    else if (typeof value === "function" || typeof value === "symbol") throw notPlain();
    else if (typeof value === "object" && value !== null && !whole.has(value) && !found.has(value)) {
      if (!isPlain(value)) throw notPlain();
      found.add(value);
      bytes += OBJECT_BYTES;
      if (Array.isArray(value)) for (const held of value) left.push(held);
      else
        for (const name of Reflect.ownKeys(value)) {
          const held = Object.getOwnPropertyDescriptor(value, name);
          // What is worked out as it is read is another answer each time, frozen or not.
          if (typeof name === "symbol" || held === undefined || !("value" in held)) throw notPlain();
          bytes += 2 * name.length;
          left.push(held.value);
        }
    }
  }
  return { bytes, found: [...found] };
}

const notPlain = () => new TypeError("ops: what is worked out once in a call is plain data");

/** Freezes an answer whole, and keeps nothing of it. */
export function freeze(answer: unknown): void {
  for (const part of weigh(answer, new WeakSet()).found) Object.freeze(part);
}

/** What is kept for one call. */
type Kept = {
  readonly answers: Map<string, unknown>;
  /** The lists and records of the answers, each weighed and frozen with all it holds, so that an answer made of others
   *  is not gone through again. */
  readonly whole: WeakSet<object>;
  bytes: number;
};

/** What is kept for every call alive, as of one count of writes. A caller may hold many contexts at once, one for each
 *  member say, so the bound is on all of it. */
export class Keeping {
  // Made anew to let everything go at once: so it needs no list of the calls, which would hold them past their end.
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  #calls = new WeakMap<Call, Kept>();
  // What calls that went with their contexts had kept is in it still, until all is let go.
  #bytes = 0;
  #at: number | null = null;

  /** Lets go of everything kept as of another count of writes than this. */
  asOf(count: number): void {
    if (this.#at !== count) this.#empty();
    this.#at = count;
  }

  of(call: Call): Kept | undefined {
    return this.#calls.get(call);
  }

  keep(call: Call, key: string, answer: unknown): void {
    const own = 2 * key.length + OBJECT_BYTES;
    let weighed = weigh(answer, this.of(call)?.whole ?? new WeakSet());
    if (this.#bytes + own + weighed.bytes > MOST_KEPT) {
      // What it shares with what is let go now is its own to answer for.
      this.#empty();
      weighed = weigh(answer, new WeakSet());
    }
    for (const part of weighed.found) Object.freeze(part);
    const bytes = own + weighed.bytes;
    if (bytes > MOST_KEPT) return;
    const kept = this.of(call) ?? { answers: new Map(), whole: new WeakSet(), bytes: 0 };
    this.#calls.set(call, kept);
    for (const part of weighed.found) kept.whole.add(part);
    kept.answers.set(key, answer);
    kept.bytes += bytes;
    this.#bytes += bytes;
  }

  drop(call: Call): void {
    this.#bytes -= this.of(call)?.bytes ?? 0;
    this.#calls.delete(call);
  }

  #empty(): void {
    this.#calls = new WeakMap();
    this.#bytes = 0;
  }
}

/** One call: what was worked out in it. */
export class Call {
  readonly #keeping: Keeping;
  #isOver = false;

  constructor(keeping: Keeping) {
    this.#keeping = keeping;
  }

  /** Whether the call was answered: nothing is kept for it any more. */
  get isOver(): boolean {
    return this.#isOver;
  }

  /** Lets go of everything kept, for any call, as of another count of writes than this. */
  asOf(count: number): void {
    this.#keeping.asOf(count);
  }

  has(key: string): boolean {
    return this.#keeping.of(this)?.answers.has(key) ?? false;
  }

  get(key: string): unknown {
    return this.#keeping.of(this)?.answers.get(key);
  }

  /** Freezes an answer, and keeps it where it fits. */
  keep(key: string, answer: unknown): void {
    this.#keeping.keep(this, key, answer);
  }

  end(): void {
    this.#isOver = true;
    this.#keeping.drop(this);
  }
}
