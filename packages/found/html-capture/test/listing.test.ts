import assert from "node:assert/strict";
import { test } from "node:test";
import { type Listing, linkTextMax, pageBounds, readListing } from "../contract.ts";

const BASE = "https://www.example.org/council/list.html";
const U = (p: string): string => `https://www.example.org/council/${p}`;
const read = (text: string, base = BASE): Listing => {
  const r = readListing({ text, base });
  assert.ok(r.ok, JSON.stringify(r));
  return r;
};
const links = (text: string, base = BASE) => read(text, base).entries.map((e) => [e.url, e.text]);
const NONE = { no_address: 0, refused_scheme: 0, unresolvable: 0, too_long: 0 };

// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
test("a page's links come with their words, resolved, in order; what is no web address is counted and left out", () => {
  const r = read(
    `<p><a class="x" href="m/1.html">Min<b>utes</b> <i>one</i></a> <A HREF='/council/2.pdf#p3'>Two<br>pages</A>` +
      `<abbr>no</abbr><a name="anchor">none</a><a href="mailto:x@example.org">mail</a><a href="#top">top</a>` +
      `<a href="http://[bad">bad</a><a href="2.pdf">Again</a></p>`,
  );
  assert.equal(r.form, "page");
  assert.deepEqual(
    r.entries.map((e) => [e.url, e.text]),
    [
      [U("m/1.html"), "Minutes one"],
      [U("2.pdf"), "Two pages"],
      [U("2.pdf"), "Again"],
    ],
  );
  assert.deepEqual(r.leftOut, { ...NONE, refused_scheme: 1, unresolvable: 1 });
  assert.equal(r.endless, false);
});

test("a link's words are those it shows, an image's among them, else its label; none is null", () => {
  assert.deepEqual(
    links(
      `<a href=a><img alt="Budget &amp; plan" src=x></a><a href=b aria-label="Agenda"><i class=icon></i></a>` +
        `<a href=c title="T">  </a><a href=d></a><a href=e>caf&eacute; &ndash; &amp;ndash;<script>"<a href=z>"</script></a>` +
        `<map><area href=f alt="North"></map>`,
    ),
    [
      [U("a"), "Budget & plan"],
      [U("b"), "Agenda"],
      [U("c"), "T"],
      [U("d"), null],
      [U("e"), "café – &ndash;"],
      [U("f"), "North"],
    ],
  );
});

test("links are read as a browser running no script shows them: a noscript's are, a template's and a comment's are not", () => {
  assert.deepEqual(
    links(
      `<noscript><base href="/no/"><a href="n">N</a></noscript><template><a href="t">T</a></template><!--<a href="c">C</a>--><a href="p">P`,
    ),
    [
      [U("n"), "N"],
      [U("p"), "P"],
    ],
  );
  // A link never closed runs to the next.
  assert.deepEqual(links("<a href='x'>one<a href='z'>last"), [
    [U("x"), "one"],
    [U("z"), "last"],
  ]);
});

test("a page's own base stands in for its address; one that is no web address does not, and one too long resolves nothing", () => {
  assert.deepEqual(links(`<a href="1">a</a><base href="/docs/">`), [["https://www.example.org/docs/1", "a"]]);
  assert.deepEqual(links(`<base href="data:x"><a href="1">a</a>`), [[U("1"), "a"]]);
  const r = read(`<base href="/${"d".repeat(9000)}/"><a href="1">a</a><a href="https://b.example/2">b</a>`);
  assert.deepEqual(
    r.entries.map((e) => e.url),
    ["https://b.example/2"],
  );
  assert.equal(r.leftOut.unresolvable, 1);
});

// canon:07z5wt — Site furniture is a classification on a link, never a deletion
test("a link in the site's furniture is listed and says so", () => {
  assert.deepEqual(
    read(`<nav><a href=h>Home</a></nav><main><a href=d>Doc</a></main>`).entries.map((e) => [e.region, e.regionBasis]),
    [
      ["furniture", "<nav>"],
      ["body", "<main>"],
    ],
  );
});

test("a feed's items come with their titles, in each form a feed has; another vocabulary's elements are not taken for its own", () => {
  const rss = read(
    `<?xml version="1.0"?><rss xmlns:atom="a" xmlns:media="m"><channel><title>Site</title><link>${U("")}</link><atom:link href="self" rel="self"/>` +
      `<item><title><![CDATA[Minutes &amp; <b>agenda</b>]]></title><media:title>no</media:title><atom:link href="no"/><link>${U("f/1?a=1&amp;b=2")}</link></item>` +
      `<item><title>Two</title><link><![CDATA[ ${U("f/2")} ]]></link></item><item><title>Nowhere</title></item></channel></rss>`,
  );
  assert.equal(rss.form, "feed");
  assert.deepEqual(
    rss.entries.map((e) => [e.url, e.text]),
    [
      [U("f/1?a=1&b=2"), "Minutes & agenda"],
      [U("f/2"), "Two"],
    ],
  );
  assert.deepEqual([rss.leftOut, rss.endless], [{ ...NONE, no_address: 1 }, false]);
  assert.deepEqual(
    links(
      `<feed><link href="site"/><entry><title type="html">Atom &amp;lt;b&amp;gt; one</title><link rel="edit" href="e/1"/><link rel="alternate" href="a/1"/><source><title>S</title><link href="s"/></source></entry>` +
        `<entry><link rel="related" href="a/2"/></entry></feed>`,
    ),
    [
      [U("a/1"), "Atom <b> one"],
      [U("a/2"), null],
    ],
  );
  assert.deepEqual(links(`<a:feed><a:entry><a:title>P</a:title><a:link href="p"/></a:entry></a:feed>`), [
    [U("p"), "P"],
  ]);
  assert.deepEqual(
    links(
      `<rdf:RDF><channel><link>x</link></channel><item rdf:about="1"><title>R</title><link>r/1</link></item></rdf:RDF>`,
    ),
    [[U("r/1"), "R"]],
  );
});

test("a sitemap's entries have addresses and no words; an index of sitemaps says that it is one", () => {
  const map = read(
    `\ufeff<?xml version="1.0"?>\n<urlset xmlns:image="i"><url><loc>${U("s/1")}</loc><image:image><image:loc>${U("i.png")}</image:loc></image:image></url><url><loc> ${U("s/2")} </loc></url></urlset>`,
  );
  assert.equal(map.form, "sitemap");
  assert.deepEqual(
    map.entries.map((e) => [e.url, e.text]),
    [
      [U("s/1"), null],
      [U("s/2"), null],
    ],
  );
  const index = read(`<sitemapindex><sitemap><loc>${U("a.xml")}</loc></sitemap></sitemapindex>`);
  assert.deepEqual([index.form, index.entries.length], ["sitemap_index", 1]);
});

test("a feed or sitemap cut short says so, and the entry it stops in is not listed", () => {
  const r = read(`<rss><channel><item><link>${U("1")}</link></item><item><link>${U("2")}</li`);
  assert.deepEqual([r.entries.map((e) => e.url), r.endless], [[U("1")], true]);
});

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("an entry's words are kept to the bound and say that they were cut", () => {
  const at = (n: number) => read(`<a href=x>${"y".repeat(n)}</a>`).entries[0];
  assert.deepEqual([at(linkTextMax)?.text?.length, at(linkTextMax)?.cut], [linkTextMax, false]);
  assert.deepEqual([at(linkTextMax + 1)?.text?.length, at(linkTextMax + 1)?.cut], [linkTextMax, true]);
  assert.equal(at(50_000)?.cut, true);
  assert.equal(read(`<a href="${"h".repeat(9000)}">x</a>`).leftOut.too_long, 1);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("each refusal: too large, too many links in any form, no listing, and a base that is no web address", () => {
  const { bytes, links: most, sitemapEntries } = pageBounds;
  assert.deepEqual(readListing({ text: " ".repeat(bytes.bound + 1), base: BASE }), {
    ok: false,
    code: "page_too_large",
    size: bytes.bound + 1,
    bound: bytes.bound,
    key: bytes.key,
  });
  for (const [open, one, close, { bound, key }] of [
    ["<p>", "<a href=x>x</a>", "", most],
    ["<rss>", "<item><link>x</link></item>", "</rss>", most],
    ["<urlset>", "<url><loc>x</loc></url>", "</urlset>", sitemapEntries],
  ] as const) {
    assert.equal(read(open + one.repeat(bound) + close).entries.length, bound);
    assert.deepEqual(readListing({ text: open + one.repeat(bound + 1) + close, base: BASE }), {
      ok: false,
      code: "too_many_links",
      size: bound + 1,
      bound,
      key,
    });
  }
  for (const text of ["", "no markup", `{"a": 1}`, `<?xml version="1.0"?><records><a href="x"/></records>`])
    assert.deepEqual(readListing({ text, base: BASE }), { ok: false, code: "not_a_listing" }, text);
  assert.deepEqual(links(`<?xml version="1.0"?><html><a href="x">X</a></html>`), [[U("x"), "X"]]);
  for (const base of ["nowhere", "ftp://a.example/"])
    assert.deepEqual(readListing({ text: "<p>", base }), { ok: false, code: "base_invalid" });
});

test("a template in a link shows no words, and a link in it neither ends the outer one nor is one", () => {
  for (const held of ["hidden", "<a href=q>x</a>", "<nav>"])
    assert.deepEqual(links(`<a href=o>one<template>${held}</template>two</a>`), [[U("o"), "onetwo"]], held);
  assert.equal(read("<template><nav></template><a href=o>x</a>").entries[0]?.region, "body");
});

test("words after a long stretch of space are still an entry's words", () => {
  const space = "\n".repeat(40_000);
  assert.deepEqual(
    read(`<a href=x>${space}Min${space}utes &amp;${space}</a>`).entries.map((e) => [e.text, e.cut]),
    [["Min utes &", false]],
  );
  assert.deepEqual(
    read(`<rss><item><title>${space}T</title><link>${space}x</link></item></rss>`).entries.map((e) => [
      e.url,
      e.text,
      e.cut,
    ]),
    [[U("x"), "T", false]],
  );
});

// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
test("what a feed lists is found past one mistake in its markup, and what is lost to it is counted", () => {
  const cases: readonly [string, readonly (readonly [string, string | null])[], number][] = [
    // Tags never closed in an item's own text.
    ["<rss><item><title>A</title><description>x<br>y<img></description><link>a</link></item></rss>", [["a", "A"]], 0],
    // An item never closed, before another and at the feed's end.
    [
      "<rss><item><link>a</link><item><link>b</link></rss>",
      [
        ["a", null],
        ["b", null],
      ],
      0,
    ],
    // An address never closed is not known whole.
    ["<urlset><url><loc>a</loc></url><url><loc>b</urlset>", [["a", null]], 1],
    ["<rss><channel><item><title>A</channel></rss>", [], 1],
    // Items lost inside a text that never closes.
    ["<rss><item><description>x<item><link>a</link></item><item><link>b</link></item></rss>", [], 3],
  ];
  for (const [text, found, lost] of cases) {
    const r = read(text);
    assert.deepEqual(
      r.entries.map((e) => [e.url, e.text]),
      found.map(([u, t]) => [U(u), t]),
      text,
    );
    assert.deepEqual([r.leftOut, r.endless], [{ ...NONE, no_address: lost }, false], text);
  }
});

// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
test("an entry quoted in another's text is not one of the feed's, and does not cut the other off", () => {
  assert.deepEqual(
    links(
      `<feed><entry><title>Real</title><content type="xhtml"><div><feed><entry><title>In</title><link href="in"/></entry></feed></div></content><link href="real"/></entry><entry><link href="next"/></entry></feed>`,
    ),
    [
      [U("real"), "Real"],
      [U("next"), null],
    ],
  );
  const rss = read(`<rss><item><description>of <item>z</item></description><link>a</link></item></rss>`);
  assert.deepEqual([rss.entries.map((e) => e.url), rss.leftOut], [[U("a")], NONE]);
});

test("a document type's own declarations are no part of a listing, and an address that needs one of them is not guessed", () => {
  const r = read(
    `<!DOCTYPE rss [<!-- ]> --><!ENTITY a "<html>]>"><!ENTITY b 'x'>]><rss><item><link>&a;x</link></item><item><link>c?a=1&amp;b;2</link></item></rss>`,
  );
  assert.deepEqual(
    [r.form, r.entries.map((e) => e.url), r.leftOut],
    ["feed", [U("c?a=1&b;2")], { ...NONE, unresolvable: 1 }],
  );
  const atom = read(`<!DOCTYPE feed [<!ENTITY h "y">]><feed><entry><link href="&h;x"/></entry></feed>`);
  assert.deepEqual([atom.entries, atom.leftOut.unresolvable], [[], 1]);
  // A quotation mark left open in a page's type does not hide the page.
  assert.deepEqual(links(`<!DOCTYPE html it's><a href="x">X</a>`), [[U("x"), "X"]]);
});

// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
test("a feed's relative addresses stand on the nearest xml:base around them", () => {
  assert.deepEqual(
    links(
      `<feed xml:base="https://z.example/k/"><entry><link href="a"/></entry><entry xml:base="m/"><link href="b"/></entry>` +
        `<entry><link xml:base="/n/" href="c"/></entry><entry><content xml:base="/no/"/><link href="d"/></entry><entry xml:base="data:x"><link href="e"/></entry></feed>`,
    ).map(([u]) => u),
    ["k/a", "k/m/b", "n/c", "k/d", "k/e"].map((p) => `https://z.example/${p}`),
  );
});

test("an RDF feed's own elements are known by their prefix; an RSS item with no link has its identifier's address", () => {
  assert.deepEqual(
    links(
      `<rdf:RDF><rss:channel><rss:link>x</rss:link></rss:channel><rss:item><rss:title>T</rss:title><dc:title>no</dc:title><rss:link>r</rss:link></rss:item></rdf:RDF>`,
    ),
    [[U("r"), "T"]],
  );
  const r = read(
    `<rss><item><guid>${U("g")}</guid></item><item><guid>${U("no")}</guid><link>l</link></item>` +
      `<item><guid isPermaLink="false">${U("no")}</guid></item><item><guid>tag:x</guid></item></rss>`,
  );
  assert.deepEqual([r.entries.map((e) => e.url), r.leftOut.no_address], [[U("g"), U("l")], 2]);
});

test("a base too long to give every relative address resolves none of them; a long query alone is no matter", () => {
  const long = "d".repeat(1100);
  const page = `<a href="1">a</a><a href="https://b.example/2">b</a>`;
  for (const r of [
    read(`<base href="/${long}/">${page}`),
    read(page, `https://www.example.org/${long}/`),
    read(
      `<feed xml:base="/${long}/"><entry><link href="1"/></entry><entry><link href="https://b.example/2"/></entry></feed>`,
    ),
  ])
    assert.deepEqual([r.entries.map((e) => e.url), r.leftOut.unresolvable], [["https://b.example/2"], 1]);
  assert.equal(read(page, `${BASE}?q=${long}`).entries[0]?.url, U("1"));
});
