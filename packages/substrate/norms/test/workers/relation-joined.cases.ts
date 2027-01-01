// A policy's first day and a relation that were recorded by an event that only some see, once that was joined with one that
// everybody sees: whoever didn't know it reads both as before, and nothing tells them that there was another.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { inForce, type Norm, type NormId, relationsOf, roleKinds, writeRelation } from "../../contract.ts";
import {
  act,
  captured,
  event,
  givesWay,
  hiddenEvent,
  norm,
  on,
  page,
  readOf,
  released,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const DAY = "2024-05-01";
const UNSTATED = ["undetermined", { stated: false, removed: [] }];

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "what was recorded by an event before it was joined with another is told to whoever knew it by that, and what is recorded since to all, each by the id they know":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const doc = captured(w);
      const from = (vote: string, n: number) => ({
        ...{ kind: "policy", citation: `HSO 4/${n}` },
        period: { start: { stated: true, event: vote }, end: on("2030-12-31", page(doc, 0)) },
      });
      const told = async ({ id }: Norm, ctx: CallContext) => {
        const { answer } = value(inForce(w.norms, ctx, { norm: id as NormId, path: null, date: "2025-06-01" }));
        return [answer, (await readOf(w, id, ctx)).norm.period.start];
      };
      const amends = roleKinds(w.norms).amends;
      if (amends === undefined) assert.fail("the role is claimed");
      const law = await norm(w, { citation: "Harbour notice 30" });
      /** A law whose own text says that it amends the other from an event on. */
      const amended = async (vote: string, citation: string, text = captured(w)) => {
        const by = await norm(w, { citation }, text);
        const given = {
          ...{ kind: amends, from: { norm: by.id, path: null }, to: { norm: law.id, path: null } },
          ...{ cites: whole(text), effective: { event: vote }, detail: null, reason: "It says so.", proposal: null },
        };
        value(await writeRelation(w.layers.law, ann, given as never));
      };
      const relations = async (ctx: CallContext) => {
        const asked = { norm: law.id, set: "temporal", side: "to", withdrawn: true, after: null, limit: 10 };
        return value(await act(w, relationsOf, asked, ctx)).items.map(({ effective }) => effective);
      };
      const removed = async (ctx: CallContext) =>
        ((await readOf(w, law.id, ctx)).norm.removed ?? []).map(({ document }) => document);

      // Of the two joined, the hidden one is absorbed the first time and kept the second.
      const [limited, open] = [(await hiddenEvent(w, DAY)).id, (await event(w, DAY)).id];
      const [other, seen] = [(await hiddenEvent(w, DAY)).id, (await event(w, DAY)).id];
      const first = await released(w, whole(doc), from(limited, 21));
      const second = await released(w, whole(doc), from(other, 22));
      const letter = captured(w);
      await amended(limited, "Harbour notice 31", letter);
      w.clock.advance(1000);
      const reason = "They are one vote.";
      await wrote(w, mergeEvents, { keep: open, absorb: limited, reason });
      await wrote(w, mergeEvents, { keep: other, absorb: seen, reason });
      w.clock.advance(1000);
      const begins = (vote: string) => ["in_force", { stated: true, event: vote }];
      assert.deepEqual([await told(first, ann), await told(second, ann)], [begins(limited), begins(other)]);
      assert.deepEqual([await told(first, bo), await told(second, bo)], [UNSTATED, UNSTATED]);
      assert.deepEqual([await relations(ann), await relations(bo)], [[{ event: limited }], []]);

      const third = await norm(w, from(limited, 23), doc);
      const fourth = await norm(w, from(other, 24), doc);
      await amended(limited, "Harbour notice 32");
      assert.deepEqual([await told(third, ann), await told(fourth, ann)], [begins(limited), begins(other)]);
      assert.deepEqual([await told(third, bo), await told(fourth, bo)], [begins(open), begins(seen)]);
      const its = { event: limited };
      assert.deepEqual([await relations(ann), await relations(bo)], [[its, its], [{ event: open }]]);

      // What went of the relation that Bo isn't told of isn't told to them either, though they see the letter.
      await givesWay(w, letter, { ground: "confidential" });
      assert.deepEqual([await removed(ann), await removed(bo)], [[letter], []]);
    },
});
