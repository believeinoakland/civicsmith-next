// A private note once a judge of locks is registered: it is its author's alone, who says whether it bears on a dispute.
import assert from "node:assert/strict";
import { isLocked, type LockAsked, type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { deleteNote, notes, UNDERSTANDING_PACKAGE, writeNote } from "../../contract.ts";
import { understandingOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a note waits while its author hasn't said whether it bears on a dispute, goes for good or is locked; and today no hold is heeded":
    async (state, env) => {
      const w = world(state, env);
      understandingOf(w);
      const { store } = w.holds(UNDERSTANDING_PACKAGE);
      const write = async (text: string) => (await w.done("dee", writeNote, { text })).note.note;
      const left = async () => (await w.done("dee", notes, { after: null, limit: 10 })).items.map(({ text }) => text);
      w.here.hold = true;
      await w.done("dee", deleteNote, { note: await write("Before.") });

      const asked: LockAsked[] = [];
      let says: LockJudged = "unknown";
      value(
        registerLocks(w.store, async (one) => {
          asked.push(one);
          return says;
        }),
      );
      const [free, kept] = [await write("The clerk left."), await write("The clerk seemed afraid.")];
      assert.equal(await w.refused("dee", deleteNote, { note: free }), "hold_unknown");
      assert.deepEqual(asked, [
        { over: { form: "whole" }, about: [], own: { member: "dee", thing: free }, ground: null },
      ]);
      assert.deepEqual((await left()).sort(), ["The clerk left.", "The clerk seemed afraid."]);
      says = "free";
      await w.done("dee", deleteNote, { note: free });
      assert.equal(isLocked(store, null), false);
      says = "locked";
      await w.done("dee", deleteNote, { note: kept });
      assert.deepEqual([await left(), isLocked(store, null)], [[], true]);
    },
});
