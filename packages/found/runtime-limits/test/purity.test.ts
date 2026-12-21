import assert from "node:assert/strict";
import { test } from "node:test";
import { boundOf, byteLedger, capFor, cpuProbe, makeMeter, statement, wholeReadRow } from "../contract.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("nothing reads the clock, the network or randomness of its own, and the same inputs give the same answers", async () => {
  const saved = { fetch: globalThis.fetch, now: Date.now, perf: performance.now, random: Math.random, Date };
  const trap = (what: string) => (): never => {
    throw new Error(`runtime-limits used ${what}`);
  };
  globalThis.fetch = trap("fetch");
  Date.now = trap("Date.now");
  performance.now = trap("performance.now");
  Math.random = trap("Math.random");
  globalThis.Date = new Proxy(saved.Date, { construct: trap("new Date()") });
  try {
    const run = async (): Promise<string> => {
      const m = makeMeter();
      m.sync("s", () => 1, 3);
      await m.cpuAwait("a", async () => 2, 4);
      let t = 0;
      const probe = await cpuProbe({ checkpoint: () => {}, now: () => t++, maxStep: 2, iterationsPerStep: 3 });
      const l = byteLedger();
      l.hold(7, "x");
      return JSON.stringify([
        m.report(),
        probe,
        l.held(),
        l.peak(),
        capFor(5),
        boundOf("pdf", "bytes"),
        statement("csv", "rows", 9),
        wholeReadRow("text"),
      ]);
    };
    const first = await run();
    assert.equal(await run(), first, "the same inputs give the same answers");
    assert.equal(byteLedger().held(), 0, "a ledger's counts stay in the ledger its caller made");
  } finally {
    globalThis.fetch = saved.fetch;
    Date.now = saved.now;
    performance.now = saved.perf;
    Math.random = saved.random;
    globalThis.Date = saved.Date;
  }
});
