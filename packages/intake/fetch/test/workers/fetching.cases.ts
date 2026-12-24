// One fetch of an address: what is observed, how its body is handed on, what each answer of a source's means, where a
// redirect may lead, Drive and the publisher's other routes, and what is learned of the address.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Attempt,
  attemptsAfter,
  type Body,
  type FetchBounds,
  fallbackFigures,
  fetchAddress,
  keepBrowser,
  type Order,
  type PublicAddress,
  reachabilityOf,
  registerOtherRoutes,
  type Served,
} from "../../contract.ts";
import { headerIn, type Page } from "./internet.ts";
import {
  at,
  BROWSERS,
  bounds,
  DAY,
  HOUR,
  MINUTE,
  named,
  PAGE,
  refusedWith,
  START,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

async function read(body: Body): Promise<string> {
  let text = "";
  for (;;) {
    const piece = value(await body.next());
    if (piece === null) return text;
    text += new TextDecoder().decode(piece);
  }
}

const get = async (w: World, order: Order = named(), given: Partial<FetchBounds> = {}) =>
  fetchAddress(w.fetching, await w.as("ann"), order, bounds(given));

async function served(w: World, order?: Order, given?: Partial<FetchBounds>): Promise<Served> {
  const answer = value(await get(w, order, given));
  if (answer.answer !== "served") assert.fail("nothing was served");
  return answer;
}

/** The attempts recorded so far, without where they stand and when. */
const attempts = (w: World): readonly (readonly unknown[])[] =>
  attemptsAfter(w.fetching, null, 100).attempts.map(({ address, route, outcome, reason, movedTo }: Attempt) => [
    address,
    route,
    outcome,
    reason,
    movedTo,
  ]);

const DRIVE = "https://docs.google.com/document/d/1AbC_dEf-GhIjKlMnOp/edit";
const EXPORT = "https://docs.google.com/document/d/1AbC_dEf-GhIjKlMnOp/export?format=odt";

export const Cases = casesObject({
  "what was observed is what went out and came back, but for the browser's name and what sets a cookie": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, {
      headers: {
        "Content-Type": "Text/HTML; charset=utf-8",
        "Content-Length": "7",
        ETag: '"v1"',
        "Last-Modified": "Mon, 21 Dec 2026 08:00:00 GMT",
        "Set-Cookie": "session=1",
      },
      body: ["min", "", "utes"],
    });
    const answer = await served(w);
    assert.deepEqual(answer.observed, {
      requested: PAGE,
      sent: [{ name: "accept", value: "*/*" }],
      presented: true,
      redirects: [],
      servedFrom: PAGE,
      servedBy: "records.example.gov",
      unprotected: false,
      status: 200,
      headers: [
        { name: "content-type", value: "Text/HTML; charset=utf-8" },
        { name: "content-length", value: "7" },
        { name: "etag", value: '"v1"' },
        { name: "last-modified", value: "Mon, 21 Dec 2026 08:00:00 GMT" },
      ],
      mediaType: "text/html",
      statedBytes: 7,
      at: at(START),
    });
    assert.deepEqual(answer.through, { route: "publisher" });
    assert.deepEqual(answer.validators, { etag: '"v1"', lastModified: "Mon, 21 Dec 2026 08:00:00 GMT" });
    assert.deepEqual(answer.made, {
      retrievedFrom: PAGE,
      onBehalfOf: "ann",
      directedBy: { directed: "none" },
      signedInAs: null,
    });
    assert.equal(answer.body.begins, 0);
    assert.equal(await read(answer.body), "minutes");
    assert.equal(value(await answer.body.next()), null, "the end is answered again");
    assert.equal(w.net.sent[0]?.withinMs, 10_000);
    assert.deepEqual(attempts(w), [[PAGE, "publisher", "served", null, null]]);
  },

  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  "a body over its bound is refused with its size and the bound, before it is read or as it passes it": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, { headers: { "content-length": "1001" }, body: "x".repeat(1001) });
    refusedWith(await get(w, named(), { mostBytes: 1000, routes: "any" }), "body_too_large", {
      statedBytes: 1001,
      limitBytes: 1000,
      next: [],
    });
    w.net.on(PAGE, { headers: { "content-length": "3" }, body: ["x".repeat(600), "y".repeat(400), "z", "never"] });
    const { body } = await served(w, named(), { mostBytes: 1000 });
    assert.equal(value(await body.next())?.length, 600);
    assert.equal(value(await body.next())?.length, 400);
    for (let again = 0; again < 2; again++)
      assert.deepEqual(await body.next(), {
        ok: false,
        code: "body_too_large",
        statedBytes: null,
        limitBytes: 1000,
      });
    assert.equal(w.net.dropped, 2, "no more of either is read");
    assert.deepEqual(attempts(w), [
      [PAGE, "publisher", "not_taken", "body_too_large", null],
      [PAGE, "publisher", "served", null, null],
      [PAGE, "publisher", "not_taken", "body_too_large", null],
    ]);
  },

  "a body the team's browser stopped at its bound is refused as too large, and no failure of the source's": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, { body: ["min"], breaks: "too-large" });
    const { body } = await served(w, named(), { mostBytes: 1000 });
    value(await body.next());
    refusedWith(await body.next(), "body_too_large", { statedBytes: null, limitBytes: 1000 });
    assert.deepEqual(attempts(w).at(-1), [PAGE, "publisher", "not_taken", "body_too_large", null]);
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 0);
  },

  "a body that breaks off is refused once and for all, and recorded as a failure when it does": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { body: ["min"], breaks: "broke-off" });
    const { body } = await served(w);
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 0);
    value(await body.next());
    for (let again = 0; again < 2; again++) refusedWith(await body.next(), "body_interrupted");
    assert.deepEqual(attempts(w), [
      [PAGE, "publisher", "served", null, null],
      [PAGE, "publisher", "failed", "unreachable", null],
    ]);
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 1);
    // One that breaks off before its first byte served nothing.
    w.net.on(PAGE, { body: [], breaks: "broke-off" });
    refusedWith(await get(w), "source_failed", { reason: "unreachable" });
  },

  "a body its reader stops is dropped, and gives no more": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { body: ["a", "b", "c"] });
    const { body } = await served(w);
    value(await body.next());
    await body.stop();
    assert.equal(value(await body.next()), null);
    assert.equal(w.net.dropped, 1);
    assert.equal(attempts(w).length, 1);
  },

  "a copy that has not changed is answered so, by what the source gave to ask with": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, ({ headers }) =>
      headerIn(headers, "if-none-match") === '"v1"' ? { status: 304 } : { status: 200, body: "new" },
    );
    const unlessChanged = { etag: '"v1"', lastModified: "Mon, 21 Dec 2026 08:00:00 GMT" };
    const answer = value(await get(w, named(), { unlessChanged }));
    assert.equal(answer.answer, "unchanged");
    assert.equal(answer.observed.status, 304);
    assert.equal(headerIn(w.net.sent[0]?.headers ?? [], "if-modified-since"), unlessChanged.lastModified);
    assert.deepEqual(attempts(w), [[PAGE, "publisher", "unchanged", null, null]]);
    assert.equal(
      await read((await served(w, named(), { unlessChanged: { etag: '"v0"', lastModified: null } })).body),
      "new",
    );
    // The answer means nothing to a request that asked no such thing.
    w.net.on(PAGE, { status: 304 });
    refusedWith(await get(w), "source_refused", { reason: "other", status: 304 });
  },

  "a body broken off is taken up from where it stopped only on the source's strong tag, and else begins again": async (
    state,
  ) => {
    const w = await world(state);
    const whole = "0123456789";
    w.net.on(PAGE, ({ headers }): Page => {
      const range = /^bytes=(\d+)-$/.exec(headerIn(headers, "range") ?? "")?.[1];
      if (range === undefined || headerIn(headers, "if-range") !== '"v1"') return { body: whole };
      return {
        status: 206,
        headers: { "content-range": `bytes ${range}-9/10`, "content-length": String(10 - Number(range)) },
        body: whole.slice(Number(range)),
      };
    });
    const resumed = await served(w, named(), { from: { offset: 4, etag: '"v1"' } });
    assert.deepEqual([resumed.body.begins, await read(resumed.body)], [4, "456789"]);
    assert.equal(resumed.observed.statedBytes, 10);
    for (const etag of ['"v2"', 'W/"v1"', ""]) {
      const again = await served(w, named(), { from: { offset: 4, etag } });
      assert.deepEqual([again.body.begins, await read(again.body)], [0, whole], etag);
    }
    assert.equal(headerIn(w.net.sent[2]?.headers ?? [], "range"), undefined, "a weak tag asks for no part");
    // The bound is the whole document's.
    refusedWith(await get(w, named(), { from: { offset: 4, etag: '"v1"' }, mostBytes: 9 }), "body_too_large", {
      statedBytes: 10,
    });
    // Another part than was asked for continues nothing, and one nobody asked for is no document.
    w.net.on(PAGE, { status: 206, headers: { "content-range": "bytes 0-3/10" }, body: "0123" });
    refusedWith(await get(w, named(), { from: { offset: 4, etag: '"v1"' } }), "source_failed", {
      reason: "source_error",
      status: 206,
    });
    refusedWith(await get(w), "source_failed", { reason: "source_error" });
  },

  // canon:jdn93k — A refusal by a source is recorded as a refusal
  "a body that broke off after its last byte is asked for whole, and nothing is held against its source": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, ({ headers }) =>
      headerIn(headers, "range") === undefined
        ? { body: "0123456789" }
        : { status: 416, headers: { "content-range": "bytes */10" }, body: "no such part" },
    );
    const again = await served(w, named(), {
      from: { offset: 10, etag: '"v1"' },
      unlessChanged: { etag: '"v1"', lastModified: null },
    });
    assert.deepEqual([again.body.begins, await read(again.body)], [0, "0123456789"]);
    assert.equal(headerIn(w.net.sent[1]?.headers ?? [], "if-none-match"), undefined);
    assert.deepEqual(attempts(w), [[PAGE, "publisher", "served", null, null]]);
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 0);
    // Asked for no part, it is a refusal like another.
    w.net.on(PAGE, { status: 416 });
    refusedWith(await get(w), "source_refused", { reason: "other", status: 416 });
  },

  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  // canon:jdn93k — A refusal by a source is recorded as a refusal
  "each refusal of a source's is read from its status alone, with the steps that could still bring the document":
    async (state) => {
      const w = await world(state);
      const all = ["own_browser", "upload", "records_request"];
      let n = 0;
      for (const [status, headers, reason, steps] of [
        [401, { "WWW-Authenticate": 'Basic realm="Records"' }, "login", ["sign_in", ...all]],
        [401, { "www-authenticate": "Bearer" }, "login", ["sign_in", ...all]],
        [401, { "www-authenticate": "Negotiate" }, "login", ["sign_in", ...all]],
        [401, {}, "login", ["sign_in", ...all]],
        [402, {}, "fee", all],
        [403, { "www-authenticate": "Basic" }, "forbidden", ["wait", ...all]],
        [429, {}, "too_many", ["wait", ...all]],
        [503, {}, "unavailable", ["wait", ...all]],
        [404, {}, "not_found", ["upload", "records_request"]],
        [410, {}, "not_found", ["upload", "records_request"]],
        [451, {}, "legal", all],
        [418, {}, "other", all],
        [302, {}, "other", all],
      ] as const) {
        const address = `https://source-${n++}.example.gov/x`;
        w.net.on(address, { status, headers, body: "Please sign in, pay the fee, or prove you are no robot" });
        const answer = await get(w, named(address));
        refusedWith(answer, "source_refused", { reason, status, signedIn: false, takesLogin: steps[0] === "sign_in" });
        if (answer.ok) return;
        assert.deepEqual(
          answer.next.map(({ step }) => step),
          steps,
          `${status}`,
        );
        assert.deepEqual(answer.tried, [{ route: "publisher", outcome: "source_refused", at: at(w.clock.now()) }]);
        assert.deepEqual(attempts(w).at(-1), [address, "publisher", "refused", reason, null]);
      }
    },

  "a source that fails, does not answer or answers nothing is told apart from one that refuses": async (state) => {
    const w = await world(state);
    let n = 0;
    for (const [answers, reason, status] of [
      ["unreachable", "unreachable", null],
      ["no_answer", "no_answer", null],
      [{ status: 500 }, "source_error", 500],
      [{ status: 502, body: "gateway" }, "source_error", 502],
      [{ status: 200 }, "empty", 200],
      [{ status: 204 }, "empty", 204],
      [{ status: 200, body: ["", ""] }, "empty", 200],
    ] as const) {
      const address = `https://source-${n++}.example.gov/x`;
      w.net.on(address, answers);
      const answer = await get(w, named(address));
      refusedWith(answer, "source_failed", { reason, status });
      if (answer.ok) return;
      assert.deepEqual(
        answer.next.map(({ step }) => step),
        ["wait", "own_browser", "upload", "records_request"],
      );
      assert.deepEqual(attempts(w).at(-1), [address, "publisher", "failed", reason, null]);
    }
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "a host the team's own pace holds is no failure of the source's, and is counted apart": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { status: 429 });
    await get(w);
    for (let again = 0; again < 2; again++) {
      const answer = await get(w);
      refusedWith(answer, "host_held", {
        host: "records.example.gov",
        why: "cooling_off",
        until: at(START + MINUTE),
        next: [{ step: "wait", until: at(START + MINUTE) }, { step: "own_browser" }, { step: "upload" }],
      });
    }
    assert.deepEqual(reachabilityOf(w.fetching, web(PAGE)), {
      failures: 1,
      firstFailure: at(START),
      held: 2,
      lastServed: null,
      fallbackDue: false,
    });
    assert.deepEqual(attempts(w).at(-1), [PAGE, "publisher", "held", "cooling_off", null]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
  "the team's browser being down or full is no failure of the source's, and nothing is sent another way": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(/./, { body: "minutes" });
    const until = at(START + HOUR);
    const own = [{ step: "own_browser" }, { step: "upload" }];
    for (const [answers, code, detail] of [
      [{ code: "browser-absent" }, "browser_down", { fault: "absent", next: own }],
      [{ code: "not-installed", setting: "OUTLETS" }, "browser_down", { fault: "not_installed", next: own }],
      [{ code: "answer-unreadable" }, "browser_down", { fault: "other_build", next: own }],
      [{ code: "request-unknown", field: "address", build: "b" }, "browser_down", { fault: "other_build", next: own }],
      [{ code: "browser-unreachable", status: 503 }, "browser_down", { fault: "unreachable", next: own }],
      [{ code: "browser-not-started" }, "browser_down", { fault: "not_started", next: own }],
      [{ code: "browser-stopped" }, "browser_down", { fault: "stopped", next: own }],
      [{ code: "browser-full", until }, "browser_full", { until, next: [{ step: "wait", until }, ...own] }],
    ] as const) {
      w.team.down = { ok: false, ...answers };
      w.clock.advance(MINUTE);
      const answer = await get(w, named(), { routes: "any", archive: "may" });
      refusedWith(answer, code, detail);
      if (!answer.ok)
        assert.deepEqual(
          answer.tried.map(({ route, outcome }) => [route, outcome]),
          [["publisher", code]],
        );
      assert.deepEqual(attempts(w).at(-1), [PAGE, "publisher", "held", code, null]);
    }
    assert.deepEqual(w.net.sent, []);
    const reach = reachabilityOf(w.fetching, web(PAGE));
    assert.deepEqual([reach?.failures, reach?.held], [0, 8]);
  },

  // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "every request leaves by the team's browser, presenting the member's with the hints it sent and no other header":
    async (state) => {
      const w = await world(state);
      keepBrowser(
        w.fetching,
        await w.as("ann", "Mozilla/5.0 (kept)", { "sec-ch-ua": '"Chromium"', "sec-ch-ua-mobile": "?0" }),
      );
      stand(w, "sweep", "SWP-1", "ann");
      const led = "https://files.example.org/03.pdf";
      w.net.on(PAGE, { status: 302, headers: { location: led } });
      w.net.on(led, { body: "minutes" });
      const { observed } = value(
        await fetchAddress(w.fetching, await w.as("scheduler"), under("sweep", "SWP-1"), bounds()),
      );
      assert.deepEqual(observed.sent, [{ name: "accept", value: "*/*" }], "what tells of the browser is not told");
      assert.equal(w.net.sent.length, 2);
      for (const { by, headers } of w.net.sent)
        assert.deepEqual(
          [by, headers],
          [
            "send",
            [
              { name: "user-agent", value: "Mozilla/5.0 (kept)" },
              { name: "sec-ch-ua", value: '"Chromium"' },
              { name: "sec-ch-ua-mobile", value: "?0" },
              { name: "accept", value: "*/*" },
            ],
          ],
        );
    },

  // ---- over http ----

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:3r3zkk — The routes by which a document arrives
  "an http address is asked over https first, and over http only where its site offers none, which is told": async (
    state,
  ) => {
    const w = await world(state);
    const [open, secure] = ["http://old.example.gov/a?b=1", "https://old.example.gov/a?b=1"];
    w.net.on(open, { body: "over http" });
    const alone = await served(w, named(open));
    assert.deepEqual(w.net.asked(), [secure, open]);
    assert.deepEqual(
      [alone.observed.unprotected, alone.observed.requested, alone.observed.servedFrom, alone.made.retrievedFrom],
      [true, open, open, open],
    );
    assert.equal(await read(alone.body), "over http");
    assert.deepEqual(attempts(w), [[open, "publisher", "served", null, null]]);

    w.net.on(secure, { body: "over https" });
    const offered = await served(w, named(open));
    assert.deepEqual(
      [offered.observed.unprotected, offered.observed.requested, offered.observed.servedFrom],
      [false, open, secure],
    );
    // A site that refuses over https, or is slow to answer there, offers it all the same.
    for (const [answers, code] of [
      [{ status: 404 }, "source_refused"],
      ["no_answer", "source_failed"],
    ] as const) {
      w.net.on(secure, answers);
      w.clock.advance(MINUTE);
      const asked = w.net.sent.length;
      refusedWith(await get(w, named(open)), code);
      assert.deepEqual(w.net.asked().slice(asked), [secure]);
    }
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:y0zxhv — How a fetch is admitted
  "a site that offers only http is fetched however slow its pace, both tries being on one admission": async (state) => {
    // At four a minute the least gap after a request is nine seconds, over what is waited for inside one.
    const w = await world(state, { settings: { appetitePerMinute: 4 } });
    const [open, secure] = ["http://old.example.gov/a", "https://old.example.gov/a"];
    w.net.on(open, { body: "x" });
    for (const answers of ["unreachable", { status: 301, headers: { location: open } }] as const) {
      w.net.on(secure, answers);
      const asked = w.net.sent.length;
      assert.equal((await served(w, named(open))).observed.servedFrom, open);
      assert.deepEqual(w.net.asked().slice(asked), [secure, open]);
      refusedWith(await get(w, named(open)), "host_held", { why: "allowance_spent" });
      w.clock.advance(HOUR);
    }
  },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  // canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
  "an archived copy's own address is answered as the archive's, in either scheme": async (state) => {
    const w = await world(state);
    const original = "http://old.example.gov/a";
    const raw = `https://web.archive.org/web/20200102030405id_/${original}`;
    w.net.on(raw, {
      headers: { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT", link: `<${original}>; rel="original"` },
      body: "x",
    });
    for (const scheme of ["https", "http"]) {
      const copy = await served(w, named(`${scheme}://web.archive.org/web/20200102030405/${original}`));
      assert.deepEqual([copy.through.route, copy.observed.servedFrom], ["archive", raw]);
    }
    assert.deepEqual(w.net.asked(), [raw, raw]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "a body lost because the browser stopped is no failure of the source's": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { body: ["min"], breaks: "browser-stopped" });
    const { body } = await served(w);
    value(await body.next());
    for (let n = 0; n < 2; n++) refusedWith(await body.next(), "browser_down", { fault: "stopped" });
    w.clock.advance(MINUTE);
    w.net.on(PAGE, { body: [], breaks: "browser-stopped" });
    refusedWith(await get(w, named(), { routes: "any", archive: "may" }), "browser_down", { fault: "stopped" });
    assert.deepEqual(
      attempts(w).map(([, , ...came]) => came),
      [
        ["served", null, null],
        ["held", "browser_down", null],
        ["held", "browser_down", null],
      ],
    );
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 0);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a site that leads its https address back to http offers none, and one led to http later is asked over https first":
    async (state) => {
      const w = await world(state);
      const [open, secure] = ["http://old.example.gov/a", "https://old.example.gov/a"];
      w.net.on(secure, { status: 301, headers: { location: open } });
      w.net.on(open, { body: "x" });
      const back = await served(w, named(open));
      assert.deepEqual(w.net.asked(), [secure, open]);
      assert.deepEqual(
        [back.observed.unprotected, back.observed.redirects],
        [true, [{ from: secure, to: open, status: 301 }]],
      );

      w.clock.advance(HOUR);
      w.net.on(PAGE, { status: 302, headers: { location: "http://new.example.gov/b" } });
      w.net.on("https://new.example.gov/b", { body: "x" });
      const led = await served(w);
      assert.deepEqual([led.observed.unprotected, led.observed.servedFrom], [false, "https://new.example.gov/b"]);

      // A redirect that came over http could have been anybody's, whatever it led to.
      w.clock.advance(HOUR);
      w.net.on("http://moved.example.gov/c", { status: 301, headers: { location: "https://new.example.gov/b" } });
      const hop = await served(w, named("http://moved.example.gov/c"));
      assert.deepEqual([hop.observed.unprotected, hop.observed.servedFrom], [true, "https://new.example.gov/b"]);
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:y0zxhv — How a fetch is admitted
  "an address given over https whose site offers only http is fetched over it on one admission, and says so": async (
    state,
  ) => {
    // At four a minute a second admission would be refused.
    const w = await world(state, { settings: { appetitePerMinute: 4 } });
    const open = PAGE.replace("https:", "http:");
    w.net.on(open, { body: "over http" });
    const { observed, made, body } = await served(w);
    assert.deepEqual(w.net.asked(), [PAGE, open]);
    assert.deepEqual(
      [observed.unprotected, observed.requested, observed.servedFrom, made.retrievedFrom],
      [true, PAGE, open, open],
    );
    assert.equal(await read(body), "over http");
    assert.deepEqual(attempts(w), [[PAGE, "publisher", "served", null, null]]);

    // A redirect to such an address, from one that came protected, is followed so too.
    w.clock.advance(HOUR);
    const from = "https://moved.example.gov/a";
    w.net.on(from, { status: 302, headers: { location: PAGE } });
    const led = await served(w, named(from));
    assert.deepEqual([led.observed.unprotected, led.observed.servedFrom], [true, open]);

    // One that answers over https, whatever it says, is asked over nothing else; nor is one that is slow there.
    for (const answers of [{ status: 404 }, { status: 503 }, "no_answer"] as const) {
      w.clock.advance(HOUR);
      w.net.on(PAGE, answers);
      const asked = w.net.sent.length;
      assert.equal((await get(w, named())).ok, false);
      assert.deepEqual(w.net.asked().slice(asked), [PAGE]);
    }
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a site reached in neither scheme, or whose http leads back to an https that can't be reached, is unreachable":
    async (state) => {
      const w = await world(state);
      const open = PAGE.replace("https:", "http:");
      for (const address of [PAGE, open]) {
        for (const answers of ["unreachable", { status: 301, headers: { location: PAGE } }] as const) {
          w.net.on(open, answers);
          const asked = w.net.sent.length;
          refusedWith(await get(w, named(address)), "source_failed", { reason: "unreachable" });
          assert.deepEqual(w.net.asked().slice(asked), [PAGE, open]);
          w.clock.advance(HOUR);
        }
      }
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "Drive's file and an archive's copy, whose hosts offer https, are asked over it alone": async (state) => {
    const w = await world(state);
    w.net.on(/^http:/, { body: "x" });
    for (const address of [
      "https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/edit",
      "https://docs.google.com/document/d/e/2PACX-1vAbCdEfGhIjKlMnOp/pub",
      "http://docs.google.com/document/d/e/2PACX-1vQrStUvWxYz012345/pub",
      "https://web.archive.org/web/20200102030405/https://old.example.gov/a",
    ])
      refusedWith(await get(w, named(address)), "source_failed", { reason: "unreachable" });
    // Nor is Drive over http where another host leads to it.
    w.net.on(PAGE, { status: 302, headers: { location: "http://docs.google.com/document/d/e/2PACX-1v/pub" } });
    refusedWith(await get(w), "source_failed", { reason: "unreachable" });
    assert.ok(w.net.sent.length === 6 && w.net.asked().every((address) => address.startsWith("https:")));
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:jdn93k — A refusal by a source is recorded as a refusal
  "a refusal says whether it came over an unprotected connection, at its end or on the way": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { status: 404 });
    refusedWith(await get(w), "source_refused", { reason: "not_found", unprotected: false });
    const [open, led] = ["http://old.example.gov/a", "http://old.example.gov/b"];
    w.net.on(open, { status: 404 });
    refusedWith(await get(w, named("https://old.example.gov/a")), "source_refused", {
      reason: "not_found",
      unprotected: true,
    });
    w.net.on(led, { status: 302, headers: { location: PAGE } });
    refusedWith(await get(w, named(led)), "source_refused", { reason: "not_found", unprotected: true });
  },

  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  "an act that names an address names it in either scheme": async (state) => {
    const w = await world(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "sweep", "SWP-1", "ann", "http://old.example.gov/");
    w.net.on("https://old.example.gov/a", { status: 302, headers: { location: "https://old.example.gov/b" } });
    w.net.on("https://old.example.gov/b", { body: "x" });
    const order = under("sweep", "SWP-1", "http://old.example.gov/a");
    value(await fetchAddress(w.fetching, await w.as("scheduler"), order, bounds()));
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a host whose name leads to a private network is refused, as named or as led to": async (state) => {
    const w = await world(state);
    w.team.privately.add("inside.example.org");
    const inside = "https://inside.example.org/x";
    w.net.on(inside, { body: "x" });
    const next = ["own_browser", "upload", "records_request"].map((step) => ({ step }));
    refusedWith(await get(w, named(inside)), "private_address", { next });
    assert.deepEqual(attempts(w).at(-1), [inside, "publisher", "failed", "private_address", null]);
    w.net.on(PAGE, { status: 302, headers: { location: inside } });
    refusedWith(await get(w), "redirect_refused", { target: inside, why: "private_address", next });
    assert.deepEqual(w.net.asked(), [PAGE]);
  },

  // ---- redirects ----

  // canon:9xhdps — Every outbound fetch to another party's server is paced per host
  "redirects are followed one by one, each at its own host's pace, and each is told": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { status: 301, headers: { Location: "../2026/03.pdf#top" }, body: "moved" });
    w.net.on("https://records.example.gov/2026/03.pdf", {
      status: 307,
      headers: { location: "//files.example.org/03.pdf" },
    });
    w.net.on("https://files.example.org/03.pdf", { body: "minutes" });
    const { observed, made } = await served(w);
    assert.deepEqual(observed.redirects, [
      { from: PAGE, to: "https://records.example.gov/2026/03.pdf", status: 301 },
      { from: "https://records.example.gov/2026/03.pdf", to: "https://files.example.org/03.pdf", status: 307 },
    ]);
    assert.deepEqual(
      [observed.requested, observed.servedFrom, observed.servedBy],
      [PAGE, "https://files.example.org/03.pdf", "files.example.org"],
    );
    assert.equal(made.retrievedFrom, "https://files.example.org/03.pdf");
    const [first, second, third] = w.net.sent.map((sent) => sent.at);
    assert.ok(Number(second) - Number(first) >= 3000, "the same host's gap");
    assert.equal(third, second, "another host's own");
    assert.equal(observed.at, at(Number(third)));
    assert.deepEqual(attempts(w), [[PAGE, "publisher", "served", null, "https://files.example.org/03.pdf"]]);
  },

  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  "a redirect to where the fetch does not go is not followed, its target told and without a login": async (state) => {
    const w = await world(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "sweep", "SWP-1", "ann", "https://records.example.gov/");
    const leads = ["own_browser", "upload", "records_request"];
    for (const [location, target, why, outcome, steps] of [
      ["ftp://records.example.gov/x", "ftp://records.example.gov/x", "address_not_https", "failed", leads],
      ["https://10.0.0.1/x", "https://10.0.0.1/x", "address_not_public", "failed", leads],
      ["https://u:p@files.example.org/x", "https://files.example.org/x", "address_not_public", "failed", leads],
      ["https://", "https://", "address_malformed", "failed", leads],
      ["https://team.example.org/x", "https://team.example.org/x", "own_host", "not_taken", []],
      ["https://files.example.org/x", "https://files.example.org/x", "address_not_covered", "not_taken", leads],
    ] as const) {
      w.net.on(PAGE, { status: 302, headers: { location } });
      const asked = w.net.sent.length;
      const answer = await fetchAddress(w.fetching, await w.as("scheduler"), under("sweep", "SWP-1"), bounds());
      refusedWith(answer, "redirect_refused", { target, why, next: steps.map((step) => ({ step })) });
      assert.equal(w.net.sent.length, asked + 1, "the target was not asked");
      assert.deepEqual(attempts(w).at(-1), [PAGE, "publisher", outcome, "redirect_refused", target]);
      w.clock.advance(MINUTE);
    }
  },

  "a chain of over ten redirects is given up": async (state) => {
    const w = await world(state);
    w.net.on(/hop/, ({ address }) => {
      const n = Number(/hop-(\d+)/.exec(address)?.[1]);
      return { status: 302, headers: { location: `https://hop-${n + 1}.example.gov/` } };
    });
    refusedWith(await get(w, named("https://hop-0.example.gov/")), "redirect_refused", {
      why: "too_many",
      target: "https://hop-11.example.gov/",
    });
    assert.equal(w.net.sent.length, 11);
    w.net.on("https://hop-10.example.gov/", { body: "the tenth" });
    w.clock.advance(MINUTE);
    assert.equal((await served(w, named("https://hop-0.example.gov/"))).observed.redirects.length, 10);
  },

  // ---- Drive ----

  // canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
  "a Drive link is fetched as its export, wherever Google serves that from, and counts as the publisher's": async (
    state,
  ) => {
    const w = await world(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "request", "REQ-1", "ann", DRIVE);
    w.net.on(EXPORT, { status: 307, headers: { location: "https://doc-0k.googleusercontent.com/export/x" } });
    w.net.on("https://doc-0k.googleusercontent.com/export/x", {
      headers: { "content-type": "application/vnd.oasis.opendocument.text" },
      body: "PK",
    });
    const answer = value(
      await fetchAddress(w.fetching, await w.as("scheduler"), under("request", "REQ-1", DRIVE), bounds()),
    );
    assert.ok(answer.answer === "served");
    assert.deepEqual(answer.through, { route: "drive", address: EXPORT, format: "odt" });
    assert.equal(answer.observed.requested, EXPORT);
    assert.deepEqual(attempts(w), [[DRIVE, "drive", "served", null, "https://doc-0k.googleusercontent.com/export/x"]]);
    assert.equal(reachabilityOf(w.fetching, web(DRIVE))?.failures, 0);
  },

  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  "a Drive link is led to no host but Drive's own that the act does not cover": async (state) => {
    const w = await world(state);
    keepBrowser(w.fetching, await w.as("ann"));
    stand(w, "sweep", "SWP-1", "ann", DRIVE);
    const ctx = await w.as("scheduler");
    for (const [led, code] of [
      ["https://drive.usercontent.google.com/download?id=1", "served"],
      ["https://accounts.google.com/ServiceLogin", "drive_shell"],
      ["https://elsewhere.example.com/x", "redirect_refused"],
      ["https://googleusercontent.com.example.com/x", "redirect_refused"],
      ["https://sites.google.com/x", "redirect_refused"],
    ] as const) {
      w.net.on(EXPORT, { status: 302, headers: { location: led } });
      w.net.on(led, code === "drive_shell" ? { body: "<html>Sign in" } : { body: "PK" });
      const answer = await fetchAddress(w.fetching, ctx, under("sweep", "SWP-1", DRIVE), bounds());
      if (code === "served") assert.equal(value(answer).answer, code);
      else refusedWith(answer, code, code === "redirect_refused" ? { target: led, why: "address_not_covered" } : {});
      assert.equal(w.net.asked().includes(led), code !== "redirect_refused", led);
      w.clock.advance(MINUTE);
    }
  },

  // canon:dy96k0 — A Drive shell, the page and not the export, is refused by name
  "Drive's own page in place of the document is refused by name, whatever type it states, and never fallen back to":
    async (state) => {
      const w = await world(state);
      for (const page of [
        { headers: { "content-type": "text/html; charset=utf-8" }, body: "Sign in" },
        { headers: { "content-type": "application/octet-stream" }, body: "\n<!DOCTYPE html><html>" },
        { body: "<html lang=en>" },
      ]) {
        w.net.on(EXPORT, page);
        refusedWith(await get(w, named(DRIVE)), "drive_shell", {
          next: [{ step: "own_browser" }, { step: "upload" }, { step: "records_request" }],
        });
        assert.deepEqual(attempts(w).at(-1), [DRIVE, "drive", "refused", "drive_shell", null]);
      }
      assert.deepEqual(new Set(w.net.asked()), new Set([EXPORT]));
      assert.equal(reachabilityOf(w.fetching, web(DRIVE))?.failures, 3);
    },

  "a file as uploaded may itself be a page, when Drive sends it as a file": async (state) => {
    const w = await world(state);
    const link = "https://drive.google.com/file/d/1AbC_dEf-GhIjKlMnOp/view";
    const download = "https://drive.google.com/uc?export=download&id=1AbC_dEf-GhIjKlMnOp";
    const page = { "content-type": "text/html" };
    w.net.on(download, { headers: page, body: "<html>too large to scan" });
    refusedWith(await get(w, named(link)), "drive_shell");
    w.net.on(download, {
      headers: { ...page, "Content-Disposition": 'attachment; filename="a.html"' },
      body: "<html>",
    });
    const answer = await served(w, named(link));
    assert.deepEqual(answer.through, { route: "drive", address: download, format: null });
    assert.equal(await read(answer.body), "<html>");
  },

  "a folder on Drive is no document, and nothing is asked": async (state) => {
    const w = await world(state);
    for (const link of [
      "https://drive.google.com/drive/folders/1AbC_dEf-GhIjKlMnOp",
      "https://docs.google.com/forms/x",
    ])
      refusedWith(await get(w, named(link), { routes: "any" }), "drive_not_a_document", { tried: [] });
    assert.deepEqual(w.net.sent, []);
    assert.deepEqual(attempts(w), []);
  },

  // ---- other routes ----

  // canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
  "when the publisher's own address fails, its other public routes are tried in order, as far as the act covers them":
    async (state) => {
      const w = await world(state);
      keepBrowser(w.fetching, await w.as("ann"));
      stand(w, "request", "REQ-1", "ann", "https://records.example.gov/", {
        covers: (address) => /records|data/.test(address),
      });
      const portal = "https://data.example.gov/minutes.json";
      const routes = [
        "https://records.example.gov/minutes/2026-03",
        "https://team.example.org/x",
        "https://other.example.org/x",
        "https://data.example.gov/gone",
        portal,
      ];
      value(registerOtherRoutes(w.fetching, () => routes as PublicAddress[]));
      refusedWith(
        registerOtherRoutes(w.fetching, () => []),
        "other_routes_registered",
      );
      w.net.on(PAGE, { status: 403 });
      w.net.on("https://data.example.gov/gone", { status: 404 });
      w.net.on(portal, { body: "{}" });
      const order = under("request", "REQ-1");
      const ctx = await w.as("scheduler");
      refusedWith(await fetchAddress(w.fetching, ctx, order, bounds()), "source_refused", { reason: "forbidden" });
      assert.deepEqual(w.net.asked(), [PAGE], "asked for the publisher alone");
      w.clock.advance(HOUR);
      const answer = value(await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" })));
      assert.ok(answer.answer === "served");
      assert.deepEqual(answer.through, { route: "other_route", address: portal });
      assert.deepEqual(w.net.asked().slice(1), [PAGE, "https://data.example.gov/gone", portal]);
      assert.deepEqual(attempts(w).slice(1), [
        [PAGE, "publisher", "refused", "forbidden", null],
        [PAGE, "other_route", "refused", "not_found", null],
        [PAGE, "other_route", "served", null, null],
      ]);
      // Only the publisher's own address says how reachable it is.
      assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 2);
      // Where none brings it, the refusal answered is the publisher's own, with each route tried.
      w.net.on(portal, "no_answer");
      w.clock.advance(HOUR);
      const refused = await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" }));
      refusedWith(refused, "source_refused", { reason: "forbidden" });
      if (!refused.ok)
        assert.deepEqual(
          refused.tried.slice(0, 3).map(({ route, outcome }) => [route, outcome]),
          [
            ["publisher", "source_refused"],
            ["other_route", "source_refused"],
            ["other_route", "source_failed"],
          ],
        );
    },

  // ---- what is learned ----

  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "the fallback is due after three failures in a row, or after two once the first is fourteen days old": async (
    state,
  ) => {
    const w = await world(state);
    const due = () => reachabilityOf(w.fetching, web(PAGE))?.fallbackDue;
    w.net.on(PAGE, { status: 500 });
    await get(w);
    await get(w);
    assert.equal(due(), false);
    w.clock.advance(14 * DAY - (w.clock.now() - START) - 1);
    assert.equal(due(), false);
    w.clock.advance(1);
    assert.equal(due(), true);
    // A success ends the run.
    w.net.on(PAGE, { body: "x" });
    const again = at(w.clock.now());
    await get(w);
    assert.deepEqual(reachabilityOf(w.fetching, web(`${PAGE}#p`)), {
      failures: 0,
      firstFailure: null,
      held: 0,
      lastServed: again,
      fallbackDue: false,
    });
    w.net.on(PAGE, { status: 404 });
    for (const expected of [false, false, true]) {
      await get(w);
      assert.equal(due(), expected);
    }
  },

  "the three figures are the team's to set, and one that is no positive number is ignored": async (state) => {
    const w = await world(state, {
      settings: { fallbackAfterFailures: "5", fallbackAfterFewerFailures: 1, fallbackAfterDays: -2 },
    });
    w.net.on(PAGE, { status: 500 });
    await get(w);
    assert.deepEqual(fallbackFigures(w.fetching), { afterFailures: 5, afterFewerFailures: 1, afterDays: 14 });
    const due = () => reachabilityOf(w.fetching, web(PAGE))?.fallbackDue;
    w.clock.advance(14 * DAY - 1);
    assert.equal(due(), false);
    w.clock.advance(1);
    assert.equal(due(), true);
  },

  "attempts are read in order, a page at a time": async (state) => {
    const w = await world(state);
    w.net.on(/source/, { body: "x" });
    for (let n = 0; n < 5; n++) await get(w, named(`https://source-${n}.example.gov/x`));
    const first = attemptsAfter(w.fetching, null, 2);
    const second = attemptsAfter(w.fetching, first.next, 10);
    assert.deepEqual(
      [...first.attempts, ...second.attempts].map(({ address }) => address),
      [0, 1, 2, 3, 4].map((n) => `https://source-${n}.example.gov/x`),
    );
    assert.deepEqual(attemptsAfter(w.fetching, second.next, 10), { attempts: [], next: second.next });
    assert.deepEqual(attemptsAfter(w.fetching, null, 0), { attempts: [], next: null });
  },

  "nothing answered of a fetch holds the browser identification it presented": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { body: "x" });
    const { observed, made } = await served(w);
    assert.ok(!JSON.stringify([observed, made]).includes(String(BROWSERS.ann)));
  },

  // ---- whether the source was asked ----

  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "each answer says whether its source was asked, which host and when, whatever the call came to after": async (
    state,
  ) => {
    // One request a minute, so that a host asked once is held as a redirect leads back to it.
    const w = await world(state, { settings: { appetitePerMinute: 1 } });
    const [records, files] = ["records.example.gov", "files.example.org"];
    const there = `https://${files}/03.pdf`;
    const full = { ok: false, code: "browser-full", until: at(START + DAY) } as const;
    const asks = async (code: string, source: object, address: string = PAGE) => {
      w.clock.advance(DAY);
      const got = await get(w, named(address), { routes: "any", archive: "not_yet" });
      w.team.down = null;
      refusedWith(got, code, { source });
    };
    const says = (asked: "yes" | "perhaps", host: string, code: string) =>
      asks(code, { asked, host, at: at(w.clock.now() + DAY) });
    const saysNo = (code: string, address?: string) => asks(code, { asked: "no", archive: false }, address);

    // Led to another host, and back to the first, held by then.
    w.net.on(PAGE, { status: 302, headers: { location: there } });
    w.net.on(there, { status: 302, headers: { location: `${PAGE}?again` } });
    await says("yes", records, "host_held");
    // The browser is full, or doesn't start, only once the first host has answered.
    for (const [down, code] of [
      [full, "browser_full"],
      [{ ok: false, code: "browser-not-started" }, "browser_down"],
    ] as const) {
      w.net.on(PAGE, () => {
        w.team.down = down;
        return { status: 302, headers: { location: there } };
      });
      await says("yes", records, code);
    }
    // The name of the host it was led to leads to a private network, so nothing was asked there.
    w.net.on(PAGE, { status: 302, headers: { location: there } });
    w.team.privately.add(files);
    await says("yes", records, "redirect_refused");
    await saysNo("private_address", there);

    // Refused before anything was let go, and where nothing tells whether it arrived.
    w.team.down = full;
    await saysNo("browser_full");
    w.team.down = { ok: false, code: "browser-unreachable", status: null };
    await says("perhaps", records, "browser_down");
    w.net.on(PAGE, "unreachable");
    await says("perhaps", records, "source_failed");
    w.net.on(PAGE, "no_answer");
    await says("yes", records, "source_failed");
    await saysNo("drive_not_a_document", "https://drive.google.com/drive/folders/1AbC_dEf-GhIjKlMnOp");

    // The publisher is held, and another of its routes was asked.
    const portal = "https://data.example.gov/minutes.json";
    value(registerOtherRoutes(w.fetching, () => [web(portal)]));
    w.net.on(PAGE, { status: 429, headers: { "retry-after": String((3 * DAY) / 1000) } });
    w.net.on(portal, { status: 404 });
    await says("yes", records, "source_refused");
    await says("yes", "data.example.gov", "host_held");
  },
});
