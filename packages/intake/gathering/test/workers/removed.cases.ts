// What goes with a document that is removed, and with an address that is cut back; what members are told of requests that
// ended while they weren't there; and what stands again in a copy put back.
import assert from "node:assert/strict";
import {
  type AddressShortened,
  arrivalsOf,
  type Captured,
  captureRebuild,
  cutArrivals,
  transportOf,
  useJudged,
} from "@civicsmith/intake-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  askForCapture,
  captureAddress,
  captureRequests,
  captureUnder,
  cutGathered,
  fileOnItsOwn,
  filesInArchive,
  forgetGathered,
  gatheringRebuild,
  pageParts,
  partsOf,
  requestsUnder,
  retryCaptureRequest,
  takeOverCaptureRequest,
} from "../../contract.ts";
import { joined, tar, zip } from "./archives.ts";
import { asking, requested, requesting } from "./capturing.cases.ts";
import { bytesOf, codeOf, DAY, HOUR, value, WATCH, type Who, type World, world } from "./world.ts";

const PAGE = "https://city.example.org/minutes";
const SEARCH = "https://records.example.org/found?q=the+mayor";
const FOUND = "https://records.example.org/found";
const SEAL = "https://city.example.org/seal.png";
const LATE = "https://city.example.org/late.png";
const weighing = { classification: "fact", criticality: "supporting" } as const;
const WORDS = `<p>${"The council met and voted on the plan. ".repeat(20)}</p>`;
const pageOf = (body: string) => ({
  type: "text/html",
  body: bytesOf(`<!doctype html><title>t</title>${WORDS}${body}`),
});
const png = (words: string) => ({ type: "image/png", body: bytesOf(`\x89PNG\r\n\x1a\n${words}`) });
const pdf = { type: "application/pdf", body: bytesOf("%PDF-1.7\na plan\n%%EOF") };
/** One that waits for the browser, so that a part stays to come. */
const waits = { ...png("late"), stands: "browser-absent" };

async function captured(w: World, address: string, over = {}, who: Who = "ann"): Promise<Captured> {
  const filed = await w.done(who, captureAddress, asking(address, over));
  assert.ok(filed.outcome === "captured", JSON.stringify(filed));
  return filed;
}
const all = async (w: World, who: Who = "ann") =>
  (await w.done(who, captureRequests, { which: "all", after: null, limit: 20 })).items;
const later = (address: string, over = {}) => {
  const { signIn: _, ...args } = asking(address, over);
  return args;
};
/** Cuts back the address of a document that a member brought, as the act above does. */
async function cut(
  w: World,
  who: Who,
  { document }: Pick<Captured, "document">,
  kept: string,
): Promise<AddressShortened> {
  const ctx = await w.as(who);
  const [arrived] = arrivalsOf(w.capturing, document).filter(({ by }) => by === who);
  assert.ok(arrived !== undefined);
  return value(
    await w.expunging((tx, hold) => {
      const shortened = cutArrivals(w.capturingHold, tx, ctx, hold, document, arrived.at, kept);
      cutGathered(w.gathering, tx, ctx, shortened, hold);
      return { ok: true, value: shortened } as const;
    }),
  );
}
/** Cuts back an address at which no document stands, for the member of a call, as the act above does. */
const cutOnly = (w: World, ctx: Awaited<ReturnType<World["as"]>>, address: string, kept: string): void =>
  void value(
    w.inOne((tx) => {
      const shortened = { address, kept, documents: [], wholeElsewhere: false };
      cutGathered(w.gathering, tx, ctx, shortened, null as never);
      return { ok: true, value: true } as const;
    }),
  );
/** The rows of this package that hold some words. */
const holds = (state: DurableObjectState, words: string): readonly string[] =>
  Object.entries(holding(state)).flatMap(([name, rows]) =>
    name.includes("intake_gathering") ? rows.filter((row) => row.includes(words)) : [],
  );

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a document removed takes its parts with it, and its request stays and asks for no more": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="${SEAL}"><img src="${LATE}">`));
    w.pages.set(SEAL, png("seal"));
    w.pages.set(LATE, waits);
    const page = await captured(w, PAGE);
    await w.settle();
    const own = await w.done("ann", fileOnItsOwn, { page: page.document, part: sha256(png("seal").body), weighing });
    const text = bytesOf("a letter");
    w.pages.set(FOUND, { type: "application/zip", body: zip([{ name: "letter.txt", data: text }]) });
    const archive = await captured(w, FOUND);
    await w.settle();

    const ground = { ground: "confidential" } as never;
    const ctx = await w.as("ann");
    const forget = (document: Captured["document"], goes: "document" | "file") =>
      w.expunging((tx, hold) => {
        forgetGathered(w.gathering, tx, document, ground, ctx.caller, hold, goes);
        return { ok: true, value: true } as const;
      });
    const told = async () =>
      (await all(w)).map(({ state: at, address, document, outstanding }) => [at, address, document, outstanding]);
    // Where the file alone goes, the requests go on naming the documents that stay.
    for (const { document } of [page, archive]) value(await forget(document, "file"));
    assert.equal(pageParts(w.gathering, page.document), null);
    assert.equal(codeOf(filesInArchive(w.gathering, archive.document, null, 10)), "not_an_archive");
    assert.deepEqual(await told(), [
      ["captured", FOUND, archive.document, 0],
      ["captured", PAGE, page.document, 0],
    ]);
    for (const { document } of [page, archive]) value(await forget(document, "document"));
    assert.deepEqual([w.whole(page.document), pageParts(w.gathering, page.document)], [[null], null]);
    assert.equal(codeOf(filesInArchive(w.gathering, archive.document, null, 10)), "not_an_archive");
    // The part made a document, and the file cut, are documents still.
    assert.deepEqual(w.naming(png("seal").body), [{ document: own.document, as: "document" }]);
    assert.deepEqual(
      w.naming(text).map(({ as }) => as),
      ["document"],
    );
    assert.deepEqual(await told(), [
      ["captured", FOUND, null, 0],
      ["captured", PAGE, null, 0],
    ]);
    w.pages.set(LATE, png("late"));
    const asked = w.sent.filter(({ address }) => address === LATE).length;
    await w.pass(DAY);
    assert.equal(w.sent.filter(({ address }) => address === LATE).length, asked);
    // The tombstones say which document, and no address of its parts.
    assert.deepEqual(holds(state, SEAL), []);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is kept nowhere for that member, and what was to come of it is asked for no more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(SEARCH, pageOf(`<img src="${SEAL}"><img src="${LATE}">`));
    w.pages.set(SEAL, png("seal"));
    w.pages.set(LATE, waits);
    // Another page names that very address as a picture, which hasn't come yet.
    w.pages.set(PAGE, pageOf(`<img src="${SEARCH}"><img src="${LATE}">`));
    await w.done("ann", askForCapture, later(SEARCH, { page: "as_seen" }));
    await w.settle();
    const document = (await all(w))[0]?.document;
    assert.ok(document != null);
    const page = { document };
    const other = await captured(w, PAGE);
    w.stands.browser = "browser-absent";
    const waiting = await w.done("ann", askForCapture, later(SEARCH));
    await w.settle();
    w.stands.browser = null;
    const sent = w.sent.length;

    await cut(w, "ann", page, FOUND);
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    assert.deepEqual(items[0]?.address, FOUND);
    assert.equal(w.whole(page.document)[0]?.outstanding, 0);
    const told = (await all(w)).map(({ request, address, state: at }) => [request, address, at]);
    assert.deepEqual(told[0], [waiting.request, FOUND, "withdrawn"]);
    assert.deepEqual(told.at(-1)?.slice(1), [FOUND, "captured"]);
    const again = { request: waiting.request, signIn: null };
    assert.equal(await w.refused("ann", retryCaptureRequest, again), "request_standing");
    await w.pass(HOUR);
    assert.deepEqual(
      w.sent.slice(sent).filter(({ address }) => address === SEARCH),
      [],
    );
    const named = await w.done("ann", partsOf, { document: other.document, after: null, limit: 10 });
    assert.deepEqual(
      named.items.map(({ address, why }) => [address, why]),
      [
        [FOUND, "address_cut_back"],
        [LATE, null],
      ],
    );
    w.pages.set(LATE, png("late"));
    await w.pass(HOUR);
    assert.equal(w.whole(other.document)[0]?.partsHeld, 1);
    assert.deepEqual(holds(state, "the+mayor"), []);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is asked for by no run and no act that may be that member's": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(""));
    await captured(w, PAGE);
    w.pages.set(SEARCH, pdf);
    await requested(w, requesting(SEARCH));
    const { signIn: _, ...order } = asking(SEARCH);
    w.stands.browser = "browser-absent";
    const by = {
      directedBy: WATCH,
      look: { kind: "follow", act: WATCH.act },
      formats: null,
      archives: "not_yet",
    } as const;
    value(await captureUnder(w.gathering, await w.as("scheduler"), { ...order, ...by }));
    w.stands.browser = null;
    cutOnly(w, await w.as("ann"), SEARCH, FOUND);
    await w.pass(HOUR);
    assert.deepEqual(
      w.sent.filter(({ address }) => address === SEARCH),
      [],
    );
    const [own] = await all(w, "assistant");
    const [act] = value(requestsUnder(w.gathering, WATCH, null, 10)).items;
    for (const one of [own, act]) assert.deepEqual([one?.state, one?.address], ["withdrawn", FOUND]);
    // The shorter address names another page, which the run asks for anew.
    const anew = await requested(w, requesting(FOUND));
    assert.deepEqual([anew.request === own?.request, anew.state], [false, "waiting"]);
    assert.deepEqual(holds(state, "the+mayor"), []);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a part's address that is cut back while it is asked for is held by nothing after": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="${SEARCH}"><img src="/deep/seal.png"><img src="${LATE}">`));
    w.pages.set("https://city.example.org/deep/seal.png", png("seal"));
    w.pages.set(LATE, waits);
    const ctx = await w.as("ann");
    let isCut = false;
    w.pages.set(SEARCH, {
      type: "image/png",
      get body(): Uint8Array {
        if (!isCut) cutOnly(w, ctx, SEARCH, FOUND);
        isCut = true;
        return png("found").body;
      },
    });
    const { document } = await captured(w, PAGE);
    await w.settle();
    assert.equal(isCut, true);
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ address, why, held }) => [address, why, held !== null]),
      [
        [FOUND, "address_cut_back", false],
        ["https://city.example.org/deep/seal.png", null, true],
        [LATE, null, false],
      ],
    );
    // What is still to be asked for says nothing of it either.
    assert.deepEqual(holds(state, "the+mayor"), []);
    w.pages.set(LATE, png("late"));
    await w.pass(HOUR);
    assert.equal(w.whole(document)[0]?.partsHeld, 2);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
  "a part that a redirect took from an address cut back is still said to have come from where it did": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(PAGE, pageOf(`<img src="${SEARCH}">`));
    w.pages.set(SEARCH, { ...png("moved"), status: 302, headers: { location: SEAL } });
    w.pages.set(SEAL, png("seal"));
    const { document } = await captured(w, PAGE);
    await w.settle();
    const ctx = await w.as("ann");
    cutOnly(w, ctx, SEARCH, FOUND);
    const own = await w.done("ann", fileOnItsOwn, { page: document, part: sha256(png("seal").body), weighing });
    const [receipt] = receiptsOf(w.provenance, ctx, own.capture);
    const [fetched] = value(transportOf(w.capturing, ctx, own.document));
    assert.deepEqual([receipt?.fetch?.retrievedFrom, fetched?.servedFrom], [SEAL, SEAL]);
    assert.deepEqual(holds(state, "the+mayor"), []);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a page that stands at another address too keeps the parts it names there": async (state, env) => {
    const w = await world(state, env);
    const long = "https://records.example.org/found/the+mayor/";
    const both = pageOf(`<img src="near.png"><img src="${LATE}">`);
    for (const address of [long, PAGE]) w.pages.set(address, both);
    w.pages.set(LATE, waits);
    const near = "https://city.example.org/near.png";
    w.pages.set(near, png("near"));
    const page = await captured(w, long);
    await w.settle();
    assert.equal((await w.done("bo", captureAddress, asking(PAGE))).outcome, "already_held");
    await cut(w, "ann", page, FOUND);
    w.pages.set(LATE, png("late"));
    await w.pass(HOUR);
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ address, held }) => [address, held !== null]),
      [
        ["https://records.example.org/found/the+mayor/near.png", false],
        [LATE, true],
        [near, true],
      ],
    );
    assert.deepEqual([w.whole(page.document)[0]?.outstanding, (await all(w, "bo"))[0]?.state], [0, "captured"]);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a page led to from elsewhere, or an archive's, keeps the parts of the address it is of": async (state, env) => {
    const w = await world(state, env);
    const long = "https://records.example.org/found/the+mayor/";
    const led = "https://city.example.org/moved";
    const copy = `https://web.archive.org/web/20200101000000/${PAGE}`;
    const both = pageOf(`<img src="near.png"><img src="${LATE}">`);
    w.pages.set(long, both);
    w.pages.set(led, { ...both, status: 302, headers: { location: long } });
    const headers = {
      "memento-datetime": "Wed, 01 Jan 2020 00:00:00 GMT",
      link: `<${PAGE}>; rel="original"`,
    };
    for (const at of [copy, copy.replace("000000/", "000000id_/")]) w.pages.set(at, { ...both, headers });
    w.pages.set(LATE, waits);
    const page = await captured(w, long);
    await w.settle();
    for (const address of [led, copy])
      assert.equal((await w.done("ann", captureAddress, asking(address))).outcome, "already_held");
    await cut(w, "ann", page, FOUND);
    await w.pass(HOUR);
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ address }) => address),
      ["https://records.example.org/found/the+mayor/near.png", LATE, "https://city.example.org/near.png"],
    );
    assert.deepEqual(
      holds(state, long).filter((row) => !row.includes("near.png")),
      [],
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a public capture of the same address by another member keeps it whole, and brings its parts in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(SEARCH, pageOf(`<img src="${LATE}">`));
    w.pages.set(LATE, waits);
    await w.signIn("records.example.org");
    const signIn = {
      place: { site: "records.example.org", whose: "own" as const },
      secret: "theirs" as never,
      chargeShown: null,
    };
    const page = await captured(w, SEARCH, { signIn });
    await w.pass(60_000);
    const bos = await w.done("bo", captureAddress, asking(SEARCH));
    assert.deepEqual([bos.outcome, "document" in bos && bos.document], ["already_held", page.document]);
    const shortened = await cut(w, "ann", page, FOUND);
    assert.equal(shortened.wholeElsewhere, true);
    const [ours] = await all(w, "bo");
    assert.deepEqual([ours?.address, ours?.state], [SEARCH, "captured"]);
    assert.equal(w.whole(page.document)[0]?.outstanding, 1);
    w.pages.set(LATE, png("late"));
    await w.pass(HOUR);
    assert.deepEqual([w.whole(page.document)[0]?.partsHeld, (await all(w))[0]?.state], [1, "captured"]);
  },

  // canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a member is told of what ended while they weren't there, and everyone of what waits for somebody": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const PLAN = "https://city.example.org/plan.pdf";
    w.pages.set(PLAN, pdf);
    w.pages.set(PAGE, pageOf(`<img src="${SEAL}">`));
    w.pages.set(SEARCH, { ...pdf, status: 403 });
    w.pages.set(LATE, { ...png("late"), stands: "browser-stopped" });
    // An archive with something after its end, which is refused whole.
    const AFTER = "https://city.example.org/all.tar";
    const trailed = joined(tar([{ name: "a.txt", data: bytesOf("a file") }]), new Uint8Array(512).fill(120));
    w.pages.set(AFTER, { type: "application/x-tar", body: trailed });
    const asked = [];
    for (const address of [PLAN, PAGE, SEARCH, LATE, AFTER])
      asked.push((await w.done("ann", askForCapture, later(address))).request);
    assert.deepEqual(await w.items("ann"), []);
    await w.settle();
    await w.pass(HOUR);
    await w.pass(DAY);
    const told = await w.items("ann");
    assert.deepEqual(
      told.map(({ id, summary, detail, door }) => [id.split(":")[1], summary.code, detail.code, door?.length ?? 0]),
      [
        [asked[0], "captured", "captured", 0],
        [asked[1], "captured", "not_whole", 0],
        [asked[2], "brought_nothing", "brought_nothing", 1],
        [asked[3], "stopped_here", "stopped_here", 1],
        [asked[4], "captured", "not_whole", 0],
      ],
    );
    assert.deepEqual(told[0]?.summary.values, { address: PLAN, letter: "B", gap: "no_replayable_archive" });
    assert.deepEqual(told[1]?.detail.values, { address: PAGE, count: 1 });
    assert.deepEqual(await w.items("bo"), []);
    // One taken up again in the member's own call is answered there.
    await w.done("ann", retryCaptureRequest, { request: asked[3] ?? "", signIn: null });
    assert.equal((await w.items("ann")).length, 4);
    w.active.delete("ann");
    await w.pass(HOUR);
    const [waiting, ...rest] = await w.items("cy");
    assert.deepEqual(
      [waiting?.id.split(":")[1], waiting?.summary, rest],
      [asked[3], { code: "asker_left", values: { address: LATE, member: "ann" } }, []],
    );
    await w.done("bo", takeOverCaptureRequest, { request: asked[3] ?? "" });
    assert.deepEqual(await w.items("cy"), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back a page says what it lacks, and its parts once its document is in use": async (state, env) => {
    const old = await world(state, env);
    old.pages.set(PAGE, pageOf(`<img src="${SEAL}"><img src="${LATE}">`));
    old.pages.set(SEAL, png("seal"));
    old.pages.set(LATE, waits);
    const page = await captured(old, PAGE);
    await old.settle();
    const { items: before } = await old.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    const BY = "@civicsmith/slice-restore";
    const copy = takeCopy(kernelStore, state, old.store, BY);
    await state.storage.deleteAll();

    const w = await world(state, env);
    putBack(kernelStore, w.store, BY, copy);
    rebuilt(w.filesRebuild);
    rebuilt(captureRebuild(w.capturing));
    rebuilt(gatheringRebuild(w.gathering));
    w.uses.released = false;
    await w.pass(HOUR);
    const lacks = [{ why: "deferred", count: 1 }];
    const [whole] = w.whole(page.document);
    assert.deepEqual([whole?.partsHeld, whole?.outstanding, whole?.partsNotHeld], [1, 0, lacks]);
    assert.equal(pageParts(w.gathering, page.document), null);
    w.uses.released = true;
    useJudged(w.capturing, [page.document]);
    await w.pass(HOUR);
    const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 10 });
    assert.deepEqual(items, [before[0], { ...before[1], why: "deferred" }]);
    assert.deepEqual(
      w.sent.filter(({ address }) => address === LATE),
      [],
    );
    // A request that meets the page again brings in what it lacks.
    w.pages.set(PAGE, pageOf(`<img src="${SEAL}"><img src="${LATE}">`));
    w.pages.set(LATE, png("late"));
    const again = await w.done("ann", captureAddress, asking(PAGE));
    assert.equal(again.outcome, "already_held");
    await w.settle();
    assert.equal(w.whole(page.document)[0]?.partsHeld, 2);
  },
});
