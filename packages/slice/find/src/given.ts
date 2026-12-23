// What earlier pages gave or went through, as a position keeps it: each thing by a few characters of its digest, one
// after another in one text, since what is found again may stand in another order or be gone.
import { sha256 } from "@civicsmith/kernel-grammar";

/** Enough that two things of one position's have the same only once in a great many positions. */
const CHARS = 7;
const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

function short(id: string): string {
  let rest = Number.parseInt(sha256(id).slice(0, 11), 16);
  let made = "";
  for (let n = 0; n < CHARS; n++) {
    made += DIGITS[rest % DIGITS.length];
    rest = Math.floor(rest / DIGITS.length);
  }
  return made;
}

/** The things a position names, some more put to them as a page is made. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export class Given {
  readonly #held = new Set<string>();

  constructor(kept = "") {
    for (let at = 0; at < kept.length; at += CHARS) this.#held.add(kept.slice(at, at + CHARS));
  }

  get size(): number {
    return this.#held.size;
  }
  has(id: string): boolean {
    return this.#held.size > 0 && this.#held.has(short(id));
  }
  add(id: string): void {
    this.#held.add(short(id));
  }
  /** As a position keeps them: all, or the first so many put to it. */
  kept(first = this.#held.size): string {
    return [...this.#held].slice(0, first).join("");
  }
}
