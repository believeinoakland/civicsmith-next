// What the docket declares of its tables, its acts and its items, held to what its contract says.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.DOCKET_PACKAGE;
const named = (exportClass: string) =>
  tables.filter((table) => table.exportClass === exportClass).map(({ name }) => String(name));

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
test("sessions travel for administrators alone, what is not placed yet never, and every other table is read", () => {
  assert.deepEqual(named("administrators_only"), ["session"]);
  // What is still being placed, and what no member has decided on, are nothing of the record's.
  for (const table of ["under_way", "parts_left", "suggested"]) assert.ok(named("never").includes(table), table);
  for (const table of ["filing", "stated", "act", "reason", "note", "claim_reason", "placed", "decided"])
    assert.ok(named("exported").includes(table), table);
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.DOCKET_READINGS.tables).sort(), travels.sort());
  // None is made from others, so there is none to rebuild.
  assert.deepEqual(
    tables.filter(({ derivedFrom }) => derivedFrom.length > 0),
    [],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));
const namesOf = (found: typeof described) => found.map(({ name }) => String(name)).sort();

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("every act is at the rung its contract states, and what is public for good says so", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string) => namesOf(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("reversible"), ["ask_for_responses", "send_to_docket"]);
  assert.deepEqual(at("reasoned"), [
    "decline_filing",
    "file_to_docket",
    "mark_pressure",
    "restate_filing",
    "set_claim_aside",
    "take_back_filing",
    "take_up_response",
  ]);
  assert.deepEqual(at("attested"), ["enter_court_order", "place_entry", "withdraw_editions"]);
  assert.deepEqual(at("irreversible"), ["delete_for_cause"]);
  assert.deepEqual(at("terminal"), ["expunge_from_docket", "set_response_aside"]);
  assert.deepEqual(namesOf(acts.filter(({ weight }) => weight?.effectOutside)), [
    "delete_for_cause",
    "enter_court_order",
    "place_entry",
    "withdraw_editions",
  ]);
  assert.deepEqual(namesOf(acts.filter(({ weight }) => weight?.neverUndone)), [
    "delete_for_cause",
    "enter_court_order",
    "expunge_from_docket",
    "set_response_aside",
    "withdraw_editions",
  ]);
});

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:y34vs4 — Only an authenticated member's act writes record state
test("the assistant looks and suggests alone, somebody outside is told and sends alone, and the scheduler calls nothing", () => {
  const admitting = (one: string) =>
    namesOf(described.filter(({ classes }) => (classes as readonly string[]).includes(one)));
  assert.deepEqual(admitting("assistant"), [
    "filings",
    "open_suggested_responses",
    "read_filing",
    "standing_of",
    "subjects_of",
    "suggest_response",
  ]);
  assert.deepEqual(admitting("stranger"), ["docket_door", "send_to_docket"]);
  assert.deepEqual(admitting("scheduler"), []);
  assert.equal(admitting("interface").length, described.length);
  assert.ok(described.every(({ applies }) => applies === "one"));
});
