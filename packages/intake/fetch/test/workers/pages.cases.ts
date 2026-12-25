// A page's parts, taken up on the page's own admission: who may take them up and for how long, where they are asked
// for, and the parts of a page an archive served.
import assert from "node:assert/strict";
import { beginCapture, type CapturePlan, settleFetch } from "@civicsmith/found-html-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attemptsAfter,
  type Body,
  fenceOf,
  fetchAddress,
  fetchPart,
  type Order,
  openVisit,
  type PartServed,
  type Visit,
} from "../../contract.ts";
import type { Page } from "./internet.ts";
import {
  bounds,
  HOUR,
  MINUTE,
  named,
  PAGE,
  refusedWith,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const HTML = `<html><head><link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="https://fonts.example.org/face.css"></head><body><main><img src="b.png"></main></body></html>`;
const STYLE = "https://records.example.gov/style.css";
const FACE = "https://fonts.example.org/face.css";
const PICTURE = "https://records.example.gov/minutes/b.png";
const LIMITS = { mostBytes: 1000, answerWithinMs: 5000 };

const planned = (html = HTML, base = PAGE): CapturePlan => {
  const made = beginCapture({ html, base });
  if (!made.ok) assert.fail(made.code);
  return made.plan;
};

const failedOne = (plan: CapturePlan) =>
  void settleFetch(plan, { outcome: "failed", fetchedAt: "2026-12-22T00:00:00Z" });

async function text(body: Body): Promise<string> {
  const piece = value(await body.next());
  return piece === null ? "" : new TextDecoder().decode(piece) + (await text(body));
}

/** The page fetched by ann, with its visit. */
async function visited(w: World, order: Order = named(), page: Page = { body: HTML }): Promise<Visit> {
  w.net.on(PAGE, page);
  const answer = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
  if (answer.answer !== "served") assert.fail("nothing was served");
  return answer.visit;
}

const part = async (w: World, visit: Visit, plan: CapturePlan, order: Order = named()) =>
  fetchPart(w.fetching, await w.as("ann"), order, visit, plan, LIMITS);

export const Cases = casesObject({
  // canon:y0zxhv — How a fetch is admitted
  "a page's parts ride its admission, whatever host serves them, each after a small stagger": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    w.net.on(STYLE, { headers: { "content-type": "text/css" }, body: "body{}" });
    w.net.on(FACE, { body: "a" });
    w.net.on(PICTURE, { body: "b" });
    const plan = planned();
    const bodies: string[] = [];
    for (let n = 0; n < 3; n++) {
      const answer = value(await part(w, visit, plan));
      assert.deepEqual(answer.through, { route: "publisher" });
      assert.equal(answer.made.onBehalfOf, "ann");
      const body = await text(answer.body);
      bodies.push(body);
      const bytes = new TextEncoder().encode(body);
      settleFetch(plan, { outcome: "fetched", bytes, sha256: sha256(bytes), fetchedAt: answer.observed.at });
    }
    assert.deepEqual(bodies, ["body{}", "a", "b"]);
    refusedWith(await part(w, visit, plan), "no_part_left");
    assert.deepEqual(w.net.asked(), [PAGE, STYLE, FACE, PICTURE]);
    const times = w.net.sent.map(({ at }) => at);
    for (const [i, at] of times.entries()) if (i > 0) assert.ok(at - Number(times[i - 1]) <= 250);
    // Parts are no routes to a document, so none is an attempt.
    assert.equal(attemptsAfter(w.fetching, null, 10).attempts.length, 1);
  },

  "asked again before it is settled, the same part is given": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    w.net.on(STYLE, { body: "body{}" });
    const plan = planned();
    for (let n = 0; n < 2; n++) assert.equal(value(await part(w, visit, plan)).observed.requested, STYLE);
  },

  "a visit is good for ten minutes, for its own page and its own member": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    w.net.on(/./, { body: "x" });
    const plan = planned();
    refusedWith(await part(w, visit, plan, named(STYLE)), "visit_over");
    refusedWith(await fetchPart(w.fetching, await w.as("bo"), named(), visit, plan, LIMITS), "visit_over");
    refusedWith(await part(w, "visit-of-no-one" as Visit, plan), "visit_over");
    refusedWith(
      await fetchPart(w.fetching, await w.as("scheduler"), named(), visit, plan, LIMITS),
      "fetch_not_callers",
    );
    w.clock.advance(10 * MINUTE - 1);
    value(await part(w, visit, plan));
    w.clock.advance(1);
    refusedWith(await part(w, visit, plan), "visit_over");
    assert.equal(w.net.sent.length, 2);
  },

  "another visit is opened for a page already served, on an admission of its own, asking the host nothing": async (
    state,
  ) => {
    const w = await world(state);
    const visit = await visited(w);
    const ctx = await w.as("ann");
    const before = w.clock.now();
    const again = value(await openVisit(w.fetching, ctx, named(), visit));
    assert.ok(w.clock.now() - before >= 3000, "the host's gap");
    w.clock.advance(9 * MINUTE);
    w.net.on(STYLE, { body: "body{}" });
    value(await part(w, again, planned()));
    assert.deepEqual(w.net.asked(), [PAGE, STYLE]);
    // The one it was opened by need not be under way, but must be this page's.
    w.clock.advance(HOUR);
    value(await openVisit(w.fetching, ctx, named(), visit));
    refusedWith(await openVisit(w.fetching, ctx, named(STYLE), visit), "visit_over");
    refusedWith(await openVisit(w.fetching, await w.as("scheduler"), named(), visit), "fetch_not_callers");
    w.net.on(PAGE, { status: 429 });
    w.clock.advance(MINUTE);
    await fetchAddress(w.fetching, ctx, named(), bounds());
    refusedWith(await openVisit(w.fetching, ctx, named(), visit), "host_held", {
      why: "cooling_off",
      source: { asked: "no", archive: false },
    });
  },

  "a part's host that refuses is asked for no more parts, and other hosts still are": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    w.net.on(STYLE, { status: 503 });
    w.net.on(FACE, { body: "a" });
    const plan = planned();
    refusedWith(await part(w, visit, plan), "source_refused", { reason: "unavailable" });
    failedOne(plan);
    value(await part(w, visit, plan));
    failedOne(plan);
    refusedWith(await part(w, visit, plan), "host_held", { host: "records.example.gov", why: "cooling_off" });
    assert.deepEqual(w.net.asked(), [PAGE, STYLE, FACE]);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "no part is asked of an address that is not public or of the team's own hosts, as named or as led to": async (
    state,
  ) => {
    const w = await world(state);
    const visit = await visited(w);
    const fence = fenceOf(w.fetching);
    assert.deepEqual(
      ["http://records.example.gov/a", "ftp://records.example.gov/a", "http://10.0.0.1/a", "http://team.example.org/a"]
        .concat("https://10.0.0.1/a", "https://team.example.org/a", STYLE)
        .map(fence),
      [true, false, false, false, false, false, true],
    );
    refusedWith(
      await part(w, visit, planned('<img src="http://10.0.0.1/a"><img src="https://team.example.org/a">')),
      "no_part_left",
    );
    w.net.on(STYLE, { status: 302, headers: { location: "https://team.example.org/a" } });
    refusedWith(await part(w, visit, planned()), "redirect_refused", { why: "own_host" });
    w.here.ownHosts = null;
    assert.equal(fence(STYLE), false);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "the act is asked of the page again and not of its parts": async (state) => {
    const w = await world(state);
    stand(w, "request", "REQ-1", "ann", PAGE);
    const order = under("request", "REQ-1");
    const visit = await visited(w, order);
    w.net.on(STYLE, { status: 302, headers: { location: "https://files.example.org/style.css" } });
    w.net.on("https://files.example.org/style.css", { body: "body{}" });
    const plan = planned();
    const answer = value(await part(w, visit, plan, order));
    assert.deepEqual(answer.made.directedBy, order.directedBy);
    w.here.acts.clear();
    refusedWith(await part(w, visit, plan, order), "act_not_in_force");
  },

  "a part over its bound, one that is empty and one that does not come are refused as a document is": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    for (const [page, code, detail] of [
      [{ headers: { "content-length": "1001" }, body: "x" }, "body_too_large", { statedBytes: 1001, limitBytes: 1000 }],
      [{ body: "x".repeat(1001) }, "body_too_large", { statedBytes: null }],
      [{ body: "" }, "source_failed", { reason: "empty" }],
      ["no_answer", "source_failed", { reason: "no_answer" }],
    ] as const) {
      w.net.on(STYLE, page);
      refusedWith(await part(w, visit, planned()), code, detail);
    }
    w.team.down = { ok: false, code: "browser-stopped" };
    refusedWith(await part(w, visit, planned()), "browser_down", { fault: "stopped" });
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a part named over http is asked over https alone for a page that came so, and never over http": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    const [open, secure] = ["http://files.example.org/a.css", "https://files.example.org/a.css"];
    w.net.on(open, { body: "over http" });
    const html = `<link rel="stylesheet" href="${open}">`;
    refusedWith(await part(w, visit, planned(html)), "source_failed", { reason: "unreachable" });
    w.net.on(secure, { status: 302, headers: { location: open } });
    refusedWith(await part(w, visit, planned(html)), "redirect_refused", { target: open, why: "address_not_https" });
    w.net.on(secure, { body: "over https" });
    const answer = value(await part(w, visit, planned(html)));
    assert.deepEqual([answer.observed.unprotected, answer.observed.servedFrom], [false, secure]);
    assert.ok(w.net.asked().every((address) => address.startsWith("https:")));
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "the parts of a page that came over http are asked of its own host so at once, and of others over https first":
    async (state) => {
      const w = await world(state);
      const page = "http://old.example.gov/index";
      w.net.on(page, { body: "<html>" });
      const order = named(page);
      const ctx = await w.as("ann");
      const served = value(await fetchAddress(w.fetching, ctx, order, bounds()));
      assert.ok(served.answer === "served");
      w.net.on(/^http:/, { body: "x" });
      const styles = ["/a.css", "http://files.example.org/b.css"];
      const plan = planned(styles.map((href) => `<link rel="stylesheet" href="${href}">`).join(""), page);
      const asked = w.net.sent.length;
      for (const from of ["http://old.example.gov/a.css", "http://files.example.org/b.css"]) {
        const answer: PartServed = value(await fetchPart(w.fetching, ctx, order, served.visit, plan, LIMITS));
        assert.deepEqual([answer.observed.unprotected, answer.observed.servedFrom], [true, from]);
        failedOne(plan);
      }
      assert.deepEqual(w.net.asked().slice(asked), [
        "http://old.example.gov/a.css",
        "https://files.example.org/b.css",
        "http://files.example.org/b.css",
      ]);
      // A part named over https is asked for over it first, at the page's own host too, and over http where that fails.
      const others = ["https://old.example.gov/d.css", "https://files.example.org/e.css"];
      const secure = planned(others.map((href) => `<link rel="stylesheet" href="${href}">`).join(""), page);
      for (const from of ["http://old.example.gov/d.css", "http://files.example.org/e.css"]) {
        const answer: PartServed = value(await fetchPart(w.fetching, ctx, order, served.visit, secure, LIMITS));
        assert.deepEqual([answer.observed.unprotected, answer.observed.servedFrom], [true, from]);
        failedOne(secure);
      }
      assert.deepEqual(w.net.asked().slice(-4), [
        "https://old.example.gov/d.css",
        "http://old.example.gov/d.css",
        "https://files.example.org/e.css",
        "http://files.example.org/e.css",
      ]);
      // A visit opened later still knows how the page came.
      const again = value(await openVisit(w.fetching, ctx, order, served.visit));
      value(await fetchPart(w.fetching, ctx, order, again, planned('<img src="/c.png">', page), LIMITS));
      assert.equal(w.net.asked().at(-1), "http://old.example.gov/c.png");
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a part is asked for over https where its host offers it, though that host's own page, or its way there, came over http":
    async (state) => {
      const w = await world(state);
      const ctx = await w.as("ann");
      const host = "old.example.gov";
      const picture = `https://${host}/p.png`;
      const [ported, back, led] = [`http://${host}:8080/index`, `http://${host}/index`, `http://${host}/moved`];
      w.net.on(/^http:/, { body: "over http" });
      w.net.on(picture, { body: "over https" });
      // One leads its own https address to http; another leads from http to a page over https, whose parts go so alone.
      w.net.on(back.replace("http:", "https:"), { status: 301, headers: { location: back } });
      w.net.on(led, { status: 302, headers: { location: "https://new.example.gov/b" } });
      w.net.on("https://new.example.gov/b", { body: "<html>" });
      const partOf = async (page: string, named: string) => {
        w.clock.advance(HOUR);
        const order = { address: web(page), directedBy: { directed: "none" }, signIn: null } as const;
        const served = value(await fetchAddress(w.fetching, ctx, order, bounds()));
        assert.ok(served.answer === "served");
        const plan = planned(`<img src="${named}">`, served.observed.servedFrom);
        const asked = w.net.sent.length;
        const answer = await fetchPart(w.fetching, ctx, order, served.visit, plan, LIMITS);
        return { answer, asked: w.net.asked().slice(asked) };
      };
      for (const [page, named] of [
        [ported, picture],
        [ported, `http://${host}/p.png`],
        [back, picture],
        [led, picture],
        [led, `http://${host}/p.png`],
      ] as const) {
        const { answer, asked } = await partOf(page, named);
        assert.equal(value(answer).observed.unprotected, false, `${page} ${named}`);
        assert.deepEqual(asked, [picture]);
      }
      w.net.on(picture, "unreachable");
      const none = await partOf(led, picture);
      refusedWith(none.answer, "source_failed", { reason: "unreachable" });
      assert.deepEqual(none.asked, [picture]);
    },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "the parts of a page an archive served are that archive's, nearest the page's own instant, and never the publisher's":
    async (state) => {
      const w = await world(state);
      const WEB = "https://web.archive.org/web";
      const held = `${WEB}/20200102030405id_`;
      const memento = (date: string, original: string) => ({
        "memento-datetime": date,
        link: `<${original}>; rel="original"`,
      });
      const order = named(`${held}/${PAGE}`);
      w.net.on(order.address, { headers: memento("Thu, 02 Jan 2020 03:04:05 GMT", PAGE), body: HTML });
      const page = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
      assert.ok(page.answer === "served");
      w.net.on(`${held}/${STYLE}`, { status: 302, headers: { location: `${WEB}/20200301000000id_/${STYLE}` } });
      w.net.on(`${WEB}/20200301000000id_/${STYLE}`, {
        headers: memento("Sun, 01 Mar 2020 00:00:00 GMT", STYLE),
        body: "body{}",
      });
      w.net.on(`${held}/${FACE}`, { status: 404 });
      w.net.on(`${held}/${PICTURE}`, {
        status: 404,
        headers: memento("Thu, 02 Jan 2020 03:04:05 GMT", PICTURE),
        body: "not found then",
      });
      const plan = planned();
      const answer = value(await part(w, page.visit, plan, order));
      assert.ok(answer.through.route === "archive");
      assert.deepEqual([answer.through.archivedAt, answer.through.original], ["2020-03-01T00:00:00Z", STYLE]);
      for (let n = 0; n < 2; n++) {
        failedOne(plan);
        refusedWith(await part(w, page.visit, plan, order), "source_refused", { reason: "not_found", status: 404 });
      }
      assert.ok(w.net.asked().every((address) => address.startsWith(WEB)));
      // A visit opened later is still of the archive's page.
      const again = value(await openVisit(w.fetching, await w.as("ann"), order, page.visit));
      const other = value(await part(w, again, planned(), order));
      assert.equal(other.through.route, "archive");
    },

  // canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
  "the parts an archived page names over http are asked of its archive, and none of the team's own hosts": async (
    state,
  ) => {
    const w = await world(state);
    const held = "https://web.archive.org/web/20050102030405id_";
    const original = "http://records.example.gov/old";
    const memento = (of: string) => ({
      "memento-datetime": "Sun, 02 Jan 2005 03:04:05 GMT",
      link: `<${of}>; rel="original"`,
    });
    const order = named(`${held}/${original}`);
    const html =
      '<link rel="stylesheet" href="/a.css"><img src="http://team.example.org/b.png"><img src="http://10.0.0.1/c">';
    w.net.on(order.address, { headers: memento(original), body: html });
    const page = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
    assert.ok(page.answer === "served");
    const style = "http://records.example.gov/a.css";
    w.net.on(`${held}/${style}`, { headers: memento(style), body: "body{}" });
    const plan = planned(html, original);
    const answer = value(await part(w, page.visit, plan, order));
    assert.ok(answer.through.route === "archive");
    assert.deepEqual([answer.through.original, answer.observed.servedFrom], [style, `${held}/${style}`]);
    failedOne(plan);
    refusedWith(await part(w, page.visit, plan, order), "no_part_left");
    assert.deepEqual(w.net.asked(), [order.address, `${held}/${style}`]);
  },

  "a visit is known for thirty days": async (state) => {
    const w = await world(state);
    const visit = await visited(w);
    w.clock.advance(31 * 24 * HOUR);
    await visited(w);
    refusedWith(await openVisit(w.fetching, await w.as("ann"), named(), visit), "visit_over");
    assert.equal(web(PAGE), PAGE);
  },
});
