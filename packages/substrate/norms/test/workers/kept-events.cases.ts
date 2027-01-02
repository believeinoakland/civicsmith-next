// The events that norms, relations and overrides name, answered by the ids they were kept by, once those were joined.
import assert from "node:assert/strict";
import { type Event, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { normEvents, recordKnownThrough, roleKinds, writeOverride, writeRelation } from "../../contract.ts";
import { captured, event, norm, on, page, portion, value, whole, world, wrote } from "./support.ts";

const reason = "It says so.";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm, a relation and an override answer the events they were kept by, whatever those were joined into since":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const [first, second, third] = [await event(w), await event(w), await event(w)];
      const period = { start: { stated: true, event: first.id }, end: on("2030-12-31", page(doc, 0)) };
      const law = await norm(w, { period, basis: { enactment: { event: second.id } } }, doc);
      const order = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
      await portion(w, order, "1");
      await portion(w, law, "2");
      const relation = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          from: { norm: order.id, path: null },
          to: { norm: law.id, path: null },
          cites: whole(doc),
          effective: { event: first.id },
          detail: null,
          reason,
          proposal: null,
        }),
      );
      const override = value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          by: { norm: order.id, path: "1" as never },
          target: { norm: law.id, path: "2" as never },
          until: { event: second.id },
          cites: whole(doc),
          reason,
        }),
      );
      const through = await wrote(w, recordKnownThrough, {
        norm: law.id,
        through: "2026-12-01",
        source: whole(doc),
        reason,
      });
      const join = (keep: Event, absorb: Event) =>
        wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One vote, entered twice." });
      await join(second, first);
      await join(third, second);

      const kept = (...of: Parameters<typeof normEvents>[1]) => normEvents(w.norms, of);
      assert.deepEqual(kept(law.id), [
        { event: first.id, at: law.at },
        { event: second.id, at: law.at },
      ]);
      assert.deepEqual(kept(relation.id), [{ event: first.id, at: relation.at }]);
      assert.deepEqual(kept(override.id), [{ event: second.id, at: override.at }]);
      assert.equal(kept(law.id, order.id, relation.id, override.id, through.id).length, 4);
      assert.deepEqual(kept(order.id, through.id), []);
    },
});
