// A page's parts, from what the page names to what became of each: brought in, given up, stood in for, made a document;
// and a page read later than it was filed.
import assert from "node:assert/strict";
import { addressServings, arrivalsOf, type Captured, transportOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CaptureRequest,
  captureAddress,
  captureRequests,
  captureUnder,
  fileOnItsOwn,
  type PagePart,
  pageParts,
  partsOf,
  requestCapture,
  requestsEnded,
  type StandingOrder,
  takeOverCaptureRequest,
} from "../../contract.ts";
import { asking } from "./capturing.cases.ts";
import { bytesOf, DAY, HOUR, value, WATCH, type Who, type World, world } from "./world.ts";

const PAGE = "https://city.example.org/minutes";
const STYLE = "https://city.example.org/site.css";
const BACK = "https://city.example.org/back.png";
const SEAL = "https://city.example.org/seal.png";
const GONE = "https://city.example.org/gone.png";
const weighing = { classification: "fact", criticality: "supporting" } as const;

const WORDS = `<p>${"The council met and voted on the plan. ".repeat(20)}</p>`;
const pageOf = (body: string, head = "") => ({
  type: "text/html; charset=utf-8",
  body: bytesOf(`<!doctype html><html><head><title>t</title>${head}</head><body>${WORDS}${body}</body></html>`),
});
const png = (words: string) => ({ type: "image/png", body: bytesOf(`\x89PNG\r\n\x1a\n${words}`) });
const LINKED = '<link rel="stylesheet" href="/site.css">';

async function captured(w: World, address = PAGE, over = {}, who: Who = "ann"): Promise<Captured> {
  const filed = await w.done(who, captureAddress, asking(address, over));
  assert.ok(filed.outcome === "captured", JSON.stringify(filed));
  return filed;
}
const partsTold = async (w: World, document: string, who: Who = "cy"): Promise<readonly PagePart[]> =>
  (await w.done(who, partsOf, { document, after: null, limit: 50 })).items;
const became = (parts: readonly PagePart[]) => parts.map(({ address, held, why }) => [address, held?.bytes ?? why]);
const only = async (w: World, who: Who = "ann"): Promise<CaptureRequest> => {
  const { items } = await w.done(who, captureRequests, { which: "all", after: null, limit: 10 });
  assert.ok(items[0] !== undefined);
  return items[0];
};
const standing = (address: string): StandingOrder => {
  const { signIn: _, ...args } = asking(address);
  return { ...args, directedBy: WATCH, look: { kind: "follow", act: WATCH.act }, formats: null, archives: "not_yet" };
};

export const Cases = casesObject({
  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  // canon:mqs8ht — A failed supporting file is recorded as failed
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page's parts come in after it, a stylesheet's own too, and each says what became of it": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="seal.png"><img src="gone.png">`, LINKED));
    w.pages.set(STYLE, { type: "text/css", body: bytesOf("body { background: url(back.png) }") });
    for (const [address, words] of [
      [BACK, "back"],
      [SEAL, "seal"],
    ] as const)
      w.pages.set(address, png(words));
    w.pages.set(GONE, { type: "text/plain", body: bytesOf("no"), status: 404 });
    const page = await captured(w);
    assert.equal(page.page?.outstanding, 3);
    const coming = await partsTold(w, page.document);
    assert.deepEqual(became(coming), [
      [STYLE, null],
      [SEAL, null],
      [GONE, null],
    ]);
    await w.settle();
    const [whole] = w.whole(page.document);
    assert.deepEqual(whole, {
      rendered: null,
      partsHeld: 3,
      partsNotHeld: [{ why: "source_refused", count: 1 }],
      outstanding: 0,
      shell: false,
    });
    const parts = await partsTold(w, page.document);
    // What the stylesheet names stands where the stylesheet does.
    assert.deepEqual(became(parts), [
      [STYLE, 34],
      [BACK, 13],
      [SEAL, 13],
      [GONE, "source_refused"],
    ]);
    assert.deepEqual(
      pageParts(w.gathering, page.document)?.map(({ address }) => address),
      [STYLE, BACK, SEAL, GONE],
    );
    const first = await w.done("cy", partsOf, { document: page.document, after: null, limit: 3 });
    const rest = await w.done("cy", partsOf, { document: page.document, after: first.next, limit: 3 });
    assert.deepEqual([first.items.length, rest.items.map(({ address }) => address), rest.next], [3, [GONE], null]);
    assert.deepEqual(w.naming(png("seal").body), [{ document: page.document, as: "part" }]);
    // Its parts ride the leave it was served with: the page itself is asked for once.
    assert.equal(w.sent.filter(({ address }) => address === PAGE).length, 1);
    const other = await captured(w, SEAL);
    assert.equal(pageParts(w.gathering, other.document), null);
    assert.deepEqual(await partsTold(w, other.document), []);
    const unknown = { document: "INFO-2026-aaaaaaaaaaaaaaaa", after: null, limit: 3 };
    assert.equal(await w.refused("cy", partsOf, unknown), "document_unknown");
    assert.equal((await only(w)).state, "captured");
  },

  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  "a part is made a document once, with its page's fetch and letter": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="seal.png">`));
    w.pages.set(SEAL, png("seal"));
    const page = await captured(w);
    await w.settle();
    const [part] = await partsTold(w, page.document);
    assert.ok(part?.held != null && part.document === null);
    const args = { page: page.document, part: part.held.capture, weighing };
    assert.equal(await w.refused("cy", fileOnItsOwn, args), "capability_missing");
    assert.equal(await w.refused("bo", fileOnItsOwn, { ...args, part: page.capture }), "part_unknown");
    // Of two calls at it at once, one makes it a document, and the other answers that.
    const [own, beside] = await Promise.all([w.done("bo", fileOnItsOwn, args), w.done("bo", fileOnItsOwn, args)]);
    assert.deepEqual([beside.outcome, beside.document, beside.arrival], ["already_held", own.document, null]);
    assert.deepEqual([own.outcome, own.grade.letter, own.grade.rests], ["captured", page.grade.letter, "page"]);
    assert.equal((await partsTold(w, page.document))[0]?.document, own.document);
    const again = await w.done("ann", fileOnItsOwn, args);
    assert.ok(again.outcome === "already_held");
    assert.deepEqual([again.document, again.arrival], [own.document, null]);
    const ctx = await w.as("ann");
    const [receipt] = receiptsOf(w.provenance, ctx, own.capture);
    assert.deepEqual([receipt?.route, receipt?.fetch?.onBehalfOf], ["with_page", "ann"]);
    assert.equal(value(transportOf(w.capturing, ctx, own.document))[0]?.servedFrom, SEAL);
    assert.deepEqual(arrivalsOf(w.capturing, own.document)[0]?.from, page.document);
  },

  "a page as a browser showed it has what it loaded, and what its source sent": async (state, env) => {
    const w = await world(state, env);
    const code = "https://city.example.org/app.js";
    w.pages.set(code, { type: "text/javascript", body: bytesOf("run()") });
    w.pages.set(PAGE, { ...pageOf(""), shown: { html: `<!doctype html>${WORDS}<b>shown</b>`, parts: [code, GONE] } });
    await w.done("ann", captureAddress, asking(PAGE, { page: "as_seen" }));
    await w.settle();
    const { document } = await only(w);
    assert.ok(document !== null);
    const parts = await partsTold(w, document);
    assert.deepEqual(
      parts.map(({ address, kind, held }) => [address, kind, held !== null]),
      [
        [PAGE, "served_page", true],
        [code, "script", true],
        [GONE, "script", false],
      ],
    );
    for (const part of [parts[0], parts[1]]) {
      const own: { readonly document: Id<string> } = await w.done("ann", fileOnItsOwn, {
        page: document,
        part: part?.held?.capture ?? "",
        weighing,
      });
      const seen = value(transportOf(w.capturing, await w.as("ann"), own.document));
      assert.equal(seen.length, part?.kind === "served_page" ? 1 : 0);
    }
  },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "each thing an archived page loaded says when the archive took it, or that it isn't told": async (state, env) => {
    const w = await world(state, env);
    const copy = `https://web.archive.org/web/20200101000000/${PAGE}`;
    const dated = "https://web.archive.org/web/20190302000000js_/https://city.example.org/app.js";
    const undated = dated.replace("app.js", "late.js");
    const script = { type: "text/javascript", headers: { "memento-datetime": "Sat, 02 Mar 2019 00:00:00 GMT" } };
    w.pages.set(dated, { ...script, body: bytesOf("run()") });
    w.pages.set(undated, { type: script.type, body: bytesOf("late()") });
    const page = pageOf("");
    const headers = { "memento-datetime": "Wed, 01 Jan 2020 00:00:00 GMT", link: `<${PAGE}>; rel="original"` };
    for (const at of [copy, copy.replace("000000/", "000000id_/"), PAGE])
      w.pages.set(at, { ...page, headers, shown: { parts: [dated, undated] } });
    await w.done("ann", captureAddress, asking(copy, { page: "as_seen" }));
    await w.settle();
    const { document } = await only(w);
    assert.ok(document !== null);
    const told = [];
    for (const { kind, held } of await partsTold(w, document))
      if (kind === "script") {
        const capture = held?.capture ?? assert.fail("a script isn't held");
        const { document: own } = await w.done("ann", fileOnItsOwn, { page: document, part: capture, weighing });
        const [receipt] = receiptsOf(w.provenance, await w.as("ann"), capture);
        told.push([
          receipt?.hops.at(-1)?.asserts.at,
          addressServings(w.capturingHold, { document: own as Id<string> })[0]?.at,
        ]);
      }
    const taken = "2019-03-02T00:00:00Z";
    assert.deepEqual(told, [
      [taken, "2019-03-02T00:00:00.000Z"],
      [null, null],
    ]);
  },

  "a site's own furniture stands in for a day from the pages it was seen on, and says so": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(STYLE, { type: "text/css", body: bytesOf("body { background: url(back.png) }") });
    w.pages.set(BACK, png("back"));
    const asked = () => w.sent.filter(({ address }) => address === STYLE).length;
    const pages: Captured[] = [];
    for (const n of [1, 2, 3]) {
      w.pages.set(`${PAGE}/${n}`, pageOf(`<i>${n}</i>`, LINKED));
      pages.push(await captured(w, `${PAGE}/${n}`));
      // The host is asked no faster than the team is willing to.
      await w.pass(60_000);
    }
    assert.equal(asked(), 2);
    const [style, back] = await partsTold(w, pages[2]?.document ?? "");
    assert.deepEqual([style?.reused, style?.address, back?.address], [true, STYLE, BACK]);
    await w.pass(2 * DAY);
    w.pages.set(`${PAGE}/4`, pageOf("<i>4</i>", LINKED));
    await captured(w, `${PAGE}/4`);
    await w.settle();
    assert.equal(asked(), 3);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a part goes through each of its states, and a stop of our own is never the source's": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="back.png"><img src="seal.png"><img src="gone.png">`));
    w.pages.set(BACK, { ...png("back"), stands: "browser-full" });
    w.pages.set(SEAL, { ...png("seal"), stands: "browser-stopped" });
    w.pages.set(GONE, { ...png("gone"), stands: "throws" });
    const { document } = await captured(w);
    await w.settle();
    // To come: it waits for the browser, which its request says.
    assert.deepEqual([(await only(w)).browser, (await only(w)).outstanding], ["browser_full", 3]);
    // So does one that meets the page only now.
    w.pages.set(PAGE, { ...pageOf(`<img src="back.png"><img src="seal.png"><img src="gone.png">`) });
    assert.equal((await w.done("bo", captureAddress, asking(PAGE))).outcome, "already_held");
    assert.equal((await only(w, "bo")).browser, "browser_full");
    w.pages.set(BACK, png("back"));
    await w.pass(60_000);
    // To come to held; and one that stops the browser is asked for twice more.
    assert.deepEqual([(await only(w)).browser, w.whole(document)[0]?.partsHeld], [null, 1]);
    for (const _ of [2, 3]) await w.stoppedIn(15 * 60_000);
    const whys = () => w.whole(document)[0]?.partsNotHeld.map(({ why }) => why);
    // To come to lacking; the last is one at which each call is cut off.
    assert.deepEqual(whys(), ["browser_stopped"]);
    for (const _ of [2, 3]) await w.stoppedIn(20 * 60_000);
    assert.equal(w.whole(document)[0]?.outstanding, 1);
    await w.stoppedIn(20 * 60_000);
    assert.deepEqual([whys(), w.whole(document)[0]?.outstanding], [["browser_stopped", "capture_stopped"], 0]);
    assert.equal(w.sent.filter(({ address }) => address === GONE).length, 3);
  },

  // canon:y0zxhv — How a fetch is admitted
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "parts are asked for as long as an act stands behind them, the page's leave opened anew": async (state, env) => {
    const w = await world(state, env);
    const ctx = await w.as("scheduler");
    w.pages.set(PAGE, pageOf(`<img src="seal.png"><img src="back.png">`));
    w.pages.set(SEAL, { ...png("seal"), stands: "browser-absent" });
    w.pages.set(BACK, png("back"));
    w.pages.set(`${PAGE}/before`, pageOf(""));
    await captured(w, `${PAGE}/before`);
    const filed = value(await captureUnder(w.gathering, ctx, standing(PAGE)));
    assert.ok(filed.outcome === "captured");
    await w.settle();
    assert.equal(w.whole(filed.document)[0]?.outstanding, 2);
    w.pages.set(SEAL, png("seal"));
    // The member behind it left: it waits, as the act does.
    w.active.delete("ann");
    await w.pass(HOUR);
    assert.equal(w.whole(filed.document)[0]?.outstanding, 2);
    w.active.add("ann");
    await w.pass(DAY);
    assert.deepEqual([w.whole(filed.document)[0]?.partsHeld, w.whole(filed.document)[0]?.outstanding], [2, 0]);
    // One whose act stands no more brings nothing in.
    w.pages.set(`${PAGE}/2`, pageOf(`<i>2</i><img src="/gone.png">`));
    w.pages.set(GONE, { ...png("gone"), stands: "browser-absent" });
    const other = value(await captureUnder(w.gathering, ctx, standing(`${PAGE}/2`)));
    assert.ok(other.outcome === "captured");
    await w.settle();
    w.acts.watch = false;
    await w.pass(HOUR);
    assert.deepEqual(w.whole(other.document)[0]?.partsNotHeld, [{ why: "deferred", count: 1 }]);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  "a request whose page has parts to come still pauses, is taken over and runs out": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="/seal.png">`));
    w.pages.set(SEAL, { ...png("seal"), stands: "browser-absent" });
    const { document } = await captured(w);
    await w.settle();
    w.active.delete("ann");
    await w.pass(HOUR);
    const paused = await only(w, "bo");
    assert.deepEqual([paused.state, paused.outstanding], ["paused", 1]);
    assert.equal((await w.done("bo", takeOverCaptureRequest, { request: paused.request })).state, "waiting");
    await w.settle();
    assert.equal((await only(w, "bo")).state, "captured");
    // The page's leave was given for the member who left, so the page is asked for again, and not filed.
    w.pages.set(SEAL, png("seal"));
    await w.pass(HOUR);
    assert.deepEqual([w.whole(document)[0]?.partsHeld, (await only(w, "bo")).outstanding], [1, 0]);

    w.active.add("ann");
    w.pages.set(`${PAGE}/2`, pageOf(`<i>2</i><img src="/gone.png">`));
    w.pages.set(GONE, { ...png("gone"), stands: "browser-absent" });
    await w.done("assistant", requestCapture, { address: `${PAGE}/2`, page: "as_served", signIn: null });
    await w.settle();
    const open = await only(w, "assistant");
    assert.deepEqual([open.state, open.outstanding], ["captured", 1]);
    await w.pass(DAY);
    const over = await only(w, "assistant");
    assert.deepEqual([over.state, over.outstanding, over.document], ["expired", 0, open.document]);
    // It ended as it was captured, and that is all its run is told.
    const { ended } = requestsEnded(w.gathering, null, 10);
    assert.deepEqual(
      ended.map(({ request, state: at }) => [request, at]),
      [[open.request, "captured"]],
    );
    assert.deepEqual(w.whole(open.document ?? "")[0]?.partsNotHeld, [{ why: "deferred", count: 1 }]);
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run's page that came signed in has its parts brought in by a login its member directs": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(`${PAGE}/before`, pageOf(""));
    await captured(w, `${PAGE}/before`);
    await w.signIn("city.example.org");
    w.pages.set(PAGE, pageOf(`<img src="seal.png">`));
    w.pages.set(SEAL, png("seal"));
    const place = { site: "city.example.org", whose: "own" } as const;
    const again = async () => {
      const signIn = { place, opening: (await w.openForRun(place.site)) as never };
      return w.done("assistant", requestCapture, { address: PAGE, page: "as_served", signIn });
    };
    assert.equal((await again()).document, null);
    await w.settle();
    const left = await only(w, "assistant");
    assert.deepEqual([left.state, left.outstanding], ["needs_login", 1]);
    const done = await again();
    assert.deepEqual([done.state, done.outstanding], ["captured", 0]);
    assert.ok(done.document !== null);
    const [part] = await partsTold(w, done.document);
    const own = await w.done("ann", fileOnItsOwn, { page: done.document, part: part?.held?.capture ?? "", weighing });
    assert.deepEqual(await w.forgetPlaces(own.document as Id<string>), ["city.example.org"]);
  },
});
