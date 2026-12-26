// The documents of a case as they come: that what is added is filed by a member's act where whose the case is isn't
// shown, and that one expunged is brought in again by nothing but a member's own giving of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import * as I from "@civicsmith/slice-import";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  dredging,
  finding,
  gate,
  LEASE,
  LETTER_BYTES,
  legOnLetter,
  letter,
  newKey,
  Publisher,
  pack,
  type World,
  world,
} from "./support.ts";

const REASON = "We read them and know the clerk who signed.";
const states = async (w: World, at: I.ImportedRef) => (await w.materials(at)).map(({ held }) => held.state);
const documentsOf = async (w: World, at: I.ImportedRef): Promise<readonly string[]> =>
  (await w.materials(at)).flatMap(({ held }) => (held.state === "filed" ? [held.document] : []));

export const Cases = casesObject({
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "what is added to an edition no longer shown to be its team's is filed by a member's act alone": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key), { archives: "being_written" });
    w.pages.set(theirs.fileAt(LEASE), { status: 404 });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    assert.deepEqual(await states(w, at), ["filed", "not_come"]);
    const { keys } = theirs;
    theirs.keys = [];
    theirs.refresh();
    await w.done("ann", C.checkAgain, { at, publisher: null });
    await w.settle();
    assert.equal((await w.shown(at)).shown, "key_not_listed");
    // Nothing is left to file yet.
    assert.equal(await w.refused("ann", I.fileMaterials, { at, reason: REASON }), "filed_already");
    await w.send([bytesOf(LEASE)], { for: "missing", at });
    assert.deepEqual(await states(w, at), ["filed", "held_back"]);
    assert.equal(await w.refused("ann", I.fileMaterials, { at, reason: REASON }), "accepted");
    await w.settle();
    assert.deepEqual(await states(w, at), ["filed", "filed"]);
    theirs.keys = keys;
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document expunged is gone from every edition that holds it, and none brings it in again by itself": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const first = await pack(caseOf(), theirs.key);
    theirs.publish(first);
    const at = w.editionIn(await w.bring(theirs.casePage()));
    // Another copy has the same documents, filed by nobody; and a later edition waits on a page that doesn't answer.
    const other = await pack(caseOf({ title: "Another lease" }), await newKey());
    const apart = w.editionIn(await w.send(other.parts, { for: "edition", into: "apart", again: false }));
    assert.deepEqual(await states(w, apart), ["held_back", "held_back"]);
    const next = await pack(caseOf({}, first.document), theirs.key);
    const { bringing } = await w.done("ann", C.openBringing, {
      what: { for: "edition", into: { into: at.imported }, again: false },
      publisher: "https://gone.example.org/",
    });
    const [archive] = next.parts;
    assert.ok(archive !== undefined);
    const { file } = await w.done("ann", C.addFile, { bringing, name: null, bytes: archive.length });
    await w.done("ann", C.putPiece, { bringing, file, index: 0, bytes: archive });
    await w.done("ann", C.finishFiles, { bringing });
    await w.settle();
    assert.equal((await w.bringing(bringing)).state, "coming");

    const [, document = ""] = await documentsOf(w, at);
    w.here.hold = true;
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.settle();
    assert.deepEqual(
      [await states(w, at), await states(w, apart)],
      [
        ["filed", "removed"],
        ["held_back", "removed"],
      ],
    );
    // Each edition it went from is told to whoever keeps the hold.
    const { expunged } = I.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.imported, one.ground, one.by, one.hold]),
      [at, apart].map(({ imported }) => [imported, "unlawful_to_hold", "ann", "in_place"]),
    );
    await w.pass(DAY);
    const waited = w.editionIn(await w.bringing(bringing));
    assert.deepEqual(await states(w, waited), ["filed", "removed"]);
    assert.ok(!(await w.filesHeld()).includes(LEASE));

    theirs.publish(await pack(caseOf({}, next.document), theirs.key));
    const asked = w.asked.length;
    const later = w.editionIn(await w.bring(theirs.casePage(3)));
    assert.deepEqual(await states(w, later), ["filed", "removed"]);
    const [archived] = theirs.editions.at(-1)?.pack.parts ?? [];
    const since = w.asked.slice(asked);
    assert.ok(!since.includes(theirs.fileAt(LEASE)));
    assert.ok(archived !== undefined && !since.includes(theirs.fileAt(sha256(archived))));
    const { items: gaps } = await w.done("ann", I.importedGaps, { at: later, finding: null, after: null, limit: 50 });
    assert.ok(gaps.some(({ is }) => is.code === "file_missing" && is.cause.why === "removed_here"));
    // The whole case given again does not bring it back; the file given for the edition that lacks it does.
    const again = await w.send(theirs.editions.at(-1)?.pack.parts ?? []);
    assert.ok(again.state === "done" && again.held === "already");
    await w.send([bytesOf(LEASE)], { for: "missing", at: later });
    assert.deepEqual([(await states(w, later))[1], (await states(w, at))[1]], ["filed", "removed"]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "an expunging is remembered past the edition it was filed from, and of an original the case only names": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const names = {
      chain: [finding(), dredging({ legs: [...dredging().legs, legOnLetter()] }), gate()],
      materials: [...caseOf().materials, letter()],
    };
    const first = await pack(caseOf(names), theirs.key);
    theirs.publish(first);
    const at = w.editionIn(await w.bring(theirs.casePage()));
    await w.send([LETTER_BYTES], { for: "missing", at });
    const [, document = "", named = ""] = await documentsOf(w, at);
    const go = (one: string) =>
      w.done("ann", expungeDocument, {
        document: one,
        ground: { ground: "unlawful_to_hold" },
        reason: "It names a child.",
      });
    await go(named);
    assert.equal((await states(w, at))[2], "removed");
    await w.settle();
    assert.equal((await states(w, at))[2], "removed");
    await w.send([LETTER_BYTES], { for: "missing", at });
    assert.equal((await states(w, at))[2], "filed");

    await w.done("ann", I.expungeImported, {
      at,
      what: { at: "edition" },
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    await go(document);
    await w.settle();
    theirs.publish(await pack(caseOf(names, first.document), theirs.key));
    const second = w.editionIn(await w.bring(theirs.casePage(2)));
    // The letter was never in this one, which only names it.
    assert.deepEqual(await states(w, second), ["filed", "removed", "not_carried"]);
  },
});
