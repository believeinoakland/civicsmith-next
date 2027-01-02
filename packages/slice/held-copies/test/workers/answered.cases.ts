// What a member answered as they removed something: only a "No" lets it into the team's file, and nothing but that file,
// which is sealed, tells what was answered.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { RemovalSaid } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { stopLockedCopies } from "../../contract.ts";
import { downloaded } from "./own.ts";
import { answers, placed, read, removed, world } from "./world.ts";

/** Has ann remove a note and a document in two commits of one act, with one answer, and lets all that follows it end.
 *  Answers what she was told of the document, but for its id. */
async function removedBoth(w: World, said: RemovalSaid, document: string, note: string) {
  answers(w, said);
  await removed(w, { note });
  const { expunged, ...told } = await w.done("ann", expungeDocument, {
    document,
    ground: { ground: "confidential" },
    reason: "It was given in confidence.",
  });
  assert.equal(expunged, document);
  await w.settle();
  return told;
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was answered no goes in with its file; what may tell, and what nobody answered for, changes nothing of it but the count":
    async (state, env) => {
      const w = world(state, env);
      const open = await capture(w, "https://port.example.gov/minutes", "The board met in May.\n");
      const telling = await capture(w, "https://port.example.gov/agenda", "The night clerk was heard.\n");
      const hold = await placed(w, TIPS);
      const plain = "The lease was signed in May.";
      const saidNo = await removedBoth(w, { mayTell: false }, open.document, plain);
      const { taking, part } = await downloaded(w, hold);
      const before = await read(part.entries);
      assert.equal(before.files.get(sha256(open.bytes)), "The board met in May.\n");
      assert.ok(before.copies.some(({ row }) => row.words === plain));
      const counts = before.left[0]?.counts ?? assert.fail("no counts");
      await w.done("ann", stopLockedCopies, { taking });

      const saidYes = await removedBoth(w, { mayTell: true }, telling.document, "The night clerk told me.");
      assert.deepEqual(saidYes, saidNo);
      // What the program cleared by itself.
      answers(w, null);
      await removed(w, { cleared: "The clerk works nights." });
      const after = await read((await downloaded(w, hold)).part.entries);
      assert.equal(after.all, before.all);
      // The note, the document with its file and all that followed it, and what was cleared.
      assert.deepEqual(after.left, [{ is: "left", files: [], counts: { ...counts, stayedOut: counts.stayedOut + 3 } }]);
    },
});
