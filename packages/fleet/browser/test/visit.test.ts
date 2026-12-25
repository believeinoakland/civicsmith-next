import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { browserLimits, type Leaving, type Load, type Visit } from "../contract.ts";
import { documentAt, overseen, PRESENTING, pageAt, textIn, visited } from "./hands.ts";
import { rig, sleep, until } from "./rig.ts";
import { headerIn, internet, NEWER, page } from "./site.ts";

const net = await internet();
const { browser, close, kill, pass, running } = rig(net);
after(async () => {
  await close();
  net.close();
});
beforeEach(() => {
  net.sites.clear();
  net.names.clear();
  net.got.length = 0;
});

const [A, B] = ["https://a.records.test", "https://b.records.test"];
const [HOST_A, HOST_B] = ["a.records.test", "b.records.test"];
const pathsTo = (host: string): readonly string[] => net.got.filter((got) => got.host === host).map(({ path }) => path);

// ---- a document ----

// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
test("a document's bytes are given as the source served them, with what was observed and nothing of a sign-in", async () => {
  net.sites.set(HOST_A, (_, response) => {
    response.writeHead(203, [
      ["Content-Type", "application/pdf"],
      ["X-Two", "a"],
      ["Set-Cookie", "k=secret"],
      ["WWW-Authenticate", "Basic"],
      ["X-Two", "b"],
      ["Content-Disposition", "attachment"],
    ] as unknown as string[]);
    response.end(Buffer.alloc(3_000_000, 7));
  });
  const oversight = overseen();
  const got = await browser.visit(documentAt(`${A}/minutes.pdf?id=1`), oversight);
  assert.ok(got.ok && got.what === "document");
  const bytes = new Uint8Array(await new Response(got.body).arrayBuffer());
  assert.equal(bytes.length, 3_000_000);
  assert.ok(bytes.every((byte) => byte === 7));
  const { observed } = got;
  assert.deepEqual([observed.status, observed.servedFrom, observed.redirects], [203, `${A}/minutes.pdf?id=1`, []]);
  assert.deepEqual(
    observed.headers.filter(({ name }) => !/^(?:date|connection|keep-alive|transfer-encoding)$/.test(name)),
    [
      { name: "content-type", value: "application/pdf" },
      { name: "x-two", value: "a" },
      { name: "x-two", value: "b" },
      { name: "content-disposition", value: "attachment" },
    ],
  );
  assert.ok(observed.sent.some(({ name }) => name === "sec-fetch-mode"));
  assert.ok(!observed.sent.some(({ name }) => /^(?:user-agent|cookie|authorization|sec-ch-.*)$/.test(name)));
  assert.deepEqual(oversight.asked, [
    { address: `${A}/minutes.pdf?id=1`, given: "whole", for: "document", by: "asked", kind: "document" },
  ]);
  assert.deepEqual(oversight.heard, [[HOST_A, 203, null]]);
});

// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
test("every request presents the member's browser, a frame's and a worker's among them, and the page's code reads the same", async () => {
  const hints = [
    { name: "sec-ch-ua", value: '"Chromium";v="150", "Not)A;Brand";v="8"' },
    { name: "sec-ch-ua-mobile", value: "?0" },
    { name: "sec-ch-ua-platform", value: '"macOS"' },
  ];
  const identification = "Mozilla/5.0 (Macintosh) Chrome/150.0.0.0 Safari/537.36";
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/work.js") {
      response.writeHead(200, { "content-type": "text/javascript" });
      return void response.end("fetch('/from-worker')");
    }
    page(
      response,
      `<!DOCTYPE html><title>t</title><pre></pre><iframe src="${B}/frame"></iframe><script>new Worker("/work.js");
      document.querySelector("pre").textContent = [navigator.userAgent, navigator.userAgentData.brands.map((b) => b.brand + b.version), navigator.userAgentData.platform].join("|")</script>`,
    );
  });
  net.sites.set(HOST_B, (_, response) => page(response, "<script>fetch('/data')</script>"));
  const html = await visited(browser, pageAt(`${A}/`, { presenting: { identification, hints } }));
  assert.match(
    html,
    /<pre>Mozilla\/5\.0 \(Macintosh\) Chrome\/150\.0\.0\.0 Safari\/537\.36\|Chromium150,Not\)A;Brand8\|macOS<\/pre>/,
  );
  const asked = net.got.map(({ host, path }) => host + path);
  for (const path of [`${HOST_A}/`, `${HOST_A}/work.js`, `${HOST_A}/from-worker`, `${HOST_B}/frame`, `${HOST_B}/data`])
    assert.ok(asked.includes(path), `${path} was asked for`);
  for (const got of net.got) {
    assert.equal(headerIn(got, "user-agent"), identification, got.path);
    assert.deepEqual(
      got.headers
        .filter(([name]) => /^sec-ch-/i.test(name))
        .map(([name, value]) => ({ name: name.toLowerCase(), value })),
      hints,
      got.path,
    );
    assert.ok(!got.headers.some(([, value]) => /headless|cloudflare|civicsmith/i.test(value)), got.path);
  }
});

test("for a member whose browser presents nothing, nothing of the engine's own goes out", async () => {
  net.sites.set(HOST_A, (_, response) =>
    page(
      response,
      "<pre></pre><script>document.querySelector('pre').textContent = navigator.userAgent.trim() + '.'</script>",
    ),
  );
  const html = await visited(browser, pageAt(`${A}/`, { presenting: { identification: null, hints: [] } }));
  assert.match(html, /<pre>\.<\/pre>/);
  for (const got of net.got) {
    assert.equal(headerIn(got, "user-agent") ?? "", "");
    assert.ok(!got.headers.some(([name]) => /^sec-ch-/i.test(name)));
  }
});

test("the caller's own headers go with the first request alone, for asking only what has changed", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/") response.writeHead(302, { location: "/now" }).end();
    else response.writeHead(304).end();
  });
  const got = await browser.visit(
    documentAt(`${A}/`, { headers: [{ name: "if-none-match", value: '"7"' }] }),
    overseen(),
  );
  assert.ok(got.ok && got.what === "document");
  assert.deepEqual([got.observed.status, got.body], [304, null]);
  assert.deepEqual(got.observed.redirects, [{ from: `${A}/`, to: `${A}/now`, status: 302 }]);
  assert.deepEqual(
    net.got.map((one) => headerIn(one, "if-none-match")),
    ['"7"', undefined],
  );
});

// ---- the main program's say ----

// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
test("a redirect waits for its ruling, and one that is stopped is not followed", async () => {
  net.sites.set(HOST_A, (_, response) => void response.writeHead(302, { location: `${B}/there?k=1` }).end());
  const oversight = overseen(({ by }) => (by === "redirect" ? { go: false } : undefined));
  assert.deepEqual(await browser.visit(documentAt(`${A}/`), oversight), { ok: false, code: "stopped" });
  assert.deepEqual(oversight.asked.at(-1), {
    address: `${B}/there?k=1`,
    given: "whole",
    for: "document",
    by: "redirect",
    kind: "document",
  });
  assert.deepEqual(pathsTo(HOST_B), []);
  assert.equal(
    await visited(
      browser,
      documentAt(`${A}/`),
      overseen(() => ({ go: false })),
    ),
    "stopped",
  );
  assert.equal(
    await visited(
      browser,
      documentAt(`${A}/`),
      overseen(() => {
        throw new Error("a defect of the main program's");
      }),
    ),
    "stopped",
  );
});

// canon:9xhdps — Every outbound fetch to another party's server is paced per host
test("the wait a host's pace asks is spent in the ruling, and none of the source's own time runs meanwhile", async () => {
  net.sites.set(HOST_A, (_, response) => void setTimeout(() => page(response, "slow"), 300));
  const paced = overseen(async () => {
    await sleep(3500);
    return undefined as never;
  });
  assert.equal(await visited(browser, documentAt(`${A}/`, { answerWithinMs: 3000 }), paced), "slow");
});

test("a request nobody rules on in time is stopped, and not before", async () => {
  const never = overseen(() => new Promise(() => {}));
  let came: string | null = null;
  const visit = visited(browser, documentAt(`${A}/`), never).then((code) => {
    came = code;
  });
  await until(() => never.asked.length > 0);
  pass(browserLimits.rulingMs - 1000);
  await sleep(200);
  assert.equal(came, null);
  pass(1000);
  await visit;
  assert.equal(came, "stopped");
  assert.deepEqual(net.got, []);
});

test("a part goes where the ruling sends it, as to an archive's copy, and the page takes it for its own", async () => {
  net.sites.set(HOST_A, (_, response) => page(response, `<pre></pre><script src="${A}/x.js"></script>`));
  net.sites.set(HOST_B, (_, response) => {
    response.writeHead(200, { "content-type": "text/javascript" });
    response.end("document.querySelector('pre').textContent = 'the copy'");
  });
  const oversight = overseen(({ address }) =>
    address.endsWith("/x.js") ? { go: true, to: `${B}/copy/x.js` } : undefined,
  );
  assert.match(await visited(browser, pageAt(`${A}/`), oversight), /<pre>the copy<\/pre>/);
  assert.deepEqual(pathsTo(HOST_B), ["/copy/x.js"]);
  assert.ok(!pathsTo(HOST_A).includes("/x.js"));
});

// ---- why nothing came ----

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("a site that offers only http is fetched so, once each step is ruled on as what it is", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/down") response.writeHead(302, { location: "http://a.records.test/old?id=1" }).end();
    else if (path === "/i.txt") response.writeHead(200, { "content-type": "text/plain" }).end("part");
    else page(response, `<p>old site</p><script>fetch("/i.txt")</script>`);
  });
  const oversight = overseen();
  const hints = [{ name: "sec-ch-ua", value: '"Chromium";v="150"' }];
  const presenting = { identification: "Agent/1", hints };
  assert.match(await visited(browser, documentAt("http://a.records.test/", { presenting }), oversight), /old site/);
  assert.deepEqual(oversight.asked[0]?.address, "http://a.records.test/");
  assert.equal(headerIn(net.got[0] ?? assert.fail(), "sec-ch-ua"), undefined);
  const got = await browser.visit(documentAt(`${A}/down`), oversight);
  assert.ok(got.ok);
  assert.equal(got.observed.servedFrom, "http://a.records.test/old?id=1");
  assert.match(await visited(browser, pageAt("http://a.records.test/"), oversight), /old site/);
  assert.ok(
    oversight.asked.some(({ address, for: what }) => address === "http://a.records.test/i.txt" && what === "part"),
  );
  const httpsAlone = overseen(({ address }) => (address.startsWith("http:") ? { go: false } : undefined));
  assert.equal(await visited(browser, documentAt(`${A}/down`), httpsAlone), "stopped");
  const inside = documentAt("http://127.0.0.1/");
  assert.equal(await visited(browser, inside), "private-address");
  const before = oversight.asked.length;
  assert.equal(await visited(browser, documentAt("ftp://a.records.test/x"), oversight), "not-https");
  assert.equal(oversight.asked.length, before);
});

test("a document on a host that is not public, cannot be reached or does not answer is refused as what it is", async () => {
  net.names.set("inside.records.test", ["10.1.2.3"]);
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/in") response.writeHead(302, { location: "https://inside.records.test/" }).end();
    if (path === "/cut") response.destroy();
  });
  assert.equal(await visited(browser, documentAt("https://inside.records.test/")), "private-address");
  assert.equal(await visited(browser, documentAt("https://127.0.0.1/")), "private-address");
  assert.equal(await visited(browser, documentAt(`${A}/in`)), "private-address");
  assert.equal(await visited(browser, pageAt("https://inside.records.test/")), "private-address");
  assert.equal(await visited(browser, documentAt("https://nowhere.missing/")), "unreachable");
  assert.equal(await visited(browser, documentAt(`${A}/cut`)), "unreachable");
  assert.equal(await visited(browser, documentAt(`${A}/silent`, { answerWithinMs: 300 })), "no-answer");
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a document over the bound is refused with its size, or ends in an error where the source did not say", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    response.writeHead(200, { "content-type": "text/plain", ...(path === "/said" ? { "content-length": 2000 } : {}) });
    response.write(Buffer.alloc(1000));
    response.end(Buffer.alloc(1000));
  });
  const over = { mostBytes: 1500 };
  assert.deepEqual(await browser.visit(documentAt(`${A}/said`, over), overseen()), {
    ok: false,
    code: "too-large",
    statedBytes: 2000,
  });
  const got = await browser.visit(documentAt(`${A}/unsaid`, over), overseen());
  assert.ok(got.ok && got.what === "document");
  await assert.rejects(textIn(got.body), { cause: "too-large" });
  net.sites.set(HOST_A, (_, response) => page(response, `<p>${"x".repeat(5000)}`));
  const rendered = await browser.visit(pageAt(`${A}/`, over), overseen());
  assert.ok(!rendered.ok && rendered.code === "too-large" && (rendered.statedBytes ?? 0) > 5000);
});

test("a body that breaks off ends in an error, never short", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    response.writeHead(200, { "content-type": "text/plain", ...(path === "/said" ? { "content-length": 2000 } : {}) });
    response.write(Buffer.alloc(1000), () => setTimeout(() => response.destroy(), 200));
  });
  for (const path of ["/said", "/unsaid"]) {
    const got = await browser.visit(documentAt(A + path), overseen());
    if (!got.ok) assert.equal(got.code, "unreachable", path);
    else await assert.rejects(textIn("body" in got ? got.body : null), { cause: "broke-off" }, path);
  }
});

test("what is asked in no form of the contract's is not sent, and its first wrong part is named", async () => {
  const wrong: readonly (readonly [string, object])[] = [
    ["what", { what: "film" }],
    ["address", { address: "minutes" }],
    ["presenting", { presenting: { identification: "x", hints: [{ name: "sec-ch-ua-model", value: "x" }] } }],
    ["headers", { headers: [{ name: "user-agent", value: "x" }] }],
    ["headers", { headers: [{ name: "cookie", value: "x" }] }],
    ["headers", { headers: [{ name: "authorization", value: "x" }] }],
    ["headers", { headers: [{ name: "sec-fetch-site", value: "none" }] }],
    ["mostBytes", { mostBytes: -1 }],
    ["page", { what: "part" }],
    ["locale", { what: "rendered", locale: "not a language", window: null }],
  ];
  for (const [field, part] of wrong)
    assert.deepEqual(await browser.visit({ ...documentAt(`${A}/`), ...part } as Visit, overseen()), {
      ok: false,
      code: "request-unknown",
      field,
      build: "build-1",
    });
  assert.deepEqual(net.got, []);
});

// ---- a part ----

test("a part is asked for as the page would ask, whatever it is, and the page itself is not asked for", async () => {
  net.sites.set(HOST_B, (_, response, { path }) => {
    const type = path.endsWith(".css") ? "text/css" : path.endsWith(".png") ? "image/png" : "application/json";
    response.writeHead(200, { "content-type": type, "x-content-type-options": "nosniff" });
    response.end(`the bytes of ${path}`);
  });
  for (const path of ["/style.css", "/seal.png", "/rows", "/style.css?v=2", "/wrong-kind.js"]) {
    const oversight = overseen();
    const got = await browser.visit(
      { ...documentAt(B + path), what: "part", page: `${A}/minutes` } as Visit,
      oversight,
    );
    assert.ok(got.ok && got.what === "part", path + JSON.stringify(got));
    assert.equal(await textIn(got.body), `the bytes of ${path}`);
    assert.ok(
      oversight.asked.every((asked) => asked.for === "part" && asked.by === "asked" && asked.address === B + path),
    );
  }
  assert.deepEqual(pathsTo(HOST_A), []);
  for (const got of net.got) assert.match(headerIn(got, "referer") ?? "", /^https:\/\/a\.records\.test\//);
  assert.equal(headerIn(net.got[0] ?? assert.fail(), "sec-fetch-dest"), "style");
  assert.equal(headerIn(net.got[1] ?? assert.fail(), "sec-fetch-dest"), "image");
});

test("a part is answered however its address is written, and refused at once where no page would ask for it", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    const type = path.endsWith(".svg") ? "image/svg+xml" : "text/html";
    response.writeHead(200, { "content-type": type }).end(`the bytes of ${path}`);
  });
  const part = (address: string) =>
    visited(browser, { ...documentAt(address), what: "part", page: `${A}/minutes` } as Visit);
  assert.equal(await part(`${A}/i.svg#icon`), "the bytes of /i.svg");
  assert.equal(await part("https://A.Records.test/i.svg"), "the bytes of /i.svg");
  // A page may ask for itself.
  assert.equal(await part(`${A}/minutes`), "the bytes of /minutes");
  assert.equal(await part("data:text/plain,hi"), "not-https");
  // A page that came protected is kept by the browser from a part that would not.
  assert.equal(await part("http://a.records.test/x.js"), "unreachable");
});

// ---- a page as rendered ----

test("a page is answered as the browser shows it at rest, with every load and the browser's account of itself", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/rows") return void response.writeHead(200, { "content-type": "application/json" }).end('["row"]');
    if (path === "/gone.js") return void response.destroy();
    if (path === "/favicon.ico") return void response.writeHead(404).end();
    page(
      response,
      `<!DOCTYPE html><html><body><p></p><script>fetch("/rows").then((r) => r.json()).then(([row]) => { document.querySelector("p").textContent = row + " " + navigator.language + " " + innerWidth; });</script><script src="/gone.js"></script></body></html>`,
    );
  });
  const loads: Load[] = [];
  let taking = 0;
  const got = await browser.visit(
    pageAt(`${A}/`, {
      locale: "es-MX",
      window: { width: 900, height: 700 },
      take: async (load) => {
        assert.equal(taking++, 0);
        await sleep(20);
        loads.push(load);
        taking--;
      },
    }),
    overseen(),
  );
  assert.ok(got.ok && got.what === "rendered");
  assert.match(new TextDecoder().decode(got.document ?? undefined), /^<!DOCTYPE html>\n<html>.*<p>row es-MX 900<\/p>/s);
  assert.match(got.engine, /^Chromium\/\d+\.\d+\.\d+\.\d+$/);
  const { ended, asksPassword, window, locale, timeZone, origins } = got;
  assert.deepEqual(
    { ended, asksPassword, window, locale, timeZone, origins },
    {
      ended: "settled",
      asksPassword: false,
      window: { width: 900, height: 700 },
      locale: "es-MX",
      timeZone: "UTC",
      origins: [A],
    },
  );
  const told = loads.map(({ address, kind, outcome, status, bytes, addressSha256 }) => {
    assert.equal(addressSha256, null);
    return [
      address,
      kind,
      outcome,
      status,
      bytes === null || kind === "document" ? null : new TextDecoder().decode(bytes),
    ];
  });
  assert.deepEqual(told.filter(([address]) => address !== `${A}/favicon.ico`).sort(), [
    [`${A}/`, "document", "completed", 200, null],
    [`${A}/gone.js`, "script", "failed", null, null],
    [`${A}/rows`, "fetch", "completed", 200, '["row"]'],
  ]);
});

// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
test("each load is told with when an archive says it took it, however many are loaded side by side", async () => {
  const [first, second] = ["Sun, 01 Mar 2020 00:00:00 GMT", "Thu, 02 Apr 2020 00:00:00 GMT"];
  const copy = (taken: string) => ({ "content-type": "text/css", "memento-datetime": taken });
  net.sites.set(HOST_A, (_, response) =>
    page(
      response,
      `${["led", "own", "untold"].map((name) => `<link rel="stylesheet" href="${B}/${name}">`).join("")}<p>x</p>`,
    ),
  );
  net.sites.set(HOST_B, (_, response, { path }) => {
    if (path === "/led") response.writeHead(302, { location: "/nearest" }).end();
    else if (path === "/nearest") setTimeout(() => response.writeHead(200, copy(first)).end("p{}"), 50);
    else response.writeHead(200, path === "/own" ? copy(second) : { "content-type": "text/css" }).end("p{}");
  });
  const told: (readonly [string, number | null, string | null])[] = [];
  const take = async ({ address, status, mementoDatetime }: Load) => {
    if (address.startsWith(B)) told.push([address.slice(B.length), status, mementoDatetime]);
  };
  await visited(browser, pageAt(`${A}/`, { take }));
  assert.deepEqual(told.sort(), [
    ["/led", 302, null],
    ["/nearest", 200, first],
    ["/own", 200, second],
    ["/untold", 200, null],
  ]);
});

test("a load past the bounds is told of without its bytes", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/")
      page(
        response,
        `<script>for (const at of ["/1", "/22", "/333"]) await fetch(at)</script>`.replace(
          "<script>",
          '<script type="module">',
        ),
      );
    else response.end("x".repeat(path.length * 100));
  });
  const sizes = async (loads: { count: number; eachBytes: number; allBytes: number }) => {
    const found = new Map<string, number | null>();
    await visited(
      browser,
      pageAt(`${A}/`, { loads, take: async (l) => void found.set(l.address, l.bytes?.length ?? null) }),
    );
    return ["/1", "/22", "/333"].map((path) => found.get(A + path));
  };
  assert.deepEqual(await sizes({ count: 100, eachBytes: 350, allBytes: 10_000 }), [200, 300, null]);
  assert.deepEqual(await sizes({ count: 0, eachBytes: 350, allBytes: 10_000 }), [null, null, null]);
});

// canon:61jach — A rendered capture's completeness is stated apart from its grade
test("how the wait ended is told: at rest but for requests held open, or out of time", {
  timeout: 60_000,
}, async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/open") return void response.writeHead(200).write("a stream");
    if (path.startsWith("/tick")) return void setTimeout(() => response.end(), 100);
    page(
      response,
      path === "/streams"
        ? `<script>fetch("/open").then((r) => r.text())</script>`
        : `<script>let n = 0; setInterval(() => fetch("/tick" + n++), 200)</script>`,
    );
  });
  const endOf = async (path: string) => {
    const got = await browser.visit(pageAt(A + path), overseen());
    return got.ok && got.what === "rendered" ? got.ended : got;
  };
  assert.equal(await endOf("/streams"), "settled-with-open-requests");
  assert.equal(await endOf("/busy"), "timed-out");
});

// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
test("every origin that supplied data or ran code is named, and none that only laid the page out", async () => {
  net.sites.set(HOST_A, (_, response) =>
    page(
      response,
      `<link rel="stylesheet" href="https://style.records.test/s.css"><script src="https://code.records.test/c.js"></script><script>fetch("https://data.records.test/d")</script>`,
    ),
  );
  net.sites.set(
    "style.records.test",
    (_, response) => void response.writeHead(200, { "content-type": "text/css" }).end("p{}"),
  );
  net.sites.set(
    "code.records.test",
    (_, response) => void response.writeHead(200, { "content-type": "text/javascript" }).end("1"),
  );
  net.sites.set(
    "data.records.test",
    (_, response) => void response.writeHead(200, { "access-control-allow-origin": "*" }).end("1"),
  );
  const got = await browser.visit(pageAt(`${A}/`), overseen());
  assert.ok(got.ok && got.what === "rendered");
  assert.deepEqual(got.origins, [A, "https://code.records.test", "https://data.records.test"]);
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("what a page could send without being held is kept from it, and a private part is told as blocked", async () => {
  net.names.set("inside.records.test", ["192.168.1.1"]);
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/") {
      page(
        response,
        `<pre></pre><script type="speculationrules">{"prefetch":[{"source":"list","urls":["/ahead"]}],"prerender":[{"source":"list","urls":["/before"]}]}</script>
        <link rel="prefetch" href="/fetched-ahead"><img src="https://inside.records.test/i.png">
        <script>
          const found = ["RTCPeerConnection", "WebTransport", "SharedWorker", "fetchLater", "PublicKeyCredential"].filter((name) => name in globalThis);
          document.querySelector("pre").textContent = JSON.stringify([found, "serviceWorker" in navigator]);
          try { new WebSocket("wss://${HOST_B}/socket?a=1"); } catch {}
          open("${B}/window");
          addEventListener("pagehide", () => navigator.sendBeacon("/gone", "x"));
          document.head.append(Object.assign(document.createElement("script"), { type: "speculationrules", textContent: '{"prefetch":[{"source":"list","urls":["/ahead-too"]}]}' }));
        </script>`,
        { "speculation-rules": '"/rules.json"', link: "</linked>; rel=prefetch" },
      );
    } else
      response
        .writeHead(200, { "content-type": "application/speculationrules+json" })
        .end('{"prefetch":[{"source":"list","urls":["/ahead-by-header"]}]}');
  });
  const loads: Load[] = [];
  const oversight = overseen();
  const html = await visited(browser, pageAt(`${A}/`, { take: async (load) => void loads.push(load) }), oversight);
  assert.match(html, /<pre>\[\[\],false\]<\/pre>/);
  await sleep(300);
  const ruled = new Set(oversight.asked.map(({ address }) => address));
  for (const { host, path } of net.got) assert.ok(ruled.has(`https://${host}${path}`), `${host}${path} was ruled on`);
  for (const path of ["/ahead", "/before", "/ahead-too", "/ahead-by-header", "/rules.json", "/gone"])
    assert.ok(!pathsTo(HOST_A).includes(path), `${path} was not asked for`);
  assert.deepEqual(pathsTo(HOST_B), []);
  const blocked = loads.filter(({ outcome }) => outcome === "blocked").map(({ address, kind }) => [address, kind]);
  assert.deepEqual(blocked.sort(), [
    ["https://inside.records.test/i.png", "image"],
    [`wss://${HOST_B}/socket?a=1`, "websocket"],
  ]);
});

// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
test("nothing a host or a page has the browser ask for by itself leaves without a ruling, or as anything but the member's browser", async () => {
  // A host that speaks HTTP/2, and names what to load before it answers.
  for (const host of [HOST_A, HOST_B]) net.names.set(host, [NEWER]);
  const reports = {
    "reporting-endpoints": `default="${A}/reported"`,
    "report-to": `{"group":"default","max_age":86400,"endpoints":[{"url":"${A}/reported-too"}]}`,
    nel: '{"report_to":"default","max_age":86400,"success_fraction":1.0}',
    "secure-session-registration": '(ES256);path="/bound";challenge="c"',
  };
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path !== "/") return void response.writeHead(200, { "content-type": "application/json", ...reports }).end("{}");
    response.writeEarlyHints({
      link: ["</early.css>; rel=preload; as=style", `<${B}/early.js>; rel=preload; as=script`],
    });
    setTimeout(
      () =>
        page(
          response,
          `<pre></pre><script type="module">
            const tries = [
              () => fetch("/data"),
              () => navigator.credentials.get({ identity: { providers: [{ configURL: "${A}/config.json", clientId: "1" }] } }),
              () => IdentityProvider.getUserInfo({ configURL: "${A}/config.json", clientId: "1" }),
              () => new PaymentRequest([{ supportedMethods: "${A}/pay" }], { total: { label: "x", amount: { currency: "USD", value: "1" } } }).canMakePayment(),
            ];
            await Promise.all(tries.map((one) => (async () => one())().catch(() => {})));
            document.querySelector("pre").textContent = "tried";
          </script>`,
          reports,
        ),
      200,
    );
  });
  const oversight = overseen(({ address }) => (address === `${B}/early.js` ? { go: false } : undefined));
  assert.match(await visited(browser, pageAt(`${A}/`), oversight), /<pre>tried<\/pre>/);
  await sleep(500);
  const ruled = new Set(oversight.asked.map(({ address }) => address));
  assert.ok(net.got.some(({ path }) => path === "/data"));
  for (const got of net.got) {
    assert.ok(ruled.has(`https://${got.host}${got.path}`), `${got.host}${got.path} was ruled on`);
    assert.equal(headerIn(got, "user-agent"), PRESENTING.identification, got.path);
  }
});

test("a dialog the page opens is dismissed, so that it is shown all the same", async () => {
  net.sites.set(HOST_A, (_, response) =>
    page(response, `<pre></pre><script>document.querySelector("pre").textContent = confirm("Go on?")</script>`),
  );
  assert.match(await visited(browser, pageAt(`${A}/`)), /<pre>false<\/pre>/);
});

test("a page that moves itself is ruled on as its document again, and one stopped there shows nothing", async () => {
  net.sites.set(HOST_A, (_, response) => page(response, `<script>location.href = "${B}/moved?to=1"</script>`));
  net.sites.set(HOST_B, (_, response) => page(response, "<p>moved</p>"));
  const oversight = overseen();
  const got = await browser.visit(pageAt(`${A}/`), oversight);
  assert.ok(got.ok && got.what === "rendered");
  assert.match(new TextDecoder().decode(got.document ?? undefined), /<p>moved<\/p>/);
  assert.equal(got.observed.servedFrom, `${B}/moved?to=1`);
  const moved: Leaving = { address: `${B}/moved?to=1`, given: "whole", for: "document", by: "page", kind: "document" };
  assert.deepEqual(
    oversight.asked.find(({ address }) => address === moved.address),
    moved,
  );
  const stops = overseen(({ address }) => (address.startsWith(B) ? { go: false } : undefined));
  assert.equal(await visited(browser, pageAt(`${A}/`), stops), "stopped");
});

test("a page the source refuses, or a file it offers in place of one, is told of with no document", async () => {
  net.sites.set(HOST_A, (_, response, { path }) => {
    if (path === "/busy")
      response.writeHead(429, { "retry-after": "120", "content-type": "text/html" }).end("<p>later");
    else response.writeHead(200, { "content-type": "application/pdf", "content-disposition": "attachment" }).end("pdf");
  });
  const oversight = overseen();
  for (const [path, status] of [
    ["/busy", 429],
    ["/file", 200],
  ] as const) {
    const got = await browser.visit(pageAt(A + path), oversight);
    assert.ok(got.ok && got.what === "rendered");
    assert.deepEqual([got.observed.status, got.document], [status, null]);
  }
  assert.deepEqual(oversight.heard[0], [HOST_A, 429, "120"]);
});

test("whether a page asks for a password is seen from its fields, in a frame or a closed-off part of it too, and never from its words", async () => {
  const asks = async (html: string): Promise<boolean> => {
    net.sites.set(HOST_A, (_, response) => page(response, html));
    net.sites.set(HOST_B, (_, response) => page(response, "<input type=password>"));
    const got = await browser.visit(pageAt(`${A}/`), overseen());
    assert.ok(got.ok && got.what === "rendered");
    return got.asksPassword;
  };
  assert.equal(await asks("<form>Name <input> <input type=password></form>"), true);
  assert.equal(await asks(`<iframe src="${B}/"></iframe>`), true);
  assert.equal(
    await asks(
      `<div></div><script>document.querySelector("div").attachShadow({ mode: "open" }).innerHTML = "<input type=password>"</script>`,
    ),
    true,
  );
  assert.equal(
    await asks("<h1>Sign in</h1>Enter your password: <input><div hidden><input type=password></div>"),
    false,
  );
});

test("what takes a page's loads may fail, which ends the visit and is not hidden", async () => {
  net.sites.set(HOST_A, (_, response) => page(response, `<img src="/i.png">`));
  const fault = new Error("the caller's own");
  let taken = 0;
  await assert.rejects(
    browser.visit(
      pageAt(`${A}/`, {
        take: async () => {
          taken++;
          throw fault;
        },
      }),
      overseen(),
    ),
    fault,
  );
  await sleep(200);
  assert.equal(taken, 1);
});

test("a visit in no one's browser remembers nothing for the next", async () => {
  net.sites.set(HOST_A, (_, response) =>
    page(
      response,
      `<pre></pre><script>document.querySelector("pre").textContent = document.cookie + (localStorage.k ?? ""); localStorage.k = "kept"</script>`,
      {
        "set-cookie": "a=1; Max-Age=1000",
      },
    ),
  );
  assert.match(await visited(browser, pageAt(`${A}/`)), /<pre>a=1<\/pre>/);
  assert.match(await visited(browser, pageAt(`${A}/`)), /<pre>a=1<\/pre>/);
  assert.deepEqual(
    net.got.filter(({ path }) => path === "/").map((got) => headerIn(got, "cookie")),
    [undefined, undefined],
  );
});

// ---- the copy's own limits ----

// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
test("so many pages are open at once in the whole copy, and the next is told when to ask again", {
  timeout: 120_000,
}, async () => {
  let let_go: () => void = () => {};
  const held = new Promise<undefined>((resolve) => {
    let_go = () => resolve(undefined);
  });
  let waiting = 0;
  const waits = overseen(async () => {
    waiting++;
    return (await held) as never;
  });
  // The visit of the test before may still be leaving its place.
  const once = async (): Promise<string> => {
    const got = await visited(browser, documentAt(`${A}/`), waits);
    return got === "browser-full" ? sleep(50).then(once) : got;
  };
  const under = Array.from({ length: browserLimits.pagesAtOnce }, once);
  await until(() => waiting === browserLimits.pagesAtOnce);
  const oversight = overseen();
  const refused = await browser.visit(documentAt(`${A}/`), oversight);
  assert.ok(!refused.ok && refused.code === "browser-full" && Date.parse(refused.until) > Date.now());
  assert.deepEqual([oversight.asked, net.got], [[], []]);
  let_go();
  for (const one of await Promise.all(under)) assert.match(one, /<title>nothing/);
  for (const name of running()) if (name !== "pages-0") await kill(name);
});

test("a container that ends under a visit is told as that", async () => {
  net.sites.set(HOST_A, () => void kill("pages-0"));
  assert.equal(await visited(browser, documentAt(`${A}/`)), "browser-stopped");
  // So is one that ends while the body is read, which the source did not break off.
  net.sites.set(HOST_A, (_, response) => {
    response.writeHead(200, { "content-type": "text/plain", "content-length": 2000 });
    response.write(Buffer.alloc(1000));
  });
  const got = await browser.visit(documentAt(`${A}/`), overseen());
  assert.ok(got.ok && got.what === "document");
  await kill("pages-0");
  await assert.rejects(textIn(got.body), { cause: "browser-stopped" });
  net.sites.set(HOST_A, (_, response) => page(response, "awake again"));
  assert.equal(await visited(browser, documentAt(`${A}/`)), "awake again");
});

test("an engine that does not start is told as the copy's own failing, and no source is asked", async () => {
  const none = rig(net, { program: "/bin/false" });
  assert.deepEqual(await none.browser.visit(documentAt(`${A}/`), overseen()), {
    ok: false,
    code: "browser-not-started",
  });
  assert.deepEqual(net.got, []);
  await none.close();
});
