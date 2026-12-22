// What is made of a document once it is in use: its digests, a page as it looked, its links and whether each target is
// the version it pointed at, and what is told of addresses nobody has looked at.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { dependentsOf } from "@civicsmith/kernel-record";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  classifyLink,
  companionOf,
  digestsOf,
  heldAt,
  heldCaptures,
  linksOf,
  linkVerdicts,
  newerDocuments,
  registerWatchedReader,
  repeatsOf,
} from "../../contract.ts";
import { type CallerName, DAY, HOUR, html, id, PAGE, refusedWith, TIPS, value, type World, world } from "./support.ts";

const HTML = { "content-type": "text/html" };
const SITE = "https://records.example.gov";
const page = (w: World, address: string, body: string) => w.net.on(address, { headers: HTML, body: html(body) });
const links = async (w: World, document: string, who: CallerName = "bo") =>
  (await w.done(who, linksOf, { document, after: null, limit: 50 })).items;
const captured = async (w: World, address: string, who: CallerName = "ann"): Promise<string> =>
  (await w.captured(who, address)).document;
const newer = (w: World, document: string) => newerDocuments(w.capturing)(id(document));
/** The same page but for the token an ASP.NET site writes anew in every response. */
const tokened = (body: string, token: string) =>
  html(
    `<form method="post" action="./x.aspx" id="aspnetForm"><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${token}" /><input type="hidden" name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="${token}" /><p>${body}</p></form>`,
  );

export const Cases = casesObject({
  // canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
  // canon:2c79mb — Every link is put in one of four partitions
  "a page's links are told in its order, each in its partition, with what is held for it now": async (state, env) => {
    const w = await world(state, env);
    page(
      w,
      PAGE,
      `<a href="#top">top</a><a href="/agenda">agenda</a><a href="javascript:void(0)">menu</a><a href="/none">x</a>`,
    );
    const document = await captured(w, PAGE);
    page(w, `${SITE}/agenda`, "<p>the agenda</p>");
    const agenda = await captured(w, `${SITE}/agenda`);
    await w.settle();
    assert.deepEqual(
      (await links(w, document)).map(({ written, partition, refused, target }) => [
        written,
        partition,
        refused,
        target,
      ]),
      [
        ["#top", "inside", null, null],
        ["/agenda", "deferred", null, agenda],
        ["javascript:void(0)", "refused", "refused_scheme", null],
        ["/none", "deferred", null, null],
      ],
    );
    // canon:xaka4d — The references of every document are held as edges between documents
    const edges = value(dependentsOf(w.start.record, await w.as("bo"), id(agenda)));
    assert.deepEqual(
      edges.map(({ from, edge }) => [from, String(edge.kind)]),
      [[document, "links_to"]],
    );
    const text = value(await w.bring("ann", "no page")).document;
    refusedWith(await w.ask("bo", linksOf, { document: text, after: null, limit: 5 }), "not_a_page");
    refusedWith(await w.ask("bo", linksOf, { document: "INFO-x", after: null, limit: 5 }), "document_unknown");
    refusedWith(await w.ask("bo", linksOf, { document, after: "x", limit: 5 }), "position_malformed");
  },

  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "nothing is made of a document until its files are judged, and nothing is told of one judged unsafe since": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { unscanned: true });
    page(w, PAGE, `<a href="/agenda">agenda</a><img src="/seal.png">`);
    w.net.on(`${SITE}/seal.png`, { headers: { "content-type": "image/png" }, body: "a seal" });
    const { document, capture } = await w.captured("ann", PAGE);
    await w.settle();
    const ctx = await w.as("bo");
    assert.equal((await w.heldBy("bo", document)).heldFrom, "awaiting_scan");
    refusedWith(digestsOf(w.capturing, ctx, document), "document_not_in_use");
    refusedWith(await companionOf(w.capturing, ctx, document), "document_not_in_use");
    refusedWith(await w.ask("bo", linksOf, { document, after: null, limit: 5 }), "document_not_in_use");
    w.here.clear.add(capture);
    refusedWith(digestsOf(w.capturing, ctx, document), "not_derived_yet");
    refusedWith(await companionOf(w.capturing, ctx, document), "not_derived_yet");
    await w.judge(document);
    assert.equal(value(digestsOf(w.capturing, ctx, document)).identity, capture);
    // canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
    const without = value(await companionOf(w.capturing, ctx, document));
    assert.equal(without.of, capture);
    assert.equal(without.digest, sha256(without.html));
    assert.equal(without.unavailable, 1);
    w.here.clear.add(sha256("a seal"));
    const whole = value(await companionOf(w.capturing, ctx, document));
    assert.equal(whole.unavailable, 0);
    assert.ok(whole.html.includes(`about:capture#${sha256("a seal")}`));
    assert.equal(whole.html.includes('href="/agenda"'), false);
    w.here.held.set(capture, "threat_found");
    refusedWith(digestsOf(w.capturing, ctx, document), "document_not_in_use");
    refusedWith(await companionOf(w.capturing, ctx, id("INFO-x")), "document_unknown");
    const text = value(await w.bring("ann", "no page"));
    refusedWith(await companionOf(w.capturing, ctx, text.document), "not_a_page");
  },

  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  // canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
  // canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
  "a copy that differs only in what a site rebuilds repeats the earlier, is no item to review and is not newer": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const versions: string[] = [];
    for (const body of [
      tokened("one", "AAAA"),
      tokened("one", "BBBB"),
      tokened("two", "CCCC"),
      tokened("one", "DDDD"),
    ]) {
      w.net.on(PAGE, { headers: HTML, body });
      w.clock.advance(HOUR);
      versions.push(await captured(w, PAGE));
      await w.settle();
    }
    const [first = "", again = "", changed = "", back = ""] = versions;
    assert.equal((await w.heldBy("bo", again)).repeats, first);
    assert.equal((await w.heldBy("bo", first)).repeatedBy, 2);
    const { items } = await w.done("bo", repeatsOf, { document: first, after: null, limit: 1 });
    assert.deepEqual(items, [back]);
    refusedWith(await w.ask("bo", repeatsOf, { document: first, after: "x", limit: 1 }), "position_malformed");
    refusedWith(await w.ask("bo", repeatsOf, { document: "INFO-x", after: null, limit: 1 }), "document_unknown");
    assert.deepEqual(newer(w, first), [back, changed]);
    assert.deepEqual(newer(w, again), [back, changed]);
    assert.deepEqual(newer(w, changed), [back]);
    assert.deepEqual(newer(w, back), []);
    const held = await w.done("bo", heldCaptures, { of: null, which: "held", after: null, limit: 9 });
    assert.deepEqual(
      held.items.map((item) => item.held.document),
      [first, changed],
    );
    // The source goes back to the bytes it had: that document is the newest again.
    w.net.on(PAGE, { headers: HTML, body: tokened("two", "CCCC") });
    w.clock.advance(HOUR);
    assert.equal((await w.capture("bo", PAGE)).outcome, "already_held");
    assert.deepEqual(newer(w, back), [changed]);
    assert.deepEqual(newer(w, changed), []);
    const at = await w.done("bo", heldAt, { at: { address: PAGE }, after: null, limit: 9 });
    assert.equal(at.items[0]?.document, changed);
    const letter = value(await w.bring("ann", "of no address")).document;
    assert.deepEqual(newer(w, letter), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an open document never says that it repeats a limited one, nor counts it to who may not see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const given = { name: "p.html", mediaType: "text/html" };
    const limited = value(await w.bring("ann", tokened("one", "AAAA"), { ...given, limitedTo: [TIPS] })).document;
    const open = value(await w.bring("ann", tokened("one", "BBBB"), given)).document;
    const second = value(await w.bring("ann", tokened("one", "CCCC"), { ...given, limitedTo: [TIPS] })).document;
    await w.settle();
    assert.equal((await w.heldBy("ann", open)).repeats, null);
    assert.equal((await w.heldBy("ann", second)).repeats, limited);
    assert.equal((await w.heldBy("bo", limited)).repeatedBy, 1);
    assert.equal((await w.heldBy("cy", open)).repeatedBy, 0);
  },

  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:216a0t — Whether the held target is the version the page pointed at has three answers
  // canon:59fezs — Verdicts are dated and appended, never overwritten
  "whether a link's target is the version pointed at is said only on what was seen, and each verdict is kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    page(w, `${SITE}/agenda`, "<p>the agenda</p>");
    await captured(w, `${SITE}/agenda`);
    w.clock.advance(DAY);
    page(w, PAGE, `<a href="/agenda">agenda</a><a href="/late">late</a>`);
    const document = await captured(w, PAGE);
    await w.settle();
    const verdict = async (index: number) => (await links(w, document))[index]?.verdict ?? null;
    assert.deepEqual([(await verdict(0))?.verdict, (await verdict(0))?.basis], ["undetermined", null]);
    w.clock.advance(DAY);
    await w.capture("bo", `${SITE}/agenda`);
    await w.settle();
    assert.deepEqual([(await verdict(0))?.verdict, (await verdict(0))?.basis], ["contemporaneous", "both_sides"]);
    assert.deepEqual((await verdict(0))?.rests, [sha256(html("<p>the agenda</p>"))]);
    value(registerWatchedReader(w.capturing, (address) => address === `${SITE}/agenda`));
    refusedWith(
      registerWatchedReader(w.capturing, () => null),
      "watched_reader_registered",
    );
    page(w, `${SITE}/late`, "<p>late</p>");
    const late = await captured(w, `${SITE}/late`);
    await w.judge(late, document);
    assert.deepEqual([(await verdict(0))?.verdict, (await verdict(0))?.basis], ["contemporaneous", "watched"]);
    // canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
    assert.deepEqual([(await verdict(1))?.verdict, (await links(w, document))[1]?.target], ["superseded", late]);
    const all = await w.done("bo", linkVerdicts, { document, index: 0 });
    assert.deepEqual(
      all.map(({ basis }) => basis),
      [null, "both_sides", "watched"],
    );
    refusedWith(await w.ask("bo", linkVerdicts, { document, index: 9 }), "link_unknown");
    refusedWith(await w.ask("bo", linkVerdicts, { document: "INFO-x", index: 0 }), "document_unknown");
  },

  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  "a link in a site's furniture is said so once two pages carry it, or by a member, whose word stands": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = `<nav><a href="/home">home</a></nav><a href="/x">x</a>`;
    page(w, PAGE, body);
    const document = await captured(w, PAGE);
    await w.settle();
    const furniture = async (index: number) => {
      const said = (await links(w, document))[index]?.furniture;
      return [said?.furniture, said?.basis, said?.by];
    };
    assert.deepEqual(
      [await furniture(0), await furniture(1)],
      [
        [null, null, null],
        [false, "place", null],
      ],
    );
    page(w, `${SITE}/other`, `${body}<p>more</p>`);
    await captured(w, `${SITE}/other`);
    await w.settle();
    assert.deepEqual(await furniture(0), [true, "pages", null]);
    const say = (given = {}) =>
      w.ask("bo", classifyLink, { document, index: 0, furniture: false, reason: "it is the way in", ...given });
    refusedWith(await say({ reason: "" }), "words_malformed");
    refusedWith(await say({ index: 9 }), "link_unknown");
    value(await say());
    assert.deepEqual(await furniture(0), [false, "member", "bo"]);
  },

  // canon:0jk819 — The frontier has two sources: derived and authored
  "the log's frontier is given what held pages link to, and what lies beside a document in an archive's index": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    page(w, PAGE, `<a href="/agenda">agenda</a>`);
    w.net.on(/^https:\/\/web\.archive\.org\/cdx\//, {
      headers: { "content-type": "application/json" },
      body: JSON.stringify([
        ["urlkey", "timestamp", "original", "mimetype", "statuscode", "digest", "length"],
        ["k", "20260301000000", `${SITE}/minutes/2026-02`, "text/html", "200", "AAAA", "11"],
      ]),
    });
    await captured(w, PAGE);
    await w.settle();
    const frontier = async (who: CallerName) =>
      (await w.done(who, readFrontier, { level: "documents", part: "not_looked", after: null, limit: 20 })) as {
        readonly entries: {
          readonly items: readonly { readonly channel?: string; readonly subject?: { readonly address?: string } }[];
        };
      };
    const { entries } = await frontier("bo");
    assert.deepEqual(
      entries.items.map(({ channel, subject }) => [channel, subject?.address]),
      [
        ["link", `${SITE}/agenda`],
        ["adjacency", `${SITE}/minutes/2026-02`],
      ],
    );
    const asked = w.net.asked().filter((address) => address.includes("/cdx/")).length;
    w.clock.advance(DAY);
    await w.settle();
    assert.equal(w.net.asked().filter((address) => address.includes("/cdx/")).length, asked);
    assert.equal(w.net.asked().includes(`${SITE}/minutes/2026-02`), false);
  },
});
