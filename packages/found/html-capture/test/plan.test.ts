import assert from "node:assert/strict";
import { test } from "node:test";
import {
  beginCapture,
  captureLimits,
  type KnownAsset,
  nextFetch,
  pageBounds,
  planJson,
  readPlan,
  resumeCapture,
  settleFetch,
} from "../contract.ts";
import {
  BASE,
  enc,
  FAILED,
  full,
  isPublic,
  must,
  NOW,
  ORIGIN,
  PlatformLimit,
  REFUSED,
  run,
  SKIPPED,
} from "./support.ts";

const path = (u: string) => u.replace(ORIGIN, "");

test("references are fetched in priority order, furniture after the document's own of the same kind", () => {
  const html = `<body><nav><link rel="stylesheet" href="/nav.css"><link rel="icon" href="/nav.ico"></nav>
<main><script src="/a.js"></script><video src="/m.mp4"></video><img src="/i1.png"><link rel="icon" href="/i.ico">
<div style="background:url(/ca.png)"></div><link rel="preload" as="font" href="/f.woff">
<link rel="stylesheet" href="/s.css"><img src="/i2.png"></main></body>`;
  assert.deepEqual(run(html).calls.map(path), [
    "/s.css",
    "/nav.css",
    "/ca.png",
    "/f.woff",
    "/i.ico",
    "/nav.ico",
    "/i1.png",
    "/i2.png",
    "/m.mp4",
    "/a.js",
  ]);
  const cut = run(html, { limits: { count: 3 } });
  assert.deepEqual(cut.calls.map(path), ["/s.css", "/nav.css", "/ca.png"]);
  assert.equal(must(cut, "/a.js").reason, "cap_reached", "the least necessary is the one given up");
});

test("after the fetch count every further reference is cap_reached, unfetched, and the capture is truncated", () => {
  const html = `<main>${[1, 2, 3, 4, 5].map((i) => `<img src="/n${i}.png">`).join("")}</main>`;
  const r = run(html, { limits: { count: 2 } });
  assert.equal(r.calls.length, 2);
  const capped = r.result.records.filter((x) => x.reason === "cap_reached");
  assert.equal(capped.length, 3);
  assert.ok(capped.every((x) => x.ok === false && x.bound === 2));
  assert.equal(r.result.truncated, true);
  assert.equal(r.manifest.truncated, true);
  assert.equal(r.result.complete, false);
});

// canon:mqs8ht — A failed supporting file is recorded as failed
test("an oversized body is too_large and not kept; once the budget is spent the rest are budget_exhausted", () => {
  const big = new Uint8Array(50).fill(1);
  const a = run(`<main><img src="/big.png"><img src="/ok.png"></main>`, {
    limits: { partBytes: 40 },
    site: { [full("/big.png")]: { bytes: big, contentType: "image/png" } },
  });
  const b0 = must(a, "/big.png");
  assert.deepEqual([b0.ok, b0.reason, b0.size, b0.bound], [false, "too_large", 50, 40]);
  assert.equal(b0.sha256, undefined);
  assert.ok(![...a.puts.values()].includes(big));
  assert.equal(must(a, "/ok.png").ok, true);

  const b = run(`<main><img src="/a.png"><img src="/b.png"><img src="/c.png"></main>`, {
    limits: { budgetBytes: 10 },
    site: { [full("/a.png")]: { bytes: new Uint8Array(10), contentType: "image/png" } },
  });
  assert.equal(must(b, "/a.png").ok, true);
  for (const p of ["/b.png", "/c.png"])
    assert.deepEqual([must(b, p).reason, must(b, p).bound], ["budget_exhausted", 10]);
  assert.equal(b.calls.length, 1);
  assert.equal(b.result.budgetExhausted, true);
});

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("refused schemes, unresolvable references and fenced locators are recorded and never fetched", () => {
  const schemes = [
    "javascript:",
    "data:",
    "blob:",
    "about:",
    "mailto:",
    "tel:",
    "file:",
    "ftp:",
    "ws:",
    "wss:",
    "chrome:",
    "chrome-extension:",
    "view-source:",
  ];
  const html = `<main>${schemes.map((s, i) => `<img src="${s}x${i}">`).join("")}<img src="https://exa mple.org/u.png"><img src="https://localhost/p.png"><img src="http://example.org/h.png"></main>`;
  const r = run(html);
  assert.equal(r.calls.length, 0);
  for (const [i, s] of schemes.entries()) {
    const x = r.result.records.find((y) => y.url === `${s}x${i}`);
    assert.deepEqual([x?.ok, x?.reason, x?.scheme], [false, "refused_scheme", s]);
  }
  const u = r.result.records.find((y) => y.url === "https://exa mple.org/u.png");
  assert.deepEqual([u?.reason, u?.final], ["unresolvable", true]);
  assert.equal(must(r, "https://localhost/p.png").reason, "refused_locator");
  assert.equal(must(r, "http://example.org/h.png").reason, "refused_locator");
});

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
test("the document boundary: layout always fetched, third-party script, image and media not, furniture images not", () => {
  const html = `<body><footer><link rel="stylesheet" href="https://cdn.other.net/f.css"><img src="/logo.png">
<img src="/shared.png"><link rel="icon" href="https://cdn.other.net/i.ico"></footer>
<main><script src="https://ads.other.net/ad.js"></script><img src="https://ads.other.net/px.png">
<video src="https://ads.other.net/v.mp4"></video><script src="/own.js"></script><img src="/shared.png"></main></body>`;
  const r = run(html);
  assert.equal(must(r, "https://cdn.other.net/f.css").ok, true);
  assert.equal(must(r, "https://cdn.other.net/i.ico").ok, true);
  for (const u of ["https://ads.other.net/ad.js", "https://ads.other.net/px.png", "https://ads.other.net/v.mp4"]) {
    assert.equal(must(r, u).reason, "third_party");
    assert.ok(!r.calls.includes(u));
  }
  assert.equal(must(r, "/logo.png").reason, "outside_the_document");
  assert.ok(!r.calls.includes(full("/logo.png")));
  assert.equal(must(r, "/shared.png").ok, true, "the same image found in a body region is fetched");
  const own = must(r, "/own.js");
  assert.equal(own.ok, true);
  assert.ok(!r.result.companion.includes(`about:capture#${own.sha256}`));
  assert.match(r.result.companion, /about:capture#unavailable/);
});

test("stylesheets and their assets are fetched whatever region they are in", () => {
  const site = { [full("/nav.css")]: ".n{background:url(/sprite.png)}" };
  const r = run(
    `<nav><link rel="stylesheet" href="/nav.css"><div style="background:url(/nbg.png)"></div>
<link rel="preload" as="font" href="/f.woff"><link rel="icon" href="/i.ico"></nav>`,
    { site },
  );
  for (const p of ["/nav.css", "/sprite.png", "/nbg.png", "/f.woff", "/i.ico"]) {
    assert.equal(must(r, p).ok, true, p);
    assert.equal(must(r, p).region, "furniture", p);
  }
});

test("one resolved address is fetched once, and every reference to it resolves to the same record", () => {
  const r = run(`<main><img src="/x.png"><img src="https://example.org/x.png"><img src="/x.png#y"></main>`);
  assert.equal(r.calls.length, 1);
  assert.equal(r.rec("/x.png").length, 1);
  const sha = must(r, "/x.png").sha256;
  assert.equal(r.result.companion.split(`about:capture#${sha}`).length - 1, 3);
  assert.equal(must(r, "/x.png").addressNorm, "https://example.org/x.png");
});

test("the fence is asked of every reference at every depth", () => {
  const site = {
    [full("/s.css")]: "@import '/t.css'; .a{background:url(https://localhost/p.png)} .b{background:url(/ok.png)}",
    [full("/t.css")]: "",
  };
  const r = run(`<head><link rel="stylesheet" href="/s.css"></head>`, { site });
  for (const x of r.result.records) if (x.url.startsWith("http")) assert.ok(r.checked.includes(x.url), x.url);
  assert.equal(must(r, "https://localhost/p.png").reason, "refused_locator");
  assert.ok(!r.calls.includes("https://localhost/p.png"));
  assert.deepEqual(
    must(r, "/s.css").rewrite?.map((w) => [w.ref, w.sha256 === null]),
    [
      ["/t.css", false],
      ["https://localhost/p.png", true],
      ["/ok.png", false],
    ],
    "the stylesheet learns what each of its references resolved to, a refusal included",
  );
});

test("a known platform ceiling holds back before the limit; a refused request is recorded once and observed", () => {
  const html = `<main>${Array.from({ length: 12 }, (_, i) => `<img src="/n${i}.png">`).join("")}</main>`;
  const k = run(html, { platformCeiling: 10, platformMargin: 2, alreadySpent: 1 });
  assert.equal(k.calls.length, 7);
  assert.equal(k.result.records.filter((x) => x.reason === "deferred").length, 5);
  assert.equal(k.result.platform.limited, false);
  assert.equal(k.result.platform.observedCeiling, null);
  assert.equal(run(html, { platformCeiling: 10 }).calls.length, 4, "the margin defaults to 5 and the spent to 1");

  let n = 0;
  const site = Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => [
      full(`/n${i}.png`),
      () => {
        if (++n > 3) throw new PlatformLimit();
        return { bytes: enc(`x${n}`), contentType: "image/png" };
      },
    ]),
  );
  const t = run(html, { site, alreadySpent: 1 });
  assert.equal(t.calls.length, 4, "never asked again after the refusal");
  assert.equal(t.result.platform.limited, true);
  assert.equal(t.result.platform.observedCeiling, 5);
  assert.equal(t.result.records.filter((x) => x.reason === "platform_limit").length, 1, "recorded once");
  assert.equal(t.result.records.filter((x) => x.reason === "deferred").length, 8);
  assert.equal(t.result.records.filter((x) => x.reason === "fetch_failed").length, 0);
  const plain = run("<main><img src=/e.png></main>", {
    site: {
      [full("/e.png")]: () => {
        throw new Error("boom");
      },
    },
  });
  assert.equal(must(plain, "/e.png").reason, "fetch_failed");
  assert.equal(plain.result.platform.limited, false);
});

test("reused furniture says so, with the capture that fetched it; evidence kinds are always fetched", () => {
  const known: KnownAsset = {
    sha256: "c".repeat(64),
    size: 9,
    contentType: "text/css",
    documents: 2,
    lastFetched: "2026-09-26T06:00:00Z",
    lastFetchedBy: "capture-7",
    stableSince: "2026-09-01T00:00:00Z",
  };
  const lookup =
    (over: Partial<KnownAsset> = {}) =>
    (a: string): KnownAsset | null =>
      /\.(css|ico|js|png|mp4)$/.test(a) && !a.includes("from-reused") ? { ...known, ...over } : null;
  const html = `<main><link rel="stylesheet" href="/s.css"><link rel="icon" href="/i.ico"><img src="/img.png">
<script src="/a.js"></script><video src="/v.mp4"></video></main>`;
  const r = run(html, { siteLookup: lookup(), readBack: () => ".z{background:url(/from-reused.png)}" });
  for (const p of ["/s.css", "/i.ico"]) {
    const x = must(r, p);
    assert.deepEqual(
      [x.ok, x.fetchedThisCapture, x.reusedFrom, x.reusedFromFetchedAt, x.fetchedAt],
      [true, false, "capture-7", "2026-09-26T06:00:00Z", undefined],
    );
    assert.ok(!r.calls.includes(full(p)));
  }
  for (const p of ["/img.png", "/a.js", "/v.mp4"]) assert.equal(must(r, p).fetchedThisCapture, true, p);
  assert.equal(must(r, "/from-reused.png").ok, true, "a reused stylesheet's own references are still read");
  assert.equal(r.result.counts.reused, 2);
  const unnamed = run(html, { siteLookup: () => ({ ...known, lastFetchedBy: null }) });
  assert.equal(must(unnamed, "/s.css").reusedFrom, null);
  const stale = run(html, { siteLookup: lookup({ lastFetched: "2026-09-25T11:00:00Z" }) });
  assert.equal(must(stale, "/s.css").fetchedThisCapture, true, "outside the default 24 hours");
  const wide = run(html, { siteLookup: lookup({ lastFetched: "2026-09-25T11:00:00Z" }), freshWindowMs: 48 * 3600e3 });
  assert.equal(must(wide, "/s.css").fetchedThisCapture, false);
  const single = run(html, { siteLookup: lookup({ documents: 1 }) });
  assert.equal(must(single, "/s.css").fetchedThisCapture, true, "the floor defaults to 2");
  const floor = run(html, { siteLookup: lookup({ documents: 2 }), minDocuments: 3 });
  assert.equal(must(floor, "/s.css").fetchedThisCapture, true);
  const past = run(html, {
    siteLookup: lookup({ lastFetched: "2019-01-01T06:00:00Z" }),
    now: "2019-01-01T12:00:00Z",
  });
  assert.equal(must(past, "/s.css").fetchedThisCapture, false, "the window is measured from the instant given");
});

test("a resumed capture keeps what was recorded, restores the work list and replaces each held-back row", () => {
  const html = `<main><a href="/other">o</a>${Array.from({ length: 6 }, (_, i) => `<img src="/n${i}.png">`).join("")}</main>`;
  const first = run(html, { platformCeiling: 9 });
  assert.equal(first.calls.length, 3);
  assert.notEqual(first.resumeState, null);
  const second = run(html, { resume: first.resumeState });
  assert.deepEqual(second.calls.map(path), ["/n3.png", "/n4.png", "/n5.png"]);
  assert.equal(second.result.records.length, 6);
  assert.equal(second.result.records.filter((x) => x.reason === "deferred").length, 0);
  assert.ok(second.result.records.every((x) => x.ok));
  assert.equal(second.result.links.filter((l) => l.type === "deferred").length, 1);
  assert.equal(second.result.complete, true);
  assert.equal(second.resumeState, null);

  let n = 0;
  const site = {
    [full("/n1.png")]: () => {
      if (++n === 1) throw new PlatformLimit();
      return { bytes: enc("n1") };
    },
  };
  const t = run(html, { site });
  const again = run(html, { site, resume: t.resumeState });
  assert.equal(must(again, "/n1.png").ok, true, "the part the runtime refused is retried, not lost");
  assert.equal(again.result.records.filter((x) => x.reason === "platform_limit" || x.reason === "deferred").length, 0);
});

test("a capture is outstanding exactly when something was held back", () => {
  const html = "<main><img src=/a.png><img src=/b.png></main>";
  assert.equal(run(html).result.outstanding, 0);
  const d = run(html, { platformCeiling: 7 });
  assert.equal(d.result.outstanding, 1);
  assert.equal(d.result.complete, false);
});

// canon:61jach — A rendered capture's completeness is stated apart from its grade
test("one bucket per record, completeness, and the fetch spread per clock", () => {
  const html = `<body><nav><img src="/nav.png"></nav><main><img srcset="/a.png 1x, /b.png 2x">
<img src="https://ads.other.net/p.png"><img src="data:x"><img src="https://localhost/q.png"><img src="https://exa mple.org/u">
<img src="/404.png"><img src="/cool.png"><img src="/ok.png"><link rel="stylesheet" href="/s.css"></main></body>`;
  const site = {
    [full("/404.png")]: { ok: false, status: 404 } as const,
    [full("/cool.png")]: { ok: false, status: 0, reason: "host_cooling_off" } as const,
  };
  const r = run(html, {
    site,
    siteLookup: (a) =>
      a.endsWith("/s.css") ? { sha256: "d".repeat(64), documents: 3, lastFetched: "2026-09-26T10:00:00Z" } : null,
  });
  for (const x of r.result.records) {
    const reason = String(x.reason);
    const hits = [
      x.ok,
      !x.ok && FAILED.includes(reason),
      !x.ok && REFUSED.includes(reason),
      !x.ok && SKIPPED.includes(reason),
    ];
    assert.equal(hits.filter(Boolean).length, 1, `${x.url} ${reason}`);
  }
  const c = r.result.counts;
  assert.equal(c.fetched + c.failed + c.refused + c.skipped, r.result.records.length);
  assert.equal(r.result.complete, true);
  const sp = r.result.spread;
  assert.equal(sp.state, "two_clocks_not_compared");
  assert.deepEqual([sp.earliest, sp.latest], [null, null]);
  assert.equal(sp.clocks.record?.earliest, "2026-09-26T10:00:00Z");
  assert.equal(sp.clocks.capture?.earliest, NOW);
  const one = run("<main><img src=/a.png></main>");
  assert.deepEqual([one.result.spread.state, one.result.spread.clock], ["one_clock", "capture"]);
  for (const [opt, why] of [
    [{ limits: { count: 1 } }, "count"],
    [{ limits: { budgetBytes: 1 } }, "budget"],
    [{ platformCeiling: 7 }, "deferred"],
  ] as const)
    assert.equal(run("<main><img src=/a.png><img src=/b.png></main>", opt).result.complete, false, why);
});

test("only a record whose fetch was issued in this capture carries fetchedAt", () => {
  const html = `<body><nav><img src="/nav.png"></nav><main><link rel="stylesheet" href="/s.css">
<img srcset="/a.png 1x, /b.png 2x"><img src="https://ads.other.net/p.png"><img src="data:x">
<img src="https://localhost/q.png"><img src="https://exa mple.org/u"><img src="/404.png"><img src="/big.png">${Array.from(
    { length: 8 },
    (_, i) => `<img src="/n${i}.png">`,
  ).join("")}</main></body>`;
  const site = {
    [full("/404.png")]: { ok: false, status: 404 } as const,
    [full("/big.png")]: { bytes: new Uint8Array(99) },
  };
  const lookup = (a: string) =>
    a.endsWith("/s.css") ? { sha256: "d".repeat(64), documents: 3, lastFetched: "2026-09-26T10:00:00Z" } : null;
  const check = (r: ReturnType<typeof run>) => {
    for (const x of r.result.records) {
      const issued = r.calls.includes(x.url) && x.reason !== "platform_limit";
      assert.equal("fetchedAt" in x, issued, `${x.url} ${x.reason ?? "ok"}`);
      if (issued) assert.equal(x.fetchedAt, NOW);
      assert.equal(x.consideredAt, NOW);
    }
  };
  const a = run(html, { site, siteLookup: lookup, limits: { partBytes: 50, count: 6 } });
  assert.ok(a.result.records.some((x) => x.reason === "cap_reached"));
  assert.ok(a.result.records.some((x) => x.fetchedThisCapture === false));
  check(a);
  const b = run(html, { site, limits: { partBytes: 50, budgetBytes: 1 } });
  assert.ok(b.result.records.some((x) => x.reason === "budget_exhausted"));
  check(b);
  const c = run(html, { site, limits: { partBytes: 50 }, platformCeiling: 10 });
  assert.ok(c.result.records.some((x) => x.reason === "deferred"));
  check(c);
  const d = run(html, {
    limits: { partBytes: 50 },
    site: {
      ...site,
      [full("/n2.png")]: () => {
        throw new PlatformLimit();
      },
    },
  });
  assert.ok(d.result.records.some((x) => x.reason === "platform_limit"));
  check(d);
});

// canon:mqs8ht — A failed supporting file is recorded as failed
test("every record not held names a reason from the closed set, never the source's refusal for our own choice", () => {
  const html = `<body><nav><img src="/nav.png"></nav><main><img srcset="/a.png 1x, /b.png 2x"><img src="https://ads.other.net/p.png">
<img src="/cool.png"><img src="/404.png"><img src="/x.png"><img src="/y.png"></main></body>`;
  const site = {
    [full("/cool.png")]: { ok: false, status: 0, reason: "host_cooling_off" } as const,
    [full("/404.png")]: { ok: false, status: 404 } as const,
  };
  const r = run(html, { site, limits: { count: 4 } });
  for (const x of r.result.records.filter((y) => !y.ok))
    assert.ok([...FAILED, ...REFUSED, ...SKIPPED].includes(String(x.reason)), x.reason);
  assert.deepEqual(
    [must(r, "/cool.png").reason, must(r, "/cool.png").fetchReason],
    ["fetch_failed", "host_cooling_off"],
  );
  assert.equal(must(r, "/404.png").reason, "source_refused");
  assert.equal(must(r, "/404.png").status, 404);
  for (const p of ["/nav.png", "/a.png"]) assert.notEqual(must(r, p).reason, "source_refused");
  assert.equal(r.result.records.filter((x) => x.reason === "source_refused").length, 1);
});

test("the honesty fields are never approximated", () => {
  const r = run("<main><link rel=stylesheet href=/s.css><img src=/a.png></main>", {
    siteLookup: (a) =>
      a.endsWith("/s.css") ? { sha256: "d".repeat(64), documents: 2, lastFetched: "2026-09-26T11:00:00Z" } : null,
  });
  for (const x of r.result.records.filter((y) => y.ok)) assert.equal(x.fetchedThisCapture, x.url.endsWith("/a.png"));
  assert.equal(r.result.records.find((x) => x.fetchedThisCapture === false)?.reusedFrom, null);
  assert.equal(r.result.platform.observedCeiling, null);
  assert.equal(r.result.platform.limited, false);
});

test("the spending limits, and a page naming more than the fetch count gets exactly that many fetches", () => {
  assert.deepEqual(captureLimits, {
    count: 400,
    partBytes: 8 * 1024 * 1024,
    budgetBytes: 64 * 1024 * 1024,
    cssDepth: 2,
  });
  assert.ok(Object.isFrozen(captureLimits));
  const N = 457;
  const r = run(`<main>${Array.from({ length: N }, (_, i) => `<img src="/n${i}.png">`).join("")}</main>`);
  assert.equal(r.calls.length, 400);
  assert.equal(new Set(r.calls).size, 400);
  assert.equal(r.result.records.length, N);
  const capped = r.result.records.filter((x) => x.reason === "cap_reached");
  assert.equal(capped.length, N - 400);
  for (const x of capped) {
    assert.deepEqual([x.ok, x.bound], [false, 400], x.url);
    assert.ok(!r.calls.includes(x.url));
  }
  assert.equal(r.result.attempted, 400);
  assert.deepEqual(r.result.limits, captureLimits);
  assert.equal(r.result.platform.ceilingUsed, null, "no platform number is declared");
});

test("a limit above the spending limits, or not a whole number, is refused; so is a page address that does not parse", () => {
  for (const limits of [{ count: 401 }, { partBytes: -1 }, { cssDepth: 1.5 }, { budgetBytes: Number.NaN }])
    assert.equal((beginCapture({ html: "", base: BASE }, { limits }) as { code?: string }).code, "limit_invalid");
  assert.deepEqual(beginCapture({ html: "", base: BASE }, { platformCeiling: -3 }), {
    ok: false,
    code: "limit_invalid",
    limit: "platformCeiling",
  });
  assert.deepEqual(beginCapture({ html: "", base: "not an address" }), { ok: false, code: "base_invalid" });
  const big = beginCapture({ html: "<img src=/a.png>".repeat(10_001), base: BASE });
  assert.equal(big.ok ? null : big.code, "too_many_references");
});

test("the same step is given until it is settled, and settling with no step given is a defect", () => {
  const b = beginCapture({ html: "<main><img src=/a.png><img src=/b.png></main>", base: BASE });
  assert.ok(b.ok);
  const ctx = { fence: isPublic, at: NOW };
  const s1 = nextFetch(b.plan, ctx);
  assert.deepEqual(nextFetch(b.plan, ctx), s1);
  assert.equal(s1?.url, full("/a.png"));
  assert.equal(s1?.from, null);
  settleFetch(b.plan, { outcome: "failed", status: 500, fetchedAt: NOW });
  assert.equal(nextFetch(b.plan, ctx)?.url, full("/b.png"));
  settleFetch(b.plan, { outcome: "failed", fetchedAt: NOW });
  assert.equal(nextFetch(b.plan, ctx), null);
  assert.throws(() => settleFetch(b.plan, { outcome: "failed", fetchedAt: NOW }));
});

test("a plan stored mid-step reads back and goes on as if never stored; anything else reads as unreadable", () => {
  const html = `<head><link rel=stylesheet href=/s.css></head><main><img src=/a.png><a href="/x">x</a></main>`;
  const ctx = { fence: isPublic, at: NOW };
  const b = beginCapture({ html, base: BASE });
  assert.ok(b.ok);
  const s = nextFetch(b.plan, ctx);
  const bytes = enc(".q{background:url(q.png)}");
  settleFetch(b.plan, { outcome: "fetched", bytes, sha256: "e".repeat(64), contentType: "text/css", fetchedAt: NOW });
  nextFetch(b.plan, ctx);
  const stored = JSON.parse(JSON.stringify(planJson(b.plan)));
  const back = readPlan(stored);
  assert.ok(back.ok);
  assert.equal(s?.url, full("/s.css"));
  assert.deepEqual(nextFetch(back.plan, ctx), nextFetch(b.plan, ctx), "the pending step survives");
  assert.deepEqual(JSON.parse(JSON.stringify(planJson(back.plan))), stored);
  for (const bad of [
    null,
    [],
    { ...stored, version: "other" },
    { ...stored, records: [{ url: 1 }] },
    { ...stored, queue: [{ ...stored.queue[0], kind: "virus" }] },
    { ...stored, limits: { ...stored.limits, count: 1e9 } },
    { ...stored, refToUrl: [["a", 1]] },
  ])
    assert.deepEqual(readPlan(bad), { ok: false, code: "plan_unreadable" });
});

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
test("an attribute's character references are decoded before its address is resolved", () => {
  const r = run(
    `<main><img src="/a.png?x=1&amp;y=2"><img src="/b&#46;png"><a href="&#104;ttps://example.org/l?a=1&amp;b=2">l</a></main>`,
  );
  assert.deepEqual(r.calls, [full("/a.png?x=1&y=2"), full("/b.png")]);
  assert.deepEqual(
    r.result.links.map((l) => l.address),
    [full("/l?a=1&b=2")],
  );
  assert.ok(r.result.companion.includes(`data-href="${full("/l?a=1&amp;b=2")}"`), "written back as HTML writes it");
});

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
test("references resolve against the page's first <base href>, as a browser resolves them", () => {
  const r = run(`<head><base href="https://static.example.org/assets/"><base href="https://other.example/"></head>
<main><img src="a.png"><img src="/b.png"><a href="doc">d</a><a href="#top">t</a></main>`);
  assert.deepEqual(r.calls, ["https://static.example.org/assets/a.png", "https://static.example.org/b.png"]);
  assert.deepEqual(
    r.result.links.map((l) => [l.type, l.address]),
    [
      ["deferred", "https://static.example.org/assets/doc"],
      ["anchor", BASE],
    ],
  );
  const relative = run(`<head><base href="sub/"></head><main><img src="a.png"></main>`);
  assert.deepEqual(relative.calls, [full("/docs/sub/a.png")]);
  for (const ignored of ["javascript:x()", "data:text/html,x", ""]) {
    const x = run(`<head><base href="${ignored}"></head><main><img src="a.png"></main>`);
    assert.deepEqual(x.calls, [full("/docs/a.png")], ignored);
  }
  const inTemplate = run(
    `<template><base href="https://static.example.org/"></template><main><img src="a.png"></main>`,
  );
  assert.deepEqual(inTemplate.calls, [full("/docs/a.png")]);
  const stored = run(`<head><base href="https://static.example.org/"></head><main><img src="a.png"></main>`, {
    platformCeiling: 6,
  });
  assert.equal(stored.result.outstanding, 1);
  const resumed = run("", { resume: stored.resumeState });
  assert.deepEqual(
    resumed.calls,
    ["https://static.example.org/a.png"],
    "a stored plan keeps the base it resolved against",
  );
});

test("content a page never renders names no part: a template's, a title's, a text area's", () => {
  const r = run(`<head><title><img src="/title.png"></title></head><main><template><img src="/tpl.png">
<template><img src="/tpl2.png"></template><img src="/tpl3.png"></template><textarea><img src="/ta.png"></textarea>
<template><noscript><img src="/tns.png"></noscript></template><img src="/shown.png"></main>`);
  assert.deepEqual(r.calls, [full("/shown.png")]);
  assert.equal(r.result.records.length, 1);
});

// canon:61jach — A rendered capture's completeness is stated apart from its grade
test("one address is one record: a part the body fetched is not also recorded unfetched for the furniture", () => {
  const r = run(`<main><img src="/x.png"></main><nav><img src="/x.png"></nav><footer><img src="/f.png"></footer>`);
  assert.deepEqual(
    r.result.records.map((x) => [path(x.url), x.ok, x.reason ?? null]),
    [
      ["/x.png", true, null],
      ["/f.png", false, "outside_the_document"],
    ],
  );
  assert.deepEqual([r.result.counts.fetched, r.result.counts.skipped], [1, 1]);
  // A candidate collapsed out of one family that another reference shows is fetched, in its record's place.
  const c = run(`<main><img srcset="/c1.png 1x, /c2.png 2x"><img src="/c1.png"><img src="/c1.png"></main>`);
  assert.deepEqual(
    c.result.records.map((x) => [path(x.url), x.ok]),
    [
      ["/c2.png", true],
      ["/c1.png", true],
    ],
  );
  assert.deepEqual(c.calls, [full("/c2.png"), full("/c1.png")]);
  assert.equal(c.result.counts.skipped, 0);
  assert.ok(c.result.companion.includes(`<img src="about:capture#${must(c, "/c1.png").sha256}">`));
});

test("settling answers keep only for fetched bytes within the part bound, never for reused or oversized ones", () => {
  const b = beginCapture(
    {
      html: "<head><link rel=stylesheet href=/s.css></head><main><img src=/big.png><img src=/a.png></main>",
      base: BASE,
    },
    { limits: { partBytes: 4 } },
  );
  assert.ok(b.ok);
  const ctx = { fence: isPublic, at: NOW };
  assert.equal(nextFetch(b.plan, ctx)?.url, full("/s.css"));
  const known: KnownAsset = { sha256: "d".repeat(64), documents: 3, lastFetched: NOW };
  assert.deepEqual(settleFetch(b.plan, { outcome: "reused", known }), { keep: false });
  assert.equal(nextFetch(b.plan, ctx)?.url, full("/big.png"));
  const big = enc("12345");
  assert.deepEqual(settleFetch(b.plan, { outcome: "fetched", bytes: big, sha256: "b".repeat(64), fetchedAt: NOW }), {
    keep: false,
  });
  assert.equal(nextFetch(b.plan, ctx)?.url, full("/a.png"));
  assert.deepEqual(
    settleFetch(b.plan, { outcome: "fetched", bytes: enc("1"), sha256: "a".repeat(64), fetchedAt: NOW }),
    {
      keep: true,
    },
  );
});

test("resuming with a platform figure that is not a whole number is refused, and the plan is left as it was", () => {
  const b = beginCapture({ html: "<main><img src=/a.png></main>", base: BASE });
  assert.ok(b.ok);
  const before = JSON.stringify(planJson(b.plan));
  for (const [options, limit] of [
    [{ platformCeiling: -1 }, "platformCeiling"],
    [{ platformMargin: 1.5 }, "platformMargin"],
    [{ alreadySpent: Number.NaN }, "alreadySpent"],
  ] as const)
    assert.deepEqual(resumeCapture(b.plan, options), { ok: false, code: "limit_invalid", limit });
  assert.equal(JSON.stringify(planJson(b.plan)), before);
});

// canon:61jach — A rendered capture's completeness is stated apart from its grade
test("a stylesheet naming more parts than the references bound leaves room for is counted over it, and incomplete", () => {
  const css = ".a{background:url(/same.png)}".repeat(pageBounds.references.bound + 1);
  const r = run(`<head><link rel=stylesheet href=/s.css></head>`, { site: { [full("/s.css")]: css } });
  assert.equal(r.result.referencesOverBound, 2);
  assert.equal(r.manifest.referencesOverBound, 2);
  assert.deepEqual(r.calls, [full("/s.css"), full("/same.png")]);
  assert.deepEqual([r.result.truncated, r.result.outstanding, r.result.platform.limited], [false, 0, false]);
  assert.equal(r.result.complete, false);
});

test("stylesheets are read to the depth limit: at 0 and 1 a linked stylesheet is captured and not read", () => {
  const site = { [full("/s.css")]: "@import '/t.css'; .a{background:url(/bg.png)}", [full("/t.css")]: ".b{}" };
  const html = "<head><link rel=stylesheet href=/s.css><style>.c{background:url(/inline.png)}</style></head>";
  for (const cssDepth of [0, 1]) {
    const r = run(html, { site, limits: { cssDepth } });
    assert.deepEqual(r.calls, [full("/s.css"), full("/inline.png")], `cssDepth ${cssDepth}`);
    assert.equal(must(r, "/s.css").rewrite, undefined);
  }
  const two = run(html, { site, limits: { cssDepth: 2 } });
  assert.deepEqual(two.calls, [full("/s.css"), full("/t.css"), full("/inline.png"), full("/bg.png")]);
});
