// Work over an adversary's page grows with the page. Work is asserted as a count of the steps a reading takes, never
// as a time: every search, scan and stack step adds to a count the test passes in, and a page twice the size costs at
// most twice the steps, so a reading that is quadratic in any shape of page fails at once.

import assert from "node:assert/strict";
import { test } from "node:test";
import { renderCompanion } from "../src/companion.ts";
import { readListing } from "../src/listing.ts";
import type { Work } from "../src/markup.ts";
import { queueSteps } from "../src/plan.ts";
import { walkPage } from "../src/scan.ts";
import { ORIGIN, run } from "./support.ts";

const scanSteps = (html: string): number => {
  const work: Work = { steps: 0 };
  walkPage(html, 10000, work);
  return work.steps;
};
const companionSteps = (html: string): number => {
  const work: Work = { steps: 0 };
  renderCompanion(
    html,
    {
      resolve: () => "about:capture#unavailable",
      classifyLink: () => ({ type: "refused", wrapper: "about:link#refused", address: null }),
      primarySha: "p",
      at: "t",
    },
    work,
  );
  return work.steps;
};

const listingSteps = (text: string): number => {
  const work: Work = { steps: 0 };
  readListing({ text, base: `${ORIGIN}/list` }, work);
  return work.steps;
};

type Readings = readonly (readonly [string, (text: string) => number])[];
const PAGE: Readings = [
  ["scan", scanSteps],
  ["companion", companionSteps],
];
const LISTING: Readings = [["listing", listingSteps]];

// Steps per character of the page, read at two sizes: bounded, and no more at the larger size.
function linear(name: string, page: (n: number) => string, n = 20000, readings = PAGE): void {
  for (const [what, steps] of readings) {
    const small = page(n);
    const large = page(2 * n);
    const a = steps(small);
    const b = steps(large);
    assert.ok(a <= 16 * small.length, `${what} of ${name}: ${a} steps for ${small.length} characters`);
    assert.ok(b <= 2.1 * a + 64, `${what} of ${name}: twice the page took ${b} steps against ${a}`);
  }
}

test("a page of unclosed tags is read in steps that grow with its size, and its references are unchanged", () => {
  const lead = `<html><body><img src="/a.png"><a href="/next">n</a><link rel="stylesheet" href="/c.css">`;
  const junk = (n: number) => "<div".repeat(n);
  linear("unclosed <div", (n) => lead + junk(n));
  const plain = run(`${lead}</body></html>`);
  const junky = run(lead + junk(60000));
  assert.deepEqual(junky.calls, plain.calls);
  assert.deepEqual(
    junky.result.links.map((l) => l.address),
    plain.result.links.map((l) => l.address),
  );
  assert.equal(junky.result.counts.fetched, plain.result.counts.fetched);
});

test("every shape of opening that is never closed costs steps that grow with the page", () => {
  const shapes = {
    comment: "<!--",
    bang: "<!-- --!",
    style: "<style>",
    scriptTag: "<script ",
    scriptEl: "<script>",
    title: "<title>",
    meta: "<meta ",
    base: "<base ",
    quote: '<d "',
    apos: "<d '",
    attr: '<a href="x" ',
    unquoted: "<a href=x",
    bogus: "<!x",
    endTag: "</x ",
  };
  for (const [name, unit] of Object.entries(shapes)) linear(name, (n) => `<html><body>${unit.repeat(n)}`);
  for (const [name, unit] of Object.entries({
    url: "url(",
    comment: "/*",
    imp: "@import ",
    quoted: 'url("',
    imageSet: "image-set(",
    imageSetString: 'image-set("',
    escape: "\\75 rl(",
  }))
    linear(`css ${name}`, (n) => `<html><body><style>${unit.repeat(n)}</style><p style="${unit.repeat(n)}">`);
  linear("a srcset with a long run of commas", (n) => `<img srcset="a.png 1x, ${",".repeat(10 * n)}x, b.png 2x">`);
});

test("nesting as deep as the page likes costs steps that grow with the page", () => {
  linear("nested furniture, then nested blocks", (n) => "<nav>".repeat(n) + "<div>".repeat(n));
  linear(
    "furniture opened by role, then closed by name",
    (n) => '<span role="navigation">'.repeat(n) + "</div>".repeat(n),
  );
  linear("nested furniture holding links", (n) => "<nav>".repeat(n) + '<a href="/x">x</a>'.repeat(n));
  linear("nested body inside furniture", (n) => "<nav><main>".repeat(n) + "<img src=/i.png>".repeat(n));
  linear("closed and reopened", (n) => "<main></main><nav></nav>".repeat(n) + "<img src=/i.png>".repeat(n));
});

test("a page naming many references takes them in priority order, reading a bounded number of lists per reference", () => {
  const imgs = Array.from({ length: 9000 }, (_, i) => `<img src="/i${i}.png">`).join("");
  const r = run(`<main>${imgs}<link rel=stylesheet href=/late.css></main>`, { limits: { count: 3 } });
  assert.ok(queueSteps(r.plan) <= 16 * 9001, `${queueSteps(r.plan)} list reads for 9001 references`);
  assert.equal(r.calls[0], `${ORIGIN}/late.css`, "the stylesheet is attempted first");
  assert.deepEqual(r.calls.slice(1), [`${ORIGIN}/i0.png`, `${ORIGIN}/i1.png`], "then the images in discovery order");
  assert.equal(r.result.truncated, true);
});

test("noscript, lazy images and lazy backgrounds are read in steps that grow with the page", () => {
  for (const unit of ["| ", "url(", "[", "/a.png 1x, ", " "])
    for (const name of ["data-bg", "data-bgset"])
      linear(`${name} of ${unit}`, (n) => `<div style="color:red" ${name}="/x.png ${unit.repeat(n)}">`);
  for (const unit of ["background:none!important;", "! ", "/*", "url(", "(", "'"])
    linear(`a style of ${unit} under a lazy background`, (n) => `<p data-bg="/x.png" style="${unit.repeat(n / 8)}">`);
  linear("a comma-parted list", (n) => `<p data-background-image="${"/a.png,".repeat(n / 8)}">`);
  linear("quoted strings", (n) => `<p data-bg-set='${`"/a" 1x, `.repeat(n / 8)}'>`);
  linear("nested <noscript", (n) => "<noscript>".repeat(n));
  linear("noscript images", (n) => "<noscript><img src=/x.png></noscript>".repeat(n / 8));
  linear("lazy placeholders", (n) =>
    `<img class=lazy src="" data-srcset="/a 1x, /b 2x"><noscript><img src=/c></noscript>`.repeat(n / 16),
  );
  linear("unclosed lazy noscript", (n) => `<img class=lazy><noscript>${"<img data-src=/x>".repeat(n / 8)}`);
});

// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
test("a listing is read in steps that grow with it, whatever it repeats, the addresses it answers among them", () => {
  for (const [open, piece] of [
    ["<p>", "<a href=x"],
    ["<p>", "<a>&amp;"],
    ["<a href=x>", "<b>"],
    ["<a href=x>", "<!--"],
    ["<rss>", "<item><title><"],
    ["<rss>", "<![CDATA["],
    ["<rss><item><title>", "<a "],
    ["<rss><item><title>", "&lt;"],
    ["<rss><item>", "<a b='"],
    ["<rss><item>", "<a><b></a>"],
    ["<rss><item><b>", "<item>"],
    ["<!DOCTYPE rss [", "<!ENTITY a '>'"],
    ["<urlset>", "<!--"],
  ] as const)
    linear(`${open}${piece}`, (n) => open + piece.repeat(n), 20000, LISTING);
  const base = `/${"d".repeat(8000)}/`;
  for (const [name, page] of [
    ["a long base", (n: number) => `<base href="${base}">${"<a href=1>x</a>".repeat(n)}`],
    ["a long xml:base", (n: number) => `<feed xml:base="${base}">${'<entry><link href="1"/></entry>'.repeat(n)}`],
    ["bases in each other", (n: number) => `<feed>${'<a xml:base="b/">'.repeat(n / 8)}<entry><link href="1"/></entry>`],
  ] as const)
    linear(name, page, 4000, LISTING);
});
