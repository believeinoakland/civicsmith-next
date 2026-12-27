// The documents of a case as the team's own captures: when they are filed, what is said of each, and what follows here
// when one is expunged there.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CasesEnv, caseOf, DAY, DREDGED, LEASE, newKey, pack, pathOf, type World, world } from "./world.ts";

const REASON = "We read them and know the clerk who signed.";
const states = async (w: World, at: C.ImportedRef) => (await w.materials(at)).map(({ held }) => held.state);
const documentsOf = async (w: World, at: C.ImportedRef): Promise<readonly string[]> =>
  (await w.materials(at)).flatMap(({ held }) => (held.state === "filed" ? [held.document] : []));

export const Cases = casesObject({
  // canon:cz5tcg — Leg
  // canon:tnxf4b — The removal of cited material is never silent
  "each reason of a finding is told by its place, with what it rests on, the words quoted and a document gone": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const { document } = await pack(caseOf(), key);
    const at = await w.kept(await pack(caseOf(), key), key);
    const read = async (finding: string, limit = 200, after: string | null = null) =>
      w.done("bo", C.importedReasons, { at, finding, after, limit });
    const lease = (await w.materials(at)).find(({ sha256 }) => sha256 === LEASE);
    assert.ok(lease?.held.state === "filed");
    let rested = 0;
    for (const { inquiry, legs } of document.chain) {
      const { items, next } = await read(inquiry);
      assert.equal(next, null);
      assert.deepEqual(
        items.map(({ leg, states }) => [leg, states]),
        legs.map((leg, place) => [place, leg]),
      );
      for (const { states, finding } of items) {
        const { target } = states;
        const on = target.kind === "inquiry" ? document.chain.find((one) => one.inquiry === target.inquiry) : undefined;
        assert.deepEqual([finding?.key, finding?.claim], [on?.key, on?.claim]);
        rested += on === undefined ? 0 : 1;
      }
      const first = await read(inquiry, 1);
      assert.equal(first.next === null, legs.length === 1);
      if (first.next !== null) assert.equal((await read(inquiry, 1, first.next)).items[0]?.leg, 1);
    }
    assert.ok(rested > 0);
    const ofLease = async () =>
      (await Promise.all(document.chain.map(({ inquiry }) => read(inquiry))))
        .flatMap(({ items }) => items.flatMap(({ materials }) => materials.first))
        .filter(({ sha256 }) => sha256 === LEASE)
        .map(({ held }) => held.state);
    assert.deepEqual([...new Set(await ofLease())], ["filed"]);
    await w.done("ann", expungeDocument, {
      document: lease.held.document,
      ground: { ground: "confidential" },
      reason: "It gives a tenant's account.",
    });
    assert.deepEqual([...new Set(await ofLease())], ["removed"]);
    const none = { at, finding: "INQ-none", after: null, limit: 5 };
    assert.equal(await w.refused("ann", C.importedReasons, none), "imported_finding_unknown");
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "those of a case not shown to be its team's are filed by a member's act alone, which says why": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const at = await w.kept(await pack(caseOf(), key), key, { from: "files" });
    assert.deepEqual(await states(w, at), ["held_back", "held_back"]);
    const file = (given: object, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.fileMaterials, { at, reason: REASON, ...given });
    assert.equal(await file({ reason: "" }), "text_malformed");
    assert.equal(await file({ reason: "news.example.org/lease" }), "text_malformed");
    assert.equal(await file({ at: { ...at, edition: 3 } }), "edition_not_held");
    await w.checks(at, key, null, false);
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
    const key = await newKey();
    const at = await w.kept(await pack(caseOf(), key), key);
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
    assert.deepEqual(
      w.raised().map(({ unstated }) => unstated),
      [true],
    );
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "each edition a document went from under a hold says so, and is told to whoever keeps the holds": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const [key, another] = [await newKey(), await newKey()];
    const at = await w.kept(await pack(caseOf(), key), key);
    const other = await pack(caseOf({ title: "Another lease" }), another);
    const apart = await w.kept(other, another, { from: "files", into: "apart" });
    const [, document = ""] = await documentsOf(w, at);
    w.here.hold = true;
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.settle();
    const { expunged } = C.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.imported, one.ground, one.by, one.hold]),
      [at, apart].map(({ imported }) => [imported, "unlawful_to_hold", "ann", "in_place"]),
    );
    // Who did it is told where the document was filed.
    for (const one of [at, apart]) {
      const [last] = (await w.history(one)).filter(({ did }) => did === "expunged");
      assert.ok(last?.did === "expunged" && last.what === "document" && last.by === null);
    }
  },
});
