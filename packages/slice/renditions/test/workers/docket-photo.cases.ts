// The copy in which a photo goes on a public docket, where a member called it public: as a case carries it, but for the
// areas marked as somebody's home details.
import assert from "node:assert/strict";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type Carried, carriageLapsed, carry, markPhoto, readCopy, withdrawMark } from "../../contract.ts";
import { gif, latin, photo } from "./images.ts";
import { at, id, MINUTE, type World, world } from "./support.ts";

const OFFICE = { office: "The city clerk" } as const;
const HOME = { box: [0, 0, 10, 20], shows: "home_details", reason: null } as const;
const FACE = { box: [20, 0, 30, 20], shows: "person", reason: null } as const;

async function travels(w: World, document: string, on?: "docket"): Promise<Carried> {
  const [carried] = await carry(w.renditions, await w.as("ann"), [id(document)], () => [], on);
  return carried ?? assert.fail("nothing of it travels");
}
const copyIn = async (w: World, document: string, on?: "docket") => {
  const carried = await travels(w, document, on);
  return carried.as === "photo_copy" ? carried.copy : assert.fail(JSON.stringify(carried));
};
const read = async (w: World, document: string, copy: Sha256Hex): Promise<string> => {
  const got = await readCopy(w.renditions, await w.as("ann"), id(document), copy, { offset: 0, length: 1_000_000 });
  return got.ok ? latin(got.value.bytes) : got.code;
};
const isLapsed = (w: World, document: string, copy: Sha256Hex): boolean =>
  carriageLapsed(w.renditions, [{ document: id(document), copy, container: null }], at(w.clock.now())).length > 0;

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo that a member called public goes on a docket with a home address covered and nothing else, and in a case as it is":
    async (state, env) => {
      const w = await world(state, env);
      const taken = await photo(40, 20);
      const document = await w.read(taken);
      const mark = (more: object) =>
        w.done("ann", markPhoto, { document, areas: [], lists: null, publicAt: null, ...more });
      // Of one that nobody spoke of it is still asked whether it lists private persons.
      const unasked = { document, areas: [HOME], lists: null, publicAt: null };
      assert.equal(await w.refused("ann", markPhoto, unasked), "lists_unsaid");

      await mark({ areas: [FACE], publicAt: OFFICE });
      const inCase = await copyIn(w, document);
      assert.deepEqual([await copyIn(w, document, "docket"), inCase.covered], [inCase, false]);

      // Once the word stands an area is marked with nothing more to say.
      await mark({ areas: [HOME] });
      const onDocket = await copyIn(w, document, "docket");
      assert.deepEqual(await copyIn(w, document), inCase);
      assert.deepEqual([onDocket.covered, onDocket.width, onDocket.height], [true, 40, 20]);
      const files = [await read(w, document, inCase.digest), await read(w, document, onDocket.digest)];
      assert.ok(files.every((file) => file.length > 50));
      assert.equal(
        files.some((file) => file.includes("Ada")),
        false,
      );
      assert.notEqual(files[0], files[1]);

      // The face is not covered: with the same areas and no word that it is public, both would be.
      const other = await w.read(await photo(40, 20, "another"));
      await w.done("ann", markPhoto, { document: other, areas: [HOME, FACE], lists: false, publicAt: null });
      const both = await copyIn(w, other, "docket");
      assert.deepEqual(both, await copyIn(w, other));
      assert.notEqual(both.pixels, onDocket.pixels);

      // Fetched since from where anybody finds it, it was public by the record, and goes as it is.
      await w.fetched("ann", "hall.png", taken, "image/png");
      assert.equal(isLapsed(w, document, onDocket.digest), true);
      await travels(w, document, "docket");
      await w.settle();
      assert.equal((await copyIn(w, document, "docket")).covered, false);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a docket's copy of a photo lapses with the marks it was made from, and goes with the photo": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(await photo(40, 20));
    const said = await w.done("ann", markPhoto, { document, areas: [HOME], lists: null, publicAt: OFFICE });
    const first = await copyIn(w, document, "docket");
    w.clock.advance(MINUTE);
    assert.equal(isLapsed(w, document, first.digest), false);
    const next = { ...HOME, box: [0, 0, 20, 20] } as const;
    const wider = await w.done("ann", markPhoto, { document, areas: [next], lists: null, publicAt: null });
    assert.equal(isLapsed(w, document, first.digest), true);
    w.clock.advance(MINUTE);
    const second = await copyIn(w, document, "docket");
    assert.notEqual(second.digest, first.digest);
    assert.equal(await read(w, document, first.digest), "copy_unknown");

    // The word taken off, nobody has said whether it lists private persons, on a docket too.
    const [word, more] = [said.marks[0]?.mark ?? "", wider.marks.at(-1)?.mark ?? ""];
    await w.done("bo", withdrawMark, { mark: word, reason: "That is wrong" });
    assert.equal(isLapsed(w, document, second.digest), true);
    assert.equal((await travels(w, document, "docket")).as, "unchecked");
    assert.equal(await read(w, document, second.digest), "copy_unknown");
    await w.done("ann", markPhoto, { document, areas: [], lists: null, publicAt: OFFICE });
    w.clock.advance(MINUTE);
    assert.equal((await copyIn(w, document, "docket")).digest, second.digest);
    await w.done("bo", withdrawMark, { mark: more, reason: "That is wrong" });
    assert.equal((await copyIn(w, document, "docket")).covered, false);

    // While its file can't be read it waits, and then it is made.
    await w.done("ann", markPhoto, { document, areas: [HOME], lists: null, publicAt: null });
    w.files.down = true;
    const waits = await travels(w, document, "docket");
    w.files.down = false;
    assert.deepEqual(waits, { as: "waiting", is: "photo" });
    const { digest } = await copyIn(w, document, "docket");

    // One of a kind in which nothing can be covered says so, and goes in a case all the same.
    const drawn = await w.read(gif());
    await w.done("ann", markPhoto, {
      document: drawn,
      areas: [{ ...HOME, box: [0, 0, 1, 1] }],
      lists: null,
      publicAt: OFFICE,
    });
    const why = "not-a-coverable-format";
    assert.deepEqual(await travels(w, drawn, "docket"), { as: "cannot", is: "photo", why });
    assert.equal((await copyIn(w, drawn)).covered, false);

    await w.expunge(document);
    assert.equal(await read(w, document, digest), "document_unknown");
    const held = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%renditions%docket_copy'")
      .toArray();
    const rows = state.storage.sql
      .exec(`SELECT document FROM "${held[0]?.name}" WHERE document = ?`, document)
      .toArray();
    assert.deepEqual([held.length, rows], [1, []]);
  },
});
