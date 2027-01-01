// A quotation that a letter has more than once, or had before its sentence cited anything: it goes with its document from
// each of these places, and with each document that has it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { prepare, readAs, revise } from "./saying.ts";
import { opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a quotation goes from the version written before its sentence cited the document, and from a sentence that cites nothing":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const action = await opened(w, office, { tier: "file_freely" });
      const quoted = "No lease was published";
      const quoting = `The minutes say: “${quoted}”, and no more.`;
      const letter = `${quoting} We ask again about “${quoted}”. Call it “strange”.`;
      const { text } = await prepare(w, action, letter);
      await revise(w, text, letter, { marks: [mark(quoting, { cites: [{ determination }] })] });
      const read = async () => [
        (await readAs(w, text, "ann", 1)).words.words,
        (await readAs(w, text, "ann", 2)).words.words,
      ];
      assert.deepEqual(await read(), [letter, letter]);
      assert.deepEqual(w.keeps(RECORD_PACKAGE as never, `“${quoted}`), [], "what a search reads has no quotation");

      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      await w.settle();
      const left = letter.replace(quoted, "{{quoted_a}}").replace(quoted, "{{quoted_b}}");
      assert.deepEqual(await read(), [left, left]);
      assert.deepEqual(w.keeps(FILINGS_PACKAGE, quoted), []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a quotation that a later version finds in a second document goes with that one from the version before too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, determination } = await oneOfEach(w);
    const { document } = await bring(w, "The clerk wrote it down: No lease was published in May.");
    const { asked } = await findingOf(w, { also: [{ document, place: null }] });
    const action = await opened(w, office, { tier: "file_freely" });
    const quoted = "No lease was published";
    const letter = `The minutes say: “${quoted}”, and no more.`;
    const first = [{ determination }];
    const { text } = await prepare(w, action, letter, { marks: [mark(letter, { cites: first })] });
    await revise(w, text, letter, { marks: [mark(letter, { cites: [...first, { finding: asked }] })] });
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.settle();
    const left = letter.replace(quoted, "{{quoted_a}}");
    assert.equal((await readAs(w, text, "ann", 1)).words.words, left);
    assert.equal((await readAs(w, text, "ann", 2)).words.words, left);
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, quoted), []);
  },
});
