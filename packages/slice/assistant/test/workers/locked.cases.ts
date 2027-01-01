// Removing a run's words once a judge of locks is registered: of a run over no project they are its member's alone.
import assert from "node:assert/strict";
import { isLocked, type LockAsked, type LockJudged, registerLocks, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { ASSISTANT_PACKAGE, expungeFromAssistant, stopRun } from "../../contract.ts";
import { runIn } from "../../src/state.ts";
import { RUN } from "../../src/tables.ts";
import { driver } from "./driver.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the words of a run over no project are asked of as its member's alone, and those of a shared one or one over a project aren't":
    async (state, env) => {
      const { w, own, begin } = driver(state, env);
      await w.ready();
      const [alone, over] = [await begin({ over: { kind: "record", item: null } }), await begin()];
      // One that looks further into a question is shared with whoever sees that.
      const question = await opened(w, "Was the audit paid?");
      const shared = await begin({ over: { kind: "question", item: question } });
      own.transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${RUN} SET opened_by = 'pursue' WHERE run = ${shared}`);
        return { ok: true, value: true };
      });
      const asked: LockAsked[] = [];
      let says: LockJudged = "unknown";
      value(
        registerLocks(w.store, async (one) => {
          asked.push(one);
          return says;
        }),
      );
      const removing = (run: string) =>
        ({ what: { run }, ground: { ground: "confidential" }, reason: "It names a source." }) as const;
      assert.equal(await w.refused("ann", expungeFromAssistant, removing(alone)), "hold_unknown");
      says = "free";
      await w.done("ann", expungeFromAssistant, removing(alone));
      assert.ok(asked.every(({ own }) => own?.member === "ann" && own.thing === alone));
      asked.length = 0;
      says = "locked";
      await w.done("ann", expungeFromAssistant, removing(over));
      await w.done("ann", expungeFromAssistant, removing(shared));
      assert.ok(asked.length > 0 && asked.every(({ own }) => own === null));
      assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "What was paid for the audit?"), []);
    },

  // canon:7z23py — Transcripts are internal notes, never in the record
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was said in a member's own run goes a day after its end, and leaves a locked copy where they were told of a dispute":
    async (state, env) => {
      const { w, own, begin } = driver(state, env);
      await w.ready();
      const over = { over: { kind: "record", item: null } } as const;
      const GATE = "Who mended the gate?";
      const gate = { is: "ask", words: GATE, before: [] } as const;
      const [untold, told] = [await begin({ ...over, asked: gate }, "bo"), await begin(over)];
      // As `slice/litigation-holds` judges while a hold stands of which ann alone was told.
      value(
        registerLocks(w.store, async (asked) =>
          asked.own === null ? "locked" : asked.own.member === "ann" ? "unknown" : "free",
        ),
      );
      const isHeld = () =>
        [GATE, "What was paid for the audit?"].map((said) => w.keeps(ASSISTANT_PACKAGE, said).length > 0);
      await w.done("bo", stopRun, { run: untold });
      await w.pass(DAY);
      assert.deepEqual([isHeld(), isLocked(own.given.store, null)], [[false, true], false]);
      await w.done("ann", stopRun, { run: told });
      await w.pass(DAY);
      assert.deepEqual([isHeld(), isLocked(own.given.store, null)], [[false, false], true]);
    },
});
