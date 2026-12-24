// Declaring an op: the fences a declaration is held to, and the description every client reads.
import assert from "node:assert/strict";
import { test } from "node:test";
import { declareOp, describeOp, type ModelUse, type OpSpec, shapes, type Weight } from "../contract.ts";
import {
  ATTESTED,
  EVERY_CLASS,
  NOTE_USE,
  type NoteArgs,
  type NoteCode,
  opOf,
  parseNote,
  pkg,
  REASONED,
  refusedWith,
  value,
} from "./support.ts";

const base = {
  owner: pkg("notes"),
  name: "note_read",
  classes: EVERY_CLASS,
  nature: "look",
  applies: "one",
  target: null,
  dryRun: false,
  parse: parseNote,
  model: NOTE_USE,
} as const;

test("a declared op publishes what its declaration states, short of its parser", () => {
  const op = opOf("authored", {
    name: "note_edit",
    classes: ["interface", "interface", "scheduler"],
    weight: { rung: null, ground: "machinery", neverUndone: true, effectOutside: false },
    asksPassword: true,
    applies: "proceed_and_report",
    target: "note",
    dryRun: true,
  });
  assert.deepEqual(describeOp(op), {
    name: "note_edit",
    owner: "@civicsmith/notes",
    classes: ["interface", "scheduler"],
    nature: "authored",
    weight: { rung: null, ground: "machinery", neverUndone: true, effectOutside: false },
    asksPassword: "always",
    applies: "proceed_and_report",
    target: "note",
    dryRun: true,
    model: NOTE_USE,
  });
  assert.ok(Object.isFrozen(describeOp(op)) && Object.isFrozen(describeOp(op).classes));
});

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("an act asks for the password where it says so, and one that can never be undone says whether it does", () => {
  const asks = (weight: Weight, asksPassword?: boolean) =>
    describeOp(opOf("authored", { classes: ["interface"], weight, asksPassword }))
      .asksPassword;
  assert.equal(asks(REASONED), "never");
  assert.equal(asks(REASONED, true), "always");
  for (const forGood of [
    { ...REASONED, neverUndone: true },
    { rung: "irreversible", neverUndone: false, effectOutside: false },
  ] as const) {
    assert.equal(asks(forGood, true), "always");
    assert.equal(asks(forGood, false), "never");
    assert.throws(() => asks(forGood), TypeError);
  }
  assert.equal(describeOp(opOf("look")).asksPassword, "never");
});

test("an op that looks or proposes publishes no weight", () => {
  assert.equal(describeOp(opOf("look")).weight, null);
  assert.equal(describeOp(opOf("propose")).weight, null);
});

test("a name that is not lower-case words joined by underscores is refused", () => {
  for (const name of ["", "Note_read", "note-read", "note__read", "_note", "note_", "note read", "nöte"])
    refusedWith(declareOp({ ...base, name }), "op_name_malformed", name);
  for (const name of ["note", "note_read", "n0te_2"]) value(declareOp({ ...base, name }));
});

test("a target kind that is not lower-case words joined by underscores is refused", () => {
  for (const target of ["", "Note", "note-kind", "note__kind"])
    refusedWith(declareOp({ ...base, target }), "target_kind_malformed", target);
  value(declareOp({ ...base, target: "note_kind" }));
});

test("an op that admits no class is refused", () => {
  refusedWith(declareOp({ ...base, classes: [] }), "classes_empty");
});

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("an authored op that admits the assistant is refused, whatever its weight; a look or a proposal may admit it", () => {
  for (const weight of [
    REASONED,
    { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false },
  ] as const)
    refusedWith(
      declareOp({ ...base, nature: "authored", weight, classes: ["interface", "assistant"] }),
      "assistant_cannot_author",
    );
  value(declareOp({ ...base, nature: "propose", classes: ["assistant"] }));
  value(declareOp({ ...base, nature: "look", classes: ["assistant"] }));
});

// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
test("an attested op that admits any class but the interface's is refused", () => {
  for (const other of ["stranger", "scheduler", "operator"] as const)
    refusedWith(
      declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["interface", other] }),
      "attested_needs_session",
      other,
    );
  value(declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["interface"] }));
  value(declareOp({ ...base, nature: "authored", weight: REASONED, classes: ["interface", "operator"] }));
});

test("the fences are checked in the order the codes are listed: name, target, classes, assistant, attested", () => {
  refusedWith(declareOp({ ...base, name: "Bad", target: "Bad", classes: [] }), "op_name_malformed");
  refusedWith(declareOp({ ...base, target: "Bad", classes: [] }), "target_kind_malformed");
  refusedWith(
    declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["assistant"] }),
    "assistant_cannot_author",
  );
});

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
test("an authored op declared without its weight is a defect and throws, never published with none", () => {
  const spec = { ...base, nature: "authored", classes: ["interface"] } as unknown as OpSpec<
    NoteArgs,
    NoteCode,
    "authored",
    "one"
  >;
  assert.throws(() => declareOp(spec), TypeError);
});

// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
test("an op that admits the assistant without a purpose and its arguments' shape is a defect and throws", () => {
  const looks = { ...base, classes: ["interface", "assistant"] } as const;
  const args = shapes.record("Nothing.", {});
  assert.throws(() => declareOp({ ...looks, model: undefined }), TypeError);
  assert.throws(() => declareOp({ ...looks, model: { purpose: " ", args } }), TypeError);
  assert.throws(() => declareOp({ ...looks, model: { purpose: "Read." } as unknown as ModelUse }), TypeError);
  const untold = value(declareOp({ ...base, classes: ["interface"], model: undefined }));
  assert.equal(describeOp(untold).model, null, "an op that does not admit it may state none");
});

test("what an op tells a model is a copy nobody can change, each argument's shape a subset of JSON Schema", () => {
  const { text, word, whole, number, flag, list, record, json, either, orNull } = shapes;
  const fields = {
    note: text("A note."),
    kind: word("Its kind.", ["plain", "pinned"]),
    limit: whole("How many.", { least: 1, most: 200 }),
    share: orNull(number("A share.")),
    held: flag("Whether held."),
    tags: list("Tags.", text("A tag."), { most: 5 }),
    at: json("A passage."),
    of: either("Of what.", [text("An id."), record("A pair.", { a: text("One.") })]),
  };
  const { model } = describeOp(
    value(declareOp({ ...base, model: { purpose: "Read.", args: record("What to read.", fields) } })),
  );
  (fields as Record<string, unknown>).note = null;
  assert.deepEqual(model?.args, {
    type: "object",
    description: "What to read.",
    properties: {
      note: { type: "string", description: "A note." },
      kind: { type: "string", description: "Its kind.", enum: ["plain", "pinned"] },
      limit: { type: "integer", description: "How many.", minimum: 1, maximum: 200 },
      share: { description: "A share.", anyOf: [{ type: "number", description: "A share." }, { type: "null" }] },
      held: { type: "boolean", description: "Whether held." },
      tags: { type: "array", description: "Tags.", items: { type: "string", description: "A tag." }, maxItems: 5 },
      at: { type: "object", description: "A passage." },
      of: {
        description: "Of what.",
        anyOf: [
          { type: "string", description: "An id." },
          {
            type: "object",
            description: "A pair.",
            properties: { a: { type: "string", description: "One." } },
            required: ["a"],
            additionalProperties: false,
          },
        ],
      },
    },
    required: ["note", "kind", "limit", "share", "held", "tags", "at", "of"],
    additionalProperties: false,
  });
  assert.ok(Object.isFrozen(model) && Object.isFrozen(model?.args.properties.of));
});
