// A page as a visitor's browser shows it: what the browser is let send, whom it presents, where the page may take
// itself, and what is handed over of its loads. How the browser itself holds a page is `fleet/browser`'s to show.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askHost,
  attemptsAfter,
  fetchAddress,
  type Order,
  type RenderLoad,
  renderPage,
  type Visit,
} from "../../contract.ts";
import { KNOWN_BY, type Shown } from "./browser.ts";
import { headerIn, type Page } from "./internet.ts";
import {
  at,
  BROWSERS,
  bounds,
  HOUR,
  named,
  type Options,
  PAGE,
  refusedWith,
  SECOND,
  START,
  signedInAt,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

/** How many times each object was started: each start is an hour after the one before, when no host is held. */
const starts = new WeakMap<DurableObjectState, number>();

/** The copy started over an internet that serves the page, which its browser shows as given. */
async function begun(
  state: DurableObjectState,
  shown: Shown = {},
  serves: Page = { body: "<html><body><p>Rendered</p></body></html>" },
  options: Options = {},
) {
  const started = starts.get(state) ?? 0;
  starts.set(state, started + 1);
  const w = await world(state, { startedAt: START + started * HOUR, ...options });
  w.net.on(/./, { body: "x" });
  w.net.on(PAGE, { body: "<html>" });
  const visit = await visited(w);
  w.net.on(PAGE, serves);
  w.net.sent.length = 0;
  w.team.shown.set(PAGE, shown);
  return { w, visit };
}

async function visited(w: World, order: Order = named()): Promise<Visit> {
  const page = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
  if (page.answer !== "served") assert.fail("nothing was served");
  await page.body.stop();
  return page.visit;
}

async function render(w: World, visit: Visit, order: Order = named()) {
  const loads: RenderLoad[] = [];
  const answer = await renderPage(w.fetching, await w.as("ann"), order, visit, async (load) => void loads.push(load));
  return { answer, loads };
}

const text = (bytes: Uint8Array | null) => (bytes === null ? null : new TextDecoder().decode(bytes));

export const Cases = casesObject({
  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page is answered as the browser shows it once it is at rest, with the browser's own account of itself": async (
    state,
  ) => {
    const parts = [
      { url: "https://records.example.gov/rows.json", kind: "fetch" },
      { url: "https://records.example.gov/gone", kind: "image" },
      { url: "https://records.example.gov/live", kind: "fetch", open: true },
    ] as const;
    const { w, visit } = await begun(state, { parts, ended: "settled-with-open-requests" }, undefined, {
      locale: "es-MX",
    });
    w.net.on("https://records.example.gov/rows.json", { body: '["row"]' });
    w.net.on("https://records.example.gov/gone", "unreachable");
    const { answer, loads } = await render(w, visit);
    const { document, at: when, ...rendered } = value(answer);
    assert.equal(text(document), "<html><body><p>Rendered</p></body></html>");
    assert.ok(Date.parse(when) >= START);
    assert.deepEqual(rendered, {
      servedFrom: PAGE,
      ended: "settled_with_open_requests",
      engine: "Chromium/159.0.1",
      viewport: { width: 1280, height: 800 },
      locale: "es-MX",
      timeZone: "UTC",
      hostAlone: true,
      otherOrigins: [],
      asksPassword: false,
      unprotected: false,
      archivedAt: null,
      made: { retrievedFrom: PAGE, onBehalfOf: "ann", directedBy: { directed: "none" }, signedInAs: null },
    });
    assert.deepEqual(
      loads.map(({ bytes, ...load }) => ({ ...load, bytes: text(bytes) })),
      [
        {
          address: parts[0].url,
          addressSha256: null,
          kind: "fetch",
          outcome: "completed",
          status: 200,
          bytes: '["row"]',
        },
        { address: parts[1].url, addressSha256: null, kind: "image", outcome: "failed", status: null, bytes: null },
        { address: parts[2].url, addressSha256: null, kind: "fetch", outcome: "still_open", status: 200, bytes: null },
      ].map((load) => ({ ...load, archivedAt: null })),
    );
    // It rides the visit: only the page's own fetch was admitted, and a rendering is no attempt.
    assert.equal(attemptsAfter(w.fetching, null, 9).attempts.length, 1);
    for (const [ended, expected] of [
      ["settled", "settled"],
      ["timed-out", "timed_out"],
    ] as const) {
      w.team.shown.set(PAGE, { ended });
      assert.equal(value((await render(w, visit)).answer).ended, expected);
    }
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "the browser is given what the member's own presents, with its hints, or that it presents nothing": async (state) => {
    const { w, visit } = await begun(state);
    value((await render(w, visit)).answer);
    assert.deepEqual(w.team.visits.at(-1)?.presenting, { identification: BROWSERS.ann, hints: [] });
    assert.equal(headerIn(w.net.sent[0]?.headers ?? [], "user-agent"), BROWSERS.ann);
    const none = await w.as("ann", null);
    value(await renderPage(w.fetching, none, named(), visit, async () => {}));
    assert.deepEqual(w.team.visits.at(-1)?.presenting, { identification: null, hints: [] });
    const hinted = await w.as("ann", "Mozilla/5.0 (x)", { "sec-ch-ua": '"Chromium"' });
    value(await renderPage(w.fetching, hinted, named(), visit, async () => {}));
    assert.deepEqual(w.team.visits.at(-1)?.presenting, {
      identification: "Mozilla/5.0 (x)",
      hints: [{ name: "sec-ch-ua", value: '"Chromium"' }],
    });
    for (const { as, headers } of w.team.visits) assert.deepEqual([as, headers], [null, []]);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what a page asks of an address that is not public, or of the team's own hosts, is blocked and told": async (
    state,
  ) => {
    const blocked = [
      "https://10.0.0.1/a",
      "http://10.0.0.1/a",
      "https://team.example.org/a",
      "https://a.workers.example.org/a",
      "https://files.example.org/a",
    ];
    const { w, visit } = await begun(state, { parts: blocked.map((url) => ({ url })) });
    w.net.on("https://files.example.org/a", { status: 302, headers: { location: "https://team.example.org/b" } });
    const { answer, loads } = await render(w, visit);
    value(answer);
    assert.deepEqual(w.net.asked(), [PAGE, "https://files.example.org/a"]);
    assert.deepEqual(
      loads.map(({ address, outcome }) => [address, outcome]),
      blocked.map((address) => [address, "blocked"]),
    );
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a page that came over https is shown over it, its http parts too, and one that came over http says so": async (
    state,
  ) => {
    const part = "http://files.example.org/a.js";
    const { w, visit } = await begun(state, { parts: [{ url: part, kind: "script" }] });
    const over = await render(w, visit);
    assert.equal(value(over.answer).unprotected, false);
    assert.equal(over.loads[0]?.outcome, "completed");
    assert.deepEqual(w.net.asked(), [PAGE, "https://files.example.org/a.js"]);

    const page = "http://old.example.gov/index";
    w.net.on(/^https:\/\/old/, "unreachable");
    const old = await visited(w, named(page));
    w.net.sent.length = 0;
    const plain = value((await render(w, old, named(page))).answer);
    assert.deepEqual([plain.unprotected, plain.servedFrom, plain.hostAlone], [true, page, true]);
    assert.deepEqual(w.net.asked(), [page]);
    // A page over https led to by one over http, and one whose part alone came so.
    w.net.on(page, { status: 302, headers: { location: PAGE } });
    assert.equal(value((await render(w, old, named(page))).answer).unprotected, true);
    w.net.on(page, { body: "<p>x" });
    w.team.shown.set(page, { parts: [{ url: part, kind: "script" }] });
    assert.deepEqual(value((await render(w, old, named(page))).answer).otherOrigins, ["http://files.example.org"]);
    assert.equal(w.net.asked().at(-1), "https://files.example.org/a.js", "a site that offers https is asked over it");
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a page given over https whose site offers only http is shown over it, with where its site leads or it moves itself":
    async (state) => {
      const { w } = await begun(state);
      const page = "https://old.example.gov/index";
      const [open, next, last] = ["index", "next", "last"].map((name) => `http://old.example.gov/${name}`);
      w.net.on(/^http:\/\/old/, { body: "<p>x" });
      w.net.on(/^https:\/\/old/, "unreachable");
      w.net.on(open ?? "", { status: 302, headers: { location: "https://old.example.gov/next" } });
      const visit = await visited(w, named(page));
      w.net.sent.length = 0;
      const shown = value((await render(w, visit, named(page))).answer);
      assert.deepEqual(w.net.asked(), [open, next]);
      assert.deepEqual([shown.unprotected, shown.servedFrom, shown.made.retrievedFrom], [true, next, next]);

      w.net.on(open ?? "", { body: "<p>x" });
      w.team.shown.set(open ?? "", { movesTo: "https://old.example.gov/last" });
      w.net.sent.length = 0;
      assert.equal(value((await render(w, visit, named(page))).answer).servedFrom, last);
      // Its site may offer https there, which is asked first.
      assert.deepEqual(w.net.asked(), [open, "https://old.example.gov/last", last]);
      // Another host it moves itself to is asked first whether it offers https.
      w.net.on("https://moved.example.org/a", "unreachable");
      w.net.on("http://moved.example.org/a", { body: "<p>x" });
      w.team.shown.set(open ?? "", { movesTo: "https://moved.example.org/a" });
      w.net.sent.length = 0;
      const moved = value((await render(w, visit, named(page))).answer);
      assert.deepEqual([moved.unprotected, moved.servedFrom], [true, "http://moved.example.org/a"]);
      assert.deepEqual(w.net.asked(), [open, "https://moved.example.org/a", "http://moved.example.org/a"]);
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what a page over http names at another host goes over https unless that host offers none, asked once of each":
    async (state) => {
      const { w } = await begun(state);
      const page = "http://old.example.gov/index";
      const files = ["http://files.example.org/a", "http://files.example.org/b"];
      const back = "http://back.example.org/a";
      w.net.on(/^https:\/\/(?:old|files)/, "unreachable");
      w.net.on("https://back.example.org/a", { status: 301, headers: { location: back } });
      const visit = await visited(w, named(page));
      const parts = ["http://data.example.org/a", ...files, back, "http://old.example.gov/b"];
      w.team.shown.set(page, { parts: parts.map((url) => ({ url })), movesTo: "http://data.example.org/next" });
      w.net.sent.length = 0;
      const { answer, loads } = await render(w, visit, named(page));
      assert.ok(loads.every(({ outcome }) => outcome === "completed"));
      assert.deepEqual(
        w.net.sent.map(({ by, address }) => [by, address]),
        [
          ["visit", page],
          ["send", "https://data.example.org/a"],
          ["visit", "https://data.example.org/a"],
          ["send", "https://files.example.org/a"],
          ["visit", files[0]],
          ["visit", files[1]],
          ["send", "https://back.example.org/a"],
          ["visit", back],
          ["visit", "http://old.example.gov/b"],
          ["visit", "https://data.example.org/next"],
        ],
      );
      const moved = value(answer);
      assert.deepEqual([moved.servedFrom, moved.unprotected], ["https://data.example.org/next", true]);
      // A host that is held is not asked even that.
      w.net.on("https://data.example.org/a", { status: 429 });
      const again = await render(w, visit, named(page));
      refusedWith(again.answer, "host_held", { host: "data.example.org" });
      assert.equal(again.loads[0]?.outcome, "blocked");
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what a page over http names over https at its own host, or at another port of it, goes over https where it is offered":
    async (state) => {
      const { w } = await begun(state);
      const host = "old.example.gov";
      w.net.on(/^http:/, { body: "<p>x" });
      w.net.on(`https://${host}:8080/index`, "unreachable");
      w.net.on(`https://${host}/index`, { status: 301, headers: { location: `http://${host}/index` } });
      const [named1, named2] = [`https://${host}/p.png`, `http://${host}/q.png`];
      const shown = async (page: string) => {
        w.team.shown.set(page, { parts: [{ url: named1 }, { url: named2 }] });
        const visit = await visited(w, named(page));
        w.net.sent.length = 0;
        const { answer } = await render(w, visit, named(page));
        assert.equal(value(answer).unprotected, true);
        return w.net.sent.map(({ by, address }) => [by, address]);
      };
      const secure = (name: string) => `https://${host}/${name}`;
      assert.deepEqual(await shown(`http://${host}:8080/index`), [
        ["visit", `http://${host}:8080/index`],
        ["visit", named1],
        ["send", secure("q.png")],
        ["visit", secure("q.png")],
      ]);
      // The page's own host is known to serve over http what the page names so, and is asked of what it names over https.
      assert.deepEqual(await shown(`http://${host}/index`), [
        ["visit", `http://${host}/index`],
        ["send", named1],
        ["visit", named1],
        ["visit", named2],
      ]);
      // An address that answered over https is asked so again, though it led to one over http.
      const [first, last] = [`https://${host}/first`, `http://${host}/last`];
      w.net.on(first, { status: 302, headers: { location: last } });
      w.net.on(`https://${host}/last`, { status: 302, headers: { location: last } });
      assert.deepEqual((await shown(first)).slice(0, 2), [
        ["visit", first],
        ["visit", last],
      ]);
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  "a page led to from an address over http is shown from there, and says where it truly came from": async (state) => {
    const { w } = await begun(state);
    const [first, second, last] = ["http://old.example.gov/a", "http://old.example.gov/b", "https://new.example.gov/a"];
    w.net.on(/^https:\/\/old/, "unreachable");
    w.net.on(first, { status: 301, headers: { location: second } });
    w.net.on(second, { status: 301, headers: { location: last } });
    const visit = await visited(w, named(first));
    w.net.sent.length = 0;
    const page = value((await render(w, visit, named(first))).answer);
    assert.deepEqual(w.net.asked(), [first, second, last]);
    assert.deepEqual([page.servedFrom, page.made.retrievedFrom, page.unprotected], [last, last, true]);

    // One led to over http whose site offers https was never asked over http.
    w.net.on(PAGE, { status: 302, headers: { location: last.replace("https:", "http:") } });
    const led = await visited(w);
    w.net.sent.length = 0;
    const over = value((await render(w, led)).answer);
    assert.deepEqual(w.net.asked(), [PAGE, last]);
    assert.deepEqual([over.servedFrom, over.made.retrievedFrom, over.unprotected], [last, last, false]);
  },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:mfgg9y — Authority follows the data, not the code that rendered it
  "every other origin that supplied data or ran code is named, and what the browser cannot say is not": async (
    state,
  ) => {
    const { w, visit } = await begun(state, {
      parts: [
        { url: "https://data.example.org/rows" },
        { url: "https://fonts.example.org/a.woff", kind: "font" },
        { url: "https://code.example.org/app.js", kind: "script" },
      ],
    });
    const { hostAlone, otherOrigins } = value((await render(w, visit)).answer);
    assert.deepEqual([hostAlone, otherOrigins], [false, ["https://code.example.org", "https://data.example.org"]]);
    w.team.shown.set(PAGE, { blind: true });
    const unseen = value((await render(w, visit)).answer);
    assert.deepEqual([unseen.hostAlone, unseen.otherOrigins], [null, []]);
  },

  // ---- where the page takes itself ----

  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  "a page that moves itself is held to all that a redirect is": async (state) => {
    const order = under("request", "REQ-1");
    for (const [target, why] of [
      ["https://files.example.org/x", "address_not_covered"],
      ["https://team.example.org/x", "own_host"],
      ["https://10.0.0.1/x", "address_not_public"],
    ] as const)
      for (const by of ["redirect", "page"] as const) {
        const redirects = { status: 302, headers: { location: target } };
        const { w } = await begun(state, by === "page" ? { movesTo: target } : {});
        stand(w, "request", "REQ-1", "ann", "https://records.example.gov/");
        const visit = await visited(w, order);
        if (by === "redirect") w.net.on(PAGE, redirects);
        w.net.sent.length = 0;
        refusedWith((await render(w, visit, order)).answer, "redirect_refused", { target, why });
        assert.deepEqual(w.net.asked(), [PAGE]);
      }
    const moved = "https://records.example.gov/moved";
    const { w } = await begun(state, { movesTo: moved });
    stand(w, "request", "REQ-1", "ann", "https://records.example.gov/");
    assert.equal(value((await render(w, await visited(w, order), order)).answer).servedFrom, moved);
    w.team.privately.add("inside.example.org");
    w.team.shown.set(PAGE, { movesTo: "https://inside.example.org/x" });
    refusedWith((await render(w, await visited(w))).answer, "redirect_refused", {
      target: "https://inside.example.org/x",
      why: "private_address",
    });
  },

  "a page that never stops moving is given up": async (state) => {
    const hop = (n: number) => `https://records.example.gov/hop-${n}`;
    const { w, visit } = await begun(state, { movesTo: hop(0) });
    for (let n = 0; n < 20; n++) w.team.shown.set(hop(n), { movesTo: hop(n + 1) });
    refusedWith((await render(w, visit)).answer, "redirect_refused", { why: "too_many", target: hop(10) });
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a page that is an error, that cannot be reached or that shows nothing is none": async (state) => {
    for (const [serves, shown, code, detail] of [
      [{ status: 404 }, {}, "source_refused", { reason: "not_found", status: 404 }],
      // A host's own word that its refusal is an archived one excuses it nothing.
      [
        { status: 429, headers: { "Retry-After": "600", "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" } },
        {},
        "source_refused",
        { reason: "too_many" },
      ],
      [{ status: 500 }, {}, "source_failed", { reason: "source_error", status: 500 }],
      ["unreachable", {}, "source_failed", { reason: "unreachable" }],
      ["no_answer", {}, "source_failed", { reason: "no_answer" }],
      [{ body: "PK" }, { html: null }, "render_empty", {}],
      [
        { body: "<html><head><title>x</title></head><body><div id=app> &nbsp;</div><script>1</script></body></html>" },
        {},
        "render_empty",
        {},
      ],
      [{ body: "x" }, { html: `<p>${"é".repeat(14_000_000)}` }, "body_too_large", { limitBytes: 26_214_400 }],
    ] as const) {
      const { w, visit } = await begun(state, shown);
      w.net.on(PAGE, serves);
      refusedWith((await render(w, visit)).answer, code, detail);
      if (typeof serves === "object" && "headers" in serves) {
        const pace = askHost(w.fetching, web(PAGE));
        assert.deepEqual([pace.admitted, !pace.admitted && pace.until], [false, at(w.clock.now() + 600 * SECOND)]);
      }
    }
    const { w, visit } = await begun(state);
    w.team.down = { ok: false, code: "browser-absent" };
    refusedWith((await render(w, visit)).answer, "browser_down", { fault: "absent" });
    w.team.down = { ok: false, code: "browser-full", until: at(START + 9 * HOUR) };
    refusedWith((await render(w, visit)).answer, "browser_full", { until: at(START + 9 * HOUR) });
    w.team.down = null;
    w.team.unruled = true;
    refusedWith((await render(w, visit)).answer, "browser_down", { fault: "stopped" });
  },

  "a host that is held is asked nothing by a page, and one that refuses a page's request is held": async (state) => {
    const { w, visit } = await begun(state, {
      parts: [{ url: "https://data.example.org/1" }, { url: "https://data.example.org/2" }],
    });
    w.net.on("https://data.example.org/1", { status: 503 });
    const { answer, loads } = await render(w, visit);
    value(answer);
    assert.deepEqual(w.net.asked(), [PAGE, "https://data.example.org/1"]);
    assert.equal(loads[1]?.outcome, "blocked");
    w.net.on(PAGE, { status: 429 });
    w.clock.advance(SECOND);
    refusedWith((await render(w, visit)).answer, "source_refused", { reason: "too_many" });
    const seen = w.team.visits.length;
    refusedWith((await render(w, visit)).answer, "host_held", { why: "cooling_off" });
    assert.equal(w.team.visits.length, seen, "the browser is not woken for it");
  },

  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a page signed in to is shown in the member's browser at that place, its loads told without what may hold a key":
    async (state) => {
      const part = "https://records.example.gov/rows?session=k1";
      const { w } = await begun(state, { parts: [{ url: part }, { url: "https://data.example.org/x?t=k2" }] });
      const ctx = await w.as("ann");
      const order = named(PAGE, await signedInAt(w, ctx));
      const visit = await visited(w, order);
      w.net.sent.length = 0;
      const { answer, loads } = await render(w, visit, order);
      const page = value(answer);
      assert.deepEqual([page.made.signedInAs, page.servedFrom, page.unprotected], ["member", PAGE, false]);
      assert.deepEqual(
        w.net.sent.map(({ headers }) => headerIn(headers, "cookie")),
        [KNOWN_BY.page, KNOWN_BY.page, undefined],
      );
      assert.deepEqual(
        loads.map(({ address, addressSha256 }) => [address, addressSha256]),
        [
          ["https://records.example.gov/rows", sha256(part)],
          ["https://data.example.org/x", sha256("https://data.example.org/x?t=k2")],
        ],
      );
      assert.equal(w.team.closed.length, 2, "each call closes what it opened");
      w.team.shown.set(PAGE, { asksPassword: true });
      assert.equal(value((await render(w, visit, order)).answer).asksPassword, true);
      w.net.on(PAGE, { status: 401 });
      refusedWith((await render(w, visit, order)).answer, "sign_in_asked");
      assert.equal(w.team.closed.length, 4);
    },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "a page an archive served is shown from that archive's copies alone": async (state) => {
    const { w } = await begun(state);
    const WEB = "https://web.archive.org/web";
    const raw = `${WEB}/20200102030405id_`;
    const original = "http://records.example.gov/old";
    const memento = { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" };
    const order = named(`${raw}/${original}`);
    w.net.on(order.address, {
      headers: { ...memento, link: `<${original}>; rel="original"` },
      body: "<html><p>old</p>",
    });
    const rows = `${raw}/https://data.example.org/rows`;
    const nearest = `${WEB}/20200301000000id_/https://data.example.org/rows`;
    w.net.on(rows, { status: 302, headers: { location: nearest } });
    w.net.on(`${raw}/http://records.example.gov/gone`, { status: 403, headers: memento });
    w.team.shown.set(original, {
      parts: [
        { url: "http://records.example.gov/a.js", kind: "script" },
        { url: "http://records.example.gov/gone" },
        { url: "https://data.example.org/rows" },
        { url: "https://web.archive.org/_static/toolbar.js", kind: "script" },
      ],
    });
    const visit = await visited(w, order);
    w.net.sent.length = 0;
    const answer = value((await render(w, visit, order)).answer);
    assert.deepEqual(w.net.asked(), [
      `${raw}/${original}`,
      `${raw}/http://records.example.gov/a.js`,
      `${raw}/http://records.example.gov/gone`,
      rows,
      nearest,
    ]);
    assert.deepEqual([answer.servedFrom, answer.unprotected], [order.address, false]);
    assert.deepEqual(answer.otherOrigins, ["https://data.example.org"]);
    // A copy of a refusal says nothing of what the archive will bear, and what it says for itself does.
    const pace = () => askHost(w.fetching, order.address);
    assert.ok(pace().admitted || (pace() as { why?: string }).why === "allowance_spent");
    w.net.on(order.address, { status: 503 });
    refusedWith((await render(w, visit, order)).answer, "source_refused", { reason: "unavailable" });
    refusedWith((await render(w, visit, order)).answer, "host_held", { why: "cooling_off" });
  },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "what an archived page loads, and moves itself to, has the instant of its own copy, or none": async (state) => {
    const { w } = await begun(state);
    const WEB = "https://web.archive.org/web";
    const [original, next] = ["http://records.example.gov/old", "http://records.example.gov/next"];
    const order = named(`${WEB}/20200102030405id_/${original}`);
    const copy = (memento: string): Page => ({ headers: { "memento-datetime": memento }, body: "<p>old" });
    w.net.on(order.address, copy("Thu, 02 Jan 2020 03:04:05 GMT"));
    const own = `${WEB}/20210203040506id_/${next}`;
    w.net.on(`${WEB}/20200102030405id_/${next}`, { status: 302, headers: { location: own } });
    w.net.on(own, copy("Wed, 03 Feb 2021 04:05:06 GMT"));
    const rows = "https://data.example.org/rows";
    w.net.on(`${WEB}/20200102030405id_/${rows}`, {
      status: 302,
      headers: { location: `${WEB}/20200301000000id_/${rows}` },
    });
    const [plain, gone] = ["https://data.example.org/plain", "https://data.example.org/gone"];
    const lost = `${WEB}/20200302000000id_/${gone}`;
    w.net.on(`${WEB}/20200102030405id_/${gone}`, { status: 302, headers: { location: lost } });
    w.net.on(lost, "unreachable");
    const refused = "https://data.example.org/refused";
    const unheld = `${WEB}/20190101000000id_/${refused}`;
    w.net.on(`${WEB}/20200102030405id_/${refused}`, { status: 302, headers: { location: unheld } });
    w.net.on(unheld, { status: 404 });
    const parts = [rows, plain, gone, refused].map((url) => ({ url }));
    w.team.shown.set(original, { parts, movesTo: next });
    const visit = await visited(w, order);
    const { answer, loads } = await render(w, visit, order);
    assert.deepEqual(
      loads.map(({ address, status, archivedAt }) => [address, status, archivedAt]),
      [
        [rows, 200, "2020-03-01T00:00:00Z"],
        [plain, 200, null],
        [gone, null, null],
        [refused, 404, null],
      ],
    );
    const page = value(answer);
    assert.deepEqual([page.servedFrom, page.archivedAt], [own, "2021-02-03T04:05:06Z"]);

    // Loaded side by side, a redirect could be of either.
    w.team.shown.set(original, { parts: parts.slice(0, 2), together: true });
    const beside = await render(w, visit, order);
    assert.deepEqual(
      beside.loads.map(({ archivedAt }) => archivedAt),
      [null, null],
    );
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "what takes the loads may fail, which ends the rendering and is not hidden": async (state) => {
    const { w, visit } = await begun(state, { parts: [{ url: "https://records.example.gov/a" }] });
    const ctx = await w.as("ann");
    await assert.rejects(
      renderPage(w.fetching, ctx, named(), visit, async () => {
        throw new Error("the store is full");
      }),
      /the store is full/,
    );
    refusedWith(await renderPage(w.fetching, ctx, named(), "none" as Visit, async () => {}), "visit_over");
  },
});
