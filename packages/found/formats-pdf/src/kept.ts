// What was made of a part of a file and may be asked for again. The small are kept as they were last asked for. The
// large have a room of their own, where one that is still asked for isn't let go for another: a file that names more of
// them in turn than fit would else throw out each just before it is named again, and find none of them kept.

/** How many large ones are made anew before one that nobody asked for meanwhile gives its room to another. */
const IDLE_MOST = 64;

export class Kept<K, V> {
  private readonly small = new Map<K, { readonly v: V; readonly cost: number }>();
  private readonly large = new Map<K, { readonly v: V; readonly cost: number; at: number }>();
  /** The last large one that found no room. */
  private last: { readonly k: K; readonly v: V } | null = null;
  private smallCost = 0;
  private largeCost = 0;
  private made = 0;
  private readonly smallMost: number;
  private readonly largeMost: number;
  constructor(smallMost: number, largeMost: number) {
    this.smallMost = smallMost;
    this.largeMost = largeMost;
  }

  get(k: K): V | undefined {
    const one = this.small.get(k);
    if (one !== undefined) {
      this.small.delete(k);
      this.small.set(k, one);
      return one.v;
    }
    const big = this.large.get(k);
    if (big !== undefined) {
      big.at = this.made;
      return big.v;
    }
    return this.last?.k === k ? this.last.v : undefined;
  }

  /** The value of `k` as it is kept, which counts for no asking. */
  peek(k: K): V | undefined {
    return (this.small.get(k) ?? this.large.get(k) ?? (this.last?.k === k ? this.last : undefined))?.v;
  }

  delete(k: K): void {
    this.smallCost -= this.small.get(k)?.cost ?? 0;
    this.small.delete(k);
    this.largeCost -= this.large.get(k)?.cost ?? 0;
    this.large.delete(k);
    if (this.last?.k === k) this.last = null;
  }

  /** Lets go of all. */
  clear(): void {
    this.small.clear();
    this.large.clear();
    this.last = null;
    this.smallCost = this.largeCost = 0;
  }

  /** Keeps a small one, and lets go those not asked for the longest. */
  keep(k: K, v: V, cost: number): void {
    this.delete(k);
    this.small.set(k, { v, cost });
    this.smallCost += cost;
    for (const [key, one] of this.small) {
      if (this.smallCost <= this.smallMost || this.small.size <= 1) break;
      this.small.delete(key);
      this.smallCost -= one.cost;
    }
  }

  /** Keeps a large one: with the others where it fits, else until the next that doesn't. */
  keepLarge(k: K, v: V, cost: number): void {
    this.delete(k);
    this.made++;
    for (const [key, one] of this.large) {
      if (this.largeCost + cost <= this.largeMost) break;
      if (this.made - one.at > IDLE_MOST) this.delete(key);
    }
    if (this.largeCost + cost > this.largeMost) {
      this.last = { k, v };
      return;
    }
    this.large.set(k, { v, cost, at: this.made });
    this.largeCost += cost;
  }
}
