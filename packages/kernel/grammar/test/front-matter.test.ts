import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CORE_FIELDS,
  type CoreFieldName,
  FIELD_ALIASES,
  type FrontMatterFields,
  type FrontMatterFinding,
  type FrontMatterValue,
  frontMatterCarries,
  type ReadDocument,
  readDocument,
  writeDocument,
} from "../contract.ts";

const doc = (...fm: string[]): string => ["---", ...fm, "---", "body line 1", "body line 2"].join("\n");
// The findings other than the core fields' absence, which every partial document below draws.
const besidesMissing = (r: ReadDocument): readonly FrontMatterFinding[] =>
  r.findings.filter((f) => f.code !== "core_field_missing");
const only = (r: ReadDocument): FrontMatterFields | null => {
  assert.deepEqual(besidesMissing(r), []);
  return r.fields;
};
const codes = (r: ReadDocument): [string, number | null, string | null, boolean][] =>
  besidesMissing(r).map((f) => [f.code, f.line, f.key, f.repairable]);

const CORE: { readonly [K in CoreFieldName]: FrontMatterValue } = {
  id: "INFO-2026-0001-open-data",
  object_type: "information",
  schema: "information@1",
  title: "Open data: the portal",
  current_state: "collected",
  prior_state: null,
  created: "2026-09-30T12:00:00Z",
  last_updated: "2026-09-30T12:00:00Z",
  produced_by: { mode: "member", capability_tier: "none" },
  group: "believe-in-oakland",
  references: [],
  state_history: [{ from_state: "none", to_state: "collected", at: "2026-09-30T12:00:00Z" }],
  annotations_open: 0,
  reeval_pending: false,
  visuals: [],
};
const coreLines = (): string[] => writeDocument(CORE, "").split("\n").slice(1, -2);

test("a document that does not begin with a fence is fence_missing; one never closed is fence_unclosed", () => {
  for (const text of [
    "",
    "title: x",
    " ---\na: 1\n---\n",
    "----\na: 1\n---",
    "--- \na: 1\n---",
    "x\n---\na: 1\n---\n",
  ]) {
    assert.deepEqual(readDocument(text), {
      fields: null,
      findings: [{ code: "fence_missing", line: null, key: null, repairable: false }],
      body: text,
    });
  }
  for (const text of ["---", "---\na: 1", "---\na: 1\n --- \n", "---\r\na: 1\r\n"]) {
    assert.deepEqual(readDocument(text), {
      fields: null,
      findings: [{ code: "fence_unclosed", line: null, key: null, repairable: false }],
      body: text,
    });
  }
});

test("lines split on LF or CRLF, and the body is the text after the closing fence", () => {
  const r = readDocument("---\r\ntitle: x\r\n---\r\nb1\r\nb2");
  assert.deepEqual(only(r), { title: "x" });
  // The body keeps its bytes as written, CRLF included.
  assert.equal(r.body, "b1\r\nb2");
  assert.equal(readDocument("---\r\n---\r\n").body, "");
  assert.equal(readDocument("---\n---\r\nx\ry\n").body, "x\ry\n");
  assert.equal(readDocument("---\n---").body, "");
  assert.equal(readDocument("---\n---\n").body, "");
  assert.equal(readDocument("---\na: 1\n---\n---\nz").body, "---\nz");
  assert.deepEqual(only(readDocument("---\n---\nrest")), {});
});

// canon:0c3kz4 — Front matter
test("the grammar reads top-level keys, maps, lists of scalars and of maps, and an empty block as an empty list", () => {
  const r = readDocument(
    doc(
      "id: INFO-2026-0001-a",
      "group:",
      "  name: g",
      "  size: 3",
      "tags:",
      "  - one",
      "  - 2",
      "state_history:",
      "  - from_state: a",
      "    to_state: b",
      "    at: t",
      "  - from_state: b",
      "  - plain",
      "references:",
      "visuals:",
      "last: z",
    ),
  );
  assert.deepEqual(only(r), {
    id: "INFO-2026-0001-a",
    group: { name: "g", size: 3 },
    tags: ["one", 2],
    state_history: [{ from_state: "a", to_state: "b", at: "t" }, { from_state: "b" }, "plain"],
    references: [],
    visuals: [],
    last: "z",
  });
  assert.equal(r.body, "body line 1\nbody line 2");
  // A `- key:` item with no value is a scalar element, not a map.
  assert.deepEqual(only(readDocument(doc("a:", "  - k:"))), { a: ["k:"] });
});

// canon:0c3kz4 — Front matter
test("a key named after a prototype member is an own field and never reaches the prototype", () => {
  const p = only(readDocument(doc("__proto__: x", "constructor:", "  toString: y"))) as FrontMatterFields;
  assert.equal(Object.getOwnPropertyDescriptor(p, "__proto__")?.value, "x");
  assert.equal(Object.getPrototypeOf(p), Object.prototype);
  assert.deepEqual(Object.keys(p), ["__proto__", "constructor"]);
  assert.equal(Object.getOwnPropertyDescriptor(p.constructor, "toString")?.value, "y");
});

test("scalars: blank, null, ~, booleans, quotes taken literally, inline lists, integers, decimals, strings and comments", () => {
  const cases: [string, FrontMatterValue][] = [
    ["null", null],
    ["~", null],
    ["true", true],
    ["false", false],
    ["True", "True"],
    ["NULL", "NULL"],
    ['"a b"', "a b"],
    ["'a b'", "a b"],
    ['"a\\nb"', "a\\nb"],
    ['"it\'s"', "it's"],
    ['""', ""],
    ["''", ""],
    ['"', '"'],
    ["'", "'"],
    ["\"a'", "\"a'"],
    ["[]", []],
    ["[ ]", []],
    ["[a, b]", ["a", "b"]],
    ["[1, 'x', true, null]", [1, "x", true, null]],
    ["[[1], [2]]", ["[1]", "[2]"]],
    ["42", 42],
    ["-7", -7],
    ["007", 7],
    ["3.25", 3.25],
    ["-0.5", -0.5],
    ["1.", "1."],
    [".5", ".5"],
    ["1e3", "1e3"],
    ["0.0000001", 1e-7],
    ["1000000000000000000000000", 1e24],
    ["9".repeat(400), "9".repeat(400)],
    ["+1", "+1"],
    ["  spaced out  ", "spaced out"],
    ["a # note", "a"],
    ["a#b", "a#b"],
    ['"a # b"', "a # b"],
    ["'a # b' # c", "a # b"],
    ["x: y", "x: y"],
  ];
  for (const [raw, want] of cases) assert.deepEqual(only(readDocument(`---\nk: ${raw}\n---\n`))?.k, want, raw);
  // A blank value, or one that is only a comment, opens a block.
  for (const raw of ["", "   ", "# all comment"])
    assert.deepEqual(only(readDocument(`---\nk: ${raw}\n---\n`))?.k, [], raw);
  // Blank and whole-line comment lines are skipped wherever they fall.
  assert.deepEqual(only(readDocument(doc("", "# c", "a:", "", "  # c", "  - 1", "   ", "b: 2"))), { a: [1], b: 2 });
  // Inside a block, a blank value is the empty string; an inline list after a key is a list, and a bare item is text.
  assert.deepEqual(only(readDocument(doc("a:", "  x: ", "  y: [1]", "b:", "  - ''", "  - [2]"))), {
    a: { x: "", y: [1] },
    b: ["", "[2]"],
  });
  // As old bundles wrote them: an inline list in a map and in a list element, empty or not.
  assert.deepEqual(
    only(
      readDocument(
        doc(
          "resolution:",
          '  kind: "dissolved"',
          "  coordinates: [scope, time_or_occasion] # c",
          "findings:",
          "  - id: X",
          "    citations: []",
        ),
      ),
    ),
    {
      resolution: { kind: "dissolved", coordinates: ["scope", "time_or_occasion"] },
      findings: [{ id: "X", citations: [] }],
    },
  );
});

test("every line outside the grammar is reported with its code and line, and reading goes on", () => {
  const r = readDocument(
    doc(
      "a: 1", // line 2
      "a: 2", // 3: duplicated; the later value is kept
      "  - stray", // 4: an item after a field with a value
      "b:", // 5
      "    - deep", // 6: misindented, still taken
      "c:", // 7
      "  k: v", // 8
      "  - item", // 9: an item inside a map
      "      odd: 1", // 10: a key the grammar has no place for
      "not a line", // 11
      "d: ok", // 12
    ),
  );
  assert.deepEqual(codes(r), [
    ["key_duplicated", 3, "a", false],
    ["item_outside_field", 4, null, false],
    ["item_misindented", 6, "b", false],
    ["item_in_map", 9, "c", false],
    ["key_misindented", 10, "odd", false],
    ["line_unreadable", 11, null, false],
  ]);
  assert.deepEqual(r.fields, { a: 2, b: ["deep"], c: { k: "v" }, d: "ok" });
  // A list element's key at the wrong indent, and a key under a scalar element, are misindented too.
  const s = readDocument(doc("x:", "  - k: v", "   j: 1", "y:", "  - plain", "    j: 2"));
  assert.deepEqual(codes(s), [
    ["key_misindented", 4, "j", false],
    ["key_misindented", 7, "j", false],
  ]);
  assert.deepEqual(s.fields, { x: [{ k: "v" }], y: ["plain"] });
});

// canon:nhj8th — Every top-level key starts at the first column
test("a buried core field is key_buried, repairable, and recovered at the top level", () => {
  for (const key of CORE_FIELDS) {
    const r = readDocument(doc("a: 1", `   ${key}: v`));
    assert.deepEqual(codes(r), [["key_buried", 3, key, true]], key);
    assert.deepEqual(r.fields, { a: 1, [key]: "v" }, key);
  }
  // Absorbed into a preceding list, the field is still recovered and the list keeps its items.
  const r = readDocument(doc("references:", "  - a", "  title: t", "  - b"));
  assert.deepEqual(codes(r), [["key_buried", 4, "title", true]]);
  assert.deepEqual(r.fields, { references: ["a", "b"], title: "t" });
  // Buried with no value, it opens its own block, so the items under it are its own and not the preceding list's.
  const open = readDocument(doc("a:", "  - x", "   references:", "  - y", "   status:", "  k: v"));
  assert.deepEqual(codes(open), [
    ["key_buried", 4, "references", true],
    ["key_buried", 6, "status", true],
    ["alias_used", 6, "status", true],
  ]);
  assert.deepEqual(open.fields, { a: ["x"], references: ["y"], current_state: { k: "v" } });
  // A core field's name where a map's or an element's member stands is that member: the grammar has a place for it.
  assert.deepEqual(
    only(readDocument(doc("produced_by:", "  mode: m", "  title: t", "refs:", "  - id: X", "    type: y"))),
    {
      produced_by: { mode: "m", title: "t" },
      refs: [{ id: "X", type: "y" }],
    },
  );
  // A key that fits a place is not buried; a key neither core nor an alias, an inherited name among them, stays misindented.
  assert.deepEqual(only(readDocument(doc("m:", "  status: x"))), { m: { status: "x" } });
  for (const key of ["other", "constructor", "toString", "hasOwnProperty"]) {
    const s = readDocument(doc("a: 1", `   ${key}: v`));
    assert.deepEqual(codes(s), [["key_misindented", 3, key, false]], key);
    assert.deepEqual(s.fields, { a: 1 });
  }
});

// canon:067m39 — Field names are canonical and exclusive
test("the core fields and their known aliases are the canonical sets", () => {
  assert.deepEqual(CORE_FIELDS, [
    "id",
    "object_type",
    "schema",
    "title",
    "current_state",
    "prior_state",
    "created",
    "last_updated",
    "produced_by",
    "group",
    "references",
    "state_history",
    "annotations_open",
    "reeval_pending",
    "visuals",
  ]);
  assert.deepEqual(FIELD_ALIASES, {
    status: "current_state",
    state: "current_state",
    pipeline_state: "current_state",
    verdict: "current_state",
    type: "object_type",
    updated: "last_updated",
    modified: "last_updated",
  });
});

// canon:067m39 — Field names are canonical and exclusive
test("a known alias is alias_used, repairable, and read under its canonical name", () => {
  for (const [alias, canonical] of Object.entries(FIELD_ALIASES)) {
    const r = readDocument(doc(`${alias}: v`));
    assert.deepEqual(codes(r), [["alias_used", 2, alias, true]], alias);
    assert.deepEqual(r.fields, { [canonical]: "v" }, alias);
  }
  // A buried alias is both.
  const b = readDocument(doc("a: 1", "  - x", "  status: v"));
  assert.deepEqual(codes(b), [
    ["item_outside_field", 3, null, false],
    ["key_buried", 4, "status", true],
    ["alias_used", 4, "status", true],
  ]);
  assert.deepEqual(b.fields, { a: 1, current_state: "v" });
  // A block under an alias is read under the canonical name.
  assert.deepEqual(readDocument(doc("modified:", "  - x")).fields, { last_updated: ["x"] });
});

// canon:067m39 — Field names are canonical and exclusive
test("where a field is written under its canonical name too, that name keeps its own value", () => {
  for (const lines of [
    ["current_state: right", "status: wrong"],
    ["status: wrong", "current_state: right"],
    ["status: wrong", "state:", "  - also wrong", "current_state: right"],
  ]) {
    const r = readDocument(doc(...lines));
    assert.deepEqual(r.fields, { current_state: "right" }, lines.join("|"));
    assert.ok(
      codes(r).every(([code]) => code === "alias_used"),
      lines.join("|"),
    );
  }
  // Between aliases, the first written holds; a repeated alias is duplicated and its later value kept.
  assert.deepEqual(readDocument(doc("status: a", "state: b")).fields, { current_state: "a" });
  const d = readDocument(doc("status: a", "status: b"));
  assert.deepEqual(d.fields, { current_state: "b" });
  assert.deepEqual(codes(d), [
    ["alias_used", 2, "status", true],
    ["key_duplicated", 3, "status", false],
    ["alias_used", 3, "status", true],
  ]);
});

// canon:bvdff6 — Every bundle carries exactly the core fields
test("each absent core field is core_field_missing, for the document as a whole", () => {
  const all = readDocument(`---\n${coreLines().join("\n")}\n---\n`);
  assert.deepEqual(all.findings, []);
  for (const name of CORE_FIELDS) {
    const lines = coreLines().filter(
      (line) => !line.startsWith(`${name}:`) && !(name === "produced_by" && line.startsWith("  ")),
    );
    const kept = name === "state_history" ? lines.filter((line) => !line.startsWith("    ")) : lines;
    const r = readDocument(`---\n${kept.join("\n")}\n---\n`);
    const missing = r.findings.filter((f) => f.code === "core_field_missing");
    assert.deepEqual(missing, [{ code: "core_field_missing", line: null, key: name, repairable: false }], name);
  }
  const empty = readDocument("---\n---\n");
  assert.deepEqual(
    empty.findings.map((f) => f.key),
    [...CORE_FIELDS],
  );
  // An alias fills its core field.
  const aliased = readDocument(`---\n${coreLines().join("\n").replace("current_state:", "status:")}\n---\n`);
  assert.deepEqual(
    aliased.findings.map((f) => f.code),
    ["alias_used"],
  );
});

test("any string is read without throwing", () => {
  const noise = [
    `---\n${"\u0000\uffff\ud800:".repeat(50)}\n---`,
    `---\n${"- ".repeat(1000)}\n---`,
    `---\n${"a:\n".repeat(500)}---`,
    "\n".repeat(100),
    "---\n  - x\n    y: 1\n---",
    "---\n  status: x\na: 1\na: 2\njunk\n---",
  ];
  for (const t of noise) assert.equal(typeof readDocument(t).body, "string");
});

// canon:bvdff6 — Every bundle carries exactly the core fields
// canon:nhj8th — Every top-level key starts at the first column
test("a document is written with the core fields first in their order, then the rest in the order given", () => {
  const text = writeDocument({ extra: "x", ...CORE, another: [1, 2] }, "## Summary\n");
  assert.equal(
    text,
    [
      "---",
      "id: INFO-2026-0001-open-data",
      "object_type: information",
      "schema: information@1",
      "title: Open data: the portal",
      "current_state: collected",
      "prior_state: null",
      "created: 2026-09-30T12:00:00Z",
      "last_updated: 2026-09-30T12:00:00Z",
      "produced_by:",
      "  mode: member",
      "  capability_tier: none",
      "group: believe-in-oakland",
      "references: []",
      "state_history:",
      "  - from_state: none",
      "    to_state: collected",
      "    at: 2026-09-30T12:00:00Z",
      "annotations_open: 0",
      "reeval_pending: false",
      "visuals: []",
      "extra: x",
      "another:",
      "  - 1",
      "  - 2",
      "---",
      "## Summary",
      "",
    ].join("\n"),
  );
  for (const line of text.split("\n").slice(1, -3)) assert.ok(/^(?:[a-z_]+:|  )/.test(line), line);
});

// canon:0c3kz4 — Front matter
test("a written document reads back to the same fields and body, with no findings", () => {
  const awkward: FrontMatterValue[] = [
    "",
    " padded ",
    "null",
    "true",
    "42",
    "-0.5",
    "~",
    "[a]",
    "a # b",
    "# c",
    "x: y",
    "'",
    '"',
    "it's",
    'say "hi"',
    "'both\" #",
    "é",
    0,
    -3,
    2.5,
    1e-7,
    -1.5e-7,
    5e-324,
    1e21,
    -1.2345e24,
    Number.MAX_VALUE,
    "9".repeat(400),
    true,
    null,
  ];
  const scalars = awkward.filter((v) => v === null || typeof v !== "object") as (string | number | boolean | null)[];
  const fields = {
    ...CORE,
    top: scalars,
    map: Object.fromEntries(scalars.map((v, i) => [`k${i}`, v])),
    elements: scalars.map((v) => ({ first: v, second: v, list: [v, v] })),
    lists: { empty: [], awkward: scalars, zero: [-0, 0] },
    zeros: [-0, 0, { z: -0, list: [-0] }],
    negativeZero: -0,
    ...Object.fromEntries(scalars.map((v, i) => [`s${i}`, v])),
  };
  for (const body of ["", "## Summary\ntext\n", "\n\nx", "---\n", "a\r\nb", "\r\n## S\r\nx\r", "a\rb"]) {
    const r = readDocument(writeDocument(fields, body));
    assert.deepEqual(r.findings, [], body);
    assert.deepEqual(r.fields, fields, body);
    assert.equal(r.body, body);
  }
});

test("a value the layout cannot carry, or a field under an alias, throws", () => {
  const cannot: FrontMatterFields[] = [
    { title: "a\nb" },
    { title: "a\rb" },
    { title: "a\u2028b" },
    { extra: { list: ["a\u2029b"] } },
    { extra: {} },
    { extra: [{}] },
    { extra: { "bad key": 1 } },
    { "bad key": 1 },
    { extra: Number.NaN },
    { extra: Number.POSITIVE_INFINITY },
    { extra: { list: ["a,b"] } },
    { extra: [{ first: 1, list: ["x\ny"] }] },
    { status: "x" },
  ];
  for (const over of cannot) assert.throws(() => writeDocument({ ...CORE, ...over }, ""), JSON.stringify(over));
});

// canon:0c3kz4 — Front matter
test("a text said to be carried reads back as it is wherever it is written; one said not to be is refused a place", () => {
  const texts = [
    "",
    " led by a space",
    "a # b",
    "#1",
    "it's 5 # not 6",
    'she said "no" # then',
    "null",
    "12",
    "[a, b]",
    "key: value",
    '"quoted"',
    "caf\u00e9 \u{1f3db}",
    // Not carried.
    "\"a # b\" and 'c # d' # e",
    "one\ntwo",
    "one\u2028two",
  ];
  const everywhere = (text: string): FrontMatterFields => ({
    top: text,
    map: { member: text },
    items: [text],
    elements: [{ first: text, second: text }],
  });
  const carried = texts.filter(frontMatterCarries);
  assert.deepEqual(carried, texts.slice(0, -3));
  for (const text of carried) {
    const { top, map, items, elements } =
      readDocument(writeDocument({ ...CORE, ...everywhere(text) }, "")).fields ?? {};
    assert.deepEqual({ top, map, items, elements }, everywhere(text), JSON.stringify(text));
  }
  for (const text of texts.slice(-3))
    assert.throws(() => writeDocument({ ...CORE, ...everywhere(text) }, ""), RangeError, JSON.stringify(text));
  assert.equal(frontMatterCarries("half of a pair: \ud83c"), false);
});
