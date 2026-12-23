// The words as they are asked for and said. A test names a word by its key and compares it with the list, never with
// English written here.
//
// canon:jfr22y — A test checks a word's key, never its English

import assert from "node:assert/strict";
import { test } from "node:test";
import type { OpDescription } from "@civicsmith/kernel-ops";
import {
  CHECKER_WORDS,
  codeWord,
  FEED_WORDS,
  findWord,
  foreignCodeWord,
  placeholdersOf,
  refusalWords,
  say,
  TEAM_COPY_WORDS,
  type VocabularyName,
  type WordKey,
  words,
} from "../contract.ts";
import type { Elsewhere, Vocabulary } from "../src/bind.ts";
import { VOCABULARIES } from "../src/words/codes/index.ts";
import { ITEMS } from "../src/words/items.ts";
import { OWNERS_REFUSALS, REFUSALS } from "../src/words/refusals.ts";
import { REMEDIES } from "../src/words/remedies.ts";

const owner = (name: string): OpDescription["owner"] => `@civicsmith/${name}` as OpDescription["owner"];
const english = (key: string): string => {
  const word = findWord(key);
  assert.ok(word !== null, key);
  return word.en;
};

// ---- the list ----

// canon:cjpnjg — Word key
test("every key is dotted, names a word once, and its English is one line that is not blank", () => {
  const all = words();
  assert.equal(new Set(all.map(({ key }) => key)).size, all.length);
  for (const { key, en, note } of all) {
    assert.match(key, /^[a-z][a-z0-9-]*(\.[A-Za-z0-9_/+ -]+)+$/);
    assert.equal(en, en.trim(), key);
    assert.match(en, /^\S[^\n]*$/, key);
    assert.ok(note === null || note.trim() !== "", key);
    // A brace that opens no placeholder would be read by whoever sees the word.
    assert.doesNotMatch(en.replace(/\{\w+\}/g, ""), /[{}]/, key);
    assert.equal(findWord(key)?.en, en);
  }
});

test("a key the list has not is answered null", () => {
  assert.equal(findWord("no.such.word"), null);
  assert.equal(findWord("constructor"), null);
});

// canon:99egr2 — Each fixed term carries a note on what it means, and renaming words within a language is not offered
// canon:mmg9wy — Fixed term
test("the grades, the scales, the gaps, the origins, the weights, the queue's kinds and the path are protected, each with its meaning", () => {
  const marks = words().filter(({ key }) => /^(weight|mark)\..*\.name$/.test(key));
  assert.ok(marks.length >= 27);
  for (const { key, note, protected: isProtected } of marks) {
    assert.ok(isProtected, key);
    assert.equal(note, english(key.replace(/name$/, "means")), key);
  }
});

// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
test("a package's plain undetermined is the one fixed term, with its note", () => {
  const term = findWord("mark.gap.undetermined.name");
  const plain = (Object.keys(VOCABULARIES) as VocabularyName[]).filter((name) =>
    Object.hasOwn(VOCABULARIES[name].words, "undetermined"),
  );
  assert.ok(plain.length > 20);
  for (const name of plain) {
    if (name === "case-drafts.missing-shown.judged") continue;
    const word = findWord(`${name}.undetermined`);
    assert.deepEqual([word?.en, word?.note, word?.protected], [term?.en, term?.note, true], name);
  }
});

// canon:3t497w — A protected word changed from the assistant's draft is recorded as changed and waits on nobody
test("what says who can see something, or warns of what leaves the team, is protected", () => {
  for (const key of [
    "authority.hidden",
    "capture.opening-tells.giver",
    "case-drafts.what_leaves_cannot_be_revoked",
    "fetch.source_sees_your_address",
    "filings.starter",
    "guides.legal_information_not_legal_advice",
    "screen.contradictions.first-act",
  ])
    assert.equal(findWord(key)?.protected, true, key);
  assert.equal(findWord("calc.count")?.protected, false);
});

// canon:wjc65w — The words Civicsmith avoids in its own text, and what it says instead
// canon:fz0wsb — Civicsmith's own words are written in American English
test("no word uses an exclamation mark, the words Civicsmith avoids everywhere, or British spelling", () => {
  const avoided =
    /!|\b(oops|submit|something went wrong|are you sure|users?|ledger|diverted|misused|corrupt|illegal|fraud|suspicious)\b/i;
  const british =
    /organis|recognis|labell|cancell|colour|favour|centre|defence|licence|judgement|behaviour|programme\b/i;
  for (const { key, en } of words()) {
    assert.doesNotMatch(en, avoided, key);
    assert.doesNotMatch(en, british, key);
  }
});

// ---- saying a word ----

test("each placeholder is filled with its value, a number as it is written, and a brace in a value is left alone", () => {
  const key = codeWord("civil-time", "overlap");
  const [one, two] = placeholdersOf(english(key));
  assert.ok(one !== undefined && two !== undefined);
  const said = say({ key, values: { [one]: "{value_2}", [two]: 0, more: "unread" } });
  assert.equal(
    said,
    english(key).replace(/\{\w+\}/g, (name) => (name === `{${one}}` ? "{value_2}" : "0")),
  );
});

test("a value may itself be something said, and is said in the same language", () => {
  const key: WordKey = "screen.restore.let-in";
  const inner = codeWord("civil-time", "wall_time_twice");
  const filled = english(inner).replace("{value}", "1:30");
  const values = { member: "ada", at: "Monday", reason: { key: inner, values: { value: "1:30" } } };
  assert.ok(say({ key, values }).includes(filled));
  const translated = (asked: WordKey): string | null => (asked === inner ? "porque {value}" : null);
  assert.ok(say({ key, values }, translated).includes("porque 1:30"));
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
test("a word is said in the member's language where it is translated, and in English otherwise, word by word", () => {
  const key = codeWord("civil-time", "tolled_days_added");
  const values = { count: 3 };
  const inEnglish = english(key).replace("{count}", "3");
  assert.equal(
    say({ key, values }, () => "Días añadidos: {count}"),
    "Días añadidos: 3",
  );
  // One that leaves a placeholder out is the translator's to choose; one that names another could not be filled.
  assert.equal(
    say({ key, values }, () => "Días añadidos"),
    "Días añadidos",
  );
  for (const unusable of [null, "", "  ", "Días añadidos: {days}"])
    assert.equal(
      say({ key, values }, () => unusable),
      inEnglish,
    );
  assert.equal(say({ key, values }, null), inEnglish);
});

test("a key the list has not, and a placeholder with no value, are defects and throw", () => {
  assert.throws(() => say("no.such.word" as WordKey), /no\.such\.word/);
  const key = codeWord("civil-time", "tolled_days_added");
  assert.throws(() => say(key), /count/);
  assert.throws(() => say({ key, values: { count: null } }), /count/);
  assert.throws(() => say({ key: codeWord("civil-time", "tolled_days_added"), values: { toString: "1" } }), /count/);
});

test("the placeholders of a text are its names, each once, in their order", () => {
  assert.deepEqual(placeholdersOf("{b} {a} {b} {} {c d}"), ["b", "a"]);
});

// ---- a code's words ----

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("every code of every vocabulary leads to a word, its own or the one the vocabulary says has it", () => {
  let led = 0;
  for (const [name, one] of Object.entries(VOCABULARIES)) {
    const { words: own, elsewhere } = one as Vocabulary<string, Elsewhere<string>>;
    for (const code of [...Object.keys(own), ...Object.values(elsewhere).flat()]) {
      const key = codeWord(name as VocabularyName, code as never);
      assert.notEqual(findWord(key), null, `${name} ${code}`);
      led++;
    }
    for (const there of Object.keys(elsewhere))
      assert.ok(there === "refusal" || Object.hasOwn(VOCABULARIES, there), `${name} names ${there}`);
  }
  assert.ok(led > 3500);
});

test("a code that means something else in one type has that type's words there", () => {
  assert.equal(codeWord("looks", "link"), "looks.link");
  assert.equal(codeWord("looks.frontier-channel", "link"), "looks.frontier-channel.link");
  // One the type shares with the package is the package's word, held once.
  assert.equal(codeWord("looks.frontier-channel", "mention"), "looks.mention");
});

test("a code carried as text finds its owner's words, then the refusal's, then none", () => {
  assert.equal(foreignCodeWord(owner("intake-file-safety"), "scan_hold"), "file-safety.scan_hold");
  assert.equal(foreignCodeWord(owner("kernel-record"), "retirement_cited"), "refusal.retirement_cited.says");
  assert.equal(foreignCodeWord(owner("slice-looks"), "no_such_code"), null);
  assert.equal(foreignCodeWord(owner("no-such-package"), "constructor"), null);
});

// ---- a refusal ----

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
test("every refusal has its sentence and what to do next, and one a package means otherwise has that package's", () => {
  for (const code of Object.keys(REFUSALS)) {
    const { says, next } = refusalWords({ code });
    assert.equal(says.key, `refusal.${code}.says`);
    assert.equal(next.key, `refusal.${code}.next`);
    assert.notEqual(say(says), "");
    assert.notEqual(say(next), "");
  }
  for (const [short, codes] of Object.entries(OWNERS_REFUSALS))
    for (const code of Object.keys(codes)) {
      const { says } = refusalWords({
        code,
        op: { name: "any" as OpDescription["name"], owner: owner(`slice-${short}`) },
      });
      assert.equal(says.key, `refusal.${short}.${code}.says`);
      assert.notEqual(say(says), say(refusalWords({ code }).says), `${short} ${code} says nothing else`);
    }
});

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
test("an act with a recommendation of its own gives it, after the same sentence", () => {
  for (const [name, codes] of Object.entries(REMEDIES))
    for (const code of Object.keys(codes)) {
      const { says, next } = refusalWords({
        code,
        op: { name: name as OpDescription["name"], owner: owner("no-such-package") },
      });
      assert.equal(says.key, `refusal.${code}.says`);
      assert.equal(next.key, `act.${name}.refused.${code}`);
    }
});

// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
test("a refusal carries the word that nothing was changed", () => {
  assert.equal(refusalWords({ code: "last_owner" }).nothingWritten, "refusal.nothing-written");
});

test("a code the list has no words for is said by its code, never hidden", () => {
  for (const code of ["not_in_the_list", "constructor"]) {
    const { says, next } = refusalWords({
      code,
      op: { name: "record_lead" as OpDescription["name"], owner: owner("slice-looks") },
    });
    assert.equal(says.key, "refusal.unworded.says");
    assert.ok(say(says).includes(code));
    assert.notEqual(say(next), "");
  }
});

// ---- what fills a sentence ----

test("no refusal's words need a value, since a refusal carries none but the items it names", () => {
  for (const { key, en } of words())
    if (/^(refusal|act)\./.test(key) && !key.startsWith("refusal.unworded."))
      assert.deepEqual(placeholdersOf(en), [], key);
});

test("a sentence of an item asks only for the values its package gives with that code", () => {
  // The contracts state the codes and not the values, which are read here from what each package gives.
  const given: Readonly<Record<string, readonly string[]>> = {
    engine_measures_worse: ["was", "now"],
    security_tool_in_trouble: ["tool"],
    question_surfaced: ["words"],
    wait_due: ["what"],
    source_out_of_reach: ["address"],
    domain_no_longer_shown: ["host"],
    standing_found: ["things"],
  };
  for (const [kind, { says }] of Object.entries(ITEMS))
    for (const [code, en] of Object.entries(says))
      for (const name of placeholdersOf(en)) assert.ok(given[kind]?.includes(name), `${kind} ${code} asks for ${name}`);
});

// ---- the programs' words ----

test("the programs' words are in the list, and each asks only for what its contract says fills it", () => {
  const asked = (of: Readonly<Record<string, string>>): Set<string> =>
    new Set(Object.values(of).flatMap(placeholdersOf));
  for (const name of asked(TEAM_COPY_WORDS))
    assert.ok(["what", "count", "code", "fingerprint", "ends", "at", "password"].includes(name), name);
  const feed = ["team", "slug", "case"];
  const more: Readonly<Record<string, readonly string[]>> = {
    "feed.title": ["title"],
    "feed.stake": ["stake", "since"],
    "feed.matter_stake": ["stake", "since"],
    "feed.title_withheld": ["orderCase", "orderEntry"],
    "feed.title_deleted": ["orderCase", "orderEntry"],
    "entry.withheld": ["entry", "date", "orderCase", "orderEntry"],
    "entry.taken_back": ["entry", "date", "what", "by", "byDate"],
  };
  for (const [key, en] of Object.entries(FEED_WORDS))
    for (const name of placeholdersOf(en)) assert.ok([...feed, ...(more[key] ?? [])].includes(name), `${key} ${name}`);
  for (const [program, of] of [
    ["checker", CHECKER_WORDS],
    ["team-copy", TEAM_COPY_WORDS],
    ["feed", FEED_WORDS],
  ] as const)
    for (const [key, en] of Object.entries(of)) assert.equal(english(`${program}.${key}`), en);
});
