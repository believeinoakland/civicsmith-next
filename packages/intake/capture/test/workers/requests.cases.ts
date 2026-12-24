// The requests to capture as each caller sees them, what may be done to one, the suggestions, and what members are
// told. What the machine writes as it works a request is written here by hand.
import assert from "node:assert/strict";
import { keepBrowser, type MandateReader } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actor,
  aiIn,
  at,
  DAY,
  DUES,
  id,
  MINE,
  project,
  SCHEDULER,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import {
  answerSuggestion,
  askForCapture,
  CAPTURE_PACKAGE,
  type CaptureRequest,
  captureRequests,
  heldSuggestions,
  registerRunReader,
  requestCapture,
  requestsEnded,
  requestsToPause,
  requestsUnder,
  retryCaptureRequest,
  suggestHeldCapture,
  suggestionsAnswered,
  takeOverCaptureRequest,
  wantSuggestions,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { addressOf } from "../../src/address.ts";
import { notCaptured } from "../../src/outcomes.ts";
import { newRequest, requestReaders } from "../../src/requests.ts";
import { update } from "../../src/rows.ts";
import { arrivalRows, requestRow } from "../../src/sight.ts";
import { REQUEST, type RequestRow } from "../../src/tables.ts";
import { holdQuestions, question } from "./questions.ts";
import { bring, capturingOf, outsideOf, stateOf, world } from "./world.ts";

const PAGE = "https://records.example.gov/minutes/12";
const ann = actor("ann");

const ask = (w: World, who: Who, purpose: { question?: Id<string>; project?: Id<string> } = {}, address = PAGE) =>
  w.done(who, askForCapture, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null, ...purpose },
    archiveSave: "declined",
  });
const listed = async (w: World, who: Who, which: "open" | "refused" | "all" = "all") =>
  w.done(who, captureRequests, { which, after: null, limit: 50 });
const idsOf = (items: readonly CaptureRequest[]) => items.map((one) => one.request);
/** Writes what the machine would of a request. */
const comesTo = (w: World, request: string, to: Partial<RequestRow>) =>
  stateOf(w).transact(null, (tx) => ({ ok: true as const, value: update(tx, REQUEST, { request } as never, to) }));
const leaves = (w: World, name: string, active = false) => {
  const member = w.here.members.get(name);
  assert(member !== undefined);
  member.active = active;
};
const itemsOf = (w: World, who: Who) => w.items(who, CAPTURE_PACKAGE);

export const Cases = casesObject({
  "a request is its asker's, and once they have left it is shown by what it was for, until one member takes it over":
    async (storage, env) => {
      const w = world(storage, env);
      holdQuestions(w);
      const state = stateOf(w);
      const shared = await question(w, "ann");
      const matter = await question(w, "ann", [MINE]);
      const plain = await ask(w, "ann");
      assert.partialDeepStrictEqual(plain, {
        address: PAGE,
        askedBy: { by: "member", member: "ann" },
        state: "waiting",
        until: null,
        document: null,
        refusal: null,
        expires: null,
      });
      const tips = await ask(w, "ann", { project: TIPS });
      const hidden = await ask(w, "ann", { project: MINE });
      const half = await ask(w, "ann", { project: MINE, question: shared });

      // What can't be asked for is refused in the call, and what the asker may not name reads as nothing.
      const asked = (address: string, purpose = {}) =>
        w.refused("bo", askForCapture, {
          address,
          page: "as_served",
          weighing: { classification: "fact", criticality: "supporting" },
          purpose: { question: null, project: null, ...purpose },
          archiveSave: "declined",
        });
      assert.equal(await asked("https://localhost/x"), "address_not_public");
      assert.equal(await asked("https://team.example.org/x"), "own_host");
      assert.equal(await asked(PAGE, { project: MINE }), "purpose_unknown");
      assert.equal(await asked(PAGE, { question: plain.request }), "purpose_unknown");
      // A question of a private matter is one its own asker may not name, though they see it.
      const args = { address: PAGE, page: "as_served", archiveSave: "declined" } as const;
      const weighing = { classification: "fact", criticality: "supporting" } as const;
      const private_ = { ...args, weighing, purpose: { question: matter, project: null } };
      assert.equal(await w.refused("ann", askForCapture, private_), "purpose_unknown");

      // Newest first, a page at a time; and nobody else sees one while its asker is here.
      const all = [half, hidden, tips, plain].map((one) => one.request);
      assert.deepEqual(idsOf((await listed(w, "ann", "open")).items), all);
      const first = await w.done("ann", captureRequests, { which: "all", after: null, limit: 3 });
      const rest = await w.done("ann", captureRequests, { which: "all", after: first.next, limit: 3 });
      assert.deepEqual([idsOf(rest.items), rest.next], [[plain.request], null]);
      const amiss = { which: "all", after: hidden.request, limit: 3 } as const;
      assert.equal(await w.refused("bo", captureRequests, amiss), "position_malformed");
      assert.deepEqual(await listed(w, "bo"), { items: [], next: null });
      assert.equal(await w.refused("bo", takeOverCaptureRequest, { request: tips.request }), "request_unknown");

      // One whose document is in and lacks nothing would not pause. Bo is told of the rest as they would be once Ann left.
      const { document } = await bring(w, "the minutes");
      const done = await ask(w, "ann");
      comesTo(w, done.request, { state: "captured", document, until_at: null });
      const capturing = capturingOf(w);
      const would = value(requestsToPause(capturing, await w.as("bo"), ann, null, 50));
      assert.deepEqual(idsOf(would.items), [half.request, tips.request, plain.request]);
      assert.partialDeepStrictEqual(would.items[0], {
        state: "paused",
        purpose: { question: shared, project: null },
      });

      leaves(w, "ann");
      assert.deepEqual(await listed(w, "bo"), would);
      // To Cy, who joined another project, the one for Bo's is not there, and neither is a next page.
      const cy = await w.done("cy", captureRequests, { which: "open", after: null, limit: 2 });
      assert.deepEqual([idsOf(cy.items), cy.next], [[half.request, plain.request], null]);
      const told = await itemsOf(w, "cy");
      assert.deepEqual(
        told.map((one) => [one.subject.id, one.addressed, one.case, one.summary.code]),
        [
          [half.request, "nobody_yet", { kind: "question", id: shared }, "asker_left"],
          [plain.request, "nobody_yet", null, "asker_left"],
        ],
      );
      // One that is not there and one that is withheld answer alike; one that is seen is not another's to stop.
      for (const request of [hidden.request, tips.request, "CREQ-2026-zzzzzzzzzzzzzzzz"])
        for (const op of [withdrawCaptureRequest, takeOverCaptureRequest])
          assert.equal(await w.refused("cy", op, { request }), "request_unknown");
      assert.equal(await w.refused("bo", withdrawCaptureRequest, { request: tips.request }), "request_standing");
      const retry = { request: tips.request, signIn: null };
      assert.equal(await w.refused("bo", retryCaptureRequest, retry), "request_standing");

      // The first to take it over has it, and it presents as them; the second finds nothing to take.
      comesTo(w, tips.request, { state: "working", claim_mark: "a call of Ann's", sign_place: { site: "x" } as never });
      const readers = requestReaders(state);
      const overs = await Promise.all(
        (["bo", "ann"] as const).map(async (who) => readers.mandate(await w.as(who), tips.request)?.member ?? null),
      );
      assert.deepEqual(overs, [null, "ann"]);
      const taken = await w.done("bo", takeOverCaptureRequest, { request: tips.request });
      assert.partialDeepStrictEqual(taken, { askedBy: { by: "member", member: "bo" }, state: "waiting" });
      assert.partialDeepStrictEqual(requestRow(state, tips.request), {
        first_member: "ann",
        claim_mark: null,
        sign_place: null,
      });
      assert.equal(readers.mandate(await w.as(SCHEDULER), tips.request)?.member, "bo");
      assert.equal(await w.refused("cy", takeOverCaptureRequest, { request: tips.request }), "request_unknown");
      assert.equal(await w.refused("bo", takeOverCaptureRequest, { request: tips.request }), "request_standing");
      // Who may see an attempt goes by the project it was made in, and one made in none is the whole team's to see.
      const sees = async (who: Who, one: CaptureRequest) => readers.seen(await w.as(who), one.request);
      assert.deepEqual(
        [await sees("cy", tips), await sees("cy", plain), await sees("bo", hidden)],
        [false, true, false],
      );

      // Ann is back, and what nobody took goes on as hers, at once and by itself.
      leaves(w, "ann", true);
      assert.deepEqual(
        (await listed(w, "ann", "open")).items.map((one) => one.state),
        ["waiting", "waiting", "waiting"],
      );
      assert.deepEqual([idsOf((await listed(w, "bo")).items), await itemsOf(w, "cy")], [[tips.request], []]);
    },

  "a run's request is its own and its member's, and each end of one is told": async (storage, env) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const run = aiIn(TIPS);
    const other = { ai: "ann", over: { kind: "project", item: TIPS }, run: "RUN-2" } as const;
    const asked = { address: PAGE, page: "as_served", signIn: null } as const;
    assert.equal(await w.refused(run, requestCapture, asked), "act_not_in_force");
    const directs: MandateReader = () => ({
      member: ann,
      covers: (address) => address.includes("records.example.gov"),
      finishes: false,
      directsLogin: () => false,
    });
    const { fetching, mandates } = outsideOf(w);
    mandates.set("run", directs);
    // The run presents as Ann, whose browser was read as she acted.
    keepBrowser(fetching, await w.as("ann"));
    assert.equal(
      await w.refused(run, requestCapture, { ...asked, address: "https://other.example.gov/" }),
      "address_not_covered",
    );
    const made = await w.done(run, requestCapture, asked);
    assert.partialDeepStrictEqual(made, {
      askedBy: { by: "run", run: "RUN-1" },
      purpose: { question: null, project: TIPS },
      state: "waiting",
      expires: at(w.clock.now() + DAY),
    });
    // The same address is the same request, http and https alike; and another run sees nothing of it.
    assert.deepEqual(await w.done(run, requestCapture, { ...asked, address: PAGE.replace("https", "http") }), made);
    assert.deepEqual(idsOf((await listed(w, run)).items), [made.request]);
    assert.deepEqual((await listed(w, other)).items, []);

    // No member sees it until the run's own package says whose it is, and then only one it tells.
    assert.deepEqual((await listed(w, "ann")).items, []);
    value(registerRunReader(capturing, (ctx) => (ctx.caller === "cy" ? null : { member: ann as Actor })));
    assert.partialDeepStrictEqual((await listed(w, "bo")).items, [
      { request: made.request, purpose: { project: TIPS } },
    ]);
    assert.deepEqual((await listed(w, "cy")).items, []);
    assert.equal(await w.refused("bo", withdrawCaptureRequest, { request: made.request }), "request_standing");
    assert.equal(await w.refused("cy", withdrawCaptureRequest, { request: made.request }), "request_unknown");

    // Another package's act has its own list, whole, which no member reads here.
    const state = stateOf(w);
    const act = { directed: "act", kind: "sweep", act: id("SWEEP-1") } as const;
    const under = state.transact(null, (tx) => ({
      ok: true as const,
      value: newRequest(tx, state, value(addressOf(PAGE)), {
        asked_by: "act",
        act_kind: act.kind,
        act: act.act,
        asked: at(w.clock.now()),
        page_as: "as_served",
        project: MINE,
        archive_save: "team_setting",
        state: "waiting",
        step: "fetch",
        ended_unattended: false,
        cut: false,
      }),
    })).value;
    comesTo(w, under.request, { refusal: "member_gone" });
    const swept = value(requestsUnder(capturing, act, null, 10));
    assert.partialDeepStrictEqual(swept.items, [
      { askedBy: { by: "act", act }, purpose: { project: MINE }, state: "paused" },
    ]);
    assert.deepEqual(idsOf((await listed(w, "ann")).items), [made.request]);

    // The feed gives each end by its number. One that has gone on since its end is still told as it ended.
    const { document } = await bring(w, "the minutes");
    comesTo(w, under.request, { state: "captured", refusal: null, document, end_n: 1 as never });
    comesTo(w, made.request, { state: "refused", refusal: "address_not_covered", end_n: 2 as never, end_was: null });
    const ends = requestsEnded(capturing, null, 10);
    assert.partialDeepStrictEqual(ends.ended, [
      { request: under.request, state: "captured", document },
      { request: made.request, state: "refused", document: null },
    ]);
    assert.deepEqual(requestsEnded(capturing, ends.next, 10), { ended: [], next: ends.next });
    comesTo(w, made.request, { state: "working", end_was: "refused" });
    assert.deepEqual(requestsEnded(capturing, null, 10), ends);
    assert.equal((await w.done(run, requestCapture, asked)).refusal, null);
    // Its run's member stops it, and the end it comes to now is told in place of the first.
    assert.equal((await w.done("ann", withdrawCaptureRequest, { request: made.request })).state, "withdrawn");
    const again = requestsEnded(capturing, null, 10).ended.filter((one) => one.request === made.request);
    assert.deepEqual(
      again.map((one) => one.state),
      ["withdrawn"],
    );
    const ended = { request: made.request };
    assert.equal(await w.refused("ann", withdrawCaptureRequest, ended), "request_standing");
  },

  "a member is told once of a request that ended while they were away": async (storage, env) => {
    const w = world(storage, env);
    await bring(w, "the minutes");
    const { document } = await bring(w, "the minutes");
    const arrived = arrivalRows(stateOf(w), document).at(-1)?.at ?? assert.fail("no arrival");
    const captured = await ask(w, "ann", { project: DUES });
    const refused = await ask(w, "ann");
    const inCall = await ask(w, "ann");
    const now = at(w.clock.now());
    const failed = notCaptured("source_refused", { reason: "not_found", status: 404 });
    comesTo(w, captured.request, { state: "captured", document, arrived, ended_unattended: true, ended_at: now });
    comesTo(w, refused.request, { state: "refused", refusal: failed, ended_unattended: true, ended_at: now });
    comesTo(w, inCall.request, { state: "refused", refusal: failed, ended_at: now });

    const items = await itemsOf(w, "ann");
    assert.partialDeepStrictEqual(
      items.map(({ subject, summary }) => ({ request: subject.id, summary })),
      [
        {
          request: refused.request,
          summary: { code: "brought_nothing", values: { why: "source_refused", status: 404 } },
        },
        // The document was held already as what she asked for came.
        {
          request: captured.request,
          summary: { code: "already_held", values: { letter: "B", gap: "no_replayable_archive" } },
        },
      ],
    );
    assert.deepEqual(await itemsOf(w, "bo"), []);

    // Tried again, it is no news until it ends again.
    const again = await w.done("ann", retryCaptureRequest, { request: refused.request, signIn: null });
    assert.partialDeepStrictEqual(again, { state: "waiting", refusal: null });
    assert.deepEqual(
      (await itemsOf(w, "ann")).map((one) => one.subject.id),
      [captured.request],
    );
    // One that waits, one that needs a login and is given none, and one whose address was cut back don't fit a retry.
    const retry = { request: refused.request, signIn: null };
    assert.equal(await w.refused("ann", retryCaptureRequest, retry), "request_standing");
    comesTo(w, refused.request, { state: "needs_login" });
    assert.equal(await w.refused("ann", retryCaptureRequest, retry), "request_standing");
    comesTo(w, refused.request, { state: "refused", cut: true });
    assert.equal(await w.refused("ann", retryCaptureRequest, retry), "request_standing");
  },

  "a suggestion is seen where the question is, dismissed for good, and counted by no name": async (storage, env) => {
    const w = world(storage, env, {
      projects: { [TIPS]: project(["ann"], ["bo"], { hidden: true }), [DUES]: project(["ann"], ["cy"]) },
    });
    holdQuestions(w);
    const { document } = await bring(w, "the minutes");
    const asked = await question(w, "ann");
    const matter = await question(w, "ann", [DUES]);
    const inTips = aiIn(TIPS);
    const onQuestion = { ai: "cy", over: { kind: "question", item: asked } } as const;
    const given = { document, question: asked, reason: "The minutes name the vote.", connects: ["the vote"] };
    const read = (who: Who) => w.done(who, heldSuggestions, { question: asked });

    assert.equal(await w.refused(aiIn(DUES), suggestHeldCapture, { ...given, question: matter }), "purpose_unknown");
    assert.equal(await w.refused(onQuestion, suggestHeldCapture, { ...given, reason: " " }), "words_malformed");
    assert.equal(await w.refused("cy", heldSuggestions, { question: document }), "purpose_unknown");

    // A hidden project's run suggests, and who doesn't see the project isn't told, nor may answer it.
    const theirs = await w.done(inTips, suggestHeldCapture, given);
    assert.deepEqual([await read("bo"), await read("cy")], [[theirs], []]);
    const answer = { suggestion: theirs.suggestion, taken: true };
    assert.equal(await w.refused("cy", answerSuggestion, answer), "suggestion_unknown");
    assert.deepEqual(await w.done(inTips, suggestHeldCapture, given), theirs);

    // Dismissed, it comes back only for something new; taken up, it is answered as it was.
    const open = await w.done(onQuestion, suggestHeldCapture, given);
    await w.done("cy", answerSuggestion, { suggestion: open.suggestion, taken: false });
    assert.equal(
      await w.refused("cy", answerSuggestion, { suggestion: open.suggestion, taken: true }),
      "suggestion_unknown",
    );
    assert.equal(await w.refused(onQuestion, suggestHeldCapture, given), "suggestion_dismissed");
    const more = { ...given, connects: ["the vote", "the clerk"] };
    const fresh = await w.done(onQuestion, suggestHeldCapture, more);
    assert.deepEqual(await read("cy"), [fresh]);
    await w.done("cy", answerSuggestion, { suggestion: fresh.suggestion, taken: true });
    assert.deepEqual(await w.done(onQuestion, suggestHeldCapture, more), fresh);
    assert.deepEqual(suggestionsAnswered(capturingOf(w)), { taken: 1, dismissed: 1 });

    // Turned off for oneself alone.
    await w.done("bo", wantSuggestions, { wanted: false });
    assert.deepEqual([await read("bo"), await read("ann")], [[], [theirs]]);
    await w.done("bo", wantSuggestions, { wanted: true });
    assert.deepEqual(await read("bo"), [theirs]);
  },
});
