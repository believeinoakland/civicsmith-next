// What is kept for one call of what was worked out in it: plain data, frozen, as of one count of writes, and no more of
// it than a bound.

/** The most that is kept for one call, in bytes as `weigh` reckons them. */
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
        for (const [name, held] of Object.entries(value)) {
          bytes += 2 * name.length;
          left.push(held);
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

/** One call: what was worked out in it, as of one count of writes. */
export class Call {
  readonly #answers = new Map<string, unknown>();
  // The lists and records of what is kept, each weighed and frozen with all it holds, so that an answer made of others
  // is not gone through again.
  #whole = new WeakSet<object>();
  #bytes = 0;
  #at: number | null = null;
  #isOver = false;

  /** Whether the call was answered: nothing is kept for it any more. */
  get isOver(): boolean {
    return this.#isOver;
  }

  /** Lets go of everything kept as of another count of writes than this. */
  asOf(count: number): void {
    if (this.#at !== count) this.#empty();
    this.#at = count;
  }

  has(key: string): boolean {
    return this.#answers.has(key);
  }

  get(key: string): unknown {
    return this.#answers.get(key);
  }

  /** Freezes an answer, and keeps it where it fits. */
  keep(key: string, answer: unknown): void {
    const own = 2 * key.length + OBJECT_BYTES;
    let weighed = weigh(answer, this.#whole);
    if (this.#bytes + own + weighed.bytes > MOST_KEPT) {
      // What it shares with what is let go now is its own to answer for.
      this.#empty();
      weighed = weigh(answer, this.#whole);
    }
    for (const part of weighed.found) Object.freeze(part);
    if (own + weighed.bytes > MOST_KEPT) return;
    for (const part of weighed.found) this.#whole.add(part);
    this.#bytes += own + weighed.bytes;
    this.#answers.set(key, answer);
  }

  end(): void {
    this.#isOver = true;
    this.#empty();
  }

  #empty(): void {
    this.#answers.clear();
    this.#whole = new WeakSet();
    this.#bytes = 0;
  }
}
