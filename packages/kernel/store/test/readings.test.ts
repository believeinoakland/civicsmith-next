// The readings packages' tables share, which an export's two sides follow alike.
import assert from "node:assert/strict";
import { test } from "node:test";
import { versionsReading } from "../contract.ts";

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a table of versions reads as each item's history, from the first number it can hold, and a row it cannot read is null", () => {
  const { says, read } = versionsReading("rule", "name", "version", 2);
  assert.deepEqual(says, ["history"]);
  const nothing = { names: [], texts: [], wholes: [], standsAt: [] };
  assert.deepEqual(read({ name: "pair", version: 2 }, "meaning"), {
    ...nothing,
    history: [{ item: "rule:pair", entry: "2", place: 1, base: null }],
  });
  assert.deepEqual(read({ name: "pair", version: 4 }, "meaning"), {
    ...nothing,
    history: [{ item: "rule:pair", entry: "4", place: 3, base: "3" }],
  });
  for (const row of [{ name: "pair", version: 1 }, { name: "pair", version: 2.5 }, { name: "", version: 2 }, {}])
    assert.equal(read(row, "meaning"), null);
});
