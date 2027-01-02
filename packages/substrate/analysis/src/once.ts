// What is worked out of each thing once, where one may rest on itself: a calculation counts a frozen table of a duty's acts,
// and the same acts, frozen again once it is accepted as evidence of that duty, are the same table and rest on it too.

/** What was worked out of each thing by its key. */
export class Once<T> {
  readonly #known = new Map<string, T>();
  /** What is being worked out, each with how many were before it. */
  readonly #open = new Map<string, number>();
  /** The first of those open that an answer since was given by. */
  #by = Number.POSITIVE_INFINITY;
  readonly #within: T;

  /** Takes what a thing is answered as within its own working out: what adds nothing to all else that it rests on. */
  constructor(within: T) {
    this.#within = within;
  }

  /** What `work` answers of a thing, kept but where it was worked out by another that is still open: that one is whole only
   *  once it is done. */
  of(key: string, work: () => T): T {
    const known = this.#known.get(key);
    if (known !== undefined) return known;
    const at = this.#open.get(key);
    if (at !== undefined) {
      this.#by = Math.min(this.#by, at);
      return this.#within;
    }
    const [place, before] = [this.#open.size, this.#by];
    this.#by = Number.POSITIVE_INFINITY;
    this.#open.set(key, place);
    const told = work();
    this.#open.delete(key);
    const isSettled = this.#by >= place;
    if (isSettled) this.#known.set(key, told);
    this.#by = isSettled ? before : Math.min(before, this.#by);
    return told;
  }
}
