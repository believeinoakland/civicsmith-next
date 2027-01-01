// Who is told of what rests on an event that was joined into another since: whoever knew it by that id, or saw the one
// event as it was read; and, once a letter of it went, whoever could see the papers by which it was known.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { couldSee } from "../../src/behind.ts";
import { AnalysisState } from "../../src/state.ts";
import { restsSeen } from "../../src/stated.ts";
import { captured, expungeDocument, givesWay, hiddenEvent, later, statedEvent, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "what rests on an event joined into another is seen by whoever knew that event, and what was read since by all who see the one":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const state = AnalysisState.of(w.analysis).serve();
      const [letter, confidence] = [captured(w), captured(w)];
      const hidden = (await hiddenEvent(w, "hearing", "2026-02-10")).id;
      const open = (await statedEvent(w, letter, "hearing", "2026-02-10")).id;
      later(w, 1);
      const before = instantAt(w.clock.now(), "millisecond");
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "They are one hearing." });
      later(w, 1);
      const since = instantAt(w.clock.now(), "millisecond");
      const seen = (at: typeof since) => [ann, bo].map((ctx) => restsSeen(state, ctx, [[[hidden]]], at));
      assert.deepEqual(
        [seen(before), seen(since)],
        [
          [true, false],
          [true, true],
        ],
      );
      await expungeDocument(w, confidence, { ground: "confidential" });
      later(w, 1);
      await givesWay(w, letter, confidence, "a copy");
      later(w, 1);
      const could = (id: string) => [ann, bo].map((ctx) => couldSee(state, ctx, id));
      assert.deepEqual(
        [could(hidden), could(open)],
        [
          [true, false],
          [true, true],
        ],
      );
    },
});
