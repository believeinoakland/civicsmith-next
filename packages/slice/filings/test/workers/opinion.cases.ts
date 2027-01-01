// An opinion in a letter: it goes out in words that say so, nothing is asked of what bears it out, and the member is told
// where it reads as a statement of fact.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { mark } from "./cited.ts";
import { prepare, readAs, refusals, revise } from "./saying.ts";
import { opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  "an opinion goes out as one, once, and is asked about where it reads as a fact, which stops nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const claim = "The Harbour Master signed behind the Selectboard's back.";
    const wish = "We hope that the wharf stays open.";
    const asks = "Who signed it?";
    const letter = (first: string) => `Dear all,\n\n- ${first}\n- ${wish}\n\n${asks}`;
    const marks = (first: string) => [
      mark(`- ${first}`, { as: "opinion" }),
      mark(`- ${wish}`, { as: "opinion" }),
      mark(asks, { as: "question" }),
    ];
    const { text } = await prepare(w, action, letter(claim), { marks: marks(claim) });
    const view = `In our view: ${claim}`;
    const read = async () => {
      const { words, sentences } = await readAs(w, text);
      return [words.words, sentences.slice(1).map((one) => [one.words, one.as, one.faults, one.seems])];
    };
    const expected = [
      letter(view),
      [
        [`- ${view}`, "opinion", [], ["reads_as_fact"]],
        [`- ${wish}`, "opinion", [], []],
        [asks, "question", [], []],
      ],
    ];
    assert.deepEqual(await read(), expected);
    assert.deepEqual(await refusals(w, text), []);
    // Given back as it reads, it says so still and no more than once.
    await revise(w, text, letter(view), { marks: marks(view) });
    assert.deepEqual(await read(), expected);
    // In another language nothing is put in.
    const spanish = "El muelle es feo.";
    const other = await prepare(w, action, spanish, { language: "es", marks: [mark(spanish, { as: "opinion" })] });
    assert.deepEqual([other.words.words, other.sentences[0]?.seems], [spanish, []]);
  },
});
