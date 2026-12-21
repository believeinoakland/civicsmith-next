// The published-token list and the live-token test that every credential read from the environment passes.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";

/** A set no code can change once made: it answers what a `ReadonlySet` answers, and has nothing to add or delete by,
 *  since the `Set` it reads is held where no caller reaches it. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function fixedSet<T>(values: readonly T[]): ReadonlySet<T> {
  const held = new Set(values);
  const fixed: ReadonlySet<T> = {
    get size() {
      return held.size;
    },
    has: (value) => held.has(value),
    forEach(each, self?) {
      for (const value of held) each.call(self, value, value, fixed);
    },
    entries: () => held.entries(),
    keys: () => held.keys(),
    values: () => held.values(),
    [Symbol.iterator]: () => held.values(),
  };
  return Object.freeze(fixed);
}

// Each value a deployment once shipped in the open, kept only as its digest so the list does not publish it again.
// A value that lands in the open again has its digest added here in the same change that removes it.
export const PUBLISHED_TOKENS: ReadonlySet<Sha256Hex> = fixedSet([
  "34451e5e855bf8d45e93d89fca560e6bd392cf1d0cc6832e3121614d1c68d9db",
  "7ecc5d014e25ce4c2e8457424afa0420288742c69182db1be5f4caccd63d4c91",
  "5910ebbfe7816d9d5e2451012f9db8ac92aaa3f65a8f50da3f7255ab8bdb26ad",
] as Sha256Hex[]);

/** Takes a list of published digests and a credential's value, and answers whether the value is live against it: a
 *  non-empty string whose digest is not listed. */
export function liveAgainst(published: ReadonlySet<Sha256Hex>, value: unknown): boolean {
  return typeof value === "string" && value.length > 0 && !published.has(sha256(value));
}

export function liveToken(value: unknown): boolean {
  return liveAgainst(PUBLISHED_TOKENS, value);
}
