// What of a run's web goes, with what, and what stays: one word planted wherever words or addresses stand.
import assert from "node:assert/strict";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE, SECOND } from "@civicsmith/world";
import {
  addressesTried,
  addressStands,
  forgetRunWeb,
  forgetWebOf,
  placesProposed,
  RUN_WEB_PACKAGE,
  type RunAnswer,
  readWebPage,
  searchesOf,
  searchWeb,
  sentByRun,
  showDocument,
  tryAddress,
} from "../../contract.ts";
import { AI, address, RUN, world } from "./world.ts";

const FIRST: RunAnswer = { run: RUN, answer: 1 };
const PLANTED = "https://planted.example.org/minutes/2020.pdf";
const MADE = "https://planted.example.org/minutes/2021.pdf";

type W = ReturnType<typeof world>;
const planted = (w: W) => w.keeps(RUN_WEB_PACKAGE, "planted");
const left = (w: W) => tombstones(w.ownStore, 0, 100).tombstones;
/** A run that read a document, tried its address and one made from it, and searched with both. */
async function ran(w: W) {
  const document = await w.open("A document.");
  w.begin();
  showDocument(w.web, RUN, id(document), [PLANTED]);
  const ctx = await w.as(AI);
  for (const one of [PLANTED, MADE]) assert.ok(tryAddress(w.web, ctx, RUN, address(one), "read").ok);
  sentByRun(w.web, RUN, PLANTED);
  await w.brings(["https://other.example.org/a"], { words: `asks for ${PLANTED}` });
  return document;
}

export const Cases = casesObject({
  // canon:7z23py — Transcripts are internal notes, never in the record
  "the words of a run's searches go with what it was asked, that they were made and what it tried stay": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await ran(w);
    w.end();
    assert.equal(addressesTried(w.web, await w.as("ann"), RUN).length, 1);
    w.within((tx) => forgetRunWeb(w.web, tx, FIRST, null));
    // A call that was told of too late brings its words back to nobody.
    await w.brings(null, { words: "planted late" });
    assert.deepEqual(
      searchesOf(w.web, FIRST).map(({ words, came }) => [words, came]),
      [
        [null, "results_untold"],
        [null, "found"],
      ],
    );
    assert.deepEqual(
      planted(w)
        .map((table) => table.replace(/^.*_/, ""))
        .sort(),
      ["place", "tried"],
    );
    assert.equal(left(w).length, 0, "words that were due to go leave no tombstone");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a run expunged leaves tombstones that tell nothing of it, and only that it searched": async (state, env) => {
    const w = world(state, env);
    await ran(w);
    w.end();
    const left_ = await w.expunging((tx, given) => forgetRunWeb(w.web, tx, { run: RUN, answer: null }, given));
    assert.deepEqual(left_, []);
    assert.deepEqual(planted(w), []);
    assert.deepEqual(new Set(left(w).map(({ table }) => String(table))), new Set(["words", "tried", "place"]));
    assert.ok(!JSON.stringify(left(w)).includes("planted"));
    assert.equal(searchesOf(w.web, FIRST).length, 1);
    assert.equal(w.looked(await w.as("ann")).length, 1);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged takes what it showed, what was made from it and the words of every search of a run that read it":
    async (state, env) => {
      const w = world(state, env);
      const document = await ran(w);
      const other = await w.open("Another document.");
      const SHARED = "https://shared.example.org/minutes/2020.pdf";
      for (const one of [document, other]) showDocument(w.web, RUN, id(one), [SHARED]);
      const ctx = await w.as(AI);
      const made = address("https://shared.example.org/minutes/2021.pdf");
      assert.ok(tryAddress(w.web, ctx, RUN, made, "read").ok);
      await w.expunging((tx, given) => forgetWebOf(w.web, tx, id(document), given, [RUN]));
      assert.deepEqual(planted(w), []);
      assert.equal(addressStands(w.web, ctx, RUN, address(PLANTED))?.is, "composed");
      assert.deepEqual(
        addressesTried(w.web, ctx, RUN).map((one) => one.address),
        [made],
        "what another document showed too stays, by that one",
      );
      // The run goes on: a search that was under way loses its words, and one made afterward keeps them.
      await w.brings([], { words: "planted before" });
      await w.pass(SECOND);
      await w.done(AI, searchWeb, { words: "afterward" });
      assert.deepEqual(
        searchesOf(w.web, FIRST).map(({ words }) => words),
        ["afterward", null, null],
      );
      // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
      const spent = [2022, 2023, 2024, 2025].map((year) =>
        tryAddress(w.web, ctx, RUN, address(`https://shared.example.org/minutes/${year}.pdf`), "read"),
      );
      assert.deepEqual(
        spent.map((one) => one.ok),
        [true, true, true, false],
        "what was tried is never given back",
      );
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "an address tried stays tried though the document it was made from goes, where another shows one it differs from as little":
    async (state, env) => {
      const w = world(state, env);
      const documents = [await w.open("One."), await w.open("Two.")] as const;
      w.begin();
      const minutes = (year: number) => address(`https://city.example.org/minutes/${year}.pdf`);
      for (const [i, one] of documents.entries()) showDocument(w.web, RUN, id(one), [minutes(2010 + i)]);
      const ctx = await w.as(AI);
      const tries = (year: number) => tryAddress(w.web, ctx, RUN, minutes(year), "read").ok;
      for (const year of [2020, 2021, 2022, 2023]) assert.ok(tries(year));
      await w.expunging((tx, given) => forgetWebOf(w.web, tx, id(documents[0]), given, []));
      assert.deepEqual([2020, 2024, 2021, 2025].map(tries), [true, true, true, false]);
      const from = addressesTried(w.web, ctx, RUN).map((one) => [one.address, one.from]);
      assert.deepEqual(
        from,
        [2020, 2024, 2021].map((year) => [minutes(year), minutes(2011)]),
      );
    },

  "an answer expunged takes its own places to look, and leaves those of the run's other answers": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await w.open("A document.");
    for (const answer of [1, 2]) {
      w.begin(answer);
      showDocument(w.web, RUN, id(document), [PLANTED]);
      assert.ok(tryAddress(w.web, await w.as(AI), RUN, address(PLANTED), "read").ok);
    }
    const known = async () => {
      const { known: of } = placesProposed(w.web, "internet");
      const answer = of(await w.as("ann"), [{ kind: "address", address: PLANTED }]);
      return answer.ok && answer.value[0] !== null;
    };
    await w.expunging((tx, given) => forgetRunWeb(w.web, tx, FIRST, given));
    assert.ok(await known());
    await w.expunging((tx, given) => forgetRunWeb(w.web, tx, { run: RUN, answer: 2 }, given));
    assert.ok(!(await known()));
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps only what it covers: a document's addresses go by its own answer, a search's words by their project's, answered to nobody meanwhile":
    async (state, env) => {
      const w = world(state, env);
      const document = await ran(w);
      const expunges = (over: string) =>
        w.expunging((tx, given) => forgetWebOf(w.web, tx, id(document), given, [RUN]), {
          form: "bundle",
          bundle: id(over),
        });
      w.here.hold = MINE;
      assert.deepEqual(await expunges(document), [MINE]);
      assert.equal(addressStands(w.web, await w.as(AI), RUN, address(PLANTED))?.is, "composed");
      assert.deepEqual(
        planted(w).map((table) => table.replace(/^.*_/, "")),
        ["words"],
      );
      assert.equal(searchesOf(w.web, FIRST)[0]?.words, null);
      assert.equal(await expunges(MINE), "hold_in_place");
      w.here.hold = false;
      assert.deepEqual(await expunges(MINE), []);
      assert.deepEqual(planted(w), []);
    },
  "a run expunged under a hold elsewhere goes, each thing by the answer that covers it": async (state, env) => {
    const w = world(state, env);
    const document = await ran(w);
    w.end();
    w.here.hold = "a thing apart";
    const expunges = (over: string) =>
      w.expunging((tx, given) => forgetRunWeb(w.web, tx, { run: RUN, answer: null }, given), {
        form: "bundle",
        bundle: id(over),
      });
    assert.deepEqual(await expunges(MINE), [document]);
    assert.deepEqual(await expunges(document), []);
    assert.deepEqual(planted(w), []);
  },

  "a document purged takes the rows it gave": async (state, env) => {
    const w = world(state, env);
    const document = await ran(w);
    await w.purge(document);
    assert.deepEqual(
      planted(w).map((table) => table.replace(/^.*_/, "")),
      ["words"],
    );
  },

  "what a search or a page brings once the run has ended is dropped unread": async (state, env) => {
    const w = world(state, env);
    await w.calls();
    w.begin();
    await w.brings(["https://page.example.org/a"]);
    w.serves("https://page.example.org/a", "text/html", "<p>Words https://page.example.org/b</p>", w.end);
    assert.equal(await w.refused(AI, readWebPage, { address: "https://page.example.org/a" }), "web_unreached");
    w.begin(2);
    w.searched.meanwhile = w.end;
    w.searched.answer = { status: 200, body: { items: [{ url: "https://late.example.org/a" }] } };
    await w.done(AI, searchWeb, { words: "late https://sent.example.org/a" });
    assert.deepEqual(w.keeps(RUN_WEB_PACKAGE, '"digest"'), []);
    w.begin(3);
    const ctx = await w.as(AI);
    for (const one of ["https://late.example.org/a", "https://page.example.org/b"])
      assert.equal(addressStands(w.web, ctx, RUN, address(one))?.is, "composed");
    assert.deepEqual(
      searchesOf(w.web, { run: RUN, answer: 2 }).map(({ words, came }) => [words, came]),
      [["late https://sent.example.org/a", "found"]],
    );
  },

  "what a search of an earlier answer sent is no sending of the answer now open": async (state, env) => {
    const w = world(state, env);
    const [ownSent, engineSent] = ["https://own.example.org/a", "https://engine.example.org/a"];
    w.begin();
    w.searched.meanwhile = () => w.begin(2);
    await w.done(AI, searchWeb, { words: engineSent });
    await w.brings([], { words: ownSent }, 1);
    await w.brings([ownSent, engineSent], {}, 2);
    const ctx = await w.as(AI);
    for (const one of [ownSent, engineSent]) assert.equal(addressStands(w.web, ctx, RUN, address(one))?.is, "found");
  },
});
