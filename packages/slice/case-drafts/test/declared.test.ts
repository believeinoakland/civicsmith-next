// What case-drafts declares of its tables and its acts, held to what its contract says may leave, be told and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CASE_DRAFTS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
test("no digest of a secret, no proposal still undecided and no evidence drawn leaves, and all else has a reading", () => {
  const named = (isKept: boolean) =>
    tables.filter(({ exportClass }) => (exportClass === "never") === isKept).map(({ name }) => String(name));
  assert.deepEqual(named(true).sort(), [
    "drawn",
    "drawn_finding",
    "drawn_words",
    "proposal",
    "proposal_words",
    "secret",
  ]);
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
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("each act weighs what the contract says, and who has no account only opens a link and sends", () => {
  assert.equal(described.length, 25);
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string) => names(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("terminal"), ["expunge_from_case_draft", "revoke_review", "set_drafting_aside"]);
  assert.deepEqual(at("reasoned"), ["acknowledge_statement", "grant_review"]);
  assert.equal(at("reversible").length, acts.length - 5);
  assert.deepEqual(names(acts.filter(({ weight }) => weight?.effectOutside)), ["grant_review"]);
  assert.deepEqual(names(acts.filter(({ weight }) => weight?.neverUndone)), ["expunge_from_case_draft"]);
  const admits = (one: string) => names(described.filter(({ classes }) => classes.some((held) => held === one)));
  assert.deepEqual(admits("stranger"), ["open_review_copy", "send_review_reading"]);
  assert.deepEqual(admits("assistant"), ["case_drafts", "open_draftings", "propose_drafting", "read_case_draft"]);
  assert.ok(described.every(({ classes }) => classes.includes("interface")));
});
