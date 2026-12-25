// The documents of a case as the team's own captures: when they are filed, what is said of each, and what follows here
// when one is expunged there.
import assert from "node:assert/strict";
import { heldDocuments } from "@civicsmith/intake-review";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  asId,
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  DREDGED,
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
  pathOf,
  TIPS,
  type World,
  world,
} from "./support.ts";

const REASON = "We read them and know the clerk who signed.";
const states = async (w: World, at: C.ImportedRef) => (await w.materials(at)).map(({ held }) => held.state);
const documentsOf = async (w: World, at: C.ImportedRef): Promise<readonly string[]> =>
  (await w.materials(at)).flatMap(({ held }) => (held.state === "filed" ? [held.document] : []));

export const Cases = casesObject({
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "the documents of a case shown to be its team's are filed by themselves, at B at most, open to all": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    const at = w.editionIn(await w.bring(theirs.casePage(), {}, "bo"));
    assert.deepEqual(await states(w, at), ["filed", "filed"]);
    const documents = await documentsOf(w, at);
    const held = heldDocuments(w.reviewing, await w.as("cy"), documents.map(asId));
    assert.deepEqual(
      held.map((one) => [one?.grade.letter, one?.limitedTo, one?.heldFrom]),
      [
        ["B", null, null],
        ["B", null, null],
      ],
    );
    assert.deepEqual(
      held.map((one) => one?.address).every((one) => one?.startsWith("https://harbor.example.org/")),
      true,
    );
    assert.equal(await w.refused("ann", C.fileMaterials, { at, reason: REASON }), "filed_already");
    assert.deepEqual(await C.importsResting(w.importing)([asId(documents[0] ?? "")], [TIPS], [TIPS]), [
      (await w.shown(at)).id,
    ]);
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "those of a case not shown to be its team's are filed by a member's act alone, which says why": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    const at = w.editionIn(await w.send(packed.parts));
    assert.deepEqual(await states(w, at), ["held_back", "held_back"]);
    const file = (given: object, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.fileMaterials, { at, reason: REASON, ...given });
    assert.equal(await file({ reason: "" }), "text_malformed");
    assert.equal(await file({ at: { ...at, edition: 3 } }), "edition_not_held");
    await w.done("ann", C.checkAgain, { at, publisher: null });
    assert.equal(await file({}), "not_yet_checked");
    await w.settle();
    // The member it is done for leaves at once, and another takes it on.
    assert.equal(await file({}, "bo"), "accepted");
    w.here.left.add("bo");
    await w.settle();
    assert.deepEqual(await states(w, at), ["waits", "waits"]);
    assert.equal(await file({}), "accepted");
    assert.equal(await file({}), "filed_already");
    await w.settle();
    assert.deepEqual(await states(w, at), ["filed", "filed"]);
    const [act] = (await w.history(at)).filter(({ did }) => did === "documents_filed");
    assert.ok(act?.did === "documents_filed" && act.by === "ann" && act.reason === REASON);
    w.here.idle.add("ann");
    assert.equal(await file({}), "capability_missing");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document expunged where it is filed is gone from here too, and the edition is checked without it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const packed = await pack(caseOf(), theirs.key);
    theirs.publish(packed);
    const at = w.editionIn(await w.bring(theirs.casePage()));
    await w.accepts(at);
    const [, lease = ""] = await documentsOf(w, at);
    await w.done("ann", expungeDocument, {
      document: lease,
      ground: { ground: "confidential" },
      reason: "It gives a tenant's account.",
    });
    // From that moment nobody is told of it here, and a hold placed since keeps its file until it is released.
    assert.deepEqual(await states(w, at), ["filed", "removed"]);
    w.here.hold = true;
    const files = () => w.filesHeld();
    const before = (await files()).length;
    await w.settle();
    assert.equal((await files()).length, before);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.ok((await files()).length < before);
    assert.deepEqual(await states(w, at), ["filed", "removed"]);
    const second = (await w.findings(at)).find(({ ref }) => String(ref.finding) === DREDGED);
    assert.deepEqual([second?.mark, second?.acceptance?.stands.is], ["recreated_in_part", "in_force"]);
    const [gap] = second?.acceptance?.unstated ?? [];
    assert.ok(gap?.is.code === "file_missing" && gap.is.cause.why === "removed_here");
    assert.ok(gap.is.first.includes(pathOf({ is: "original", material: LEASE })));
    assert.ok((await w.said()).some(([, code]) => code === "gap_not_stated"));
  },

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
    assert.equal(await w.refused("ann", C.fileMaterials, { at, reason: REASON }), "filed_already");
    await w.send([bytesOf(LEASE)], { for: "missing", at });
    assert.deepEqual(await states(w, at), ["filed", "held_back"]);
    assert.equal(await w.refused("ann", C.fileMaterials, { at, reason: REASON }), "accepted");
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
    const { expunged } = C.importsExpungedUnderHold(w.importing, null, 10);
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
    const { items: gaps } = await w.done("ann", C.importedGaps, { at: later, finding: null, after: null, limit: 50 });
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

    await w.done("ann", C.expungeImported, {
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
