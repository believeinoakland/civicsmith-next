import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { byteLedger, capFor, platformFigures } from "../contract.ts";

const mib = 1_048_576;

test("hold adds, release takes off under the same tag and never below zero, held is the sum over tags, peak the most held", () => {
  const l = byteLedger();
  assert.deepEqual([l.held(), l.peak()], [0, 0]);
  l.hold(100, "a");
  l.hold(50, "b");
  l.hold(0, "a");
  assert.equal(l.held(), 150);
  l.release(30, "a");
  assert.equal(l.held(), 120);
  l.release(1000, "a");
  assert.equal(l.held(), 50);
  l.release(10, "never-held");
  assert.equal(l.held(), 50);
  l.release(50, "b");
  assert.equal(l.held(), 0);
  assert.equal(l.peak(), 150);
  l.hold(200, "c");
  assert.equal(l.peak(), 200);
});

test("hold and release throw a TypeError for anything but a non-negative safe integer, and count nothing then", () => {
  const l = byteLedger();
  for (const bad of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60]) {
    assert.throws(() => l.hold(bad, "t"), TypeError, String(bad));
  }
  assert.equal(l.held(), 0);
  assert.equal(l.peak(), 0);
  assert.throws(() => l.release(-1, "t"), TypeError);
});

test("a buffer never released shows in held() after its work ends, and every ledger is independent of every other", () => {
  const a = byteLedger();
  const b = byteLedger();
  const readRange = (l: typeof a, leak: boolean): void => {
    l.hold(100 * mib, "range");
    if (!leak) l.release(100 * mib, "range");
  };
  readRange(a, false);
  readRange(b, true);
  assert.equal(a.held(), 0);
  assert.equal(b.held(), 100 * mib);
  assert.equal(a.peak(), 100 * mib);
  b.release(100 * mib, "range");
  assert.equal(a.peak(), 100 * mib);
  assert.notEqual(a.hold, b.hold);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:z6j3h0 — An invocation's CPU limit is about 30 seconds by default, and 300,000 ms when configured
// canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
// canon:zhq3qn — A request body of at most 100 MiB, framing included, reaches a Worker through its own address, as measured
test("the platform's figures are frozen and hold the isolate's 128 MB, the idle figure and the platform's other limits", () => {
  assert.ok(Object.isFrozen(platformFigures));
  assert.deepEqual(
    { ...platformFigures },
    {
      isolateMemoryBytes: 134_217_728,
      idleBytes: 52_428_800,
      cpuMs: 300_000,
      landBatchBytes: 1_048_576,
      requestBodyMax: 104_857_600,
    },
  );
  assert.throws(() => {
    (platformFigures as { cpuMs: number }).cpuMs = 1;
  }, TypeError);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("capFor is the isolate's memory less the idle figure less the megabytes held, in whole megabytes and never below 0", () => {
  const iso = platformFigures.isolateMemoryBytes / mib;
  const idle = platformFigures.idleBytes / mib;
  for (const n of [0, 1, 24, 32, 77, 77.6]) {
    const cap = capFor(n);
    assert.ok(Number.isInteger(cap), `n=${n}`);
    assert.equal(cap, Math.floor(iso - idle - n));
  }
  assert.equal(capFor(24), 54);
  assert.ok(capFor(1) > capFor(2));
  // Under the documented 128 MB a 100 MiB range leaves no cap, so it is read in the background, not inline.
  assert.equal(capFor(100), 0);
  assert.equal(capFor(10_000), 0);
  assert.throws(() => capFor(-1), TypeError);
  assert.throws(() => capFor(Number.NaN), TypeError);
});

test("a 24 MiB range read, a megabyte at a time, in a child capped at capFor(24) stays within the cap with the ledger counting, and a leak shows in held()", () => {
  const contract = JSON.stringify(new URL("../contract.ts", import.meta.url).href);
  const child = `
    import { byteLedger, capFor } from ${contract};
    const leak = process.argv[1] === "leak";
    const l = byteLedger();
    const keep = [];
    for (let i = 0; i < 24; i++) {
      const b = new Uint8Array(${mib}).fill(i);
      l.hold(b.length, "range");
      if (leak) keep.push(b);
      else l.release(b.length, "range");
    }
    console.log(JSON.stringify({ held: l.held(), peak: l.peak(), cap: capFor(24) }));`;
  const run = (arg: string): { held: number; peak: number; cap: number } => {
    const r = spawnSync(
      process.execPath,
      [`--max-old-space-size=${capFor(24)}`, "--no-warnings", "--input-type=module", "-e", child, arg],
      { encoding: "utf8" },
    );
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout) as { held: number; peak: number; cap: number };
  };
  const ok = run("read");
  const bad = run("leak");
  assert.equal(ok.held, 0);
  assert.equal(ok.peak, mib);
  assert.equal(ok.cap, 54);
  assert.equal(bad.held, 24 * mib);
});
