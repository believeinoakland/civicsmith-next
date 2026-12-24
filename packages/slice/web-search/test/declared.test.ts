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
test("a search is of any words as they are written, a question and a phrase among them, and refused only as too long or as no text", () => {
  const taken = (words: string) => {
    const outcome = searchWords(words);
    return outcome.ok ? outcome.value : outcome.code;
  };
  assert.equal(taken("  Oakland towing \n services  contract "), "Oakland towing services contract");
  for (const words of [
    "Who has the contract to tow cars for the City of Oakland?",
    "“Agreement for towing services” Oakland 2024",
    "オークランド市の車を牽引するのは誰ですか。",
    Array(SEARCH_WORDS.words).fill("w").join(" "),
    "é".repeat(SEARCH_WORDS.characters),
  ])
    assert.equal(taken(words), words);
  for (const words of ["é".repeat(SEARCH_WORDS.characters + 1), "w ".repeat(SEARCH_WORDS.words + 1)])
    assert.equal(taken(words), "words_too_long");
  for (const words of ["", "   ", "“”", `half a pair ${"\ud83d"}`, "a\u0000b"])
    assert.equal(taken(words), "arguments_malformed", JSON.stringify(words));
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
