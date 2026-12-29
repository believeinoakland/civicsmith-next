// What leaves with a document that is expunged, and what a copy put back does.
import assert from "node:assert/strict";
import { arm } from "@civicsmith/kernel-scheduler";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carry,
  markPhoto,
  photoMarks,
  saySoldText,
  soldTextLooked,
  soldTextSaid,
  soldTextWords,
  withdrawMark,
} from "../../contract.ts";
import { authored, photo } from "./images.ts";
import { DAY, DUES, everyRow, id, world } from "./support.ts";

const WORD = "quibblesome";

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document takes its marks and its copies with it, leaving tombstones": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(authored(`It was ${WORD}`, "Ada"));
    const shot = await w.read(await photo(8, 8));
    const area = { box: [0, 0, 2, 2] as const, shows: "staff" as const, reason: WORD };
    const marked = await w.done("ann", markPhoto, { document: shot, areas: [area], lists: false, publicAt: null });
    await w.done("ann", withdrawMark, { mark: marked.marks[0]?.mark ?? "", reason: WORD });
    await w.done("ann", markPhoto, { document: shot, areas: [], lists: false, publicAt: null });
    assert.ok(everyRow(w).includes(WORD));
    const files = w.files.derived().length;
    for (const one of [document, shot]) await w.expunge(one);
    const rows = everyRow(w);
    for (const gone of [WORD, document, shot]) assert.ok(!rows.includes(gone), `${gone} is still held`);
    const left = tombstones(w.start.store, 0, 1000).tombstones.map(({ table }) => String(table));
    for (const table of ["mark", "mark_withdrawn", "copy"])
      assert.ok(left.includes(table), `${table} has a tombstone among ${left}`);
    assert.ok(files > 0);
    await w.pass(DAY);
    assert.deepEqual(w.files.derived(), []);
  },
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the word of a member who looked for sold text stands until another is given, of the file they opened alone, and goes with the document":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(authored("The Board's reply", "Ada"));
      const { capture, word } = await w.done("ann", soldTextSaid, { document, beside: [], lacking: null });
      assert.ok(capture !== null && word === null);
      await w.done("ann", saySoldText, { document, capture, beside: [], lacking: null, says: "whole" });
      await w.pass(1000);
      const { word: later } = await w.done("bo", saySoldText, {
        document,
        capture,
        beside: [],
        lacking: null,
        says: "quoted",
      });
      const { word: read } = await w.done("ann", soldTextSaid, { document, beside: [], lacking: null });
      assert.deepEqual([read, read?.says, read?.ofThisFile], [later, "quoted", true]);
      assert.deepEqual([read?.by, everyRow(w).includes('"says":"whole"')], [(await w.as("bo")).caller, true]);
      const words = async () =>
        soldTextWords(w.renditions, await w.as("scheduler"), [{ documents: [id(document)], lacking: null }]);
      assert.deepEqual(await words(), [read]);
      const other = "0".repeat(64);
      assert.equal(
        await w.refused("ann", saySoldText, { document, capture: other, beside: [], lacking: null, says: "none" }),
        "file_replaced",
      );
      // A word on two files together is of just these two, and of neither by itself.
      const second = await w.read(authored("The Board's second reply", "Ada"));
      const { capture: its } = await w.done("ann", soldTextSaid, { document: second, beside: [], lacking: null });
      const beside = [{ document: second, capture: its ?? assert.fail("no file") }];
      await w.pass(1000);
      const { word: both } = await w.done("ann", saySoldText, {
        document,
        capture,
        beside,
        lacking: null,
        says: "whole",
      });
      const sets = [[id(second), id(document)], [id(document)], [id(second)]].map((documents) => ({
        documents,
        lacking: null,
      }));
      const stand = async () => soldTextWords(w.renditions, await w.as("scheduler"), sets);
      assert.deepEqual([await stand(), both?.says], [[both, read, null], "whole"]);
      // That there is such a word is told of neither to who may not see both.
      const looked = async (who: "ann" | "bo") => soldTextLooked(w.renditions, await w.as(who), id(second));
      assert.deepEqual([await looked("ann"), await looked("bo")], [true, true]);
      await w.limit("ann", document, [DUES]);
      assert.deepEqual([await looked("ann"), await looked("bo")], [true, false]);
      await w.expunge(document);
      assert.deepEqual(
        [await words(), await stand(), everyRow(w).includes(capture)],
        [[null], [null, null, null], false],
      );
      assert.ok(tombstones(w.start.store, 0, 1000).tombstones.some(({ table }) => table === "sold_text_word"));
    },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "in a copy put back the copies are made again": async (state, env) => {
    const w = await world(state, env);
    const shot = await w.read(await photo(8, 8));
    await w.done("ann", markPhoto, { document: shot, areas: [], lists: false, publicAt: null });
    w.forget("copy", "copy_file", "covered", "archive", "reached");
    const ann = await w.as("ann");
    assert.deepEqual(await carry(w.renditions, ann, [id(shot)], () => []), [{ as: "waiting", is: "photo" }]);
    await arm(w.start.scheduler);
    await w.settle();
    assert.equal((await w.done("ann", photoMarks, { document: shot })).copy.is, "made");
  },
});
