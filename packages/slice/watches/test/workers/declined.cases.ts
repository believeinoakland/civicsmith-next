// What becomes of a part of a limited document that an AI declines to look through.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { limitedLook } from "../../contract.ts";
import { bringLimited, DAY, DUES, TIPS, world } from "./world.ts";

const ASKED = "INQ-2026-bbbbbbbbbbbbbbbb";

export const Cases = casesObject({
  // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
  // canon:7h7gk4 — When the AI can't go on
  "a part that an AI declines is passed over, paid for no second time that week, and never told as looked through":
    async (state, env) => {
      const w = world(state, env);
      w.ai.tested = true;
      const document = await bringLimited(w, TIPS, "A paper.\n", "bo");
      // Six pages, so two askings: of five pages and of one.
      w.ai.texts.set(document, ["one", "two", "three", "four", "five", "six"]);
      w.asked.set(ASKED, { words: "Who was paid?", state: "open", about: [], cites: [], draws: [DUES] });
      w.ai.answers = async ({ questions, units }) =>
        units.includes(0)
          ? { ok: false, code: "declined" as ForeignCode }
          : {
              ok: true,
              value: { model: "an-ai", version: "1", judged: questions.map((question) => ({ question, bears: null })) },
            };
      const nextDay = async () => {
        w.clock.advance(DAY);
        await w.settle();
        return w.ai.askings.splice(0).map(({ units }) => units.length);
      };
      assert.deepEqual(await nextDay(), [5, 1]);
      const look = await w.done("bo", limitedLook, { document });
      assert.deepEqual([look?.read?.whole, look?.bears, look?.not], [false, [], []]);
      // Its week goes by first, as for any question that wasn't judged of every part.
      for (let day = 1; day < 7; day += 1) assert.deepEqual(await nextDay(), []);
      assert.deepEqual(await nextDay(), [5, 1]);
    },
});
