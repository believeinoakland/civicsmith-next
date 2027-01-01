// A step that asks for plain words, as an exchange does: its message goes out as it was made, and its reply comes back so.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { desk, gateway, only, order, says, world } from "./world.ts";

const MESSAGE = "A member asks:\nWhen does it end?\n\nP1.1 It ends in May.";

export const Cases = casesObject({
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "a message made whole goes out with no word of ours, and whatever comes is given in as it came, nothing too": async (
    state,
  ) => {
    const length = { status: "incomplete", incomplete_details: { reason: "max_output_tokens" } };
    for (const [text, more, cut] of [
      ["", {}, false],
      [" P1.1\n", {}, false],
      ["", length, true],
    ] as const) {
      await state.storage.deleteAll();
      const { ai, heard } = gateway(() => says(text, more));
      const { as, asked } = desk([order({ name: "compose", asked: MESSAGE, soFar: [], tools: [], answer: null })]);
      const w = world(state, { desk: as, ai });
      await w.takeUp();
      await w.run(1);
      // One call: an empty reply is not asked for again here.
      assert.deepEqual(
        heard.map(({ body }) => [body.instructions, body.input]),
        [["TOLD", [{ role: "user", content: [{ type: "input_text", text: MESSAGE }] }]]],
      );
      assert.deepEqual(
        only(asked, "next").map(({ did }) => did),
        [null, { step: "STEP-1", answer: text, cut }],
      );
    }
  },
});
