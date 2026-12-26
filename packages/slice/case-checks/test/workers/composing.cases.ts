// A case composed: what each part of it states, from what the record holds. The parts that `src/record.ts` doesn't
// write yet are unread, so none of these has a text.
import assert from "node:assert/strict";
import { recordObservation } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { composed, drafted, finding, wants } from "./support.ts";
import { world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
/** What a case still wants of a part that this test is about. */
const wanted = (made: Parameters<typeof wants>[0], part: string) =>
  wants(made).filter((one) => !one.startsWith("readable") || one === `readable ${part}`);

export const Cases = casesObject({
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  "a page the team fetched is stated with its site, its custody and its author, and wants a word where nothing confirms it":
    async (state, env) => {
      const w = world(state, env);
      const address = "https://port.example.gov/minutes";
      const { document } = await capture(w, address, MINUTES);
      const draft = await drafted(w, [await finding(w, [document])], [document], { role: "relied_on" });
      const made = await composed(w, draft);
      assert.deepEqual(wanted(made, "materials"), ["self_attested_acknowledged"]);
      const [one] = made.evidence.facts.materials ?? [];
      if (one === undefined || one.is === "observation") assert.fail("no document");
      assert.deepEqual([one.origin, one.sealed, one.captureGrade], [address, false, "B"]);
      assert.deepEqual(one.source, { named: "port.example.gov", basis: "published_it" });
      assert.deepEqual(one.author, { named: "port.example.gov" });
      assert.deepEqual(
        one.custody.map(({ who, did }) => [who, did]),
        [
          [{ named: "port.example.gov" }, "served it"],
          [{ member: { level: "team" } }, "brought it into the team's record"],
        ],
      );
      // Its text travels with it, and each file is one the case would carry.
      assert.deepEqual(made.files.map(({ sha256 }) => sha256).sort(), [one.sha256, one.text].sort());
    },

  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a document from an unnamed source states every when by its day, and wants how they know": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, MINUTES);
    await givenBySomeone(w, document);
    const draft = await drafted(w, [await finding(w, [document])], [document]);
    const made = await composed(w, draft);
    assert.deepEqual(wanted(made, "materials"), ["credit", "how_they_know", "knows_source"]);
    const [one] = made.evidence.facts.materials ?? [];
    if (one === undefined || one.source === null || !("withheld" in one.source)) assert.fail("no unnamed source");
    assert.deepEqual([one.source.knows, one.origin, one.archivedCopy], [null, null, null]);
    assert.deepEqual(made.withheld.length, 1);
    assert.doesNotMatch(JSON.stringify(one), /T\d\d:|clerk at the counter/);
  },

  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  "a member's account is vouched for by its author, by the level they chose": async (state, env) => {
    const w = world(state, env);
    const { observation } = await w.done("ann", recordObservation, {
      words: "Nobody voted.",
      observedAt: "2026-12-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    } as never);
    const draft = await drafted(w, [await finding(w, [observation])], []);
    const made = await composed(w, draft);
    assert.deepEqual(wanted(made, "materials"), ["credit"]);
    const [one] = made.evidence.facts.materials ?? [];
    if (one?.is !== "observation") assert.fail("no account");
    assert.deepEqual([one.source, one.attestations[0].by, one.travels.as], [null, "member", "whole"]);
    assert.doesNotMatch(JSON.stringify(one), /"ann"/);
  },
});
