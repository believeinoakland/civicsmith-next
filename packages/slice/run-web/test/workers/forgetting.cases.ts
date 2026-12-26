// What of a run's web goes, with what, and what stays: one word planted wherever words or addresses stand.
import assert from "node:assert/strict";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, SECOND } from "@civicsmith/world";
import {
  addressesTried,
  addressStands,
  forgetRunWeb,
  forgetWebOf,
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
  w.brings(["https://other.example.org/a"], { words: `asks for ${PLANTED}` });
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
    w.brings(null, { words: "planted late" });
    assert.deepEqual(
      searchesOf(w.web, FIRST).map(({ words, came }) => [words, came]),
      [
        [null, "found"],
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
    await w.expunging((tx, given) => forgetRunWeb(w.web, tx, { run: RUN, answer: null }, given));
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
      w.brings([], { words: "planted before" });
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
    w.brings(["https://page.example.org/a"]);
    w.serves("https://page.example.org/a", "text/html", "<p>Words https://page.example.org/b</p>", w.end);
    assert.equal(await w.refused(AI, readWebPage, { address: "https://page.example.org/a" }), "web_unreached");
    w.begin(2);
    w.searched.meanwhile = w.end;
    w.searched.answer = { status: 200, body: { items: [{ url: "https://late.example.org/a" }] } };
    await w.done(AI, searchWeb, { words: "late" });
    w.begin(3);
    const ctx = await w.as(AI);
    for (const one of ["https://late.example.org/a", "https://page.example.org/b"])
      assert.equal(addressStands(w.web, ctx, RUN, address(one))?.is, "composed");
    assert.deepEqual(
      searchesOf(w.web, { run: RUN, answer: 2 }).map(({ words, came }) => [words, came]),
      [["late", "found"]],
    );
  },
});
