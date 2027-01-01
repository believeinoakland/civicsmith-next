// What published editions state, as it is read before something that they rest on is withdrawn: an event, something
// recorded beside a rule, and that an office is part of a body. From given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { Line } from "@civicsmith/substrate-organisations";
import { type Reading, together } from "@civicsmith/ui-shell";
import { editionSays, type Stated, statedBy } from "../src/edition-says.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { linesOn, partIn } from "../src/person-lines.ts";
import type { Part } from "../src/person-page.ts";
import { standard } from "../src/standard.ts";
import { timeline } from "../src/timeline.ts";
import { asksOf, shown } from "./shown.ts";

const read = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const stated = (thing: string, edition = 1): Stated[number] =>
  ({
    ...{ thing, case: "CASE-2026-0001-lease", edition, title: "The lease", determination: "DETR-1" },
    ...{ norm: "STD-1", portion: null, reads: "not_followed", says: `WHAT EDITION ${edition} SAYS.` },
  }) as unknown as Stated[number];
const SAYS = "screen.matter.edition-says";
/** What `editionSays` draws of a reading, by itself. */
const drawn = (reading: Reading<Stated> | undefined) =>
  shown({ memory: {}, draw: () => together(editionSays(reading, "x")) }, null, {});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("each edition is told of with the way to it, and that it couldn't be read is never nothing", () => {
  const two = drawn(read([stated("EVT-2"), stated("EVT-2", 2)]));
  assert.deepEqual([two.says(SAYS), two.says(`${SAYS}-then`), two.says(`${SAYS}-rest`)], [2, 1, 0]);
  assert.ok(
    two.text.includes("WHAT EDITION 2 SAYS.") && two.text.includes("/public/cases/CASE-2026-0001-lease/editions/2"),
  );
  const five = drawn(read([1, 2, 3, 4, 5].map((one) => stated("EVT-2", one))));
  assert.deepEqual([five.says(SAYS), five.says(`${SAYS}-rest`)], [5, 1]);
  assert.equal(drawn({ is: "unreached" }).says(`${SAYS}-unread`), 1);
  for (const none of [undefined, read([])]) assert.ok(!drawn(none).text.includes(SAYS));
});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("an event's withdrawal and a rule's page ask for it by their own ids", () => {
  assert.ok(!("stated" in asksOf(timeline, "EVT-2")));
  for (const ask of [asksOf(timeline, "EVT-2", { form: "withdraw" }), asksOf(standard, "STD-1")])
    assert.ok(ask["stated"]?.includes(OPS.rulesPublished.name));
});

const NAMES: Names = {
  entity: (id) => ({ label: id, kind: "office" }),
  document: () => "unseen",
  event: () => "unseen",
};
const line = (kind: string, from: string, to: string): Line =>
  ({
    ...{ id: `LIN-${from}`, kind, title: null, capacity: null, role: null, from: { entity: from }, to: { entity: to } },
    ...{ valid: { valid: { from: null, to: null } }, assertion: { scale: "testimony", letter: "D", author: "ann" } },
    ...{ basis: { testimony: { author: "ann", statement: "x" } }, ends: null, machineWritten: false, withdrawn: null },
  }) as unknown as Line;
/** The lines at a body, and how often what is stated stands among them. */
const linesAt = (...items: readonly Line[]) => {
  const more = {
    lines: read({ given: { items, next: null, removed: [] }, names: NAMES }),
    stated: read({ each: [read([stated("ENT-1"), stated("ENT-2")])] }),
  };
  const draw = (view: unknown) =>
    linesOn({ entity: { id: "ENT-9", kind: "body" }, more, view } as unknown as Part, null);
  return shown({ memory: { turned: { lines: [] } }, draw: draw as never }, "ENT-9", {});
};

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("before a line is withdrawn it is told only where an office is part of something by it, and of that office alone", () => {
  const parts = linesAt(line("part_of", "ENT-2", "ENT-9"), line("part_of", "ENT-3", "ENT-9"));
  assert.deepEqual([parts.says(SAYS), parts.of(OPS.withdrawLine).length], [1, 2]);
  assert.equal(linesAt(line("funds", "ENT-2", "ENT-9")).says(SAYS), 0);
  const gone = { ...line("part_of", "ENT-2", "ENT-9"), withdrawn: { by: "ann", at: "x", reason: null } };
  assert.equal(partIn(gone as unknown as Line), null);
  assert.equal(statedBy({ is: "waiting" }, "ENT-2")?.is, "waiting");
});
