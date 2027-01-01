// That an owner is told where the office whose act a case judges has another of its name in the registry.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { createEntity } from "@civicsmith/substrate-entities";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import { judgedAct } from "./judged-act.ts";
import { CODE, judged, normIn } from "./support.ts";
import { slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "an owner is told that the office judged has another of its name, while the case gives no number of it and the two aren't one":
    async (state, env) => {
      const w = world(state, env);
      // By the name that the determination of these cases gives the office (`ruled.ts`).
      const named = async (kind: string) =>
        (await w.done("ann", createEntity, { kind, label: "the Port Board", aliases: [] })).entity;
      const office = await named("office");
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const norm = await normIn(w, code, {});
      const { determination, compose } = await judgedAct(w, { norm, citedAs: "Code 1", office }, "2026-03-03");
      const told = async () => {
        const made = await compose();
        const { notices } = await judged(w, made);
        const facts = JSON.stringify(made.evidence.facts);
        return [notices.filter(({ notice }) => notice === "office_alike"), facts] as const;
      };
      const [none] = await told();
      assert.deepEqual(none, []);
      await named("movement");
      assert.deepEqual((await told())[0], [], "what holds no office is no other office");

      const other = await named("office");
      const [alike, facts] = await told();
      assert.deepEqual(alike, [{ notice: "office_alike", determination }]);
      assert.ok(!facts.includes(other), "the case says nothing of the other");

      // By a number of its own a reader knows which it is.
      const slots = slotsOf(w);
      const plain = slots.determined ?? assert.fail("nothing is determined");
      const numbers = [{ scheme: "port/offices/number", value: "4411" }];
      slots.determined = {
        ...plain,
        determinations: plain.determinations.map((one) => ({
          ...one,
          act: { ...one.act, named: { ...one.act.named, office: { ...one.act.named.office, numbers } } },
        })),
      };
      assert.deepEqual((await told())[0], []);
      slots.determined = plain;
      assert.deepEqual((await told())[0], alike);

      await w.done("ann", correctOffice, { office: other as Id<string>, to: office });
      await w.settle();
      assert.deepEqual((await told())[0], [], "corrected, the two are one");
    },
});
