// One fetch of an address: what is observed, how its body is handed on, what each answer of a source's means, where a
// redirect may lead, Drive and the publisher's other routes, and what is learned of the address.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Attempt,
  attemptsAfter,
  type Body,
  type FetchBounds,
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
      status: 200,
      headers: [
        { name: "Content-Type", value: "Text/HTML; charset=utf-8" },
        { name: "Content-Length", value: "7" },
        { name: "ETag", value: '"v1"' },
        { name: "Last-Modified", value: "Mon, 21 Dec 2026 08:00:00 GMT" },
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

  "a body that breaks off is refused once and for all, and recorded as a failure when it does": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, { body: ["min"], breaks: true });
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
    w.net.on(PAGE, { body: [], breaks: true });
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
        [401, { "www-authenticate": "Negotiate" }, "login", all],
        [401, {}, "login", all],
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

  "a request the platform allowed no more of asked nothing, and leaves nothing": async (state) => {
    const w = await world(state);
    w.net.on(PAGE, "requests_spent");
    refusedWith(await get(w, named(), { routes: "any" }), "requests_spent", { tried: [], next: [] });
    assert.deepEqual(attempts(w), []);
    assert.equal(reachabilityOf(w.fetching, web(PAGE)), null);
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
      ["http://records.example.gov/x", "http://records.example.gov/x", "address_not_https", "failed", leads],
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
});
