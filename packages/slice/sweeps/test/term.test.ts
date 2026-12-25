// Terms of a sweep: what each finds, what is refused, and that the worst of them ends.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isCut, termOf } from "../src/term.ts";

const finds = (term: string, text: string): boolean => {
  const read = termOf(term);
  return read.ok ? read.test(text) : assert.fail(`${term} was refused: ${read.fault}`);
};
const fault = (term: string): string | null => {
  const read = termOf(term);
  return read.ok ? null : read.fault;
};

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("a literal is found anywhere, whatever the case, and its signs stand for themselves", () => {
  assert.ok(finds("Agenda", "city AGENDAS 2026"));
  assert.ok(finds("a.b*", "x A.B* y"));
  assert.ok(!finds("a.b*", "xaabb"));
  assert.ok(finds("//", "https://city.example.org"));
  assert.ok(finds("Ä", "über ä"));
});

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("a regular expression finds what the usual ones do", () => {
  const cases: readonly (readonly [string, string, boolean])[] = [
    ["/^agenda$/", "Agenda", true],
    ["/^agenda$/", "the agenda", false],
    ["/minutes|agenda/", "see MINUTES", true],
    ["/20\\d\\d-0[1-9]/", "x 2026-05 y", true],
    ["/20\\d\\d-0[1-9]/", "x 2026-10 y", false],
    ["/\\bcat\\b/", "a cat sat", true],
    ["/\\bcat\\b/", "concatenate", false],
    ["/\\Bcat/", "concat", true],
    ["/a{2,3}b/", "caaab", true],
    ["/^a{2,3}b/", "aaaab", false],
    ["/a{2}b/", "ab", false],
    ["/a{,3}/", "a{,3}", true],
    ["/x?y+z*$/", "yy", true],
    ["/(?:ab)+c/", "xababc", true],
    ["/(?<year>\\d{4})/", "in 2026", true],
    ["/[^a-z]/", "ABC", false],
    ["/[^a-z]/", "a1", true],
    ["/[]a]/", "]", true],
    ["/[\\w-]+@/", "a-b@", true],
    ["/\\x41\\u0042/", "ab", true],
    ["/a.c/", "a\nc", false],
    ["/a*?b/", "aab", true],
    ["/()/", "", true],
    ["/(a*)*$/", "aaab", true],
  ];
  for (const [term, text, found] of cases) assert.equal(finds(term, text), found, `${term} in ${text}`);
});

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("a term that refers back, looks around, does not compile or is too large is refused by its fault", () => {
  for (const term of ["/(a)\\1/", "/(?<n>a)\\k<n>/", "/a(?=b)/", "/a(?!b)/", "/(?<=a)b/", "/(?<!a)b/"])
    assert.equal(fault(term), "term_construct", term);
  for (const term of [
    "/(a/",
    "/a)/",
    "/[a/",
    "/*a/",
    "/a{3,2}/",
    "/\\/",
    "/\\q/",
    "/^*/",
    "/(?i)a/",
    "/[z-a]/",
    "/\\xg1/",
    "/(?<n/",
  ])
    assert.equal(fault(term), "term_unreadable", term);
  for (const term of ["/a{101}/", "/((a{100}){100}){100}/", "/(.{0,99}){0,19}~/"])
    assert.equal(fault(term), "term_too_large", term);
});

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("the terms that never end in a matcher that backtracks end here, over as much of a text as is read", () => {
  const long = "a".repeat(5000);
  for (const term of ["/(a+)+$b/", "/(a|a)*b/", "/(a|aa)+b/", "/(a*)*b/", "/([a-z]+)*\\d/", "/(.*)(.*)(.*)(.*)x/"])
    assert.equal(finds(term, long), false, term);
  assert.ok(!finds("b", `${"a".repeat(2048)}b`), "what follows the first 2,048 characters is not read");
  assert.ok(finds("b", `${"a".repeat(2047)}b`));
  assert.deepEqual([isCut("a".repeat(2048)), isCut("a".repeat(2049)), isCut("😀".repeat(2048))], [false, true, false]);
});

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
test("what matching did is told, and grows no faster than the text", () => {
  const work = (term: string, length: number): number => {
    const [read, spent] = [termOf(term), { steps: 0 }];
    assert.ok(read.ok && !read.test("a".repeat(length), spent));
    return spent.steps;
  };
  for (const term of ["/(.{0,99}){0,4}~/", "/(a|a)*b/", "wanted"]) {
    const [half, whole] = [work(term, 1000), work(term, 2000)];
    assert.ok(half > 0 && whole <= 2.2 * half, `${term} took ${half}, then ${whole}`);
    assert.equal(work(term, 9000), work(term, 2048));
    assert.ok(whole <= 2000 * 1001, term);
  }
});
