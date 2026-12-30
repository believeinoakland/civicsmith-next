// What members did on a question that an AI raised, once the AI's words for it go: the question stays with all of it, and
// without the words. Bo, once blind, may not see all that the AI's run had read; Ann may.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actsHeld,
  actsTold,
  countWork,
  type HeldOpening,
  heldQuestion,
  questionSeen,
  WORDS_REMOVED,
} from "../../contract.ts";
import { asked, code, expunged, holding, onQuestion, wait, write, wrote } from "./support.ts";
import { value, world } from "./world.ts";

const raising = (words: string): Partial<HeldOpening> => ({
  words,
  surfaced: { instances: [], why: "Zanzibar signed the lease." },
});

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a question of an AI's that a member did work on, or that another cites, stays without its words, which are told to nobody more till then":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, bo, system] = [
        await w.as("assistant"),
        await w.as("ann"),
        await w.as("bo"),
        await w.as("scheduler"),
      ];
      const waited = asked(w, ai, raising("Did Zanzibar pay?"));
      const served = asked(w, ai, raising("Who signed for Zanzibar?"));
      const cited = asked(w, ai, raising("Did Zanzibar sign?"));
      const aside = asked(w, ai, raising("Who gained by Zanzibar?"));
      const all = [waited, served, cited, aside];
      wrote(w, ann, waited, "wait_set", { waits: [wait("w1")] });
      value(
        w.act(ann, (tx) => {
          countWork(w.writing, tx, served.id);
          return { ok: true, value: true };
        }),
      );
      const above = asked(w, ann, { words: "Was it lawful?", legs: [onQuestion(cited)] });
      wrote(w, ann, aside, "set_aside", { state: "deferred" }, { said: { reason: "Not Zanzibar." } });

      // Work on a question makes nobody see words that they may not.
      w.blind.add("bo");
      const seen = (who: typeof ann) => all.map(({ id }) => questionSeen(w.held, who, id));
      assert.deepEqual(
        [seen(bo), seen(ann)],
        [
          [false, false, false, false],
          [true, true, true, true],
        ],
      );
      assert.equal(w.read(ann, waited.id).words, "Did Zanzibar pay?");

      const by = { by: "RUN-1", from: instantAt(0, "millisecond") };
      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forget(by, { ground: { ground }, by: ann.caller });
      w.law.hold = true;
      assert.equal(code(await forgotten("confidential")), "hold_in_place");
      assert.equal(w.read(ann, served.id).words, "Who signed for Zanzibar?");
      w.law.hold = false;
      assert.deepEqual(await forgotten("confidential"), { ok: true, value: true });

      // One only set aside goes whole. Of the others nothing is left that anybody may not see.
      assert.deepEqual(
        [seen(bo), seen(ann)],
        [
          [true, true, true, false],
          [true, true, true, false],
        ],
      );
      assert.equal(code(heldQuestion(w.held, system, aside.id)), "question_unknown");
      for (const { id } of [waited, served, cited]) {
        const { words, origin, askedBy } = w.read(bo, id);
        assert.deepEqual([words, origin.from === "machine" && origin.why, askedBy], [WORDS_REMOVED, null, null]);
      }
      assert.equal(w.read(bo, waited.id).waits.length, 1);
      assert.equal(w.read(bo, above.id).live.legs.length, 1);
      assert.deepEqual(holding(state, "Zanzibar"), []);
      assert.deepEqual(await forgotten("confidential"), { ok: true, value: false });
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  "a question whose words went goes on without any through whatever else is done, until a member gives it words":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, bo, system] = [
        await w.as("assistant"),
        await w.as("ann"),
        await w.as("bo"),
        await w.as("scheduler"),
      ];
      const raised = asked(w, ai, raising("Did Zanzibar pay?"));
      wrote(w, ann, raised, "wait_set", { waits: [wait("w1")] });
      const by = { by: "RUN-1", from: instantAt(0, "millisecond") };
      value(await w.forget(by, { ground: { ground: "unlawful_to_hold" }, by: ann.caller }));
      assert.equal(code(write(w, ann, raised, "taken_up")), "question_moved", "she read it as it was");

      const waits = [...w.read(ann, raised.id).waits, wait("w2")];
      assert.equal(wrote(w, ann, w.read(ann, raised.id), "wait_set", { waits }).words, WORDS_REMOVED);
      // What nobody took up is deferred by the system, which may write nothing but the state.
      const deferred = wrote(w, system, w.read(system, raised.id), "set_aside", { state: "deferred" });
      assert.deepEqual([deferred.words, deferred.state], [WORDS_REMOVED, "deferred"]);

      // There are no words there to remove, and those given in their place would be lost.
      const words = [{ at: "words", instead: "Was the lease paid?" }] as const;
      const ground = { ground: "unlawful_to_hold" } as const;
      assert.equal(code(await expunged(w, ann, w.read(ann, raised.id), words, ground)), "nothing_there");

      const taken = wrote(w, bo, w.read(bo, raised.id), "taken_up", { words: "Was it paid?" });
      assert.deepEqual([taken.words, taken.askedBy, taken.state], ["Was it paid?", "bo", "open"]);
      const [line] = actsTold(w.held, ann, actsHeld(w.held, raised.id, null, 1));
      assert.deepEqual([line?.did, line?.words], ["taken_up", WORDS_REMOVED]);
      // From here on nothing of it is an AI's.
      assert.deepEqual(await w.forget(by, { ground: { ground: "unlawful_to_hold" }, by: ann.caller }), {
        ok: true,
        value: false,
      });
      assert.equal(w.read(ann, raised.id).words, "Was it paid?");
    },
});
