import assert from "node:assert/strict";
import { test } from "node:test";
import { linkTypes, linkWrapper, normalizeAddress, normalizeCitation } from "../contract.ts";
import { BASE, enc, full, hex, must, ORIGIN, PRIMARY, run } from "./support.ts";

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
test("the companion strips executables, rewrites every reference, and opens with its label and policy", () => {
  const html = `<html><head><base href="https://example.org/"><meta http-equiv="refresh" content="0;url=/x">
<link rel="stylesheet" href="/s.css" integrity="sha384-x" nonce="n1"><style>.a{background:url(/bg.png)} .b{background:url(/gone.png)}</style>
</head><body onload="x()"><main>
<script src="/a.js"></script><script>alert(1)</script><iframe src="/f.html"><p>in frame</p></iframe>
<object data="/o.swf"></object><embed src="/e.swf"><applet code="x"></applet><frameset><frame src="/fr.html"></frameset>
<noembed>ne</noembed><img src="/i.png" onclick="y()" style="border-image:url(/bi.png)"><img src="/missing.png">
</main></body></html>`;
  const site = {
    [full("/missing.png")]: { ok: false, status: 404 } as const,
    [full("/gone.png")]: { ok: false, status: 404 } as const,
  };
  const r = run(html, { site });
  const c = r.result.companion;
  for (const bad of [
    "<script",
    "<iframe",
    "in frame",
    "<object",
    "<embed",
    "<applet",
    "<frame",
    "<noembed",
    "<base",
    'http-equiv="refresh"',
    "onload",
    "onclick",
    "integrity",
    "nonce",
    "/a.js",
    '/s.css"',
    "/i.png",
  ])
    assert.ok(!c.includes(bad), `companion carries no ${bad}`);
  for (const p of ["/s.css", "/bg.png", "/i.png", "/bi.png"])
    assert.ok(c.includes(`about:capture#${must(r, p).sha256}`), p);
  assert.equal(must(r, "/a.js").ok, true);
  assert.ok(!c.includes(String(must(r, "/a.js").sha256)));
  assert.ok(c.includes(`url("about:capture#unavailable")`), "a reference whose bytes are not held");
  assert.match(c, /<img src="about:capture#unavailable">/);
  assert.ok(
    c.includes(`style="border-image:url('about:capture#${must(r, "/bi.png").sha256}')"`),
    "a placeholder inside an attribute never ends the attribute",
  );
  const after = c.slice(c.indexOf("<head>") + "<head>".length);
  assert.match(
    after,
    /^\n<!-- civicsmith:derived render-companion of=p{64} at=2026-09-26T12:00:00Z [^>]*-->\n<meta http-equiv="Content-Security-Policy"/,
  );
  const bare = run(`<p><img src="/i.png"></p>`);
  assert.match(
    bare.result.companion,
    /^<!-- civicsmith:derived render-companion [^>]*-->\n<meta http-equiv="Content-Security-Policy"[^>]*>\n<p>/,
  );
});

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
test("the companion is a separate derived artifact that can neither reach the network nor run a script", () => {
  const html = `<html><head><title>t</title></head><main><img src="/a.png"></main></html>`;
  const r = run(html);
  assert.notEqual(r.companionSha, PRIMARY);
  assert.ok(
    ![...r.puts.values()].some((b) => new TextDecoder().decode(b) === html),
    "the page is never kept rewritten",
  );
  const csp = /Content-Security-Policy" content="([^"]*)"/.exec(r.result.companion)?.[1] ?? "";
  for (const d of [
    "default-src 'none'",
    "script-src 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
  ])
    assert.ok(csp.includes(d), d);
  assert.ok(!/https?:/.test(csp));
  assert.match(r.result.companion, /civicsmith:derived render-companion of=p{64}/);
  assert.equal(r.manifest.derived, true);
  assert.deepEqual(
    [r.manifest.of, r.manifest.ofSha256, r.manifest.render, r.manifest.renderSha256],
    ["snapshots/page.html", PRIMARY, "snapshots/page.html.render.html", r.companionSha],
  );
  assert.equal(r.manifest.subresources, r.result.records);
});

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
test("a srcset keeps only the candidates held, and a sole survivor loses its descriptor", () => {
  const r = run(`<main><img srcset="/s1.png 1x, /s2.png 2x"></main>`, {
    site: { [full("/s2.png")]: { ok: false, status: 404 } as const },
  });
  assert.match(r.result.companion, /<img srcset="about:capture#unavailable">/, "nothing held: one dead placeholder");
  const ok = run(`<main><img srcset="/s1.png 1x, /s2.png 2x"></main>`);
  const sha = must(ok, "/s2.png").sha256;
  assert.ok(ok.result.companion.includes(`srcset="about:capture#${sha}"`), "the held candidate stands alone");
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
test("every link is classified anchor, intra, deferred or refused, recorded once per citation, and wrapped", () => {
  const html = `<main><img src="/held.png"><a href="#sec">a</a><a href="#sec">a2</a><a href="/held.png">h</a>
<a href="/doc#findings">f</a><a href="/doc#method">m</a><a href="/doc#findings">f2</a><a href="javascript:x()">j</a>
<a href="https://localhost/in">l</a><area href="/map-target"></main>`;
  const r = run(html);
  const by = (t: string) => r.result.links.filter((l) => l.type === t);
  assert.equal(by("anchor").length, 1);
  assert.deepEqual([by("anchor")[0]?.fragment, by("anchor")[0]?.address], ["sec", BASE]);
  assert.equal(by("intra").length, 1);
  assert.equal(by("intra")[0]?.sha256, must(r, "/held.png").sha256);
  assert.deepEqual(
    by("deferred")
      .map((l) => l.citation)
      .sort(),
    [`${ORIGIN}/doc#findings`, `${ORIGIN}/doc#method`, `${ORIGIN}/map-target`],
  );
  assert.ok(by("deferred").every((l) => l.heldAtCapture === false));
  assert.deepEqual(
    by("refused")
      .map((l) => [l.reason, l.scheme ?? null])
      .sort(),
    [
      ["refused_locator", null],
      ["refused_scheme", "javascript:"],
    ],
  );
  for (const l of r.result.links) {
    assert.ok(linkTypes.includes(l.type));
    assert.equal(l.asOf, "2026-09-26T12:00:00Z");
  }
  const c = r.result.companion;
  assert.ok(c.includes(`href="#sec"`));
  assert.ok(c.includes(`href="${linkWrapper.intra(String(must(r, "/held.png").sha256))}"`));
  assert.ok(c.includes(`href="${linkWrapper.deferred(`${ORIGIN}/doc`)}"`));
  assert.ok(c.includes(`href="${linkWrapper.refused()}"`));
  assert.ok(c.includes(`data-href="${ORIGIN}/doc"`), "the address pointed at is kept beside the wrapper");
  assert.ok(!/\shref="https?:/.test(c), "no live link survives");
});

// canon:07z5wt — Site furniture is a classification on a link, never a deletion
test("every link carries its containment: in furniture with that region's basis, else explicitly not", () => {
  const html = `<body>
<nav><a href="/n">n</a><a href="#top">t</a><a href="javascript:x()">j</a><a href="/held.png">h</a></nav>
<header><a href="/h">h</a></header><aside><a href="/as">a</a></aside>
<div role="navigation"><div><a href="/rn1">1</a></div><a href="/rn2">2</a></div><a href="/after-div">x</a>
<div role="banner"><a href="/ban">b</a></div><div role="contentinfo"><a href="/ci">c</a></div>
<div role="complementary"><a href="/comp">c</a></div><div role="search"><area href="/srch"></div>
<article><footer><a href="/byline">b</a></footer></article>
<article role="navigation"><a href="/role-over-name">r</a></article>
<nav><div role="main"><a href="/main-in-nav">m</a></div></nav>
<!-- <nav><a href="/commented">c</a></nav> --><a href="/commented">c</a>
<main><img src="/held.png"><a href="/both">b</a><a href="/rel">r</a><a href="/twice">t</a></main>
<nav><a href="/both">b</a><a href="https://example.org/rel">r</a></nav>
<footer><a href="/twice">t</a></footer><nav><a href="/twice">t</a></nav>
<a href="/loose">l</a>
</body>`;
  const r = run(html);
  const link = (ref: string) => {
    const hits = r.result.links.filter((l) => l.ref === ref);
    assert.equal(hits.length, 1, ref);
    return hits[0] as (typeof hits)[number];
  };
  for (const l of r.result.links)
    assert.equal(l.chromeBasis === null, !l.chrome, `${l.ref}: a basis exactly when contained`);
  const contained: Record<string, string> = {
    "/n": "<nav>",
    "#top": "<nav>",
    "javascript:x()": "<nav>",
    "/held.png": "<nav>",
    "/h": "<header>",
    "/as": "<aside>",
    "/rn1": "role=navigation",
    "/rn2": "role=navigation",
    "/ban": "role=banner",
    "/ci": "role=contentinfo",
    "/comp": "role=complementary",
    "/srch": "role=search",
    "/role-over-name": "role=navigation",
    "/both": "<nav>",
    "/rel": "<nav>",
    "/twice": "<footer>",
  };
  for (const [ref, basis] of Object.entries(contained))
    assert.deepEqual([link(ref).chrome, link(ref).chromeBasis], [true, basis], ref);
  for (const ref of ["/after-div", "/byline", "/main-in-nav", "/commented", "/loose"])
    assert.deepEqual([link(ref).chrome, link(ref).chromeBasis], [false, null], ref);
  assert.deepEqual(
    ["#top", "javascript:x()", "/held.png", "/n"].map((x) => link(x).type),
    ["anchor", "refused", "intra", "deferred"],
    "every partition carries it",
  );
  assert.equal(r.result.links.filter((l) => l.citation === `${ORIGIN}/rel`).length, 1, "one citation written two ways");

  // A classification, never a filter: the same page with no furniture records the same links, uncontained.
  const flat = run(html.replace(/<(\/?)(nav|header|aside|footer)\b/g, "<$1div").replace(/ role="[a-z]+"/g, ""));
  const strip = (ls: typeof r.result.links) => ls.map(({ chrome: _c, chromeBasis: _b, ...l }) => l);
  assert.deepEqual(strip(flat.result.links), strip(r.result.links));
  assert.ok(flat.result.links.every((l) => l.chrome === false && l.chromeBasis === null));

  // Resumed: restored links keep their containment and date, and a link that changes partition carries it.
  const page = `<nav><a href="/n5.png">5</a></nav><main>${Array.from({ length: 6 }, (_, i) => `<img src="/n${i}.png">`).join("")}</main>`;
  const first = run(page, { platformCeiling: 9 });
  assert.deepEqual(
    first.result.links.map((l) => [l.type, l.chrome, l.chromeBasis]),
    [["deferred", true, "<nav>"]],
  );
  const second = run(page, { resume: first.resumeState, now: "2026-09-27T00:00:00Z" });
  assert.deepEqual(
    second.result.links.map((l) => [l.type, l.chrome, l.chromeBasis, l.asOf]),
    [
      ["deferred", true, "<nav>", "2026-09-26T12:00:00Z"],
      ["intra", true, "<nav>", "2026-09-26T12:00:00Z"],
    ],
  );
});

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("a failure that comes of an address's own text is a final record and never a throw, the same every time", () => {
  const bad = ["\uD800", "http://\uD800/", "https://exa mple.org/u.png", "https://[::1/x"];
  for (const u of bad) {
    assert.doesNotThrow(() => normalizeAddress(u));
    assert.doesNotThrow(() => normalizeCitation(`${u}#\uDC00`));
    assert.doesNotThrow(() => linkWrapper.deferred(u));
  }
  const html = `<main>${bad.map((u) => `<img src="${u}"><a href="${u}">l</a>`).join("")}<a href="https://example.org/p?q=\uD800#\uDC00">x</a><img src="/ok\uD800.png"></main>`;
  const first = run(html);
  const second = run(html);
  for (const u of ["https://exa mple.org/u.png", "https://[::1/x"]) {
    const x = first.result.records.find((y) => y.url === u);
    assert.deepEqual([x?.ok, x?.reason, x?.final], [false, "unresolvable", true]);
  }
  assert.equal(first.companionSha, second.companionSha);
  assert.equal(hex(enc(JSON.stringify(first.manifest))), hex(enc(JSON.stringify(second.manifest))));
  assert.ok(first.result.links.some((l) => l.type === "deferred" && String(l.address).includes("%EF%BF%BD")));
  const c = first.result.counts;
  assert.equal(c.fetched + c.failed + c.refused + c.skipped, first.result.records.length);
});

test("no network and no store of its own: the same inputs and outcomes give the same outputs", () => {
  const g = globalThis as { fetch?: unknown };
  const real = g.fetch;
  g.fetch = () => {
    throw new Error("the package reached the network itself");
  };
  try {
    const html = `<head><link rel="stylesheet" href="/s.css"></head><main><img src="/a.png"><a href="/x">x</a></main>`;
    const site = { [full("/s.css")]: ".a{background:url(/bg.png)}" };
    const a = run(html, { site });
    const b = run(html, { site });
    assert.equal(a.result.companion, b.result.companion);
    assert.deepEqual(a.manifest, b.manifest);
    assert.deepEqual([...a.puts.keys()].sort(), [...b.puts.keys()].sort());
  } finally {
    g.fetch = real;
  }
});
