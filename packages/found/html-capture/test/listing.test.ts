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
  const { bytes, links: most } = pageBounds;
  assert.deepEqual(readListing({ text: " ".repeat(bytes.bound + 1), base: BASE }), {
    ok: false,
    code: "page_too_large",
    size: bytes.bound + 1,
    bound: bytes.bound,
    key: bytes.key,
  });
  const over = { ok: false, code: "too_many_links", size: most.bound + 1, bound: most.bound, key: most.key };
  for (const [open, one, close] of [
    ["<p>", "<a href=x>x</a>", ""],
    ["<urlset>", "<url><loc>x</loc></url>", "</urlset>"],
  ] as const) {
    assert.equal(read(open + one.repeat(most.bound) + close).entries.length, most.bound);
    assert.deepEqual(readListing({ text: open + one.repeat(most.bound + 1) + close, base: BASE }), over);
  }
  for (const text of ["", "no markup", `{"a": 1}`, `<?xml version="1.0"?><records><a href="x"/></records>`])
    assert.deepEqual(readListing({ text, base: BASE }), { ok: false, code: "not_a_listing" }, text);
  assert.deepEqual(links(`<?xml version="1.0"?><html><a href="x">X</a></html>`), [[U("x"), "X"]]);
  for (const base of ["nowhere", "ftp://a.example/"])
    assert.deepEqual(readListing({ text: "<p>", base }), { ok: false, code: "base_invalid" });
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("work stays in step with the listing, whatever it repeats", () => {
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
    ["<urlset>", "<!--"],
  ] as const) {
    const text = open + piece.repeat(Math.ceil(2_000_000 / piece.length));
    const t = process.cpuUsage();
    readListing({ text, base: BASE });
    const d = process.cpuUsage(t);
    assert.ok((d.user + d.system) / 1000 < 5000, `${open}${piece}`);
  }
});
