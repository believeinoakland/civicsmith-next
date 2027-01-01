// What becomes of a kept text that quotes several things, each removed in its own way while a litigation hold stands.
import assert from "node:assert/strict";
import { destroyLocked, type LockJudged, registerLocks, removedWhileHeld, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDocument, type QuotedGone, removePassage, WITHHOLDING_PACKAGE, wayOfText } from "../../contract.ts";
import { actor, DAY, START, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "it goes by what befell each thing itself, not by what only hung on one, and follows nothing where that can't be told":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, memo] = [await w.bring("ann", "the line of a lease"), await w.bring("ann", "the line of a memo")];
      const first = await w.sends("bo", "To the clerk: the line of a lease. Yours.", { name: "first.txt" });
      const second = await w.sends("bo", "To the clerk: the line of a memo. Yours.", { name: "second.txt" });
      const judge = async ({ over }: { over: { form: string; bundle?: string } }): Promise<LockJudged> =>
        over.bundle === first || over.bundle === second ? "covered" : "locked";
      value(registerLocks(w.store, judge));
      const before = new Date(START).toISOString() as QuotedGone["at"];
      for (const [document, letter, ground] of [
        [lease, first, { ground: "confidential" }],
        [memo, second, { ground: "unlawful_to_hold" }],
      ] as const) {
        await w.pass(DAY);
        await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
        const words = ["To the clerk: ", { of: document }, ". Yours."] as const;
        const done = await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words });
        assert.equal(value(done).removed, "now");
      }
      const { store } = w.readings;
      const { removed } = removedWhileHeld(store, 0, 100);
      const { at } = removed.find(({ about }) => about.includes(second)) ?? assert.fail("nothing tells of the second");

      // As though each letter had gone in confidence before, and for good: what was told of it since was a passage's.
      const act = { ground: { ground: "confidential" }, by: actor("ann") } as const;
      const whole = (of: QuotedGone["of"]): QuotedGone => ({ of, at: before, act, isWhole: true });
      const part = (when: QuotedGone["at"]): QuotedGone => ({ of: second, at: when, act: null, isWhole: false });
      const way = (gone: readonly QuotedGone[], isAll = true) => {
        const { destroyed, follows } = wayOfText(store, gone, isAll);
        return destroyed?.ground.ground ?? follows?.of ?? null;
      };
      assert.equal(way([whole(first), whole(lease)]), lease);
      assert.equal(way([whole(second)]), second);
      assert.equal(way([whole(second)], false), null);
      assert.equal(way([whole(second), part(before)]), null);
      assert.equal(way([whole(second), part(before), whole(lease)], false), lease);
      assert.equal(way([whole(lease), part(at)]), "unlawful_to_hold");
      // A removal that only names a thing says nothing of how that went, though it was unlawful to hold.
      assert.equal(way([whole(memo), whole(lease)]), lease);
      assert.equal(way([whole(memo)]), memo);
      // One gone for good under the hold carries nothing away with it of one that nothing is known of.
      assert.equal(way([whole(memo), whole(second)]), second);
      const producedBy = { component: WITHHOLDING_PACKAGE.name, version: "0.1.0" };
      value(
        transact(store, { producedBy, actor: actor("ann") }, (tx) => {
          destroyLocked(tx, lease, { ground: "unlawful_to_hold" }, actor("ann"));
          return { ok: true, value: true } as const;
        }),
      );
      assert.equal(way([whole(memo), whole(lease)]), "unlawful_to_hold");
    },
});
