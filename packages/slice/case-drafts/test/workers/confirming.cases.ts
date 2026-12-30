// The two statements that are given anew for each edition, confirmed in the words they have.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish } from "./editions.ts";
import { id, leftOut, MINUTE, says, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
  // canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
  "once a newer edition is published, a write of the same words confirms what was left out and the account of the bias":
    async (state, env) => {
      const w = await world(state, env);
      const about = {
        project: TIPS,
        question: await w.question("Was the lease put to a vote?"),
        papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")],
      };
      const { case: of } = await publish(w, about);
      w.clock.advance(MINUTE);
      const draft = await w.start({ case: of });
      const words = {
        left_out: leftOut("We left out the minutes."),
        acknowledgment: [says("We expected carelessness.", { as: "own_reason" })],
        says: [says("The lease went to no vote.")],
      };
      await w.write(draft, words, "ann");
      const written = w.held(draft).parts;
      // They are from after the newest edition, so the same words change nothing, whoever writes them.
      await w.write(draft, { left_out: words.left_out }, "bo");
      assert.deepEqual(w.held(draft).parts, written);

      w.clock.advance(MINUTE);
      await publish(w, about, of);
      w.clock.advance(MINUTE);
      const { stamps } = await w.write(draft, { left_out: words.left_out, says: words.says }, "bo");
      const { left_out: confirmed, says: same, acknowledgment: old } = w.held(draft).parts;
      assert.deepEqual([confirmed.words, confirmed.by], [written.left_out.words, "bo"]);
      assert.ok(String(confirmed.at) > String(written.left_out.at));
      assert.notEqual(confirmed.stamp, written.left_out.stamp);
      assert.deepEqual(stamps, [
        { part: "left_out", stamp: confirmed.stamp },
        { part: "says", stamp: written.says.stamp },
      ]);
      // No other part is given anew for each edition, and nothing is confirmed by a write of something else.
      assert.deepEqual([same, old], [written.says, written.acknowledgment]);
      assert.equal((await w.shown(draft)).author, "ann");

      await w.write(draft, { acknowledgment: words.acknowledgment }, "ann");
      const { acknowledgment: anew } = w.held(draft).parts;
      assert.deepEqual([anew.words, anew.by, anew.stamp === old.stamp], [old.words, "ann", false]);
      // Once confirmed, the same words change nothing again.
      const now = w.held(draft).parts;
      await w.write(draft, { left_out: words.left_out, acknowledgment: words.acknowledgment }, "ann");
      assert.deepEqual(w.held(draft).parts, now);
    },
});
