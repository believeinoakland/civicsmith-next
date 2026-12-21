// Result keys, recorded draws and the exact interval, each checked against what any SHA-256 tool or an independent
// count gives.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, draw, hashing, interval, methodVersion, resultKey, sha } from "./support.ts";

const R = {
  method: methodVersion,
  inputs: [{ name: "t", kind: "table" }],
  steps: [{ op: "count", as: "c", from: "t" }],
  output: "c",
};

// canon:jfn9af — A result is keyed by recipe, inputs and method version together
test("the result key is SHA-256 of the canonical JSON of the recipe, the inputs and the method version: same in, same key; another method version, another key", () => {
  const h = { t: "a".repeat(64) };
  const k = resultKey(R, h, hashing);
  assert.match(k, /^[0-9a-f]{64}$/);
  const canonical = `{"inputs":{"t":"${"a".repeat(64)}"},"method_version":"${methodVersion}","recipe":{"inputs":[{"kind":"table","name":"t"}],"method":"${methodVersion}","output":"c","steps":[{"as":"c","from":"t","op":"count"}]}}`;
  assert.equal(k, sha(canonical));
  const reordered = {
    output: "c",
    steps: [{ from: "t", op: "count", as: "c" }],
    inputs: [{ kind: "table", name: "t" }],
    method: methodVersion,
  };
  assert.equal(resultKey(reordered, { t: "a".repeat(64) }, hashing), k);
  assert.notEqual(resultKey(R, { t: "b".repeat(64) }, hashing), k);
  assert.notEqual(resultKey({ ...R, output: "d" }, h, hashing), k);
  assert.notEqual(resultKey(R, h, hashing, "bio-calc/1+1"), k);
  assert.equal(resultKey(R, h, hashing, methodVersion), k);
  // The hash and the canonical text are the caller's.
  const seen: string[] = [];
  resultKey(R, h, { ...hashing, sha256: (s: string) => (seen.push(s), "x"), canonicalJson: () => "C" });
  assert.deepEqual(seen, ["C"]);
});

test("a draw ranks every key by SHA-256 of the seed, a newline and the key, and takes the first n: reproducible by any SHA-256 tool, with the frame's hash, the seed and the method", () => {
  const frame = Array.from({ length: 300 }, (_, i) => `ROW-${i}`);
  const rank = (seed: string) => (a: string, b: string) => {
    const x = sha(`${seed}\n${a}`);
    const y = sha(`${seed}\n${b}`);
    return x < y ? -1 : x > y ? 1 : 0;
  };
  for (const [seed, n] of [
    ["2026-10-05 public draw", 25],
    ["x", 0],
    ["x", 300],
    ["ünïcode seed", 7],
  ] as const) {
    const r = draw(frame, n, seed, hashing);
    assert.equal(r.ok, true);
    assert.deepEqual(r.sample, [...frame].sort(rank(seed)).slice(0, n));
    assert.equal(r.seed, seed);
    assert.equal(r.frameHash, sha(JSON.stringify([...frame].sort())));
    assert.equal(r.method, "bio-draw/1");
    assert.deepEqual(draw([...frame].reverse(), n, seed, hashing), r, "the frame's order does not change the draw");
  }
  // A frame larger than one part of the frame's hash, with keys that need escaping in JSON.
  const odd = Array.from({ length: 9000 }, (_, i) => `k"${i}\\é\n`);
  assert.equal(draw(odd, 3, "s", hashing).frameHash, sha(canonicalJson([...odd].sort())));
  assert.equal(draw([], 0, "s", hashing).frameHash, sha("[]"));
  assert.notDeepEqual(draw(frame, 25, "a", hashing).sample, draw(frame, 25, "b", hashing).sample);
  assert.deepEqual(draw(frame, 301, "x", hashing), { ok: false, code: "draw_too_large", n: 301, frameSize: 300 });
  assert.equal(draw(frame, -1, "x", hashing).code, "draw_too_large");
  assert.equal(draw(frame, 1.5, "x", hashing).code, "draw_too_large");
  assert.deepEqual(draw(["a", "b", "a"], 1, "x", hashing), { ok: false, code: "frame_invalid" });
  assert.equal(draw(["a", 2], 1, "x", hashing).code, "frame_invalid");
  assert.equal(draw("abc", 1, "x", hashing).code, "frame_invalid");
  assert.deepEqual(draw(frame, 1, "", hashing), { ok: false, code: "seed_invalid" });
});

test("a draw over 1,000,000 keys answers the sample any SHA-256 tool gives", () => {
  const frame = Array.from({ length: 1_000_000 }, (_, i) => `ROW-${(i * 7919) % 1_000_003}`);
  const seed = "2026-10-25 public draw";
  const n = 100;
  const want = frame
    .map((key) => ({ key, h: sha(`${seed}\n${key}`) }))
    .sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0))
    .slice(0, n)
    .map((x) => x.key);
  const r = draw(frame, n, seed, hashing);
  assert.deepEqual(r.sample, want);
  assert.equal(r.frameHash, sha(JSON.stringify([...frame].sort())));
});

// An independent oracle: every M scanned, tails as exact fractions.
function oracle(N: number, n: number, x: number, conf: string) {
  const C = (m: number, k: number) => {
    if (k < 0 || k > m) return 0n;
    let r = 1n;
    for (let i = 0; i < k; i++) r = (r * BigInt(m - i)) / BigInt(i + 1);
    return r;
  };
  const f = conf.split(".")[1] as string;
  const q = 10n ** BigInt(f.length);
  const p = BigInt(f);
  const total = C(N, n);
  const ok = (t: bigint) => 2n * q * t >= (q - p) * total;
  const up = (M: number) => {
    let s = 0n;
    for (let k = x; k <= n; k++) s += C(M, k) * C(N - M, n - k);
    return s;
  };
  const down = (M: number) => {
    let s = 0n;
    for (let k = 0; k <= x; k++) s += C(M, k) * C(N - M, n - k);
    return s;
  };
  let low: number | null = null;
  let high: number | null = null;
  for (let M = 0; M <= N; M++) {
    if (low === null && ok(up(M))) low = M;
    if (ok(down(M))) high = M;
  }
  return { low, high };
}

test("the exact hypergeometric interval: low and high are the extreme frame counts whose tails are not below (1 - confidence)/2, for every small frame; anything else is interval_invalid", () => {
  for (const conf of ["0.8", "0.9", "0.95", "0.99"])
    for (let N = 1; N <= 14; N++)
      for (let n = 1; n <= N; n++)
        for (let x = 0; x <= n; x++) {
          const r = interval(N, n, x, conf);
          const o = oracle(N, n, x, conf);
          assert.deepEqual([r.low, r.high], [o.low, o.high], `N=${N} n=${n} x=${x} c=${conf}`);
          assert.ok(r.low <= x + (N - n) && r.low >= x && r.high <= N - (n - x));
        }
  const big = interval(5000, 400, 40, "0.95");
  assert.equal(big.method, "bio-interval/1");
  assert.ok(big.low < 500 && big.high > 500 && big.low > 300 && big.high < 750, JSON.stringify(big));
  assert.deepEqual(interval(10, 10, 4, "0.95"), { ok: true, low: 4, high: 4, method: big.method });
  for (const bad of [
    [0, 0, 0, "0.9"],
    [5, 6, 1, "0.9"],
    [5, 3, 4, "0.9"],
    [5, 3, -1, "0.9"],
    [5.5, 3, 1, "0.9"],
    [5, 3, 1, "1"],
    [5, 3, 1, "0"],
    [5, 3, 1, "1.5"],
    [5, 3, 1, "-0.5"],
    [5, 3, 1, "95%"],
    [5, 3, 1, 0.95],
    [5, 3, 1, undefined],
  ])
    assert.deepEqual(
      interval(...(bad as [number, number, number, string])),
      { ok: false, code: "interval_invalid" },
      JSON.stringify(bad),
    );
});

// The tail rule an interval's bounds meet at 0.95, by sums of binomial products straight from the definition: the
// low bound is the least count whose upper tail is not below 2.5%, the high bound the greatest whose lower tail is not.
function meetsTailRule(N: number, n: number, x: number, r: { low: number; high: number }): void {
  const C = (m: number, k0: number) => {
    if (k0 < 0 || k0 > m) return 0n;
    const k = Math.min(k0, m - k0);
    let r = 1n;
    for (let i = 1; i <= k; i++) r = (r * BigInt(m - k + i)) / BigInt(i);
    return r;
  };
  const total = C(N, n);
  const ok = (t: bigint) => 2n * 100n * t >= 5n * total;
  const up = (M: number) => {
    let s = 0n;
    for (let k = x; k <= Math.min(n, M); k++) s += C(M, k) * C(N - M, n - k);
    return s;
  };
  const down = (M: number) => {
    let s = 0n;
    for (let k = 0; k <= x; k++) s += C(M, k) * C(N - M, n - k);
    return s;
  };
  assert.ok(ok(up(r.low)) && !ok(up(r.low - 1)), "low is the least count whose upper tail is not below the rule");
  assert.ok(
    ok(down(r.high)) && !ok(down(r.high + 1)),
    "high is the greatest count whose lower tail is not below the rule",
  );
}

test("the interval over a frame of 100,000 is the extreme counts the tail rule names", () => {
  const r = interval(100_000, 400, 40, "0.95");
  meetsTailRule(100_000, 400, 40, r);
  assert.equal(r.method, "bio-interval/1");
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("an interval's cost is bounded: a sample above 2,000 is interval_invalid, and a frame past 2^31 is searched as whole numbers", () => {
  assert.deepEqual(interval(1_000_000, 2001, 100, "0.95"), { ok: false, code: "interval_invalid" });
  assert.equal(interval(1_000_000, 2000, 100, "0.95").ok, true);
  // A frame past 2^31 rows: its bounds are still the ones the tail rule names.
  const large = interval(10_000_000_000, 100, 10, "0.95");
  meetsTailRule(10_000_000_000, 100, 10, large);
});
