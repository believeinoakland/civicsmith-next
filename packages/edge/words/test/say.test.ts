// The words as they are asked for and said. A test names a word by its key and compares it with the list, never with
// English written here.
//
// canon:jfr22y — A test checks a word's key, never its English

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import type { OpDescription } from "@civicsmith/kernel-ops";
import {
  BROWSER_TOOL_WORDS,
  CHECKER_WORDS,
  codeWord,
  FEED_WORDS,
  findWord,
  foreignCodeWord,
  LAWYERS_PAGE_WORDS,
  placeholdersOf,
  type Refused,
  refusalWords,
  say,
  TEAM_COPY_WORDS,
  type VocabularyName,
  type WordKey,
  words,
} from "../contract.ts";
import type { Elsewhere, Vocabulary } from "../src/bind.ts";
import { OTHER_MEANINGS } from "../src/protected.ts";
import { VOCABULARIES } from "../src/words/codes/index.ts";
import { ITEMS } from "../src/words/items.ts";
import { OWNERS_REFUSALS, REFUSALS } from "../src/words/refusals.ts";
import { REMEDIES } from "../src/words/remedies.ts";
import { packages } from "./contracts.ts";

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
  assert.ok(marks.length >= 32);
  for (const { key, note, protected: isProtected } of marks) {
    assert.ok(isProtected, key);
    assert.equal(note, english(key.replace(/name$/, "means")), key);
  }
});

// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
// canon:mmg9wy — Fixed term
test("a package's code for a fixed term leads to the one word held for it, unless it is listed as meaning something else", () => {
  const names = new Map(
    words()
      .filter(({ key }) => /^(weight|mark)\..*\.name$/.test(key))
      .map(({ key, en }) => [en, key]),
  );
  for (const [vocabulary, { words: own }] of Object.entries(VOCABULARIES))
    for (const [code, en] of Object.entries<string>(own)) {
      const key = `${vocabulary}.${code}`;
      const isTerm = names.has(en) && !OTHER_MEANINGS.has(key);
      assert.equal(codeWord(vocabulary as VocabularyName, code as never), isTerm ? names.get(en) : key);
      assert.equal(findWord(key) === null, isTerm, key);
    }
  assert.equal(codeWord("basis", "undetermined"), "mark.gap.undetermined.name");
  assert.equal(codeWord("basis", "machine"), "mark.origin.machine.name");
  for (const key of OTHER_MEANINGS) assert.ok(names.has(english(key)), `${key} is spelled as no fixed term is`);
});

// canon:3t497w — A protected word changed from the assistant's draft is recorded as changed and waits on nobody
test("what says who can see something, or warns of what leaves the team, is protected", () => {
  for (const key of [
    "authority.hidden",
    "withholding.opening-tells.giver",
    "review-copies.what_leaves_cannot_be_revoked",
    "member-sign-ins.source_sees_your_address",
    "filing-templates.starter",
    "guides.legal_information_not_legal_advice",
    "screen.contradictions.first-act",
  ])
    assert.equal(findWord(key)?.protected, true, key);
  assert.equal(findWord("calc.count")?.protected, false);
});

// canon:wjc65w — The words Civicsmith avoids in its own text, and what it says instead
// canon:fz0wsb — Civicsmith's own words are written in American English
// canon:xrekea — The voice's seven traits, and the words it avoids
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
test("no word uses an exclamation mark, the words Civicsmith avoids, or British English", () => {
  const avoided: readonly RegExp[] = [
    /!|\b(oops|submit|something went wrong|are you sure|users?|ledger|diverted|misused|corrupt|illegal|fraud|suspicious)\b/i,
    /\b(content|data|instance|plane|ops?|token|network|conflicts?|most connected|practice|signals?)\b/i,
    /\bknows\b|\bnot know\b|n't know\b/i,
    /^(The|Not the) same person\b|\bis (not )?the same person\b/,
    // "AI" names what a member chooses, connects or tests; what the assistant or a program made is machine work.
    /\b(read|typed|written|drafted|made|found|suggested|translated)\b[^.]* by (an |the )?AI\b/i,
  ];
  const british =
    /organis|recognis|labell|cancell|travell|modell|colour|favour|centre\b|defence|licence|judgement|behaviour|programme\b|catalogue|cheque|enquir|whilst|amongst|learnt|spelt|number plate|car park|post ?code|council tax|pavement|fortnight/i;
  // What the word is about has that name itself.
  const named: readonly string[] = [
    // The makers of outside checking tools name what is asked for so, and the member copies it from their pages.
    "file-scanner.joe-region",
    "refusal.credential_missing_api_token.says",
    "refusal.credential_missing_hec_token.says",
    "refusal.credential_missing_token.says",
    "refusal.setting_malformed_dcr_id.says",
    "refusal.setting_malformed_instance.says",
    "refusal.setting_missing_dcr_id.says",
    "refusal.setting_missing_instance.says",
    "screen.security.credential-api-token",
    "screen.security.credential-hec",
    "screen.security.credential-token",
    "screen.security.setting-instance",
    "screen.security.setting-rule",
    // What Cloudflare's own page calls a button and a role, which the member has to find there.
    "screen.ai.lasting-create",
    "screen.ai.lasting-who-may",
    // The name of a published format.
    "export.fiscal_data_package",
    // A member's own word that they know who a source is, which a published case prints (canon:c9t9tb).
    "act.say_knows_source.does",
  ];
  for (const { key, en } of words()) {
    for (const words of avoided) if (!named.includes(key)) assert.doesNotMatch(en, words, key);
    assert.doesNotMatch(en, british, key);
  }
  for (const key of named)
    assert.ok(
      avoided.some((words) => words.test(english(key))),
      `${key} needs no exception`,
    );
});

// canon:wjc65w — The words Civicsmith avoids in its own text, and what it says instead
test("what strangers read says nothing of a claim", () => {
  for (const { key, en } of words()) if (/^(checker|feed)\./.test(key)) assert.doesNotMatch(en, /\bclaim/i, key);
});

// canon:qczjb6 — What members read of a norm
test("a norm, a standard and a case that cites one are read in the same words", () => {
  for (const code of ["free", "reading_room", "paywalled"] as const)
    assert.equal(english(codeWord("case-facts", code)), english(codeWord("standards", code)));
  for (const code of ["binds", "benchmark"] as const)
    assert.equal(english(codeWord("case-facts", code)), english(codeWord("norm-binding", code)));
  // Whose discretion it is, and whom a benchmark doesn't bind, are always said.
  assert.deepEqual(placeholdersOf(english(codeWord("norms", "discretionary"))), ["holder"]);
  assert.deepEqual(placeholdersOf(english(codeWord("norms", "benchmark"))), ["body"]);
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
  for (const [name, one] of Object.entries(VOCABULARIES)) {
    const { words: own, elsewhere } = one as Vocabulary<string, Elsewhere<string>>;
    for (const code of [...Object.keys(own), ...Object.values(elsewhere).flat()]) {
      const key = codeWord(name as VocabularyName, code as never);
      assert.notEqual(findWord(key), null, `${name} ${code}`);
    }
    for (const there of Object.keys(elsewhere))
      assert.ok(there === "refusal" || Object.hasOwn(VOCABULARIES, there), `${name} names ${there}`);
  }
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
  assert.equal(foreignCodeWord(owner("kernel-record"), "uses_unreadable"), "record-declared.uses_unreadable");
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
  for (const [short, codes] of Object.entries(OWNERS_REFUSALS)) {
    const { name = short } = packages.find(({ at }) => at.endsWith(`/${short}`)) ?? {};
    for (const code of Object.keys(codes)) {
      const { says } = refusalWords({
        code,
        op: { name: "any" as OpDescription["name"], owner: name as OpDescription["owner"] },
      });
      assert.equal(says.key, `refusal.${short}.${code}.says`);
      assert.notEqual(say(says), say(refusalWords({ code }).says), `${short} ${code} says nothing else`);
    }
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
test("a refusal carries the word that nothing was changed, and its own sentences leave that to it", () => {
  assert.equal(refusalWords({ code: "last_owner" }).nothingWritten, "refusal.nothing-written");
  for (const { key, en } of words())
    if (/^refusal\..*\.(says|next)$/.test(key))
      assert.doesNotMatch(
        en,
        /\bnothing (was|is) (asked|built|changed|done|kept|removed|sent|written)|\bso nothing was\b|\b(was|is) not (done|kept|started)\b/i,
        key,
      );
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

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("each fact a refusal tells is said in its order, by the words of its name and code, or by themselves where there are none", () => {
  const { facts } = refusalWords({
    code: "last_owner",
    op: { name: "record_lead" as OpDescription["name"], owner: owner("slice-looks") },
    facts: [
      { name: "size", value: 12 },
      { name: "not_a_word_here", value: "present" },
      { name: "bound", value: null },
      // Told from 0, and said as a person counts it.
      { name: "place", value: 0 },
      { name: "reason", code: "present" },
      { name: "reason", code: "not_in_the_list" },
      { name: "reason", code: "link_unknown", owner: owner("intake-review") },
      { name: "reason", code: "benchmark", owner: owner("substrate-norms") },
      { name: "want", code: "readable", owner: owner("slice-case-checks") },
      { name: "want", code: "how_they_know", owner: owner("slice-case-checks") },
    ],
  });
  const told = (name: unknown, value: unknown) => ({ key: "refusal.fact-told", values: { name, value } });
  assert.deepEqual(facts, [
    told({ key: "refusal.fact.size" }, 12),
    told("not_a_word_here", "present"),
    told({ key: "refusal.fact.bound" }, { key: "refusal.fact-none" }),
    told({ key: "refusal.fact.place" }, 1),
    told({ key: "refusal.fact.reason" }, { key: foreignCodeWord(owner("slice-looks"), "present") }),
    told({ key: "refusal.fact.reason" }, "not_in_the_list"),
    told({ key: "refusal.fact.reason" }, { key: "refusal.review.link_unknown.says" }),
    // Its words ask for a value, which a fact has none of.
    told({ key: "refusal.fact.reason" }, "benchmark"),
    // What is wanted has a vocabulary of its own, though the package's other answers have words for one of the codes.
    told({ key: "refusal.fact.want" }, { key: "case-checks.want.readable" }),
    told({ key: "refusal.fact.want" }, { key: "case-checks.want.how_they_know" }),
  ]);
  for (const fact of facts) assert.notEqual(say(fact), "");
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
test("why a refusal came is said before its facts, a place as a person counts it, with the figure it is past", () => {
  const facts = (why: Omit<Refused, "code">) => refusalWords({ code: "last_owner", ...why }).facts;
  const told = (name: string, value: unknown) => ({
    key: "refusal.fact-told",
    values: { name: { key: `refusal.fact.${name}` }, value },
  });
  const outside = (field: string, value: string | number, figure: number | null) =>
    facts({ outside: { code: "extent_outside", field, value, figure } });
  const why = told("reason", { key: "passages.extent_outside" });
  assert.deepEqual(outside("page", 9, 4), [why, told("page", 10), told("bound", 4)]);
  assert.deepEqual(outside("at.para", 7, 3), [why, told("para", 8), told("bound", 3)]);
  assert.deepEqual(outside("slide", 3, 2), [why, told("slide", 3), told("bound", 2)]);
  assert.deepEqual(outside("sheet", "Budget", null), [why, told("sheet", "Budget")]);
  for (const [heldFor, key] of [
    ["scan_hold", "file-safety.scan_hold"],
    ["uses_unreadable", "record-declared.uses_unreadable"],
    ["not_citable_yet", "passages.not-citable.not_citable_yet"],
    ["observation_withdrawn", "refusal.observation_withdrawn.says"],
  ] as const)
    assert.deepEqual(facts({ heldFor }), [told("reason", { key })]);
  assert.deepEqual(facts({ heldFor: "not_in_the_list", browser: "stopped", facts: [{ name: "size", value: 12 }] }), [
    told("reason", "not_in_the_list"),
    told("reason", { key: "fetch.browser-fault.stopped" }),
    told("size", 12),
  ]);
});

// ---- what fills a sentence ----

test("no refusal's sentence and no recommendation needs a value, since what a refusal tells is said beside them", () => {
  for (const { key, en } of words())
    if (/^(refusal|act)\./.test(key) && !key.startsWith("refusal.unworded.") && key !== "refusal.fact-told")
      assert.deepEqual(placeholdersOf(en), [], key);
});

test("a sentence of an item asks only for the values its package gives with that code", () => {
  // The contracts state the codes and not the values, which are read here from what each package gives.
  const given: Readonly<Record<string, readonly string[]>> = {
    ai_exploring_asked: ["account", "amount", "currency", "calls"],
    ai_account_to_reconnect: ["account"],
    ai_warning_to_accept: ["account"],
    ai_account_stopped: ["account"],
    ai_gateway_name_needed: ["ai"],
    case_not_published: ["edition"],
    asked_to_sign: ["by"],
    detail_opened: ["by"],
    case_agreed: ["edition"],
    agreement_asked: ["by", "edition"],
    owner_objects: ["by", "edition"],
    hold_unsaid: ["by"],
    hold_told: ["by"],
    locked_copies_wanted: ["by"],
    locked_copies_told: ["by"],
    own_lawyers_file: [],
    asked_to_keep: ["about", "by", "since"],
    dispute_over: ["about"],
    action_date_passed: ["day", "came", "from", "citation"],
    action_dates_left: ["member", "dates"],
    action_source_ended: ["source", "portion", "day", "dates"],
    escalation_stage_proposed: ["office"],
    wizard_broken: ["name", "step"],
    plan_day_due: ["day"],
    option_reminder: ["day"],
    plan_member_left: ["member", "days", "milestones"],
    plan_source_ended: ["source", "portion", "day", "phases"],
    find_offered: ["false_alarms", "false_alarms_of"],
    engine_worse: ["engine", "version", "was", "now", "documents", "probe", "on"],
    security_tool_in_trouble: ["tool"],
    question_surfaced: ["words", "member"],
    wait_due: ["what"],
    source_out_of_reach: ["address"],
    capture_ended: ["address"],
    removed_bytes_held: ["on"],
    domain_no_longer_shown: ["host"],
    docket_owes: ["withdrawn", "newer", "edition", "says", "entry", "entries"],
    handed_agreement_wanted: ["by"],
    case_withdrawn: ["by", "edition", "reason"],
    docket_placing_stopped: ["entry"],
    published_citation_moved: ["edition"],
    removed_still_published: ["on"],
    deleted_still_held: ["on"],
    standing_found: ["things"],
    access_given: ["by", "who"],
    administrator_ended: ["who", "reason"],
    cover_given: ["by", "cover"],
    place_held_now: ["place", "named"],
    signing_key_approved: ["by", "member"],
    check_asked: ["by", "expertise", "from"],
    check_untaken: ["by", "expertise", "reached"],
    work_asked: ["by", "from", "proposed"],
    work_to_take: ["by"],
    join_asked: ["member", "project"],
    project_invited: ["by", "project"],
    ballot_open: ["who", "by", "project", "acted", "needed", "eligible", "voted", "awaited"],
    expertise_declared: ["member", "expertise"],
    export_begun: ["bound", "reason", "signer"],
    leads_left_out: ["count", "bound"],
    limited_bears: ["question", "projects", "count", "bound", "names", "why"],
    first_in_named: ["member", "reason"],
    finding_moved: ["causes", "cited", "latest", "days"],
    published_moved: ["causes", "cited", "latest", "days"],
    stance_moved: ["question", "causes"],
    milestone_overdue: ["milestone", "day"],
    project_went_quiet: ["project"],
    watched_source_news: ["project", "address"],
    condition_gaps: ["project", "count"],
    milestone_reminder: ["milestone", "day"],
    project_ownerless: ["project"],
    key_pending: ["member"],
    noticed_finding: ["check", "count", "derivation", "denominator", "false_alarms", "version", "act", "who", "day"],
    hypothesis_offered: ["statement", "false_alarms", "how"],
    identity_claim_withdrawn: ["by", "person", "other", "reason"],
    own_tie_matched: ["member", "entity", "ties", "told", "paid", "entities", "facts"],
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
    assert.ok(["what", "count", "code", "fingerprint", "ends", "at", "key", "password"].includes(name), name);
  for (const name of asked(BROWSER_TOOL_WORDS)) assert.ok(["team", "origin", "size"].includes(name), name);
  const page: Readonly<Record<string, readonly string[]>> = {
    "part.of": ["part", "parts"],
    "part.making": ["making"],
    "hold.by": ["by", "day"],
    "hold.copies": ["from", "until"],
    "hold.copies_later": ["from"],
    "own.what": ["by", "day"],
    days: ["zone"],
    "counts.stayed_out": ["count"],
    "counts.giver_unknown": ["count"],
    "file.save": ["name"],
    "file.gone": ["name"],
    "file.too_large": ["name", "size"],
    "file.part": ["name", "part"],
    "file.fingerprint": ["digest"],
  };
  for (const [key, en] of Object.entries(LAWYERS_PAGE_WORDS))
    assert.deepEqual(placeholdersOf(en), page[key] ?? [], key);
  const feed = ["team", "slug", "case"];
  const more: Readonly<Record<string, readonly string[]>> = {
    "feed.title": ["title"],
    "feed.stake": ["stake", "since"],
    "feed.matter_stake": ["stake", "since"],
    "entry.taken_back": ["entry", "date", "what", "by", "byDate"],
  };
  for (const [key, en] of Object.entries(FEED_WORDS))
    for (const name of placeholdersOf(en)) assert.ok([...feed, ...(more[key] ?? [])].includes(name), `${key} ${name}`);
  for (const [program, of] of [
    ["checker", CHECKER_WORDS],
    ["team-copy", TEAM_COPY_WORDS],
    ["feed", FEED_WORDS],
    ["browser-tool", BROWSER_TOOL_WORDS],
    ["lawyers-page", LAWYERS_PAGE_WORDS],
  ] as const)
    for (const [key, en] of Object.entries(of)) assert.equal(english(`${program}.${key}`), en);
});

// ---- what a page is sent ----

test("a page begins with what somebody outside the team can meet, is told of any word it lacks, and says it once it has come", async () => {
  // A process that takes this package as a bundler for a browser does.
  const page = `
    import { actWords, codeWord, foreignCodeWord, bringWords, refusalWords, say, withWords, words } from "@civicsmith/edge-words";
    const owner = "@civicsmith/intake-review";
    const early = codeWord("contradiction", "undetermined");
    const asked = [
      () => say("screen.published.untitled"),
      () => refusalWords({ code: "link_unknown", op: { name: "open_review_copy", owner: "@civicsmith/slice-review-copies" } }).says.key,
      () => say("screen.members.title"),
      () => say(early),
      () => actWords({ name: "expunge_document" })?.label ?? null,
      () => foreignCodeWord(owner, "no_such_code"),
      () => refusalWords({ code: "link_unknown", op: { name: "read_links", owner } }).says.key,
      () => words().length,
    ];
    const before = asked.map((one) => withWords(one)?.read ?? null);
    // The words that have come hold a sentence of others for this code, which means something else.
    const refused = { code: "link_unknown", facts: [{ name: "fault", code: "link_unknown", owner }] };
    const byCode = withWords(() => refusalWords(refused).facts[0].values.value, true)?.read ?? null;
    await bringWords();
    console.log(JSON.stringify({ byCode, before, after: asked.map((one) => withWords(one)), early }));`;
  const told = spawnSync(
    process.execPath,
    ["--conditions=browser", "--no-warnings", "--input-type=module", "-e", page],
    {
      cwd: new URL(".", import.meta.url),
      encoding: "utf8",
    },
  );
  assert.equal(told.stderr, "");
  const { byCode, before, after } = JSON.parse(told.stdout) as {
    readonly byCode: unknown;
    readonly before: readonly unknown[];
    readonly after: readonly { readonly read: unknown }[];
  };
  const whole = [
    say("screen.published.untitled"),
    "refusal.review-copies.link_unknown.says",
    say("screen.members.title"),
    say(codeWord("contradiction", "undetermined")),
    "act.expunge_document.label",
    null,
    "refusal.review.link_unknown.says",
    words().length,
  ];
  assert.equal(byCode, "link_unknown");
  assert.deepEqual(before, [...whole.slice(0, 2), null, null, null, null, null, null]);
  assert.deepEqual(
    after.map(({ read }) => read),
    whole,
  );
});
