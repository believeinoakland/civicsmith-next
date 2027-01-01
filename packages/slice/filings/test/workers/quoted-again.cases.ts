// A quotation that a letter has more than once, or had before its sentence cited anything: it goes with its document from
// each of these places.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { mark } from "./cited.ts";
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
});
