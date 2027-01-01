// What a copy holds and no page of it shows, and a photo no area of which can be covered, told before anything is marked.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { copyHolds, howItTravels, markPhoto, photoMarks } from "../../contract.ts";
import { photo } from "./images.ts";
import { docx } from "./made.ts";
import { world } from "./support.ts";

const HIDDEN = "He lives at 412 Elm Street";
/** A word-processing document with a paragraph whose every word is formatted as hidden. */
const letter = () =>
  docx(["Shown", "hidden"], [], null, "png", null, {
    hidden: `</w:t></w:r></w:p><w:p><w:r><w:rPr><w:vanish/></w:rPr><w:t>${HIDDEN}`,
  });
/** The head of a JPEG written in several passes, and no picture after it. */
const progressive = (): Uint8Array<ArrayBuffer> =>
  Uint8Array.from([
    ...[0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0],
    ...[0xff, 0xc2, 0, 11, 8, 0, 20, 0, 40, 1, 1, 0x11, 0],
    ...[0xff, 0xda, 0, 8, 1, 1, 0, 0, 0, 0, 0x55, 0xff, 0xd9],
  ]);

export const Cases = casesObject({
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "what a cleaned copy holds unseen is listed from its file, with a home address in it, to whoever may see the document":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(letter());
      const travels = await w.done("ann", howItTravels, { document });
      assert.equal(travels.as, "cleaned_copy");
      const copy = travels.as === "cleaned_copy" ? travels.copy : assert.fail();
      const told = await w.done("ann", copyHolds, { document, copy });
      const [one, ...others] = told.read?.holds.filter(({ what }) => what === "hidden_words") ?? [];
      assert.deepEqual([others, one?.says], [[], HIDDEN]);
      assert.deepEqual(
        one?.found.map(({ what }) => what),
        ["home_address"],
      );
      // Asked again it is what was kept.
      assert.deepEqual(await w.done("ann", copyHolds, { document, copy }), told);
      assert.equal(await w.refused("ann", copyHolds, { document, copy: "0".repeat(64) }), "copy_unknown");
    },

  // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
  "a photo no area of which can be covered says so, and why, before anything in it is marked": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(progressive());
    const before = await w.done("ann", photoMarks, { document });
    assert.deepEqual([before.checked, before.uncoverable], ["unchecked", "unsupported-jpeg-process"]);
    // Called public, a case shows it as it is, and its page says all the same that no docket can cover anything in it.
    const publicAt = { office: "The city clerk" };
    const marked = await w.done("ann", markPhoto, { document, areas: [], lists: null, publicAt });
    assert.equal(marked.uncoverable, "unsupported-jpeg-process");
    const plain = await w.read(await photo(40, 20));
    assert.equal((await w.done("ann", photoMarks, { document: plain })).uncoverable, null);
  },
});
