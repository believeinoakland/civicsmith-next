// What is made of a page once it is in use, and what pages are to each other: their digests, how each looked, where it
// links, the edges between them, what of all that each reader is told, and the making of it in a copy put back.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, HOUR, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  adjacentFrontier,
  type CaptureRequestId,
  captureRebuild,
  classifyLink,
  companionOf,
  digestsOf,
  filesArrived,
  heldDocument,
  type InformationId,
  linkFrontier,
  linksOf,
  linkVerdicts,
  type PageLink,
  registerWatchedReader,
  repeatsOf,
  useJudged,
} from "../../contract.ts";
import { cutPage } from "../../src/companion.ts";
import type { Filing } from "../../src/filing.ts";
import { cutBeside } from "../../src/frontier.ts";
import { intended, putWhole } from "../../src/keep.ts";
import { dropEdgesTo, dropEdgesUnseen, tellLinking } from "../../src/links.ts";
import { insert, remove, update } from "../../src/rows.ts";
import { arrivalRows } from "../../src/sight.ts";
import type { State } from "../../src/state.ts";
import {
  ARRIVAL,
  BESIDE,
  FILE_GIVEN,
  FOLDER,
  LAST_NUMBER,
  LINK,
  PART,
  REQUEST,
  type RequestTable,
  SWEEP,
} from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { filed, served, stated } from "./filed.ts";
import { capturingOf, heldForOf, stateOf, world } from "./world.ts";

const SITE = "https://records.example.gov";
const PAGE = `${SITE}/council/index.html`;
const MINUTES = `${SITE}/council/minutes.pdf`;
const whole = { after: null, limit: 200 } as const;

const pageOf = (body: string) => `<!doctype html><html><head><title>Council</title></head><body>${body}</body></html>`;
const linking = (...addresses: readonly string[]) =>
  pageOf(addresses.map((one) => `<main><a href="${one}">it</a></main>`).join(""));
const digestOf = (text: string) => sha256(bytesOf(text));

const linksFor = async (w: World, who: Who, document: InformationId): Promise<readonly PageLink[]> =>
  (await w.done(who, linksOf, { document, ...whole })).items;
const edgesOf = async (w: World, document: InformationId) =>
  value(readBundle(stateOf(w).given.record, await w.as(SCHEDULER), document)).edges.map((edge) => edge.target);
const write = (state: State, work: (tx: Transaction) => void) =>
  void state.transact(null, (tx) => {
    work(tx);
    return accept(true);
  });

/** Holds a part of a page by hand, as its capture would have left it. */
async function part(
  w: World,
  document: InformationId,
  seq: number,
  address: string,
  kind: "image" | "stylesheet",
  text: string,
) {
  const state = stateOf(w);
  const { digest, bytes } = value(await putWhole(state, bytesOf(text)));
  write(state, (tx) => {
    const how = { reused: false, unprotected: false, signed_in: false, status: 200 } as const;
    insert(tx, PART, { document, seq, address, address_norm: address, kind, capture: digest, bytes, ...how });
    intended(tx, [digest]);
  });
  return digest;
}
/** Files a page or a file as the system fetched it. */
const fetched = (w: World, text: string, address: string, over: Partial<Filing> = {}) =>
  filed(w, "ann", text, { ...served(w, address, "ann"), ...over });
/** Limits a document that is at an address, as one fetched signed in may be. */
async function limitedAt(w: World, text: string, address: string, projects: readonly Id<string>[]) {
  const document = await filed(w, "ann", text, { limitedTo: projects });
  const there = { address, address_norm: address, served_by: "publisher", served_at: at(w.clock.now()) } as const;
  write(stateOf(w), (tx) => update(tx, ARRIVAL, { document }, there));
  return document;
}

/** What a cut does to what was made of a page, and of the pages that link to its address. */
const cutLinks = (tx: Transaction, state: State, document: InformationId, norm: string) => {
  cutPage(tx, state, document);
  tellLinking(tx, state, [norm]);
};

export const Cases = casesObject({
  "a page tells where it links and how it looked once it is in use, and shows no part that isn't": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const capturing = capturingOf(w);
    const text = `<!doctype html><html><head><link rel="stylesheet" href="/a.css"></head><body><nav><a href="/home">Home</a></nav>
      <main><a href="minutes.pdf#p2">Minutes</a><a href="#top">up</a><a href="mailto:a@b.example">mail</a>
      <a href="seal.png">seal</a><img src="seal.png"><img src="gone.png"></main><script src="s.js"></script></body></html>`;
    heldForOf(w).set(digestOf(text), "scan_pending");
    const document = await fetched(w, text, PAGE);
    const style = await part(w, document, 0, `${SITE}/a.css`, "stylesheet", "body{color:red}");
    const seal = await part(w, document, 1, `${SITE}/council/seal.png`, "image", "a seal");
    const minutes = await fetched(w, "the minutes", MINUTES);
    // It ends: what waits for a verdict asks for no wake.
    await w.settle();
    const bo = await w.as("bo");
    assert.equal(await w.refused("bo", linksOf, { document, ...whole }), "document_not_in_use");
    assert.partialDeepStrictEqual(await companionOf(capturing, bo, document), { code: "document_not_in_use" });
    assert.partialDeepStrictEqual(digestsOf(capturing, bo, document), { code: "document_not_in_use" });
    assert.deepEqual(state.rows(sql`SELECT * FROM ${LINK}`), []);

    heldForOf(w).clear();
    assert.equal(await w.refused("bo", linksOf, { document, ...whole }), "not_derived_yet");
    useJudged(capturing, [document]);
    await w.settle();
    const links = await linksFor(w, "bo", document);
    assert.deepEqual(
      links.map(({ written, address, partition, refused, target }) => [written, address, partition, refused, target]),
      [
        ["/home", `${SITE}/home`, "deferred", null, null],
        ["minutes.pdf#p2", MINUTES, "deferred", null, minutes],
        ["#top", PAGE, "inside", null, null],
        ["mailto:a@b.example", null, "refused", "refused_scheme", null],
        ["seal.png", `${SITE}/council/seal.png`, "alongside", null, null],
      ],
    );
    assert.partialDeepStrictEqual(links[0]?.furniture, { furniture: true, basis: "place" });
    assert.partialDeepStrictEqual(links[1]?.furniture, { furniture: null, basis: null });
    const named = await w.done("ann", classifyLink, { document, index: 1, furniture: true, reason: "in every page" });
    assert.partialDeepStrictEqual(named, { furniture: true, basis: "member", by: "ann" });
    assert.deepEqual((await linksFor(w, "bo", document))[1]?.furniture, named);
    assert.equal(await w.refused("ann", linksOf, { document: minutes, ...whole }), "not_a_page");
    const nowhere = { document, index: 9, furniture: true, reason: "x" };
    assert.equal(await w.refused("ann", classifyLink, nowhere), "link_unknown");

    const looked = value(await companionOf(capturing, bo, document));
    assert.equal(looked.of, digestOf(text));
    assert.equal(looked.digest, sha256(looked.html));
    assert.ok(looked.html.includes(`about:capture#${style}`) && looked.html.includes(`about:capture#${seal}`));
    assert.ok(!looked.html.includes("<script"));
    // The missing picture; and once its scan holds it, the seal too, under another digest.
    assert.equal(looked.unavailable, 1);
    heldForOf(w).set(seal, "threat_found");
    const without = value(await companionOf(capturing, bo, document));
    assert.ok(without.unavailable > 1 && !without.html.includes(`about:capture#${seal}`));
    assert.ok(without.html.includes(style));
    assert.equal(without.digest, sha256(without.html));

    // Out of use again, nothing of it is told, and nothing is unmade.
    heldForOf(w).set(digestOf(text), "threat_found");
    useJudged(capturing, [document]);
    await w.settle();
    assert.equal(await w.refused("bo", linksOf, { document, ...whole }), "document_not_in_use");
    assert.equal(value(linkFrontier(capturing).page(bo, null, 10)).items.length, 0);
    assert.equal(state.rows(sql`SELECT * FROM ${LINK}`).length, 5);
  },

  "a verdict says only what its captures show, and nothing of one the reader may not see": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    value(registerWatchedReader(capturingOf(w), (address) => (address.endsWith("watched.pdf") ? true : null)));
    const [steady, turned, seen, hidden] = [
      `${SITE}/steady.pdf`,
      `${SITE}/turned.pdf`,
      `${SITE}/watched.pdf`,
      `${SITE}/hidden.pdf`,
    ] as const;
    const first = await fetched(w, "steady", steady);
    const a = await fetched(w, "version a", turned);
    w.clock.advance(HOUR);
    const b = await fetched(w, "version b", turned);
    const kept = await fetched(w, "watched", seen);
    const secret = await limitedAt(w, "a secret", hidden, [TIPS]);
    w.clock.advance(HOUR);
    const page = await fetched(w, linking(steady, turned, seen, hidden), PAGE);
    const brought = await filed(w, "ann", linking(seen), stated(`${SITE}/brought.html`));
    await w.settle();
    const verdictsOf = async (who: Who, document: InformationId) =>
      (await linksFor(w, who, document)).map((one) => [
        one.target,
        one.verdict?.verdict ?? null,
        one.verdict?.basis ?? null,
      ]);
    assert.deepEqual(await verdictsOf("bo", page), [
      [first, "undetermined", null],
      [b, "undetermined", null],
      [kept, "contemporaneous", "watched"],
      [secret, "undetermined", null],
    ]);
    // When a member's saved page was retrieved nobody knows, so nothing is known of what it pointed at.
    assert.deepEqual(await verdictsOf("bo", brought), [[kept, "undetermined", null]]);
    // From whom the target is kept, nothing is held there and nothing was judged.
    assert.deepEqual((await verdictsOf("cy", page))[3], [null, null, null]);
    assert.deepEqual(await w.done("cy", linkVerdicts, { document: page, index: 3 }), []);
    assert.equal((await w.done("bo", linkVerdicts, { document: page, index: 3 })).length, 1);

    // Seen again after the page: one has the same bytes on either side; the other went from b back to a.
    w.clock.advance(HOUR);
    await fetched(w, "steady", steady);
    await fetched(w, "version a", turned);
    write(state, (tx) => cutLinks(tx, state, a, turned));
    await w.settle();
    const told = await linksFor(w, "bo", page);
    assert.partialDeepStrictEqual(told[1], { target: a, verdict: { verdict: "undetermined" } });
    assert.partialDeepStrictEqual(told[0]?.verdict, { verdict: "contemporaneous", basis: "both_sides" });
    assert.deepEqual(told[0]?.verdict?.rests, [digestOf("steady")]);
    const history = await w.done("bo", linkVerdicts, { document: page, index: 0 });
    assert.deepEqual(
      history.map((one) => one.verdict),
      ["undetermined", "contemporaneous"],
    );

    // One whose address is cut back is no link's target, and its verdicts go with that; a page whose own is has no
    // address to read a relative link against.
    const cut = { address: `${SITE}/`, address_norm: `${SITE}/`, cut: true };
    write(state, (tx) => {
      for (const [document, norm] of [[first, steady] as const, [page, PAGE] as const]) {
        update(tx, ARRIVAL, { document }, cut);
        cutLinks(tx, state, document, norm);
      }
    });
    await w.settle();
    assert.deepEqual((await verdictsOf("bo", page))[0], [null, null, null]);
    assert.deepEqual(await w.done("bo", linkVerdicts, { document: page, index: 0 }), []);
    const { html } = value(await companionOf(capturingOf(w), await w.as("bo"), page));
    assert.ok(html.includes(seen) && !html.includes(PAGE));
  },

  // canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
  "what is held first from after a change that a watch found is told as a later version": async (storage, env) => {
    const w = world(storage, env);
    value(registerWatchedReader(capturingOf(w), () => false));
    const [moved, back] = [`${SITE}/moved.pdf`, `${SITE}/back.pdf`] as const;
    await fetched(w, "as it was", back);
    w.clock.advance(HOUR);
    const page = await fetched(w, linking(moved, back), PAGE);
    w.clock.advance(HOUR);
    const later = await fetched(w, "as it is now", moved);
    await w.settle();
    const told = await linksFor(w, "bo", page);
    assert.partialDeepStrictEqual(told[0], { target: later, verdict: { verdict: "superseded", basis: "watched" } });
    // Of a copy from before the page nothing shows which it was.
    assert.partialDeepStrictEqual(told[1]?.verdict, { verdict: "undetermined", basis: null });
  },

  "a page's links are edges to what is held, whichever came first, and never to what a reader can't see": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const [early, late, shut] = [`${SITE}/early.pdf`, `${SITE}/late.pdf`, `${SITE}/shut.pdf`] as const;
    const before = await fetched(w, "early", early);
    const hidden = await limitedAt(w, "shut", shut, [TIPS]);
    const page = await fetched(w, linking(early, late, shut, PAGE), PAGE);
    const inside = await filed(w, "ann", linking(early, shut, late), { limitedTo: [TIPS] });
    heldForOf(w).set(digestOf("late"), "scan_pending");
    const after = await fetched(w, "late", late);
    await w.settle();
    assert.deepEqual(await edgesOf(w, page), [before]);
    // Those who see a page limited to a project all see what is limited to just that.
    assert.deepEqual(await edgesOf(w, inside), [before, hidden]);
    heldForOf(w).clear();
    useJudged(capturingOf(w), [after]);
    await w.settle();
    assert.deepEqual(await edgesOf(w, page), [before, after]);
    assert.deepEqual(await edgesOf(w, inside), [before, hidden, after]);
    // A later version of the same address adds none.
    await fetched(w, "late, corrected", late);
    await w.settle();
    assert.deepEqual(await edgesOf(w, page), [before, after]);

    const ann = await w.as("ann");
    write(state, (tx) => dropEdgesUnseen(tx, state, ann, inside, [inside]));
    assert.deepEqual(await edgesOf(w, inside), [before, after]);
    write(state, (tx) => dropEdgesTo(tx, state, ann, before));
    assert.deepEqual([await edgesOf(w, page), await edgesOf(w, inside)], [[after], [after]]);

    // One a member brought, saying where it was published, and one fetched signed in are links' targets as any other.
    const [given, behind] = [`${SITE}/given.pdf`, `${SITE}/behind.pdf`] as const;
    const brought = await filed(w, "ann", "given", stated(given));
    const how = served(w, behind, "ann");
    const fetch = { ...(how.observed as never as { fetch: object }).fetch, signedInAs: "member" };
    const place = { site: "records.example.gov", whose: "own" } as const;
    const entered = await fetched(w, "behind", behind, { observed: { ...how.observed, fetch } as never, place });
    const other = await fetched(w, linking(given, behind), `${SITE}/other`);
    await w.settle();
    assert.deepEqual(await edgesOf(w, other), [brought, entered]);
  },

  "a page repeats one that says the same, for whoever may see both and while both may be read": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const form = (token: string, says: string) =>
      pageOf(
        `<form method="post" action="./item.aspx" id="form1"><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${token}" /><input type="hidden" name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="${token}x" /></form><p>${says}</p>`,
      );
    const [one, two, three] = [form("dDwtMTA4", "an item"), form("eEwuNTBC", "an item"), form("fFxvNjBD", "another")];
    const item = `${SITE}/item.aspx?id=1`;
    const first = await fetched(w, one, item);
    const secret = await filed(w, "ann", two, { limitedTo: [TIPS] });
    const again = await fetched(w, two, item);
    const other = await fetched(w, three, item);
    const plain = await fetched(w, pageOf("<p>1</p>"), `${SITE}/plain`);
    const plainer = await fetched(w, pageOf("<p>1</p> "), `${SITE}/plain`);
    await w.settle();
    const made = value(digestsOf(capturing, await w.as("cy"), again));
    assert.equal(made.identity, digestOf(two));
    assert.notEqual(made.rendition, made.identity);
    assert.ok(made.normalized.some(({ count, bytes }) => count > 0 && bytes > 0));
    // A stack that isn't recognized for certain is compared by its bytes alone.
    assert.equal(value(digestsOf(capturing, await w.as("cy"), plain)).method, "bytes");
    const repeated = async (who: Who, document: InformationId) => {
      const { repeats, repeatedBy } = await w.done(who, heldDocument, { document });
      return [repeats, repeatedBy];
    };
    assert.deepEqual(await repeated("bo", again), [first, 0]);
    assert.deepEqual(await repeated("bo", secret), [first, 0]);
    assert.deepEqual(await repeated("bo", other), [null, 0]);
    assert.deepEqual(await repeated("bo", plainer), [null, 0]);
    // The one in confidence is counted only for who sees it.
    assert.deepEqual(await repeated("bo", first), [null, 2]);
    assert.deepEqual(await repeated("cy", first), [null, 1]);
    const start = await w.done("bo", repeatsOf, { document: first, after: null, limit: 1 });
    const rest = await w.done("bo", repeatsOf, { document: first, after: start.next, limit: 1 });
    assert.deepEqual([start.items, rest.items, rest.next], [[again], [secret], null]);
    assert.equal((await w.done("cy", repeatsOf, { document: first, after: null, limit: 1 })).next, null);
    // That two say the same was read in them, so it isn't told while either may not be. The one in confidence has the
    // very bytes of the open one, which not all of that one's readers may be told.
    heldForOf(w).set(digestOf(one), "threat_found");
    assert.deepEqual(await repeated("cy", again), [null, 0]);
    assert.deepEqual(await repeated("bo", again), [null, 0]);
  },

  "the log is told of what lies beyond by what each caller sees, and a folder is asked about once": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const capturing = capturingOf(w);
    const hidden = await filed(w, "ann", linking(`${SITE}/a`, `${SITE}/b`, `${SITE}/c`), { limitedTo: [TIPS] });
    const open = await fetched(w, linking(`${SITE}/b`, "http://records.example.gov/d", `${SITE}/e`), PAGE);
    await fetched(w, "d", `${SITE}/d`);
    await w.settle();
    const links = linkFrontier(capturing);
    const told = async (who: Who, after: string | null, limit: number, from = links) => {
      const { items, next } = value(from.page(await w.as(who), after, limit));
      const said = items.map(({ subject, foundIn, trace }) => [
        subject.kind === "address" ? subject.address : null,
        foundIn,
        trace,
      ]);
      return { said, next };
    };
    const start = await told("cy", null, 2);
    assert.deepEqual(start.said, [
      [`${SITE}/b`, open, "positive_only"],
      [`${SITE}/d`, open, "held"],
    ]);
    assert.deepEqual(await told("cy", start.next, 2), { said: [[`${SITE}/e`, open, "positive_only"]], next: null });
    assert.deepEqual(
      (await told("bo", null, 2)).said.map(([, foundIn]) => foundIn),
      [hidden, hidden],
    );
    const subjects = [`${SITE}/a`, `${SITE}/b`, "HTTP://records.example.gov/d#x"].map(
      (address) => ({ kind: "address", address }) as const,
    );
    const known = { foundIn: open, throughHunch: false };
    assert.deepEqual(value(links.known(await w.as("cy"), [...subjects, { kind: "described", words: "x" }])), [
      null,
      known,
      known,
      null,
    ]);

    // Those were captured under no act that still stands, so their folders are left alone.
    const folders = () => state.rows(sql`SELECT whole, due FROM ${FOLDER} ORDER BY folder`);
    assert.deepEqual(folders(), [
      { whole: 0, due: null },
      { whole: 0, due: null },
    ]);
    const request = "CREQ-2026-aaaaaaaaaaaaaaaa" as CaptureRequestId;
    const beside = `${SITE}/reports/one.pdf`;
    write(state, (tx) =>
      insert(tx, REQUEST as RequestTable, {
        n: 900,
        request,
        address: beside,
        address_norm: beside,
        asked_by: "member",
        member: actor("ann"),
        first_member: actor("ann"),
        asked: at(w.clock.now()),
        page_as: "as_served",
        archive_save: "declined",
        state: "captured",
        step: "parts",
        ended_unattended: false,
        cut: false,
      }),
    );
    const how = served(w, beside, "ann");
    const observed = how.observed as Extract<Filing["observed"], { route: "direct" }>;
    const directedBy = { directed: "act", kind: "request", act: request } as const;
    const one = await filed(w, "ann", "one", {
      ...how,
      observed: { ...observed, fetch: { ...observed.fetch, directedBy } },
    });
    await w.settle();
    // Its act stands, and what keeps the archive from being asked passes: it is asked again later, and not over and over.
    assert.equal(folders()[2]?.whole, 0);
    assert.ok(Date.parse(String(folders()[2]?.due)) > w.clock.now());
    write(state, (tx) => {
      for (const address of [`${SITE}/reports/2.pdf`, `${SITE}/reports/3.pdf`])
        insert(tx, BESIDE, { folder: 3, address, address_norm: address });
    });
    const adjacent = adjacentFrontier(capturing);
    const listed = await told("cy", null, 10, adjacent);
    assert.deepEqual(
      listed.said.map(([address, foundIn]) => [address, foundIn]),
      [
        [`${SITE}/reports/2.pdf`, one],
        [`${SITE}/reports/3.pdf`, one],
      ],
    );
    write(state, (tx) => {
      update(tx, ARRIVAL, { document: one }, { address: `${SITE}/`, address_norm: `${SITE}/`, cut: true });
      cutBeside(tx, state, beside, [one]);
    });
    assert.deepEqual(await told("cy", null, 10, adjacent), { said: [], next: null });
    assert.equal(folders().length, 2);
  },

  "in a copy put back every page is made again, its counts go on, and what can't be made stops nothing": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const capturing = capturingOf(w);
    const text = pageOf(`<a href="${MINUTES}">it</a><img src="seal.png">`);
    const page = await fetched(w, text, PAGE);
    const seal = await part(w, page, 0, `${SITE}/council/seal.png`, "image", "a seal");
    const minutes = await fetched(w, "the minutes", MINUTES);
    const deadly = await fetched(w, linking(`${SITE}/x`), `${SITE}/deadly`);
    // One that ended the worker each time it was read.
    write(state, (tx) => update(tx, SWEEP, { document: deadly, what: "links" }, { tries: 3 }));
    await w.settle();
    assert.equal(await w.refused("bo", linksOf, { document: deadly, ...whole }), "page_unreadable");
    const before = [await linksFor(w, "bo", page), value(await companionOf(capturing, await w.as("bo"), page)).html];
    const files = filesArrived(capturing, null, 100).files.map((one) => one.capture);
    const at = arrivalRows(state, page)[0]?.at ?? assert.fail("the page came by nothing");
    write(state, (tx) => update(tx, PART, { document: page }, { came_with: at }));

    // What a copy carries: neither what is derived, nor the marks, nor the feed.
    write(state, (tx) => {
      for (const document of [page, minutes, deadly]) {
        remove(tx, SWEEP, { document });
        remove(tx, FILE_GIVEN, { document });
      }
      update(tx, LAST_NUMBER, { name: "document" }, { n: 1 });
    });
    const { rebuild } = captureRebuild(capturing);
    for (let round = 0; round < 2; round += 1)
      for (let position = rebuild(null); position !== null; ) position = rebuild(position);
    assert.equal(await w.refused("bo", linksOf, { document: page, ...whole }), "not_derived_yet");
    await w.settle();
    const [links, html] = before as [readonly PageLink[], string];
    const undated = (all: readonly PageLink[]) => all.map(({ furniture: _dated, ...one }) => one);
    assert.deepEqual(undated(await linksFor(w, "bo", page)), undated(links));
    const again = value(await companionOf(capturing, await w.as("bo"), page)).html;
    const unstamped = (one: string) => one.replace(/ at=\S+/, "");
    assert.equal(unstamped(again), unstamped(html));
    assert.ok(again.includes(seal));
    // Its edge stood in its bundle, and isn't written twice.
    assert.deepEqual(await edgesOf(w, page), [minutes]);
    const all = filesArrived(capturing, null, 100).files;
    // A part is told of by the name its address ends in, as when it came.
    assert.partialDeepStrictEqual(
      all.find((one) => one.capture === seal),
      { is: "part", name: "seal.png", at },
    );
    const given = all.map((one) => one.capture);
    assert.deepEqual(new Set(given), new Set([...files, seal]));
    assert.equal(given.length, files.length + 1);
    const later = await fetched(w, "later", `${SITE}/later`);
    assert.partialDeepStrictEqual(await w.done("bo", heldDocument, { document: later }), { document: later });
  },
});
