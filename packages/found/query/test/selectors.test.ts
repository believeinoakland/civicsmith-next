import assert from "node:assert/strict";
import { test } from "node:test";
import { conditionFits, createVocabulary, type FieldCondition, parseQuery, type Words, wordsFit } from "../contract.ts";
import { ARMS, FIELDS, field, read, readsAs, shown, vocabularyOf } from "./support.ts";

/** Asserts that each query's selector is not read as typed: the one warning, and what is left of the tree. */
function warned(cases: readonly (readonly [string, object, string?])[]): void {
  for (const [typed, warning, tree = "nothing"] of cases) {
    const query = read(typed);
    assert.equal(shown(query.tree), tree, typed);
    assert.deepEqual(query.warnings, [{ typed, dropped: true, ...warning }], typed);
  }
}

// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
test("a field is asked for a value, a comparison, a range or any value, each read as the field holds it", () => {
  readsAs({
    "state:OPEN": 'state="open"',
    'state:"set aside"': 'state="Set aside"',
    "State:open": 'state="open"',
    "money.kind:payment": 'money.kind="payment"',
    "id:ENT-2026-0001": 'id="ENT-2026-0001"',
    "title:water": "title~'water'",
    'title:"water main"': "title~'water main'",
    'title:">=5"': "title~'>=5'",
    "title:wat*": "title~'wat'*",
    "amount:42": "amount=42",
    "amount:>=1.50": "amount>=1.5",
    "amount:-3..5": "amount[-3..5]",
    "amount:9007199254740991": "amount=9007199254740991",
    "amount:0100.0": "amount=100",
    "amount:0": "amount=0",
    "created:2026-03-01": 'created="2026-03-01"',
    "created:>2026-03-01": 'created>"2026-03-01"',
    'created:<="2026-03-01"': 'created<="2026-03-01"',
    "created:<2026-03-08T10:00:00Z": 'created<"2026-03-08T10:00:00Z"',
    "created:2026-03-01..2026-03-31": 'created["2026-03-01".."2026-03-31"]',
    "created:2026-03-02..2026-03-01T00:00:00Z": 'created["2026-03-02".."2026-03-01T00:00:00Z"]',
    "capture:b": 'capture="B"',
    "capture:<=B": 'capture<="B"',
    "capture:undetermined": 'capture="undetermined"',
    "created:": "created?",
    "created:*": "created?",
    "has:created": "created?",
    "has:leg": "leg?",
    "text:state": "text~'state'",
    "-state:open water": "(and (not state=\"open\") 'water')",
  });
});

test("a value a field cannot hold, or a question it cannot answer, is dropped with why, and never matches nothing in silence", () => {
  const { values: listed } = field("state", "closed", ["open", "closed", "Set aside"]);
  warned([
    ["state:bogus", { code: "value_unlisted", field: "state", listed }],
    ['state:""', { code: "value_missing", field: "state" }],
    ['state:""""', { code: "value_missing", field: "state" }],
    ['state:"*"', { code: "value_unlisted", field: "state", listed }],
    ["state:>open", { code: "comparison_unsupported", field: "state" }],
    ["id:>=X", { code: "comparison_unsupported", field: "id" }],
    ["title:>5", { code: "comparison_unsupported", field: "title" }],
    ["title:---", { code: "word_missing" }],
    ["amount:9007199254740993", { code: "value_unreadable", field: "amount" }],
    ["amount:>0.12345678901234567890", { code: "value_unreadable", field: "amount" }],
    ["amount:lots", { code: "value_unreadable", field: "amount" }],
    ["amount:>", { code: "value_missing", field: "amount" }],
    ["amount:5..1", { code: "range_inverted", field: "amount" }],
    ["amount:1..x", { code: "value_unreadable", field: "amount" }],
    ["capture:E", { code: "value_unreadable", field: "capture" }],
    ["capture:<undetermined", { code: "value_unreadable", field: "capture" }],
    ["created:2026-02-31", { code: "value_unreadable", field: "created" }],
    ["created:2026", { code: "value_unreadable", field: "created" }],
    ["created:2026-03-01T10:00:00.5Z", { code: "value_unreadable", field: "created" }],
    ["created:2026-03-01T25:00:00Z", { code: "value_unreadable", field: "created" }],
    ["created:2026-03-09..2026-03-07", { code: "range_inverted", field: "created" }],
    ["created:2026-03-09T00:00:00Z..2026-03-07T00:00:00Z", { code: "range_inverted", field: "created" }],
    ["has:nope", { code: "has_unknown", field: "nope" }],
  ]);
  assert.equal(shown(read("state:bogus water").tree), "'water'", "the rest of the query stands");
});

test("a part dropped leaves the rest standing alone, narrower in an OR or an excluded group than what was typed", () => {
  for (const [typed, tree] of [
    ["water amount:lots", "'water'"],
    ["water OR amount:lots", "'water'"],
    ["-(water amount:lots)", "(not 'water')"],
  ] as const) {
    const query = read(typed);
    assert.equal(shown(query.tree), tree, typed);
    assert.deepEqual(
      query.warnings,
      [{ typed: "amount:lots", dropped: true, code: "value_unreadable", field: "amount" }],
      typed,
    );
  }
});

test("a name that is no field's is searched for as a phrase, and the warning says so", () => {
  warned([
    ["Sewer:fund", { code: "field_unknown", field: "Sewer", dropped: false }, "'Sewer fund'"],
    ["constructor:x", { code: "field_unknown", field: "constructor", dropped: false }, "'constructor x'"],
    [":", { code: "field_unknown", field: "" }],
  ]);
});

// canon:vsw90h — Arm
test("an arm is asked by its bare part, by the part whose word the value is, or by a part named", () => {
  readsAs({
    "leg:hunch": 'leg:source="hunch"',
    "leg:SUPPORTS": 'leg:role="supports"',
    "leg:a": 'leg:grade="A"',
    "leg:<=B": 'leg:grade<="B"',
    "leg:role=cuts_against": 'leg:role="cuts_against"',
    "leg:grade<C": 'leg:grade<"C"',
    "leg:ground=*": "leg:ground?",
    'leg:ground="a b"': 'leg:ground="a b"',
    'leg:ground="*"': 'leg:ground="*"',
    'passage:text="budget short*"': "passage:text~'budget short*'",
    'passage:text=">5"': "passage:text~'>5'",
    "passage:text=short*": "passage:text~'short'*",
    'concerns:E"a=b"': 'concerns:entity="Ea=b"',
    "leg:": "leg?",
    "leg:*": "leg?",
    "concerns:ENT-1": 'concerns:entity="ENT-1"',
    "concerns:ENT<1": 'concerns:entity="ENT<1"',
    'concerns:"a=b"': 'concerns:entity="a=b"',
    "passage:culvert": "passage:text~'culvert'",
    'passage:"budget short*"': "passage:text~'budget short*'",
    "passage:page>3": "passage:page>3",
  });
  const parts = ["role", "axis", "source", "grade", "ground"];
  warned([
    ["leg:capture", { code: "word_ambiguous", field: "leg", parts: ["axis", "source"] }],
    ["leg:bogus=x", { code: "part_unknown", field: "leg", parts }],
    ['leg:ground=""', { code: "value_missing", field: "ground" }],
    ["leg:grade>=", { code: "value_missing", field: "grade" }],
    ["leg:nonsense", { code: "value_unreadable", field: "grade" }],
    ["leg:role=nonsense", { code: "value_unlisted", field: "role", listed: ["supports", "cuts_against"] }],
    ["passage:>=bar", { code: "comparison_unsupported", field: "text" }],
    ["passage:---", { code: "word_missing" }],
  ]);
});

// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
test("a sort asks an order and selects nothing, descending unless ascending is asked, and the last one stands", () => {
  const sorts: [string, object | null][] = [
    ["water", null],
    ["sort:created", { by: "field", field: "created", descending: true }],
    ["sort:-created", { by: "field", field: "created", descending: true }],
    ["sort:created:desc", { by: "field", field: "created", descending: true }],
    ["sort:Created:asc", { by: "field", field: "created", descending: false }],
    ["sort:relevance", { by: "relevance" }],
    ["sort:created sort:amount", { by: "field", field: "amount", descending: true }],
  ];
  for (const [typed, sort] of sorts) {
    const query = read(typed);
    assert.deepEqual([query.sort, query.warnings], [sort, []], typed);
  }
  assert.equal(shown(read("sort:created water").tree), "'water'");
});

test("a sort that cannot be read as typed is named in a warning, and orders by what can be read of it", () => {
  const descending = { by: "field", field: "created", descending: true };
  const unread = (field: string) => ({ code: "sort_direction_unread", dropped: false, field });
  const cases: [string, object, object][] = [
    ["sort:created:banana", descending, unread("created")],
    ["sort:created:ascorbic", descending, unread("created")],
    ["sort:-created:asc", descending, unread("created")],
    ["sort:relevance:asc", { by: "relevance" }, unread("relevance")],
    ["sort:-relevance", { by: "relevance" }, unread("relevance")],
  ];
  for (const [typed, sort, warning] of cases) {
    const query = read(typed);
    assert.deepEqual([query.sort, query.warnings], [sort, [{ typed, ...warning }]], typed);
  }
  const excluded = read("-sort:created");
  assert.deepEqual(excluded.sort, descending);
  assert.deepEqual(excluded.warnings, [{ typed: "-", dropped: true, code: "operator_unused" }]);
  warned([
    ["sort:nope", { code: "sort_unknown", field: "nope" }],
    ["sort:title", { code: "sort_unsortable", field: "title" }],
    ["sort:leg", { code: "sort_unsortable", field: "leg" }],
  ]);
});

// ---- the vocabulary ----

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
test("a vocabulary is a frozen copy of what it was given, and a faulty one is refused by the name at fault", () => {
  const given = [field("state", "closed", ["open"])];
  const made = vocabularyOf(given, ARMS);
  (given[0]?.values as string[]).push("later");
  assert.deepEqual(made.fields, [field("state", "closed", ["open"])]);
  assert.deepEqual(made.arms, ARMS);
  assert.ok(Object.isFrozen(made) && Object.isFrozen(made.fields) && Object.isFrozen(made.arms[0]?.parts));
  assert.equal(shown(parseQuery("state:open", made).tree), 'state="open"');

  const arm = (parts: (typeof FIELDS)[number][], bare: string, name = "leg") => ({ name, parts, bare });
  const part = field("role", "id");
  const cases: [Parameters<typeof createVocabulary>[0], string, string][] = [
    [{ fields: [field("Not a name", "id")], arms: [] }, "name_malformed", "Not a name"],
    [{ fields: [], arms: [arm([part], "role", "a-b")] }, "name_malformed", "a-b"],
    [{ fields: [], arms: [arm([field("a:b", "id")], "a:b")] }, "name_malformed", "a:b"],
    ...["has", "sort", "text", "relevance"].map((name): (typeof cases)[number] => [
      { fields: [field(name, "text")], arms: [] },
      "name_reserved",
      name,
    ]),
    [{ fields: [part, part], arms: [] }, "name_taken", "role"],
    [{ fields: [field("leg", "id")], arms: [arm([part], "role")] }, "name_taken", "leg"],
    [{ fields: [], arms: [arm([part, part], "role")] }, "name_taken", "role"],
    [{ fields: [field("a", "closed")], arms: [] }, "values_malformed", "a"],
    [{ fields: [field("a", "closed", [])], arms: [] }, "values_malformed", "a"],
    [{ fields: [field("a", "closed", ["x", " "])], arms: [] }, "values_malformed", "a"],
    [{ fields: [field("a", "closed", ["x", "X"])], arms: [] }, "values_malformed", "a"],
    [{ fields: [field("a", "id", ["x"])], arms: [] }, "values_malformed", "a"],
    [{ fields: [field("a", "toString" as never)], arms: [] }, "values_malformed", "a"],
    [{ fields: [], arms: [arm([field("a", "closed")], "a")] }, "values_malformed", "a"],
    [{ fields: [], arms: [arm([part], "other")] }, "bare_unknown", "leg"],
  ];
  for (const [entries, code, name] of cases)
    assert.deepEqual(createVocabulary(entries), { ok: false, code, name }, `${code} ${name}`);
});

test("a condition fits the field it names when the field can answer it, its value in its one form", () => {
  const term = { op: "term", text: "water", prefix: false } as const;
  const fit = (name: string, condition: object) => {
    const held = FIELDS.find((one) => one.name === name) as (typeof FIELDS)[number];
    return conditionFits(held, { field: name, ...condition } as FieldCondition);
  };
  const cases: [string, object, boolean][] = [
    ["id", { is: "present" }, true],
    ["title", { is: "matching", match: term }, true],
    ["title", { is: "matching", match: { op: "near", terms: [term, term], within: 3 } }, true],
    ["title", { is: "matching", match: { op: "near", terms: [term], within: 3 } }, false],
    ["title", { is: "matching", match: { ...term, text: "--" } }, false],
    ...[0, 100].map((within): [string, object, boolean] => [
      "title",
      { is: "matching", match: { op: "near", terms: [term, term], within } },
      true,
    ]),
    ...[-5, 101, 1.5, Number.NaN, 1e9].map((within): [string, object, boolean] => [
      "title",
      { is: "matching", match: { op: "near", terms: [term, term], within } },
      false,
    ]),
    ["title", { is: "=", value: "water" }, false],
    ["state", { is: "matching", match: term }, false],
    ["state", { is: "=", value: "Set aside" }, true],
    ["state", { is: "=", value: "set aside" }, false],
    ["state", { is: ">", value: "open" }, false],
    ["amount", { is: "between", from: 1, to: 1 }, true],
    ["amount", { is: "between", from: 2, to: 1 }, false],
    ["amount", { is: "=", value: "42" }, false],
    ["amount", { is: "=", value: Number.NaN }, false],
    ["created", { is: "=", value: 2026 }, false],
    ["created", { is: ">=", value: "2026-01-01" }, true],
    ["created", { is: "between", from: "2026-01-01", to: "2026-13-01" }, false],
    ["capture", { is: "<=", value: "B" }, true],
    ["capture", { is: "<=", value: "undetermined" }, false],
    ["capture", { is: "between", from: "A", to: "B" }, false],
    ["id", { is: "nearly", value: "x" }, false],
    ["id", { is: "=", value: "x", or: ["y"] }, true],
    ["state", { is: "=", value: "open", or: ["open"] }, false],
  ];
  for (const [name, condition, fits] of cases)
    assert.equal(fit(name, condition), fits, `${name} ${JSON.stringify(condition)}`);
  assert.equal(conditionFits(field("other", "id"), { field: "id", is: "present" }), false, "another field's condition");
});

test("words fit when every join has a part, every term a word and every proximity two terms within the bound", () => {
  const term = { op: "term", text: "water", prefix: false } as const;
  const near = { op: "near", terms: [term, term], within: 3 } as const;
  for (const words of [term, near, { op: "and", of: [term, { op: "or", of: [near, { op: "not", of: term }] }] }])
    assert.equal(wordsFit(words as Words), true, JSON.stringify(words));
  const faulty: unknown[] = [
    null,
    { op: "xx" },
    { op: "and", of: [] },
    { op: "or" },
    { op: "not", of: null },
    { ...term, text: "---" },
    { op: "term", prefix: false },
    { ...near, terms: [term] },
    { ...near, within: -1 },
    { op: "and", of: [term, { op: "not", of: { ...term, text: "" } }] },
  ];
  for (const words of faulty) assert.equal(wordsFit(words as Words), false, JSON.stringify(words));
});
