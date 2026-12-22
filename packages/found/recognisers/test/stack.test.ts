// The stack axis: identification, the three digests, the byte comparison, fidelity, the profile record, and the catalog
// of change kinds.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bySeverity,
  change,
  changeCatalogue,
  compare,
  confidenceRank,
  confidences,
  digests,
  fidelity,
  isMeaningful,
  makeRegistry,
  type PageContext,
  profileRecord,
  type Recogniser,
  type StackHandler,
  stackRegistry,
  unescapeHtml,
  worstSignificance,
} from "../contract.ts";
import { shellHtml } from "./fixtures.ts";
import { calendarPage, enc, NOW, plainHtml, sha256, wordpressArticle } from "./support.ts";

const CAL = "https://r.test/Calendar.aspx";
const stacks = stackRegistry();
const handler = (key: string): StackHandler => stacks.all().find((h) => h.key === key) as StackHandler;
const clientRendered = handler("client_rendered");
const aspnetWebforms = handler("aspnet_webforms");
const wordpress = handler("wordpress");
const conservative = handler("conservative");
const LADDER = new Set(confidences);
const codes = (s: readonly { code: string }[]): string[] => s.map((x) => x.code);

// A stack no built-in handler resembles, defining no kind, registered after the built-ins.
const kindless: StackHandler = {
  key: "test_kindless",
  version: 1,
  textual: true,
  detect: (page) =>
    /X-KINDLESS-STACK/.test(page.context.text ?? "")
      ? { match: true, confidence: "certain", signals: [] }
      : { match: false, confidence: "none" },
};
stacks.register(kindless);

const CTXS: PageContext[] = [
  { text: `${shellHtml()}<link href="/wp-content/a.css"><link href="/wp-includes/b.js">` },
  { text: '<div id="app"></div><p>x</p>', headers: { "x-powered-by": "ASP.NET" } },
  { text: '<a href="/wp-content/x.css">x</a>', headers: { "x-powered-by": "ASP.NET" } },
  { text: plainHtml() },
  { text: calendarPage([["1", "B", "3/3/2026"]]), locator: CAL },
  { text: wordpressArticle(), locator: "https://news.test/2026/03/harbor/" },
  { text: wordpressArticle(), locator: "https://news.test/" },
  { text: shellHtml() },
  { text: "X-KINDLESS-STACK" },
  { text: "plain", headers: { server: "Microsoft-IIS/10" } },
  {},
];

// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
test("identify takes the first certain stack, else the most sure match, else the conservative handler at none with why", () => {
  assert.deepEqual(
    stacks
      .all()
      .slice(0, 4)
      .map((h) => h.key),
    ["client_rendered", "aspnet_webforms", "wordpress", "conservative"],
  );
  // a shell that is also certainly WordPress is a shell
  const a = stacks.identify(CTXS[0]);
  assert.equal(a.handler, clientRendered);
  assert.equal(a.confidence, "certain");
  assert.ok(a.considered.length === 1);
  const b = stacks.identify(CTXS[1]);
  assert.equal(b.handler, aspnetWebforms);
  assert.equal(b.confidence, "likely");
  assert.ok(b.considered.some((c) => c.key === "client_rendered" && c.confidence === "possible"));
  // equal confidence: the earlier registered wins
  const c = stacks.identify(CTXS[2]);
  assert.equal(c.handler, aspnetWebforms);
  assert.ok(c.considered.some((x) => x.key === "wordpress" && x.confidence === "likely"));
  for (const ctx of [CTXS[3], {}, null, undefined]) {
    const d = stacks.identify(ctx);
    assert.equal(d.handler, conservative);
    assert.equal(d.confidence, "none");
    assert.equal(d.why, "no_handler_recognised");
    assert.deepEqual(d.signals, []);
    assert.deepEqual(d.considered, []);
  }
  for (const ctx of CTXS) {
    const r = stacks.identify(ctx);
    assert.ok(stacks.all().includes(r.handler));
    if (r.confidence !== "none") assert.ok(!("why" in r));
  }
});

test("kind is the winning handler's classification of the address, and absent when it defines none", () => {
  const html = calendarPage([["1", "Harbor Commission", "3/3/2026"]]);
  assert.equal(stacks.identify({ text: html, locator: "https://x.test/MeetingDetail.aspx?ID=1" }).kind, "record");
  assert.equal(stacks.identify({ text: html, locator: "https://x.test/Calendar.aspx" }).kind, "index");
  assert.equal(stacks.identify({ text: html, locator: "https://x.test/Other.aspx" }).kind, "page");
  assert.equal(stacks.identify({ text: html, locator: "https://x.test/" }).kind, "unknown");
  assert.equal(
    stacks.identify({ text: wordpressArticle(), locator: "https://news.test/2026/03/harbor/" }).kind,
    "article",
  );
  assert.equal(stacks.identify({ text: wordpressArticle(), locator: "https://news.test/" }).kind, "index");
  assert.equal(stacks.identify({ text: shellHtml() }).kind, "shell");
  const k = stacks.identify({ text: "X-KINDLESS-STACK" });
  assert.equal(k.handler, kindless);
  assert.ok(!("kind" in k));
  // WordPress reads the page's own type and class when the address is silent
  const wp = (extra: string): string | undefined =>
    stacks.identify({
      text: `${extra}<link href="/wp-content/a.css"><link href="/wp-includes/b.js">`,
      locator: "https://n.test/x",
    }).kind;
  assert.equal(wp('<meta property="og:type" content="article">'), "article");
  assert.equal(wp('<meta property="og:type" content="article"><meta property="og:type" content="website">'), "page");
  assert.equal(wp('<body class="post single-post">'), "article");
  assert.equal(wp("<body>"), "page");
});

// canon:yrvfxq — One confidence ladder for every axis: certain, likely, possible, none
test("every confidence is one of the one ladder's four, ranked certain, likely, possible, none; anything else ranks with none", () => {
  for (const ctx of CTXS) {
    const id = stacks.identify(ctx);
    assert.ok(LADDER.has(id.confidence));
    for (const c of id.considered) assert.ok(c.confidence !== null && LADDER.has(c.confidence));
  }
  assert.deepEqual(confidences, ["certain", "likely", "possible", "none"]);
  for (let i = 1; i < confidences.length; i++)
    assert.ok(confidenceRank(confidences[i - 1]) > confidenceRank(confidences[i]));
  for (const u of [undefined, null, "", "CERTAIN", "sure", "constructor", "toString", "__proto__", 3, {}, []])
    assert.equal(confidenceRank(u), confidenceRank("none"));
});

// canon:0sz3k9 — Every axis uses one recognizer shape
// canon:bh8kb5 — Adding a stack, a content type, a format or an axis is writing a recognizer and registering it
test("a registry appends in order, answers the first certain, else the most sure, else its fallback, and passes a detect's throw", () => {
  type Ctx = { hits?: string[] };
  const m = (key: string, confidence: "certain" | "likely" | "possible", extra: object = {}): Recogniser<Ctx> => ({
    key,
    version: 1,
    ...extra,
    detect: (ctx) =>
      (ctx.hits ?? []).includes(key)
        ? { match: true, confidence, signals: [{ code: "generator", text: key }] }
        : { match: false, confidence: "none" },
  });
  const reg = makeRegistry<Ctx, Recogniser<Ctx>>();
  const A = m("a", "likely");
  const B = m("b", "certain");
  const C = m("c", "likely");
  const D = m("d", "certain");
  const F = m("f", "certain", { fallback: true });
  const Z = m("z", "possible");
  for (const x of [A, B, C, D, F, Z]) assert.equal(reg.register(x), x);
  assert.deepEqual(reg.all(), [A, B, C, D, F, Z]);
  reg.all().pop();
  assert.equal(reg.all().length, 6);
  const r1 = reg.recognise({ hits: ["a", "b", "d"] });
  assert.equal(r1.member, B);
  assert.equal(r1.confidence, "certain");
  assert.equal(r1.matched, true);
  assert.deepEqual(
    r1.considered.map((c) => [c.key, c.confidence]),
    [
      ["a", "likely"],
      ["b", "certain"],
    ],
  );
  const r2 = reg.recognise({ hits: ["z", "c", "a"] });
  assert.equal(r2.member, A);
  assert.deepEqual(
    r2.considered.map((c) => c.key),
    ["a", "c", "z"],
  );
  assert.deepEqual(reg.recognise({ hits: [] }), {
    member: F,
    confidence: "none",
    signals: [],
    considered: [],
    matched: false,
  });
  const last = makeRegistry<Ctx, Recogniser<Ctx>>();
  for (const x of [A, B, C]) last.register(x);
  assert.equal(last.fallbackMember(), C);
  assert.equal(last.recognise({}).member, C);
  const bad = makeRegistry<Ctx, Recogniser<Ctx>>();
  bad.register({
    key: "boom",
    version: 1,
    detect: () => {
      throw new RangeError("boom");
    },
  });
  assert.throws(() => bad.recognise({}), RangeError);
});

test("the identity digest is always the SHA-256 of the bytes", () => {
  const nonText: StackHandler = {
    key: "bin",
    version: 1,
    textual: false,
    detect: () => ({ match: false, confidence: "none" }),
  };
  for (const [bytes, h] of [
    [enc(calendarPage([["1", "B", "3/3/2026"]])), aspnetWebforms],
    [enc("plain"), conservative],
    [new Uint8Array([0, 255, 1]), nonText],
    [enc(shellHtml()), clientRendered],
    [enc(wordpressArticle()), wordpress],
    [new Uint8Array([]), conservative],
  ] as const)
    assert.equal(digests(bytes, h).identity, sha256(bytes));
});

test("a handler that is not textual gives rendition and evidentiary equal to identity", () => {
  const bytes = new Uint8Array([37, 80, 68, 70, 0, 1, 2]);
  const h: StackHandler = {
    key: "bin",
    version: 1,
    textual: false,
    detect: () => ({ match: false, confidence: "none" }),
    rules: () => [{ key: "x", region: "mechanical", patterns: [/()(.)()/g] }],
  };
  const d = digests(bytes, h);
  assert.equal(d.rendition, d.identity);
  assert.equal(d.evidentiary, d.identity);
  assert.equal(d.textual, false);
});

test("rendition is after the mechanical rules, evidentiary after the boundary or the presentational rules", () => {
  const row: [string, string, string][] = [["1", "B", "3/3/2026"]];
  const a = digests(enc(calendarPage(row, { state: "AAA" })), aspnetWebforms);
  const b = digests(enc(calendarPage(row, { state: "BBB" })), aspnetWebforms);
  assert.notEqual(a.identity, b.identity);
  assert.equal(a.rendition, b.rendition);
  assert.equal(a.evidentiary, b.evidentiary);
  assert.equal(a.textual, true);
  assert.ok((a.mechanicalBytes ?? 0) > 0);
  assert.ok(a.applied.some((x) => x.rule === "webforms_page_state" && x.region === "mechanical"));
  const c = digests(enc(calendarPage(row, { header: "one" })), aspnetWebforms);
  const d = digests(enc(calendarPage(row, { header: "two" })), aspnetWebforms);
  assert.notEqual(c.rendition, d.rendition);
  assert.equal(c.evidentiary, d.evidentiary);
  assert.ok(c.applied.some((x) => x.rule === "outside_the_document" && x.region === "presentational"));
  assert.equal(c.boundaryMissed, false);
  assert.notEqual(digests(enc(calendarPage([["1", "C", "3/3/2026"]])), aspnetWebforms).evidentiary, c.evidentiary);
  const nb: StackHandler = {
    key: "nb",
    version: 1,
    textual: true,
    detect: () => ({ match: false, confidence: "none" }),
    rules: () => [{ key: "chrome", region: "presentational", patterns: [/(<nav>)([\s\S]*?)(<\/nav>)/g] }],
  };
  const e = digests(enc("<nav>one</nav><p>body</p>"), nb);
  const f = digests(enc("<nav>two</nav><p>body</p>"), nb);
  const g = digests(enc("<nav>two</nav><p>other</p>"), nb);
  assert.equal(e.evidentiary, f.evidentiary);
  assert.notEqual(f.evidentiary, g.evidentiary);
  assert.notEqual(e.rendition, f.rendition);
  assert.ok((e.presentationalBytes ?? 0) > 0);
  assert.equal(e.rendition, sha256("<nav>one</nav><p>body</p>"));
  const ctx = { locator: "https://news.test/2026/03/harbor/" };
  assert.equal(
    digests(enc(wordpressArticle({ nav: "Home" })), wordpress, ctx).evidentiary,
    digests(enc(wordpressArticle({ nav: "Home | Sports" })), wordpress, ctx).evidentiary,
  );
});

test("a declared boundary that misses normalizes nothing beyond the machinery, and says so", () => {
  const noArticle = (nav: string): string =>
    `<html><head><meta name="generator" content="WordPress 6.5"></head><body><nav>${nav}</nav><div>The harbor reopened.</div><footer>f</footer></body></html>`;
  const ctx = { locator: "https://news.test/2026/03/harbor/" };
  const a = digests(enc(noArticle("Home")), wordpress, ctx);
  const b = digests(enc(noArticle("Home | Sports")), wordpress, ctx);
  assert.equal(a.boundaryMissed, true);
  assert.equal(a.presentationalBytes, 0);
  assert.notEqual(a.evidentiary, b.evidentiary);
  assert.equal(a.evidentiary, a.rendition);
  const both: StackHandler = {
    key: "both",
    version: 1,
    textual: true,
    detect: () => ({ match: false, confidence: "none" }),
    boundary: () => "main",
    rules: () => [{ key: "chrome", region: "presentational", patterns: [/(<nav>)([\s\S]*?)(<\/nav>)/g] }],
  };
  const m1 = digests(enc("<nav>one</nav><p>x</p>"), both);
  assert.equal(m1.boundaryMissed, true);
  assert.notEqual(m1.evidentiary, digests(enc("<nav>two</nav><p>x</p>"), both).evidentiary);
  // rules or a boundary that throw are answered in the safe direction, never thrown
  const thrower: StackHandler = {
    key: "t",
    version: 1,
    textual: true,
    detect: () => ({ match: false, confidence: "none" }),
    rules() {
      throw new Error("bad");
    },
    boundary() {
      throw new Error("bad");
    },
  };
  const t = digests(enc("x"), thrower);
  assert.equal(t.evidentiary, sha256("x"));
});

// canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
test("compare answers identical, undetermined, changed, restyled or unchanged, each as defined", () => {
  const row: [string, string, string][] = [["1", "B", "3/3/2026"]];
  const ctx = { locator: CAL };
  const base = enc(calendarPage(row));
  for (const conf of ["certain", "likely", undefined] as const)
    assert.equal(compare(base, base, aspnetWebforms, {}, conf).verdict, "identical");
  for (const conf of ["likely", "possible", "none", undefined] as const) {
    const u = compare(base, enc(calendarPage(row, { state: "zz" })), aspnetWebforms, {}, conf);
    assert.equal(u.verdict, "undetermined");
    assert.equal(u.evidentiaryChange, null);
    assert.equal(u.confidence, conf ?? "none");
  }
  const changed = compare(base, enc(calendarPage([["1", "C", "3/3/2026"]])), aspnetWebforms, ctx, "certain");
  assert.deepEqual([changed.verdict, changed.evidentiaryChange], ["changed", true]);
  const restyled = compare(base, enc(calendarPage(row, { header: "new header" })), aspnetWebforms, ctx, "certain");
  assert.deepEqual([restyled.verdict, restyled.evidentiaryChange], ["restyled", false]);
  const un = compare(base, enc(calendarPage(row, { state: "zz", nonce: "n2" })), aspnetWebforms, ctx, "certain");
  assert.deepEqual([un.verdict, un.evidentiaryChange], ["unchanged", false]);
  assert.equal(un.handler, "aspnet_webforms");
  assert.ok(un.artifacts.includes("webforms_page_state"));
  assert.deepEqual(un.digests?.before, digests(base, aspnetWebforms, ctx));
  assert.deepEqual(un.applied, un.digests?.before.applied);
  // the conservative handler is trusted without certainty
  assert.equal(compare(enc(plainHtml()), enc(plainHtml({ nonce: "n9" })), conservative).verdict, "unchanged");
  assert.equal(compare(enc(plainHtml()), enc(plainHtml({ body: "Other." })), conservative).verdict, "changed");
});

test("fidelity is faithful, degraded or insufficient by what is missing and whether it is critical", () => {
  const css = { ok: false, kind: "stylesheet", url: "/a.css" };
  const icon = { ok: false, kind: "image", url: "/i.png" };
  const ad = { ok: false, kind: "script", reason: "third_party" };
  const held = { ok: true, kind: "stylesheet" };
  for (const h of [aspnetWebforms, wordpress, conservative])
    assert.deepEqual(fidelity({ subresources: [held, ad] }, h), { level: "faithful", missing: [], critical: [] });
  assert.deepEqual(fidelity({ subresources: [held, icon] }, aspnetWebforms), {
    level: "degraded",
    missing: [icon],
    critical: [],
  });
  const i = fidelity({ subresources: [css, icon] }, aspnetWebforms);
  assert.equal(i.level, "insufficient");
  assert.deepEqual(i.critical, [css]);
  assert.deepEqual(i.missing, [css, icon]);
  assert.equal(fidelity({ subresources: [icon] }, conservative).level, "insufficient");
  assert.equal(fidelity({ subresources: [icon] }, clientRendered).level, "insufficient");
  assert.equal(fidelity({ subresources: [ad] }, clientRendered).level, "insufficient");
  assert.equal(fidelity(null, conservative).level, "faithful");
  const thrower: StackHandler = {
    key: "t",
    version: 1,
    textual: true,
    detect: () => ({ match: false, confidence: "none" }),
    ignorable() {
      throw new Error("x");
    },
    renderCritical() {
      throw new Error("x");
    },
  };
  assert.equal(fidelity({ subresources: [ad] }, thrower).level, "insufficient");
});

// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
test("the profile record names the handler, its version, the confidence, signals, kind, time and note", () => {
  const id = stacks.identify({ text: calendarPage([["1", "B", "3/3/2026"]]), locator: CAL });
  assert.deepEqual(profileRecord(id, NOW), {
    handler: "aspnet_webforms",
    handlerVersion: 1,
    confidence: "certain",
    signals: id.signals,
    documentKind: "index",
    considered: id.considered,
    at: NOW,
    note: null,
  });
  const none = profileRecord(stacks.identify({ text: "plain" }), NOW);
  assert.deepEqual(
    [none.handler, none.confidence, none.documentKind, none.note],
    ["conservative", "none", "unknown", "no_handler_recognised"],
  );
  assert.equal(profileRecord(stacks.identify({ text: "X-KINDLESS-STACK" }), NOW).documentKind, "unknown");
});

// canon:j44fan — Change kinds come from one shared catalog
test("every change kind is graded once in the catalog, and a detail never regrades it", () => {
  const grades = new Set(["significant", "notice", "routine"]);
  for (const [type, significance] of Object.entries(changeCatalogue) as [keyof typeof changeCatalogue, string][]) {
    assert.ok(grades.has(significance));
    assert.deepEqual(change(type), { type, significance });
    assert.deepEqual(change(type, { key: "k1", significance: "routine", type: "other" }), {
      type,
      significance,
      key: "k1",
    });
  }
});

// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
test("the worst significance, meaningful derived from it, and changes sorted worst first", () => {
  const e = change("delisted");
  const n = change("renamed");
  const r = change("scheduled");
  assert.equal(worstSignificance([]), null);
  assert.equal(isMeaningful([]), false);
  const rank = { routine: 0, notice: 1, significant: 2 } as const;
  for (const list of [[r], [n], [e], [r, n], [n, r], [r, e, n], [n, n], [r, r, e], [e, e]]) {
    const worst = list.reduce((w, x) => (rank[x.significance] > rank[w.significance] ? x : w)).significance;
    assert.equal(worstSignificance(list), worst);
    assert.equal(isMeaningful(list), worst === "significant");
    const sorted = bySeverity(list);
    assert.notEqual(sorted, list);
    for (let i = 1; i < sorted.length; i++)
      assert.ok(rank[(sorted[i - 1] as typeof e).significance] >= rank[(sorted[i] as typeof e).significance]);
  }
  assert.deepEqual(bySeverity([r, e, n]), [e, n, r]);
});

test("unescapeHtml decodes the six entities and nothing else, once", () => {
  assert.equal(unescapeHtml("a&amp;b&#39;c&quot;d&lt;e&gt;f&nbsp;g"), `a&b'c"d<e>f g`);
  assert.equal(unescapeHtml("&amp;lt;"), "&lt;");
  assert.equal(unescapeHtml("&copy; &#38; &apos; &AMP; &lt"), "&copy; &#38; &apos; &AMP; &lt");
  assert.equal(unescapeHtml("MeetingDetail.aspx?ID=1&amp;GUID=x"), "MeetingDetail.aspx?ID=1&GUID=x");
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("no place is named in what the stack axis answers, and each stack is recognized on a host that names none", () => {
  const PLACES = /oakland|alameda|california|\bbay area\b|berkeley|san francisco|legistar|oaklandside/i;
  const out: string[] = [];
  for (const h of stacks.all()) {
    out.push(h.key, h.warning ?? "");
    for (const ctx of CTXS) {
      const id = stacks.identify(ctx);
      out.push(...codes(id.signals), id.kind ?? "", id.why ?? "");
    }
  }
  for (const s of out) assert.doesNotMatch(s, PLACES);
  assert.equal(
    stacks.identify({ text: calendarPage([["1", "B", "3/3/2026"]]), locator: "https://records.example/Calendar.aspx" })
      .handler,
    aspnetWebforms,
  );
  assert.equal(
    stacks.identify({ text: wordpressArticle(), locator: "https://news.example/2026/01/x/" }).handler,
    wordpress,
  );
  assert.equal(stacks.identify({ text: shellHtml(), locator: "https://portal.example/" }).handler, clientRendered);
});

// canon:t5wfrr — A recognizer that is not certain declines to narrow, and the conservative default applies
test("an unrecognized page is never assumed decorated, and a handler short of certain never says unchanged", () => {
  assert.equal(conservative.conservative, true);
  assert.deepEqual(
    (conservative.rules?.({ context: {}, facts: {} as never }) ?? []).map((r) => r.region),
    ["mechanical"],
  );
  assert.equal(conservative.boundary, undefined);
  const id = stacks.identify({ text: plainHtml() });
  const r = compare(
    enc(plainHtml({ nav: "Home" })),
    enc(plainHtml({ nav: "Home | News" })),
    id.handler,
    {},
    id.confidence,
  );
  assert.equal(r.handler, "conservative");
  assert.equal(r.verdict, "changed");
  const row: [string, string, string][] = [["1", "B", "3/3/2026"]];
  const pairs = [
    [calendarPage(row), calendarPage(row, { state: "q" })],
    [calendarPage(row), calendarPage(row, { header: "h" })],
    [wordpressArticle(), wordpressArticle({ nav: "x" })],
    [shellHtml("1"), shellHtml("2")],
  ] as const;
  for (const h of [aspnetWebforms, wordpress, clientRendered])
    for (const conf of ["likely", "possible", "none", undefined] as const)
      for (const [x, y] of pairs)
        assert.equal(
          compare(enc(x), enc(y), h, { locator: "https://n.test/2026/01/a/" }, conf).verdict,
          "undetermined",
        );
  const l = stacks.identify({ text: plainHtml(), headers: { "x-powered-by": "ASP.NET" } });
  assert.equal(l.confidence, "likely");
  assert.equal(
    compare(enc(plainHtml()), enc(plainHtml({ nonce: "q" })), l.handler, {}, l.confidence).verdict,
    "undetermined",
  );
});

test("the same inputs give the same answers, and nothing reaches the network", () => {
  const saved = globalThis.fetch;
  globalThis.fetch = () => {
    throw new Error("no network");
  };
  try {
    const row: [string, string, string][] = [["1", "B", "3/3/2026"]];
    const a = enc(calendarPage(row));
    const b = enc(calendarPage(row, { header: "h", state: "s" }));
    for (const c of CTXS) assert.deepEqual(stacks.identify(c), stacks.identify(c));
    for (const h of [aspnetWebforms, wordpress, clientRendered, conservative]) {
      assert.deepEqual(digests(b, h, { locator: CAL }), digests(b, h, { locator: CAL }));
      assert.deepEqual(compare(a, b, h, { locator: CAL }, "certain"), compare(a, b, h, { locator: CAL }, "certain"));
    }
    // a fresh registry answers as the first
    const other = stackRegistry();
    for (const c of CTXS.slice(0, 8)) assert.equal(other.identify(c).handler.key, stacks.identify(c).handler.key);
  } finally {
    globalThis.fetch = saved;
  }
});

test("a CSV or plain text, of any size and with or without its type, is never taken for a client-rendered shell", () => {
  const row = "INFO-2026-0177,2026-03-20,Town,Public Works,12345.67,paid\n";
  const csv = (bytes: number): string =>
    `id,date,city,dept,amount,status\n${row.repeat(Math.ceil(bytes / row.length))}`;
  const prose = (bytes: number): string =>
    "The harbor reopened today after the council voted. ".repeat(Math.ceil(bytes / 50));
  for (const size of [20 * 1024, 1024 * 1024, 9 * 1000 * 1000])
    for (const text of [csv(size), prose(size)])
      for (const contentType of ["text/csv", "text/plain", undefined]) {
        const id = stacks.identify({ text, ...(contentType ? { contentType } : {}), locator: "https://r.test/file" });
        assert.notEqual(id.handler.key, "client_rendered");
        assert.notEqual(id.kind, "shell");
        assert.ok(!codes(profileRecord(id, NOW).signals).includes("no_links_no_prose"));
      }
  const id = stacks.identify({ text: shellHtml(), contentType: "text/html" });
  assert.deepEqual([id.handler.key, id.confidence, id.kind], ["client_rendered", "certain", "shell"]);
  assert.equal(
    stacks.identify({ text: "<span></span>".repeat(300) + "x".repeat(2400) }).handler.key,
    "client_rendered",
  );
});

const paras = (n: number): string => "<p>The harbor reopened today after the council voted.</p>".repeat(n);

// canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
test("the shell kind and shell flag are given exactly to a client-rendered match at certain", () => {
  const server = `<html><body><script id="__NEXT_DATA__">{}</script>${paras(30)}</body></html>`;
  const mount = `<html><body><div id="root"></div><script>window.__INITIAL_STATE__={}</script>${paras(30)}</body></html>`;
  for (const [text, confidence] of [
    [server, "possible"],
    [mount, "likely"],
  ] as const) {
    const id = stacks.identify({ text });
    assert.equal(id.handler, clientRendered);
    assert.equal(id.confidence, confidence);
    assert.ok(!("kind" in id) && !("shell" in id));
    assert.equal(profileRecord(id, NOW).documentKind, "unknown");
  }
  for (const ctx of [{ text: shellHtml() }, { text: server }, { text: mount }, ...CTXS]) {
    const id = stacks.identify(ctx);
    const isShell = id.handler === clientRendered && id.confidence === "certain";
    assert.equal(id.shell === true, isShell);
    assert.equal(id.kind === "shell", isShell);
  }
});

const SHAPES: Record<string, string> = {
  "240 KB of <div with no closing": "<div".repeat(60000),
  "a run of <input": "<input ".repeat(40000),
  "a run of <meta": "<meta ".repeat(40000),
  "a run of <a href=": "<a href=".repeat(30000),
  "a run of <p": "<p".repeat(100000),
  "400 KB of a-a-a": "a-a-a".repeat(80000),
  "16,000 addresses on one line": Array.from({ length: 16000 }, (_, i) => `u${i}@x.org`).join(" "),
  "a long run of one marker": "/wp-content/".repeat(20000),
  "unclosed quotes": '<a x="'.repeat(40000),
  "one unclosed quote at the end": `${"<div id='".repeat(30000)}'`,
  "one tag holding a > in a value": `<input name="__VIEWSTATE" value="${">".repeat(200000)}"/>`,
  "a large ordinary page": `<html><body>${"<p>hello <a href='/x'>x</a></p>\n".repeat(30000)}</body></html>`,
  "an empty text": "",
};

test("identifying a page examines between one and four times its characters, whatever the shape of its text", () => {
  for (const [what, text] of Object.entries(SHAPES)) {
    const work = { chars: 0 };
    const id = stacks.identify({ text, work });
    assert.ok(work.chars <= 4 * text.length, `${what}: ${work.chars} of ${text.length}`);
    if (text.length) assert.ok(work.chars >= text.length, `${what}: the reading is metered`);
    assert.ok(LADDER.has(id.confidence));
  }
  const count = (t: string): number => {
    const w = { chars: 0 };
    stacks.identify({ text: t, work: w });
    return w.chars;
  };
  assert.ok(count("<div".repeat(120000)) <= 2 * count("<div".repeat(60000)) + 16);
});

test("the bounded reading gives the signals and confidence the patterns gave on ordinary pages", () => {
  const sig = (key: string, ctx: PageContext): [string, string[]] => {
    const id = stacks.identify(ctx);
    const c = id.considered.find((x) => x.key === key);
    return c ? [c.confidence ?? "", codes(c.signals)] : ["none", []];
  };
  const shell = sig("client_rendered", { text: shellHtml() });
  assert.equal(shell[0], "certain");
  assert.deepEqual(shell[1], ["empty_mount", "hydration", "no_links_no_prose"]);
  assert.deepEqual(sig("client_rendered", { text: '<div id="app"></div><p>x</p>' }), ["possible", ["empty_mount"]]);
  assert.equal(
    sig("client_rendered", { text: '<div id="root"> \n </div> ng-version="1" data-reactroot' })[0],
    "likely",
  );
  assert.deepEqual(sig("client_rendered", { text: '<div id="root">x</div>' }), ["none", []]);
  assert.deepEqual(sig("client_rendered", { text: "__next_data__ NG-VERSION= DATA-REACTROOT" }), ["none", []]);
  assert.deepEqual(sig("aspnet_webforms", { text: calendarPage([["1", "B", "3/3/2026"]]) }), [
    "certain",
    ["viewstate_field", "aspnet_form"],
  ]);
  assert.deepEqual(sig("aspnet_webforms", { text: '<input name="__EVENTVALIDATION" value="a>b"/>' })[1], [
    "eventvalidation_field",
  ]);
  assert.deepEqual(sig("aspnet_webforms", { text: '<input value="a>b" name="__VIEWSTATE"/>' }), [
    "certain",
    ["viewstate_field"],
  ]);
  assert.deepEqual(sig("aspnet_webforms", { text: '<input name="__VIEWSTATEGENERATOR" value="x"/>' }), ["none", []]);
  assert.deepEqual(sig("aspnet_webforms", { text: "x", headers: { server: "Microsoft-IIS/10" } }), [
    "likely",
    ["server_iis"],
  ]);
  assert.deepEqual(sig("wordpress", { text: wordpressArticle() }), ["certain", ["wp_content", "generator"]]);
  assert.deepEqual(sig("wordpress", { text: '<link href="/wp-json/x">' }), ["likely", ["wp_json"]]);
  assert.deepEqual(sig("wordpress", { text: '<div class="a wp-block-group"></div>' }), ["likely", ["block_editor"]]);
  assert.deepEqual(sig("wordpress", { text: '<meta name="generator" content="Hugo">' }), ["none", []]);
  assert.equal(
    sig("wordpress", { text: '<meta name="description" content="x"><meta name="generator" content="WordPress 6">' })[0],
    "certain",
  );
  assert.equal(stacks.identify({ text: '<input title="a>b<c"\n name="__VIEWSTATE" />' }).handler, aspnetWebforms);
});

test("identification, at any confidence, changes neither the text nor what a digest reads", () => {
  const pages = [
    shellHtml(),
    `<html><body><script id="__NEXT_DATA__">{}</script>${paras(30)}</body></html>`,
    `<html><body><div id="root"></div><script>window.__INITIAL_STATE__={}</script>${paras(30)}</body></html>`,
  ];
  const seen = new Set<string>();
  for (const text of pages) {
    const ctx = Object.freeze({ text, locator: "https://r.test/p", headers: Object.freeze({}) });
    const id = stacks.identify(ctx);
    seen.add(id.confidence);
    assert.equal(ctx.text, text);
    const d = digests(enc(text), id.handler);
    assert.equal(d.rendition, sha256(text));
    assert.equal(d.evidentiary, sha256(text));
    const cmp = compare(enc(text), enc(`${text} `), id.handler, {}, id.confidence);
    assert.notEqual(cmp.identities.after, cmp.identities.before);
    if (cmp.digests) assert.notEqual(cmp.digests.after.evidentiary, cmp.digests.before.evidentiary);
    else assert.equal(cmp.verdict, "undetermined");
  }
  assert.equal(seen.size, 3);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the same page in UTF-8, UTF-8 with a BOM, windows-1252 and UTF-16 has the same rendition and evidentiary digest", () => {
  const html = "<html><head><title>Café</title></head><body><p>Café résumé</p></body></html>";
  const w1252 = new Uint8Array([...html].map((c) => c.charCodeAt(0)));
  const u16 = (le: boolean): Uint8Array => {
    const b = new Uint8Array(2 + html.length * 2);
    b[le ? 0 : 1] = 0xff;
    b[le ? 1 : 0] = 0xfe;
    [...html].forEach((c, i) => {
      const v = c.charCodeAt(0);
      b[2 + 2 * i + (le ? 0 : 1)] = v & 255;
      b[2 + 2 * i + (le ? 1 : 0)] = v >> 8;
    });
    return b;
  };
  const want = sha256(html);
  for (const [what, bytes, ctx] of [
    ["utf-8", enc(html), {}],
    ["utf-8 with a BOM", new Uint8Array([0xef, 0xbb, 0xbf, ...enc(html)]), {}],
    ["windows-1252 by the content type", w1252, { contentType: "text/html; charset=windows-1252" }],
    ["utf-16le with a BOM", u16(true), {}],
    ["utf-16be with a BOM", u16(false), {}],
  ] as const) {
    const d = digests(bytes, conservative, ctx);
    assert.equal(d.textual, true, what);
    assert.equal(d.rendition, want, what);
    assert.equal(d.evidentiary, want, what);
    assert.equal(d.identity, sha256(bytes), what);
    assert.equal(d.encoding?.replaced, 0, what);
  }
  // a page's machinery is normalized after decoding, in any encoding
  const page = (state: string): Uint8Array => {
    const s = calendarPage([["1", "B", "3/3/2026"]], { state });
    const b = new Uint8Array(2 + s.length * 2);
    b[0] = 0xff;
    b[1] = 0xfe;
    [...s].forEach((c, i) => {
      const v = c.charCodeAt(0);
      b[2 + 2 * i] = v & 255;
      b[3 + 2 * i] = v >> 8;
    });
    return b;
  };
  const a = digests(page("one"), aspnetWebforms);
  assert.equal(a.rendition, digests(page("two"), aspnetWebforms).rendition);
  assert.ok(a.applied.some((x) => x.rule === "webforms_page_state"));
});

test("a declared encoding that cannot be decoded makes the page not textual, stated, never decoded lossily", () => {
  const bytes = enc("<html>abc</html>");
  for (const ctx of [{ charset: "x-no-such-encoding-9" }, { contentType: "text/html; charset=x-no-such-encoding-9" }]) {
    const d = digests(bytes, conservative, ctx);
    assert.equal(d.textual, false);
    assert.equal(d.rendition, d.identity);
    assert.equal(d.undecodable?.code, "encoding-unsupported");
    assert.equal(d.why, "encoding_unsupported");
  }
  assert.equal(
    compare(bytes, enc("<html>abd</html>"), conservative, { charset: "x-no-such-encoding-9" }).verdict,
    "changed",
  );
});
