// The words a document is read by: a jurisdiction's own document words (its clerks', staff's and systems' marks) as
// vocabulary keys, and the words of its language as one shared list per language, held here, that a profile names and
// may add to.
import assert from "node:assert/strict";
import { test } from "node:test";
import { documentWordUses, type LanguageWords, languageWordKinds, languageWords, type View } from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const hasError = (r: any, code: string, path?: string) =>
  r.errors.some((e: any) => e.code === code && (path === undefined || e.path === path));
const minimal = (extra: object = {}): any => ({
  id: "words-test",
  name: "Words (test)",
  covers: ["W"],
  test: true,
  ...extra,
});
const ok = (r: any): LanguageWords => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return r.words;
};
const viewOf = (...profiles: any[]): View => {
  const r = combine(profiles);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r.view;
};

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("document-word keys: each entry names a use of its key, a register word may name a system the profile holds", () => {
  for (const [key, uses] of Object.entries(documentWordUses)) {
    assert.ok(Object.isFrozen(uses), key);
    const r = validate(minimal({ vocabulary: { [key]: [{ use: uses[0], pattern: { re: "x" }, basis: "TEST" }] } }));
    assert.deepEqual(r, { ok: true, errors: [] }, key);
  }
  const bad = validate(
    minimal({
      vocabulary: {
        agenda_words: [
          { use: "nothing", pattern: { re: "x" }, basis: "TEST" },
          { use: "masthead", pattern: { re: "(" }, basis: "TEST" },
          { use: "masthead", pattern: { re: "x" } },
          { use: "masthead", pattern: { re: "x" }, system: "ecourt_roa", basis: "TEST" },
        ],
        register_words: [{ use: "page", pattern: { re: "Page" }, system: "nowhere", basis: "TEST" }],
      },
    }),
  );
  assert.ok(hasError(bad, "value_invalid", "vocabulary.agenda_words[0].use"));
  assert.ok(hasError(bad, "pattern_invalid", "vocabulary.agenda_words[1].pattern"));
  assert.ok(hasError(bad, "basis_missing", "vocabulary.agenda_words[2].basis"));
  assert.ok(hasError(bad, "unknown_section", "vocabulary.agenda_words[3].system"));
  assert.ok(hasError(bad, "system_unknown", "vocabulary.register_words[0].system"));
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("the shipped profiles hold every document-word key, each use valid, and name their language", () => {
  for (const id of [FIRST, TEST]) {
    const p = get(id);
    assert.deepEqual(validate(p), { ok: true, errors: [] }, id);
    for (const [key, uses] of Object.entries(documentWordUses)) {
      assert.ok(Array.isArray(p.vocabulary[key]) && p.vocabulary[key].length, `${id} ${key}`);
      for (const e of p.vocabulary[key])
        assert.ok((uses as readonly string[]).includes(e.use), `${id} ${key} ${e.use}`);
    }
    assert.equal(p.language.value, "en", id);
  }
});

// Entries of the two registers read, each as its register writes it.
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a register's own words tell a filing, an order and a hearing apart, and leave the rest told as none", () => {
  const words = get(FIRST).vocabulary.register_words.filter((e: any) => e.use.startsWith("entry_"));
  const told = (system: string, text: string) => [
    ...new Set(
      words
        .filter((e: any) => e.system === system && new RegExp(e.pattern.re, e.pattern.flags).test(text))
        .map((e: any) => e.use),
    ),
  ];
  for (const [system, text, use] of [
    ["cpuc_proceeding", "MOTION", "entry_filing"],
    ["cpuc_proceeding", "PETITION FOR MODIFICATION", "entry_filing"],
    ["cpuc_proceeding", "DECISION", "entry_order"],
    ["cpuc_proceeding", "RULING", "entry_order"],
    ["cpuc_proceeding", "PROPOSED DECISION", null],
    ["cpuc_proceeding", "NOTICE", null],
    ["courtlistener_docket", "Cross MOTION for Summary Judgment by UNITED STATES OF AMERICA", "entry_filing"],
    ["courtlistener_docket", "REPLY to opposition to motion re 52 MOTION for Summary Judgment", "entry_filing"],
    ["courtlistener_docket", "MINUTE ORDER Setting Hearing on Motions", "entry_order"],
    ["courtlistener_docket", "FINAL JUDGMENT AND ORDER granting 158 Plaintiffs' Motion", "entry_order"],
    ["courtlistener_docket", "Minute Entry for proceedings held before Judge Ellen S. Huvelle", "entry_hearing"],
    ["courtlistener_docket", "NOTICE Of Filing by UNITED STATES OF AMERICA re 52 MOTION", null],
  ] as const)
    assert.deepEqual(told(system, text), use === null ? [] : [use], text);
});

// canon:xcvweq — `found/jurisdictions`: jurisdiction profiles as data, with their validator
test("a profile without a document-word key, a language or language words still validates", () => {
  const p = get(TEST);
  for (const key of Object.keys(documentWordUses)) delete p.vocabulary[key];
  delete p.language;
  delete p.language_words;
  assert.deepEqual(validate(p), { ok: true, errors: [] });
  assert.deepEqual(validate(minimal()), { ok: true, errors: [] });
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("language: a primary language subtag with its basis; language words: known kinds, valid values, with a language", () => {
  assert.ok(
    hasError(validate(minimal({ language: { value: "en-US", basis: "TEST" } })), "locale_invalid", "language.value"),
  );
  assert.ok(hasError(validate(minimal({ language: { value: "en" } })), "basis_missing", "language.basis"));
  assert.ok(hasError(validate(minimal({ language: "en" })), "value_invalid", "language"));
  const words = (language_words: object, language: object | null = { value: "en", basis: "TEST" }) =>
    validate(minimal(language ? { language, language_words } : { language_words }));
  assert.deepEqual(words({ months: [{ pattern: { re: "Sept\\." }, value: 9, basis: "TEST" }] }), {
    ok: true,
    errors: [],
  });
  assert.ok(hasError(words({ planets: [] }), "unknown_vocabulary", "language_words.planets"));
  assert.ok(
    hasError(words({ months: [{ pattern: { re: "Undecember" }, value: 13, basis: "TEST" }] }), "value_invalid"),
  );
  assert.ok(hasError(words({ weekdays: [{ pattern: { re: "Funday" }, basis: "TEST" }] }), "value_invalid"));
  assert.ok(hasError(words({ totals: [{ pattern: { re: "sum" }, value: 1, basis: "TEST" }] }), "value_invalid"));
  assert.ok(
    hasError(
      words({ time_units: [{ pattern: { re: "fortnights?" }, value: "fortnights", basis: "TEST" }] }),
      "value_invalid",
    ),
  );
  assert.ok(hasError(words({ totals: [{ pattern: { re: "(" }, basis: "TEST" }] }), "pattern_invalid"));
  // A word is composed into other patterns, with the flag `u` or without, and must read alike in all; a phrase never is.
  const refused = (kind: string, re: string, flags = "") =>
    hasError(
      words({ [kind]: [{ pattern: { re, flags }, basis: "TEST" }] }),
      "pattern_invalid",
      `language_words.${kind}[0].pattern`,
    );
  for (const [re, flags] of [
    ["(a|b)sum\\1"],
    ["(?<x>a|b)sum"],
    ["sum\\-up"],
    ["\\p{L}+sum", "u"],
    ["[\\u{61}-\\u{7a}]sum", "u"],
    ["[𐐀-𐐧]sum", "u"],
    ["𐐀+sum", "u"],
    ["sum\\ud801"],
    ["(?:sum)?"],
    ["\\b"],
    ["sum|^"],
    ["(?=(?:s|u)m)(?<!a)"],
  ] as const) {
    assert.equal(refused("totals", re, flags), true, re);
    assert.equal(refused("verdict_phrases", re, flags), false, re);
  }
  for (const re of ["(a)sum\\\\1", "s\\u00fcm", "[À-ÿ]+sum", "\\\\p{2}sum", "𐐀sum", "\\[sum\\]", "\\bsum(?=[$^])"])
    assert.equal(refused("totals", re), false, re);
  assert.ok(hasError(words({ totals: [{ pattern: { re: "sum" } }] }), "basis_missing"));
  assert.ok(
    hasError(words({ totals: [{ pattern: { re: "sum" }, basis: "TEST" }] }, null), "value_invalid", "language_words"),
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a heading's words of contacts: each says which it is, and a language given none of them is no error", () => {
  const words = (language_words?: object) =>
    validate(minimal({ language: { value: "es", basis: "TEST" }, ...(language_words && { language_words }) }));
  const word = (re: string, value?: string) => [{ pattern: { re }, ...(value && { value }), basis: "TEST" }];
  assert.deepEqual(words(), { ok: true, errors: [] });
  assert.deepEqual(words({ address_heading_words: word("calle", "street") }), { ok: true, errors: [] });
  for (const [kind, value] of [
    ["address_heading_words", undefined],
    ["phone_heading_words", "street"],
    ["address_part_heading_words", "country"],
    ["other_address_heading_words", "word"],
    ["counting_heading_words", "whole"],
    ["list_heading_words", "word"],
    ["person_fact_heading_words", "name"],
    ["person_heading_words", "word"],
  ] as const)
    assert.ok(hasError(words({ [kind]: word("x", value) }), "value_invalid", `language_words.${kind}[0].value`), kind);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
test("the shared English list: every kind, every pattern compiles, every value is one its kind carries, each word its basis", () => {
  const w = ok(languageWords(viewOf(minimal({ language: { value: "en", basis: "TEST" } }))));
  assert.equal(w.language, "en");
  const measured = languageWordKinds.indexOf("other_numbers");
  for (const [i, kind] of languageWordKinds.entries()) {
    assert.ok(w.words[kind].length, kind);
    for (const e of w.words[kind]) {
      assert.doesNotThrow(() => new RegExp(e.pattern.re, "iu"), `${kind} ${e.pattern.re}`);
      // A shipped list not yet read again says so on every word, and general English measured on nothing says that.
      assert.equal(e.basis, i < measured ? "NOT_YET_REREAD" : "UNMEASURED", `${kind} ${e.pattern.re}`);
      // Each shared word is of the shape an addition of its kind takes, and is refused as one in its own language:
      // the list holds it once.
      const { basis: _, ...word } = e;
      const as = (value: string) =>
        validate(
          minimal({ language: { value, basis: "TEST" }, language_words: { [kind]: [{ ...word, basis: "TEST" }] } }),
        );
      assert.deepEqual(as("fr"), { ok: true, errors: [] }, `${kind} ${e.pattern.re}`);
      assert.ok(hasError(as("en"), "duplicate_word", `language_words.${kind}[0]`), `${kind} ${e.pattern.re}`);
    }
  }
  assert.deepEqual(
    w.words.months.map((m) => m.value),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
});

/** The kinds of phrase the shared English list finds in a sentence, each phrase tested alone. */
const phrasesIn = (sentence: string): string[] => {
  const { words } = ok(languageWords(viewOf(minimal({ language: { value: "en", basis: "TEST" } }))));
  return languageWordKinds.filter(
    (k) => k.endsWith("_phrases") && words[k].some((w) => new RegExp(w.pattern.re, w.pattern.flags).test(sentence)),
  );
};

// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:6pjqx3 — Strong scrutiny language without a verdict passes
test("a verdict's phrases: a source false wholesale or a speaker a liar, and no strength of doubt short of it", () => {
  for (const s of [
    "Everything from the Tribune is false and should be ignored.",
    "Everything from the ministry's press office is false.",
    "All reports from this office are fabricated.",
    "The spokesman is a liar.",
    "The council members are never credible.",
    "The agency always lies about its budget.",
    "That official never tells the truth.",
    "The press office lies.",
    "Smith lies",
    "The officials lie about costs.",
    "The officials always lie.",
    "The officials never tell the truth.",
    "The officials lie.",
    "The mayor lied.",
    "The mayor is lying.",
    "The spokesman was a liar.",
    "The spokesman is a habitual liar.",
    "City Hall lies.",
    "Mayor Smith lies.",
    "The spokesman isn't credible.",
    "Everything the agency said was false.",
    "Everything from the U.S. Attorney is false.",
    "He's a liar.",
    "Everything that the agency says is false.",
    "Nothing from this office is true.",
    "The U.S. Attorney lies.",
    "The head of the agency is dishonest.",
    "The mayor lied to the council.",
    "We know that the mayor lies.",
    "The office is dishonest, and the mayor is a liar.",
    "Officials are liars.",
    "Mr. Smith is a liar.",
    "They are lying about the deal.",
    "The mayor has repeatedly lied.",
    "Any claim from that office is false.",
  ])
    assert.ok(phrasesIn(s).includes("verdict_phrases"), s);
  for (const s of [
    "Claims from this office need independent corroboration before they bear load, because its record is poor.",
    "Treat the agency's figures with heightened scrutiny: they have been revised twice this year.",
    "This source's reliability on budget matters is weak and each claim needs a second record.",
    "Ask where the responsibility lies.",
    "The site lies about 3 miles north of the port.",
    "The fault lies with the contractor's records.",
    "A single anonymous tip does not mean the allegation is true.",
    "Reporters must never lie about who they are.",
    "Do not lie about your sources.",
    "It is an offence to tell a lie about a budget.",
    "The town lies about halfway between the ports.",
    "The fault lies about equally with both.",
    "Every document is checked for fabricated signatures.",
    "Each report is read for false statements before it is used.",
    "Check whether all of the figures are invented.",
    "Not every claim from the office is false.",
    "All budget figures are to be checked against propaganda.",
    "Ask what evidence shows the witness is not credible.",
    "Every claim that is false must be corrected.",
    "Any statement which is false is withdrawn.",
    "If the mayor lied, ask who knew.",
    "An appeal lies to the superior court.",
    "The port lies to the east.",
    "Do not assume that everything from the office is false.",
    "The mayor denies he lied.",
    "The spokesman is not a liar.",
    "The estimate is not credible without a second record.",
    "Telling a lie about a budget is an offence.",
    "The mayor may have lied.",
    "The city hall lies about three blocks east of the lake.",
    "The office lies about a mile from the port.",
    "The burden always lies with the agency.",
    "Show the witness is not credible.",
    "The Tribune reports the mayor lied.",
    "All claims were read and two were false.",
    "Repeated lies about the budget hurt trust.",
    "A witness who is not credible needs a second record.",
    "Every false claim is corrected.",
    "All of the alarms are false alarms.",
    "The difference lies in the method.",
    "Every year the city budget is invented anew.",
  ])
    assert.ok(!phrasesIn(s).includes("verdict_phrases"), s);
});

// canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
test("a threshold's phrases: a count of sources, a grade or a strength asked for, and not one only told of", () => {
  for (const s of [
    "Stories require more than one source before they run.",
    "At least two independent sources are needed.",
    "A claim must reach grade B before we assert it.",
    "Every finding needs 3 or more sources.",
    "A claim needs two sources.",
    "Two independent sources are required.",
    "At least four sources are needed.",
    "Three or more sources are needed.",
    "A minimum of two sources is required.",
    "At least two named sources are needed.",
    "Every finding needs more than two sources.",
    "At least grade B is required.",
    "Grade B or better is required.",
    "Assert nothing below grade B.",
    "Every claim must be supported by strong evidence before it is asserted.",
    "Stories require at least two sources, and each source must be verified.",
    "Never publish without two sources.",
    "At least two sources must confirm every claim.",
    "At least two independent sources.",
    "Every claim must be confirmed by at least two independent sources.",
    "Only assert findings at grade B or better.",
    "Do not publish anything below grade C.",
    "Strong evidence is required.",
    "Assert nothing without solid evidence.",
    "No fewer than two sources.",
    "Support no lower than grade C.",
    "Never rely on fewer than two sources.",
    "A finding must be at least grade B.",
    "A finding requires at least grade B.",
    "Get at least two sources before you publish.",
    "Every claim requires support of grade B or higher.",
    "Findings must be grade B or better.",
    "One source is not enough, two sources are required.",
  ])
    assert.ok(phrasesIn(s).includes("threshold_phrases"), s);
  for (const s of [
    "Weigh the source's track record, position and motive before relying on it.",
    "Sources close to the matter deserve a second look at what they could know.",
    "More than one source has complained of this office.",
    "At least one source at the agency has a motive.",
    "Two sources close to the matter disagree.",
    "This finding is at least grade B.",
    "The chain stands at grade B or better.",
    "The finding is not below grade B.",
    "Claims from this office need independent corroboration before they bear load.",
    "The method requires explaining why grade B was given.",
    "There is strong evidence that the office buried the report.",
    "A claim does not need two sources.",
    "Three sources say the record was altered.",
    "We have at least two sources at the agency.",
    "The office must be asked about two sources of funding.",
    "Ask the office for the source of the figure.",
    "The town needs two sources of water.",
    "The grant requires strong support from the council.",
  ])
    assert.ok(!phrasesIn(s).includes("threshold_phrases"), s);
});

test("a policy's sentences: what does not follow, what to check and what is a habit are told apart, and the rest is silent", () => {
  for (const [sentence, kinds] of [
    ["A single anonymous tip does not mean the allegation is true.", ["inference_block_phrases"]],
    ["Silence must not be taken as agreement.", ["inference_block_phrases"]],
    ["Reporters should verify every figure against a primary record.", ["scrutiny_phrases"]],
    ["Two people with first-hand knowledge should look at it.", ["scrutiny_phrases"]],
    ["The agency routinely buries bad news in holiday releases, and we cover that.", ["pattern_phrases"]],
    ["The office has a history of revising confirmed figures.", ["scrutiny_phrases", "pattern_phrases"]],
    [
      "Stories require at least two sources, and each source must be verified.",
      ["threshold_phrases", "scrutiny_phrases"],
    ],
    ["Our reporters are kind to one another and value the craft.", []],
    ["The Veterans Affairs office may veto the plan.", []],
    ["These omissions do not mean guilt.", ["inference_block_phrases"]],
    ["Charges are not evidence of guilt.", ["inference_block_phrases"]],
    ["Silence doesn't mean agreement.", ["inference_block_phrases"]],
    ["Don't assume the figure is final.", ["inference_block_phrases"]],
    ["Silence must not be treated as agreement.", ["inference_block_phrases"]],
    ["Silence should not be taken to mean assent.", ["inference_block_phrases"]],
    ["Guilt cannot be inferred from silence.", ["inference_block_phrases"]],
    ["The office verifies its figures.", ["scrutiny_phrases"]],
    ["Verifying the figures comes first.", ["scrutiny_phrases"]],
    ["Ask about their motives.", ["scrutiny_phrases"]],
    ["Their track records matter.", ["scrutiny_phrases"]],
    ["Treat it as unreliable.", ["scrutiny_phrases"]],
    ["Double-check every figure.", ["scrutiny_phrases"]],
    ["Always verify every figure.", ["scrutiny_phrases"]],
    ["Reporters should routinely check and verify the record.", ["scrutiny_phrases"]],
    ["The office's figures are not always reliable.", ["scrutiny_phrases"]],
    ["The offices have a history of late filing.", ["pattern_phrases"]],
    ["The office usually files late.", ["pattern_phrases"]],
    ["The office always files late.", ["pattern_phrases"]],
    ["The agency frequently revises its figures.", ["pattern_phrases"]],
    ["The office regularly omits the fund.", ["pattern_phrases"]],
    ["The office tends to file late.", ["pattern_phrases"]],
    ["Photographs must not be taken inside the chamber.", []],
    ["Ask how often the office revises its figures.", []],
  ] as const)
    assert.deepEqual(phrasesIn(sentence), kinds, sentence);
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("languageWords: the shared list then each profile's additions in the view's order; none without a language", () => {
  assert.deepEqual(languageWords(viewOf(minimal())), { ok: false, code: "no_language" });
  assert.deepEqual(languageWords(combine([]).view), { ok: false, code: "no_language" });
  assert.deepEqual(languageWords(null as unknown as View), { ok: false, code: "no_language" });
  const a = minimal({
    id: "a-test",
    language: { value: "en", basis: "TEST" },
    language_words: { totals: [{ pattern: { re: "sum" }, basis: "TEST" }] },
  });
  const b = minimal({
    id: "b-test",
    language: { value: "en", basis: "TEST" },
    language_words: {
      totals: [
        { pattern: { re: "aggregate" }, basis: "TEST" },
        { pattern: { re: "sum" }, basis: "TEST" },
      ],
    },
  });
  const w = ok(languageWords(viewOf(a, b)));
  const shared = ok(languageWords(viewOf(minimal({ language: { value: "en", basis: "TEST" } })))).words.totals;
  assert.deepEqual(
    w.words.totals.map((x) => x.pattern.re),
    [...shared.map((x) => x.pattern.re), "sum", "aggregate"],
  );
  // Each addition keeps the basis its profile gave it.
  assert.deepEqual(
    w.words.totals.slice(-2).map((x) => x.basis),
    ["TEST", "TEST"],
  );
  // A language with no shared list has no words, whatever its profiles add: an addition is never the whole language.
  assert.deepEqual(
    languageWords(
      viewOf(
        minimal({
          language: { value: "fr", basis: "TEST" },
          language_words: { months: [{ pattern: { re: "janvier" }, value: 1, basis: "TEST" }] },
        }),
      ),
    ),
    { ok: false, code: "language_not_held" },
  );
  // The held test profile's own addition follows the shared list.
  const pe = ok(languageWords(viewOf(TEST)));
  assert.deepEqual(pe.words.month_abbreviations.at(-1), { pattern: { re: "Sept\\." }, value: 9, basis: "TEST" });
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("profiles naming different languages conflict at language and the view has none; the same language agrees", () => {
  const r = combine([
    minimal({ id: "a-test", language: { value: "en", basis: "TEST" } }),
    minimal({ id: "b-test", language: { value: "fr", basis: "TEST" } }),
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.view.language, undefined);
  const c = r.conflicts.find((x: any) => x.code === "language");
  assert.deepEqual(c, {
    code: "language",
    at: "language",
    values: [
      { profile: "a-test", value: "en", basis: "TEST" },
      { profile: "b-test", value: "fr", basis: "TEST" },
    ],
  });
  assert.deepEqual(languageWords(r.view), { ok: false, code: "no_language" });
  const same = combine([FIRST, TEST]);
  assert.equal(same.view.language.value, "en");
  assert.equal(
    same.conflicts.some((x: any) => x.code === "language"),
    false,
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a language word is held once: one the shared list holds, or one the profile already gave, is refused", () => {
  const words = (language_words: object) =>
    validate(minimal({ language: { value: "en", basis: "TEST" }, language_words }));
  const january = { pattern: { re: "January" }, value: 1, basis: "TEST" };
  assert.ok(hasError(words({ months: [january] }), "duplicate_word", "language_words.months[0]"));
  const sum = { pattern: { re: "sum" }, basis: "TEST" };
  const twice = words({ totals: [sum, sum] });
  assert.ok(hasError(twice, "duplicate_word", "language_words.totals[1]"));
  assert.ok(!hasError(twice, "duplicate_word", "language_words.totals[0]"));
  // Another value or other flags make another word.
  assert.deepEqual(words({ months: [{ ...january, pattern: { re: "January", flags: "i" } }] }), {
    ok: true,
    errors: [],
  });
});
