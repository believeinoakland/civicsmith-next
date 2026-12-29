// A photo that was public, one that shows a list of private persons, and one marked before anybody was asked of that.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carriageLapsed,
  howItTravels,
  markPhoto,
  type PhotoShown,
  photoMarks,
  photoSaid,
  readCopy,
  withdrawMark,
} from "../../contract.ts";
import { gif, latin, photo } from "./images.ts";
import { at, bytesOf, id, MINUTE, value, world } from "./support.ts";

const madeOf = ({ copy }: PhotoShown) => {
  if (copy.is !== "made") assert.fail(`the copy is ${JSON.stringify(copy)}`);
  return copy.copy;
};

export const Cases = casesObject({
  // canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "of a photo that wasn't public it is asked whether it lists private persons, and one that was public goes uncovered":
    async (state, env) => {
      const w = await world(state, env);
      const taken = await photo(40, 20);
      const document = await w.read(taken);
      const says = { document, areas: [], lists: null, publicAt: null };
      const saying = (more: object) => w.done("ann", markPhoto, { ...says, ...more });
      const offMark = (from: PhotoShown) =>
        w.done("bo", withdrawMark, { mark: from.marks.at(-1)?.mark ?? "", reason: "That is wrong" });
      const by = async () => {
        const how = await w.done("ann", howItTravels, { document });
        return how.as === "photo_copy" ? how.copy.covered : how.as;
      };
      assert.equal(await w.refused("ann", markPhoto, says), "lists_unsaid");
      const signedIn = { ...says, publicAt: { address: "https://ann:secret@city.example.org/a.png" } };
      assert.equal(await w.refused("ann", markPhoto, signedIn), "address_malformed");

      // Marked before that was asked: what was covered stands, and the one question is asked.
      const before = await saying({ areas: [{ box: [0, 0, 10, 20], shows: "person", reason: null }], lists: false });
      assert.equal(await by(), true);
      const [table] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%renditions%mark'")
        .toArray();
      const triggers = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", String(table?.name))
        .toArray();
      for (const { name } of triggers) state.storage.sql.exec(`DROP TRIGGER "${name}"`);
      state.storage.sql.exec(`UPDATE "${table?.name}" SET lists = NULL`);
      assert.deepEqual([await by(), before.marks.length], ["unchecked", 1]);
      const again = await saying({ lists: false });
      assert.deepEqual([again.checked, await by()], ["marked", true]);

      // It isn't asked twice.
      assert.equal((await saying({ areas: [] })).checked, "marked");

      const list = await saying({ lists: true });
      assert.deepEqual([list.checked, list.copy.is, await by()], ["private_list", "private_list", "private_list"]);
      await offMark(list);
      assert.equal(await by(), true);

      const where = { office: "The city clerk" };
      const anybody = await saying({ publicAt: where });
      assert.deepEqual([anybody.publicBy, await by()], [{ by: "member", where }, false]);
      // Its owners are told whose word that is.
      const { caller: member } = await w.as("ann");
      assert.deepEqual(photoSaid(w.renditions, id(document)).publicBy, { by: "member", member, where });
      const stood = madeOf(await offMark(anybody)).digest;
      const then = at(w.clock.now());
      const isLapsed = () =>
        carriageLapsed(w.renditions, [{ document: id(document), copy: stood, container: null }], then).length > 0;
      w.clock.advance(MINUTE);
      assert.equal(await by(), true);

      // Fetched since from where anybody finds it.
      await w.fetched("ann", "hall.png", taken, "image/png");
      assert.equal(isLapsed(), true);
      await by();
      await w.settle();
      const shown = await w.done("ann", photoMarks, { document });
      assert.deepEqual([shown.checked, shown.publicBy, madeOf(shown).covered], ["public", { by: "record" }, false]);
      const all = { offset: 0, length: 1_000_000 };
      const file = await readCopy(w.renditions, await w.as("ann"), id(document), madeOf(shown).digest, all);
      assert.ok(!latin(value(file).bytes).includes("Ada"));
      assert.equal(await w.refused("ann", markPhoto, { ...says, lists: false }), "photo_was_public");

      // One of a kind in which nothing can be covered goes too, its picture as it was coded: its file verifies it.
      const image = [...gif().subarray(13)];
      const comment = [0x21, 0xfe, 3, ...bytesOf("Ada"), 0];
      const noted = Uint8Array.from([...gif().subarray(0, 13), ...comment, ...image]);
      const drawn = await w.fetched("ann", "hall.gif", noted, "image/gif");
      const { digest, bytes, format, covered, pixels } = madeOf(await w.done("ann", photoMarks, { document: drawn }));
      assert.deepEqual([bytes, format, covered, pixels], [gif().length, "gif", false, null]);
      const read = await readCopy(w.renditions, await w.as("ann"), id(drawn), digest, all);
      assert.deepEqual(value(read).bytes, gif());
    },
});
