// Removing what may not be held: a document alone, here or where it was filed, in each form a case carries it in; or an
// edition whole.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { Material } from "@civicsmith/slice-case-facts";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ACT,
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  dredging,
  finding,
  gate,
  id as idFrom,
  keep,
  LEASE,
  LETTER,
  LETTER_BYTES,
  legOnLetter,
  letter,
  MINUTES,
  NEXT,
  newKey,
  type Packed,
  pack,
  page,
  pathOf,
  TEAM,
  tampered,
  value,
  type World,
  world,
} from "./world.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const REASON = "It names a child.";
const lease = pathOf({ is: "original", material: LEASE });
const leaseText = pathOf({ is: "extracted_text", material: LEASE });
const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);

/** The archive both documents came in. */
const BOX = keep("a box of the clerk's, as it was handed over");
const boxed = (): readonly Material[] =>
  caseOf().materials.map((one) => ({ ...one, travels: { as: "whole", container: BOX } }) as Material);
const removeLease = (w: World, edition: C.ImportedEditionId, ground: ExpungeGround = CONFIDENTIAL, material = LEASE) =>
  w.removes((tx, hold) => C.removeDocument(w.writing, tx, edition, material, ground, w.ctx.caller, hold));
const gone = (w: World) => w.told.flatMap((one) => (one.happened === "document_gone" ? [one] : []));
const give = (w: World, edition: C.ImportedEditionId, given: boolean, path = lease, sha = LEASE) => {
  const files = [{ path, is: { held: sha }, from: null, by: w.ctx.caller } as const];
  const added = { edition, act: NEXT, by: w.ctx.caller, files, given, document: null };
  return value(w.within((tx) => C.addToEdition(w.writing, tx, added)));
};
const lacking = (w: World, edition: C.ImportedEditionId) =>
  [...C.wantedFiles(w.held, edition)].map(({ path, expunged }) => [path, expunged]);

export const Cases = casesObject({
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document goes alone from every edition that holds it, in each form, and each says when, why and by whom": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const first = await w.kept(ACT, await pack(caseOf({ materials: boxed() }), key), key);
    const altered = await tampered(await pack(caseOf({ title: "Another lease" }), key), { [lease]: "a lease retyped" });
    const other = await w.kept(NEXT, altered, key, { into: "apart" });
    await w.settled();
    w.told.length = 0;

    w.here.hold = true;
    assert.equal(await removeLease(w, first.id), "hold_in_place");
    w.here.hold = false;
    assert.equal(await removeLease(w, first.id, CONFIDENTIAL, LETTER), "nothing_held");
    assert.equal(await removeLease(w, first.id), null);
    const at = w.clock.now();
    assert.deepEqual(
      gone(w).map(({ edition, here, ground, by }) => [edition, here, ground, by]),
      [first, other].map(({ id }) => [id, true, "confidential", w.ctx.caller]),
    );
    const expunged = { by: w.ctx.caller, at: new Date(at).toISOString(), ground: "confidential" };
    for (const edition of [first, other]) {
      const [minutes, its] = await w.materials(edition);
      assert.deepEqual([minutes?.state, its], ["held_back", { state: "removed", expunged, stillFiled: null }]);
      assert.deepEqual([w.inHand(edition.id).whole, w.inHand(edition.id).checking], [true, true]);
      assert.equal(w.inHand(edition.id).document, edition.document);
    }
    // The box goes from the other document it is listed under too, and nothing else of that one.
    const box = (material: typeof LEASE) => pathOf({ is: "container", material, sha256: BOX });
    assert.deepEqual(
      new Set(lacking(w, first.id)),
      new Set([lease, leaseText, box(LEASE), box(MINUTES)].map((path) => [path, true])),
    );
    await w.settled();
    const held = await w.filesHeld();
    for (const sha of [LEASE, BOX]) assert.ok(!held.includes(sha));
    assert.ok(held.includes(MINUTES));
    const [missing] = (await w.gaps(first)).filter(({ is }) => is.code === "file_missing");
    assert.ok(missing?.is.code === "file_missing" && missing.is.cause.why === "removed_here");
    assert.equal(w.inHand(first.id).marks.recreated, 0);
    assert.equal(await removeLease(w, first.id), "nothing_held");

    // No edition takes it in again by itself, and a member's giving it brings it back for that edition alone.
    const packed = await pack(caseOf({ title: "A third" }), key);
    const third = await w.kept(ACT, packed, key, { into: "apart" });
    assert.deepEqual((await w.materials(third))[1], { state: "removed", expunged, stillFiled: null });
    await w.put(NEXT, bytesOf(LEASE));
    assert.equal(give(w, third.id, false), null);
    assert.notEqual(give(w, third.id, true), null);
    assert.equal((await w.materials(third))[1]?.state, "held_back");
    assert.deepEqual((await w.materials(first))[1], { state: "removed", expunged, stillFiled: null });
    assert.equal(w.inHand(first.id).whole, true);
    await w.put(NEXT, bytesOf(LEASE));
    assert.equal(give(w, first.id, false), null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what is being brought in goes by what it is known to carry, and nothing expunged since is kept": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const { id } = await w.kept(ACT, packed, key);
    const second: Packed = await pack(caseOf({ title: "Another lease" }), key);
    const coming = await w.coming(NEXT, second, key, { into: "apart" });
    const act = idFrom("BRING-three");
    const known = await w.put(act, encoded("an archive with the lease"));
    const unopened = await w.put(act, encoded("an archive nobody opened"));
    const late = await w.put(act, encoded("an archive not kept yet"));
    const carries = [{ path: lease, sha256: LEASE }];
    w.write((tx) =>
      C.keepCaseFiles(w.writing, tx, act, [
        { sha256: known, path: null, carries },
        { sha256: unopened, path: null, carries: null },
      ]),
    );
    assert.equal(await removeLease(w, id, UNLAWFUL), null);
    assert.deepEqual([await w.reads(known), await w.reads(LEASE)], ["case_file_gone", "case_file_gone"]);
    assert.equal(await w.reads(unopened), "an archive nobody opened");
    const refused = () =>
      w.write((tx) =>
        C.keepCaseFiles(
          w.writing,
          tx,
          act,
          [known, unopened, late].map((sha256) => ({ sha256, path: null, carries })),
        ),
      );
    assert.deepEqual(refused(), [known, unopened, late]);
    // The act may have the same bytes for another file, and is told so of that one too.
    assert.deepEqual(refused(), [known, unopened, late]);
    const kept = value(w.keep(coming)).edition;
    assert.deepEqual([kept.whole, (await w.materials(kept))[1]?.state], [true, "removed"]);
    await w.settled();
    const held = await w.filesHeld();
    for (const sha of [LEASE, known, unopened, late]) assert.ok(!held.includes(sha));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document expunged where it is filed goes from here in the same way, once no hold stops it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const keys = page(key, TEAM);
    const shown = await w.kept(ACT, await pack(caseOf({ materials: boxed() }), key), key, { keys });
    const other = await w.kept(NEXT, await pack(caseOf({ title: "Another lease" }), key), key, { into: "apart" });
    await w.settled();
    const [, filed] = await w.materials(shown);
    assert.ok(filed?.state === "filed");
    assert.deepEqual((await w.materials(other))[1], { state: "held_back" });
    w.told.length = 0;
    await w.done("ann", expungeDocument, { document: filed.document, ground: CONFIDENTIAL, reason: REASON });
    // From that moment nobody is told that it is held, and a hold placed since keeps its file until it is released.
    assert.deepEqual((await w.materials(shown))[1], { state: "removed", expunged: null, stillFiled: null });
    w.here.hold = true;
    await w.settled();
    const [, now] = await w.materials(shown);
    assert.ok(now?.state === "removed" && now.expunged?.by === null && now.expunged.ground === "confidential");
    assert.deepEqual([gone(w), (await w.filesHeld()).includes(LEASE)], [[], true]);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(
      gone(w).map(({ edition, here, by }) => [edition, here, by]),
      [shown, other].map(({ id }) => [id, false, "ann"]),
    );
    const held = await w.filesHeld();
    for (const sha of [LEASE, BOX]) assert.ok(!held.includes(sha));
    assert.deepEqual((await w.materials(shown))[1], now);
    assert.deepEqual((await w.materials(other))[1], now);
    assert.equal((await w.materials(shown))[0]?.state, "filed");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "an edition goes whole with what its text said had changed, and what was filed of it is known here still": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const keys = page(key, TEAM);
    const names = {
      chain: [finding(), dredging({ legs: [...dredging().legs, legOnLetter()] }), gate()],
      materials: [...boxed(), letter()],
    };
    const one = await pack(caseOf(names), key);
    const first = await w.kept(ACT, one, key, { keys });
    const second = await w.kept(NEXT, await pack(caseOf(names, one.document), key), key);
    await w.put(NEXT, LETTER_BYTES);
    give(w, second.id, true, LETTER, LETTER);
    await w.settled();
    assert.deepEqual(w.inHand(first.id).publisher.newer?.whatChanged, ["We corrected the date of the vote."]);
    const filed = C.filedFrom(w.held, second.id, null);
    assert.equal(filed.length, 3);
    const [document] = C.filedFrom(w.held, second.id, LEASE);
    const [named] = C.filedFrom(w.held, second.id, LETTER);
    assert.ok(document !== undefined && named !== undefined && filed.includes(document) && filed.includes(named));
    for (const { id } of [second, first])
      assert.equal(
        await w.removes((tx, hold) => C.removeEdition(w.writing, tx, id, UNLAWFUL, w.ctx.caller, hold)),
        null,
      );
    await w.settled();
    assert.deepEqual(await w.filesHeld(), []);
    const [held] = [...C.casesInHand(w.held, { imported: first.imported })];
    assert.deepEqual(
      held?.expunged.map(({ id, edition, ground }) => [id, edition, ground]),
      [
        [second.id, 2, "unlawful_to_hold"],
        [first.id, 1, "unlawful_to_hold"],
      ],
    );
    const read = await C.documentInHand(w.held, w.ctx, first);
    assert.ok(!read.ok && read.code === "edition_expunged");
    const back = await w.kept(ACT, one, key, { again: true });
    assert.notEqual(back.id, first.id);
    const { newer } = w.inHand(back.id).publisher;
    assert.ok(newer?.whatChanged !== null && newer?.whatChanged !== undefined && "expungedBy" in newer.whatChanged);

    for (const its of [document, named])
      await w.done("ann", expungeDocument, { document: its, ground: UNLAWFUL, reason: REASON });
    await w.settled();
    // The letter is not in this one, which only names it.
    assert.deepEqual(
      (await w.materials(back)).map(({ state: its }) => its),
      ["filed", "removed", "not_carried"],
    );
    assert.ok(!(await w.filesHeld()).includes(BOX));
  },
});
