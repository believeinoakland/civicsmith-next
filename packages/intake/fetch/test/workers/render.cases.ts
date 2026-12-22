// A page as a visitor's browser shows it: what the browser is let send, whom it presents, where the page may take
// itself, what is handed over of its loads, and how much the team's copy renders.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askHost,
  attemptsAfter,
  fetchAddress,
  type Order,
  type RenderLoad,
  renderPage,
  supplySourceLogin,
  type Visit,
} from "../../contract.ts";
import { type BrowserMode, type BrowserPage, fakeBrowser } from "./browser.ts";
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
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

type Pages = Readonly<Record<string, BrowserPage>>;

/** How many times each object was started: each start is an hour after the one before, when no host is held. */
const starts = new WeakMap<DurableObjectState, number>();

/** The copy started over a browser that shows the pages given. */
async function begun(state: DurableObjectState, pages: Pages, mode: BrowserMode = {}, options: Options = {}) {
  const browser = fakeBrowser(pages, mode);
  const started = starts.get(state) ?? 0;
  starts.set(state, started + 1);
  const w = await world(state, { browser: browser.binding, startedAt: START + started * HOUR, ...options });
  w.net.on(PAGE, { body: "<html><script src=/app.js></script>" });
  return { w, log: browser.log };
}

async function visited(w: World, order: Order = named()): Promise<Visit> {
  const page = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
  if (page.answer !== "served") assert.fail("nothing was served");
  return page.visit;
}

async function render(w: World, order: Order = named(), visit?: Visit) {
  const loads: RenderLoad[] = [];
  const answer = await renderPage(
    w.fetching,
    await w.as("ann"),
    order,
    visit ?? (await visited(w, order)),
    async (load) => {
      loads.push(load);
    },
  );
  return { answer, loads };
}

const text = (bytes: Uint8Array | null) => (bytes === null ? null : new TextDecoder().decode(bytes));
const told = (loads: readonly RenderLoad[]) =>
  loads.map(({ address, kind, outcome, status, bytes }) => [address, kind, outcome, status, text(bytes)]);

export const Cases = casesObject({
  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page is answered as the browser shows it once it is at rest, with the browser's own account of itself": async (
    state,
  ) => {
    const { w, log } = await begun(
      state,
      {
        [PAGE]: {
          requests: [
            { url: "https://records.example.gov/rows.json", body: '["row"]', headers: { "content-type": "x" } },
            { url: "https://records.example.gov/a.png", type: "Image", body: btoa("png"), base64: true },
            { url: "https://records.example.gov/gone", end: "failed" },
          ],
          scripts: [PAGE, ""],
        },
      },
      {},
      { locale: "es-MX" },
    );
    const { answer, loads } = await render(w);
    const { document, at: when, ...rendered } = value(answer);
    assert.equal(text(document), "<!DOCTYPE html>\n<html><body><p>Rendered</p></body></html>");
    assert.ok(Date.parse(when) >= START);
    assert.deepEqual(rendered, {
      servedFrom: PAGE,
      ended: "settled",
      engine: "HeadlessChrome/140.0.1",
      viewport: { width: 1280, height: 800 },
      locale: "es-MX",
      timeZone: "UTC",
      hostAlone: true,
      otherOrigins: [],
      made: { retrievedFrom: PAGE, onBehalfOf: "ann", directedBy: { directed: "none" }, signedInAs: null },
    });
    assert.deepEqual(told(loads).slice(1).sort(), [
      ["https://records.example.gov/a.png", "image", "completed", 200, "png"],
      ["https://records.example.gov/gone", "fetch", "failed", null, null],
      ["https://records.example.gov/rows.json", "fetch", "completed", 200, '["row"]'],
    ]);
    assert.deepEqual([log.sessions, log.ended, log.closed], [1, 1, 1]);
    // It rides the visit: only the page's own fetch was admitted, and a rendering is no attempt.
    assert.equal(attemptsAfter(w.fetching, null, 9).attempts.length, 1);
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "every request presents the member's browser and none of the engine's own hints, a frame's among them": async (
    state,
  ) => {
    const { w, log } = await begun(state, {
      [PAGE]: {
        requests: [{ url: "https://data.example.org/rows" }],
        frame: [{ url: "https://frames.example.org/x" }],
      },
    });
    value((await render(w)).answer);
    assert.deepEqual(
      log.sent.map(({ url }) => url),
      [PAGE, "https://data.example.org/rows", "https://frames.example.org/x"],
    );
    for (const { headers } of log.sent) assert.deepEqual(headers, { accept: "*/*", "user-agent": BROWSERS.ann });
    for (const target of ["page", "frame"])
      assert.deepEqual(log.settings[`${target} Emulation.setUserAgentOverride`], { userAgent: BROWSERS.ann });
  },

  "a browser that will not hold a page's requests, or present as asked, shows none": async (state) => {
    for (const refuses of [
      "Fetch.enable",
      "Network.enable",
      "Emulation.setUserAgentOverride",
      "Network.setBlockedURLs",
      "Page.addScriptToEvaluateOnNewDocument",
      "Target.createBrowserContext",
      "browser Fetch.enable",
    ]) {
      const { w, log } = await begun(state, { [PAGE]: {} }, { refuses: [refuses] });
      refusedWith((await render(w)).answer, "source_failed", { reason: "no_answer" });
      assert.deepEqual([log.sent, log.ended, log.closed], [[], 1, 1], refuses);
    }
    // A frame that cannot be held is left waiting, and the page is still shown.
    const { w, log } = await begun(
      state,
      { [PAGE]: { frame: [{ url: "https://frames.example.org/x" }] } },
      { refuses: ["frame Fetch.enable"] },
    );
    value((await render(w)).answer);
    assert.deepEqual(
      log.sent.map(({ url }) => url),
      [PAGE],
    );
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "for a member whose browser presents nothing, an empty name goes out and never the engine's own": async (state) => {
    const { w, log } = await begun(state, { [PAGE]: { requests: [{ url: "https://data.example.org/rows" }] } });
    const ctx = await w.as("ann", null);
    const page = value(await fetchAddress(w.fetching, ctx, named(), bounds()));
    assert.ok(page.answer === "served");
    value(await renderPage(w.fetching, ctx, named(), page.visit, async () => {}));
    assert.equal(log.sent.length, 2);
    for (const { headers } of log.sent) assert.deepEqual(headers, { accept: "*/*", "user-agent": "" });
    // An empty text is no word to the browser, whose pages would then be told the engine's own name.
    assert.deepEqual(log.settings["page Emulation.setUserAgentOverride"], { userAgent: " " });
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what a page would reach without a request the browser holds for it is kept from it": async (state) => {
    const { w, log } = await begun(state, {
      [PAGE]: {
        calls: ["stun:127.0.0.1:3478"],
        frame: [],
        sockets: ["wss://live.example.org/x?room=1"],
        strays: ["https://records.example.gov/worker.js", "https://10.0.0.1/x"],
        requests: [{ url: "https://records.example.gov/ahead.json", type: "Other" }],
      },
    });
    const { answer, loads } = await render(w);
    value(answer);
    assert.deepEqual(log.reached, []);
    assert.deepEqual(
      log.sent.map(({ url }) => url),
      [PAGE],
    );
    assert.deepEqual(
      loads.filter(({ outcome }) => outcome === "blocked").map(({ address }) => address),
      ["wss://live.example.org/x?room=1", "https://records.example.gov/ahead.json"],
    );
    assert.deepEqual(log.settings.target, { url: "about:blank", browserContextId: "C" });
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "what a page asks of an address that is not public, or of the team's own hosts, is blocked and told": async (
    state,
  ) => {
    const blocked = [
      "http://records.example.gov/a",
      "https://10.0.0.1/a",
      "https://team.example.org/a",
      "https://a.workers.example.org/a",
    ];
    const { w, log } = await begun(state, {
      [PAGE]: {
        requests: [
          ...blocked.map((url) => ({ url })),
          { url: "https://files.example.org/a", leads: "https://team.example.org/b" },
        ],
        sockets: ["wss://live.example.org/x"],
      },
    });
    const { answer, loads } = await render(w);
    assert.equal(value(answer).ended, "settled");
    assert.deepEqual(
      log.sent.map(({ url }) => url),
      [PAGE, "https://files.example.org/a"],
    );
    const stopped = loads.filter(({ outcome }) => outcome === "blocked").map(({ address }) => address);
    assert.deepEqual(stopped.sort(), [...blocked, "https://team.example.org/b", "wss://live.example.org/x"].sort());
    assert.deepEqual(log.settings["page Network.setBlockedURLs"], { urls: ["ws://*", "wss://*"] });
  },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:mfgg9y — Authority follows the data, not the code that rendered it
  "every other origin that supplied data or ran code is named, and none that only laid the page out": async (state) => {
    const { w } = await begun(state, {
      [PAGE]: {
        requests: [
          { url: "https://data.example.org/rows" },
          { url: "https://fonts.example.org/a.woff", type: "Font" },
          { url: "https://styles.example.org/a.css", type: "Stylesheet" },
          { url: "https://failed.example.org/x", end: "failed" },
        ],
        scripts: ["https://code.example.org/app.js", `${PAGE}/own.js`],
      },
    });
    const { hostAlone, otherOrigins } = value((await render(w)).answer);
    assert.deepEqual([hostAlone, otherOrigins], [false, ["https://code.example.org", "https://data.example.org"]]);
    const blind = await begun(state, { [PAGE]: {} }, { refuses: ["Debugger.enable"] });
    const unseen = value((await render(blind.w)).answer);
    assert.deepEqual([unseen.hostAlone, unseen.otherOrigins], [null, []]);
  },

  "how the wait ended is told: at rest, at rest but for requests held open, or out of time": async (state) => {
    for (const [page, ended, still] of [
      [{ requests: [{ url: "https://records.example.gov/slow", lastsMs: 3000 }] }, "settled", 0],
      [{ requests: [{ url: "https://records.example.gov/live", end: "open" }] }, "settled_with_open_requests", 1],
      [{ hangs: true, frame: [] }, "timed_out", 0],
      [
        {
          requests: Array.from({ length: 200 }, (_, n) => ({
            url: `https://records.example.gov/poll?${n}`,
            afterMs: n * 100,
            lastsMs: 200,
          })),
        },
        "timed_out",
        3,
      ],
    ] as const satisfies readonly (readonly [BrowserPage, string, number])[]) {
      const { w } = await begun(state, { [PAGE]: page });
      const { answer, loads } = await render(w);
      assert.equal(value(answer).ended, ended);
      const open = loads.filter(({ outcome }) => outcome === "still_open").length;
      assert.ok(still === 0 ? open === 0 : open >= 1 && open <= still, `${open} still open`);
    }
  },

  "a dialog the page opens is dismissed, so that it is shown all the same": async (state) => {
    const { w, log } = await begun(state, { [PAGE]: { dialog: true } });
    value((await render(w)).answer);
    assert.equal(log.dialogs, 1);
  },

  // ---- where the page takes itself ----

  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  "a page that moves itself is held to all that a redirect is": async (state) => {
    const steps = [
      ["https://files.example.org/x", "address_not_covered"],
      ["https://team.example.org/x", "own_host"],
      ["http://records.example.gov/x", "address_not_https"],
      ["https://10.0.0.1/x", "address_not_public"],
    ] as const;
    for (const [target, why] of steps)
      for (const page of [{ leads: target }, { movesTo: { url: target, afterMs: 100 } }]) {
        const { w, log } = await begun(state, { [PAGE]: page });
        stand(w, "request", "REQ-1", "ann", "https://records.example.gov/");
        const order = under("request", "REQ-1");
        refusedWith((await render(w, order)).answer, "redirect_refused", { target, why });
        assert.deepEqual(
          log.sent.map(({ url }) => url),
          [PAGE],
        );
      }
    const moved = "https://records.example.gov/moved";
    const { w } = await begun(state, { [PAGE]: { movesTo: { url: moved, afterMs: 100 } }, [moved]: {} });
    stand(w, "request", "REQ-1", "ann", "https://records.example.gov/");
    assert.equal(value((await render(w, under("request", "REQ-1"))).answer).servedFrom, moved);
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "a render refused hands nothing over once it has answered, and hides no fault of what takes the loads": async (
    state,
  ) => {
    const page = {
      requests: Array.from({ length: 8 }, (_, n) => ({ url: `https://records.example.gov/${n}`, body: "x" })),
      movesTo: { url: "https://team.example.org/x", afterMs: 100 },
    };
    const wait = (ms: number) => new Promise((settle) => setTimeout(settle, ms));
    for (const fails of [false, true]) {
      const { w } = await begun(state, { [PAGE]: page });
      const visit = await visited(w);
      let [open, begun_] = [0, 0];
      const rendering = renderPage(w.fetching, await w.as("ann"), named(), visit, async () => {
        begun_++;
        open++;
        await wait(3000);
        open--;
        if (fails) throw new Error("the store is full");
      });
      if (fails) await assert.rejects(rendering, /the store is full/);
      else refusedWith(await rendering, "redirect_refused", { why: "own_host" });
      assert.deepEqual([open, begun_], [0, 1]);
      await wait(30_000);
      assert.equal(begun_, 1);
    }
  },

  "a body the browser is slow to give is handed over without it, and before the answer": async (state) => {
    const { w } = await begun(
      state,
      { [PAGE]: { requests: [{ url: "https://records.example.gov/a", body: "x" }] } },
      { refuses: [], silent: ["Network.getResponseBody"] },
    );
    const { answer, loads } = await render(w);
    value(answer);
    assert.deepEqual(told(loads).at(-1), ["https://records.example.gov/a", "fetch", "completed", 200, null]);
  },

  // canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
  "a host's own word that its refusal is an archived one excuses it nothing": async (state) => {
    const headers = { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT", "retry-after": "3600" };
    const { w } = await begun(state, { [PAGE]: { status: 429, headers } });
    refusedWith((await render(w)).answer, "source_refused", { reason: "too_many" });
    const pace = askHost(w.fetching, web(PAGE));
    assert.ok(!pace.admitted && pace.why === "cooling_off");
  },

  "a page that never stops moving is given up": async (state) => {
    const hop = (n: number) => `https://records.example.gov/hop-${n}`;
    const pages = Object.fromEntries(Array.from({ length: 20 }, (_, n) => [hop(n), { leads: hop(n + 1) }]));
    const { w } = await begun(state, { ...pages, [PAGE]: { leads: hop(0) } });
    refusedWith((await render(w)).answer, "redirect_refused", { why: "too_many", target: hop(10) });
  },

  "the address a page writes for itself is taken only on its own host": async (state) => {
    for (const [shows, expected] of [
      ["https://records.example.gov/minutes/2026-03/item-4", "https://records.example.gov/minutes/2026-03/item-4"],
      ["https://elsewhere.example.org/", PAGE],
      ["about:blank", PAGE],
    ] as const) {
      const { w } = await begun(state, { [PAGE]: { shows } });
      assert.equal(value((await render(w)).answer).servedFrom, expected);
    }
  },

  "a page that is an error, that cannot be reached or that shows nothing is none": async (state) => {
    for (const [page, code, detail] of [
      [{ status: 404 }, "source_refused", { reason: "not_found", status: 404 }],
      [{ status: 429, headers: { "Retry-After": "600" } }, "source_refused", { reason: "too_many" }],
      [{ status: 500 }, "source_failed", { reason: "source_error", status: 500 }],
      [{ unreachable: true }, "source_failed", { reason: "unreachable" }],
      [{ shows: "chrome-error://chromewebdata/" }, "source_failed", { reason: "unreachable" }],
      [{ html: null }, "render_empty", {}],
      [
        { html: "<html><head><title>x</title></head><body><div id=app> &nbsp;</div><script>1</script></body></html>" },
        "render_empty",
        {},
      ],
      [{ html: `<html><body>${"é".repeat(14_000_000)}</body></html>` }, "body_too_large", { limitBytes: 26_214_400 }],
    ] as const satisfies readonly (readonly [BrowserPage, string, object])[]) {
      const { w, log } = await begun(state, { [PAGE]: page });
      refusedWith((await render(w)).answer, code, detail);
      assert.equal(log.closed, 1);
      if (code === "source_refused" && "headers" in page) assert.equal(askHost(w.fetching, web(PAGE)).admitted, false);
    }
  },

  "a host that is held is asked nothing by a page, and one that refuses a page's request is held": async (state) => {
    const { w, log } = await begun(state, {
      [PAGE]: {
        requests: [
          { url: "https://data.example.org/1", status: 503 },
          { url: "https://data.example.org/2", afterMs: 100 },
        ],
      },
    });
    const visit = await visited(w);
    const { answer, loads } = await render(w, named(), visit);
    value(answer);
    assert.ok(!log.sent.some(({ url }) => url.endsWith("/2")));
    assert.equal(loads.find(({ address }) => address.endsWith("/2"))?.outcome, "blocked");
    w.net.on(PAGE, { status: 429 });
    w.clock.advance(SECOND);
    await fetchAddress(w.fetching, await w.as("ann"), named(), bounds());
    refusedWith((await render(w, named(), visit)).answer, "host_held", { why: "cooling_off" });
    assert.equal(log.sessions, 1);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a page's login goes with requests to its own host alone": async (state) => {
    const { w, log } = await begun(state, {
      [PAGE]: { requests: [{ url: "https://records.example.gov/rows" }, { url: "https://data.example.org/rows" }] },
    });
    const { ann } = await w.members("ann");
    const ctx = await w.as(ann);
    const login = await w.done(ctx, supplySourceLogin, {
      host: "records.example.gov",
      whose: "own",
      login: { kind: "key", header: "X-Key", key: "k-1" },
      charge: null,
    });
    const order: Order = { ...named(), signIn: { login: login.id, chargeShown: null } };
    const page = value(await fetchAddress(w.fetching, ctx, order, bounds()));
    assert.ok(page.answer === "served");
    const answer = value(await renderPage(w.fetching, ctx, order, page.visit, async () => {}));
    assert.equal(answer.made.signedInAs, "member");
    assert.deepEqual(
      log.sent.map(({ url, headers }) => [url, headers["x-key"]]),
      [
        [PAGE, "k-1"],
        ["https://records.example.gov/rows", "k-1"],
        ["https://data.example.org/rows", undefined],
      ],
    );
  },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "a page an archive served is shown from that archive's copies alone": async (state) => {
    const WEB = "https://web.archive.org/web";
    const raw = `${WEB}/20200102030405id_`;
    const original = "http://records.example.gov/old";
    const nearest = `${WEB}/20200301000000id_/https://data.example.org/rows`;
    const { w, log } = await begun(state, {
      [`${raw}/${original}`]: {
        headers: { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" },
        requests: [
          { url: "http://records.example.gov/a.js", type: "Script" },
          { url: "https://data.example.org/rows", leads: nearest, headers: { "memento-datetime": "x" }, status: 403 },
        ],
      },
    });
    const order = named(`${raw}/${original}`);
    w.net.on(order.address, {
      headers: { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT", link: `<${original}>; rel="original"` },
      body: "<html>",
    });
    const answer = value((await render(w, order)).answer);
    assert.deepEqual(
      log.sent.map(({ url }) => url),
      [`${raw}/${original}`, `${raw}/http://records.example.gov/a.js`, `${raw}/https://data.example.org/rows`, nearest],
    );
    assert.equal(answer.servedFrom, order.address);
    assert.deepEqual(answer.otherOrigins, ["https://data.example.org"]);
    // A copy of a refusal says nothing of what the archive will bear.
    assert.notEqual(w.net.sent.length, 0);
    const pace = askHost(w.fetching, order.address);
    assert.ok(pace.admitted || pace.why === "allowance_spent");
  },

  // ---- how much is rendered ----

  "ten pages are rendered at once, and the next is told when to ask again": async (state) => {
    const { w, log } = await begun(state, { [PAGE]: {} });
    const visit = await visited(w);
    const answers = await Promise.all(Array.from({ length: 12 }, () => render(w, named(), visit)));
    const refused = answers.filter(({ answer }) => !answer.ok).map(({ answer }) => answer);
    assert.equal(refused.length, 2);
    for (const answer of refused) refusedWith(answer, "render_waits");
    assert.equal(log.sessions, 10);
    value((await render(w, named(), visit)).answer);
  },

  "twenty minutes are rendered in a day, by the time each took, and the next day begins again": async (state) => {
    const { w } = await begun(state, { [PAGE]: { hangs: true } });
    let shown = 0;
    for (;;) {
      const { answer } = await render(w);
      if (!answer.ok) {
        refusedWith(answer, "render_waits", { until: at(Date.UTC(2026, 11, 23)) });
        break;
      }
      shown++;
      w.clock.advance(10 * SECOND);
      if (shown > 100) assert.fail("no end to the day's allowance");
    }
    // Each took a little over fifteen seconds, the whole of the time a page is given to come to rest.
    assert.ok(shown >= 70 && shown <= 80, `${shown} shown`);
    w.clock.advance(Date.UTC(2026, 11, 23) - w.clock.now());
    value((await render(w)).answer);
  },

  "without a browser nothing is rendered, and one that gives no session now is asked again later": async (state) => {
    const none = await world(state, { startedAt: START - HOUR });
    none.net.on(PAGE, { body: "x" });
    refusedWith((await render(none)).answer, "render_unavailable");
    for (const [mode, code] of [
      [{ acquire: 404 }, "render_unavailable"],
      [{ upgrade: 400 }, "render_unavailable"],
      [{ acquire: 429 }, "render_waits"],
      [{ upgrade: 503 }, "render_waits"],
    ] as const) {
      const { w } = await begun(state, { [PAGE]: {} }, mode);
      refusedWith((await render(w)).answer, code);
    }
    const { w, log } = await begun(state, { [PAGE]: {} }, { slowMs: 11_000 });
    refusedWith((await render(w)).answer, "source_failed", { reason: "no_answer" });
    assert.deepEqual([log.ended, log.closed], [1, 1]);
  },

  "what takes the loads may fail, which ends the rendering and is not hidden": async (state) => {
    const { w, log } = await begun(state, { [PAGE]: {} });
    const visit = await visited(w);
    const ctx = await w.as("ann");
    await assert.rejects(
      renderPage(w.fetching, ctx, named(), visit, async () => {
        throw new Error("the store is full");
      }),
      /the store is full/,
    );
    assert.deepEqual([log.ended, log.closed], [1, 1]);
    refusedWith(await renderPage(w.fetching, ctx, named(), "none" as Visit, async () => {}), "visit_over");
  },
});
