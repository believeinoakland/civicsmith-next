// What a litigation hold keeps of a question its member cleared: they are answered as though none stood.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { clearStanding, standingNews, stopStanding } from "../../contract.ts";
import { asks, listed, newsOf, searchFor } from "./asks.ts";
import { DAY, everyRow, id, MINUTE, TIPS, world } from "./support.ts";

const team = searchFor("marina", { lanes: ["team"] });

export const Cases = casesObject({
  // canon:z00r6r — Sight: discoverable and hidden
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
  "clearing answers its member alike whether a hold stands, stands on their project or can't be told of, and what one keeps goes once none does":
    async (state, env) => {
      const w = await world(state, env, { assistant: true });
      const record = await asks(w, { ask: team, read: true });
      const over = await asks(w, { ask: team, over: { kind: "project", item: TIPS } });
      const free = await asks(w, { ask: team });
      await w.note({ title: "The marina" });
      await w.pass(DAY);
      assert.equal((await newsOf(w)).length, 3);
      const all = [free, record, over].map(({ question }) => question);
      const needs = async () => Promise.all(all.map(async (one) => await w.needs("ann", id(one))));
      const before = await needs();
      const isHeld = () => all.map((one) => everyRow(w).includes(one));
      const clear = (question: string) => w.done("ann", clearStanding, { question });

      assert.deepEqual(await clear(free.question), { cleared: true });
      w.here.holds.set("whole", null).set(TIPS, true);
      assert.deepEqual((await needs()).slice(1), before.slice(1), "what the act needs tells of no hold either");
      assert.deepEqual(await clear(record.question), { cleared: true });
      assert.deepEqual(await clear(over.question), { cleared: true });
      assert.ok(w.reader.closed.includes(record.question), "nothing more is read for it");
      assert.deepEqual(isHeld(), [false, true, true]);

      await w.note({ title: "The marina, again" });
      w.here.holds.set("whole", true);
      await w.pass(2 * DAY);
      assert.deepEqual([await listed(w), await newsOf(w), await w.items("ann")], [[], [], []]);
      for (const question of all) {
        assert.equal(await w.refused("ann", clearStanding, { question }), "standing_unknown");
        assert.equal(await w.refused("ann", stopStanding, { question }), "standing_unknown");
        assert.equal(await w.refused("ann", standingNews, { question, after: null, limit: 5 }), "standing_unknown");
      }
      assert.deepEqual(isHeld(), [false, true, true]);

      w.here.holds.clear();
      await w.pass(DAY + MINUTE);
      assert.equal(everyRow(w), "[]");
    },

  // canon:z00r6r — Sight: discoverable and hidden
  "a question cleared twice at once is answered alike whether or not a hold keeps it": async (state, env) => {
    const w = await world(state, env);
    const free = await asks(w);
    const held = await asks(w, { over: { kind: "project", item: TIPS } });
    w.here.holds.set(TIPS, true);
    for (const { question } of [free, held]) {
      const clear = () => w.refused("ann", clearStanding, { question });
      assert.deepEqual((await Promise.all([clear(), clear()])).sort(), ["accepted", "standing_unknown"]);
    }
  },
});
