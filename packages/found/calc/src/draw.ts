// Result keys, recorded random draws and the exact interval. A draw ranks every key of a frame by SHA-256 of the
// caller's seed and the key, so anyone with the frame, the seed and any SHA-256 tool can reproduce it; nothing here
// reads a clock or draws randomness of its own. The interval is the exact hypergeometric one, in whole numbers.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { Draw, DrawTooLarge, FrameInvalid, Hashing, IntervalInvalid, Recipe, SeedInvalid } from "../contract.ts";
import { methodVersion } from "./check.ts";
import { parseDecimal, pow10 } from "./decimal.ts";

// The methods by code; the contract states what each code does, and the edge binds its words.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
const DRAW_METHOD = "bio-draw/1";
const INTERVAL_METHOD = "bio-interval/1";
// The largest sample an interval is computed for: its cost grows with the square of the sample, and at this size it
// stays within a few seconds of a Worker's CPU for any frame.
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
const MAX_SAMPLE = 2000;

// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export function resultKey(
  recipe: Recipe,
  inputHashes: { readonly [input: string]: string },
  hashing: Hashing,
  method: string = methodVersion,
): string {
  // The member names are the old engine's, so a result imported from it keeps its key.
  const keyed = { recipe, inputs: inputHashes, method_version: method } as unknown as JsonValue;
  return hashing.sha256(hashing.canonicalJson(keyed));
}

// UTF-8 of a string, a lone surrogate written as U+FFFD exactly as TextEncoder writes it: the foundations compile
// against the ES library alone, which has no TextEncoder.
function utf8(text: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let c = text.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const next = i + 1 < text.length ? text.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (next - 0xdc00);
        i++;
      } else c = 0xfffd;
    } else if (c >= 0xdc00 && c <= 0xdfff) c = 0xfffd;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return Uint8Array.from(out);
}

interface Ranked {
  readonly key: string;
  readonly h: string;
}
const rankBefore = (a: Ranked, b: Ranked) =>
  a.h < b.h ? -1 : a.h > b.h ? 1 : a.key < b.key ? -1 : a.key > b.key ? 1 : 0;

// A binary heap whose root is the item `cmp` puts last.
function siftUp<T>(items: T[], cmp: (a: T, b: T) => number, at: number): void {
  let i = at;
  const x = items[i] as T;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (cmp(items[up] as T, x) >= 0) break;
    items[i] = items[up] as T;
    i = up;
  }
  items[i] = x;
}
function siftDown<T>(items: T[], cmp: (a: T, b: T) => number, at: number, size: number): void {
  let i = at;
  const x = items[i] as T;
  for (;;) {
    let c = 2 * i + 1;
    if (c >= size) break;
    if (c + 1 < size && cmp(items[c + 1] as T, items[c] as T) > 0) c++;
    if (cmp(items[c] as T, x) <= 0) break;
    items[i] = items[c] as T;
    i = c;
  }
  items[i] = x;
}

export function draw(
  frame: readonly string[],
  n: number,
  seed: string,
  hashing: Hashing,
): Draw | FrameInvalid | SeedInvalid | DrawTooLarge {
  if (!Array.isArray(frame) || !frame.every((k) => typeof k === "string")) return { ok: false, code: "frame_invalid" };
  if (new Set(frame).size !== frame.length) return { ok: false, code: "frame_invalid" };
  if (typeof seed !== "string" || seed === "") return { ok: false, code: "seed_invalid" };
  if (!Number.isSafeInteger(n) || n < 0 || n > frame.length)
    return { ok: false, code: "draw_too_large", n, frameSize: frame.length };
  // The n lowest ranks, kept in a heap whose root is the highest of them, so a large frame is never sorted whole.
  const heap: Ranked[] = [];
  for (let i = 0; i < frame.length && n > 0; i++) {
    const key = frame[i] as string;
    const item = { key, h: hashing.sha256(`${seed}\n${key}`) };
    if (heap.length < n) {
      heap.push(item);
      siftUp(heap, rankBefore, heap.length - 1);
    } else if (rankBefore(item, heap[0] as Ranked) < 0) {
      heap[0] = item;
      siftDown(heap, rankBefore, 0, n);
    }
  }
  const sample: string[] = new Array(heap.length);
  for (let end = heap.length; end > 0; ) {
    sample[--end] = (heap[0] as Ranked).key;
    heap[0] = heap[end] as Ranked;
    siftDown(heap, rankBefore, 0, end);
  }
  // The frame's hash: the canonical JSON of its keys sorted by code unit, fed to the digest in parts.
  const sorted = [...frame].sort();
  const digest = hashing.startSha256();
  const PART = 4096;
  for (let at = 0; at < sorted.length || at === 0; at += PART) {
    const items = sorted.slice(at, at + PART).map((k) => hashing.canonicalJson(k));
    const text = (at === 0 ? "[" : ",") + items.join(",") + (at + PART >= sorted.length ? "]" : "");
    digest.update(utf8(text));
  }
  return { ok: true, sample, frameHash: digest.digest(), seed, method: DRAW_METHOD };
}

// ---- the exact interval ----

// C(m, k) as a whole number; 0 outside 0 ≤ k ≤ m.
function choose(m: number, k0: number): bigint {
  if (k0 < 0 || k0 > m) return 0n;
  const k = Math.min(k0, m - k0);
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(m - k + i)) / BigInt(i);
  return r;
}

// The numerator over C(N, n) of P(X ≥ x) (upper) or P(X ≤ x) (lower), X hypergeometric with M successes. Each term
// follows the one before by the exact ratio (M−k)(n−k) / ((k+1)(N−M−n+k+1)), a whole-number division, so a tail is
// one binomial product and a run of small multiplications.
function tail(N: number, n: number, M: number, x: number, upper: boolean): bigint {
  const first = Math.max(0, n - (N - M));
  const from = upper ? Math.max(x, first) : first;
  const to = upper ? Math.min(n, M) : Math.min(x, M);
  if (from > to) return 0n;
  let term = choose(M, from) * choose(N - M, n - from);
  let s = term;
  for (let k = from; k < to; k++) {
    term = (term * BigInt(M - k) * BigInt(n - k)) / (BigInt(k + 1) * BigInt(N - M - n + k + 1));
    s += term;
  }
  return s;
}

export function interval(
  frameSize: number,
  sampleSize: number,
  successes: number,
  confidence: string,
): { readonly ok: true; readonly low: number; readonly high: number; readonly method: string } | IntervalInvalid {
  const invalid: IntervalInvalid = { ok: false, code: "interval_invalid" };
  const N = frameSize;
  const n = sampleSize;
  const x = successes;
  if (![N, n, x].every(Number.isSafeInteger)) return invalid;
  if (!(N >= 1 && n >= 1 && n <= N && x >= 0 && x <= n && n <= MAX_SAMPLE)) return invalid;
  const d = typeof confidence === "string" ? parseDecimal(confidence) : null;
  // The confidence as an exact fraction p/q strictly between 0 and 1.
  if (!d || d.n <= 0n) return invalid;
  const q = pow10(d.s);
  const p = d.n;
  if (p >= q) return invalid;
  // A tail is at least (1 − c)/2 exactly when 2·q·tail ≥ (q − p)·C(N, n).
  const all = choose(N, n);
  const atLeast = (t: bigint) => 2n * q * t >= (q - p) * all;
  // P(X ≥ x | M) rises with M and P(X ≤ x | M) falls with it, so each bound is a binary search.
  let lo = x;
  let hi = N - (n - x);
  while (lo < hi) {
    const m = lo + Math.floor((hi - lo) / 2);
    if (atLeast(tail(N, n, m, x, true))) hi = m;
    else lo = m + 1;
  }
  const low = lo;
  lo = x;
  hi = N - (n - x);
  while (lo < hi) {
    const m = hi - Math.floor((hi - lo) / 2);
    if (atLeast(tail(N, n, m, x, false))) lo = m;
    else hi = m - 1;
  }
  return { ok: true, low, high: lo, method: INTERVAL_METHOD };
}
