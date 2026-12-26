// Removing for good: the words kept with a credit and with how a source knows, by whom, on what ground, and what is
// left and told of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { account, finding, lapsed, lookThrough, on, pause, pinned } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

const UNLAWFUL = { ground: { ground: "unlawful_to_hold" }, reason: "It names somebody who never agreed." } as const;
const CONFIDENTIAL = { ground: { ground: "confidential" }, reason: "It was told in confidence." } as const;

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "an owner removes a credit's words by the contribution, and is not told that nobody chose": async (state, env) => {
    const w = world(state, env);
    const seen = await account(w, "bo", "The clerk read the lease aloud.");
    const silent = await account(w, "cy", "The gate was open at noon.");
    const draft = await draftOn(w, [{ question: await finding(w, [seen, silent]) }]);
    const its = { ...on(draft), for: { observation: seen } } as const;
    await w.done("bo", C.chooseCredit, { on: its, credit: { level: "name" }, reason: "My sister's flat is there." });
    const { pins } = await pinned(w, draft);
    const place = (observation: string) => [{ at: "credit", draft, for: { observation } }] as const;
    const given = { project: TIPS, places: place(seen), ...UNLAWFUL };

    await pause();
    assert.notEqual(await w.refused("ann", C.expungeFromEvidence, given, { password: null }), "accepted");
    assert.equal(await w.refused("bo", C.expungeFromEvidence, given), "not_an_owner");
    assert.equal(await w.refused("dee", C.expungeFromEvidence, given), "project_unknown");
    const linked = { ...given, reason: "https://port.example/order tells why" };
    assert.equal(await w.refused("ann", C.expungeFromEvidence, linked), "text_malformed");
    const demand = { ground: "lawful_demand", demandKind: "a whim", demand: "No. 4" } as const;
    assert.equal(await w.refused("ann", C.expungeFromEvidence, { ...given, ground: demand }), "demand_kind_unlisted");
    const order = { ground: "court_order", order: " " } as const;
    assert.equal(await w.refused("ann", C.expungeFromEvidence, { ...given, ground: order }), "ground_incomplete");
    const nowhere = { ...given, places: place("OBS-2026-aaaaaaaaaaaaaaaa") };
    assert.equal(await w.refused("ann", C.expungeFromEvidence, nowhere), "nothing_there");

    for (const one of [seen, silent])
      assert.deepEqual(await w.done("ann", C.expungeFromEvidence, { ...given, places: place(one) }), { expunged: 1 });
    await pause();
    assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, "My sister's flat"), []);
    assert.deepEqual(await lapsed(w, draft, pins), ["credit_changed"]);
    // The act itself is kept, with its reason.
    assert.notDeepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, UNLAWFUL.reason), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  "a hold stops what was confidential alike whether or not anything is there, and what goes on under it is told, never whose it was":
    async (state, env) => {
      const w = world(state, env);
      const seen = await account(w, "bo", "The clerk read the lease aloud.");
      const silent = await account(w, "cy", "The gate was open at noon.");
      const draft = await draftOn(w, [{ question: await finding(w, [seen, silent]) }]);
      const its = { ...on(draft), for: { observation: seen } } as const;
      await w.done("bo", C.chooseCredit, { on: its, credit: { level: "name" }, reason: "I was there." });
      const place = (observation: string) => ({
        project: TIPS,
        places: [{ at: "credit", draft, for: { observation } }] as const,
      });
      await pause();
      w.here.hold = true;
      for (const one of [seen, silent])
        assert.equal(
          await w.refused("ann", C.expungeFromEvidence, { ...place(one), ...CONFIDENTIAL }),
          "hold_in_place",
        );
      w.here.hold = null;
      assert.equal(await w.refused("bo", C.expungeMyCredit, { on: its, ...CONFIDENTIAL }), "hold_unknown");
      w.here.hold = true;
      await w.done("ann", C.expungeFromEvidence, { ...place(silent), ...UNLAWFUL });
      assert.equal(await w.refused("ann", C.expungeMyCredit, { on: its, ...UNLAWFUL }), "not_your_contribution");
      assert.deepEqual(await w.done("bo", C.expungeMyCredit, { on: its, ...UNLAWFUL }), { expunged: true });
      assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, "I was there."), []);
      const { expunged } = C.evidenceExpungedUnderHold(evidenceOf(w), TIPS, null, 10);
      assert.deepEqual(
        expunged.map(({ by, hold, over, ground }) => [by, hold, over, ground]),
        [
          ["ann", "in_place", TIPS, "unlawful_to_hold"],
          [null, "in_place", TIPS, "unlawful_to_hold"],
        ],
      );
      // For what they never chose there is nothing of theirs to remove.
      const rest = { on: { ...on(draft), for: "everything_else" }, ...UNLAWFUL } as const;
      assert.equal(await w.refused("bo", C.expungeMyCredit, rest), "nothing_there");
    },

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "what was said of how a source knows is removed, and never read as not yet said the same": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "A letter about the lease.\n");
    await givenBySomeone(w, document);
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    const say = { ...on(draft), material: document, knows: { words: "They sat two desks away." } } as const;
    await w.done("ann", C.sayHowTheyKnow, say);
    await lookThrough(w, draft, document);
    const { pins } = await pinned(w, draft);
    const places = [{ at: "how_they_know", draft, material: document }] as const;
    await w.done("ann", C.expungeFromEvidence, { project: TIPS, places, ...UNLAWFUL });
    assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, "two desks away"), []);
    assert.deepEqual(await lapsed(w, draft, pins), ["source_changed"]);
    assert.equal(
      await w.refused("ann", C.expungeFromEvidence, { project: TIPS, places, ...UNLAWFUL }),
      "nothing_there",
    );
  },
});
