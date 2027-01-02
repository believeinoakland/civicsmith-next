// What a whole reading costs a document, page by page: words that are no longer there, and not what is newly told of a
// page whose words all stand.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readOf } from "./one.ts";
import { reading } from "./pieces.ts";
import { value } from "./world.ts";

export const Cases = casesObject({
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page newly told to need the PDF worker costs nothing where its words are the same, and does where some are gone":
    async (state, env) => {
      const { begin, whole, end, first } = await readOf(state, env, ["zero", "one two"]);
      const again = (words: string) => {
        const id = value(begin("whole"));
        const ladder = reading(2);
        whole(id, ladder.piece({ 0: { words: ["zero"] }, 1: { words: [words], more: { noPdfWorker: true } } }));
        const { took, reading: now } = value(end(id, ladder.finished()));
        return { took, isNew: now === id, isFirst: now === first };
      };
      assert.deepEqual(again("one"), { took: false, isNew: false, isFirst: true });
      assert.deepEqual(again("one two"), { took: true, isNew: true, isFirst: false });
    },
});
