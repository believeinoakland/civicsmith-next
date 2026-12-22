// Work over an adversary's page grows with the page. Time is asserted as a ratio between two sizes of the same page,
// with a floor so a run too fast to measure cannot fail it, and as a generous ceiling.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ORIGIN, run } from "./support.ts";

const timed = (html: string): number => {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    run(html);
    best = Math.min(best, performance.now() - t);
  }
  return best;
};

test("a page of unclosed tags is walked in time that grows with its size, and its references are unchanged", () => {
  const lead = `<html><body><img src="/a.png"><a href="/next">n</a><link rel="stylesheet" href="/c.css">`;
  const junk = (n: number) => "<div".repeat(n);
  assert.ok(timed(lead + junk(60000)) < 1000, "240 KB of unclosed <div is read in under a second");
  const small = timed(lead + junk(30000));
  const large = timed(lead + junk(60000));
  assert.ok(
    large < 3 * Math.max(small, 20),
    `twice the page took ${large.toFixed(0)} ms against ${small.toFixed(0)} ms`,
  );
  const plain = run(`${lead}</body></html>`);
  const junky = run(lead + junk(60000));
  assert.deepEqual(junky.calls, plain.calls);
  assert.deepEqual(
    junky.result.links.map((l) => l.address),
    plain.result.links.map((l) => l.address),
  );
  assert.equal(junky.result.counts.fetched, plain.result.counts.fetched);
});

test("every shape of opening that is never closed costs time that grows with the page", () => {
  const shapes = {
    comment: "<!--",
    style: "<style>",
    scriptTag: "<script ",
    scriptEl: "<script>",
    meta: "<meta ",
    base: "<base ",
    quote: '<d "',
    apos: "<d '",
    attr: '<a href="x" ',
  };
  for (const [name, unit] of Object.entries(shapes))
    assert.ok(timed(`<html><body>${unit.repeat(30000)}`) < 1500, `${name}: in under a second and a half`);
  for (const [name, unit] of Object.entries({ url: "url(", comment: "/*", imp: "@import ", quoted: 'url("' }))
    assert.ok(
      timed(`<html><body><style>${unit.repeat(30000)}</style><p style="${unit.repeat(30000)}">`) < 1500,
      `css ${name}: in under a second and a half`,
    );
  assert.ok(
    timed(`<img srcset="a.png 1x, ${",".repeat(200000)}x, b.png 2x">`) < 1500,
    "a srcset with a long run of commas",
  );
});

test("a page naming many references takes them in priority order without reading the whole list each time", () => {
  const imgs = Array.from({ length: 9000 }, (_, i) => `<img src="/i${i}.png">`).join("");
  const t = performance.now();
  const r = run(`<main>${imgs}<link rel=stylesheet href=/late.css></main>`, { limits: { count: 3 } });
  assert.ok(performance.now() - t < 3000);
  assert.equal(r.calls[0], `${ORIGIN}/late.css`, "the stylesheet is attempted first");
  assert.deepEqual(r.calls.slice(1), [`${ORIGIN}/i0.png`, `${ORIGIN}/i1.png`], "then the images in discovery order");
  assert.equal(r.result.truncated, true);
});
