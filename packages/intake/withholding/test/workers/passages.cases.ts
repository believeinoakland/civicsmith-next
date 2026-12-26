import assert from "node:assert/strict";
import { documentsSeen, filesArrived, type InformationId } from "@civicsmith/intake-capture";
import { keptFiles } from "@civicsmith/intake-captured-files";
import { finishUpload } from "@civicsmith/intake-gathering";
import { sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { flagOn } from "@civicsmith/kernel-record";
import { type ExpungeGround, parsePackageName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  asItCame,
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  type PassageGoing,
  registerDocumentForgetter,
  removePassage,
} from "../../contract.ts";
import { bytesOf, codeOf, DAY, TIPS, value, type World, world } from "./world.ts";

const TEXTS = value(parsePackageName("@civicsmith/texts-stand-in"));
const SECRET = "the secret line of a lease";
const OTHER = "a line of another paper";
const LETTER = `%PDF-1.7\nTo the clerk: ${SECRET}. And also: ${OTHER}. Yours.\n%%EOF`;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;

const expunge = (w: World, document: string, ground: ExpungeGround) =>
  w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
/** What the document's file says now. */
async function reads(w: World, document: InformationId): Promise<string> {
  const [seen] = documentsSeen(w.captureHold, await w.as("bo"), [document]);
  const capture = seen?.capture ?? assert.fail("no file");
  return new TextDecoder().decode(value(await keptFiles(w.fileHold).read(capture, 0, 10_000)));
}

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  "a passage goes from a letter sent long before, which keeps its id, and then another; what came is told by its digest":
    async (state, env) => {
      const w = await world(state, env, { forgetters: [TEXTS] });
      const forgotten: string[] = [];
      value(
        registerDocumentForgetter(w.withholding, TEXTS, (_tx, named, ground, by) => {
          forgotten.push([named, ground.ground, by].join(" "));
        }),
      );
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.bring("bo", LETTER, { name: "letter.pdf" });
      const cites = await w.citing(letter);
      const came = sha256(bytesOf(LETTER));
      await w.pass(40 * DAY);
      const scheduler = await w.as("scheduler");
      const goes = (words: PassageGoing["words"]) =>
        removePassage(w.withholding, scheduler, { document: letter, words });
      const first = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      assert.equal(codeOf(await goes(first)), "not_expunged");
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter)), null);

      await expunge(w, lease, UNLAWFUL);
      forgotten.length = 0;
      const day = w.now().slice(0, 10);
      assert.deepEqual(value(await goes(first)), { removed: "now", came, elsewhere: [] });
      assert.deepEqual(forgotten, [`${letter} unlawful_to_hold ann`]);
      assert.equal(
        await reads(w, letter),
        `head ${letter} ${came}\n\nTo the clerk: [gone ${day}]. And also: ${OTHER}. Yours.`,
      );
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter)), {
        ...{ came, bytes: LETTER.length, removedOn: [day] },
      });
      assert.equal(value(flagOn(w.readings.record, await w.as("ann"), cites))?.event.source, letter);
      const { files } = filesArrived(w.capturing, null, 200);
      const judged = files.filter((file) => file.document === letter).map((file) => file.capture);
      assert.deepEqual(judged, [sha256(await reads(w, letter))], "the copy is judged as a file is, and nothing else");

      await w.pass(3 * DAY);
      assert.equal(codeOf(await keptFiles(w.fileHold).read(came, 0, 10)), "file_absent");
      await expunge(w, paper, CONFIDENTIAL);
      const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      const later = w.now().slice(0, 10);
      assert.equal(value(await goes(both)).removed, "now");
      const copy = await reads(w, letter);
      assert.ok(copy.endsWith(`To the clerk: [gone ${day}]. And also: [gone ${later}]. Yours.`));
      assert.deepEqual(value(await goes(both)), { removed: "before", came, elsewhere: [] });
      assert.equal(await reads(w, letter), copy);
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter))?.removedOn, [day, later]);

      // The bytes that were sent, shown by somebody and brought in, are told to be this letter's and stay out.
      const again = await w.done("ann", finishUpload, { upload: await w.uploaded("ann", LETTER) });
      assert.equal(again.document, letter);
      assert.equal(await reads(w, letter), copy);
      await w.pass(3 * DAY);
      assert.equal(codeOf(await keptFiles(w.fileHold).read(came, 0, 10)), "file_absent");
      const [seen] = documentsSeen(w.captureHold, await w.as("bo"), [letter]);
      assert.deepEqual([seen?.name, seen?.state, seen?.heldFrom], ["letter.pdf", "collected", null]);

      await expunge(w, letter, UNLAWFUL);
      await w.pass(10 * DAY);
      assert.equal(w.finds(came), 0);
      assert.equal(w.keeps("passage"), 0);
      const anew = await w.done("ann", finishUpload, { upload: await w.uploaded("ann", LETTER) });
      assert.notEqual(anew.document, letter);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a hold on the letter keeps a confidential passage in it until it ends, and lets one of another ground go, told":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.bring("bo", LETTER, { limitedTo: [TIPS] });
      await expunge(w, lease, CONFIDENTIAL);
      await expunge(w, paper, UNLAWFUL);
      const scheduler = await w.as("scheduler");
      const goes = (words: PassageGoing["words"]) =>
        removePassage(w.withholding, scheduler, { document: letter, words });
      const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      for (const [stands, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        w.litigation.stands = stands;
        assert.equal(codeOf(await goes(both)), code);
        assert.equal(await reads(w, letter), LETTER);
      }
      w.litigation.stands = true;
      value(await goes([`To the clerk: ${SECRET}. And also: `, { of: paper }, ". Yours."]));
      assert.ok((await reads(w, letter)).includes(SECRET));
      assert.deepEqual(
        expungedUnderHold(w.withholding, null, 9).expunged.map(({ document, ground, by, hold }) => [
          ...[document, ground, by, hold],
        ]),
        [[letter, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.ok(!documentsGone(w.withholding, null, 9).gone.some(({ document }) => document === letter));
      w.litigation.stands = false;
      value(await goes(both));
      assert.ok(!(await reads(w, letter)).includes(SECRET));

      // Whoever sees the letter learns what came and that a passage went, and nothing of which document it was of.
      const bo = await w.as("bo");
      const seen = documentsSeen(w.captureHold, bo, [letter])[0];
      const receipts = receiptsOf(w.provenance, bo, seen?.capture ?? assert.fail("no file"));
      assert.equal(receipts.length, 1);
      const told = JSON.stringify([seen, receipts, asItCame(w.withholding, bo, letter), await reads(w, letter)]);
      for (const word of [lease, paper, "ann"]) assert.ok(!told.includes(word), word);
      assert.equal(codeOf(asItCame(w.withholding, await w.as("cy"), letter)), "document_unknown");
    },
});
