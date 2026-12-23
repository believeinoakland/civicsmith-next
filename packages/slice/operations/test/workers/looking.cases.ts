// Looks: what one finds, in one step or two; what it writes on the document; and what it flags.
import assert from "node:assert/strict";
import { heldDocument, observationsOf } from "@civicsmith/intake-capture";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkNow,
  type Look,
  looksFor,
  newsAfter,
  plantRequest,
  resumeRequest,
  stopAct,
  takeVersion,
  type Watch,
  watchDocument,
  watches,
} from "../../contract.ts";
import {
  type CallerName,
  DAY,
  HOUR,
  HUSH,
  id,
  MINUTE,
  request,
  SITE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const FIRST = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const SECOND = "The council met on 4 May.\n\nThe fee is 55 dollars, and the parade is off.\n";

export const watchOf = async (
  w: World,
  who: CallerName,
  document: string,
  project: string | null = null,
): Promise<Watch> =>
  (await w.done(who, watchDocument, { document, project, page: "as_served", archiveSave: "declined", until: null }))
    .watch;
export const looks = async (w: World, who: CallerName, act: string): Promise<readonly Look[]> =>
  (await w.done(who, looksFor, { act, after: null, limit: 50 })).items;
const news = (w: World) => newsAfter(w.operating, null, 100).news.map(({ news: what, document }) => [what, document]);
const source = async (w: World, document: string) =>
  (await w.done("ann", heldDocument, { document })).source?.status ?? null;

export const Cases = casesObject({
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  // canon:sygewt — Every look is recorded, including one that found nothing
  "a source that serves the same bytes is unchanged, and the look is kept": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const watch = await watchOf(w, "ann", document);
    assert.equal(watch.against, document);
    assert.equal(watch.running.due, true);
    assert.equal(watch.last, null);
    await w.settle();
    const [look, ...more] = await looks(w, "ann", watch.watch);
    assert.deepEqual(more, []);
    assert.deepEqual(look?.found, { found: "unchanged", by: "same_bytes" });
    assert.deepEqual(
      [look?.as, look?.because, look?.address, look?.movedTo, look?.route, look?.against, look?.document],
      ["ann", "due", MINUTES, null, "publisher", document, document],
    );
    assert.deepEqual([look?.isNew, look?.flagged, look?.rendered], [false, false, false]);
    assert.equal(await source(w, document), "unchanged");
    assert.deepEqual(news(w), []);
  },
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
  "a source that changed is said so once the new copy was checked and read, and flags what cites it once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const watch = await watchOf(w, "ann", document, TIPS);
    await w.settle();
    w.pages.set(MINUTES, { type: "text/plain", body: SECOND });
    const now = await w.done("bo", checkNow, { act: watch.watch });
    assert.equal(now.looks.length, 1);
    assert.equal(now.looks[0]?.found.found, "waiting");
    assert.equal(now.paused, null);
    await w.settle();
    const [look] = await looks(w, "ann", watch.watch);
    assert.ok(look?.found.found === "changed", JSON.stringify(look));
    assert.ok(look.found.judged !== "routine");
    assert.deepEqual(
      [look.as, look.because, look.isNew, look.flagged, look.against],
      ["bo", "member_asked", true, true, document],
    );
    assert.ok(look.document !== null && look.document !== document);
    assert.equal(await source(w, document), "modified");
    assert.deepEqual(news(w), [["changed", look.document]]);

    // It goes on reading as changed, and raises nothing more.
    await w.pass(8 * DAY);
    const [again] = await looks(w, "ann", watch.watch);
    assert.equal(again?.because, "due");
    assert.equal(again?.found.found, "changed");
    assert.deepEqual([again?.flagged, again?.isNew, again?.document], [false, false, look.document]);
    assert.equal(news(w).length, 1);

    // Taken as the version to compare with, it is unchanged from then on.
    await w.done("ann", takeVersion, { act: watch.watch, document: String(look.document) });
    await w.pass(8 * DAY);
    const [then] = await looks(w, "ann", watch.watch);
    assert.deepEqual(then?.found, { found: "unchanged", by: "same_bytes" });
    assert.equal(then?.against, look.document);
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a removal is stated at first, and confirmed and flagged by a look a day later; a look between that finds it starts the wait again":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, FIRST);
      const { watch } = await watchOf(w, "ann", document);
      w.pages.set(MINUTES, { status: 410 });
      await w.settle();
      const [first] = await looks(w, "ann", watch);
      assert.ok(first?.found.found === "removed");
      assert.deepEqual([first.found.status, first.found.confirmed, first.flagged], [410, false, false]);
      assert.equal(await source(w, document), null);

      await w.pass(23 * HOUR);
      await w.done("ann", checkNow, { act: watch });
      const [soon] = await looks(w, "ann", watch);
      assert.ok(soon?.found.found === "removed" && !soon.found.confirmed && soon.found.first === first.found.first);

      w.pages.set(MINUTES, { type: "text/plain", body: FIRST });
      await w.done("ann", checkNow, { act: watch });
      w.pages.set(MINUTES, { status: 404 });
      await w.pass(2 * HOUR);
      await w.done("ann", checkNow, { act: watch });
      const [anew] = await looks(w, "ann", watch);
      assert.ok(anew?.found.found === "removed" && !anew.found.confirmed, "the wait began again");

      await w.pass(25 * HOUR);
      const { looks: made } = await w.done("ann", checkNow, { act: watch });
      const [gone] = made;
      assert.ok(gone?.found.found === "removed" && gone.found.confirmed);
      assert.equal(gone.flagged, true);
      assert.equal(await source(w, document), "removed");
      assert.deepEqual(news(w), [["removed", null]]);
      await w.pass(HOUR);
      const still = await w.done("ann", checkNow, { act: watch });
      assert.equal(still.looks[0]?.flagged, false, "it is flagged once");

      w.pages.set(MINUTES, { type: "text/plain", body: FIRST });
      await w.done("ann", checkNow, { act: watch });
      assert.equal(await source(w, document), "unchanged");
    },
  // canon:m3nb22 — A count is a disclosure
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a project's own confirmation is not written on the document, and no other project is told of the watch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const list = (who: CallerName) =>
      w.done(who, watches, {
        which: "all",
        project: null,
        address: MINUTES,
        document: null,
        after: null,
        limit: 10,
      });
    const before = JSON.stringify(await list("ann"));
    const { watch } = await watchOf(w, "sam", document, HUSH);
    await w.settle();
    assert.equal((await looks(w, "sam", watch))[0]?.found.found, "unchanged");
    assert.equal(JSON.stringify(await list("ann")), before);
    assert.equal(await source(w, document), null);
    for (const [op, args] of [
      [looksFor, { act: watch, after: null, limit: 5 }],
      [checkNow, { act: watch }],
      [takeVersion, { act: watch, document }],
    ] as const)
      assert.equal(await w.refused("ann", op as typeof looksFor, args as never), "act_unknown");
    const own = await watchOf(w, "ann", document, TIPS);
    assert.notEqual(own.watch, watch);
    assert.equal(own.last, null);
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a watch follows its address where it moves, and says where": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const { watch } = await watchOf(w, "ann", document);
    const moved = "https://records.example.net/minutes.txt";
    w.pages.set(moved, { type: "text/plain", body: FIRST });
    w.pages.set(MINUTES, { to: moved });
    await w.settle();
    const [look] = await looks(w, "ann", watch);
    assert.deepEqual([look?.movedTo, look?.found.found, look?.flagged], [moved, "unchanged", false]);
  },
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "a source out of reach is told apart from a refusal; three failures in a row have the archives asked once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const { watch } = await watchOf(w, "ann", document);
    w.pages.set(MINUTES, "down");
    await w.settle();
    const [first] = await looks(w, "ann", watch);
    assert.ok(first?.found.found === "unreachable", JSON.stringify(first));
    assert.equal(first.found.reason, "unreachable");
    // Capture asks again after an hour and after a day, and each is a look.
    await w.pass(26 * HOUR);
    const all = await looks(w, "ann", watch);
    assert.deepEqual(
      all.map(({ found }) => found.found),
      ["unreachable", "unreachable", "unreachable", "unreachable"],
    );
    assert.equal(all[0]?.because, "archive_due");
    assert.ok(
      w.asked.some((address) => address.includes("web.archive.org")),
      JSON.stringify(w.asked),
    );
    const [told] = (
      await w.done("ann", watches, {
        which: "all",
        project: null,
        address: null,
        document,
        after: null,
        limit: 5,
      })
    ).items;
    assert.equal(told?.failing?.times, 4);
    assert.equal(told?.lastReached, null);
    w.pages.set(MINUTES, { status: 403 });
    const { looks: made } = await w.done("ann", checkNow, { act: watch });
    assert.ok(made[0]?.found.found === "refused");
    assert.equal(made[0].found.status, 403);
  },
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a new copy held out of use leaves the look unable to tell, never changed and never unchanged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.pages.set(MINUTES, { type: "text/plain", body: SECOND });
    w.verdicts.set(w.sha256(SECOND), ["Eicar-Signature"]);
    await w.done("ann", checkNow, { act: watch });
    await w.pass(HOUR);
    const [look] = await looks(w, "ann", watch);
    assert.deepEqual(look?.found, { found: "indeterminate", why: "held_from_use" });
    assert.equal(look?.flagged, false);
    assert.deepEqual(news(w), []);
  },
  // canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
  "a page of which only the surroundings moved is unchanged, and says by what": async (state, env) => {
    const w = await world(state, env);
    const address = `${SITE}/2026/05/notice/`;
    // Only of a site whose program is recognized can it be told what of a page is its surroundings.
    const pageWith = (menu: string) =>
      `<html><head><meta name="generator" content="WordPress 6.5" /><title>Notice</title></head><body><nav>${menu}</nav><article><h1>Notice</h1><p>The council will meet on 4 May at six in the evening, in the great hall.</p></article></body></html>`;
    const document = await w.fetched("ann", address, pageWith("Home"), "text/html");
    const { watch } = await watchOf(w, "ann", document);
    w.pages.set(address, { type: "text/html", body: pageWith("Start") });
    await w.settle();
    const [look] = await looks(w, "ann", watch);
    assert.ok(look?.document !== document);
    assert.equal(look?.flagged, false, JSON.stringify(look));
    assert.deepEqual(look?.found, { found: "unchanged", by: "only_surroundings" });
  },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "no act is judged against a document limited away from it: neither set going again nor moved to one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const address = `${SITE}/budget.txt`;
    w.pages.set(address, { type: "text/plain", body: FIRST });
    const { request: name } = await w.done("ann", plantRequest, { fields: request(), project: null });
    await w.settle();
    w.pages.set(address, { type: "text/plain", body: SECOND });
    await w.done("ann", checkNow, { act: name });
    await w.settle();
    const [later] = await looks(w, "ann", name);
    const [document, first] = [String(later?.document), String(later?.against)];
    await w.limit("ann", document, [TIPS]);
    assert.equal(await w.refused("ann", takeVersion, { act: name, document }), "document_limited");
    assert.equal(await w.refused("cy", takeVersion, { act: name, document }), "version_unknown");
    assert.deepEqual(
      (await looks(w, "cy", name)).map(({ found }) => found.found),
      ["first"],
      "the look that names it is left out",
    );
    await w.done("ann", stopAct, { act: name, reason: null });
    await w.limit("ann", first, [TIPS]);
    assert.equal(await w.refused("ann", resumeRequest, { request: name }), "document_limited");
    assert.equal(await w.refused("cy", resumeRequest, { request: name }), "act_unknown");
  },
  "looks are read a page at a time, by a place that counts nothing, and no other place is taken": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, FIRST);
    const { watch } = await watchOf(w, "ann", document);
    for (let n = 0; n < 3; n += 1) {
      await w.pass(MINUTE);
      await w.done("ann", checkNow, { act: watch });
    }
    const all = await looks(w, "ann", watch);
    const one = await w.done("ann", looksFor, { act: watch, after: null, limit: 1 });
    assert.deepEqual(one.items, all.slice(0, 1));
    const rest = await w.done("ann", looksFor, { act: watch, after: one.next, limit: 200 });
    assert.deepEqual(rest.items, all.slice(1));
    assert.equal(rest.next, null);
    assert.equal(await w.refused("ann", looksFor, { act: watch, after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("ann", looksFor, { act: id("WATCH-0"), after: null, limit: 1 }), "act_unknown");
    await w.pass(WEEK);
    assert.ok((await w.done("ann", observationsOf, { document, after: null, limit: 50 })).items.length > 3);
  },
});
