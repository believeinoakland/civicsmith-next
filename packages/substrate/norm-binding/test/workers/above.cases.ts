// The bodies that a body is part of, at any remove, by the lines the reader gives.

import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bodiesAbove, type PartLine } from "../../contract.ts";
import { entity, refusedWith, value, type World, world } from "./support.ts";

const DAY = "2020-06-01";
const day = (valid: [string | null, string | null], shownOn: string | null = null) =>
  ({ valid: { valid: { from: valid[0], to: valid[1], precision: "day", zone: "America/Halifax" } }, shownOn }) as const;
const HOLDS = day(["2010-01-01", "2030-12-31"]);
const UNKNOWN = day([null, null], "2018-06-01");
const ENDED = day(["2010-01-01", "2015-12-31"]);

/** Adds a line, named as given, from one body to another. */
function part(
  w: World,
  name: string,
  from: EntityId,
  to: EntityId,
  days: Omit<PartLine, "line" | "of">,
  hidden = false,
) {
  w.parts.push({ from, line: { line: name as Id<string>, of: to, ...days }, ...(hidden ? { hidden: true } : {}) });
}
const read = (w: World, body: EntityId, date: string | null = DAY, ctx = w.ctx.ann) =>
  value(bodiesAbove(w.bindings, ctx, { body, date }));
const told = (w: World, body: EntityId, date: string | null = DAY, ctx = w.ctx.ann) =>
  read(w, body, date, ctx).above.map((one) => [one.body, one.part, [...one.lines].sort()]);

export const Cases = casesObject({
  // canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
  // canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
  "each step is judged by itself: an unknown one leaves the way so, one that ended ends it, and a body reached for certain by any way is; with no day every line on every way is told":
    async (s) => {
      const w = await world(s);
      const [unit, division, department, city, county] = [
        await entity(w, "body", "Dive unit"),
        await entity(w, "body", "Harbour division"),
        await entity(w, "body", "Port department"),
        await entity(w, "body", "Port Ellery"),
        await entity(w, "body", "Ellery County"),
      ];
      part(w, "L1", unit, division, HOLDS);
      part(w, "L1b", unit, division, UNKNOWN);
      part(w, "L2", division, department, UNKNOWN);
      part(w, "L3", department, city, HOLDS);
      part(w, "L4", city, county, ENDED);
      assert.deepEqual(told(w, unit), [
        [division, "yes", ["L1"]],
        [department, "not_known", ["L1", "L1b", "L2"]],
        [city, "not_known", ["L1", "L1b", "L2", "L3"]],
      ]);
      part(w, "L5", division, city, HOLDS);
      const firstThenById = [department, city].sort();
      const byWay = new Map([
        [department, [department, "not_known", ["L1", "L1b", "L2"]]],
        [city, [city, "yes", ["L1", "L5"]]],
      ]);
      assert.deepEqual(told(w, unit), [[division, "yes", ["L1"]], ...firstThenById.map((one) => byWay.get(one))]);
      const all = new Map(told(w, unit, null).map(([body, ...rest]) => [body, rest]));
      assert.deepEqual(all.get(county), ["not_known", ["L1", "L1b", "L2", "L3", "L4", "L5"]]);
      assert.deepEqual(all.get(city), ["not_known", ["L1", "L1b", "L2", "L3", "L5"]]);
      const [went, above] = ["DOC-2026-0901", "DOC-2026-0902"].map(
        (document) => ({ went: "document", document: document as Id<string>, on: "2026-12-20" }) as const,
      );
      assert.ok(went !== undefined && above !== undefined);
      w.partsGone
        .set(unit, went)
        .set(city, above)
        .set(county, { ...above, document: "DOC-2026-0903" as Id<string> });
      assert.deepEqual(read(w, unit).removed, [went, above], "of the body and of each above it that day");
      refusedWith(
        bodiesAbove(w.bindings, w.ctx.ann, { body: "ENT-2026-9999" as EntityId, date: DAY }),
        "entity_unknown",
      );
      refusedWith(bodiesAbove(w.bindings, w.ctx.ann, { body: unit, date: "2020-06-31" }), "date_malformed");
    },

  // canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "a circle leads nobody to itself, and an office that was corrected is one with the one read in its place, below and above":
    async (s) => {
      const w = await world(s);
      const [office, former, bureau, city] = [
        await entity(w, "body", "Audit office"),
        await entity(w, "body", "Office of audit"),
        await entity(w, "body", "Oversight bureau"),
        await entity(w, "body", "Port Ellery"),
      ];
      w.corrected.set(former, office);
      part(w, "L1", former, bureau, HOLDS);
      part(w, "L2", bureau, city, HOLDS);
      part(w, "L3", city, former, HOLDS);
      part(w, "L4", city, bureau, HOLDS);
      part(w, "L5", former, office, HOLDS);
      const above = [
        [bureau, "yes", ["L1"]],
        [city, "yes", ["L1", "L2"]],
      ];
      assert.deepEqual([told(w, office), told(w, former)], [above, above]);
      assert.deepEqual(
        told(w, city).map(([body]) => body),
        [bureau, office].sort(),
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line that the call may not see changes nothing it is told, whatever the line would show or leave open": async (
    s,
  ) => {
    const w = await world(s);
    const [office, city, county] = [
      await entity(w, "body", "Harbour office"),
      await entity(w, "body", "Port Ellery"),
      await entity(w, "body", "Ellery County"),
    ];
    part(w, "L1", office, city, day([null, null], "2018-06-01"));
    part(w, "L2", office, city, day([null, null], "2022-06-01"));
    const both = () => [DAY, null].map((date) => read(w, office, date, w.ctx.bo));
    const before = both();
    part(w, "L3", office, city, day([null, "2019-06-30"]), true);
    part(w, "L4", office, county, HOLDS, true);
    assert.deepEqual(both(), before);
    assert.deepEqual(told(w, office), [
      ...[
        [city, "not_known", ["L1", "L2", "L3"]],
        [county, "yes", ["L4"]],
      ].sort(([a], [b]) => (String(a) < String(b) ? -1 : 1)),
    ]);
  },
});
