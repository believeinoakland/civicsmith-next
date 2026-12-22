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
  assert.ok(hasError(words({ totals: [{ pattern: { re: "sum" } }] }), "basis_missing"));
  assert.ok(
    hasError(words({ totals: [{ pattern: { re: "sum" }, basis: "TEST" }] }, null), "value_invalid", "language_words"),
  );
});

test("the shared English list: every kind, every pattern compiles, every value is one its kind carries", () => {
  const w = ok(languageWords(viewOf(minimal({ language: { value: "en", basis: "TEST" } }))));
  assert.equal(w.language, "en");
  assert.equal(w.held, true);
  for (const kind of languageWordKinds) {
    assert.ok(w.words[kind].length, kind);
    for (const e of w.words[kind]) {
      assert.doesNotThrow(() => new RegExp(e.pattern.re, "iu"), `${kind} ${e.pattern.re}`);
      // Each shared word validates as an addition of its kind.
      const r = validate(
        minimal({
          language: { value: "en", basis: "TEST" },
          language_words: { [kind]: [{ ...e, basis: "TEST" }] },
        }),
      );
      assert.deepEqual(r, { ok: true, errors: [] }, `${kind} ${e.pattern.re}`);
    }
  }
  assert.deepEqual(
    w.words.months.map((m) => m.value),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
});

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
    language_words: { totals: [{ pattern: { re: "aggregate" }, basis: "TEST" }] },
  });
  const w = ok(languageWords(viewOf(a, b)));
  const shared = ok(languageWords(viewOf(minimal({ language: { value: "en", basis: "TEST" } })))).words.totals;
  assert.deepEqual(
    w.words.totals.map((x) => x.pattern.re),
    [...shared.map((x) => x.pattern.re), "sum", "aggregate"],
  );
  // A language with no shared list reads only what its profiles add.
  const fr = ok(
    languageWords(
      viewOf(
        minimal({
          language: { value: "fr", basis: "TEST" },
          language_words: { months: [{ pattern: { re: "janvier" }, value: 1, basis: "TEST" }] },
        }),
      ),
    ),
  );
  assert.equal(fr.held, false);
  assert.deepEqual(
    fr.words.months.map((x) => [x.pattern.re, x.value]),
    [["janvier", 1]],
  );
  assert.deepEqual(fr.words.totals, []);
  // The held test profile's own addition follows the shared list.
  const pe = ok(languageWords(viewOf(TEST)));
  assert.deepEqual(pe.words.month_abbreviations.at(-1), { pattern: { re: "Sept\\." }, value: 9 });
});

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
