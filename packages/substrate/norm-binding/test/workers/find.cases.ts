// What a search is told of what stands beside a norm: the bodies that its adoptions, impositions and benchmark
// declarations name, and who recorded one at a passage.

import assert from "node:assert/strict";
import { findIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import { NORMS_PACKAGE } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareBenchmark, recordAdoption, recordImposition, recordOutside, withdrawBinding } from "../../contract.ts";
import { captured, entity, norm, PROJECT_A, page, value, whole, world, wrote } from "./support.ts";

const NOTHING = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "a search finds a norm by a body it was declared a benchmark for, or imposed on": async (s) => {
    const w = await world(s);
    const [board, school] = [await entity(w), await entity(w, "institution", "Port Ellery School Committee")];
    const doc = captured(w);
    const law = await norm(w, { kind: "statute" }, doc);
    const standard = await norm(w, { kind: "standard", citation: "MHS 101" });
    await wrote(w, declareBenchmark, { norm: law.id, body: school, reason: "Compared against it." });
    await wrote(w, recordImposition, {
      takes: { whole: true },
      norm: standard.id,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(doc),
      reason: "It says so.",
    });
    const found = (body: string) =>
      value(
        findIn(w.reader, w.ctx.ann, NORMS_PACKAGE.name, {
          ...NOTHING,
          entities: [body as never],
          order: null,
          after: null,
          limit: 50,
        }),
      ).items.map((one) => [one.record, one.concerns]);
    assert.deepEqual(found(school), [[law.id, [school]]]);
    assert.deepEqual(found(board), [[standard.id, [board]]]);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "what is recorded at a passage names the norm adopted and who recorded it, but to whoever may not see the act":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const order = await norm(
        w,
        { kind: "policy", citation: "HSO 4/21", issuer: { entity: board }, restrictedTo: [PROJECT_A] },
        doc,
      );
      const standard = await norm(w, { kind: "standard", citation: "MHS 101" });
      const adoption = await wrote(w, recordAdoption, {
        takes: { whole: true },
        norm: standard.id,
        body: null,
        act: { norm: order.id },
        cites: page(doc, 3),
        from: { date: "2025-01-01" },
        detail: null,
        reason: "Adopted.",
      });
      const at = (ctx = w.ctx.ann) =>
        value(
          recordedAtIn(w.reader, ctx, NORMS_PACKAGE.name, {
            document: doc,
            extents: [page(doc, 3).extent as never],
            limit: 10,
          }),
        ).items.filter((one) => one.record === standard.id);
      assert.deepEqual(
        at().map((one) => one.recordedBy),
        [adoption.by],
      );
      assert.deepEqual(at(w.ctx.bo), []);
      await wrote(w, withdrawBinding, { fact: adoption.id, reason: "Read wrongly." });
      assert.deepEqual(at(), []);
      const outside = { of: { norm: standard.id }, body: board, cites: page(doc, 3), from: null, to: null };
      const { by } = await wrote(w, recordOutside, { ...outside, reason: "It says so." });
      assert.deepEqual(
        at().map((one) => one.recordedBy),
        [by],
      );
    },
});
