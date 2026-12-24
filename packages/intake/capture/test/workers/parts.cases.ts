// The parts of a captured page: each told of from the first, by whatever way it came or didn't, worth no more than that
// way, and lost to no count when what was bringing it stops.
import assert from "node:assert/strict";
import type { PlainAnswer } from "@civicsmith/fleet-browser";
import { FETCH_PACKAGE } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { askHold, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, DAY, HOUR, MINUTE, value, type Who, type World } from "@civicsmith/world";
import {
  arrivalNamed,
  CAPTURE_PACKAGE,
  type CapturePage,
  type Completeness,
  captureAddress,
  captureRequests,
  cutPaidAddress,
  expungeDocument,
  fileOnItsOwn,
  filesArrived,
  gradeOf,
  heldDocument,
  type InformationId,
  linksOf,
  type PagePart,
  partsOf,
  rawFiles,
  requestsToPause,
  transportOf,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { intended, putWhole } from "../../src/keep.ts";
import { keepPlan, planHeld } from "../../src/parts.ts";
import { insert, remove, update } from "../../src/rows.ts";
import { FILE, FOLDER, IN_FOLDER, LOAD, PART, PLAN, REQUEST } from "../../src/tables.ts";
import { bring, capturingOf, heldForOf, outsideOf, stateOf, world, writesPartAt, writesRequest } from "./world.ts";

const HOST = "https://records.example.gov";
const PAGE = `${HOST}/notices/12`;
const weighing = { classification: "fact", criticality: "supporting" } as const;

type Said = { readonly status?: number; readonly type?: string; readonly body?: string; readonly headers?: object };
const answerOf = (w: World, { status = 200, type = "image/png", body = "", headers = {} }: Said): PlainAnswer => ({
  ok: true,
  status,
  headers: Object.entries({ "content-type": type, ...headers }).map(([name, given]) => ({ name, value: given })),
  body: new Response(body).body,
  at: at(w.clock.now()),
});
const serves = (w: World, address: string, said: Said | (() => Said | Promise<Said>)) =>
  outsideOf(w).sources.set(address, async () => answerOf(w, typeof said === "function" ? await said() : said));
const pageOf = (head: string, body: string): Said => ({
  type: "text/html",
  body: `<!doctype html><html><head><title>Notice</title>${head}</head><body><main><p>A notice of the council.</p>${body}</main></body></html>`,
});
const css = (body: string): Said => ({ type: "text/css", body });
const timesAsked = (w: World, address: string) => outsideOf(w).asked.filter((one) => one.address === address).length;

const captured = (w: World, address: string, who: Who) =>
  w.done(who, captureAddress, {
    address,
    page: "as_served",
    weighing,
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
/** Has a member capture a page, whose parts are left to the alarm. */
async function capture(w: World, address = PAGE) {
  const outcome = await captured(w, address, "ann");
  assert(outcome.outcome === "captured", JSON.stringify(outcome));
  return outcome;
}
async function parts(w: World, document: string, who: Who = "bo"): Promise<readonly PagePart[]> {
  const all: PagePart[] = [];
  for (let after: string | null = null; ; ) {
    const answer: CapturePage<PagePart> = await w.done(who, partsOf, { document, after, limit: 3 });
    all.push(...answer.items);
    if (answer.next === null) return all;
    after = answer.next;
  }
}
const pathOf = (address: string) => address.replace(HOST, "");
const wholeness = async (w: World, document: string): Promise<Completeness> => {
  const { page } = await w.done("bo", heldDocument, { document });
  assert(page !== null);
  return page;
};
const counts = ({ partsHeld, partsNotHeld, outstanding }: Completeness) => ({
  held: partsHeld,
  not: Object.fromEntries(partsNotHeld.map(({ why, count }) => [why, count])),
  outstanding,
});
const grade = async (w: World, document: InformationId) => value(gradeOf(capturingOf(w), await w.as("bo"), document));

export const Cases = casesObject({
  "a page of no known address lacks every part it names that it doesn't carry itself": async (storage, env) => {
    const w = world(storage, env);
    const body = `<img src="https://cdn.example.com/a.png"><img src="b.png"><img src="cid:c@letter"><img src="data:,d">
      <script src="javascript:void(0)"></script>`;
    const saved = String(pageOf("", body).body);
    const { document } = await bring(w, saved, { name: "saved.html", mediaType: "text/html" });
    const page = await wholeness(w, document);
    assert.deepEqual(
      (await parts(w, document)).map(({ address, why }) => [address, why]),
      [
        ["https://cdn.example.com/a.png", "fetch_failed"],
        ["b.png", "unresolvable"],
        ["cid:c@letter", "fetch_failed"],
        ["javascript:void(0)", "refused_scheme"],
      ],
    );
    assert.equal(page.outstanding, 0);
  },

  "every part a page names is told of in the page's order, held or with why, from the page's filing on": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    serves(
      w,
      PAGE,
      pageOf(
        `<script src="/app.js"></script><link rel="stylesheet" href="/site.css">`,
        `<img src="seal.png"><img src="data:image/png;base64,AAAA"><img src="/gone.png">
         <img srcset="/map-1.png 1x, /map-2.png 2x"><img src="https://ads.example.com/a.png"><img src="/seal.png">`,
      ),
    );
    serves(w, `${HOST}/app.js`, { type: "text/javascript", body: "run()" });
    serves(w, `${HOST}/site.css`, css(`body { background: url("/paper.png") }`));
    for (const one of ["/notices/seal.png", "/seal.png", "/map-2.png", "/paper.png"])
      serves(w, HOST + one, { body: one });
    serves(w, `${HOST}/gone.png`, { status: 404 });

    const { document, page } = await capture(w);
    assert(page !== null);
    const byDesign = { collapsed_srcset_family: 1, third_party: 1 };
    assert.deepEqual(counts(page), { held: 0, not: byDesign, outstanding: 6 });
    await w.settle();
    // What the stylesheet names is known once that has come. The picture written in the page itself is no file.
    assert.deepEqual(
      (await parts(w, document)).map(({ address, kind, held, why }) => [pathOf(address), kind, held !== null, why]),
      [
        ["/app.js", "script", true, null],
        ["/site.css", "stylesheet", true, null],
        ["/notices/seal.png", "image", true, null],
        ["/gone.png", "image", false, "source_refused"],
        ["/map-2.png", "image", true, null],
        ["/map-1.png", "image", false, "collapsed_srcset_family"],
        ["https://ads.example.com/a.png", "image", false, "third_party"],
        ["/seal.png", "image", true, null],
        ["/paper.png", "css-asset", true, null],
      ],
    );
    assert.deepEqual(counts(await wholeness(w, document)), {
      held: 6,
      not: { ...byDesign, source_refused: 1 },
      outstanding: 0,
    });

    // Each is given to be judged, by itself, and is out of use by itself.
    const given = filesArrived(capturingOf(w), null, 50).files.filter((one) => one.is === "part");
    assert.equal(given.length, 6);
    assert(given.every((one) => one.document === document && one.fetched && one.sound));
    const seal = sha256(bytesOf("/seal.png"));
    assert(given.some((one) => one.capture === seal && one.name === "seal.png"));
    heldForOf(w).set(seal, "threat_found");
    const out = (await parts(w, document)).filter((one) => one.heldFrom !== null);
    assert.deepEqual(
      out.map((one) => [one.held?.capture, one.heldFrom]),
      [[seal, "threat_found"]],
    );
    assert.equal(await w.refused("bo", partsOf, { document, after: "x", limit: 1 }), "position_malformed");
  },

  "an earlier copy stands in only where the page is worth no less for it, and stays when the earlier page goes": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const sheetOnly = `<link rel="stylesheet" href="/site.css">`;
    const icon = `<link rel="icon" href="/icon.png">`;
    serves(w, `${HOST}/site.css`, css("p { margin: 0 }"));
    const taken = async (address: string, head: string) => {
      serves(w, address, pageOf(head, `<p>${address}</p>`));
      w.clock.advance(MINUTE);
      const { document } = await capture(w, address);
      await w.settle();
      return document;
    };
    const one = await taken(`${PAGE}/1`, sheetOnly);
    const two = await taken(`${PAGE}/2`, sheetOnly);
    const four = await taken(`${PAGE}/4`, sheetOnly);
    assert.equal(timesAsked(w, `${HOST}/site.css`), 2);

    // These pages and their icon came over http, where anybody on the way could have made them: another page's icon is
    // asked for anew, and that page is worth what its own fetches make it.
    const plain = "http://records.example.gov";
    serves(w, `${plain}/icon.png`, { body: "an icon" });
    const open = await taken(`${plain}/notices/a`, icon);
    await taken(`${plain}/notices/b`, icon);
    assert.partialDeepStrictEqual(await grade(w, open), { letter: "C", unprotected: true });
    serves(w, `${HOST}/icon.png`, { body: "an icon" });
    const three = await taken(`${PAGE}/3`, icon);
    assert.deepEqual(
      (await parts(w, three)).map((part) => [part.held !== null, part.reused]),
      [[true, false]],
    );
    assert.partialDeepStrictEqual(await grade(w, three), { letter: "B", unprotected: false });

    // The pages it was fetched for are removed; what stood in is held by the page it stands in, and is judged there.
    for (const document of [one, two, three])
      await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "Stolen." });
    await w.pass(DAY + HOUR);
    const [sheet] = await parts(w, four);
    assert(sheet?.held != null && sheet.reused);
    assert.equal(value(await rawFiles(capturingOf(w)).size(sheet.held.capture)), 15);
    const given = filesArrived(capturingOf(w), null, 50).files;
    assert(given.some((file) => file.document === four && file.capture === sheet.held?.capture));

    // What came signed in stands in for no public page's part, however lately, and nor does what is a day old.
    const state = stateOf(w);
    const later = async (n: number) => {
      serves(w, `${PAGE}/${n}`, pageOf(`<link rel="stylesheet" href="/site.css">`, `<p>${n}</p>`));
      await capture(w, `${PAGE}/${n}`);
      await w.settle();
      return timesAsked(w, `${HOST}/site.css`);
    };
    assert.equal(await later(5), 3);
    assert.equal(await later(6), 3);
    state.transact(null, (tx) => ({
      ok: true as const,
      value: update(tx, PART, { kind: "stylesheet" }, { signed_in: true }),
    }));
    assert.equal(await later(7), 4);
  },

  "what holds a part back settles nothing, and what stops it for good loses it to no count": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const image = (n: number) => `${HOST}/${n}.png`;
    serves(w, PAGE, pageOf("", [1, 2, 3].map((n) => `<img src="/${n}.png">`).join("")));
    for (const n of [1, 2, 3]) serves(w, image(n), { body: `picture ${n}` });
    const { sources } = outsideOf(w);
    let stops = 0;
    sources.set(image(1), () => {
      stops += 1;
      return { ok: false, code: "browser-stopped" } as never;
    });
    const { document } = await capture(w);
    await w.settle();
    const [asked] = (await w.done("ann", captureRequests, { which: "all", after: null, limit: 9 })).items;
    assert.partialDeepStrictEqual(asked, { state: "captured", outstanding: 3 });
    assert.deepEqual(counts(await wholeness(w, document)), { held: 0, not: {}, outstanding: 3 });
    // It is the browser that stopped, three times at the one part. The others come.
    await w.pass(HOUR);
    assert.equal(stops, 3);
    assert.deepEqual(counts(await wholeness(w, document)), { held: 2, not: { fetch_failed: 1 }, outstanding: 0 });

    // Withdrawn with its parts still to come: none is asked for, and none disappears.
    serves(w, `${PAGE}/b`, pageOf("", `<img src="/1.png"><img src="/2.png">`));
    const second = await capture(w, `${PAGE}/b`);
    await w.settle();
    const open = (await w.done("ann", captureRequests, { which: "all", after: null, limit: 9 })).items.find(
      (one) => one.document === second.document,
    );
    await w.done("ann", withdrawCaptureRequest, { request: open?.request ?? "" });
    await w.pass(HOUR);
    assert.deepEqual(counts(await wholeness(w, second.document)), {
      held: 0,
      not: { fetch_failed: 2 },
      outstanding: 0,
    });

    // A part that ended each call that asked for it is asked for no more, and the others come.
    serves(w, image(1), { body: "picture 1" });
    serves(w, `${PAGE}/c`, pageOf("", `<img src="/1.png"><img src="/3.png">`));
    const third = await capture(w, `${PAGE}/c`);
    const [its] = state.rows(sql`SELECT request FROM ${REQUEST} WHERE document = ${third.document}`);
    const cutOff = { claim_mark: "a call that died", claim_until: at(w.clock.now()), until_at: null };
    writesRequest(w, String(its?.request), cutOff);
    const { claim_mark, claim_until } = cutOff;
    writesPartAt(w, { document: third.document, seq: 0, claim_mark, claim_until, tries: { begun: 3 } });
    await w.settle();
    assert.deepEqual(counts(await wholeness(w, third.document)), {
      held: 1,
      not: { fetch_failed: 1 },
      outstanding: 0,
    });

    // The page is removed while a part of it is on its way: nothing of it is written, or kept.
    serves(w, `${PAGE}/d`, pageOf("", `<img src="/4.png"><img src="/3.png">`));
    const fourth = await capture(w, `${PAGE}/d`);
    serves(w, image(4), async () => {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: fourth.document, ground, reason: "It was stolen." });
      return { body: "picture 4" };
    });
    await w.settle();
    await w.pass(HOUR);
    const rows = (table: typeof PART | typeof PLAN) =>
      state.rows(sql`SELECT 1 AS held FROM ${table} WHERE document = ${fourth.document}`).length;
    assert.deepEqual([rows(PART), rows(PLAN)], [0, 0]);
    assert.equal((await rawFiles(capturingOf(w)).size(sha256(bytesOf("picture 4")))).ok, false);
  },

  "one member's stopping leaves the parts to whoever still brings them in, and the last one's gives them up": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const picture = `${HOST}/1.png`;
    serves(w, PAGE, { ...pageOf("", `<img src="/1.png">`), headers: { etag: `"1"` } });
    outsideOf(w).sources.set(picture, () => ({ ok: false, code: "browser-full", until: at(w.clock.now() + HOUR) }));
    const { document } = await capture(w);
    const requestOf = async (who: Who) => {
      const { items } = await w.done(who, captureRequests, { which: "all", after: null, limit: 9 });
      return items[0] ?? assert.fail("no request");
    };
    const stop = async (who: Who) => w.done(who, withdrawCaptureRequest, { request: (await requestOf(who)).request });
    // What the page loaded as Ann's was rendered, which was kept for the plan.
    const { digest, bytes } = value(await putWhole(state, bytesOf("a font")));
    const { request } = await requestOf("ann");
    const load = { request, seq: 0, address: `${HOST}/font.woff2`, kind: "Font", outcome: "completed" } as const;
    state.transact(null, (tx) => {
      insert(tx, LOAD, { ...load, capture: digest, bytes });
      return { ok: true as const, value: intended(tx, [digest]) };
    });
    for (const who of ["bo", "cy"] as const) {
      w.clock.advance(MINUTE);
      assert.equal((await captured(w, PAGE, who)).outcome, "already_held");
    }
    // Dee's own look brought nothing of it, so nothing of hers would pause while the others' parts come.
    outsideOf(w).sources.set(PAGE, () => answerOf(w, { status: 304 }));
    w.clock.advance(MINUTE);
    assert.partialDeepStrictEqual(await captured(w, PAGE, "dee"), { confirmed: "said_unchanged" });
    const pauses = async (who: Who) =>
      value(requestsToPause(capturingOf(w), await w.as(who), actor(String(who)), null, 9)).items.length;
    assert.deepEqual([await pauses("dee"), await pauses("cy")], [0, 1]);
    await stop("bo");
    await stop("ann");
    assert.partialDeepStrictEqual(await requestOf("cy"), { state: "captured", outstanding: 1 });
    serves(w, picture, { body: "picture 1" });
    await w.pass(2 * HOUR);
    assert.deepEqual(counts(await wholeness(w, document)), { held: 2, not: {}, outstanding: 0 });
    assert.equal(state.rows(sql`SELECT 1 AS kept FROM ${LOAD}`).length, 0);
  },

  "a purge of a page leaves nothing of what it loaded as it was rendered": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    serves(w, PAGE, pageOf("", `<img src="/1.png">`));
    outsideOf(w).sources.set(`${HOST}/1.png`, () => ({
      ok: false,
      code: "browser-full",
      until: at(w.clock.now() + DAY),
    }));
    const { document } = await capture(w);
    const [its] = state.rows(sql`SELECT request FROM ${REQUEST} WHERE document = ${document}`);
    const { digest, bytes } = value(await putWhole(state, bytesOf("a font")));
    const load = { request: String(its?.request) as never, seq: 0, address: `${HOST}/font.woff2`, kind: "Font" };
    state.transact(null, (tx) => {
      insert(tx, LOAD, { ...load, outcome: "completed", capture: digest, bytes });
      return { ok: true as const, value: intended(tx, [digest]) };
    });
    await w.purge(document);
    await w.pass(DAY + HOUR);
    await w.settle();
    assert.equal(state.rows(sql`SELECT 1 AS kept FROM ${LOAD}`).length, 0);
    assert.equal(state.rows(sql`SELECT 1 AS kept FROM ${FILE} WHERE digest = ${digest}`).length, 0);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a page cut back at one address keeps its parts and its folder where another captured it at another": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const picture = `${HOST}/1.png`;
    const long = `${HOST}/results/word-in-path/list?q=word-in-query`;
    for (const address of [long, PAGE]) serves(w, address, pageOf("", `<img src="/1.png"><a href="13">Next</a>`));
    outsideOf(w).sources.set(picture, () => ({ ok: false, code: "browser-full", until: at(w.clock.now() + HOUR) }));
    const { document, arrival } = await capture(w, long);
    w.clock.advance(MINUTE);
    assert.partialDeepStrictEqual(await captured(w, PAGE, "bo"), { outcome: "already_held", document });
    await w.settle();
    const folders = () =>
      state
        .rows(sql`SELECT f.folder_norm AS norm FROM ${IN_FOLDER} AS i JOIN ${FOLDER} AS f ON f.folder = i.folder`)
        .map((row) => row.norm);
    assert.deepEqual(folders(), [`${HOST}/results/word-in-path/`]);

    const ctx = await w.as("ann");
    const arrived = arrivalNamed(capturingOf(w), arrival)?.arrived?.at ?? assert.fail("no arrival");
    const cut = await askHold(state.given.store, { form: "whole" }, (hold) =>
      state.transact(ctx, (tx) => cutPaidAddress(capturingOf(w), tx, hold, ctx, document, arrived, `${HOST}/results`)),
    );
    assert.deepEqual(value(cut), { address: `${HOST}/results`, wholeElsewhere: false });
    assert.equal((await wholeness(w, document)).outstanding, 1);
    await w.settle();
    assert.deepEqual(folders(), [`${HOST}/notices/`]);
    for (const of of [CAPTURE_PACKAGE, FETCH_PACKAGE]) assert.deepEqual(w.keeps(of, "word-in"), [], of.name);

    serves(w, picture, { body: "picture 1" });
    await w.pass(2 * HOUR);
    assert.deepEqual(counts(await wholeness(w, document)), { held: 1, not: {}, outstanding: 0 });
    const { items } = await w.done("bo", linksOf, { document, after: null, limit: 9 });
    assert.deepEqual(
      items.map((one) => one.address),
      [`${HOST}/notices/13`],
    );
  },

  "a copy put back says from the start what it lacks, and what a rendering loaded is held as it came": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    serves(w, PAGE, pageOf(`<link rel="stylesheet" href="/site.css">`, `<img src="/1.png"><img src="/2.png">`));
    serves(w, `${HOST}/1.png`, { body: "picture 1" });
    const { document } = await capture(w);
    const held = planHeld(state, document);
    assert(held?.open === true);
    const write = (work: Parameters<typeof state.transact>[1]) => void state.transact(null, work as never);

    // The plan does not travel, nor the request.
    write((tx) => ({ ok: true as const, value: remove(tx, PLAN, { document }) }));
    const lacks = { held: 0, not: { fetch_failed: 3 }, outstanding: 0 };
    assert.deepEqual(counts(await wholeness(w, document)), lacks);
    assert((await parts(w, document)).every((one) => one.why === "fetch_failed"));
    write((tx) => ({ ok: true as const, value: keepPlan(tx, state, document, held.plan, [], false) }));
    assert.deepEqual(counts(await wholeness(w, document)), lacks);

    // The browser gave the stylesheet, and loaded beside it what the page's script asked for.
    const other = `${PAGE}/rendered`;
    serves(w, other, pageOf(`<link rel="stylesheet" href="/app.css">`, `<img src="/1.png">`));
    const second = await capture(w, other);
    const [row] = state.rows(sql`SELECT request FROM ${REQUEST} WHERE document = ${second.document}`);
    const { putWhole } = await import("../../src/keep.ts");
    const sheet = value(await putWhole(state, bytesOf(`p { background: url("/far.png") }`)));
    const list = value(await putWhole(state, bytesOf(`{"items":[]}`)));
    const load = { request: String(row?.request) as never, address_sha256: null, status: 200 };
    const file = (one: typeof sheet) => ({ outcome: "completed", capture: one.digest, bytes: one.bytes }) as const;
    const loads = [
      { ...load, seq: 0, address: `${HOST}/app.css`, kind: "stylesheet", ...file(sheet), media_type: "text/css" },
      { ...load, seq: 1, address: `${HOST}/list.json`, kind: "fetch", ...file(list), media_type: "application/json" },
      { ...load, seq: 2, address: `${HOST}/live`, kind: "fetch", outcome: "still_open" as const },
    ];
    write((tx) => ({ ok: true as const, value: loads.forEach((one) => void insert(tx, LOAD, one)) }));
    await w.settle();
    assert.deepEqual(
      (await parts(w, second.document)).map(({ address, kind, held, why }) => [
        pathOf(address),
        kind,
        held !== null,
        why,
      ]),
      [
        ["/app.css", "stylesheet", true, null],
        ["/1.png", "image", true, null],
        ["/far.png", "css-asset", false, "fetch_failed"],
        ["/list.json", "other", true, null],
        ["/live", "other", false, "still_open"],
      ],
    );
    assert.equal(timesAsked(w, `${HOST}/app.css`), 0);
    assert.equal(state.rows(sql`SELECT 1 AS held FROM ${LOAD}`).length, 0);
  },

  "a page of thousands of parts is filed with its plan, and one past its bound says how many it names": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const many = (n: number) => Array.from({ length: n }, (_, at) => `<img src="/pictures/of-the-council/${at}.png">`);
    serves(w, PAGE, pageOf("", many(9_000).join("")));
    const { document, page } = await capture(w);
    assert(page !== null);
    assert.deepEqual(counts(page), { held: 0, not: { cap_reached: 8_600 }, outstanding: 400 });
    assert.equal(planHeld(stateOf(w), document)?.open, true);
    serves(w, `${PAGE}/more`, pageOf("", many(10_050).join("")));
    const over = await capture(w, `${PAGE}/more`);
    assert(over.page !== null);
    assert.deepEqual(counts(over.page), { held: 0, not: { too_many_references: 10_050 }, outstanding: 0 });
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a page in an encoding nothing decodes says that it can't be read, and not that it is too large": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    serves(w, PAGE, { ...pageOf("", `<img src="/1.png">`), type: "text/html; charset=shift_jis" });
    const { document } = await capture(w);
    await w.settle();
    assert.deepEqual(counts(await wholeness(w, document)), { held: 0, not: { page_unreadable: 1 }, outstanding: 0 });
    assert.equal(await w.refused("bo", linksOf, { document, after: null, limit: 9 }), "page_unreadable");
  },

  "a part filed on its own is a document that keeps the page's letter, once, and is what its bytes are": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const within = `${HOST}/sized?u=https://user@other.example.org/x.png`;
    serves(w, PAGE, pageOf("", `<img src="/plan.png"><img src="/framed"><img src="${within}">`));
    serves(w, within, { body: "a picture asked for with a login" });
    serves(w, `${HOST}/plan.png`, { body: "a plan of the site" });
    serves(w, `${HOST}/framed`, pageOf("", `<img src="/inner.png">`));
    const { document } = await capture(w);
    await w.settle();
    const digest = (text: string) => sha256(bytesOf(text));
    const own = (part: string, who: Who = "bo") => w.done(who, fileOnItsOwn, { page: document, part, weighing });
    const first = await own(digest("a plan of the site"));
    assert(first.outcome === "captured");
    assert.partialDeepStrictEqual(first.grade, { letter: "B", rests: "page" });
    const held = await w.done("cy", heldDocument, { document: first.document });
    assert.partialDeepStrictEqual(held, { servedWith: document, address: `${HOST}/plan.png`, name: "plan.png" });
    assert.equal(held.weighing.by, (await w.as("bo")).caller);
    const [receipt] = receiptsOf(stateOf(w).given.provenance, await w.as("cy"), first.capture);
    assert.equal(receipt?.route, "with_page");
    // How it was fetched is its own, and outlasts the page.
    const [how, ...more] = value(transportOf(capturingOf(w), await w.as("cy"), first.document));
    assert.partialDeepStrictEqual(how, {
      servedFrom: `${HOST}/plan.png`,
      status: 200,
      through: { route: "publisher" },
    });
    assert.deepEqual(more, []);
    const again = await own(first.capture, "dee");
    assert.partialDeepStrictEqual(again, { outcome: "already_held", document: first.document, arrival: null });
    assert.equal((await parts(w, document))[0]?.document, first.document);

    // One that is a page says what of it is not held, which nobody asked for.
    const framed = (await parts(w, document)).find((one) => one.address.endsWith("/framed"));
    const page = await own(framed?.held?.capture ?? "");
    assert(page.outcome === "captured" && page.page !== null);
    assert.deepEqual(counts(page.page), { held: 0, not: { fetch_failed: 1 }, outstanding: 0 });

    assert.equal(await w.refused("bo", fileOnItsOwn, { page: document, part: digest("no"), weighing }), "part_unknown");
    // No receipt could state such an address, so it stays the page's part alone.
    const unstated = { page: document, part: digest("a picture asked for with a login"), weighing };
    assert.equal(await w.refused("bo", fileOnItsOwn, unstated), "address_not_public");
    const nowhere = { page: "INFO-2026-nothing", part: digest("no"), weighing };
    assert.equal(await w.refused("bo", fileOnItsOwn, nowhere), "document_unknown");
  },
});
