// What norms read that go by an event which Bo withdrew as recorded by mistake, and which somebody else reads by a paper
// that he can't see, once another event, which he reads, is joined into it.
import assert from "node:assert/strict";
import { attest, bringEventBack, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  inForce,
  overridesAt,
  recordKnownThrough,
  relationsAt,
  roleKinds,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  captured,
  event,
  hiddenEvent,
  norm,
  on,
  page,
  portion,
  readOf,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm that ends, is repealed or is displaced at an event withdrawn for somebody can't be told to be in force once another is joined into that, and names neither":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const vote = (await hiddenEvent(w, "2024-05-01")).id;
      const attestation = { testimony: { basis: "I was there.", date: "2024-05-01" } };
      await wrote(w, attest, { event: vote, attestation });
      const other = (await event(w, "2024-04-01")).id;
      const doc = captured(w);
      const [start, end] = [on("2020-01-01", page(doc, 0)), on("2030-12-31", page(doc, 0))];
      const until = { period: { start, end: { stated: true, event: vote } } };
      const ended = await norm(w, { kind: "policy", citation: "HSO 4/22", ...until }, doc);
      await wrote(w, recordKnownThrough, { norm: ended.id, through: "2026-12-01", source: whole(doc), reason });
      const law = await norm(w, { period: { start, end } }, doc);
      const order = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
      await portion(w, order, "1");
      await portion(w, law, "2");
      const cites = whole(doc);
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          ...{ from: { norm: order.id, path: null }, to: { norm: law.id, path: null }, cites },
          ...{ effective: { event: vote }, detail: null, reason, proposal: null },
        }),
      );
      const [by, target] = [
        { norm: order.id, path: "1" as never },
        { norm: law.id, path: "2" as never },
      ];
      value(await writeOverride(w.layers.policies, w.ctx.ann, { by, target, until: { event: vote }, cites, reason }));
      const date = "2024-01-01";
      const told = () =>
        [ended.id, law.id].map((one) => {
          const { answer, reason: why } = value(inForce(w.norms, bo, { norm: one, path: null, date }));
          return [answer, why];
        });
      const over = () =>
        value(overridesAt(w.norms, bo, { ...target, date })).map(({ override, ends }) => [override.until, ends]);
      assert.deepEqual(
        told().map(([answer]) => answer),
        ["in_force", "in_force"],
      );
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." }, bo);
      const undated = ["undetermined", { eventUndated: vote }];
      assert.deepEqual(told(), [undated, undated]);
      assert.deepEqual(over(), [[{ event: vote }, [{ by: vote, ended: "undetermined" }]]]);

      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: vote, absorb: other, reason: "They are one." });
      const undecided = [ended.id, law.id].map((one) => ["undetermined", { noVersionDecides: [one] }]);
      assert.deepEqual(told(), undecided);
      assert.deepEqual(over(), [[{ withdrawn: true }, [{ by: order.id, ended: "undetermined" }]]]);
      const read = [(await readOf(w, ended.id, bo)).norm, value(relationsAt(w.norms, bo, law.id, "temporal"))] as const;
      assert.deepEqual(read[0].period.end, { stated: false, removed: [], withdrawn: true });
      assert.deepEqual(
        read[1].map(({ effective }) => effective),
        [null],
      );
      assert.ok(![vote, other].some((one) => JSON.stringify(read).includes(one)));

      await wrote(w, bringEventBack, { event: vote }, bo);
      assert.deepEqual(
        told().map(([answer]) => answer),
        ["in_force", "in_force"],
      );
    },
});
