// Draws that a secret decides: each is read from the SHA-256 of the secret, a name and a count, so that the same secret
// always draws the same and nobody without it can tell what comes.

export type Hash = (text: string) => string;

export class Draws {
  private words: number[] = [];
  private count = 0;
  private readonly hash: Hash;
  private readonly name: string;

  constructor(hash: Hash, name: string) {
    this.hash = hash;
    this.name = name;
  }

  private next(): number {
    if (this.words.length === 0) {
      const hex = this.hash(`${this.name}\n${this.count++}`);
      for (let at = 0; at + 8 <= hex.length; at += 8) this.words.push(Number.parseInt(hex.slice(at, at + 8), 16));
    }
    return this.words.pop() as number;
  }

  /** A whole number from `low` to `high`, both included. */
  between(low: number, high: number): number {
    return low + (this.next() % (high - low + 1));
  }

  one<T>(list: readonly T[]): T {
    return list[this.between(0, list.length - 1)] as T;
  }

  /** The list in another order. */
  mix<T>(list: readonly T[]): T[] {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.between(0, i);
      [out[i], out[j]] = [out[j] as T, out[i] as T];
    }
    return out;
  }
}
