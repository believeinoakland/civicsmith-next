import assert from "node:assert/strict";
import { test } from "node:test";
import { pageBounds, scanPage, srcsetCandidates } from "../contract.ts";
import { full, must, ORIGIN, run } from "./support.ts";

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
test("every rendering reference is discovered, comments and raw text excluded, stylesheets followed to depth 2", () => {
  const html = `<html><head>
<link rel="stylesheet" href="/a.css">
<link rel="preload" as="style" href="/pre.css"><link rel="preload" as="image" href="/pre.png">
<link rel="preload" as="font" href="/f.woff2"><link rel="icon" href="/fav.ico">
<link rel="preload" as="image" imagesrcset="/lp-1.png 1x, /lp-2.png 2x">
<style>@import "/imp.css"; body{background:url(/bg.png)} /* url(/commented-css.png) */</style>
<!-- <link rel="stylesheet" href="/commented.css"> -->
</head><body><main>
<img src="/i.png"><picture><source srcset="/s.png"><img src="/p.png"></picture>
<video src="/v.mp4" poster="/poster.png"><source src="/v2.mp4"><track src="/t.vtt"></video><audio src="/au.mp3"></audio>
<svg><image href="/svg.png"/><use href="/sprite.svg#x"/><use href="#local"/></svg>
<input type="image" src="/btn.png"><input type="text" src="/not.png">
<div style="background:url('/inline.png')"></div>
<script src="/app.js"></script><script>document.write('<img src="/in-script.png">')</script>
</main></body></html>`;
  const site = {
    [`${ORIGIN}/a.css`]: "@import url(/deep.css); .x{background:url(img/a-bg.png)}",
    [`${ORIGIN}/deep.css`]: ".y{background:url(/too-deep.png)} @import '/deeper.css';",
  };
  const r = run(html, { site });
  const urls = new Set(r.result.records.map((x) => x.url.replace(ORIGIN, "")));
  for (const p of [
    "/a.css",
    "/pre.css",
    "/pre.png",
    "/f.woff2",
    "/fav.ico",
    "/lp-2.png",
    "/imp.css",
    "/bg.png",
    "/i.png",
    "/s.png",
    "/p.png",
    "/v.mp4",
    "/poster.png",
    "/v2.mp4",
    "/t.vtt",
    "/au.mp3",
    "/svg.png",
    "/sprite.svg",
    "/btn.png",
    "/inline.png",
    "/app.js",
    "/deep.css",
    "/img/a-bg.png",
  ])
    assert.ok(urls.has(p), `discovered ${p}`);
  for (const p of [
    "/commented.css",
    "/commented-css.png",
    "/in-script.png",
    "/not.png",
    "/too-deep.png",
    "/deeper.css",
  ])
    assert.ok(!urls.has(p), `not discovered ${p}`);
  assert.ok(!r.calls.includes("https://example.org/docs/page.html"), "a bare #fragment is not a reference to fetch");
  const kind = (p: string) => must(r, p).kind;
  assert.equal(kind("/a.css"), "stylesheet");
  assert.equal(kind("/imp.css"), "stylesheet");
  assert.equal(kind("/deep.css"), "stylesheet");
  assert.equal(kind("/bg.png"), "css-asset");
  assert.equal(kind("/f.woff2"), "font");
  assert.equal(kind("/fav.ico"), "icon");
  assert.equal(kind("/v2.mp4"), "media");
  assert.equal(kind("/s.png"), "image");
  assert.equal(kind("/app.js"), "script");
  assert.equal(must(r, "/deep.css").depth, 2);
  assert.equal(
    must(r, "/img/a-bg.png").from,
    full("/a.css"),
    "a stylesheet's reference resolves against the stylesheet",
  );
});

test("a srcset family is one reference: the largest descriptor is fetched, the rest collapsed and never fetched", () => {
  const html = `<main><img srcset="/s-200.png 200w, /s-800.png 800w, /s-400.png 400w" src="/s-fallback.png">
<img srcset="/x-1.png, /x-2.png 2x"></main>`;
  const r = run(html);
  assert.equal(must(r, "/s-800.png").ok, true);
  assert.equal(must(r, "/x-2.png").ok, true, "a candidate with no descriptor scores 1");
  for (const p of ["/s-200.png", "/s-400.png", "/s-fallback.png", "/x-1.png"]) {
    assert.deepEqual([must(r, p).ok, must(r, p).reason], [false, "collapsed_srcset_family"]);
    assert.ok(!r.calls.includes(full(p)));
  }
  assert.deepEqual(must(r, "/s-800.png").family, { size: 4, collapsed: false });
  assert.equal(r.result.records.length, 6);
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("region: landmarks and roles, role outranks name, body wins anywhere on the stack, roles close on their own end tag", () => {
  const html = `<body>
<nav><img src="/nav.png"></nav><header><img src="/hdr.png"></header><aside><img src="/aside.png"></aside>
<div role="navigation"><div><img src="/rn1.png"></div><img src="/rn2.png"></div><img src="/after-div.png">
<div role="banner"><img src="/banner.png"></div><div role="contentinfo"><img src="/ci.png"></div>
<div role="complementary"><img src="/comp.png"></div><div role="search"><img src="/search.png"></div>
<article><footer><img src="/byline.png"></footer></article>
<article role="navigation"><img src="/role-over-name.png"></article>
<nav><div role="main"><img src="/main-in-nav.png"></div></nav><img src="/loose.png">
</body>`;
  const r = run(html);
  for (const p of [
    "/nav.png",
    "/hdr.png",
    "/aside.png",
    "/rn1.png",
    "/rn2.png",
    "/banner.png",
    "/ci.png",
    "/comp.png",
    "/search.png",
    "/role-over-name.png",
  ]) {
    assert.equal(must(r, p).region, "furniture", p);
    assert.equal(must(r, p).reason, "outside_the_document", p);
  }
  for (const p of ["/after-div.png", "/byline.png", "/main-in-nav.png", "/loose.png"]) {
    assert.equal(must(r, p).region, "body", p);
    assert.equal(must(r, p).ok, true, p);
  }
  assert.equal(must(r, "/role-over-name.png").regionBasis, "role=navigation");
  assert.equal(must(r, "/byline.png").regionBasis, "<article>");
  assert.equal(must(r, "/loose.png").regionBasis, "default");
});

test("a > inside a quoted value does not end a tag, and a quote never closed opens no tag after it", () => {
  const r = run(`<main><img alt="a > b" src="/q.png"><img alt='x"y>z' src='/r.png'/></main>`);
  assert.ok(must(r, "/q.png").ok && must(r, "/r.png").ok);
  assert.ok(r.result.companion.includes('alt="a > b"'));
  const closed = run(`<main><img src="/x.png"/><img src="/y.png"></main><img src=/z.png alt="`);
  assert.ok(must(closed, "/x.png").ok && must(closed, "/y.png").ok);
  assert.equal(closed.one("/z.png"), undefined);
});

test("srcset candidates keep commas inside an address and pair each descriptor with its own address", () => {
  assert.deepEqual(srcsetCandidates("data:image/gif;base64,AAA,BBB 1x, /b.png 2x"), [
    { url: "data:image/gif;base64,AAA,BBB", descriptor: "1x" },
    { url: "/b.png", descriptor: "2x" },
  ]);
  assert.deepEqual(srcsetCandidates("/a.png,, /b.png 100w (x, y), /c.png"), [
    { url: "/a.png", descriptor: "" },
    { url: "/b.png", descriptor: "100w (x, y)" },
    { url: "/c.png", descriptor: "" },
  ]);
  assert.deepEqual(srcsetCandidates(" , ,"), []);
});

test("scanPage gives references in document order and each furniture link once, with the first region's basis", () => {
  const s = scanPage(`<nav><a href="/n">n</a></nav><footer><a href="/n">n</a><a href="/f">f</a></footer>
<main><img src="/a.png"><a href="/n">n</a></main><img src="/b.png">`);
  assert.ok(s.ok);
  assert.deepEqual(
    s.references.map((x) => x.ref),
    ["/a.png", "/b.png"],
  );
  assert.deepEqual(s.chrome, [
    { href: "/n", basis: "<nav>" },
    { href: "/f", basis: "<footer>" },
  ]);
  assert.equal(s.links, 4);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a page over its byte bound, or naming more parts or links than the bounds allow, is refused with its size", () => {
  const big = "x".repeat(pageBounds.bytes.bound - 1) + "é";
  const tooBig = scanPage(big);
  assert.deepEqual(tooBig, {
    ok: false,
    code: "page_too_large",
    size: pageBounds.bytes.bound + 1,
    bound: pageBounds.bytes.bound,
    key: "limit.scan.html_normalize",
  });
  assert.equal(scanPage("x".repeat(pageBounds.bytes.bound)).ok, true);
  const n = pageBounds.references.bound;
  const refs = (k: number) => `<main>${"<img src=/i.png>".repeat(k)}</main>`;
  assert.equal(scanPage(refs(n)).ok, true);
  assert.deepEqual(scanPage(refs(n + 2)), {
    ok: false,
    code: "too_many_references",
    size: n + 2,
    bound: n,
    key: "limit.archive.members",
  });
  const links = (k: number) => "<a href=/x>x</a>".repeat(k);
  assert.equal(scanPage(links(pageBounds.links.bound)).ok, true);
  const over = scanPage(links(pageBounds.links.bound + 1));
  assert.deepEqual(over.ok ? null : [over.code, over.size], ["too_many_links", pageBounds.links.bound + 1]);
});
