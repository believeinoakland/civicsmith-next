// What a copy goes through, from what it is asked for by to its end, as the table of the contract has it.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carriageLapsed,
  coverDocument,
  howItTravels,
  markPhoto,
  photoMarks,
  printedDetails,
  readCopy,
  type ToCover,
  tellsCovered,
  withdrawMark,
} from "../../contract.ts";
import { authored, gif, latin, photo } from "./images.ts";
import { container } from "./made.ts";
import { at, DAY, id, MINUTE, sha256Of, value, type World, world } from "./support.ts";

const travels = (w: World, document: string) => w.done("ann", howItTravels, { document });
const read = async (w: World, document: string, copy: Sha256Hex): Promise<string> => {
  const got = await readCopy(w.renditions, await w.as("ann"), id(document), copy, { offset: 0, length: 1_000_000 });
  return got.ok ? latin(got.value.bytes) : got.code;
};
const isLapsed = (w: World, document: string, copy: Sha256Hex | null): boolean =>
  carriageLapsed(w.renditions, [{ document: id(document), copy, container: null }], at(w.clock.now())).length > 0;
/** Lifts every hold that stands on a file. */
async function release(w: World): Promise<void> {
  w.verdicts.clear();
  for (const { hold } of (await w.done("ann", standingHolds, { after: null, limit: 5 })).items)
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold, reason: "a false alarm" } as never);
  await w.settle();
}
const places = async (w: World, document: string): Promise<readonly ToCover[]> =>
  value(await printedDetails(w.renditions, await w.as("ann"), id(document))).details.flatMap(({ what, stands }) =>
    stands.flatMap((stand) => stand.places.map((place) => ({ what, place }))),
  );
const cover = async (w: World, document: string, asked: readonly ToCover[]): Promise<Sha256Hex> =>
  value(await coverDocument(w.renditions, await w.as("ann"), id(document), asked)).digest;

export const Cases = casesObject({
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a copy is asked for, made, lapses, is kept from use, and goes, by what becomes of its document and its marks":
    async (state, env) => {
      const w = await world(state, env);
      const bytes = authored("The lease ends in May", "Ada Marsh");
      w.files.down = true;
      const document = await w.read(bytes);
      const waiting = await travels(w, document);
      assert.ok(waiting.as === "waiting" && waiting.is === "member_document");
      w.files.down = false;
      await w.pass(3 * MINUTE);
      const made = await travels(w, document);
      if (made.as !== "cleaned_copy") throw new Error(JSON.stringify(made));
      assert.equal(isLapsed(w, document, made.copy), false);
      await w.hold(sha256Of(bytes));
      assert.equal((await travels(w, document)).as, "held");
      assert.equal(await read(w, document, made.copy), "document_not_in_use");
      assert.equal(isLapsed(w, document, made.copy), true);
      await release(w);
      assert.deepEqual(await travels(w, document), made);
      // Fetched from its public source, it travels whole, and the copy stands no more.
      await w.fetched("ann", "lease.docx", bytes, "application/octet-stream");
      assert.equal((await travels(w, document)).as, "whole");
      assert.equal(await read(w, document, made.copy), "copy_unknown");
      assert.equal(isLapsed(w, document, made.copy), true);

      const shot = await w.read(await photo(12, 12));
      const mark = (of: string, box: readonly [number, number, number, number]) =>
        w.done("ann", markPhoto, {
          document: of,
          areas: [{ box, shows: "person", reason: null }],
          lists: false,
          publicAt: null,
        });
      const first = await mark(shot, [0, 0, 4, 4]);
      const second = await mark(shot, [6, 6, 9, 9]);
      if (first.copy.is !== "made" || second.copy.is !== "made") throw new Error("no copy was made");
      assert.equal(await read(w, shot, first.copy.copy.digest), "copy_unknown");
      const unmark = (n: number) =>
        w.done("bo", withdrawMark, { mark: second.marks[n]?.mark ?? "", reason: "nobody is there" });
      assert.deepEqual((await unmark(1)).copy, first.copy);
      assert.deepEqual((await unmark(0)).copy, { is: "unmarked" });
      assert.equal(await read(w, shot, first.copy.copy.digest), "copy_unknown");
      const odd = await w.read(gif());
      const unmade = await mark(odd, [0, 0, 1, 1]);
      assert.equal(unmade.copy.is, "cannot");
      const only = { mark: unmade.marks[0]?.mark ?? "", reason: "nobody is there" };
      assert.deepEqual((await w.done("ann", withdrawMark, only)).copy, { is: "unmarked" });

      await w.expunge(shot);
      assert.equal(await w.refused("ann", photoMarks, { document: shot }), "document_unknown");
      await w.pass(DAY);
      // The one file left is the copy that a later expunging of the first document's fetch would ask for again.
      assert.equal(w.files.derived().length, 1);
    },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a covered copy stands while its document is a member's, or fetched, as when it was made, and is else made anew":
    async (state, env) => {
      const w = await world(state, env);
      // The number of the sitting it was written in goes with the cleaning alone; the writer's name, out of every copy.
      const sitting = "00C1A2B3";
      const second = `</w:t></w:r></w:p><w:p w:rsidR="${sitting}"><w:r><w:t>Heard in May`;
      const lives = (where: string) => authored(`She lives at ${where} Quay Street${second}`, "Ada Marsh");
      const outer = container({ "a.docx": lives("12"), "b.txt": "The second file." });
      const archive = await w.fetched("ann", "two.zip", outer, "application/zip");
      const [cut = ""] = await w.entries(archive);
      const asked = await places(w, cut);
      const whole = await cover(w, cut, asked);
      assert.equal(await cover(w, cut, asked), whole);
      const fetchedCopy = await read(w, cut, whole);
      assert.ok(fetchedCopy.includes(sitting));
      assert.ok(!/Ada Marsh|Quay/.test(fetchedCopy));
      // One of other places stands beside it.
      const more: ToCover = {
        what: "home_address",
        place: { at: "extent", extent: { kind: "doc-para", ref: "¶2", para: 1 } },
      };
      const other = await cover(w, cut, [...asked, more]);
      assert.notEqual(other, whole);
      assert.equal(isLapsed(w, cut, whole) || isLapsed(w, cut, other), false);
      // With the archive by which alone it was fetched gone, it counts as a member's, and is to be cleaned too.
      await w.expunge(archive);
      assert.equal(isLapsed(w, cut, whole), true);
      assert.equal(await read(w, cut, whole), "copy_unknown");
      const tells = (copy: Sha256Hex) =>
        tellsCovered(w.renditions, [{ document: id(cut), copy }], ["She lives at 12 Quay Street"]);
      assert.deepEqual(tells(whole), [true]);
      const cleaned = await cover(w, cut, asked);
      assert.deepEqual([tells(whole), tells(cleaned)], [[true], [true]], "a case still states the one before");
      assert.ok(!/Ada Marsh|Quay|00C1A2B3/.test(await read(w, cut, cleaned)));

      const given = await w.read(lives("14"));
      const mine = await cover(w, given, await places(w, given));
      assert.ok(!(await read(w, given, mine)).includes(sitting));
      const fetch = (path: string, bytes: Uint8Array) => w.fetched("ann", path, bytes, "application/octet-stream");
      await fetch("14.docx", lives("14"));
      assert.equal(await read(w, given, mine), "copy_unknown");
      assert.ok((await read(w, given, await cover(w, given, await places(w, given)))).includes(sitting));

      // One fetched while its copy is made is made anew in the same call.
      const late = await w.read(lives("16"));
      const covers = await places(w, late);
      w.files.meanwhile = () => fetch("16.docx", lives("16"));
      const latest = await cover(w, late, covers);
      assert.ok((await read(w, late, latest)).includes(sitting));
      await w.hold(sha256(lives("16")));
      assert.equal(await read(w, late, latest), "document_not_in_use");
      assert.equal(isLapsed(w, late, latest), true);
      await release(w);
      assert.equal(isLapsed(w, late, latest), false);
      const files = w.files.derived().length;
      await cover(w, late, [...covers, more]);
      await w.expunge(late);
      assert.equal(await read(w, late, latest), "document_unknown");
      await w.pass(MINUTE);
      assert.equal(w.files.derived().length, files - 1, "neither file is held any longer");
    },
});
