import assert from "node:assert/strict";
import { test } from "node:test";
import { NEAR_DEFAULT, NEAR_MAX, NESTING_MAX } from "../contract.ts";
import { read, readsAs, shown } from "./support.ts";

// canon:pbn3q9 — A bare string of several words means all of them
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
test("words side by side are all wanted; and, or, not, a minus, parentheses, phrases and prefixes read as typed", () => {
  readsAs({
    "": "nothing",
    "  ": "nothing",
    water: "'water'",
    "water main": "(and 'water' 'main')",
    "main OR sewer": "(or 'main' 'sewer')",
    "a b OR c d": "(or (and 'a' 'b') (and 'c' 'd'))",
    "water AND budget": "(and 'water' 'budget')",
    "water or near budget": "(and 'water' 'or' 'near' 'budget')",
    "water NOT budget": "(and 'water' (not 'budget'))",
    "water -budget": "(and 'water' (not 'budget'))",
    "NOT NOT water": "'water'",
    "(main OR sewer) -fund": "(and (or 'main' 'sewer') (not 'fund'))",
    "-(main sewer)": "(not (and 'main' 'sewer'))",
    "((a) (b OR (c)))": "(and 'a' (or 'b' 'c'))",
    '"main broke"': "'main broke'",
    '"main broke': "'main broke'",
    "water*": "'water'*",
    '"water*"': "'water*'",
    '"AND"': "'AND'",
    "2026-0042": "'2026-0042'",
  });
});

// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
test("a proximity holds words, phrases and prefixes within its distance, bare or limited to what holds text", () => {
  assert.deepEqual([NEAR_DEFAULT, NEAR_MAX], [10, 100]);
  readsAs({
    "NEAR(alpha beta)": "near('alpha' 'beta', 10)",
    'NEAR("water main" brok*, 3) x': "(and near('water main' 'brok'*, 3) 'x')",
    'NEAR("a) b" c, 0)': "near('a) b' 'c', 0)",
    "text:NEAR(a b)": "text~near('a' 'b', 10)",
    "title:NEAR(a b)": "title~near('a' 'b', 10)",
    "passage:NEAR(a b, 2)": "passage:text~near('a' 'b', 2)",
    "NEAR alpha": "(and 'NEAR' 'alpha')",
    "NEAR(a b, c d, 3)": "near('a' 'b' 'c' 'd', 3)",
    "NEAR(water, main, 3)": "near('water' 'main', 3)",
    "near(alpha beta)": "(and 'near' (and 'alpha' 'beta'))",
  });
  const cases: [string, string, object][] = [
    ["NEAR(a b, 500)", "near('a' 'b', 100)", { code: "near_distance_bounded", read: 100, dropped: false }],
    ["NEAR(a b, -2)", "near('a' 'b', 0)", { code: "near_distance_bounded", read: 0, dropped: false }],
    ["NEAR(a b, 2.5)", "(and 'a' 'b')", { code: "near_distance_malformed", dropped: false }],
    ["NEAR(a b, )", "(and 'a' 'b')", { code: "near_distance_malformed", dropped: false }],
    ["text:NEAR(a b, x)", "(and text~'a' text~'b' text~'x')", { code: "near_distance_malformed", dropped: false }],
    ["NEAR(water, main)", "(and 'water' 'main')", { code: "near_distance_malformed", dropped: false }],
    ["NEAR(a, b, c*)", "(and 'a' 'b' 'c'*)", { code: "near_distance_malformed", dropped: false }],
    ["NEAR(a, b", "(and 'a' 'b')", { code: "near_unclosed", dropped: false }],
    ["NEAR(a b", "(and 'a' 'b')", { code: "near_unclosed", dropped: false }],
    ["NEAR(a --- , 3)", "'a'", { code: "near_too_few", dropped: false }],
    ["NEAR(, 3)", "nothing", { code: "near_too_few", dropped: true }],
  ];
  for (const [typed, tree, warning] of cases) {
    const query = read(typed);
    assert.equal(shown(query.tree), tree, typed);
    assert.deepEqual(query.warnings, [{ typed, ...warning }], typed);
  }
});

test("each part that cannot be read is named in a warning, and the rest stands", () => {
  const cases: [string, string, [string, string][]][] = [
    ["(main OR sewer", "(or 'main' 'sewer')", [["parenthesis_unclosed", "(main OR sewer"]]],
    ["main) sewer", "(and 'main' 'sewer')", [["parenthesis_unopened", ")"]]],
    ["water () main", "(and 'water' 'main')", [["word_missing", "()"]]],
    [
      "water --- ...",
      "'water'",
      [
        ["word_missing", "-"],
        ["word_missing", "..."],
      ],
    ],
    ['water ""', "'water'", [["word_missing", '""']]],
    ["text:---", "nothing", [["word_missing", "text:---"]]],
    ["NEAR(a --- b)", "near('a' 'b', 10)", [["word_missing", "---"]]],
    ["water AND", "'water'", [["operator_unused", "AND"]]],
    [
      "OR water OR",
      "'water'",
      [
        ["operator_unused", "OR"],
        ["operator_unused", "OR"],
      ],
    ],
    ["a AND AND b", "(and 'a' 'b')", [["operator_unused", "AND"]]],
    ["a OR OR b", "(or 'a' 'b')", [["operator_unused", "OR"]]],
    ["NOT OR water", "(not 'water')", [["operator_unused", "OR"]]],
    ["water NOT", "'water'", [["operator_unused", "NOT"]]],
  ];
  for (const [typed, tree, warnings] of cases) {
    const query = read(typed);
    assert.equal(shown(query.tree), tree, typed);
    assert.deepEqual(
      query.warnings.map((warning) => [warning.code, warning.typed]),
      warnings,
      typed,
    );
  }
});

// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
test("joined by any, parts side by side are any of them wanted, what is excluded stays excluded, and an AND stands", () => {
  readsAs(
    {
      "main sewer": "(or 'main' 'sewer')",
      "main sewer -budget": "(and (or 'main' 'sewer') (not 'budget'))",
      "main NOT sewer NOT budget": "(and 'main' (not 'sewer') (not 'budget'))",
      "NOT water NOT sewer": "(and (not 'water') (not 'sewer'))",
      "water AND budget": "(and 'water' 'budget')",
      "a b AND c": "(or 'a' (and 'b' 'c'))",
      "a AND b c AND d -e": "(and (or (and 'a' 'b') (and 'c' 'd')) (not 'e'))",
      "a AND NOT b c": "(and (or 'a' 'c') (not 'b'))",
      "a sort:created AND b": "(or 'a' 'b')",
      "a AND sort:created b": "(or 'a' 'b')",
      "a AND sort:created AND b": "(and 'a' 'b')",
      "water fund -(main sewer)": "(and (or 'water' 'fund') (not (and 'main' 'sewer')))",
      "a b -((c d) OR e)": "(and (or 'a' 'b') (not (or (and 'c' 'd') 'e')))",
      "a (b c) -(d e) (f g)": "(and (or 'a' (or 'b' 'c') (or 'f' 'g')) (not (and 'd' 'e')))",
    },
    "any",
  );
  assert.equal(shown(read("a b AND c").tree), "(and 'a' 'b' 'c')", "joined by all, every part is wanted alike");
});

// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
test("a wider reading exists only where two parts or more stand side by side and no OR joins anything to them", () => {
  for (const typed of [
    "water budget",
    "(water budget)",
    "water budget -main",
    "water state:open",
    "a b AND c",
    "a b AND sort:created",
  ])
    assert.equal(read(typed).widenable, true, typed);
  for (const typed of [
    "",
    "water",
    "water -main",
    "water OR budget",
    "(water main) OR budget",
    "water AND budget",
    "water AND budget AND sort:created",
    "NEAR(water x, y)",
    "-(water budget)",
  ])
    assert.equal(read(typed).widenable, false, typed);
  assert.equal(read("water budget", "any").widenable, false, "the wider reading is not widened again");
});

test("whatever is typed is read, however deep or odd, and parentheses past the bound are read as if not there", () => {
  assert.equal(NESTING_MAX, 32);
  const nested = (depth: number) => `${"(a OR (b ".repeat(depth)}c${"))".repeat(depth)}`;
  assert.deepEqual(read(nested(NESTING_MAX / 2)).warnings, []);
  assert.deepEqual(
    read(nested(NESTING_MAX / 2 + 1)).warnings.map((warning) => warning.code),
    ["nesting_deep"],
  );
  const deep = 50_000;
  for (const typed of ["(".repeat(deep), "-(".repeat(deep), ")".repeat(100), "-".repeat(deep), "NOT ".repeat(deep)])
    assert.equal(read(typed).tree, null, typed.slice(0, 5));
  for (const [typed, tree] of [
    ["constructor", "'constructor'"],
    ["toString water", "(and 'toString' 'water')"],
    ["valueOf OR x", "(or 'valueOf' 'x')"],
    ["hasOwnProperty __proto__", "(and 'hasOwnProperty' '__proto__')"],
  ] as const)
    assert.equal(shown(read(typed).tree), tree, typed);
  for (const typed of ['"', ":", '":"', "NEAR(", "a:", "\u0000", "sort:", "has:", 'x:""', "((((", "NEAR(,,)"])
    assert.doesNotThrow(() => read(typed), typed);
});
