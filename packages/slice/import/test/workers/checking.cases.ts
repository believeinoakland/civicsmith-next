// What the check of an edition comes to: what differs, whose it is shown to be, what each finding lacks, and that a run
// stopped at any point is gone on with.
import assert from "node:assert/strict";
import { publicDataPath } from "@civicsmith/slice-public-read";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  accepting,
  type CasesEnv,
  caseOf,
  LEASE,
  LEASED,
  newKey,
  Publisher,
  pack,
  pathOf,
  tampered,
  type World,
  world,
} from "./support.ts";

const lease = pathOf({ is: "original", material: LEASE });
const gapsOf = async (w: World, at: C.ImportedRef, named: string | null = null) =>
  (await w.done("ann", C.importedGaps, { at, finding: named, after: null, limit: 200 })).items;

export const Cases = casesObject({
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  // canon:ba6par — The partner team
  "whose a case is shows only by a key listed at an address a member gave": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.refresh();
    const at = w.editionIn(await w.send((await pack(caseOf(), theirs.key)).parts));
    const edition = await w.shown(at);
    assert.equal(edition.shown, "address_of_the_case");
    assert.ok(edition.check !== null && "givenBy" in edition.check.keys && edition.check.keys.givenBy === "case");
    assert.deepEqual(
      (await gapsOf(w, at)).map(({ is }) => is),
      [{ code: "publisher_not_shown", why: "address_of_the_case" }],
    );
    // A member who knows the address shows it by giving it.
    const again = (publisher: string | null) => w.done("bo", C.checkAgain, { at, publisher });
    await again(theirs.address("/public/cases"));
    assert.equal((await w.shown(at)).checking, true);
    assert.equal(await w.refused("ann", C.checkAgain, { at, publisher: null }), "not_yet_checked");
    await w.settle();
    assert.equal((await w.shown(at)).shown, "shown");
    assert.deepEqual(await gapsOf(w, at), []);
    assert.deepEqual(
      w.changes().map(({ happened, findings }) => [happened, findings]),
      [["result_moved", null]],
    );

    theirs.keys = [{ key: theirs.key.key, revoked: true }];
    theirs.refresh();
    await again(null);
    await w.settle();
    assert.equal((await w.shown(at)).shown, "key_revoked");
    assert.ok((await gapsOf(w, at)).every(({ is }) => is.code === "key_revoked"));
    theirs.keys = [{ key: theirs.key.key, revoked: null }];
    theirs.refresh();
    await again(null);
    await w.settle();
    const untold = (await w.shown(at)).check?.keys;
    assert.ok(untold !== undefined && "revocationUntold" in untold);
    assert.deepEqual(untold.revocationUntold, [theirs.key.key]);
    theirs.keys = [];
    theirs.refresh();
    await again(null);
    await w.settle();
    const unlisted = await w.shown(at);
    assert.deepEqual([unlisted.shown, unlisted.marks.did_not_recreate], ["key_not_listed", 3]);
    // The page of another team at the address given.
    theirs.slug = "somebody-else";
    theirs.refresh();
    await again(null);
    await w.settle();
    assert.equal((await w.shown(at)).shown, "publisher_other_team");
    assert.equal(await w.refused("ann", C.checkAgain, { at, publisher: "nowhere" }), "address_malformed");
    assert.equal(
      await w.refused("ann", C.checkAgain, { at: { ...at, edition: 4 }, publisher: null }),
      "edition_not_held",
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a check that runs out of time goes on where it stood, and comes to the same": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    await w.done("ann", C.importFromAddress, {
      address: theirs.casePage(),
      edition: null,
      into: "beside",
      again: false,
    });
    // Time passes with every file read, so that no run has time for more than a step or two.
    const usual = w.clock.now.bind(w.clock);
    let reads = 0;
    Object.assign(w.clock, {
      now: () => {
        reads += 1;
        if (reads % 3 === 0) w.clock.advance(4_000);
        return usual();
      },
    });
    let firings = 0;
    for (; firings < 400; firings += 1) {
      await w.fired();
      const { items } = await w.done("ann", C.bringings, { after: null, limit: 1 });
      if (items[0]?.state === "done") break;
    }
    Object.assign(w.clock, { now: usual });
    assert.ok(firings > 3 && firings < 400, `${firings} firings`);
    const [came] = (await w.done("ann", C.bringings, { after: null, limit: 1 })).items;
    assert.equal((await w.shown(w.editionIn(came ?? assert.fail()))).marks.recreated, 3);
  },

  "an edition is not judged before it is checked, and what is not there is said": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    const at = w.editionIn(await w.bring(theirs.casePage()));
    const other = { imported: "IMPT-2026-4k7m2p9qa3xtn6bw" as C.ImportId, edition: 1 };
    const page = { after: null, limit: 5 };
    for (const op of [
      C.importedFindings,
      C.importedCalculations,
      C.importedMaterials,
    ] as unknown as readonly (typeof C.importedFindings)[]) {
      assert.equal(await w.refused("ann", op, { at: other, ...page }), "import_unknown");
      assert.equal(await w.refused("ann", op, { at: { ...at, edition: 3 }, ...page }), "edition_not_held");
      assert.equal(await w.refused("ann", op, { at, ...page, after: "0".repeat(28) }), "position_malformed");
    }
    for (const op of [
      C.importedEditions,
      C.importHistory,
      C.docketSeen,
    ] as unknown as readonly (typeof C.importedEditions)[]) {
      assert.equal(await w.refused("ann", op, { imported: other.imported, ...page }), "import_unknown");
      assert.equal(await w.refused("ann", op, { imported: at.imported, ...page, after: "x" }), "position_malformed");
    }
    assert.equal(await w.refused("ann", C.importedCases, { after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("ann", C.bringings, { after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("ann", C.importedCase, { imported: "x" }), "import_unknown");
    // The assistant reads what is imported, and does nothing to it.
    assert.equal((await w.shown(at, "run")).edition, 1);
    assert.notEqual(await w.refused("run", C.checkAgain, { at, publisher: null }), "accepted");
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  "the address a case gives itself shows nothing, though a later edition came from an address": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const first = await pack(caseOf(), theirs.key);
    theirs.refresh();
    const one = w.editionIn(await w.send(first.parts));
    // Another address serves the later edition, and no page of the team's.
    const other = new Publisher(w, "mirror.example.org", theirs.key);
    other.publish(await pack(caseOf({}, first.document), theirs.key));
    const teamless = () => w.pages.set(other.address(publicDataPath({ at: "team" })), { status: 404 });
    teamless();
    const two = w.editionIn(await w.bring(other.casePage(2)));
    assert.equal(two.imported, one.imported);
    const shown = async () => [(await w.shown(one)).shown, (await w.shown(two)).shown];
    assert.deepEqual(await shown(), ["address_of_the_case", "address_of_the_case"]);
    await w.done("ann", C.checkAgain, { at: two, publisher: null });
    await w.settle();
    await w.done("ann", C.checkAgain, { at: one, publisher: null });
    await w.settle();
    assert.deepEqual(await shown(), ["address_of_the_case", "address_of_the_case"]);
    assert.deepEqual(
      (await w.materials(two)).map(({ held }) => held.state),
      ["held_back", "held_back"],
    );
    // The address that gave the later edition is a member's, so what it lists shows whose the case is.
    other.refresh();
    await w.done("ann", C.checkAgain, { at: two, publisher: null });
    await w.settle();
    assert.equal((await w.shown(two)).shown, "shown");
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  "a case whose signature did not come is accepted only by a member who states that whose it is isn't shown": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const packed = await tampered(await pack(caseOf(), await newKey()), { [pathOf({ is: "case_signature" })]: null });
    const at = w.editionIn(await w.send(packed.parts));
    const { shown, marks, seen } = await w.shown(at);
    assert.deepEqual([shown, marks.recreated_in_part], ["signature_not_held", 3]);
    const gaps = await gapsOf(w, at);
    assert.deepEqual(gaps.map(({ is }) => is.code).sort(), ["file_missing", "publisher_not_shown"]);
    const file = gaps.filter(({ is }) => is.code === "file_missing").map(({ gap }) => gap);
    const accept = (named: readonly string[]) =>
      w.refused("ann", C.acceptImported, {
        ...accepting(at, seen),
        findings: [LEASED],
        gaps: [{ gaps: named, says: "We asked the team, who said that it is theirs." }],
      });
    assert.equal(await accept(file), "gaps_unstated");
    assert.equal(await accept(gaps.map(({ gap }) => gap)), "accepted");
  },

  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  "of two copies of a file that differ the sound one is taken, and the check is told of no other": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    const altered = await tampered(packed, { [lease]: "another lease" });
    const at = w.editionIn(await w.send([...altered.parts, ...packed.parts]));
    assert.equal((await w.shown(at)).marks.recreated, 3);
    const page = { at, list: "otherCopies", after: null, limit: 5 } as const;
    assert.deepEqual(await w.done("ann", C.importedCheck, page), { items: [], next: null });
  },
});
