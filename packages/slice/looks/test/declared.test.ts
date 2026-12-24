// What looks declares of its tables, held to what its contract says may leave and what may be cleared.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRONTIER_CHANNELS, LOOKS_PACKAGE, LOOKS_READINGS } from "../contract.ts";

const { tables } = LOOKS_PACKAGE;

// canon:cntv9f — A lead is readable by its author and those it was shared with
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
test("the tables that hold every lead, private ones among them, and what they alone could tell of never leave; everything else does", () => {
  const never = tables.filter((table) => table.exportClass === "never").map((table) => String(table.name));
  assert.deepEqual(never.sort(), [
    "feed_place",
    "forgotten",
    "lead",
    "lead_answered",
    "lead_look",
    "lead_look_words",
    "lead_share",
    "lead_words",
    "removed_under_hold",
    "share_reason",
    "started",
  ]);
  assert.ok(tables.every((table) => table.exportClass !== "administrators_only" && table.derivedFrom.length === 0));
});

// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:0c6kn6 — Purge
test("no table of looks names a bundle, so only a purge of the whole store clears one; what was taken from a source names it; and each table of looks is append-only", () => {
  const naming = tables.filter((table) => table.bundleColumn !== null).map((table) => String(table.name));
  assert.deepEqual(naming.sort(), ["look_found", "look_words"]);
  for (const name of ["look", "lead_look"])
    assert.equal(tables.find((table) => String(table.name) === name)?.mode, "append-only");
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => String(table.name));
  assert.equal(LOOKS_READINGS.owner, LOOKS_PACKAGE.name);
  assert.deepEqual(Object.keys(LOOKS_READINGS.tables).sort(), travelling.sort());
});

// canon:622vw6 — A derived frontier is blind where the held documents are, and the authored lead is the only channel outside
test("a member's lead feeds the internet level alone", () => {
  const levels = Object.entries(FRONTIER_CHANNELS).filter(([, channels]) => channels.includes("lead"));
  assert.deepEqual(
    levels.map(([level]) => level),
    ["internet"],
  );
});
