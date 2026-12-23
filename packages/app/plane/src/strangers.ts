// Slowing whoever keeps asking with no credential of the team's: each address may ask so often at once, and past that
// each further request waits its turn. Nobody is refused for it, so that others behind the same address are kept
// waiting at most.
import type { Clock } from "@civicsmith/kernel-store";

/** How many requests in a minute an address makes before the next ones wait; how long each waits after the one before;
 *  and the longest any waits, in milliseconds. */
const [MINUTE, FREE, APART, LONGEST] = [60_000, 60, 500, 10_000];
/** How many addresses are remembered at once: past it all are forgotten, rather than the memory filled. */
const MOST = 10_000;

type Asked = { readonly since: number; count: number; next: number };

/** The addresses that asked with no credential within the last minute. It lasts as long as the program in memory does:
 *  what is lost with it is only that somebody waits less. */
export class Strangers {
  readonly #asked = new Map<string, Asked>();
  readonly #clock: Clock;

  constructor(clock: Clock) {
    this.#clock = clock;
  }

  /** Whether the address has asked as often this minute as it may at once, so that its next request waits. */
  isRepeating(address: string): boolean {
    const asked = this.#asked.get(address);
    return asked !== undefined && this.#clock.now() - asked.since < MINUTE && asked.count >= FREE;
  }

  /** Counts one more request from the address, and returns how long it is to wait, in milliseconds. */
  counts(address: string): number {
    const now = this.#clock.now();
    let asked = this.#asked.get(address);
    if (asked === undefined || now - asked.since >= MINUTE) {
      if (this.#asked.size >= MOST) this.#asked.clear();
      asked = { since: now, count: 0, next: now };
      this.#asked.set(address, asked);
    }
    asked.count += 1;
    if (asked.count <= FREE) return 0;
    asked.next = Math.max(now, asked.next) + APART;
    return Math.min(asked.next - now, LONGEST);
  }
}
