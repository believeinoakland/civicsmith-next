// A page written to slip a live address past the companion, or to read one way here and another in a browser. The
// companion is written out again from what was read, so every `<` in it opens a tag written here, and no attribute
// but the kept `data-href` beside a wrapper names an outside address.

import assert from "node:assert/strict";
import { test } from "node:test";
import { full, must, run } from "./support.ts";

const EVIL = "evil.example";
const TAG = /<\/?[a-z][a-z0-9._:-]*(?:\s+[a-z_:][a-z0-9_:.-]*(?:="[^"]*")?)*\/?>/g;
const ATTRS = /\s([a-z_:][a-z0-9_:.-]*)="([^"]*)"/g;
// An outside address where a value, a list item or a CSS function starts; text in a value that merely mentions one is
// not followed.
const LIVE = /(?:^|[\s,('"]|&quot;)(?:https?:)?\/\/evil\.example/;

/** The companion of `html`, checked to parse one way and to name `evil.example` in no attribute that can be followed. */
function companion(html: string): string {
  const c = run(html).result.companion;
  const rest = c.replace(/<!-- civicsmith:derived [^>]*-->/, "").replace(/<!doctype[^>]*>/gi, "");
  assert.ok(!rest.replace(TAG, "").includes("<"), `every < opens a tag written out again:\n${c}`);
  for (const tag of rest.match(TAG) ?? [])
    for (const [, name, value] of tag.matchAll(ATTRS))
      assert.ok(name === "data-href" || !LIVE.test(value ?? ""), `${name} names an outside address in ${tag}`);
  return c;
}

const LABEL = "\n<!-- civicsmith:derived render-companion";

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
test("the label and the policy follow the document's own <head>, never a <head> written in a value, title or comment", () => {
  const inValue = companion(`<html data-x="<head>"><head><title>t</title></head><body>b</body></html>`);
  assert.ok(inValue.startsWith(`<html data-x="&lt;head>"><head>${LABEL}`), inValue);
  const inComment = companion(`<!-- <head> --><html><head></head><body>b</body></html>`);
  assert.ok(inComment.startsWith(`<html><head>${LABEL}`), inComment);
  // A <title> before the <head> opens the head itself, so a later <head> is not the document's.
  const inTitle = companion(`<html><title><head></title><head></head><body>b</body></html>`);
  assert.ok(inTitle.startsWith(LABEL.slice(1)), inTitle);
  assert.ok(inTitle.includes("<title>&lt;head></title>"));
});

// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("a refreshing <meta> is removed however its keyword is written", () => {
  for (const kw of ["&#x72;efresh", " REFRESH ", "&#114;efresh"])
    assert.ok(
      !/<meta [^>]*content="0;/.test(companion(`<head><meta http-equiv="${kw}" content="0;url=/x"></head>`)),
      kw,
    );
  const kept = companion(`<head><meta http-equiv="content-type" content="text/html"></head>`);
  assert.ok(kept.includes(`<meta http-equiv="content-type" content="text/html">`));
});

// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
test("every attribute that names an address is a placeholder or a wrapped link, and each link is recorded", () => {
  const html = `<body background="https://${EVIL}/bg.png"><main>
<form action="https://${EVIL}/f"><button formaction="https://${EVIL}/g">g</button></form>
<a href="/x" ping="https://${EVIL}/p">x</a><blockquote cite="https://${EVIL}/c">q</blockquote>
<img src="/i.png" longdesc="https://${EVIL}/d" lowsrc="https://${EVIL}/l.png">
<svg><a><animate attributeName="href" values="https://${EVIL}/v"/><set attributeName="xlink:href" to="https://${EVIL}/s"/>
<text>t</text></a><use href="#icon"/><rect fill="url(#grad)" filter="url(https://${EVIL}/f.svg#x)"/></svg>
</main></body>`;
  const r = run(html);
  const c = companion(html);
  assert.ok(!c.includes("<animate") && !c.includes("<set"), "an animation of an address is removed");
  assert.ok(c.includes(`<use href="#icon"/>`) && c.includes(`fill="url(#grad)"`), "a reference inside the page stays");
  const cited = r.result.links.map((l) => l.address);
  for (const p of ["f", "g", "c", "d"]) assert.ok(cited.includes(`https://${EVIL}/${p}`), `the ${p} address is a link`);
  assert.ok(must(r, `https://${EVIL}/bg.png`), "a background is a part the page shows");
});

// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("the page's own data-href and data-link never stand before the recorded ones", () => {
  const c = companion(`<main><a data-href="https://innocent.example/" data-link="intra" href="https://${EVIL}/">x</a>
<div data-link="deferred" data-href="https://innocent.example/">d</div></main>`);
  assert.ok(!c.includes("innocent.example"));
  assert.ok(c.includes(`<a data-link="deferred" data-href="https://${EVIL}/" href="about:link#`), c);
});

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
test("a <link> that names a place, not a part, is a recorded and wrapped link", () => {
  const r = run(`<head><link rel="canonical" href="https://example.org/other"><link rel="next" href="/p2">
<link rel="preconnect" href="https://${EVIL}"></head>`);
  const c = companion(
    `<head><link rel="canonical" href="https://example.org/other"><link rel="preconnect" href="https://${EVIL}"></head>`,
  );
  assert.deepEqual(
    r.result.links.map((l) => [l.type, l.address]),
    [
      ["deferred", "https://example.org/other"],
      ["deferred", full("/p2")],
    ],
  );
  assert.ok(
    c.includes(`<link data-link="deferred" data-href="https://example.org/other" rel="canonical" href="about:link#`),
  );
  assert.ok(c.includes(`<link rel="preconnect" href="about:capture#unavailable">`));
});

// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("markup another reading would see as a tag is written so no reading does", () => {
  for (const html of [
    `<img src=a"b><a href="https://${EVIL}/q">q</a>`,
    `<!-- x --!><a href="https://${EVIL}/c">c</a>`,
    `<!-- <a title=" --> <a href="https://${EVIL}/c2">c</a> <a title=" -->`,
    `<title><a title="</title><a href=https://${EVIL}/t>"></title>`,
    `<textarea><a title="</textarea><img src=https://${EVIL}/ta.png>"></textarea>`,
    `<noscript><p title="</noscript><a href=https://${EVIL}/n>"></noscript>`,
    `<noscript><style></noscript><a href=https://${EVIL}/n2></style></noscript>`,
    `<svg><style><x y="</style><z w='"><a href=https://${EVIL}/s> '></style></svg>`,
    `<svg><style><p><a href=https://${EVIL}/b>b</a></style></svg>`,
    `<style>body{background:url(https://${EVIL}/x)}</style><style>a</style x="</style><a href=https://${EVIL}/e>">`,
    `<xmp><a href="https://${EVIL}/x"></xmp><plaintext><a href="https://${EVIL}/p">`,
  ])
    companion(html);
  const unquoted = run(`<main><img src=a"b></main>`);
  const rec = unquoted.result.records[0];
  assert.equal(rec?.url, full("/docs/a%22b"), "a quote inside an unquoted value is part of the value");
  assert.ok(unquoted.result.companion.includes(`<img src="about:capture#${rec?.sha256}">`));
});

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
test("a held @import in a <style> element names its held bytes, in either form", () => {
  const r = run(`<head><style>@import url("/a.css"); @import "/b.css";</style></head>`);
  const c = r.result.companion;
  assert.ok(!c.includes(`url("about:capture#unavailable")`), c);
  for (const p of ["/a.css", "/b.css"]) assert.ok(c.includes(`@import url("about:capture#${must(r, p).sha256}")`), p);
});

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
test("a stylesheet's escaped url( and @import and an image-set's strings are captured and rewritten", () => {
  const css = `.a{background:\\75 rl(/esc.png)} @\\69mport "/esc.css"; .b{background:image-set("/set.png" 1x, url(/set2.png) 2x)}`;
  const r = run(`<head><style>${css}</style></head><main><div style="background:u\\72l(/attr.png)"></div></main>`);
  for (const p of ["/esc.png", "/esc.css", "/set.png", "/set2.png", "/attr.png"]) {
    assert.equal(must(r, p).ok, true, p);
    assert.ok(!r.result.companion.includes(p), `${p} is rewritten`);
    assert.ok(r.result.companion.includes(`about:capture#${must(r, p).sha256}`), p);
  }
});
