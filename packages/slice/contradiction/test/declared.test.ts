// What contradiction declares of its tables, its acts and what its machine is told, held to what its contract says.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CONTRADICTION_PACKAGE;
const named = (exportClass: string) =>
  tables.filter((table) => table.exportClass === exportClass).map(({ name }) => String(name));

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
test("the run a candidate came from travels for administrators alone, and what pairs are formed from as its rule", () => {
  assert.deepEqual(named("administrators_only"), ["run"]);
  assert.deepEqual(named("never").sort(), ["changed", "gone", "reached", "secret"]);
  const derived = tables.filter((table) => table.derivedFrom.length > 0).map(({ name }) => String(name));
  assert.deepEqual([...contract.CONTRADICTION_REBUILD.tables].sort(), derived.sort());
  assert.ok(derived.every((name) => name.startsWith("held_")));
  const travels = tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.CONTRADICTION_READINGS.tables).sort(), travels.sort());
  for (const table of ["candidate", "side", "act", "words", "recommendation", "asking", "response"])
    assert.ok(named("exported").includes(table), table);
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("every act is a member's at the rung its contract states, and the assistant only looks and proposes", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => weight?.rung === rung)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(at("reversible"), ["ask_for_judgments", "ask_for_respects", "explore_respect", "take_up_candidate"]);
  const terminal = ["ask_to_resolve", "expunge_from_candidate", "respond_to_conflict", "set_aside_recommendation"];
  assert.deepEqual(at("terminal"), terminal);
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    terminal,
  );
  assert.equal(at("reasoned").length, acts.length - 8);
  const others = described.filter(({ nature }) => nature !== "authored");
  assert.deepEqual(
    others
      .filter(({ nature }) => nature === "propose")
      .map(({ name }) => String(name))
      .sort(),
    ["propose_judgment", "recommend_respects"],
  );
  assert.deepEqual(
    others
      .filter(({ classes }) => !classes.includes("assistant"))
      .map(({ name }) => String(name))
      .sort(),
    ["conflict_responses", "unseen_conflicts"],
  );
});

// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:74bbh4 — The machine recommends only which coordinates may differ
test("what the machine is told names every label and respect it may answer, under the digest of its very text", () => {
  const { judgment, recommendation } = contract.MACHINE_INSTRUCTIONS;
  for (const { text, digest } of [judgment, recommendation]) assert.equal(digest, sha256(text));
  for (const label of ["world", "record", "precision", "unrelated", "undetermined"])
    assert.match(judgment.text, new RegExp(`^- ${label}: `, "m"));
  for (const key of contract.PAIRING_KEYS)
    assert.equal(judgment.text.includes(`- ${key}: `), !contract.KEYS_AWAITING_TEST.includes(key), key);
  const respects = new Set([...contract.RESPECTS.assertions, ...contract.RESPECTS.conclusions]);
  for (const respect of respects) assert.match(recommendation.text, new RegExp(`\\b${respect}\\b`));
});
