// The documents of a case as the team's own captures: when they are filed, what is said of each, and what follows here
// when one is expunged there.
import assert from "node:assert/strict";
import { expungeDocument, heldDocuments } from "@civicsmith/intake-capture";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  asId,
  type CasesEnv,
  caseOf,
  DAY,
  DREDGED,
  LEASE,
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
    const held = heldDocuments(w.capturing, await w.as("cy"), documents.map(asId));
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
});
