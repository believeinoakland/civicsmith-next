// What case-drafts declares of its tables and its acts, held to what its contract says may leave, be told and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CASE_DRAFTS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("no proposal still undecided leaves, nor on which days members worked, and all else has a reading", () => {
  const named = (isKept: boolean) =>
    tables.filter(({ exportClass }) => (exportClass === "never") === isKept).map(({ name }) => String(name));
  assert.deepEqual(named(true).sort(), ["proposal", "proposal_words", "worked"]);
  assert.deepEqual(Object.keys(contract.CASE_DRAFTS_READINGS.tables).sort(), named(false).sort());
  // Each row is its project's, which a purge clears and a litigation hold is asked of.
  assert.ok(tables.every(({ purge, bundleColumn }) => purge === "clear" && String(bundleColumn) === "project"));
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));
const names = (all: typeof described) => all.map(({ name }) => String(name)).sort();

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("each act weighs what the contract says, and the assistant only looks and proposes", () => {
  assert.equal(described.length, 13);
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string) => names(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("terminal"), ["set_drafting_aside"]);
  assert.equal(at("reversible").length, acts.length - 1);
  assert.ok(acts.every(({ weight }) => weight?.effectOutside === false && !weight.neverUndone));
  const admits = (one: string) => names(described.filter(({ classes }) => classes.some((held) => held === one)));
  assert.deepEqual(admits("stranger"), []);
  assert.deepEqual(admits("assistant"), ["case_drafts", "open_draftings", "propose_drafting", "read_case_draft"]);
  assert.ok(described.every(({ classes }) => classes.includes("interface")));
});
