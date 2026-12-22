// Lazy-loaded images and `noscript`: the companion runs no script, so it reads what a loader would have read, and
// what a browser without scripts would have shown, and loses no address in doing so.

import assert from "node:assert/strict";
import { test } from "node:test";
import { lazyImageAttributes, pageBounds, scanPage } from "../contract.ts";
import { full, must, run } from "./support.ts";

const PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
const held = (r: ReturnType<typeof run>, p: string): string => `about:capture#${must(r, p).sha256}`;

test("the lazy-loading attributes are one list, each naming a src or a srcset", () => {
  for (const n of ["data-src", "data-lazy-src", "data-original", "data-echo"])
    assert.equal(lazyImageAttributes[n], "src");
  for (const n of ["data-srcset", "data-lazy-srcset"]) assert.equal(lazyImageAttributes[n], "srcset");
  assert.ok(Object.isFrozen(lazyImageAttributes));
});

// canon:vvhtje — Render companion
test("a lazy image's addresses are parts, read as src and srcset are, a srcset-form one a family", () => {
  const r = run(`<main><img class="lazyload" src="${PIXEL}" data-src="/l.png">
<img data-srcset="/s-1.png 1x, /s-2.png 2x" data-sizes="auto"><img data-original="/o.png"><img data-lazy-src="/w.png">
<picture><source data-srcset="/p.webp"><img data-echo="/e.png"></picture><div data-src="/not-an-image.png"></div></main>`);
  for (const p of ["/l.png", "/s-2.png", "/o.png", "/w.png", "/p.webp", "/e.png"]) assert.equal(must(r, p).ok, true, p);
  assert.equal(must(r, "/s-1.png").reason, "collapsed_srcset_family", "bounded as a srcset is");
  assert.equal(r.one("/not-an-image.png"), undefined, "only an <img> or a <source> is filled by a loader");
  const scan = scanPage(`<img data-src="/a.png">`);
  assert.ok(scan.ok);
  assert.equal(scan.references[0]?.where, "img[data-src]");
});

// canon:vvhtje — Render companion
// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("the companion shows the picture a lazy loader would have shown, and says so where it is not held", () => {
  const site = { [full("/gone.png")]: { ok: false, status: 404 } as const };
  const r = run(
    `<main><img class="lazyload" src="${PIXEL}" data-src="/l.png">
<img data-srcset="/s-1.png 1x, /s-2.png 2x">
<picture><source srcset="${PIXEL}" data-srcset="/p.webp"><img src="" data-lazy-src="/w.png"></picture>
<img src="${PIXEL}" data-src="/gone.png"><img src="/real.png" data-src="/hi.png"></main>`,
    { site },
  );
  const c = r.result.companion;
  assert.ok(!c.includes("data:image"), "no placeholder pixel survives");
  assert.ok(c.includes(`<img class="lazyload" src="${held(r, "/l.png")}" data-src="${held(r, "/l.png")}">`), c);
  assert.ok(c.includes(`<img data-srcset="${held(r, "/s-2.png")}" src="${held(r, "/s-2.png")}">`), c);
  assert.ok(c.includes(`<source srcset="${held(r, "/p.webp")}" data-srcset="${held(r, "/p.webp")}">`), c);
  assert.ok(c.includes(`<img src="${held(r, "/w.png")}" data-lazy-src="${held(r, "/w.png")}">`), c);
  assert.ok(
    c.includes(`<img src="about:capture#unavailable" data-src="about:capture#unavailable">`),
    "a lazy image not held says so, never a blank pixel",
  );
  assert.equal(must(r, "/gone.png").reason, "source_refused", "and its record says why");
  assert.ok(c.includes(`<img src="${held(r, "/real.png")}" data-src="${held(r, "/hi.png")}">`), "a real src is kept");
  for (const p of ["/l.png", "/s-2.png", "/p.webp", "/w.png", "/gone.png", "/hi.png"])
    assert.ok(!c.includes(`"${p}`) && !c.includes(full(p)), `${p} is not left live`);
});

// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("a noscript's addresses are all recorded, its parts fetched and its links kept, though it is removed", () => {
  const r = run(`<main><noscript><img src="/ns.png"><link rel="stylesheet" href="/ns.css">
<div style="background:url(/ns-bg.png)"></div><a href="/no-js">without scripts</a><noscript><img src="/nested.png"></noscript>
<template><img src="/ns-tpl.png"></template></noscript><img src="/after.png"></main>`);
  for (const p of ["/ns.png", "/ns.css", "/ns-bg.png", "/nested.png", "/after.png"])
    assert.equal(must(r, p).ok, true, p);
  assert.equal(r.one("/ns-tpl.png"), undefined, "a template's content inside it names no part");
  assert.equal(must(r, "/ns.png").via, "noscript img[src]");
  assert.deepEqual(
    r.result.links.map((l) => l.address),
    [full("/no-js")],
    "the link inside it is recorded",
  );
  const c = r.result.companion;
  for (const bad of ["<noscript", "without scripts", "/no-js", "about:link"])
    assert.ok(!c.includes(bad), `the companion keeps no ${bad}`);
});

// canon:vvhtje — Render companion
test("a noscript's image fills the lazy placeholder beside it where no lazy address did", () => {
  const site = { [full("/miss.png")]: { ok: false, status: 404 } as const };
  const r = run(
    `<main><img class="lazy" src="${PIXEL}" data-x-src="/unknown.png">
  <noscript><img src="/after.png"></noscript>
<p>t</p><noscript><img src="/before.png"></noscript> <!-- c --> <img class="js-lazy-image">
<p>t</p><img src="${PIXEL}" data-src="/own.png"><noscript><img src="/fb.png"></noscript>
<p>t</p><img class="lazyload" src=""><noscript><img src="/miss.png"></noscript>
<p>t</p><img class="lazyload" src="${PIXEL}"><p>apart</p><noscript><img src="/apart.png"></noscript>
<p>t</p><img src="${PIXEL}"><noscript><img src="/plain.png"></noscript></main>`,
    { site },
  );
  const c = r.result.companion;
  assert.ok(c.includes(`<img class="lazy" src="${held(r, "/after.png")}" data-x-src="/unknown.png">`), c);
  assert.ok(c.includes(`<img class="js-lazy-image" src="${held(r, "/before.png")}">`), c);
  assert.ok(c.includes(`<img src="${held(r, "/own.png")}" data-src="${held(r, "/own.png")}">`), "a lazy address first");
  assert.ok(c.includes(`<img class="lazyload" src="about:capture#unavailable">`), "a noscript image not held");
  assert.ok(!c.includes(held(r, "/apart.png")), "only beside it");
  assert.ok(!c.includes(held(r, "/plain.png")), "only a lazy placeholder");
  assert.match(c, /<img src="about:capture#unavailable"><\/main>/);
  assert.equal(must(r, "/miss.png").reason, "source_refused");
});

test("a noscript's references count against the page's bounds", () => {
  const n = pageBounds.references.bound;
  const over = scanPage(`<noscript>${"<img src=/x.png>".repeat(n + 1)}</noscript>`);
  assert.deepEqual(over.ok ? null : over.code, "too_many_references");
  const lazy = scanPage("<img data-srcset='/a.png 1x, /b.png 2x'>".repeat(n / 2 + 1));
  assert.deepEqual(lazy.ok ? null : lazy.code, "too_many_references");
  const links = scanPage(`<noscript>${"<a href=/x>x</a>".repeat(pageBounds.links.bound + 1)}</noscript>`);
  assert.deepEqual(links.ok ? null : links.code, "too_many_links");
});
