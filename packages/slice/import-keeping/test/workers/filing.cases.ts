// The documents of a case as the team's own captures: when they are filed, and how what was filed is found again.
import assert from "node:assert/strict";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ACT,
  actor,
  type CasesEnv,
  caseOf,
  LEASE,
  MINUTES,
  NEXT,
  newKey,
  pack,
  page,
  pathOf,
  TEAM,
  TIPS,
  value,
  world,
} from "./world.ts";

export const Cases = casesObject({
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "the documents of a case shown to be its team's are filed by themselves, at B at most, open to all": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const coming = await w.coming(ACT, await pack(caseOf(), key), key, { keys: page(key, TEAM), by: actor("bo") });
    const served = [...coming.files].map((file) => ({ ...file, from: `https://harbor.example.org/${file.path}` }));
    const { edition } = value(w.keep({ ...coming, files: served }));
    assert.deepEqual(await w.materials(edition), [{ state: "held_back" }, { state: "held_back" }]);
    await w.settled();
    const documents = C.filedFrom(w.held, edition.id, null);
    assert.equal(documents.length, 2);
    assert.deepEqual(
      heldDocuments(w.reviewing, await w.as("cy"), documents).map((one) => [
        one?.grade.letter,
        one?.limitedTo,
        one?.heldFrom,
        one?.address?.startsWith("https://harbor.example.org/"),
      ]),
      [
        ["B", null, null, true],
        ["B", null, null, true],
      ],
    );
    const file = w.within((tx) => C.fileDocuments(w.writing, tx, edition.id, w.ctx.caller));
    assert.ok(!file.ok && file.code === "filed_already");
    const [one = ""] = documents;
    assert.deepEqual(await C.importsResting(w.held)([one as Id<string>], [TIPS], [TIPS]), [edition.id]);
    assert.deepEqual(
      C.editionsWith(w.held, one as never).map(({ id }) => id),
      [edition.id],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged while its file is being filed is not filed": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const key = await newKey();
    const { id } = await w.kept(ACT, await pack(caseOf(), key), key, { keys: page(key, TEAM) });
    let going: Promise<string | null> | null = null;
    // The bucket is asked for the first document's bytes once the edition is checked.
    w.here.bucketDown = () => {
      if (going === null && w.told.some(({ happened }) => happened === "checked"))
        going = w.removes((tx, hold) =>
          C.removeDocument(w.writing, tx, id, MINUTES, { ground: "unlawful_to_hold" }, w.ctx.caller, hold),
        );
      return false;
    };
    await w.settled();
    assert.equal(await going, null);
    assert.deepEqual([C.filedFrom(w.held, id, MINUTES), C.filedFrom(w.held, id, LEASE).length], [[], 1]);
    // What was filed before stays capture's own, and is told of beside what went from here.
    const remove = { ground: "unlawful_to_hold" } as const;
    await w.removes((tx, hold) => C.removeDocument(w.writing, tx, id, LEASE, remove, w.ctx.caller, hold));
    const [document] = C.filedFrom(w.held, id, LEASE);
    const [, its] = await w.materials(w.inHand(id));
    assert.ok(its?.state === "removed" && its.expunged?.by === w.ctx.caller && its.stillFiled === document);
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "those of any other are filed in the name of the member who has them filed, or who takes it on": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const minutes = pathOf({ is: "original", material: MINUTES });
    const packed = await pack(caseOf(), key);
    const edition = await w.kept(ACT, packed, key, { without: [minutes] });
    const { id } = edition;
    await w.settled();
    const states = async () => (await w.materials(edition)).map(({ state: its }) => its);
    assert.deepEqual(await states(), ["not_come", "held_back"]);
    const files = (who: string) => w.within((tx) => C.fileDocuments(w.writing, tx, id, actor(who)));
    // The member it is done for leaves at once, and another takes it on.
    value(files("bo"));
    w.here.left.add("bo");
    await w.settled();
    assert.deepEqual(await states(), ["not_come", "waits"]);
    value(files("ann"));
    await w.settled();
    assert.deepEqual(await states(), ["not_come", "filed"]);
    assert.equal(files("ann").ok, false);

    // What a document of the team's own gave the edition is found by that document, though the case has it filed so.
    const document = await w.upload(packed.files.get(minutes) as Uint8Array);
    await w.put(NEXT, packed.files.get(minutes) as Uint8Array);
    const its = [{ path: minutes, is: { held: MINUTES }, from: null, by: w.ctx.caller } as const];
    const added = { edition: id, act: NEXT, by: w.ctx.caller, files: its, given: true, document };
    value(w.within((tx) => C.addToEdition(w.writing, tx, added)));
    assert.deepEqual(
      C.editionsWith(w.held, document).map(({ id: found }) => found),
      [id],
    );
    await w.settled();
    assert.deepEqual(C.filedFrom(w.held, id, MINUTES), [document]);
    assert.equal(C.filedFrom(w.held, id, LEASE).length, 1);
    const read = value(await C.documentInHand(w.held, w.ctx, edition));
    assert.deepEqual([read.document, read.manifest], [packed.document, packed.manifest]);
  },
});
