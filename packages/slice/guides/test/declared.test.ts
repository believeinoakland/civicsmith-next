// What guides publishes of its tables and its acts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.GUIDES_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table is exported, where each guide stands as its rule alone, and each whose rows travel has a reading", () => {
  assert.ok(tables.every(({ exportClass }) => exportClass === "exported"));
  const derived = tables.filter(({ derivedFrom }) => derivedFrom.length > 0);
  assert.deepEqual(
    derived.map(({ name, derivedFrom }) => [String(name), derivedFrom.map(String)]),
    [["standing", ["guide", "guide_text", "act"]]],
  );
  const travelling = tables.filter((table) => !derived.includes(table)).map(({ name }) => String(name));
  assert.equal(contract.GUIDES_READINGS.owner, contract.GUIDES_PACKAGE.name);
  assert.deepEqual(Object.keys(contract.GUIDES_READINGS.tables).sort(), travelling.sort());
});

// canon:28aawv — The append-only surfaces
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
test("what a guide says, each act on it and each review are only added to", () => {
  const only = tables.filter(({ mode }) => mode === "append-only").map(({ name }) => String(name));
  assert.deepEqual(only.sort(), [
    "act",
    "act_reason",
    "aside_reason",
    "guide",
    "guide_text",
    "proposal_text",
    "review",
    "review_words",
    "under_hold",
  ]);
});

// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
test("each act is a member's alone, has a dry run and publishes its weight, and only sharing reaches outside", () => {
  const acts = Object.values(contract)
    .filter((item) => typeof item === "object" && "description" in item)
    .map((item) => describeOp(item as typeof contract.writeGuide))
    .filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes, dryRun }) => dryRun && classes.join() === "interface"));
  assert.deepEqual(Object.fromEntries(acts.map(({ name, weight }) => [name, [weight?.rung, weight?.effectOutside]])), {
    accept_guide_proposal: ["reversible", false],
    adopt_guide: ["reversible", false],
    expunge_guide_words: ["irreversible", false],
    retire_guide: ["terminal", false],
    review_guide: [null, false],
    set_aside_guide_proposal: ["reasoned", false],
    share_guide: ["reasoned", true],
    take_in_guide: ["reversible", false],
    withdraw_guide: ["reasoned", false],
    write_guide: ["reversible", false],
  });
});
