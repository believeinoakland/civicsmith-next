// Lazy-loaded images and `noscript`: the companion runs no script, so it reads what a loader would have read, and
// what a browser without scripts would have shown, and loses no address in doing so.

import assert from "node:assert/strict";
import { test } from "node:test";
import { lazyBackgroundAttributes, lazyImageAttributes, pageBounds, scanPage } from "../contract.ts";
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
<img src="${PIXEL}" data-src="/gone.png"></main>`,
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
  for (const p of ["/l.png", "/s-2.png", "/p.webp", "/w.png", "/gone.png"])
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

// canon:vvhtje — Render companion
test("a placeholder that is a real address gives way to the lazy picture, and stays a recorded reference", () => {
  const site = { [full("/gone.png")]: { ok: false, status: 404 } as const };
  const r = run(
    `<main><img src="/blank.gif" data-src="/a.png"><img src="/blank.gif" data-srcset="/b-1.png 1x, /b-2.png 2x">
<picture><source srcset="/blank.webp" data-srcset="/c.webp"><img src data-src="/d.png"></picture>
<img src="/blank.gif" data-src="/gone.png"><p>t</p>
<img src="/blank.gif" data-src="/gone.png"><noscript><img src="/fb.png"></noscript>
<img src="/s.png" srcset="/s-1.png 1x, /s-2.png 2x" data-original="/zoom.png">
<img src="/photo.png" data-lazy="true"><img class="lazy" src="/named.png"></main>`,
    { site },
  );
  const c = r.result.companion;
  assert.ok(c.includes(`<img src="${held(r, "/a.png")}" data-src="${held(r, "/a.png")}">`), c);
  assert.ok(c.includes(`<img src="${held(r, "/b-2.png")}" data-srcset="${held(r, "/b-2.png")}">`), c);
  assert.ok(c.includes(`<source srcset="${held(r, "/c.webp")}" data-srcset="${held(r, "/c.webp")}">`), c);
  assert.ok(c.includes(`<img src="${held(r, "/d.png")}" data-src="${held(r, "/d.png")}">`), "a src with no value");
  assert.ok(
    c.includes(`<img src="about:capture#unavailable" data-src="about:capture#unavailable"><p>`),
    "one not captured is marked, though the blank picture is held",
  );
  assert.ok(
    c.includes(`<img src="${held(r, "/fb.png")}" data-src="about:capture#unavailable">`),
    "a noscript beside it",
  );
  assert.ok(c.includes(`srcset="${held(r, "/s-2.png")}"`), "a srcset no lazy attribute fills is what the page showed");
  assert.ok(c.includes(`<img src="${held(r, "/photo.png")}" data-lazy="true">`), "a switch names no picture");
  assert.equal(r.one("/docs/true"), undefined, "and is no part");
  assert.ok(
    c.includes(`<img class="lazy" src="${held(r, "/named.png")}">`),
    "no lazy attribute: the src is the picture",
  );
  for (const p of ["/blank.gif", "/blank.webp"]) assert.equal(must(r, p).ok, true, `${p} keeps its record`);
  assert.ok(!c.includes(held(r, "/blank.gif")), "and is shown nowhere");
});

const BACKGROUNDS = {
  "data-bg": "background",
  "data-bg-hidpi": "background",
  "data-bg-multi": "background",
  "data-bg-multi-hidpi": "background",
  "data-bg-src": "background",
  "data-background": "background",
  "data-background-image": "background",
  "data-lazy-bg": "background",
  "data-lazy-background": "background",
  "data-bgset": "srcset",
  "data-bg-set": "srcset",
  "data-background-image-set": "srcset",
};

// canon:vvhtje — Render companion
test("a lazy background is a part, read as an address in a style attribute is", () => {
  assert.ok(Object.isFrozen(lazyBackgroundAttributes));
  assert.deepEqual({ ...lazyBackgroundAttributes }, BACKGROUNDS);
  for (const [name, form] of Object.entries(BACKGROUNDS)) {
    const s = scanPage(`<nav><div ${name}="/x.png"></div></nav>`);
    assert.ok(s.ok);
    assert.deepEqual(
      s.references.map((x) => [x.ref, x.kind, x.where, x.family?.size]),
      [["/x.png", "css-asset", `div[${name}]`, form === "srcset" ? 1 : undefined]],
      name,
    );
  }
  const r = run(`<main><section data-bg="url('/u.png')"></section><div data-bg-multi="url(/m1.png), url(/m2.png)"></div>
<div data-bgset="/n-1.png 200w [(max-width: 480px)], /n-2.png 400w [(max-width: 480px)] | /w-1.png 800w, /w-2.png 1600w"></div>
<div data-bg-set="url('/i-1.png') 1x, url('/i-2.png') 2x"></div>
<p data-bg="dark" data-background="#fff"></p><p data-bg="rgb(0 0 0 / 50%)" data-background='{"url":"/settings.png"}'></p>
<template><div data-bg="/tpl.png"></div></template></main>`);
  for (const p of ["/u.png", "/m1.png", "/m2.png", "/n-2.png", "/w-2.png", "/i-2.png"])
    assert.equal(must(r, p).ok, true, p);
  for (const p of ["/n-1.png", "/w-1.png", "/i-1.png"]) assert.equal(must(r, p).reason, "collapsed_srcset_family", p);
  assert.equal(r.result.records.length, 9, "a word, a colour, settings or a template's content names no part");
});

// canon:vvhtje — Render companion
// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("the companion shows a lazy background, and marks one that was not captured", () => {
  const site = { [full("/gone.png")]: { ok: false, status: 404 } as const };
  const r = run(
    `<main><div data-bg="/a.png">x</div><div style="color:red;background:url(/blank.gif" data-bg="url(/b.png)">x</div>
<div data-bg-multi="linear-gradient(#000, #fff), url(/m.png)">x</div><div data-bg-multi="url(/m.png);color:red">x</div>
<div data-bgset="/n.png [(max-width: 480px)] | /w.png">x</div><div data-bg="/gone.png">x</div>
<div data-bg="/gone.png" data-bg-hidpi="/h.png">x</div><div style="color:red" data-bg="dark">x</div></main>`,
    { site },
  );
  const c = r.result.companion;
  const shows = (p: string): string => `style="background-image:url('${held(r, p)}')!important`;
  assert.ok(c.includes(`<div data-bg="${held(r, "/a.png")}" ${shows("/a.png")}">`), c);
  assert.ok(
    c.includes(`<div data-bg="url('${held(r, "/b.png")}')" ${shows("/b.png")};color:red;`),
    "before its own style",
  );
  assert.ok(
    c.includes(
      `${shows("/m.png")};background-image:linear-gradient(#000, #fff), url('${held(r, "/m.png")}')!important"`,
    ),
    "its gradient kept, over the picture alone for a browser that cannot read it",
  );
  assert.ok(c.includes(`${shows("/m.png")}">`), "a value that would end the declaration gives its pictures alone");
  assert.ok(
    c.includes(
      `<div data-bgset="${held(r, "/n.png")} [(max-width: 480px)] | ${held(r, "/w.png")}" ${shows("/w.png")}">`,
    ),
    "the alternative with no condition",
  );
  const mark = "about:capture#unavailable";
  assert.ok(c.includes(`<div data-bg="${mark}" style="background-image:url('${mark}')!important">`), c);
  assert.equal(must(r, "/gone.png").reason, "source_refused");
  assert.ok(c.includes(`<div data-bg="${mark}" data-bg-hidpi="${held(r, "/h.png")}" ${shows("/h.png")}">`), "one held");
  assert.ok(c.includes(`<div style="color:red" data-bg="dark">`), "a word is left as written");
});

// canon:vvhtje — Render companion
test("a lazy background is shown over a page's own important one, and written only as a value a browser takes", () => {
  const style = (attrs: string): string => {
    const r = run(`<main><div ${attrs}></div></main>`, { site: { [full("/miss.png")]: { ok: false, status: 404 } } });
    const s = / style="([^"]*)"/.exec(r.result.companion)?.[1] ?? "";
    return s.replace(/about:capture#(\w+)/g, (m, sha) => r.result.records.find((x) => x.sha256 === sha)?.ref ?? m);
  };
  const a = "background-image:url('/a.png')!important";
  for (const [own, want] of [
    ["background-image:none!important", `background-image:none!important;${a}`],
    ["color:red;BACKGROUND : none ! important ;top:0", `color:red;BACKGROUND : none ! important ;${a};top:0`],
    ["all:unset!/**/important;/* ; */left:0", `all:unset!/**/important;${a};/* ; */left:0`],
    ["background:none!important/*", `background:none!important;${a};/*`],
    ["background:url(/x;y'.png) !important", null],
    ["color:red!important;background:url(/z.png", null],
    ["content:'background:none!important;'", `${a};content:'background:none!important;'`],
  ] as const) {
    const got = style(`style="${own}" data-bg="/a.png"`);
    if (want !== null) assert.equal(got, want);
    else if (own.startsWith("color")) assert.ok(got.startsWith(`${a};color:red!important`), got);
    else assert.ok(got.endsWith(`!important;${a}`), got);
  }
  for (const v of [
    "url(/a.png) no-repeat center",
    "url('/a.png') center/cover",
    "background-image: url('/a.png')",
    "url(/a.png),",
    "url(/a.png), var(--shade)",
    "url(/a.png) url(#g)",
  ])
    assert.equal(style(`data-bg="${v}"`), a, v);
  assert.equal(style(`data-bg="@import url(/a.css)"`), "background-image:url('/a.css')!important");
  assert.equal(
    style(`data-bg="url(/miss.png) no-repeat"`),
    "background-image:url('about:capture#unavailable')!important",
    "one not captured is marked",
  );
  assert.equal(style(`data-bg="url(/a.png), none"`), `${a};background-image:url('/a.png'), none!important`);
});

// canon:vvhtje — Render companion
test("a lazy attribute's word, number, settings or unfilled template names no part and covers nothing", () => {
  for (const v of ["0.55", "1.5rem", "bg-black/50", "n/a", "16/9", "center/cover", "#", "{{image}}", "/{{image}}"]) {
    const r = run(`<main><div style="background:url(/real.png)" data-bg="${v}" data-bgset="${v}"></div></main>`);
    assert.deepEqual(r.calls, [full("/real.png")], v);
    assert.ok(r.result.companion.includes(`style="background:url('${held(r, "/real.png")}')"`), v);
  }
  for (const v of [
    "#",
    "javascript:void(0)",
    "javascript:go('/x')",
    "Council photo",
    "progressive",
    "100",
    "n/a",
    "16/9",
  ])
    for (const name of ["data-src", "data-lazy", "data-srcset"]) {
      const r = run(`<main><img src="/photo.png" ${name}="${v}"></main>`);
      assert.deepEqual(r.calls, [full("/photo.png")], `${name} ${v}`);
      assert.ok(r.result.companion.includes(`<img src="${held(r, "/photo.png")}"`), `${name} ${v}`);
    }
  assert.deepEqual(run(`<main><img src="/photo.png" data-src="{{image}}"></main>`).calls, [full("/photo.png")]);
  const blank = run(`<main><img src="${PIXEL}" data-src="{{image}}"></main>`);
  assert.ok(blank.result.companion.includes(`<img src="about:capture#unavailable"`), "a blank pixel is still marked");
  for (const v of ["photos/12", "../a", "./a", "//example.org/a", "img?id=3", "a.jpg?w=2", "photo (1).png"])
    assert.equal(run(`<main><img src="/blank.gif" data-src="${v}"></main>`).calls.length, 2, v);
  for (const v of ["photo(1).png", "/a(1).png", "../a", "img?id=3"]) {
    const r = run(`<main><div data-bg="${v}"></div></main>`);
    assert.equal(r.calls.length, 1, v);
    assert.match(r.result.companion, /style="background-image:url\('about:capture#[0-9a-f]{64}'\)!important"/, v);
  }
});

// canon:vvhtje — Render companion
test("a real picture gives way to the mark where the fetch policy declined the lazy one, whose record says so", () => {
  const r = run(`<main><img src="/blank.gif" data-src="https://cdn.other.net/p.png"></main>`);
  assert.equal(must(r, "https://cdn.other.net/p.png").reason, "third_party");
  assert.equal(must(r, "/blank.gif").ok, true);
  assert.ok(r.result.companion.includes(`<img src="about:capture#unavailable"`));
});

// canon:vvhtje — Render companion
// canon:08b9zg — No live link survives in a render companion, and no address is lost
test("an image-set's quoted addresses and a comma-parted list are read, on a raw-text element too", () => {
  const set = run(`<main><div data-background-image-set='"/a.png" 1x, "/b.png" 2x type("image/png")'></div>
<div data-bg-set='image-set("/c.png" 1x, "/d.png" 2x)'></div><div data-bg='image-set("/e.png" 1x)'></div></main>`);
  assert.deepEqual(set.calls, [full("/b.png"), full("/d.png"), full("/e.png")]);
  for (const p of ["/a.png", "/c.png"]) assert.equal(must(set, p).reason, "collapsed_srcset_family", p);
  const c = set.result.companion;
  for (const p of ["/b.png", "/d.png", "/e.png"])
    assert.ok(c.includes(`background-image:url('${held(set, p)}')!important`), p);
  assert.ok(!/\/[a-e]\.png/.test(c), "none is left live");

  const list = run(`<main><div data-background-image="/a.png, /b.png"></div>
<div data-background-image="https://example.org/w_1,h_2/c.png"></div><div data-bg="/d,/e.png"></div></main>`);
  assert.deepEqual(list.calls, ["/a.png", "/b.png", "/w_1,h_2/c.png", "/d,/e.png"].map(full));
  const both = `url('${held(list, "/a.png")}'), url('${held(list, "/b.png")}')`;
  assert.ok(list.result.companion.includes(`style="background-image:${both}!important"`), list.result.companion);

  const raw = run(`<main><textarea data-bg="/t.png" style="background:url(/s.png)">x</textarea></main>`);
  for (const p of ["/t.png", "/s.png"]) assert.equal(must(raw, p).ok, true, p);
  assert.ok(raw.result.companion.includes(`background-image:url('${held(raw, "/t.png")}')!important`));
});

// canon:vvhtje — Render companion
test("a real-address placeholder gives way to a held noscript image, and takes a srcset naming only itself with it", () => {
  const r = run(`<main><img class="lazy" src="/blank.gif"><noscript><img src="/after.png"></noscript><p>t</p>
<noscript><img src="/before.png"></noscript><img class="lazy" src="/blank.gif" srcset="/blank.gif 1x"><p>t</p>
<img src="/blank.gif" srcset="/blank.gif 1x" data-src="/a.png"><p>t</p>
<img class="lazy" src="/named.png" srcset="/named.png 1x"></main>`);
  const c = r.result.companion;
  assert.ok(c.includes(`<img class="lazy" src="${held(r, "/after.png")}">`), c);
  for (const p of ["/before.png", "/a.png"])
    assert.ok(c.includes(`src="${held(r, p)}" srcset="${held(r, p)}"`), `${p} in ${c}`);
  assert.ok(c.includes(`<img class="lazy" src="${held(r, "/named.png")}" srcset="${held(r, "/named.png")} 1x">`), c);
  assert.ok(!c.includes(held(r, "/blank.gif")), "the blank is shown nowhere");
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
