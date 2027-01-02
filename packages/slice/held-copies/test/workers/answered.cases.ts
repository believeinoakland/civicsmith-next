// What a member answered as they removed something: only a "No" lets it into the team's file, and nothing but that file,
// which is sealed, tells what was answered.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { expungeDocument, flagForRedaction } from "@civicsmith/intake-withholding";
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
  "what was answered no goes in with its file, and what may tell, or nobody answered for, adds nothing to it but a count":
    async (state, env) => {
      const w = world(state, env);
      const open = await capture(w, "https://port.example.gov/minutes", "The board met in May.\n");
      const telling = await capture(w, "https://port.example.gov/agenda", "The night clerk was heard.\n");
      const hold = await placed(w, TIPS);
      // What a place was flagged for can tell who a source is, whatever is answered of the document.
      const why = "It names whoever told us.";
      const removals = [{ place: { at: "page", page: 0 }, class: "confidential_source", reason: why }] as const;
      assert.deepEqual(await w.done("ann", flagForRedaction, { document: open.document, removals }), { flagged: 1 });
      const plain = "The lease was signed in May.";
      const saidNo = await removedBoth(w, { mayTell: false }, open.document, plain);
      const { taking, part } = await downloaded(w, hold);
      const before = await read(part.entries);
      assert.equal(before.files.get(sha256(open.bytes)), "The board met in May.\n");
      assert.ok(before.copies.some(({ row }) => row.words === plain));
      for (const secret of [why, "confidential_source"]) assert.ok(!before.all.includes(secret), secret);
      const counts = before.left[0]?.counts ?? assert.fail("no counts");
      await w.done("ann", stopLockedCopies, { taking });

      const saidYes = await removedBoth(w, { mayTell: true }, telling.document, "The night clerk told me.");
      assert.deepEqual(saidYes, saidNo);
      // What the program cleared by itself.
      answers(w, null);
      await removed(w, { cleared: "The clerk works nights." });
      const after = await read((await downloaded(w, hold)).part.entries);
      // What followed the first document and doesn't name it may have been made from the second too.
      for (const one of after.copies) assert.ok(before.copies.some((each) => isDeepStrictEqual(each, one)));
      assert.ok(after.copies.some(({ row }) => row.words === plain));
      assert.deepEqual(after.files, before.files);
      // The note, the document with its file and all that followed it, and what was cleared. The first document counts
      // already, by the place flagged in it, so what followed it and stays out now adds nothing.
      assert.equal(after.left[0]?.counts?.stayedOut, counts.stayedOut + 3);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a letter that quotes two documents, and a note that names the second, stay out once that one may tell, though it goes last":
    async (state, env) => {
      const w = world(state, env);
      const open = await capture(w, "https://port.example.gov/minutes", "The board met in May.\n");
      const telling = await capture(w, "https://port.example.gov/agenda", "The night clerk was heard.\n");
      const hold = await placed(w, TIPS);
      const note = `It stands beside ${telling.document}.`;
      await removedBoth(w, { mayTell: false }, open.document, note);
      const letter = "You met in May, and heard the night clerk.";
      await removed(w, { letter }, open.document);
      const words = async () => {
        const { taking, part } = await downloaded(w, hold);
        const { copies, files } = await read(part.entries);
        await w.done("ann", stopLockedCopies, { taking });
        assert.ok(files.has(sha256(open.bytes)));
        return copies.flatMap(({ table, row }) => (table === "slice-elsewhere/things" ? [row.words] : []));
      };
      assert.deepEqual(await words(), [note, letter]);

      await removedBoth(w, { mayTell: true }, telling.document, "The night clerk told me.");
      answers(w, { mayTell: false });
      const plain = "The lease was signed in May.";
      await removed(w, { plain });
      assert.deepEqual(await words(), [plain]);
    },
});
