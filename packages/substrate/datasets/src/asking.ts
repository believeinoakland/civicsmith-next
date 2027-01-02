// Whether a call sees a frozen table of acts, where that may turn on itself. A table tells how a duty stood beside a
// calculation, and that calculation may count this very table: the same acts frozen again later are the same table, seen by
// what they rest on then too. So whoever asks for one is led round to the other.

/** What is being asked of frozen tables within one answer, and what was found. */
export class Asking {
  /** What is being asked, each with how many were before it. */
  readonly #open = new Map<string, number>();
  readonly #found = new Map<string, boolean>();
  /** The first of those open that an answer since was given by. */
  #by = Number.POSITIVE_INFINITY;

  /** What `work` answers; and, asked again within itself, yes: the table is then seen by all else that it takes. Whichever
   *  end is asked first, the answer is so the same. What was found by such a yes isn't kept, but for the one it was said of;
   *  all else is asked once, however many ways lead to it, and nothing outlives the first question. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  seen(key: string, work: () => boolean): boolean {
    const found = this.#found.get(key);
    if (found !== undefined) return found;
    const at = this.#open.get(key);
    if (at !== undefined) {
      this.#by = Math.min(this.#by, at);
      return true;
    }
    const [place, before] = [this.#open.size, this.#by];
    this.#by = Number.POSITIVE_INFINITY;
    this.#open.set(key, place);
    try {
      const isSeen = work();
      const isSettled = this.#by >= place;
      if (isSettled) this.#found.set(key, isSeen);
      this.#by = isSettled ? before : Math.min(before, this.#by);
      return isSeen;
    } finally {
      this.#open.delete(key);
      if (place === 0) {
        this.#found.clear();
        this.#by = Number.POSITIVE_INFINITY;
      }
    }
  }
}
