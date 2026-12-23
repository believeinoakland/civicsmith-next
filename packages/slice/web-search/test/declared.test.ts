// What the package says without a team: its engines as data, what may be searched for, and what never leaves the copy.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ownBrowserSearch,
  SEARCH_ENGINES,
  SEARCH_GATEWAY,
  SEARCH_WORDS,
  searchWords,
  USUAL_ENGINE,
  WEB_SEARCH_PACKAGE,
  WEB_SEARCH_READINGS,
} from "../contract.ts";

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("Exa is the usual engine, in the team's hosting account, and Brave is offered beside it by a key", () => {
  assert.deepEqual(
    SEARCH_ENGINES.map(({ engine, reached }) => [engine, reached]),
    [
      ["exa", "hosting_account"],
      ["brave", "service_key"],
    ],
  );
  assert.equal(USUAL_ENGINE, "exa");
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("what each engine keeps of a search is said, with its own words and where they stand", () => {
  const [exa, brave] = SEARCH_ENGINES.map(({ terms }) => terms);
  assert.deepEqual(
    [exa?.trainsOnSearches, exa?.licenseForGood, exa?.keepsDays, exa?.asksNothingPersonal],
    [true, true, null, true],
  );
  assert.deepEqual(
    [brave?.trainsOnSearches, brave?.licenseForGood, brave?.keepsDays, brave?.asksNothingPersonal],
    [false, false, 90, false],
  );
  for (const { terms } of SEARCH_ENGINES)
    for (const { words, page, read } of terms.said) {
      assert.notEqual(words, "");
      assert.match(page, /^https:\/\//u);
      assert.match(read, /^2026-\d\d-\d\d$/u);
    }
});

test("no caller can change the engines another caller reads", () => {
  assert.throws(() => {
    (SEARCH_ENGINES[0] as { terms: { keepsDays: number | null } }).terms.keepsDays = 1;
  }, TypeError);
});

// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
test("the gateway that searches pass is to log and keep nothing of what is sent", () => {
  assert.deepEqual(SEARCH_GATEWAY, { collect_logs: false, logpush: false, cache_ttl: 0, authentication: true });
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("a search is a few keywords, and no question as a member wrote it", () => {
  const taken = (words: string, ...asked: string[]) => {
    const outcome = searchWords(words, asked);
    return outcome.ok ? outcome.value : outcome.code;
  };
  assert.equal(taken("  Oakland towing \n services  contract "), "Oakland towing services contract");
  assert.equal(taken(Array(SEARCH_WORDS.words).fill("w").join(" ")).split(" ").length, SEARCH_WORDS.words);
  assert.equal(taken("é".repeat(SEARCH_WORDS.characters)).length, SEARCH_WORDS.characters);
  for (const words of [
    "",
    "   ",
    "“”",
    "Who has the contract to tow cars for the City of Oakland?",
    "“Who was indicted?”",
    "من يدير المدينة؟",
    "Who tows cars in Oakland?!",
    "Who tows cars in Oakland? Thanks",
    "Who tows cars in Oakland?\u200b",
    "¿Quién remolca los coches?»",
    "オークランド市の車を牽引するのは誰ですか。",
    Array(SEARCH_WORDS.words + 1)
      .fill("w")
      .join(" "),
    "é".repeat(SEARCH_WORDS.characters + 1),
    `half a pair ${"\ud83d"}`,
    `a\u0000b`,
  ])
    assert.equal(taken(words), "words_not_keywords", JSON.stringify(words));
  const question =
    "Hello. Who has the contract to tow cars for the City of Oakland? I read of the A.B. Towing Co. of Oakland!";
  for (const words of [
    "who has the contract to tow cars for the city of Oakland",
    "contract to tow cars for the city",
    "I read of the A.B. Towing Co. of Oakland",
  ])
    assert.equal(taken(words, "An earlier message", question), "words_not_keywords", words);
  assert.equal(taken("誰が車を牽引しますか", "誰が車を牽引しますか？"), "words_not_keywords");
  // What names a thing is no question, though the member wrote it so.
  for (const words of ["City of Oakland", "A.B. Towing Co. of Oakland", "Oakland tow cars contract holder"])
    assert.equal(taken(words, question), words);
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("a member's own browser searches for any words of theirs, whole and as text", () => {
  const address = new URL(ownBrowserSearch(" Who tows cars & why?#\ud83d "));
  assert.equal(address.origin + address.pathname, "https://www.google.com/search");
  assert.deepEqual([...address.searchParams], [["q", "Who tows cars & why?#\ufffd"]]);
  assert.equal(address.hash, "");
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("of what is held only the team's own choice travels in an export", () => {
  assert.deepEqual(
    WEB_SEARCH_PACKAGE.tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => name),
    Object.keys(WEB_SEARCH_READINGS.tables),
  );
  assert.deepEqual(Object.keys(WEB_SEARCH_READINGS.tables), ["team_choice"]);
});
