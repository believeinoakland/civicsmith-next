// What a search is told of what stands beside a norm: the bodies that its adoptions, impositions and benchmark
// declarations name, and who recorded one at a passage.

import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import { captured, entity, norm, value, whole, world, wrote } from "./support.ts";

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
});
