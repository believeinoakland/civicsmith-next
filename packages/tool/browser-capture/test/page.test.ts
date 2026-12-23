// The three functions that run in the page, in a real Chromium: each is given to a world of the tool's own by its text
// alone, so one that closed over anything would fail here.
import assert from "node:assert/strict";
import type { ServerResponse } from "node:http";
import test, { after } from "node:test";
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import {
  type LeftOutKind,
  type LookMark,
  lookAtPage,
  PIECE_BYTES,
  pieceOfPage,
  SAVED_PAGE_MARK,
  STATED_LIMITS,
  TEAM_MARK,
  type ToolVersion,
  takePage,
} from "../contract.ts";
import { chromium, type Site, type Tab } from "./chromium.ts";

const browser = await chromium();
after(() => browser.close());

const HOST = "records.example.org";
const AWAY = "pictures.example.net";
const PAGE = `https://${HOST}/page`;
const TAKEN = "2026-12-23T10:00:00.000Z" as Instant;
const MARK = "a mark" as LookMark;
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const answer = (response: ServerResponse, type: string, body: string | Buffer, more: object = {}): void =>
  void response.writeHead(200, { "content-type": type, ...more }).end(body);
/** Serves a page, with what it asks for beside it; a picture, a frame and a sheet are at both hosts. */
function serve(html: string, more: Readonly<Record<string, Site>> = {}): void {
  const site: Site = (request, response) => {
    const path = (request.url ?? "").split("?")[0] ?? "";
    const own = more[path];
    if (own !== undefined) own(request, response);
    else if (path === "/page") answer(response, "text/html; charset=utf-8", `<!DOCTYPE html>${html}`);
    else if (path.endsWith(".png")) answer(response, "image/png", PNG);
    else if (path === "/frame") answer(response, "text/html", "in the frame <input value=secret> <p hidden>secret</p>");
    else if (path === "/sheet.css") answer(response, "text/css", "h1 { color: rgb(1, 2, 3) }");
    else response.writeHead(404).end();
  };
  browser.sites.set(HOST, site);
  browser.sites.set(AWAY, site);
}

const order = (more: Partial<Parameters<typeof takePage>[0]> = {}): [Parameters<typeof takePage>[0]] => [
  {
    mark: MARK,
    address: PAGE,
    largest: 104_857_600,
    takenAt: TAKEN,
    tool: "1.0" as ToolVersion,
    keepFor: 3_600_000,
    ...more,
  },
];
const open: Tab[] = [];
/** One tab for every test, since each goes to an address of its own afresh. */
async function at(address: string): Promise<Tab> {
  const tab = open[0] ?? (await browser.tab("about:blank"));
  open[0] = tab;
  await tab.go(address);
  return tab;
}
async function piecesOf(tab: Tab, bytes: number): Promise<Buffer> {
  const pieces: Buffer[] = [];
  for (let index = 0; index * PIECE_BYTES < bytes; index++)
    pieces.push(Buffer.from((await tab.inWorld(pieceOfPage, [MARK, index])) ?? "", "base64"));
  return Buffer.concat(pieces);
}
/** The copy of a page: its text, the text of its body, and how many of each kind were left out. */
async function copyOf(html: string, more: Readonly<Record<string, Site>> = {}) {
  serve(html, more);
  const tab = await at(PAGE);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const got = await tab.inWorld(takePage, order());
  assert.ok(got.ok, JSON.stringify(got));
  const text = (await piecesOf(tab, got.value.bytes)).toString();
  const left: Partial<Record<LeftOutKind, number>> = {};
  for (const { what, count } of got.value.left) left[what] = count;
  return { text, body: text.slice(text.indexOf("<body")), left, taken: got.value, tab };
}

// ---- the first look ----

test("a first look tells the address, title, type and team's name, each within its limit", async () => {
  serve(`<title>${"t".repeat(2_000)}</title><meta name="${TEAM_MARK}" content="${"n".repeat(300)}">`);
  const tab = await at(`${PAGE}?q=1#part`);
  assert.deepEqual(await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]), {
    address: `${PAGE}?q=1#part`,
    title: "t".repeat(STATED_LIMITS.title),
    mediaType: "text/html",
    file: false,
    teamName: "n".repeat(STATED_LIMITS.teamName),
  });
  serve("<title>Plain</title>");
  await tab.go(PAGE);
  assert.equal((await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS])).teamName, null);
});

test("an element's name does not stand in for what is read of the page", async () => {
  const names = ["title", "body", "contentType", "documentElement", "querySelector", "fonts", "head", "defaultView"];
  const { body, left, tab } = await copyOf(
    `<title>True title</title><body>${names.map((name) => `<img name="${name}" id="${name}">`).join("")}
     <form><input name="childNodes" value="secret"><input name="localName"><input name="attributes"><p>in the form</p></form>
     <p id="chrome">end</p>`,
  );
  assert.equal((await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS])).title, "True title");
  assert.match(body, /in the form.*end/s);
  assert.doesNotMatch(body, /secret/);
  assert.equal(left.field_entries, 1);
});

// ---- what a page shows, and what it hides ----

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
test("what a page holds and does not show is left out, and each part is counted", async () => {
  const hidden: readonly string[] = [
    '<div style="display:none">secret <b>secret</b></div>',
    "<p hidden>secret</p>",
    '<p style="visibility:hidden">secret</p>',
    '<p style="opacity:0">secret</p>',
    '<div style="opacity:.01"><p style="opacity:.1">secret</p></div>',
    '<p style="filter:opacity(0)">secret</p>',
    '<p style="color:transparent">secret</p>',
    '<p style="color:rgb(0 0 0 / 0)">secret</p>',
    '<p style="font-size:0">secret</p>',
    '<p style="position:absolute;left:-9999px">secret</p>',
    '<p style="position:fixed;left:3000px;top:0">secret</p>',
    '<p style="text-indent:-9999px;overflow:hidden">secret</p>',
    '<p style="position:absolute;top:-500px">secret</p>',
    '<span style="position:absolute;width:1px;height:1px;overflow:hidden">secret</span>',
    '<span style="position:absolute;clip:rect(0 0 0 0)">secret</span>',
    '<p style="clip-path:inset(50%)">secret</p>',
    '<p style="clip-path:circle(0)">secret</p>',
    '<p style="clip-path:polygon(0 0, 0 0, 0 0)">secret</p>',
    '<p style="transform:scale(0)">secret</p>',
    '<div style="height:0;overflow:hidden"><p>secret</p><p>secret</p></div>',
    '<div style="height:20px;overflow:hidden"><p style="margin-top:50px">secret</p></div>',
    '<div style="width:50px;overflow:hidden"><div style="margin-left:60px">secret</div></div>',
    '<div style="content-visibility:hidden">secret</div>',
    "<details><summary>shown</summary>secret</details>",
    '<p style="-webkit-text-security:disc">secret</p>',
    "<!-- secret -->",
    "<template>secret</template>",
    "<noscript>secret</noscript>",
    '<input type="hidden" value="secret">',
    '<select size="3"><option>listed<option hidden>secret</select>',
  ];
  // Each stands among words that are shown, which are the measure that the page was read at all.
  for (const html of hidden) {
    const { body, left } = await copyOf(`<body>before ${html} after`);
    assert.doesNotMatch(body, /secret/, html);
    assert.match(body, /before.*after/s, html);
    assert.equal(left.hidden, 1, html);
  }
});

test("what is shown is taken to its end, though it is scrolled to, covered, or of its background's color", async () => {
  const shown: readonly string[] = [
    '<div style="height:20px;overflow:auto"><p style="margin-top:500px">shown</p></div>',
    '<div style="width:50px;overflow-x:scroll"><div style="margin-left:600px">shown</div></div>',
    '<p style="margin-top:9000px">shown</p>',
    '<p style="position:absolute;left:4000px">shown</p>',
    '<p style="color:white;background:white">shown</p>',
    '<div style="position:relative"><p>shown</p><div style="position:absolute;inset:0;background:red"></div></div>',
    '<div style="visibility:hidden"><b style="visibility:visible">shown</b></div>',
    '<div style="height:0"><p>shown</p></div>',
    '<div style="height:0;overflow:hidden"><p style="position:absolute">shown</p></div>',
    '<div style="display:contents">shown</div>',
    '<p style="clip-path:inset(0)">shown</p>',
    "<details open><summary>one</summary>shown</details>",
    '<p style="color:transparent;background:linear-gradient(red,blue);background-clip:text">shown</p>',
    '<style>i::before{content:"shown"}</style><i></i>',
    "<button>shown</button>",
    '<input type="submit" value="shown">',
    '<input placeholder="shown">',
    '<img src="/none.gif" alt="shown">',
    '<table><tr><td colspan="2">shown</td></tr></table>',
  ];
  for (const html of shown) {
    const { body, left } = await copyOf(`<body>before ${html} after`);
    assert.match(body, /shown/, html);
    assert.equal(left.hidden, undefined, html);
  }
  const { body } = await copyOf('<html dir="rtl"><body><div style="width:5000px">shown</div>');
  assert.match(body, /shown/);
});

test("words cut off in the middle are taken only so far as they show", async () => {
  const { body, left } = await copyOf(
    `<body style="font:16px/20px monospace"><div style="height:40px;width:300px;overflow:hidden;white-space:pre">one
two
secret</div><div style="width:100px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">short secret</div>`,
  );
  assert.match(body, /one\ntwo\n/);
  assert.match(body, /short/);
  assert.doesNotMatch(body, /secret/);
  assert.equal(left.hidden, 2);
});

test("a page whose window cannot be scrolled is taken as far as it shows", async () => {
  const { body, left } = await copyOf('<body style="overflow:hidden">shown<p style="margin-top:5000px">secret</p>');
  assert.match(body, /shown/);
  assert.doesNotMatch(body, /secret/);
  assert.equal(left.hidden, 1);
});

// ---- fields ----

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
test("what stands in a field stays behind, whatever the field, and the field is there, empty", async () => {
  const fields: readonly (readonly [string, RegExp, number?])[] = [
    ['<input value="secret">', /<input type="text"/],
    ['<input type="password" value="secret">', /<input type="password"/],
    ['<input type="search" placeholder="secret" value="secret">', /<input type="search"/],
    ['<input type="date" value="2026-01-02">', /<input type="date"/],
    ['<input type="checkbox" checked>', /<input type="checkbox"/],
    ["<textarea>secret</textarea>", /<textarea[^>]*><\/textarea>/],
    ['<div contenteditable><p>secret <b contenteditable="false">secret</b></p></div>', /<div[^>]*><\/div>/],
    ['<div role="textbox">secret</div>', /<div[^>]*><\/div>/, 1],
    ['<div role="combobox">secret</div>', /<div[^>]*><\/div>/, 1],
    ['<select multiple><option selected value="secret">listed<option>other</select>', /<option>listed<\/option>/],
  ];
  for (const [html, field, attributes] of fields) {
    const { body, left } = await copyOf(`<body>before ${html} after`);
    assert.doesNotMatch(body, /secret|2026-01-02|checked|selected/, html);
    assert.match(body, field, html);
    assert.deepEqual(left, { field_entries: 1, ...(attributes && { scripts: attributes }) }, html);
  }
  const typed = await copyOf("<body>before <input id=a> <div id=b contenteditable></div> after");
  await typed.tab.run('a.value="secret"; b.textContent="secret"');
  await typed.tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const got = await typed.tab.inWorld(takePage, order());
  assert.ok(got.ok);
  assert.deepEqual(
    got.value.left.find(({ what }) => what === "field_entries"),
    { what: "field_entries", count: 2 },
  );
  assert.doesNotMatch((await piecesOf(typed.tab, got.value.bytes)).toString(), /secret/);
  // The choices of a closed list are held and not shown.
  const { body, left } = await copyOf("<body><select><option>secret<option selected>secret</select>");
  assert.doesNotMatch(body, /secret/);
  assert.deepEqual(left, { field_entries: 1, hidden: 1 });
  const whole = await copyOf('<body>secret<script>document.designMode = "on"</script>');
  assert.doesNotMatch(whole.body, /secret/);
  assert.equal(whole.left.field_entries, 1);
});

// ---- scripts, frames, media ----

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
test("scripts and every attribute that shows nothing are left out, and links keep where they lead", async () => {
  const { text, body, left } = await copyOf(
    `<head><script>const key = "secret"</script><script type="application/ld+json">{"a":"secret"}</script></head>
     <body data-user="secret" onload="'secret'"><p lang="a secret" title="secret" aria-label="secret">words</p>
     <a href="/next?a=1&amp;b=2" ping="/secret">next</a> <a href="javascript:'secret'">runs</a> <a href="data:text/html,secret">data</a>`,
  );
  assert.doesNotMatch(text, /secret|<script/);
  assert.match(body, new RegExp(`<a[^>]* href="https://${HOST}/next\\?a=1&amp;b=2">next</a>`));
  assert.match(body, /<a[^>]*>runs<\/a> <a[^>]*>data<\/a>/);
  assert.deepEqual(left, { scripts: 9 });
});

test("a frame of the page's own origin is taken by the same rules, and any other is not", async () => {
  const { body, left } = await copyOf(
    `<body><iframe src="/frame"></iframe><iframe src="https://${AWAY}/frame"></iframe><iframe sandbox src="/frame"></iframe>
     <iframe srcdoc="written within"></iframe>`,
  );
  assert.equal(body.match(/in the frame/g)?.length, 1);
  assert.match(body, /written within/);
  assert.doesNotMatch(body, /secret|<iframe/);
  assert.deepEqual(left, { scripts: 1, field_entries: 1, hidden: 1, other_origins_frames: 2 });
});

test("sound and moving pictures are left out", async () => {
  const { body, left } = await copyOf(
    '<body>words <video src="/a.mp4" width="90" height="50">secret</video> <audio src="/a.mp3" controls></audio>',
  );
  assert.doesNotMatch(body, /secret|video|audio|a\.mp/);
  assert.deepEqual(left, { media: 2 });
});

test("open and closed parts of the page: what is placed in one is shown there, and what is not is hidden", async () => {
  const { body, left } = await copyOf(
    `<body><my-one>given</my-one><my-two>secret</my-two><script>
     const part = (name, html) => { document.querySelector(name).attachShadow({ mode: "open" }).innerHTML = html };
     part("my-one", "<style>b{color:red}</style><b>[<slot></slot>]</b>"); part("my-two", "<p>within</p>")</script>`,
  );
  assert.match(body, /\[.*given.*\].*within/s);
  assert.doesNotMatch(body, /secret/);
  assert.deepEqual(left, { scripts: 1, hidden: 1 });
});

// ---- pictures and looks ----

const DATA = `data:image/png;base64,${PNG.toString("base64")}`;

test("the page's own pictures are written into it, and those another host lets no tool read are counted", async () => {
  const { text, left } = await copyOf(
    `<style>.a{background:url(/back.png);width:40px;height:40px}</style><body>
     <img src="/a.png" width="30" height="30" alt="secret"><img src="/a.png" width="30" height="30"><div class="a"></div>
     <img src="https://${AWAY}/b.png" width="30" height="30"><canvas width="20" height="20"></canvas>`,
  );
  assert.equal(text.split(DATA).length - 1, 3);
  assert.match(text, /background-image:url\("data:image\/png/);
  assert.doesNotMatch(text, new RegExp(`secret|${AWAY}|back\\.png`));
  assert.deepEqual(left, { parts_unread: 1 });
});

test("a picture of one point, as a counter of visitors is, is not asked for again", async () => {
  await copyOf(`<body>words<img src="https://${AWAY}/count.png" width="1" height="1">`);
  assert.equal(browser.asked.filter((one) => one === `${AWAY}/count.png`).length, 1);
});

test("how the page looks is kept where a sheet of another host sets it, and the copy opens as it was", async () => {
  const { text, left } = await copyOf(
    `<link rel="stylesheet" href="https://${AWAY}/sheet.css"><style>.b{text-transform:uppercase;margin:7px}</style>
     <body><h1>Heading</h1><p class="b">words</p>`,
  );
  assert.deepEqual(left, {});
  browser.sites.set("copy.example", (_, response) => answer(response, "text/html", text));
  const tab = await at("https://copy.example/");
  const look = (selector: string, property: string) =>
    tab.run(`getComputedStyle(document.querySelector("${selector}")).getPropertyValue("${property}")`);
  assert.equal(await look("h1", "color"), "rgb(1, 2, 3)");
  assert.equal(await look("h1", "font-weight"), "700");
  assert.equal(await look("p", "text-transform"), "uppercase");
  assert.equal(await look("p", "margin-left"), "7px");
  assert.equal(await tab.run("document.body.innerText.trim()"), "Heading\n\nWORDS");
});

test("a drawing keeps its words, what it names and what it repeats, and not what it hides", async () => {
  const { body, left } = await copyOf(
    `<body><svg style="display:none"><symbol id="mark" viewBox="0 0 9 9"><path d="M0 0L9 9" fill="currentColor"/></symbol></svg>
     <svg width="200" height="60"><title>secret</title><defs><linearGradient id="fade"><stop offset="0" stop-color="red"/></linearGradient></defs>
     <rect width="200" height="60" fill="url(#fade)" onclick="'secret'"/><text x="5" y="20">labeled</text><text x="5" y="900">secret</text>
     <use href="#mark" width="9" height="9"/><use href="other.svg#mark"/></svg>`,
  );
  assert.doesNotMatch(body, /secret/);
  assert.match(body, /<linearGradient id="d0">/);
  assert.match(body, /<rect[^>]* width="200" height="60"/);
  assert.match(body, /<text[^>]*>labeled<\/text>/);
  assert.match(body, /<path[^>]* d="M0 0L9 9" fill="currentColor">/);
  assert.deepEqual(left, { scripts: 1, hidden: 3, parts_unread: 1 });
});

// ---- the file it makes ----

test("nothing a page writes becomes markup or runs, and the copy asks nobody for anything", async () => {
  const { text } = await copyOf(
    `<title>&lt;/title&gt;&lt;script&gt;top.ran=1&lt;/script&gt;</title><body>&lt;script&gt;top.ran=1&lt;/script&gt; &amp;amp; &#1;0&#1;
     <p style='font-family:"</style><script>top.ran=1</script>"'>words</p><img src="/a.png" width="9" height="9">
     <pre>

second line</pre>`,
  );
  browser.sites.set("copy.example", (_, response) => answer(response, "text/html", text));
  const asked = browser.asked.length;
  const tab = await at("https://copy.example/");
  assert.equal(await tab.run("typeof top.ran"), "undefined");
  assert.equal(await tab.run("document.scripts.length"), 0);
  assert.match(String(await tab.run("document.body.textContent")), /<script>top\.ran=1<\/script> &amp; 0/);
  assert.match(String(await tab.run("document.querySelector('pre').textContent")), /^\nsecond line/);
  assert.deepEqual(
    browser.asked.slice(asked).filter((one) => !one.endsWith("/favicon.ico")),
    ["copy.example/"],
  );
});

test("the copy says at its own head that it was made, from where, when, by what, and what it lacks", async () => {
  const { text, taken, tab } = await copyOf("<title>Q&amp;A</title><body>words<p hidden>secret</p>");
  assert.equal(taken.copy, "as_shown");
  assert.equal(taken.bytes, Buffer.byteLength(text));
  await tab.run(`document.documentElement.innerHTML = ${JSON.stringify(text)}`);
  const said = await tab.run(`document.querySelector('meta[name="${SAVED_PAGE_MARK}"]').content`);
  assert.equal(
    said,
    canonicalJson({
      copy: "as_shown",
      address: PAGE,
      takenAt: TAKEN,
      left: [{ what: "hidden", count: 1 }],
      tool: "1.0",
    }),
  );
  assert.match(text, /<title>Q&amp;A<\/title>/);
});

test("a block of the page's own naming stays a block, and is taken out of no paragraph", async () => {
  const { text } = await copyOf(
    "<style>my-line{display:block}</style><body><my-line>one</my-line><my-line>two</my-line><p>three <my-line>four</my-line> five</p>",
  );
  browser.sites.set("copy.example", (_, response) => answer(response, "text/html", text));
  const tab = await at("https://copy.example/");
  assert.equal(await tab.run("document.querySelectorAll('body > div').length"), 2);
  assert.equal(await tab.run("document.querySelector('p').textContent"), "three four five");
});

test("a picture that would pass the size limit is left out and counted, and words that would are refused", async () => {
  serve(`<body>words <img src="/a.png" width="30" height="30"><img src="/big.png" width="30" height="30">`, {
    "/big.png": (_, response) => answer(response, "image/png", Buffer.concat([PNG, Buffer.alloc(50_000)])),
  });
  const tab = await at(PAGE);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const got = await tab.inWorld(takePage, order({ largest: 30_000 }));
  assert.ok(got.ok && got.value.bytes <= 30_000);
  assert.deepEqual(got.value.left, [{ what: "parts_unread", count: 1 }]);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const none = await tab.inWorld(takePage, order({ largest: 1_000 }));
  assert.deepEqual(none, { ok: false, code: "copy_too_large" });
});

// ---- a file ----

const REPORT = Buffer.from(`%PDF-1.4\n${"0123456789".repeat(100)}\n%%EOF`);
async function fileAt(site: Site, largest = REPORT.length) {
  serve("", { "/report": site });
  const tab = await at(`https://${HOST}/report`);
  const seen = await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const got = await tab.inWorld(takePage, order({ address: seen.address, largest }));
  return { tab, seen, got };
}
/** Answers the tab first, and then the tool. */
const thenAs = (site: Site): Site => {
  let asked = false;
  return (request, response) => {
    if (asked) return site(request, response);
    asked = true;
    answer(response, "application/pdf", REPORT, { "cache-control": "no-store" });
  };
};

test("a file is taken whole, as the source sends it, up to the very limit", async () => {
  const { tab, seen, got } = await fileAt((_, response) => answer(response, "application/pdf", REPORT));
  assert.deepEqual([seen.file, seen.mediaType], [true, "application/pdf"]);
  assert.deepEqual(got, { ok: true, value: { copy: "as_sent", bytes: REPORT.length, left: [] } });
  assert.deepEqual(await piecesOf(tab, REPORT.length), REPORT);
  const over = await fileAt((_, response) => answer(response, "application/pdf", REPORT), REPORT.length - 1);
  assert.deepEqual(over.got, { ok: false, code: "copy_too_large" });
});

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
test("a file is asked for again with the member's own sign-in at that site", async () => {
  let signedIn = "";
  const site: Site = (request, response) => {
    signedIn = request.headers.cookie ?? "";
    answer(response, "application/pdf", REPORT, { "cache-control": "no-store", "set-cookie": "session=1; HttpOnly" });
  };
  const { got } = await fileAt(site);
  assert.ok(got.ok);
  assert.equal(signedIn, "session=1");
});

test("a file the source refuses, answers as another type or leads elsewhere was not read", async () => {
  const others: readonly Site[] = [
    (_, response) => void response.writeHead(403, { "content-type": "application/pdf" }).end(REPORT),
    (_, response) => answer(response, "text/html", "sign in first"),
    (_, response) => void response.writeHead(302, { location: "/other.pdf" }).end(),
    (request) => void request.socket.destroy(),
  ];
  for (const site of others) {
    const { got } = await fileAt(thenAs(site));
    assert.deepEqual(got, { ok: false, code: "file_not_read" });
  }
});

// ---- the mark, the pieces, and letting go ----

test("nothing is taken but of the document looked at, at the address it had, and once", async () => {
  const changed = { ok: false, code: "page_changed" };
  serve("<body>words");
  const tab = await at(PAGE);
  assert.deepEqual(await tab.inWorld(takePage, order()), changed);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  assert.deepEqual(await tab.inWorld(takePage, order({ mark: "another" as LookMark })), changed);
  await tab.run('history.pushState(null, "", "/page?other")');
  assert.deepEqual(await tab.inWorld(takePage, order()), changed);
  await tab.go(PAGE);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  await tab.go(`${PAGE}?again`);
  await tab.go(PAGE);
  assert.deepEqual(await tab.inWorld(takePage, order()), changed);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  assert.ok((await tab.inWorld(takePage, order())).ok);
  assert.deepEqual(await tab.inWorld(takePage, order()), changed);
});

test("a copy is given in pieces of the stated size, and none past its end", async () => {
  const { taken, tab, text } = await copyOf(`<body><p>${"word ".repeat(900_000)}</p>`);
  assert.ok(taken.bytes > PIECE_BYTES);
  const first = Buffer.from((await tab.inWorld(pieceOfPage, [MARK, 0])) ?? "", "base64");
  assert.equal(first.length, PIECE_BYTES);
  assert.equal(text.length, taken.bytes);
  for (const index of [2, 0.5, -2]) assert.equal(await tab.inWorld(pieceOfPage, [MARK, index]), null);
});

test("a copy is let go when told, when unused for so long, and while it is still being made", async () => {
  const { tab } = await copyOf("<body>words");
  assert.equal(await tab.inWorld(pieceOfPage, [MARK, -1]), null);
  assert.equal(await tab.inWorld(pieceOfPage, [MARK, 0]), null);

  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  assert.ok((await tab.inWorld(takePage, order({ keepFor: 0 }))).ok);
  await tab.run("new Promise((resolve) => setTimeout(resolve, 50))");
  assert.equal(await tab.inWorld(pieceOfPage, [MARK, 0]), null);

  let asked = (_: unknown): void => {};
  const waited = new Promise((resolve) => {
    asked = resolve;
  });
  // The tab has its picture from a frame's markup later than the page, so only the tool waits for it.
  let times = 0;
  serve('<body>words<img src="/slow.png" width="30" height="30">', {
    "/slow.png": (_, response) => {
      times += 1;
      if (times === 1) answer(response, "image/png", PNG, { "cache-control": "no-store" });
      else asked(null);
    },
  });
  await tab.go(PAGE);
  await tab.inWorld(lookAtPage, [MARK, STATED_LIMITS]);
  const taking = tab.inWorld(takePage, order());
  await waited;
  await tab.inWorld(pieceOfPage, [MARK, -1]);
  assert.deepEqual(await taking, { ok: false, code: "page_changed" });
  assert.equal(await tab.inWorld(pieceOfPage, [MARK, 0]), null);
});
