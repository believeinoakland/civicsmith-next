import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, served } from "./support/files.ts";
import { open, paragraphOf, read, spent, textsOf } from "./support/texts.ts";
import { statedOf } from "./support/unread.ts";
import { activeIn, base64, jpeg, lines, mixed, PDF, packed, png, prose, untold, uuencoded } from "./support/within.ts";
import { enc } from "./support/zip.ts";

const WINDOW = readBounds.reading.window_bytes.standard;

const words = (page: string): Promise<string[]> => textsOf(page, "html");
const shape = (units: readonly C.Unit[]) =>
  units.map((u) => [...paragraphOf(u), u.seq, u.kind, u.level, u.text, u.lead, u.words]);

/** A page with its content marked, and what stands in it between two of its paragraphs. */
const around = (inner: string): string => `<!DOCTYPE html><html><head><title>Site</title></head><body>
<main><h1>Notice 2026-118</h1><p>The council adopted the standard on 3 March 2025.</p>${inner}
<p>Repairs follow within 30 days.</p></main></body></html>`;
const [HEADING, FIRST, LAST] = [
  "Notice 2026-118",
  "The council adopted the standard on 3 March 2025.",
  "Repairs follow within 30 days.",
];
const among = (...inner: string[]): string[] => [HEADING, FIRST, ...inner, LAST];

/** Each piece of furniture is set aside from a page's content, and each of the others kept with these paragraphs. */
async function setsAside(furniture: readonly string[], kept: readonly (readonly [string, readonly string[]])[] = []) {
  for (const inner of furniture) assert.deepEqual(await words(around(inner)), among(), inner);
  for (const [inner, want] of kept) assert.deepEqual(await words(around(inner)), among(...want), inner);
}

// ---- paragraphs ----

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:ctbwte — A paragraph of a captured web page is an indexed unit and can be cited
test("a page's visible text is its paragraphs, headings told by their element and rows by their table", async () => {
  const page = `<html><head><title>No text</title></head><body><h1>Budget &amp; rules</h1>
    <p>First paragraph\n wraps, with <b>bold</b><i>er</i> words.<br>A line.</p><!-- <p>no</p> -->
    <div>Loose <p>inside</p> after</div><ul><li>One<li>Two</ul>
    <table><tr><th>Name</th><th>Amount</th></tr><tr><td><p>Fire</p></td> <td>12</td></tr></table>
    <h3><span>Sub</span></h3></body></html>`;
  const { units, totals, last } = await read(page, "html");
  assert.deepEqual(
    units.map((u) => [u.kind, u.level, u.text]),
    [
      ["heading", 1, "Budget & rules"],
      ["body", null, "First paragraph wraps, with bolder words. A line."],
      ["body", null, "Loose"],
      ["body", null, "inside"],
      ["body", null, "after"],
      ["body", null, "One"],
      ["body", null, "Two"],
      ["table-row", null, "Name\tAmount"],
      ["table-row", null, "Fire\t12"],
      ["heading", 3, "Sub"],
    ],
  );
  assert.deepEqual(
    units.map(paragraphOf),
    units.map((_, i) => [i, null]),
  );
  assert.deepEqual(
    units.map((u) => u.seq),
    units.map((_, i) => i),
  );
  assert.deepEqual([totals.paragraphs, totals.rows, totals.setAside, last.unread], [10, null, 0, []]);
  assert.equal(
    totals.words,
    units.reduce((n, u) => n + C.countWords(u.text), 0),
  );
});

test("two breaks in a row end a paragraph and one does not, and white space alone is no paragraph", async () => {
  assert.deepEqual(await words("<p>a<br>b<br> <br/>c</p><p>&nbsp;</p><p> </p><br><br><div>d</div>"), ["a b", "c", "d"]);
  assert.deepEqual(await words("<p>one</p>\n<p>two</p>\nthree\n\nfour"), ["one", "two", "three four"]);
  const { units, totals } = await read("<p>a</p><p>&#8203;</p><p>b</p>", "html");
  assert.deepEqual(
    units.map((u) => [u.seq, ...paragraphOf(u)]),
    [
      [0, 0, null],
      [1, 2, null],
    ],
  );
  assert.equal(totals.paragraphs, 3);
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a table's row is one paragraph, its cells told apart by a tab, an empty one keeping its place", async () => {
  const row = (...cells: string[]): string => `<tr>${cells.map((c) => `<td>${c}</td>\n`).join("")}</tr>`;
  const cases: [string, string[]][] = [
    [row("a", "", "c") + row("", "b", "&nbsp;"), ["a\t\tc", "\tb\t"]],
    [row("<p>first</p><p>second</p>", " <div>b</div> "), ["first second\tb"]],
    [row("<ul><li>one</li><li>two</li></ul>", "three"), ["one two\tthree"]],
    [row("", "") + row("a"), ["a"]],
    [row("a", `<table>${row("x")}${row("y")}</table>`), ["a\t", "x", "y"]],
  ];
  for (const [rows, want] of cases) assert.deepEqual(await words(`<table>${rows}</table>`), want, rows);
  assert.deepEqual(await words(`<table>${row("a", "b")}</table>after`), ["a\tb", "after"]);
});

test("references are read as their characters, and what is no character is left as written", async () => {
  const cases: [string, string][] = [
    ["&lt;b&gt; &quot;&#233;&#xE9;&eacute;&quot; &sect;&nbsp;5 &euro;1 &rarr;", '<b> "ééé" § 5 €1 →'],
    ["a&#10;b&#160;&#9;c", "a b c"],
    ["it&#146;s", "it’s"],
    ["&hearts; &alpha; &Omega; &sigmaf;&sigma;&Sigma; &frac13; &sub; &empty; &loz;", "♥ α Ω ςσΣ ⅓ ⊂ ∅ ◊"],
    [
      "&bogus; &amp &#0; &#xD800; &#1114112; a < b, 1<2 and <3",
      "&bogus; &amp &#0; &#xD800; &#1114112; a < b, 1<2 and <3",
    ],
  ];
  for (const [markup, want] of cases) assert.deepEqual(await words(`<p>${markup}</p>`), [want]);
});

test("a script, a style, a template, a comment and the head are no text, and template tokens are no passage", async () => {
  for (const none of [
    '<script>var s = "<p>no</p></div>"; if (a < b) {}</script  >',
    "<STYLE>p { color: red }</STYLE>",
    "<template><p>no</p></template>",
    "<!-- <p>no</p> > -- -->",
    "<![CDATA[ <p>no</p> ]]>",
    "<!ELEMENT x><?php echo ?>",
    "<p>{1}</p><p>##LOC[OK]##</p><p>{name}</p>",
  ])
    await setsAside([none]);
  await setsAside(
    [],
    [["<p>See #1 and {1, 2} and {two words} and [OK].</p>", ["See #1 and {1, 2} and {two words} and [OK]."]]],
  );
  // A head may be left open: it ends at the first thing it cannot hold.
  for (const head of [
    "<title>T</title><meta charset=utf-8></head>",
    "<title>T</title><!-- c -->\n<style>b{}</style>",
    "",
  ])
    assert.deepEqual(await words(`<html><head>${head}<p>Body</p>`), ["Body"], head);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("markup that never ends is stated: what a comment or a script swallows is no text, and a tag with no end is", async () => {
  const cases: [string, string[], textLost: boolean][] = [
    ["<p>kept</p><!-- open <p>gone</p>", ["kept"], true],
    ["<p>kept</p><script>var x; <p>gone</p>", ["kept"], true],
    ['<p>kept</p><a href="x>said</a> and the rest', ["kept", '<a href="x>said</a> and the rest'], false],
    ["<head><title>T", [], true],
  ];
  for (const [page, want, textLost] of cases) {
    const { units, last } = await read(page, "html");
    assert.deepEqual(
      units.map((u) => u.text),
      want,
      page,
    );
    assert.deepEqual(last.unread, [statedOf("markup-unterminated", { textLost })], page);
  }
});

/** What the last piece of a page says was not read, which its structure says too. */
async function unreadOf(page: string): Promise<readonly (readonly [code: string, count: number | null])[]> {
  const { last } = await read(page, "html");
  const structure = await (await open(page, "html")).structure();
  assert.ok(structure.ok);
  assert.deepEqual(structure.unread, last.unread);
  return last.unread.map((u) => [u.code, u.count]);
}

// canon:8ghvb1 — Undetermined is a first-class answer
test("a page's structure says what its last piece says was not read", async () => {
  assert.deepEqual(await unreadOf("<p>a</p>"), []);
  assert.deepEqual(await unreadOf("<p>a</p><!-- open"), [["markup-unterminated", null]]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a quote begins a value only as the first of one, and one anywhere else in a tag costs no words", async () => {
  const page =
    `<p>one</p><p><a href="x"">link</a> two</p><p title=it's>three</p><a href=/x?q="a>four</a><p>five</p"><p>six</p>` +
    `<p title = '>"'>seven</p><p a"b='>'>eight</p><!doctype "><p>last "so" they "said</p>`;
  const said = ["one", "link two", "three", "four", "five", "six", "seven", "eight", 'last "so" they "said'];
  assert.deepEqual(await words(page), said);
  // The same in a tag that a window ends in, before the quote and in the value after it.
  const long = `<div ${"a".repeat(WINDOW)}" b='>${"c".repeat(WINDOW)}'>two</div>`;
  assert.deepEqual(await words(`<p>one</p>${long}<p>three</p>`), ["one", "two", "three"]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a tag too long to be read whole is told by its first characters, and is counted", async () => {
  const long = `data-x="${"x".repeat(70_000)}"`;
  const banner = (attributes: string): string => `<p>a</p><div ${attributes}><p>Banner</p></div>`;
  assert.deepEqual(await words(banner(`class="usa-banner" ${long}`)), ["a"]);
  assert.deepEqual(await words(banner(`${long} class="usa-banner"`)), ["a", "Banner"]);
  assert.deepEqual(await unreadOf(banner(`${long} class="usa-banner"`)), [["tag-over-limit", 1]]);
  const longer = `<div data-x="${"x".repeat(WINDOW)}" class="usa-banner">b</div>`;
  assert.deepEqual(await unreadOf(`${longer}<p>c</p>`), [["tag-over-limit", 1]]);
  // What its last attributes say may only have set it aside, and its words are all given.
  const { last } = await read(banner(`${long} class="usa-banner"`), "html");
  assert.deepEqual(
    last.unread.map((u) => u.textLost),
    [false],
  );
  // A picture written in its tag holds nothing that could be told wrong.
  assert.deepEqual(await unreadOf(`<p>a</p><img ${long}>`), []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a tag too long to be read whole leaves unsaid of its element costs no words, or is said to", async () => {
  const long = `data-x="${"x".repeat(70_000)}"`;
  const lost = async (page: string): Promise<readonly boolean[]> =>
    (await read(page, "html")).last.unread.filter((u) => u.code === "tag-over-limit").map((u) => u.textLost);
  // It may be the page's main content, though its class names furniture; and it marks none where it may be a menu.
  for (const page of [
    `<main><p>a</p><div class="sidebar" ${long} role="main"><p>Kept</p></div></main>`,
    `<p>a</p><div class="sidebar">Kept</div><div ${long} role="navigation"><div role="main"></div></div>`,
  ]) {
    assert.deepEqual(await words(page), ["a", "Kept"]);
    assert.deepEqual(await lost(page), [false]);
  }
  // A menu in a list's block would make it no list.
  const listed = `<div><ul><li><a href="/1">One</a></li></ul><div ${long} role="navigation"><button>Go</button></div></div>`;
  assert.ok((await words(`<p>a</p>${listed}`)).includes("One"));
  // The article may be a menu's, and the page's words those outside it.
  const menu = `<div ${long} role="navigation"><p>b</p><article>Card</article></div>`;
  assert.deepEqual(await words(`<p>a</p>${menu}`), ["Card"]);
  assert.deepEqual(await lost(`<p>a</p>${menu}`), [true]);
  assert.deepEqual(await lost(`${menu}<p>a</p>`), [true]);
  assert.deepEqual(await lost(`<nav>a</nav>${menu}`), [false]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a picture whose bytes stand past what is read of a long tag is said to be unread", async () => {
  const pixel = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
  // Within the characters a tag is read by, across their end, and across the ends of the windows a page is read in.
  for (const size of [70_000, readBounds.reading.page_tag.standard - 30, WINDOW - 30, 2 * WINDOW - 30])
    for (const [src, want] of [
      ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABk", ["picture-unread"]],
      [pixel, []],
      ["a.png", []],
    ] as const) {
      const { last } = await read(`<p>a<img alt="${"x".repeat(size)}" src="${src}"></p>`, "html");
      assert.deepEqual(
        last.unread.map((u) => u.code),
        want,
        `${size} ${src}`,
      );
    }
});

test("text a page hides is read as the rest, and not marked", async () => {
  const { units } = await read("<p hidden>a</p><p style='display:none'>b</p><p aria-hidden=true>c</p>", "html");
  assert.deepEqual(
    units.map((u) => [u.text, u.kind, u.hidden]),
    [
      ["a", "body", false],
      ["b", "body", false],
      ["c", "body", false],
    ],
  );
});

// ---- the title ----

test("a page's title is its title element, else its first heading that shows something, else none", async () => {
  const cases: [string, string | null][] = [
    ["<html><head><title>Housing notice</title></head><body><h1>Other</h1></body></html>", "Housing notice"],
    ["<body><h3>Third</h3><h1>First level</h1></body>", "Third"],
    ["<p>Words only</p>", null],
    ["<TITLE lang=en>\n Budget &amp;  <b>Rules</b>\n &lt;2026&gt; </TITLE>", "Budget & Rules <2026>"],
    [`<title>${"é".repeat(300)}</title>`, "é".repeat(200)],
    ["<title> \n </title><h1><img src=x></h1><h2>Heading</h2>", "Heading"],
    ["<head><title/><title>Second</title></head>", "Second"],
    ["<title>never closed <p>words", null],
    ['<script>var s = "<title>Fake</title>";</script><h2>Real</h2>', "Real"],
    ["<!-- <title>Fake</title> --><template><h1>Fake</h1></template><p>x</p>", null],
  ];
  for (const [page, title] of cases) assert.equal((await open(page, "html")).head.title, title, page);
});

test("a page's head gives its markup and encoding, and its structure counts paragraphs and leaves the rest unsaid", async () => {
  const page = '<meta charset="windows-1252"><p>Caf\u00e9</p>';
  const doc = await open(new Uint8Array(Buffer.from(page, "latin1")), "html");
  assert.equal(doc.head.head, page);
  assert.deepEqual(doc.head.encoding, { encoding: "windows-1252", assumed: false, replaced: 0, disagree: [] });
  const structure = await doc.structure();
  assert.ok(structure.ok);
  assert.deepEqual([structure.facts.container, structure.facts.paragraphs], ["web-page", 1]);
  const { links, images, tables, active } = structure;
  assert.deepEqual([links, images, tables, active], [[], null, null, []]);
  assert.deepEqual(await C.openDocument(enc('<meta charset="shift_jis"><p>x</p>'), "html"), {
    ok: false,
    code: "encoding-unsupported",
    detail: "shift_jis",
  });
});

// ---- content and furniture ----

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("a page is read in its main, else in its articles, else whole without its landmarks", async () => {
  const cases: [string, string[]][] = [
    [
      "<p>Before.</p><article>Out.</article><main><p>Main.</p><article>In.</article></main><p>After.</p>",
      ["Main.", "In."],
    ],
    [
      "<p>No.</p><article><p>First.</p></article><div>No.</div><article>Second.</article><p>No.</p>",
      ["First.", "Second."],
    ],
    ["<main><p>One.</p><main><p>Nested.</p></main></main><MAIN>Two.</MAIN>", ["One.", "Nested.", "Two."]],
    ["<header>No.</header><p>Body.</p><footer>No.</footer><aside>No.</aside>", ["Body."]],
    ...["banner", "contentinfo", "complementary", "Search"].map((role): [string, string[]] => [
      `<div role="${role}"><div>No.</div></div><p>Body.</p>`,
      ["Body."],
    ]),
    [
      "<article><header><h1>Kept</h1></header><aside>Aside.</aside><footer>Signed.</footer></article>",
      ["Kept", "Aside.", "Signed."],
    ],
    // An element with no end is not guessed at, and a role alone does not narrow the page.
    ["<p>Before.</p><main>Never closed<p>After.</p>", ["Before.", "Never closed", "After."]],
    ["<p>Before.</p><main/><p>After.</p>", ["Before.", "After."]],
    ['<p>Before.</p><div role="main">Role.</div><p>After.</p>', ["Before.", "Role.", "After."]],
  ];
  for (const [page, want] of cases) assert.deepEqual(await words(page), want, page);
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("navigation and links past it go, wherever they stand, with all they hold", async () => {
  await setsAside(
    [
      "<nav><p>Menu one</p><nav>Inner</nav><p>Menu two</p></nav>",
      "<div ROLE='Navigation'><div>A</div><div>B</div></div>",
      '<a href="#main">Skip to content</a>',
      "<p>Skip to main content</p>",
      "<span>Skip ahead to the results</span>",
      "<h2>Exiting <b>nps</b>.gov</h2>",
      "<p>You are now leaving the County website.</p>",
      "<div>You are about to leave the Department of Justice website.</div>",
      "<p>Leaving this public website.</p>",
    ],
    [
      ["<nav>Menu never closed<p>After.</p>", ["Menu never closed", "After."]],
      ['<p>Go <a href="#top">Back to top</a> now.</p>', ["Go Back to top now."]],
      ['<p>Go <a href="/page">Skip to content</a> now.</p>', ["Go Skip to content now."]],
      [
        "<p>Exiting the lease early requires notice, and a tenant leaving the unit must return the keys.</p>",
        ["Exiting the lease early requires notice, and a tenant leaving the unit must return the keys."],
      ],
    ],
  );
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("a dialog, a government's banner, a consent notice and a share bar go by their role, class or id", async () => {
  await setsAside(
    [
      '<div role="dialog"><p>Exiting example.gov</p><button>Cancel</button></div>',
      '<div role="alertdialog"><p>Session words.</p></div>',
      '<section aria-modal="true"><p>Sign up words.</p></section>',
      "<dialog open><p>Dialog words.</p></dialog>",
      '<section class="usa-banner"><p>Official websites use .gov</p></section>',
      '<div id="cookie-banner"><p>We use cookies here.</p></div>',
      '<div class="site gdpr_notice"><p>Consent words.</p></div>',
      '<div class="modal fade" id="m"><p>Modal words.</p></div>',
      '<div class="page-sharing"><p>Sharing words.</p></div>',
      '<ul class="social-links"><li>Social words.</li></ul>',
      '<div class="addthis_toolbox"><p>Toolbox words.</p></div>',
      // An attribute may follow another's mark or a slash with nothing between, as pages are written short.
      '<div id="x"class="modal"><p>Modal words.</p></div>',
      "<div title='x'id=cookie-banner><p>We use cookies here.</p></div>",
      "<div/role=navigation><p>Menu words.</p></div>",
      '<section id="x"aria-modal="true"><p>Sign up words.</p></section>',
    ],
    [
      ['<div aria-modal="false"><p>Not modal.</p></div>', ["Not modal."]],
      ['<div id="content" class="shared-notes">Shared.</div>', ["Shared."]],
      ['<div title="a class=modal role=dialog" =role=dialog>Titled.</div>', ["Titled."]],
      ['<div class="notice">Cookies are a kind of biscuit.</div>', ["Cookies are a kind of biscuit."]],
    ],
  );
  assert.deepEqual(await words('<p>Words.</p><span class="social-impact">Impact.</span>'), ["Words.", "Impact."]);
  assert.deepEqual(await words('<body class="cookie-policy modal-open"><p>Kept.</p></body>'), ["Kept."]);
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("a block of nothing but controls or links goes, and a list or a table of links is content", async () => {
  await setsAside(
    [
      "<div><button>Cancel</button><button>Close</button></div>",
      '<form><label>Search</label><input name="q"><button>Go</button></form>',
      "<p><select><option>One</option><option>Two</option></select></p>",
      '<div><a href="/a">Facebook</a> <a href="/b">Twitter</a></div>',
      '<div><div><a href="/a">Deep link</a></div></div>',
    ],
    [
      ['<div><ul><li><a href="/a">Minutes</a></li><li><a href="/b">Agendas</a></ul></div>', ["Minutes", "Agendas"]],
      ['<div><table><tr><td><a href="/a">A</a></td><td><a href="/b">B</a></td></tr></table></div>', ["A\tB"]],
      ['<p>Read the <a href="/r">report</a> now.</p>', ["Read the report now."]],
      ['<div><a href="/r"><h3>A card</h3><p>Its words</p></a></div>', ["A card", "Its words"]],
      ['<h2><a href="/s">A heading that links</a></h2>', ["A heading that links"]],
    ],
  );
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("beside marked content, a block named as furniture goes unless it holds a sentence", async () => {
  const prose = "Our offices are closed on holidays, so please call ahead.";
  await setsAside(
    [
      '<div class="ParkFooter"><h2>Park footer</h2><p>PO Box 129</p></div>',
      '<div id="contact-info"><h3>Contact Info</h3></div>',
      '<div class="breadcrumb"><span>Home</span><span>Parks</span></div>',
      `<div class="CarouselGallery"><h2>${prose}</h2></div>`,
    ],
    [
      [`<div class="footer-note"><p>${prose}</p></div>`, [prose]],
      [
        `<div class="sidebar"><h3>Heading</h3><p>Our offices <b>are</b> closed.</p></div>`,
        ["Heading", "Our offices are closed."],
      ],
      ['<div class="researcher"><h3>Kept</h3></div>', ["Kept"]],
    ],
  );
  const footer = '<div class="page-footer"><h3>Contact Info</h3></div>';
  assert.deepEqual(await words(`<div role="main"><p>Words.</p></div>${footer}`), ["Words."]);
  assert.deepEqual(await words(`<p>Words.</p>${footer}`), ["Words.", "Contact Info"]);
});

test("the words set aside are counted, and a page of furniture alone has no unit", async () => {
  const { units, totals } = await read(
    "<head><title>Not counted</title></head><nav>Home <b>and</b> more</nav><script>no words</script><main>Two words</main><footer>Contact</footer>",
    "html",
  );
  assert.deepEqual(
    units.map((u) => u.text),
    ["Two words"],
  );
  assert.deepEqual([totals.words, totals.setAside], [2, 4]);
  const only = await read("<nav>Only a menu</nav><p>{1}</p>", "html");
  assert.deepEqual([only.units, only.totals.paragraphs, only.totals.setAside], [[], 0, 3]);
});

type Saved = Readonly<Record<string, { readonly title: string; readonly paragraphs: readonly string[] }>>;
const page = (name: string): string => readFileSync(new URL(`./support/pages/${name}`, import.meta.url), "utf8");

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
test("four public bodies' pages have the paragraphs, by number, that citations already made of them name", async () => {
  const saved = JSON.parse(page("paragraphs.json")) as Saved;
  assert.equal(Object.keys(saved).length, 4);
  for (const [name, { title, paragraphs }] of Object.entries(saved)) {
    const markup = page(`${name}.txt`);
    const { units } = await read(markup, "html");
    assert.deepEqual(
      units.map((u) => u.text),
      paragraphs,
      name,
    );
    assert.deepEqual(
      units.map(paragraphOf),
      paragraphs.map((_, i) => [i, null]),
      name,
    );
    assert.equal((await open(markup, "html")).head.title, title);
  }
});

// ---- pieces and windows ----

async function sameInPieces(bytes: Uint8Array, budgets: readonly C.PieceBudget[]) {
  const whole = await read(bytes, "html");
  for (const budget of budgets)
    for (const again of [false, true]) {
      const pieces = await read(served(bytes), "html", { budget, again });
      assert.ok(pieces.pieces.length > 1);
      assert.deepEqual(shape(pieces.units), shape(whole.units));
      assert.deepEqual([pieces.totals, pieces.last.unread], [whole.totals, whole.last.unread]);
      const through = pieces.pieces.map((p) => p.through);
      assert.deepEqual(
        [...through].sort((a, b) => a - b),
        through,
      );
    }
  return whole;
}

test("the pieces of a page are its one reading, begun anywhere, the page opened again or kept", async () => {
  const pages = [
    `<nav>No</nav><table><tr><td>a</td><td>b<br><br>c</td><td>d</td></tr></table><h2>One<br><br>Two</h2>x<br><br>y
     <main/><div role=dialog>No<br><br>no</div><p>Last {1} words <!-- c`,
    "<p>Before</p><article><h1>A</h1>one</article><head><title>late</title></head><p>No</p><article>two<p>three</article><a b='",
    page("justice-gov-home.txt"),
  ];
  for (const markup of pages) await sameInPieces(enc(markup), [{ units: 1 }, { units: 3 }]);
});

/** Fills a page up to just before a window's end, so that what follows stands across it. */
const upTo = (before: string, after: number): string =>
  `${before}<!--${"-".repeat(WINDOW - before.length - 7 - after)}-->`;

test("what stands across a window's end is read as it is anywhere else", async () => {
  const inner =
    '<nav class="a>b">Menu</nav><p>Caf\u00e9 &amp; d\u00e9j\u00e0 vu 😀.</p><!-- c --><script>x</script ><div id=share>No</div><table><tr><td>a<td>b</table>';
  const want = ["Before.", "Caf\u00e9 & d\u00e9j\u00e0 vu 😀.", "a\tb", "After."];
  for (let after = 0; after <= enc(inner).length; after += 3)
    assert.deepEqual(
      await words(`${upTo("<main><p>Before.</p>", after)}${inner}<p>After.</p></main>`),
      want,
      `${after}`,
    );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a text with no white space at a window's end is cut in no reference and no template token", async () => {
  const cases: [string, string][] = [
    ["&quot;k&quot;:&quot;v&quot;,", '"k":"v",'],
    ["a&nbsp;b", "a b"],
    ["a{name}b", "a b"],
    ["a##LOC[two words]##b", "a b"],
    ["a##LOC[x]####LOC[y]##b", "a b"],
  ];
  for (const [markup, want] of cases)
    for (let into = 1; into <= markup.length; into += 3) {
      const before = "x".repeat(WINDOW - "<pre>".length - into);
      for (const page of [`<pre>${before}${markup}yz</pre>`, `<a b='</a>${before.slice(5)}${markup}yz`]) {
        const { units } = await read(page, "html");
        const text = units.map((u) => u.text).join("");
        assert.ok(text.endsWith(`x${want}yz`), `${markup} ${into}: ${text.slice(-40)}`);
      }
    }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("an end tag is found wherever a window ends in it, whatever white space it holds", async () => {
  const cases: [string, string][] = [
    ["</script", ">"],
    [`</script${" ".repeat(3000)}`, ">"],
    [`</script${" ".repeat(2 * WINDOW)}`, ">"],
    [`</scriptx${" ".repeat(3000)}</script`, "\n>"],
    [`</script${" ".repeat(3000)}`, "x </script>"],
  ];
  for (const [end, rest] of cases)
    for (const seen of [1, 5, 8, 9, 2000]) {
      const script = `<script>${"x".repeat(WINDOW - "<script>".length - seen)}${end}${rest}`;
      const { units, last } = await read(`<p>a</p>${script}<p>b</p>`, "html");
      assert.deepEqual([units.map((u) => u.text), last.unread], [["a", "b"], []], `${end.trim()} ${seen}`);
    }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a page of any shape is read whole: long text, long tags, long comments and scripts", async () => {
  const long = Array.from({ length: 260_000 }, (_, i) => `mot é${i}`).join(" ");
  const data = `<img src="data:image/png;base64,${"iVBOR".repeat(300_000)}">`;
  const script = `<script>${"var a = '<p>no</p>';".repeat(80_000)}</script>`;
  const markup = `<p>First.</p>${data}${script}<!--${"x ".repeat(WINDOW)}--><p>${long}</p><p>Last.</p>`;
  const { units } = await sameInPieces(enc(markup), [{ units: 5 }]);
  assert.deepEqual([units[0]?.text, units.at(-1)?.text], ["First.", "Last."]);
  const runs = units.slice(1, -1);
  assert.equal(runs.map((u) => u.text).join(""), long);
  assert.deepEqual(
    runs.map(paragraphOf),
    runs.map((_, i) => [1, i]),
  );
  assert.deepEqual(
    runs.map((u) => u.lead),
    C.textRuns(long).map((r) => r.lead),
  );
});

test("a page's content is told by the whole of it, and an encoding by its first character beyond ASCII", async () => {
  const menu = `<div>${"Menu words here.<br>".repeat(60_000)}</div>`;
  const bytes = cat(`<h1>Head</h1>${menu}<main><p>Caf`, [0xe9], "</p></main>");
  const { units, totals } = await read(served(bytes), "html");
  assert.deepEqual(
    units.map((u) => u.text),
    ["Café"],
  );
  assert.deepEqual(totals.encoding, { encoding: "windows-1252", assumed: true, replaced: 0, disagree: [] });
  assert.equal(totals.setAside, 180_001);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a large page is read in windows and not over and over, and one of too many tags to judge is read whole", async () => {
  const row = "<p>A paragraph of words, with <b>bold</b> ones in it.</p>\n";
  const bytes = enc(`<nav>Menu</nav>${row.repeat(80_000)}`);
  const source = served(bytes);
  const { units } = await read(source, "html");
  assert.equal(units.length, 80_000);
  assert.ok(Math.max(...source.asked.map(([, n]) => n)) <= WINDOW);
  const pulled = source.asked.reduce((n, [, length]) => n + length, 0);
  assert.ok(pulled <= 2.5 * bytes.length, `${pulled} of ${bytes.length}`);
  const tags = readBounds.reading.page_tokens.standard / 2;
  const { units: all, last } = await read(`<nav>Menu</nav><p>${"<i>".repeat(tags)}x${"</i>".repeat(tags)}</p>`, "html");
  assert.deepEqual(
    all.map((u) => u.text),
    ["Menu", "x"],
  );
  assert.deepEqual(last.unread, [statedOf("furniture-kept", { textLost: false })]);
});

test("a hostile page costs its size: elements nested deep, never closed, or closed out of order", async () => {
  const many = 200_000;
  const cases: [string, string[]][] = [
    [`${"<div>".repeat(many)}deep words${"</div>".repeat(many)}`, ["deep words"]],
    [`<main>${'<div class="footer">'.repeat(many)}x${"</div>".repeat(many)}</main>`, []],
    [
      `${"<p>Skip to it".repeat(3)}${"<div>".repeat(many)}Skip to it${"</div>".repeat(many)}`,
      Array(3).fill("Skip to it"),
    ],
    [`${"<b><i>".repeat(many)}x${"</b></i>".repeat(many)}`, ["x"]],
    [`words${"<div title='".repeat(many)}`, [`words${"<div title='".repeat(many)}`]],
    [`words${"&#".repeat(many)}`, [`words${"&#".repeat(many)}`]],
  ];
  for (const [markup, want] of cases) assert.equal((await words(markup)).join(""), want.join(""), markup.slice(0, 40));
});

test("a paragraph of many parts, and template tokens never ended, cost no more than their size", async () => {
  // Each beside a page of as many bytes that asks for no such care. To go over the text so far at each part took
  // fifty times as long and more.
  const cases: [string, string][] = [
    ["x<br>".repeat(160_000), "x<hr>".repeat(160_000)],
    ["<span>word</span> ".repeat(100_000), "<span>word</span>,".repeat(100_000)],
    ["##LOC[".repeat(40_000), "##LOX[".repeat(40_000)],
    [`${"##LOC[".repeat(40_000)}]`, `${"##LOX[".repeat(40_000)}]`],
  ];
  for (const [markup, plain] of cases) {
    const least = await spent(() => words(`<p>${plain}</p>`));
    const took = await spent(() => words(`<p>${markup}</p>`));
    assert.ok(took < 10 * least + 500_000, `${markup.slice(0, 20)}: ${took} beside ${least}`);
  }
});

test("the host has its turn while a page is judged, and not only between its windows", async () => {
  const tags = 262_144;
  const page = `<p>${"<b>".repeat(tags / 2)}x${"</b>".repeat(tags / 2)}</p>`;
  assert.ok(page.length <= WINDOW);
  let turns = 0;
  const doc = await open(page, "html", { yieldNow: () => turns++ });
  const windows = turns + 4;
  assert.ok((await doc.units(null)).ok);
  // Each of three pairings goes over every tag, with a turn each 65,536.
  assert.ok(turns >= windows + (3 * tags) / 65_536, `${turns}`);
});

test("a page whose bytes are lost is unreadable, and is read when they are given again", async () => {
  const bytes = enc(`<main>${"<p>A paragraph of words.</p>".repeat(60_000)}</main>`);
  let lost = true;
  const source = {
    size: bytes.length,
    read: async (at: number, n: number): Promise<Uint8Array> => {
      if (lost && at > 0) throw new Error("lost");
      return bytes.slice(at, at + n);
    },
  };
  const refused = { ok: false, code: "source-unreadable", detail: null };
  const doc = await open(source, "html");
  assert.deepEqual(await doc.units(null), refused);
  assert.deepEqual(await doc.structure(), refused);
  lost = false;
  const piece = await doc.units(null);
  assert.ok(piece.ok && piece.units.length > 0 && piece.next !== null);
  assert.deepEqual(await doc.units("x" as C.UnitsCursor), { ok: false, code: "cursor-differs", detail: null });
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a picture whose bytes stand in the page is said to be unread, once and at its paragraph, however the page is cut", async () => {
  const picture = '<img alt="Map" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABk">';
  const unread = (at: C.Unread["at"], count: number | null): C.Unread => statedOf("picture-unread", { at, count });
  const para = (n: number): C.Unread["at"] => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
  const page =
    `<nav><ul><li><a href="/">Home</a> <a href="/b">B</a>${picture}</li></ul></nav><main>` +
    `<p>${picture}</p><p>${picture}</p><p>one ${picture} and ${picture}</p><p>two</p><p>${picture}</p>` +
    `<p>three <span role="navigation">${picture}</span></p><p style="background: url(data:image/svg+xml,%3Csvg%3E)">four</p>` +
    // An image served beside the page is a document of its own; one of a single pixel shows nothing.
    '<p>five<img src="a.png"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></p>' +
    '<p>six<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-src="data:image/jpeg;base64,/9j/"></p></main>';
  const whole = await read(page, "html");
  const want = [
    unread(null, 3),
    unread(para(0), 2),
    unread(null, 1),
    unread(null, 1),
    unread(null, 1),
    unread(para(5), null),
  ];
  assert.deepEqual(whole.last.unread, want);
  const structure = await (await open(page, "html")).structure();
  assert.deepEqual(structure.ok && structure.unread, want);
  for (const again of [false, true]) {
    const cut = await read(page, "html", { budget: { units: 1 }, again });
    assert.deepEqual(
      cut.pieces.flatMap((p) => p.unread),
      want,
    );
    assert.deepEqual(cut.pieces[0]?.unread, want.slice(0, 2));
  }
});

// ---- links ----

/** A link by its partition, its address or place, the number of its paragraph, and of the one it is after. */
const linked = (link: C.DocumentLink): readonly [string, string | null, number | null, number?] => {
  const to = "url" in link ? link.url : "name" in link ? link.name : link.target;
  const { from, after } = link;
  const at = from?.kind === "doc-para" ? from.para : null;
  return after?.kind === "doc-para" ? [link.partition, to, at, after.para] : [link.partition, to, at];
};
async function linksOf(markup: string) {
  const structure = await (await open(markup, "html")).structure();
  assert.ok(structure.ok && structure.links !== null);
  return structure.links.map(linked);
}

// canon:ggpyge — Every format entry answers the same questions
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
test("each link of a page is at the paragraph its words stand in, and one in no paragraph is after the last before it", async () => {
  const icon = '<img src="pdf.png" alt="PDF">';
  const page = `<nav><a href="/">Home</a></nav><main><h1>Agenda</h1>
    <ul><li>1. Budget <a href="budget.pdf">report</a>, <A HREF='budget.pdf'>again</A></li>
    <li><a href="two.pdf">${icon}</a> 2. Zoning</li></ul>
    <p><a href="alone.pdf">${icon}</a></p>
    <table><tr><td>3</td><td><p>Parks</p><p>See <a href=three.pdf>map</a></p></td></tr></table>
    <p>&#8203;</p><p><a href="set-aside.pdf">Staff report</a></p>
    <a href="card"><h3>A card</h3><p>Its words</p></a>
    <p>Before <a href=later>${icon}</p><p>Later</a> on</p>
    <p>Never <a href=one>closed <a href=two>${icon}</p><p><a name=here>A named</a> place</p>
    <p>A map <map><area href="ward1"></map></p></main>`;
  assert.deepEqual(await linksOf(page), [
    ["deferred", "/", null],
    ["deferred", "budget.pdf", 1],
    ["deferred", "budget.pdf", 1],
    ["deferred", "two.pdf", 2],
    ["deferred", "alone.pdf", null, 2],
    ["deferred", "three.pdf", 3],
    ["deferred", "set-aside.pdf", null, 3],
    ["deferred", "card", 5],
    ["deferred", "later", 8],
    ["deferred", "one", 9],
    ["deferred", "two", 9],
    ["deferred", "ward1", 11],
  ]);
});

test("a link never closed ends with the cell or the button it stands in, and not with one it holds", async () => {
  const [icon, row] = ['<img src="pdf.png">', (cells: string): string => `<tr>${cells}</tr>`];
  const page = `<main><table>${row(`<td>Item 4 <a href="four.pdf">${icon}</td>`)}${row("<td>Item 5</td>")}
    ${row(`<td>Item 6<td><a href="six.pdf">${icon}`)}<tr><td>Item 7<td><a href="seven.pdf">${icon}</table><p>After</p>
    <p>Pressed <button><a href="pressed">${icon}</button></p><p>Next</p>
    <a href="card"><button>${icon}</button><table><tr><td>${icon}</td></tr><tr><td>Its words</td></tr></table></a></main>`;
  assert.deepEqual(await linksOf(page), [
    ["deferred", "four.pdf", 0],
    ["deferred", "six.pdf", 2],
    ["deferred", "seven.pdf", 3],
    ["deferred", "pressed", 5],
    ["deferred", "card", 7],
  ]);
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("a link's address is as its page gives it, read from no other attribute, and put in its partition", async () => {
  const long = "x".repeat(readBounds.reading.page_tag.standard);
  const cases: [string, [string, string] | null][] = [
    ['href="https://a.gov/?a=1&amp;b=2&copy=3"', ["deferred", "https://a.gov/?a=1&b=2&copy=3"]],
    ['href=" /a b.pdf\n"', ["deferred", "/a b.pdf"]],
    ["href=/a/b/", ["deferred", "/a/b/"]],
    ["title=' href=\"no\"' data-href=no href = yes href=late", ["deferred", "yes"]],
    ['href="#item-2"', ["anchor", "item-2"]],
    ["href", ["anchor", ""]],
    ['href="mailto:clerk@a.gov"', ["refused", "mailto:clerk@a.gov"]],
    ['href="java&#115cript&colon;go()"', ["refused", "javascript:go()"]],
    ['href="a&lowbar;b&commat;c&percnt;20&lpar;1&rpar;"', ["deferred", "a_b@c%20(1)"]],
    ['href="a?b&amp"', ["deferred", "a?b&"]],
    ['href="a?b&amp=1&ampc&eacute/&notin&hyphen;"', ["deferred", "a?b&amp=1&ampcé/&notin&hyphen;"]],
    [`title="${long}" href="x"`, null],
    [`href="${long}"`, null],
    [`href="x" title="${long}"`, ["deferred", "x"]],
  ];
  for (const [attributes, want] of cases) {
    const page = `<p>See <a ${attributes}>words</a></p>`;
    assert.deepEqual(await linksOf(page), want === null ? [] : [[...want, 0]], attributes.slice(0, 60));
    if (want === null) assert.deepEqual(await unreadOf(page), [["tag-over-limit", 1]]);
  }
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a page of more links than are held at once gives each once, at its paragraph, whatever a stretch ends in", async () => {
  // What is held at once is 125,000 links: the first stretch ends inside the long paragraph, and so does the second.
  const [ITEMS, WITHIN] = [100_000, 160_000];
  const link = (n: number): string => `<a href=${n}>x</a> `;
  const picture = '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABk">';
  const each = (from: number, count: number, one: (n: number) => string): string =>
    Array.from({ length: count }, (_, k) => one(from + k)).join("");
  const page =
    `<p>Pictured ${picture}</p>${each(0, ITEMS, (n) => `<li>${link(n)}`)}<p>Many ${each(ITEMS, WITHIN, link)}${picture}</p>` +
    `<p>Last ${link(ITEMS + WITHIN)}</p>`;
  let doc = await open(page, "html");
  let next = 0;
  let pieces = 0;
  const unread: C.Unread[] = [];
  for (let cursor: C.StructureCursor | null = null; ; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    assert.ok(piece.ok);
    for (const one of piece.lists.links) {
      const para = next < ITEMS ? next + 1 : next < ITEMS + WITHIN ? ITEMS + 1 : ITEMS + 2;
      const [, to, at] = linked(one);
      if (to !== `${next}` || at !== para) assert.fail(`${to} at ${at}, not ${next} at ${para}`);
      next++;
    }
    unread.push(...piece.lists.unread);
    // Now and then the page is opened again, which gives the same.
    if (++pieces % 20 === 0) doc = await open(page, "html");
    if (piece.end !== null) {
      assert.equal(piece.end.facts.paragraphs, ITEMS + 3);
      assert.deepEqual(piece.end.unestablished, ["tables", "images"]);
      break;
    }
    cursor = piece.next;
  }
  assert.equal(next, ITEMS + WITHIN + 1);
  assert.deepEqual(
    unread.map((u) => [u.code, u.at?.kind === "doc-para" ? u.at.para : null]),
    [
      ["picture-unread", 0],
      ["picture-unread", ITEMS + 1],
    ],
  );
});

test("pictures in paragraphs that show nothing are counted once each where a stretch of links ends among them", async () => {
  // What is held at once is 125,000 links.
  const [BEFORE, PICTURED] = [124_990, 40];
  const picture = '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABk">';
  const page = `<p>${"<a href=n>x</a> ".repeat(BEFORE)}</p><ul>${`<li><a href=p>${picture}</a>`.repeat(PICTURED)}</ul><p>End</p>`;
  const doc = await open(page, "html");
  let [links, pictures] = [0, 0];
  for (let cursor: C.StructureCursor | null = null; ; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    assert.ok(piece.ok);
    links += piece.lists.links.length;
    for (const { count } of piece.lists.unread) pictures += count ?? 1;
    if (piece.next === null) break;
    cursor = piece.next;
  }
  assert.deepEqual([links, pictures], [BEFORE + PICTURED, PICTURED]);
});

// ---- files within a page ----

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:8ghvb1 — Undetermined is a first-class answer
test("a file that a page holds in its own markup is told where it stands, whatever holds it and however it is written", async () => {
  const address = `data:application/pdf;base64,${PDF}`;
  const cases: [string, string][] = [
    [`<iframe src='data:application/pdf;name="a b.pdf";base64,${PDF}'></iframe>`, "iframe"],
    [`<object data=${address}></object>`, "object"],
    [`<embed src="d&#97;ta&colon;application&#x2F;pdf;base64,${PDF}">`, "embed"],
    [`<iframe src="da\nta:text/html,%3Cp%3E${prose(400)}"></iframe>`, "iframe"],
    [`<form action='data:text/plain,${prose(1100)}'></form>`, "form"],
    [`<style>p{background:url(${address})}</style>`, "style"],
    [`<p style="background:url(&quot;${address}&quot;)"></p>`, "p"],
    [`<!-- ${address} -->`, "p"],
    [`<input type="hidden" value="${PDF}">`, "input"],
    [`<iframe srcdoc="<p>${prose(400)}</p>"></iframe>`, "iframe"],
    // One attribute may follow another's mark with nothing between, as pages are written short.
    [`<iframe class="x"srcdoc="<h1>${prose(400)}">`, "iframe"],
    [`<iframe/srcdoc='${prose(400)}'>`, "iframe"],
    // What nothing tells is told as that, and words are, however they are written.
    [`<input type="hidden" value="${base64(prose(7000))}">`, "input"],
    [`<input type="hidden" value="${encodeURIComponent(`<p>${prose(9000)}`)}">`, "input"],
    [`<input type="hidden" value="${escape(Buffer.from(packed(900)).toString("latin1"))}">`, "input"],
    [`<link href="data:text/css;base64,${base64(`p{background:url(${address})}`)}">`, "link"],
    [`<b data-x="//# sourceMappingURL=${address}">`, "b"],
    // Letters that a font or a sound begins with begin a text too.
    ...["true and correct: ", "OTTO said so: ", "ID3, a tag. ", "RIFF, a form. "].map((opens): [string, string] => [
      `<object data="data:text/plain;base64,${base64(opens + prose(2000))}">`,
      "object",
    ]),
    [`<iframe srcdoc="&lt;embed src=&quot;${address}&quot;>"></iframe>`, "iframe"],
    [`<img src="data:image/png;base64,${png(1240, 1754, 20_000)}">`, "img"],
    // A page of one bit a point is small, and a camera's sides stand after what it wrote of itself.
    [`<img src="data:image/png;base64,${png(850, 1100, 2858)}">`, "img"],
    [`<img src="data:image/jpeg;base64,${jpeg(1240, 1754, 60_000)}">`, "img"],
    [`<img src="data:image/tiff;base64,${base64(`II*\0${"\0".repeat(400)}`)}">`, "img"],
    [`<img src="data:image/png;base64,${PDF}">`, "img"],
    // A browser drops an address's empty lines.
    [`<embed src="data:application/pdf;base64,${lines(PDF, 60).replaceAll("\n", "\n\n")}">`, "embed"],
    [`<img src="data:image/png;base64,${lines(png(1240, 1754, 6000)).replaceAll("\n", "\n\n")}">`, "img"],
    // One within another that is told is told with it.
    [`<iframe src="data:text/html,${prose(400)}<embed src='${address}'>"></iframe>`, "iframe"],
    [`<img src="data:image/svg+xml,%3Csvg%3E${"%20".repeat(17_000)}">`, "img"],
  ];
  for (const [held, holder] of cases)
    assert.deepEqual(await activeIn(`<p>One</p><p>Two</p>${held}`, "html"), [`embedded-file ¶2 (${holder})`], held);
  for (const [held, holder] of [
    [`<b data-x="${untold(9000)}">`, "b"],
    [`<style>@font-face{src:url(data:font/woff2;base64,${untold(9000)})}</style>`, "style"],
    [`<audio src="data:audio/mpeg;base64,${untold(9000)}">`, "audio"],
  ])
    assert.deepEqual(await activeIn(`<p>One</p><p>Two</p>${held}`, "html"), [`unread ¶2 (${holder})`]);
  for (const [held, how] of [
    [`new Uint8Array([${[...packed(900)]}])`, "embedded-file"],
    [`atob("${lines(base64(packed(900))).replaceAll("\n", '" +\n  "')}")`, "embedded-file"],
    [`"${Array.from(packed(900), (b) => `\\x${b.toString(16).padStart(2, "0")}`).join("")}"`, "embedded-file"],
    [`f.srcdoc = "${prose(400)}"`, "embedded-file"],
    [`new Uint8Array([${[...mixed(9000)]}])`, "unread"],
  ])
    assert.deepEqual(
      await activeIn(`<p>One</p><script>${held}</script>`, "html"),
      ["script-event ¶1 (script)", `${how} ¶1 (script)`],
      held?.slice(0, 60),
    );
  // A link's words are a paragraph of their own here, and the file is in it.
  assert.deepEqual(await activeIn(`<p>One</p><p>Two</p><a href="${address}">minutes</a>`, "html"), [
    "embedded-file ¶3 (a)",
  ]);
  const uu = uuencoded(packed(900)).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  assert.deepEqual(await activeIn(`<p>One</p><pre>${uu}</pre>`, "html"), ["embedded-file ¶2 (pre)"]);
  assert.deepEqual(await activeIn(`<p>One</p><script>open("data:application\\/pdf;base64,${PDF}")</script>`, "html"), [
    "script-event ¶1 (script)",
    "embedded-file ¶1 (script)",
  ]);
  // One in the page's head stands before every paragraph, and is told with the first; in a page of none by its element.
  const head = `<html><head><link href="${address}"></head><body>`;
  assert.deepEqual(await activeIn(`${head}<p>One</p>`, "html"), ["embedded-file ¶1 (link)"]);
  assert.deepEqual(await activeIn(head, "html"), ["embedded-file link"]);
});

test("a page is said to have a script however one is written at an event or at an address", async () => {
  for (const held of [
    "<a onclick=go()>x</a>",
    "<a ONCLICK = 'go()'>x</a>",
    "<a href=javascript:go()>x</a>",
    '<a href="java\nscript:go()">x</a>',
    '<a href=" &#106;avascript&colon;go()">x</a>',
  ])
    assert.deepEqual(await activeIn(`<p>One</p>${held}`, "html"), ["script-event ¶2 (a)"], held);
  assert.deepEqual(await activeIn('<p>It is on time = "9" only = "5"</p>', "html"), []);
  // A page within a page has one at an attribute alone, and not at what another's value says.
  const within = (tag: string) => activeIn(`<p>One</p><iframe srcdoc="${tag}${prose(400)}"></iframe>`, "html");
  assert.deepEqual(await within("<img src='x'onerror='go()'>"), [
    "script-event ¶1 (iframe)",
    "embedded-file ¶1 (iframe)",
  ]);
  assert.deepEqual(await within("<img title='an onerror=go'>"), ["embedded-file ¶1 (iframe)"]);
});

test("what an ordinary page is dressed with is no file within it", async () => {
  const woff = Buffer.concat([Buffer.from("wOF2\0\u0001\0\0\0\0\u0075\u0030\0\u000c\0\0"), mixed(30_000)]);
  const cursor = Buffer.concat([Buffer.from([0, 0, 2, 0, 1, 0, 32, 32, 0, 0, 0, 0, 0, 0]), mixed(4000)]);
  const dressing = [
    `<img src="data:image/png;base64,${png(48, 48, 9000)}"><img src="data:image/png;base64,${png(1200, 900, 900)}">`,
    `<img src="data:image/jpeg;base64,${jpeg(200, 200, 3144)}"><img src="data:image/jpeg;base64,${jpeg(80, 80, 60_000)}">`,
    "<img src=\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><path d='M0 0'/></svg>\">",
    `<style>@font-face{src:url(data:font/woff2;base64,${base64(woff)})}</style>`,
    `<link rel="stylesheet" href="data:text/css,p%7B%7D">`,
    `<input type="hidden" name="__VIEWSTATE" value="/wEP${"DwUKLTI2".repeat(4000)}">`,
    `<iframe srcdoc="<title>${prose(400)}</title><style>a{color:red}</style><a href=/film><img src=/film.jpg></a>"></iframe>`,
    `<iframe src="data:text/html;base64,${base64("<html></html>")}"></iframe><a data-x="data:application/json,{}"></a>`,
    `<track src="data:text/vtt;base64,${base64(`WEBVTT\n\n00:01.000 --> 00:02.000\n${prose(2000)}`)}">`,
    `<style>a{cursor:url(data:application/octet-stream;base64,${base64(cursor)})}</style>`,
    `<img src="data:image/svg+xml;base64,${base64(`<!-- ${prose(1500)}--><svg></svg>`)}">`,
    `<input type="hidden" value="${base64(Buffer.concat([Buffer.from([31, 139, 8, 0]), mixed(1000)]))}">`,
    `<code>data:text/html,%3Ch1%3EHello</code> <code>data:application/pdf;base64,JVBERi0xLjcK...</code>`,
  ].join("");
  assert.deepEqual(await activeIn(`<p>One</p>${dressing.replace("<code>", "")}`, "html"), []);
  const program =
    '<script>u="data:application/pdf;base64,"+x;/^data:image\\/png;base64,/.test(u);v=`data:text/html;base64,${x}`' +
    `\n//# sourceMappingURL=data:application/json;base64,${base64('{"version":3,"sources":["a.ts"]}')}</script>`;
  assert.deepEqual(await activeIn(`<p>One</p>${program}`, "html"), ["script-event ¶1 (script)"]);
  for (const name of ["acgov-org-home", "justice-gov-home", "nps-gov-grca-index", "nps-gov-yose-index"]) {
    const page = readFileSync(new URL(`./support/pages/${name}.txt`, import.meta.url), "utf8");
    assert.deepEqual(await activeIn(page, "html"), ["script-event ¶1 (script)"], name);
  }
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a page of more files than are told at once gives each once, at its paragraph", async () => {
  const count = 50_002;
  const page = `<p>x<object data="data:application/pdf,%PDF-1.7 ${"%".repeat(250)}">`.repeat(count);
  let doc = await open(page, "html");
  let next = 0;
  for (let cursor: C.StructureCursor | null = null; ; doc = next === 50_000 ? await open(page, "html") : doc) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    assert.ok(piece.ok);
    for (const one of piece.lists.active)
      if (!("part" in one) || one.part !== `¶${++next} (object)`) assert.fail(`${JSON.stringify(one)} at ${next}`);
    if (piece.end !== null) {
      assert.equal(piece.end.facts.paragraphs, count);
      break;
    }
    cursor = piece.next;
  }
  assert.equal(next, count);
});
