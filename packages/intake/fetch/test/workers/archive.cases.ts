// What a web archive holds of an address: its index, read once for each time and kept, and the copy that stands in for
// a document its publisher has failed to serve.
import assert from "node:assert/strict";
import { beginCapture } from "@civicsmith/found-html-capture";
import { exportRows, nameExporter } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  archiveFolder,
  archiveRows,
  attemptsAfter,
  type Body,
  FETCH_PACKAGE,
  fetchAddress,
  fetchPart,
  forgetIndexRows,
  keepBrowser,
  keepIndexRows,
  reachabilityOf,
  renderPage,
} from "../../contract.ts";
import { headerIn, type Page, type Sent } from "./internet.ts";
import {
  at,
  BROWSERS,
  bounds,
  DAY,
  HOUR,
  id,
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

const WEB = "https://web.archive.org/web";
const INDEX = /^https:\/\/web\.archive\.org\/cdx\/search\/cdx\?/;
const GATE = `${WEB}/${PAGE}`;

type Row = {
  readonly stamp: string;
  readonly original?: string;
  readonly status?: string;
  readonly digest?: string;
  readonly media?: string;
};

/** The index as the archive answers it: a header, then the rows asked for by time, its newest where fewer are taken. */
const indexed =
  (rows: readonly Row[]) =>
  ({ address }: Sent): Page => {
    const asked = new URL(address).searchParams;
    const [from, to, limit] = [asked.get("from") ?? "", asked.get("to") ?? "9", Number(asked.get("limit"))];
    const within = rows.filter(({ stamp }) => stamp >= from && stamp <= to);
    const taken = limit < 0 ? within.slice(limit) : within.slice(0, limit);
    return {
      headers: { "content-type": "application/json" },
      body: JSON.stringify([
        ["timestamp", "original", "mimetype", "statuscode", "digest"],
        ...taken.map(({ stamp, original = PAGE, status = "200", digest = `D${stamp}`, media = "text/html" }) => [
          stamp,
          original,
          media,
          status,
          digest,
        ]),
      ]),
    };
  };

const asDate = (stamp: string) =>
  new Date(stamp.replace(/(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)/, "$1-$2-$3T$4:$5:$6Z")).toUTCString();

/** An archive's answer that is its copy of what an address once served. */
const copy = (stamp: string, original: string, page: Page = { body: "minutes" }): Page => ({
  ...page,
  headers: {
    "Memento-Datetime": asDate(stamp),
    Link: `<${original}>; rel="original", <${WEB}/timemap/link/${original}>; rel="timemap"; type="application/link-format"`,
    ...page.headers,
  },
});

const raw = (stamp: string, original = PAGE) => `${WEB}/${stamp}id_/${original}`;

async function text(body: Body): Promise<string> {
  const piece = value(await body.next());
  return piece === null ? "" : new TextDecoder().decode(piece) + (await text(body));
}

/** An address whose publisher has failed three times, so that the next fetch falls back. */
async function failing(state: DurableObjectState, rows: readonly Row[] = []): Promise<World> {
  const w = await world(state);
  w.net.on(PAGE, { status: 500 });
  w.net.on(INDEX, indexed(rows));
  const ctx = await w.as("ann");
  for (let n = 0; n < 2; n++) await fetchAddress(w.fetching, ctx, named(), bounds());
  w.net.sent.length = 0;
  return w;
}

const fall = async (w: World) => fetchAddress(w.fetching, await w.as("ann"), named(), bounds({ routes: "any" }));

/** What a copy of 2025 is told with, that the archive led to from its row of 2026. */
async function ledAway(state: DurableObjectState, others: readonly Row[]) {
  const w = await failing(state, [...others, { stamp: "20260301000000", digest: "ANOTHER" }]);
  w.net.on(raw("20260301000000"), { status: 302, headers: { location: raw("20250101000000") } });
  w.net.on(raw("20250101000000"), copy("20250101000000", PAGE));
  const answer = value(await fall(w));
  assert.ok(answer.answer === "served" && answer.through.route === "archive");
  return [answer.through.archivedAt, answer.through.claimedDigest];
}

const outcomes = (answer: Awaited<ReturnType<typeof fall>>) =>
  answer.ok ? "served" : answer.tried.map(({ route, outcome }) => `${route} ${outcome}`);

export const Cases = casesObject({
  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  // canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
  // canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
  "once the fallback is due, the newest copy of a successful answer is fetched as the archive took it in": async (
    state,
  ) => {
    const w = await failing(state, [
      { stamp: "20260301120000" },
      { stamp: "20260303120000", original: "http://records.example.gov:80/minutes/2026-03", digest: "CLAIMED" },
      { stamp: "20260305120000", status: "404" },
      { stamp: "20260306120000", status: "301" },
      { stamp: "20260307120000", media: "warc/revisit", status: "-" },
      { stamp: "20260308120000", digest: "3I42H3S6NNFQ2MSVX7XZKYAYSCX5QBYJ" },
      { stamp: "20260309120000", status: "-" },
    ]);
    const address = raw("20260303120000", "http://records.example.gov:80/minutes/2026-03");
    w.net.on(address, copy("20260303120000", "http://records.example.gov:80/minutes/2026-03"));
    const answer = value(await fall(w));
    if (answer.answer !== "served") assert.fail("nothing was served");
    assert.deepEqual(answer.through, {
      route: "archive",
      archive: "web.archive.org",
      original: "http://records.example.gov:80/minutes/2026-03",
      archivedAt: "2026-03-03T12:00:00Z",
      status: 200,
      claimedDigest: "CLAIMED",
    });
    assert.deepEqual([answer.observed.servedFrom, answer.observed.servedBy], [address, "web.archive.org"]);
    assert.equal(answer.made.retrievedFrom, address);
    assert.equal(await text(answer.body), "minutes");
    // The publisher is always asked first, and an archive's asking adds nothing to how reachable it is.
    assert.deepEqual(
      w.net.asked().map((asked) => asked.replace(/\?.*/, "")),
      [PAGE, "https://web.archive.org/cdx/search/cdx", address],
    );
    for (const { headers } of w.net.sent) assert.equal(headerIn(headers, "user-agent"), BROWSERS.ann);
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.failures, 3);
    assert.deepEqual(
      attemptsAfter(w.fetching, null, 10).attempts.map(({ route, outcome }) => `${route} ${outcome}`),
      ["publisher failed", "publisher failed", "publisher failed", "archive served"],
    );
  },

  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "no archive is asked before the fallback is due, nor where the caller asks for the publisher alone": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, { status: 500 });
    assert.deepEqual(outcomes(await fall(w)), ["publisher source_failed"]);
    assert.deepEqual(outcomes(await fall(w)), ["publisher source_failed"]);
    refusedWith(await fetchAddress(w.fetching, await w.as("ann"), named(), bounds()), "source_failed");
    assert.deepEqual(new Set(w.net.asked()), new Set([PAGE]));
  },

  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "an act that counts its own failures says whether an archive may be asked, whatever the count of everybody's": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(PAGE, { status: 500 });
    w.net.on(INDEX, indexed([]));
    const asked = async (archive: "may" | "not_yet") =>
      outcomes(await fetchAddress(w.fetching, await w.as("ann"), named(), { ...bounds(), routes: "any", archive }));
    assert.deepEqual(await asked("may"), ["publisher source_failed", "archive nothing_held"], "after one failure");
    for (let n = 0; n < 3; n++) await asked("not_yet");
    assert.equal(reachabilityOf(w.fetching, web(PAGE))?.fallbackDue, true);
    assert.deepEqual(await asked("not_yet"), ["publisher source_failed"]);
  },

  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "an act that counts its own failures is told that the document is gone, and no archive is asked in its place": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(INDEX, indexed([]));
    for (const status of [404, 410]) {
      w.net.on(PAGE, { status });
      const gone = await fetchAddress(
        w.fetching,
        await w.as("ann"),
        named(),
        bounds({ routes: "any", archive: "may" }),
      );
      refusedWith(gone, "source_refused", { reason: "not_found", status });
      assert.deepEqual(outcomes(gone), ["publisher source_refused"]);
    }
  },

  // canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
  "a copy the archive leads to in place of the one asked for is not given the other's digest": async (state) => {
    assert.deepEqual(await ledAway(state, []), ["2025-01-01T00:00:00Z", null]);
  },

  "a copy the archive leads to is told with the digest its own row states": async (state) => {
    const own = { stamp: "20250101000000", digest: "ITS-OWN", status: "404" };
    assert.deepEqual(await ledAway(state, [own]), ["2025-01-01T00:00:00Z", "ITS-OWN"]);
  },

  "an address that ends in a star is answered by its own rows, and never by those it begins": async (state) => {
    const star = "https://records.example.gov/x*";
    const w = await world(state);
    w.net.on(star, { status: 500 });
    w.net.on(
      INDEX,
      indexed([
        { stamp: "20200101000000", original: "https://records.example.gov/xylophone" },
        { stamp: "20190101000000", original: "http://records.example.gov:80/x%2A" },
      ]),
    );
    w.net.on(raw("20200101000000", "https://records.example.gov/xylophone"), copy("20200101000000", "x", {}));
    w.net.on(
      raw("20190101000000", "http://records.example.gov:80/x%2A"),
      copy("20190101000000", "http://records.example.gov:80/x%2A"),
    );
    const ctx = await w.as("ann");
    for (let n = 0; n < 2; n++) await fetchAddress(w.fetching, ctx, named(star), bounds());
    const answer = value(await fetchAddress(w.fetching, ctx, named(star), bounds({ routes: "any" })));
    assert.ok(answer.answer === "served" && answer.through.route === "archive");
    assert.equal(answer.through.archivedAt, "2019-01-01T00:00:00Z");
    const query = new URL(String(w.net.asked().find((asked) => INDEX.test(asked)))).searchParams;
    assert.equal(query.get("matchType"), "exact");
    assert.equal(value(await archiveRows(w.fetching, ctx, named(star), at(START))).rows.length, 1);
  },

  // canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
  "an address over http and over https is one to the index, which is asked of it once": async (state) => {
    const w = await failing(state, [{ stamp: "20200101000000" }]);
    const ctx = await w.as("ann");
    for (const address of [PAGE, PAGE.replace("https:", "http:")])
      assert.equal(value(await archiveRows(w.fetching, ctx, named(address), at(START))).rows.length, 1);
    assert.equal(w.net.sent.length, 1);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "an index lost because the browser stopped is no answer of the archive's": async (state) => {
    const w = await failing(state, []);
    w.net.on(/cdx/, { body: ["[["], breaks: "browser-stopped" });
    const answer = await fall(w);
    assert.deepEqual(outcomes(answer), ["publisher source_failed", "archive browser_down"]);
  },

  // canon:cevn43 — An archive index row is used only when it records a successful response with a non-empty body
  "an archive that holds no usable copy is told as holding nothing, and the refusal stays the publisher's": async (
    state,
  ) => {
    const w = await failing(state, [{ stamp: "20260305120000", status: "404" }]);
    const answer = await fall(w);
    refusedWith(answer, "source_failed", { reason: "source_error", status: 500 });
    assert.deepEqual(outcomes(answer), ["publisher source_failed", "archive nothing_held"]);
    assert.equal(w.net.sent.length, 2, "only the index was asked");
    assert.deepEqual(
      attemptsAfter(w.fetching, null, 10)
        .attempts.slice(-1)
        .map(({ route, outcome, reason }) => [route, outcome, reason]),
      [["archive", "refused", "not_found"]],
    );
  },

  "a copy that turns out to hold nothing gives way to an older one": async (state) => {
    const w = await failing(state, [
      { stamp: "20260301120000" },
      { stamp: "20260302120000" },
      { stamp: "20260303120000" },
      { stamp: "20260304120000" },
    ]);
    w.net.on(raw("20260304120000"), copy("20260304120000", PAGE, { body: "" }));
    w.net.on(raw("20260303120000"), copy("20260303120000", PAGE, { status: 404, body: "gone" }));
    w.net.on(raw("20260302120000"), { status: 200, body: "the archive's own page" });
    w.net.on(raw("20260301120000"), copy("20260301120000", PAGE, { body: "first" }));
    const answer = value(await fall(w));
    assert.ok(answer.answer === "served" && answer.through.route === "archive");
    assert.equal(answer.through.archivedAt, "2026-03-01T12:00:00Z");
  },

  // canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
  "an archive asked for is paced as its own host, at twenty-four a minute, and its hold is no failure of the source":
    async (state) => {
      const w = await failing(state, [{ stamp: "20260301120000" }]);
      w.net.on(raw("20260301120000"), copy("20260301120000", PAGE));
      value(await fall(w));
      const [, index, first] = w.net.sent.map((sent) => sent.at);
      const gap = Number(first) - Number(index);
      assert.ok(gap >= 1500 && gap <= 3750, `a gap of ${gap}`);
      w.net.on(raw("20260301120000"), { status: 429, headers: { "retry-after": "3600" } });
      w.clock.advance(MINUTE);
      const refused = await fall(w);
      assert.deepEqual(outcomes(refused), ["publisher source_failed", "archive source_refused"]);
      w.clock.advance(MINUTE);
      assert.deepEqual(outcomes(await fall(w)), ["publisher source_failed", "archive host_held"]);
    },

  "an archive's copy of a refusal is no refusal of the archive's own": async (state) => {
    const w = await failing(state, [{ stamp: "20260301120000" }, { stamp: "20260302120000" }]);
    w.net.on(raw("20260302120000"), copy("20260302120000", PAGE, { status: 403, body: "forbidden" }));
    w.net.on(raw("20260301120000"), copy("20260301120000", PAGE));
    assert.equal(outcomes(await fall(w)), "served");
  },

  // canon:6d4f1e — Archive interchange and per-document checking, the direction for the future
  "where the index gives no answer, the archive's gate leads to its newest copy, asked for as it was taken in": async (
    state,
  ) => {
    const w = await failing(state);
    w.net.on(INDEX, { status: 504 });
    w.net.on(GATE, { status: 302, headers: { location: `${WEB}/20260303120000/${PAGE}`, vary: "accept-datetime" } });
    w.net.on(`${WEB}/20260303120000/${PAGE}`, copy("20260303120000", PAGE, { body: "with the archive's banner" }));
    w.net.on(raw("20260303120000"), copy("20260303120000", PAGE, { body: "as taken in" }));
    const began = w.clock.now();
    const answer = value(await fall(w));
    assert.ok(answer.answer === "served" && answer.through.route === "archive");
    assert.equal(await text(answer.body), "as taken in");
    assert.equal(answer.through.claimedDigest, null);
    const gate = w.net.sent.find(({ address }) => address === GATE);
    assert.ok(Date.parse(headerIn(gate?.headers ?? [], "accept-datetime") ?? "") <= w.clock.now());
    assert.ok(Date.parse(headerIn(gate?.headers ?? [], "accept-datetime") ?? "") >= began);
  },

  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  "a copy an old redirect leads to is brought only where the act covers what it is of, an http address read as its https":
    async (state) => {
      const w = await failing(state, [{ stamp: "20260301120000" }]);
      keepBrowser(w.fetching, await w.as("ann"));
      const ctx = await w.as("scheduler");
      const moved = "http://files.example.org/03.pdf";
      w.net.on(raw("20260301120000"), {
        status: 302,
        headers: { "memento-datetime": asDate("20260301120000"), location: raw("20260301120001", moved) },
      });
      w.net.on(raw("20260301120001", moved), copy("20260301120001", moved));
      stand(w, "sweep", "SWP-1", "ann", "https://records.example.gov/");
      const order = under("sweep", "SWP-1");
      const refused = await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" }));
      assert.deepEqual(outcomes(refused), ["publisher source_failed", "archive nothing_held"]);
      stand(w, "sweep", "SWP-1", "ann", "https://", { covers: (address) => /records|files/.test(address) });
      w.clock.advance(MINUTE);
      const answer = value(await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" })));
      assert.ok(answer.answer === "served" && answer.through.route === "archive");
      assert.equal(answer.through.original, moved);
      // One of the team's own hosts is never brought, by whatever act.
      w.here.ownHosts = ["files.example.org"];
      w.clock.advance(MINUTE);
      assert.deepEqual(outcomes(await fetchAddress(w.fetching, ctx, order, bounds({ routes: "any" }))), [
        "publisher source_failed",
        "archive nothing_held",
      ]);
    },

  "an address that is itself an archived copy's is answered as the archive's, as it was taken in": async (state) => {
    const w = await world(state);
    const original = "http://old.example.gov/a?x=1";
    const answered = raw("20200102030405", original);
    w.net.on(raw("20200102", original), { status: 302, headers: { location: `/web/20200102030405id_/${original}` } });
    w.net.on(answered, copy("20200102030405", original));
    const order = named(`${WEB}/20200102/${original}`);
    const answer = value(await fetchAddress(w.fetching, await w.as("ann"), order, bounds()));
    assert.ok(answer.answer === "served" && answer.through.route === "archive");
    assert.deepEqual([answer.through.original, answer.through.archivedAt], [original, "2020-01-02T03:04:05Z"]);
    assert.equal(reachabilityOf(w.fetching, order.address), null);
    w.net.on(raw("2019", original), { status: 404 });
    refusedWith(
      await fetchAddress(w.fetching, await w.as("ann"), named(`${WEB}/2019im_/${original}`), bounds({ routes: "any" })),
      "source_refused",
      { reason: "not_found" },
    );
  },

  // ---- the index ----

  // canon:yd8gkb — What a web archive can attest
  "an archive's rows are answered as it states them, newest first, each saying whether it may stand for the document":
    async (state) => {
      const w = await world(state);
      w.net.on(
        INDEX,
        indexed([
          { stamp: "20200101000000", digest: "A", media: "application/pdf" },
          { stamp: "20210101000000", digest: "A", media: "warc/revisit", status: "-" },
          { stamp: "20220101000000", digest: "B", status: "503" },
        ]),
      );
      const answer = value(await archiveRows(w.fetching, await w.as("ann"), named(), at(START)));
      assert.equal(answer.whole, true);
      const row = { archive: "web.archive.org", original: PAGE };
      assert.deepEqual(answer.rows, [
        {
          ...row,
          archivedAt: "2022-01-01T00:00:00Z",
          status: 503,
          mediaType: "text/html",
          claimedDigest: "B",
          sameAsEarlier: false,
          usable: false,
        },
        {
          ...row,
          archivedAt: "2021-01-01T00:00:00Z",
          status: null,
          mediaType: null,
          claimedDigest: "A",
          sameAsEarlier: true,
          usable: false,
        },
        {
          ...row,
          archivedAt: "2020-01-01T00:00:00Z",
          status: 200,
          mediaType: "application/pdf",
          claimedDigest: "A",
          sameAsEarlier: false,
          usable: true,
        },
      ]);
    },

  // canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
  "the index is asked only for the time no earlier reading covers": async (state) => {
    const w = await world(state);
    const rows: Row[] = [{ stamp: "20200101000000" }, { stamp: "20210101000000" }];
    w.net.on(INDEX, (sent) => indexed(rows)(sent));
    const ask = async (upTo: number, who: "ann" | "bo" = "ann") =>
      value(await archiveRows(w.fetching, await w.as(who), named(), at(upTo)));
    const asked = () =>
      w.net.sent.map(({ address }) => [
        new URL(address).searchParams.get("from"),
        new URL(address).searchParams.get("to"),
      ]);
    assert.equal((await ask(Date.UTC(2020, 6, 1))).rows.length, 1);
    assert.equal((await ask(START)).rows.length, 2);
    // Any earlier time, for any member, is answered from the record, whatever the archive would say now.
    w.net.on(INDEX, "unreachable");
    for (const upTo of [Date.UTC(2020, 6, 1), Date.UTC(2020, 0, 1), START]) {
      const answer = await ask(upTo, "bo");
      assert.equal(answer.whole, true);
      assert.ok(answer.rows.every(({ archivedAt }) => Date.parse(archivedAt) <= upTo));
    }
    assert.deepEqual(asked(), [
      [null, "20200701000000"],
      ["20200701000001", "20261222093000"],
    ]);
    // A time to come is asked about as now, and once it has passed only what is new is asked for.
    w.net.on(INDEX, (sent) => indexed(rows)(sent));
    w.clock.advance(DAY);
    rows.push({ stamp: "20261222120000" });
    const now = new Date(w.clock.now()).toISOString().slice(0, 19).replace(/[-:T]/g, "");
    assert.equal((await ask(START + 9 * DAY)).rows.length, 3);
    assert.deepEqual(asked().at(-1), ["20261222093001", now]);
  },

  "an archive that could not be asked leaves a gap that is told, and what was read before is answered": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(INDEX, indexed([{ stamp: "20200101000000" }]));
    const ctx = await w.as("ann");
    value(await archiveRows(w.fetching, ctx, named(), at(Date.UTC(2021, 0, 1))));
    for (const answers of [
      { status: 503 },
      "unreachable",
      { body: "<html>busy" },
      { body: '{"no":"index"}' },
    ] as const) {
      w.net.on(INDEX, answers);
      const answer = value(await archiveRows(w.fetching, ctx, named(), at(START)));
      assert.deepEqual([answer.whole, answer.rows.length], [false, 1]);
      w.clock.advance(HOUR);
    }
  },

  "a long history is read from its newest rows back, a stretch at each asking": async (state) => {
    const w = await world(state);
    const rows = Array.from({ length: 4500 }, (_, n) => ({
      stamp: new Date(Date.UTC(2010, 0, 1) + n * DAY).toISOString().slice(0, 19).replace(/[-:T]/g, ""),
    }));
    w.net.on(INDEX, indexed(rows));
    const ctx = await w.as("ann");
    const first = value(await archiveRows(w.fetching, ctx, named(), at(START)));
    assert.equal(first.whole, false);
    assert.ok(first.rows.length >= 2990 && first.rows.length <= 3000, `${first.rows.length} rows`);
    assert.equal(first.rows[0]?.archivedAt, "2022-04-27T00:00:00Z");
    w.clock.advance(MINUTE);
    const second = value(await archiveRows(w.fetching, ctx, named(), at(START)));
    assert.deepEqual([second.whole, second.rows.length], [true, 4500]);
    const asked = w.net.sent.length;
    value(await archiveRows(w.fetching, ctx, named(), at(START)));
    assert.equal(w.net.sent.length, asked);
  },

  "a row that cannot be read is no reason to take a history cut short for a whole one": async (state) => {
    const w = await world(state);
    const day = (n: number) => new Date(Date.UTC(2010, 0, 1) + n * DAY).toISOString().slice(0, 10).replace(/-/g, "");
    const rows = Array.from({ length: 1500 }, (_, n) => ({ stamp: `${day(n)}${n === 1200 ? "990000" : "000000"}` }));
    w.net.on(INDEX, indexed(rows));
    const answer = value(await archiveRows(w.fetching, await w.as("ann"), named(), at(START)));
    assert.equal(answer.rows.length, 1499);
    assert.equal(w.net.sent.length, 2);
    assert.equal(answer.whole, false, "a row was listed that nobody read");
  },

  "an order that may not be made asks no archive": async (state) => {
    const w = await world(state);
    refusedWith(await archiveRows(w.fetching, await w.as("scheduler"), named(), at(START)), "fetch_not_callers");
    refusedWith(await archiveFolder(w.fetching, await w.as("scheduler"), named(), at(START)), "fetch_not_callers");
    assert.deepEqual(w.net.sent, []);
  },

  // canon:0jk819 — The frontier has two sources: derived and authored
  "the addresses an archive lists in a held document's own folder are answered, each by its first copy": async (
    state,
  ) => {
    const w = await world(state);
    const folder = "https://records.example.gov/minutes/";
    w.net.on(
      INDEX,
      indexed([
        { stamp: "20200101000000", original: "http://www.records.example.gov/minutes/2026-01" },
        { stamp: "20200102000000", original: `${folder}2026-02?view=1/2` },
        { stamp: "20200103000000", original: PAGE },
        { stamp: "20200104000000", original: `${folder}old/2019-01` },
        { stamp: "20200105000000", original: folder },
      ]),
    );
    const ctx = await w.as("ann");
    const answer = value(await archiveFolder(w.fetching, ctx, named(`${PAGE}?q=1`), at(START)));
    assert.deepEqual(
      answer.rows.map(({ original }) => original),
      [folder, PAGE, `${folder}2026-02?view=1/2`, "http://www.records.example.gov/minutes/2026-01"],
    );
    assert.equal(answer.whole, true);
    const query = new URL(String(w.net.sent[0]?.address)).searchParams;
    assert.deepEqual(
      [query.get("url"), query.get("matchType"), query.get("collapse")],
      ["records.example.gov/minutes/", "prefix", "urlkey"],
    );
    // The document's own address is not one of them, and another in the folder asks nothing again.
    const again = value(await archiveFolder(w.fetching, ctx, named(), at(START)));
    assert.ok(again.rows.every(({ original }) => original !== PAGE));
    assert.equal(w.net.sent.length, 1);
    // An address' own rows are another question.
    assert.deepEqual(value(await archiveRows(w.fetching, ctx, named(), at(START))).rows.length, 5);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "the scheduler has a folder read under no act for an address a document is held from, naming nobody": async (
    state,
  ) => {
    const w = await world(state);
    w.net.on(INDEX, indexed([{ stamp: "20200101000000", original: "https://records.example.gov/minutes/2026-01" }]));
    w.inTx((tx) => keepIndexRows(w.fetching, tx, id("DOC-2026-0001"), PAGE));
    const ctx = await w.as("scheduler");
    const folder = (address?: string) => archiveFolder(w.fetching, ctx, named(address), at(START));
    w.here.gate = false;
    refusedWith(await folder(), "unattended_paused");
    w.here.gate = true;
    // No document is held from the one beside it.
    refusedWith(await folder("https://records.example.gov/minutes/2026-01"), "fetch_not_callers");
    refusedWith(await archiveRows(w.fetching, ctx, named(), at(START)), "fetch_not_callers");
    assert.equal(w.net.sent.length, 0);
    assert.equal(value(await folder()).rows.length, 1);
    assert.equal(headerIn(w.net.sent[0]?.headers ?? [], "user-agent"), undefined);
  },

  "the folder of a host's bare address is its first one, however the address is spelled": async (state) => {
    const w = await world(state);
    const [bare, slash] = ["https://records.example.gov", "https://records.example.gov/"];
    w.net.on(
      INDEX,
      indexed([
        { stamp: "20200101000000", original: `${slash}a` },
        { stamp: "20200102000000", original: slash },
      ]),
    );
    for (const address of [bare, slash, `${bare}?q=1`]) {
      const answer = value(await archiveFolder(w.fetching, await w.as("ann"), named(address), at(START)));
      assert.ok(
        answer.rows.some(({ original }) => original === `${slash}a`),
        address,
      );
      assert.equal(answer.whole, true);
    }
    assert.equal(new URL(String(w.net.sent[0]?.address)).searchParams.get("url"), "records.example.gov/");
    assert.equal(w.net.sent.length, 1);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "only the index rows of an address a document is held from leave with an export, saying nothing of when they were read, and none once it is gone":
    async (state) => {
      const w = await world(state);
      w.net.on(INDEX, indexed([{ stamp: "20200101000000", digest: "A" }]));
      const ctx = await w.as("ann");
      const other = "https://clerk.example.org/x";
      value(await archiveRows(w.fetching, ctx, named(), at(Date.UTC(2021, 0, 1))));
      value(await archiveRows(w.fetching, ctx, named(other), at(START)));
      const document = id("DOC-2026-0001");
      w.inTx((tx) => keepIndexRows(w.fetching, tx, document, PAGE));
      // What is read of it later leaves too.
      w.net.on(INDEX, indexed([{ stamp: "20220101000000", digest: "B" }]));
      value(await archiveRows(w.fetching, ctx, named(), at(START)));
      const exporter = value(nameExporter(w.store, FETCH_PACKAGE.name));
      const leaving = () =>
        value(exportRows(exporter, "corpus", FETCH_PACKAGE.name, "held_index_row", null, 100)).rows.map((held) => ({
          ...held,
        }));
      const row = {
        document,
        archive: "web.archive.org",
        original: PAGE,
        status: 200,
        media_type: "text/html",
        revisit: 0,
      };
      assert.deepEqual(leaving(), [
        { ...row, archived_at: "20200101000000", digest: "A" },
        { ...row, archived_at: "20220101000000", digest: "B" },
      ]);
      // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
      w.inTx((tx) => forgetIndexRows(w.fetching, tx, document));
      w.clock.advance(DAY);
      w.net.on(INDEX, indexed([{ stamp: "20261222120000", digest: "C" }]));
      const later = value(await archiveRows(w.fetching, ctx, named(), at(w.clock.now())));
      assert.equal(later.rows.length, 3);
      assert.deepEqual(leaving(), []);
    },

  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  "an archive asked in the place of a publisher that is held is not said to be the source": async (state) => {
    const w = await failing(state, [{ stamp: "20260301120000" }]);
    const ctx = await w.as("ann");
    const html = '<p>The minutes.</p><img src="/a.png">';
    w.net.on(raw("20260301120000"), copy("20260301120000", PAGE, { body: html }));
    w.net.on(PAGE, { status: 429, headers: { "retry-after": "86400" } });
    refusedWith(await fetchAddress(w.fetching, ctx, named(), bounds()), "source_refused");
    const inPlace = { asked: "no", archive: true };
    const got = await fall(w);
    assert.deepEqual(got.source, inPlace);
    const page = value(got);
    assert.ok(page.answer === "served" && page.through.route === "archive");
    // So is what is then asked of the page the archive served.
    const begun = beginCapture({ base: PAGE, html });
    assert.ok(begun.ok);
    const limits = { mostBytes: 99, answerWithinMs: 9000 };
    assert.deepEqual((await fetchPart(w.fetching, ctx, named(), page.visit, begun.plan, limits)).source, inPlace);
    const shown = await renderPage(w.fetching, ctx, named(), page.visit, async () => {});
    assert.deepEqual([shown.ok, shown.source], [true, inPlace]);
    // Where the order names the archive's copy itself, the archive is its source.
    const own = await fetchAddress(w.fetching, ctx, named(raw("20260301120000")), bounds());
    assert.partialDeepStrictEqual(own.source, { asked: "yes", host: "web.archive.org" });
  },
});
