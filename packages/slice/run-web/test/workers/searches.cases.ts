// A run's searches, by an engine and by its AI: what is kept of each, the look it leaves, and which search the run makes
// next.
import assert from "node:assert/strict";
import { chooseSearch, ownBrowserSearch } from "@civicsmith/slice-web-search";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import {
  addressStands,
  carryOwedLooks,
  ownSearches,
  RUN_WEB_LIMITS,
  RUN_WEB_PACKAGE,
  type RunAnswer,
  searchBy,
  searchesOf,
  searchWeb,
} from "../../contract.ts";
import { AI, address, MODEL, RUN, world } from "./world.ts";

const FIRST: RunAnswer = { run: RUN, answer: 1 };
const ITEM = {
  url: "https://city.example.org/towing",
  title: "Towing",
  description: "see https://city.example.org/award",
};
const UNPAID = {
  status: 402,
  body: { success: false, errors: [{ code: "web_search_payment_required", message: "…" }] },
};

export const Cases = casesObject({
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
  "a search is kept with its words, by what made it and how it came out, and leaves a look with none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.begin();
    w.searched.answer = { status: 200, body: { items: [ITEM] } };
    const found = await w.done(AI, searchWeb, { words: "planted  towing contract" });
    assert.deepEqual([found.engine, found.results.length], ["exa", 1]);
    w.searched.answer = { status: 200, body: { items: [] } };
    await w.done(AI, searchWeb, { words: "planted https://city.example.org/unseen" });
    w.searched.answer = UNPAID;
    const refused = await w.ask(AI, searchWeb, { words: "planted" });
    assert.ok(!refused.ok);
    assert.deepEqual([refused.code, refused.facts?.[0]], ["search_no_credit", { name: "engine", value: "exa" }]);
    assert.deepEqual(w.searched.asked[0], "planted towing contract", "it was asked for the words, and nothing else");

    const kept = searchesOf(w.web, FIRST);
    assert.deepEqual(
      kept.map(({ words, came, by, captures, cut, ownBrowser }) => [words, came, by.engine, captures, cut, ownBrowser]),
      [
        ["planted", "no_credit", "exa", true, false, ownBrowserSearch("planted")],
        ["planted https://city.example.org/unseen", "nothing_found", "exa", true, false, null],
        ["planted towing contract", "found", "exa", true, false, null],
      ],
    );
    const ctx = await w.as(AI);
    const stands = (one: string) => addressStands(w.web, ctx, RUN, address(`https://city.example.org/${one}`))?.is;
    assert.deepEqual(["towing", "award", "unseen"].map(stands), ["found", "found", "composed"]);

    const looks = w.looked(await w.as("ann"));
    assert.deepEqual(
      looks.map(({ state }) => state),
      ["partial", "looked_absent", "looked_indeterminate"],
    );
    assert.deepEqual(new Set(kept.map(({ look }) => look)), new Set(looks.map(({ id }) => id)));
    assert.ok(!JSON.stringify(looks).includes("planted"));
    // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
    const travels = RUN_WEB_PACKAGE.tables.filter((table) => table.exportClass !== "never").map(({ name }) => name);
    assert.deepEqual(travels, ["search"]);
    assert.ok(!w.keeps(RUN_WEB_PACKAGE, "planted").some((table) => table.endsWith("_search")));
  },

  "words too long for an engine are refused with their size, and nothing is asked": async (state, env) => {
    const w = world(state, env);
    w.begin();
    const long = await w.ask(AI, searchWeb, { words: "word ".repeat(80) });
    assert.ok(!long.ok);
    assert.deepEqual(
      [long.code, long.facts?.map((fact) => fact.value ?? fact.code)],
      ["words_too_long", [80, 75, "words"]],
    );
    assert.deepEqual([w.searched.asked, searchesOf(w.web, FIRST)], [[], []]);
  },

  "an AI's own searches are kept once for each call, and those told late, or after the end, show nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.begin();
    const tell = (
      call: string,
      results: readonly { address: string; title: string; says: string }[] | null,
      over = {},
    ) =>
      ownSearches(w.web, FIRST, {
        ai: MODEL,
        call,
        at: new Date(w.clock.now()).toISOString() as never,
        searched: [
          { words: "x".repeat(RUN_WEB_LIMITS.search + 1), engine: "not a code", came: "answered", results, ...over },
        ],
      });
    const result = { address: "https://a.example.org/1", title: "", says: "" };
    for (let i = 0; i < 2; i += 1) await tell("one", [result], { words: "asks https://a.example.org/2" });
    await tell("two", null);
    w.end();
    await tell("three", [{ ...result, address: "https://a.example.org/3" }], { words: null });
    const kept = searchesOf(w.web, FIRST);
    assert.deepEqual(
      kept.map(({ by, came, captures, cut, words }) => [by.engine, came, captures, cut, words?.length ?? null]),
      [
        [null, "found", true, false, null],
        [null, "results_untold", false, true, RUN_WEB_LIMITS.search],
        [null, "found", true, false, 28],
      ],
    );
    // canon:arfq6z — What each level's looks record
    assert.deepEqual(
      w.looked(await w.as("ann")).map((look) => [look.state, look.condition]),
      [
        ["partial", null],
        ["looked_indeterminate", "results_untold"],
        ["partial", null],
      ],
    );
  },

  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "after an AI's own search is refused the run goes without, until its member chooses an engine anew": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const next = () => searchBy(w.web, RUN, "results_given");
    w.begin();
    assert.deepEqual([searchBy(w.web, RUN, "none"), next()], ["system", "own"]);
    await w.done("ann", chooseSearch, { engine: "exa" });
    await w.pass(SECOND);
    await w.brings(null, { came: "failed" });
    assert.equal(next(), "own", "one that only failed may be tried again");
    await w.brings(null, { came: "refused" });
    assert.equal(next(), "none", "what was chosen before is no answer to it");
    await w.brings([]);
    assert.deepEqual(
      searchesOf(w.web, FIRST).map(({ came, others }) => [came, others]),
      [
        ["nothing_found", []],
        ["refused", ["exa"]],
        ["unreached", ["exa"]],
      ],
    );
    await w.pass(SECOND);
    await w.done("bo", chooseSearch, { engine: "exa" });
    assert.equal(next(), "none", "another member's choice is not theirs");
    await w.done("ann", chooseSearch, { engine: "exa" });
    assert.equal(next(), "system");
    w.end();
    assert.equal(next(), "none");
    assert.equal(await w.refused(AI, searchWeb, { words: "after the end" }), "run_closed");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look that a stop left is handed over later, once": async (state, env) => {
    const w = world(state, env);
    w.begin();
    await w.ready();
    const { fill } = w.randomness;
    let drawn = 0;
    // The message id is drawn as the search is kept; the program stops as the log draws the look's own.
    w.randomness.fill = (bytes) => {
      drawn += 1;
      if (drawn > 1) throw new Error("stopped");
      fill(bytes);
    };
    await assert.rejects(w.brings([]), /stopped/);
    w.randomness.fill = fill;
    assert.deepEqual(
      searchesOf(w.web, FIRST).map(({ look }) => look),
      [null],
    );
    assert.equal(carryOwedLooks(w.web, 10), 0);
    assert.equal(carryOwedLooks(w.web, 10), 0);
    const looks = w.looked(await w.as("ann"));
    assert.equal(looks.length, 1);
    assert.notEqual(searchesOf(w.web, FIRST)[0]?.look, null);
  },
});
