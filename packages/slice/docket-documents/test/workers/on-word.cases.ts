// A document that is public by a member's word alone: what of anyone's home in it holds it, in which copy it then goes,
// and what its entry says of the original.
import assert from "node:assert/strict";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor } from "@civicsmith/world-docket";
import { fetchedAt, redacted } from "@civicsmith/world-docket/cases";
import type { DocumentSaid, HomeDetailsPrinted } from "../../contract.ts";
import { SIGN, type World, world } from "./world.ts";

const OFFICE = { office: "The clerk's counter" } as const;
const ROLL = "Kim Lee, 41, lives at 12 Elm Street.\n";
type Homes = Extract<HomeDetailsPrinted, { is: "public" }>["home"];
const byWord = (home: Homes, where: { address: string } | { office: string } = OFFICE): DocumentSaid => ({
  origin: "The city's roll",
  printed: { is: "public", where, home },
});
const printing = (is: "none" | "covered" | "to_cover" | "private_list"): DocumentSaid => ({
  origin: "The city's roll",
  printed: { is },
});
export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a member's word that anybody can get a document lets no home address go: it waits until one is covered or none is in it":
    async (state, env) => {
      const w = await world(state, env);
      const roll = await w.fetched("roll?sig=1", ROLL);
      for (const as of ["outcome", "disclosure"] as const) {
        assert.deepEqual(await w.whyNot(roll, as, byWord(null)), ["home_not_looked_for"]);
        assert.deepEqual(await w.whyNot(roll, as, byWord("to_cover")), ["home_to_cover"]);
        // It is no redacted copy, so nothing in it is covered, whatever is said.
        assert.deepEqual(await w.whyNot(roll, as, byWord("covered")), ["home_to_cover"]);
        // The list of persons in it goes by that word, and by no other.
        assert.deepEqual(await w.whyNot(roll, as, printing("private_list")), ["private_list"]);
        assert.deepEqual(await w.whyNot(roll, as, { origin: null, printed: null }), ["home_not_looked_for"]);
        const { captured, file } = await w.goes(roll, as, byWord("none"));
        assert.deepEqual([captured.original, captured.origin], [OFFICE, "The city's roll"]);
        assert.deepEqual(file?.publicBy, { member: actor("bo"), where: OFFICE });
      }
      // Said before anybody was asked of homes, it is an answer to nothing.
      const before = { origin: null, printed: { is: "public", where: OFFICE } } as unknown as DocumentSaid;
      assert.deepEqual(await w.whyNot(roll, "disclosure", before), ["home_not_looked_for"]);

      const copy = await redacted(w, roll, "identity", "Kim Lee, 41, lives at [covered].\n");
      await w.settle();
      const { captured } = await w.goes(copy, "disclosure", byWord("covered"));
      assert.deepEqual(captured.original, OFFICE);

      // What the record itself found to be public goes as it is, and nobody's word is told.
      const open = await w.fetched("open", ROLL.replace("41", "42"));
      const whole = await w.goes(open, "disclosure", byWord("to_cover"));
      assert.deepEqual([whole.captured.original, whole.file?.publicBy], [undefined, null]);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a photo that a mark calls public goes with its marked address covered, and opens no link but the one that was named":
    async (state, env) => {
      const w = await world(state, env);
      const link = "https://city.example.org/sign.png?sig=1";
      w.pages.set(link, { type: "image/png", body: SIGN });
      const photo = await fetchedAt(w, link);
      const mark = async (more: object) => {
        await w.done("ann", markPhoto, { document: photo, areas: [], lists: null, publicAt: null, ...more });
        await w.pass(1000);
      };
      const none: DocumentSaid = { origin: null, printed: { is: "none" } };
      for (const place of [OFFICE, { address: link }]) {
        await mark({ publicAt: place });
        const { captured, file } = await w.goes(photo, "disclosure", none);
        assert.deepEqual([captured.sealed, captured.original], [true, place]);
        assert.deepEqual(file?.publicBy, { member: actor("ann"), where: place });
        assert.equal(captured.origin.includes("a private link"), place === OFFICE);
        assert.equal(captured.origin.includes("sig=1"), place !== OFFICE);
      }
      // The mark's word doesn't stand for a look at it.
      assert.deepEqual(await w.whyNot(photo, "disclosure", { origin: null, printed: null }), ["home_not_looked_for"]);
      const covered: DocumentSaid = { origin: null, printed: { is: "covered" } };
      assert.deepEqual(await w.whyNot(photo, "disclosure", covered), ["home_to_cover"]);
      const plain = await uncovered(w, photo);
      await mark({ areas: [{ box: [0, 0, 1, 1], shows: "home_details", reason: null }] });
      for (const as of ["disclosure", "statement"] as const) {
        const { captured, file } = await w.goes(photo, as, covered);
        assert.ok(captured.copy?.as === "photo_copy" && captured.copy.covered);
        assert.notEqual(file?.sha256, plain);
        assert.deepEqual(captured.original, { address: link });
      }
    },
});
const uncovered = async (w: World, photo: string) =>
  (await w.goes(photo, "disclosure", { origin: null, printed: { is: "none" } })).file?.sha256;
