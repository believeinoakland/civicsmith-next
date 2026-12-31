// What crosses from this package to the one that keeps a candidate, and back: a conflict from its finding to the end of
// one of its sides; and what pairs are formed from, once documents go or a copy is put back.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import * as kernelStore from "@civicsmith/kernel-store";
import { concludeQuestion, withdrawLeg } from "@civicsmith/slice-citing";
import { expungeObservation, recordObservation } from "@civicsmith/slice-content";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { takeCopy } from "@civicsmith/workers-test/copies";
import * as C from "../../contract.ts";
import { asked, DAY, UNLAWFUL, world } from "./support.ts";

export const Cases = casesObject({
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "one a hidden project's run found is everybody's once taken up, and its question is handed back when a side is expunged":
    async (state, env) => {
      const w = await world(state, env);
      const measured = {
        work: "judgment",
        falseConflicts: { count: 0, of: 40 },
        found: { count: 12, of: 20 },
      } as const;
      C.registerMeasured(w.acts, () => measured);
      const [first, second] = [await w.read("It let the pier.\n"), await w.read("It let no pier.\n")];
      const about = await w.open("Was the pier let?");
      await w.cite(about, { document: first, place: null });
      await w.cite(about, { document: second, place: null }, { role: "cuts_against" });
      await w.settle();
      const { pairs } = await w.done("ann", C.pairsToCompare, { keys: null, about: null });
      const [pair] = pairs as readonly C.Pair[];
      if (pair === undefined) assert.fail("no pair");
      const { candidate } = await w.done("hidden", C.proposeJudgment, {
        request: null,
        proposal: {
          pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) },
          label: "world",
          quoted: { a: String(pair.a.words), b: String(pair.b.words) },
          reason: "It was let, or it was not.",
        },
      });
      if (candidate === null) assert.fail("not told");
      assert.equal(await w.refused("bo", C.takeUpCandidate, w.taking(candidate)), "candidate_unknown");
      assert.equal((await w.shown(candidate)).firstActOpens, true);
      const question = await w.takeUp(candidate);
      assert.equal((await w.shown(candidate, "bo")).takenUp?.question, question);
      const explored = { question, respect: "time_or_occasion", words: "Were these two years?" } as const;
      await w.done("bo", C.exploreRespect, { ...explored, drafted: null, project: null, about: [], acknowledged: [] });
      await w.version(question, "plain", "Both papers were found.");
      const concluding = async (version = "plain") => {
        const { seen } = await w.done("ann", readQuestion, { question });
        return {
          question,
          seen,
          version,
          falsifier: { none: true },
          drafted: null,
          againstOffice: { against: false },
        } as const;
      };
      assert.equal(await w.refused("ann", concludeQuestion, await concluding()), "concluded_elsewhere");

      await w.done("ann", expungeDocument, { document: second, ground: UNLAWFUL, reason: "It names a child." });
      assert.equal(await w.refused("ann", C.contradictionQuestion, { question }), "not_a_contradiction");
      await w.settle();
      assert.deepEqual([w.keeps(second), w.keeps(question)], [[], ["held_leg"]]);
      // Its members conclude it now as they would any other, on a version without what is gone.
      const { basis } = await w.done("ann", readQuestion, { question });
      const gone = basis.legs.find(
        (leg) => leg.role === (pair.a.document?.id === second ? "supports" : "cuts_against"),
      );
      if (gone === undefined) assert.fail("no leg");
      const withdrawing = { question, leg: gone.leg, reason: "What it cites is gone." };
      await w.done("ann", withdrawLeg, withdrawing);
      await w.version(question, "left", "One paper was found.");
      assert.equal(await w.refused("ann", concludeQuestion, await concluding("left")), "accepted");
      const none = { kind: "irreconcilable" } as const;
      const args = { ...(await concluding()), turnedOut: none };
      assert.equal(await w.refused("ann", C.concludeCandidate, args), "not_a_contradiction");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what pairs were formed from goes with an account expunged, though its question is written again after": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { observation } = await w.done("ann", recordObservation, {
      words: "I saw it let.",
      observedAt: "2026-05-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    });
    const question = await w.open("Was the pier let?");
    await w.cite(question, { document: observation, place: null });
    await w.settle();
    assert.deepEqual(w.keeps(observation), ["held_leg"]);
    const why = { ground: UNLAWFUL, reason: "It names a child." };
    await w.done("ann", expungeObservation, { observation, ...why } as never);
    await w.cite(question, { document: await w.read("It let the pier.\n"), place: null });
    await w.settle();
    assert.deepEqual(w.keeps(observation), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "what pairs are formed from travels as its rule and is worked out again from the feeds": async (state, env) => {
    const w = await world(state, env);
    await w.apart();
    const pairs = async () => (await w.done("ann", C.pairsToCompare, { keys: null, about: null })).pairs;
    const before = await pairs();
    assert.equal(before.length, 1);
    const copy = takeCopy(kernelStore as never, state, w.store as never, "slice-contradiction-acts" as never);
    const ours = copy.tables.filter((table) => table.owner === C.CONTRADICTION_ACTS_PACKAGE.name);
    const derived = ours.filter((table) => table.derivedFrom.length > 0).map((table) => table.table);
    assert.deepEqual([...C.CONTRADICTION_REBUILD.tables].sort(), derived.sort());
    // As a copy put back holds them: empty, with nothing said of how far any feed was read.
    for (const table of [...derived, "reached"])
      state.storage.sql.exec(`DELETE FROM meaning__slice_contradiction_acts__${table}`);
    assert.equal((await pairs()).length, 0);
    assert.equal(C.CONTRADICTION_REBUILD.rebuild(null), null);
    await w.pass(DAY);
    assert.deepEqual(await pairs(), before);
  },
});
