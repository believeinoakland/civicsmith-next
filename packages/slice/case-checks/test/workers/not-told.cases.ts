// What nobody is told of a prepared case: that another project recorded something of its rule, or of its office, by papers of
// its own, which makes no difference on the day of the act that the case speaks of.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { recordLine } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { judgedAct, lookedAt } from "./judged-act.ts";
import { answersOf, bound, disclosed, eventOn, first, LAST, office, reason, repeals, theirs } from "./rules-by.ts";
import { CODE, kept, normIn, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a repeal, an adoption and a line above the office that only another project may see leave a prepared case as it is, and tell nobody to look again, while they are of other days than its act; and one of that day is a conflict":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const citation = "Harbour rules 41";
      const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
      const norm = await normIn(w, code, { kind: "policy", citation, issuer: { entity: board }, period });
      const target = { target: { kind: "standard", norm, portion: null } } as never;
      const rule = { norm, citedAs: citation, office: board };
      const { compose } = await judgedAct(w, rule, "2020-06-10", { rests: [target], looked: [code] });
      const made = await compose();
      assert.deepEqual([wants(made), answersOf(made), disclosed(made)], [[], ["binds"], []]);
      assert.deepEqual(lookedAt(w, kept(made)), [[], false]);

      await repeals(w, await theirs(w, "Order 1", "2031-01-01"), norm, "2031-01-01");
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(made)), [[], false], "a repeal of 2031");
      const { document: vote } = await bring(w, "The Board votes on 1 January 2031.", { limitedTo: [DUES] });
      const event = await eventOn(w, vote, "2031-01-01");
      await w.done("ann", recordAdoption, {
        ...{ takes: { whole: true }, norm, body: board, act: { event }, from: { event } },
        ...{ cites: first(vote), detail: null, reason },
      } as never);
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(made)), [[], false], "an adoption");
      const { entity: city } = await w.done("ann", createEntity, { kind: "office", label: "City", aliases: [] });
      const { document: letter } = await bring(w, "The Board is the City's from 2031.", { limitedTo: [DUES] });
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from: board, to: city, role: null, capacity: null, title: null },
        valid: { valid: { from: "2031-01-01", to: "2040-12-31", precision: "day", zone: "America/Halifax" } },
        basis: { passage: first(letter) },
      } as never);
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(made)), [[], false], "a line above the office");
      assert.deepEqual(disclosed(await compose()), []);

      await repeals(w, await theirs(w, "Order 2", "2020-02-01"), norm, "2020-02-01");
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(made)), [["conflict_moved"], false]);
      assert.equal(disclosed(await compose()).length, 2, "at the leg, and of the act");
    },
});
