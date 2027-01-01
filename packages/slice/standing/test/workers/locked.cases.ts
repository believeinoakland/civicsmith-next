// Clearing a question once a judge of locks is registered: one over no project is its member's alone.
import assert from "node:assert/strict";
import { type LockAsked, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { clearStanding, stopStanding } from "../../contract.ts";
import { asks, searchFor } from "./asks.ts";
import { DAY, everyRow, MINUTE, TIPS, value, world } from "./support.ts";

const team = searchFor("marina", { lanes: ["team"] });

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "where it can't be told whether a question bears on a dispute, its member's own waits for them and goes on its day, and a project's is kept unsaid":
    async (state, env) => {
      const w = await world(state, env);
      const alone = await asks(w, { ask: team });
      const over = await asks(w, { ask: team, over: { kind: "project", item: TIPS } });
      const asked: LockAsked[] = [];
      value(
        registerLocks(w.store, async (one) => {
          asked.push(one);
          return "unknown";
        }),
      );
      const isHeld = () => [alone, over].map(({ question }) => everyRow(w).includes(question));
      assert.equal(await w.refused("ann", clearStanding, { question: alone.question }), "hold_unknown");
      assert.deepEqual(await w.done("ann", clearStanding, { question: over.question }), { cleared: true });
      assert.deepEqual(
        asked.map((one) => [one.over, one.own]),
        [
          [{ form: "whole" }, { member: "ann", thing: alone.question }],
          [{ form: "bundle", bundle: TIPS }, null],
        ],
      );
      await w.done("ann", stopStanding, { question: alone.question });
      assert.deepEqual(isHeld(), [true, true]);
      await w.pass(30 * DAY + MINUTE);
      assert.deepEqual(isHeld(), [false, true]);
    },
});
