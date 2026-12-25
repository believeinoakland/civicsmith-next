// Named requests: planting one, its addresses tried in order, how it ends, and what is wrong with its fields.
import assert from "node:assert/strict";
import { heldDocument } from "@civicsmith/intake-review";
import { STANDING_LIMITS, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeRequest,
  checkNow,
  checkStanding,
  type NamedRequest,
  namedRequests,
  newsAfter,
  plantRequest,
  resumeRequest,
  takeVersion,
} from "../../contract.ts";
import { looks, plant } from "./acts.ts";
import { DAY, HOUR, HUSH, id, page, request, SITE, TIPS, WEEK, type World, world } from "./support.ts";

const BUDGET = `${SITE}/budget.txt`;
const MIRROR = "https://mirror.example.net/budget.txt";
const TEXT = "The budget of 2027 is 40 million dollars.\n";

const now = async (w: World, name: string): Promise<NamedRequest> =>
  (await w.done("ann", namedRequests, page())).items.find((one) => one.request === name) ??
  assert.fail("the request is not listed");
const faults = async (w: World, of: "request" | "sweep", fields: unknown) =>
  (await w.done("run", checkStanding, { of, fields })).map(({ field, at, fault }) => [field, at, fault]);

export const Cases = casesObject({
  // canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
  // canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
  // canon:39a4cx — Keep named requests and ratified sweeps running
  "a request brings its document in, weighed as asked and vouched for by nobody, and goes on watching where it came from":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
      const weighing = { classification: "analysis", criticality: "crucial" } as const;
      const planted = await plant(w, "bo", { weighing }, TIPS);
      assert.deepEqual([planted.against, planted.behind.member, planted.running.due], [null, "bo", true]);
      assert.equal(w.asked.length, 0, "nothing is fetched by the act");
      assert.equal((await w.done("ann", namedRequests, { ...page(), which: "not_held" as const })).items.length, 1);
      await w.settle();
      const held = await now(w, planted.request);
      const [first] = await looks(w, "ann", planted.request);
      assert.deepEqual(first?.found, { found: "first" });
      assert.deepEqual([first?.isNew, first?.against, first?.document], [true, null, held.against]);
      const document = await w.done("ann", heldDocument, { document: String(held.against) });
      assert.deepEqual([document.state, document.weighing], ["collected", { ...weighing, by: "bo" }]);
      assert.deepEqual((await w.done("ann", namedRequests, { ...page(), which: "not_held" as const })).items, []);
      await w.pass(DAY + HOUR);
      assert.equal((await now(w, planted.request)).last?.found.found, "unchanged");
      assert.equal(newsAfter(w.operating, null, 10).news.length, 1);
    },
  "a request that asks once is asked for daily until its document is held, and then is done": async (state, env) => {
    const w = await world(state, env);
    const { request: name } = await plant(w, "ann", { cadence: "once" });
    await w.pass(DAY + HOUR);
    assert.deepEqual(
      (await looks(w, "ann", name)).map(({ found }) => found.found),
      ["removed", "removed"],
    );
    w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
    await w.pass(DAY);
    const held = await now(w, name);
    assert.ok(!held.running.runs && held.running.why.includes("done"));
    assert.equal(held.running.next, null);
    const made = (await looks(w, "ann", name)).length;
    await w.pass(WEEK);
    assert.equal((await looks(w, "ann", name)).length, made);
    // Its document removed, it has it no more, and is but stopped.
    await w.expunge(held.against ?? assert.fail("the request has no document"));
    const { running } = await now(w, name);
    assert.deepEqual(!running.runs && running.why, ["stopped"]);
  },
  // canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a mirror is asked only once the publisher fails; the publisher's removal is confirmed though the mirror serves":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
      w.pages.set(MIRROR, { type: "text/plain", body: TEXT });
      const { request: name } = await plant(w, "ann", { addresses: [BUDGET, MIRROR] });
      await w.settle();
      assert.ok(!w.asked.includes(MIRROR));
      const { against } = await now(w, name);
      w.pages.set(BUDGET, { status: 404 });
      await w.pass(3 * DAY);
      const made = await looks(w, "ann", name);
      assert.deepEqual(
        made.slice(0, 4).map(({ address, found }) => [address, found.found]),
        [
          [MIRROR, "unchanged"],
          [BUDGET, "removed"],
          [MIRROR, "unchanged"],
          [BUDGET, "removed"],
        ],
      );
      assert.equal(made.filter(({ flagged }) => flagged).length, 1);
      const flagged = made.find(({ flagged }) => flagged);
      assert.ok(flagged?.address === BUDGET && flagged.found.found === "removed" && flagged.found.confirmed);
      assert.equal(flagged.against, against);

      // Another version from the mirror is not compared with the publisher's.
      w.pages.set(MIRROR, { type: "text/plain", body: "Another text of the mirror's own.\n" });
      const { looks: asked } = await w.done("ann", checkNow, { act: name });
      assert.deepEqual(asked.at(-1)?.found, { found: "indeterminate", why: "other_address" });
      assert.equal(asked.at(-1)?.flagged, false);
      const other = String(asked.at(-1)?.document);
      await w.done("ann", takeVersion, { act: name, document: other });
      w.pages.set(MIRROR, { status: 404 });
      await w.pass(3 * DAY);
      const gone = (await looks(w, "ann", name)).filter((look) => look.flagged && look.against === other);
      assert.deepEqual(
        gone.map(({ address }) => address),
        [MIRROR],
      );
    },
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  "a redirect off a request's hosts is not followed, and its target is shown": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(BUDGET, { to: "https://elsewhere.example.net/budget.txt" });
    const { request: name } = await plant(w, "ann");
    await w.settle();
    const [look] = await looks(w, "ann", name);
    assert.deepEqual(look?.found, { found: "not_followed", why: "address_not_covered" });
    assert.equal(look?.movedTo, "https://elsewhere.example.net/budget.txt");
    assert.ok(!w.asked.some((address) => address.includes("elsewhere")));
    w.pages.set(BUDGET, { to: `${SITE}/2027/budget.txt` });
    w.pages.set(`${SITE}/2027/budget.txt`, { type: "text/plain", body: TEXT });
    const { looks: made } = await w.done("ann", checkNow, { act: name });
    assert.deepEqual([made[0]?.found.found, made[0]?.movedTo], ["first", `${SITE}/2027/budget.txt`]);
  },
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  "a request is changed over the version read, stopped, and set going again, by who has joined its project": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
    const planted = await plant(w, "ann", {}, TIPS);
    const { request: name, version } = planted;
    const change = { request: name, version, fields: request({ title: "The city's budget", cadence: "weekly" }) };
    assert.equal(await w.refused("ada", changeRequest, change), "not_joined");
    assert.equal(await w.refused("cy", changeRequest, change), "act_unknown");
    assert.equal(
      await w.refused("bo", changeRequest, { ...change, fields: request({ title: " " }) }),
      "fields_refused",
    );
    const changed = await w.done("bo", changeRequest, change);
    assert.deepEqual([changed.fields.title, changed.behind.member], ["The city's budget", "bo"]);
    assert.equal(await w.refused("bo", changeRequest, change), "act_moved_on");
    assert.equal(await w.refused("ann", resumeRequest, { request: name }), "act_standing");
    await w.done("ann", stopAct, { act: name, reason: null });
    await w.settle();
    assert.equal(w.asked.length, 0);
    assert.equal(await w.refused("ada", resumeRequest, { request: name }), "not_joined");
    const going = await w.done("ann", resumeRequest, { request: name });
    assert.deepEqual([going.behind.member, going.running.due], ["ann", true]);
    await w.settle();
    assert.equal((await now(w, name)).last?.found.found, "first");
    for (const [who, project, code] of [
      ["ann", HUSH, "project_unknown"],
      ["ada", TIPS, "not_joined"],
      ["run", null, "assistant_fenced"],
    ] as const)
      assert.equal(await w.refused(who, plantRequest, { fields: request(), project }), code);
    w.here.idle.add("cy");
    assert.equal(await w.refused("cy", plantRequest, { fields: request(), project: null }), "capability_missing");
    assert.equal(await w.refused("ann", resumeRequest, { request: id("NREQ-2026-aaaaaaaaaaaaaaaa") }), "act_unknown");
    assert.equal(await w.refused("ann", namedRequests, { ...page(), project: HUSH }), "project_unknown");
    assert.equal(await w.refused("ann", namedRequests, { ...page(), after: "no" }), "position_malformed");
  },
  // canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
  "every fault of a request's fields is told, each by its field and place, and nothing is planted": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    assert.deepEqual(await faults(w, "request", request()), []);
    assert.deepEqual(await faults(w, "request", "no"), [["", null, "malformed"]]);
    assert.deepEqual(await faults(w, "request", {}), [
      ["title", null, "malformed"],
      ["description", null, "malformed"],
      ["addresses", null, "malformed"],
      ["weighing", null, "malformed"],
      ["cadence", null, "malformed"],
      ["page", null, "malformed"],
      ["archiveSave", null, "malformed"],
    ]);
    const bad = {
      ...request(),
      title: "Two\nlines",
      description: "x".repeat(STANDING_LIMITS.descriptionChars + 1),
      addresses: [BUDGET, BUDGET.replace("https", "http"), "ftp://city.example.org/a", "https://10.0.0.1/", 7, "no"],
      weighing: { classification: "fact", criticality: "some" },
      cadence: "per_meeting",
      more: true,
    };
    assert.deepEqual(await faults(w, "request", bad), [
      ["more", null, "malformed"],
      ["title", null, "blank_or_lines"],
      ["description", null, "out_of_bounds"],
      ["addresses", 1, "repeated"],
      ["addresses", 2, "address_not_https"],
      ["addresses", 3, "address_not_public"],
      ["addresses", 4, "malformed"],
      ["addresses", 5, "address_malformed"],
      ["weighing.criticality", null, "malformed"],
      ["cadence", null, "malformed"],
    ]);
    const many = Array.from({ length: STANDING_LIMITS.requestAddresses + 1 }, (_, n) => `${SITE}/${n}`);
    assert.deepEqual(await faults(w, "request", request({ addresses: many })), [["addresses", null, "out_of_bounds"]]);
    assert.equal(await w.refused("ann", plantRequest, { fields: bad as never, project: null }), "fields_refused");
    assert.deepEqual((await w.done("ann", namedRequests, page())).items, []);
  },
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  "every fault of a sweep's fields is told": async (state, env) => {
    const w = await world(state, env);
    const bad = {
      title: "",
      scope: [`${SITE}/council`, `${SITE}/council?a=1`, "https://city.example.org/council/"],
      pages: [`${SITE}/council/list`, `${SITE}/councils`],
      terms: ["agenda", "AGENDA", "/(a)\\1/", "/(/", "/a{999}/", "x".repeat(201), "two\nlines"],
      paths: ["https://other.example.org/"],
      formats: ["pdf", "pdf", "wpd", 1],
      cadence: "hourly",
      budget: { perRun: 2, backlog: 1001 },
      archiveSave: "ask",
    };
    assert.deepEqual(await faults(w, "sweep", bad), [
      ["title", null, "blank_or_lines"],
      ["scope", 1, "prefix_has_query"],
      ["pages", 1, "out_of_scope"],
      ["terms", 1, "repeated"],
      ["terms", 2, "term_construct"],
      ["terms", 3, "term_unreadable"],
      ["terms", 4, "term_too_large"],
      ["terms", 5, "out_of_bounds"],
      ["terms", 6, "blank_or_lines"],
      ["paths", 0, "out_of_scope"],
      ["formats", 1, "repeated"],
      ["formats", 2, "format_unknown"],
      ["formats", 3, "malformed"],
      ["cadence", null, "malformed"],
      ["budget.backlog", null, "out_of_bounds"],
      ["budget.perRun", null, "budget_below_pages"],
    ]);
  },
});
