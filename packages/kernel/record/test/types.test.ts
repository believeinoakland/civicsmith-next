// Bundle types as their owners declare them: pure, so tested in plain Node.
import assert from "node:assert/strict";
import { test } from "node:test";
import { declareIdKind, type Heading, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
import { declareBundleType } from "../contract.ts";

const KIND = (() => {
  const made = declareIdKind("NOTE", "sequential", null, false);
  if (!made.ok) throw new Error("kind");
  return made.value;
})();

const code = <T, C extends string>(outcome: Outcome<T, C>): C | "accepted" => (outcome.ok ? "accepted" : outcome.code);

const machine = {
  states: ["draft", "verified", "retired"],
  legacyStates: ["pending"],
  transitions: [{ from: "draft", to: "verified", binds: true }],
  retired: ["retired"],
  lowest: "draft",
};

const declare = (schemas: Parameters<typeof declareBundleType>[2]) =>
  declareBundleType("note" as ObjectTypeName, KIND, schemas);

const schema = (version: number, changes: Partial<typeof machine> = {}) => ({
  version,
  headings: ["## Question" as Heading],
  machine: { ...machine, ...changes },
});

// canon:k0shae — The check catalog is the authority for each machine's edges
test("a type declares each schema version with its headings and its machine", () => {
  const declared = declare([schema(1), schema(2)]);
  assert.ok(declared.ok);
  assert.deepEqual(
    declared.value.schemas.map((one) => one.version),
    [1, 2],
  );
  assert.deepEqual(declared.value.schemas[0]?.machine.transitions, [{ from: "draft", to: "verified", binds: true }]);
  assert.equal(declared.value.name, "note");
  assert.equal(declared.value.kind, KIND);
});

// canon:w090xd — The catalog is added to, never changed in place
test("schema versions run 1, 2, 3 without a gap", () => {
  assert.equal(code(declare([])), "schemas_out_of_order");
  assert.equal(code(declare([schema(2)])), "schemas_out_of_order");
  assert.equal(code(declare([schema(1), schema(3)])), "schemas_out_of_order");
});

test("a state's name is lower-case words joined by underscores", () => {
  assert.equal(code(declare([schema(1, { states: ["draft", "Verified", "retired"] })])), "state_malformed");
  assert.equal(code(declare([schema(1, { legacyStates: ["old state"] })])), "state_malformed");
  assert.equal(code(declare([schema(1, { lowest: "draft_" })])), "state_malformed");
});

// canon:k5td4z — A legacy document validates against the vocabulary it was written under
test("a transition, a retired state and the lowest name only states the machine may enter", () => {
  assert.equal(
    code(declare([schema(1, { transitions: [{ from: "draft", to: "closed", binds: false }] })])),
    "state_unlisted",
  );
  assert.equal(
    code(declare([schema(1, { transitions: [{ from: "pending", to: "draft", binds: false }] })])),
    "state_unlisted",
    "a legacy state is read, never entered or left",
  );
  assert.equal(code(declare([schema(1, { retired: ["gone"] })])), "state_unlisted");
  assert.equal(code(declare([schema(1, { lowest: "pending" })])), "state_unlisted");
});
