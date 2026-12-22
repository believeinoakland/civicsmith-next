// The words a content type reads a document by are the view's: the words a jurisdiction's clerks, staff and systems
// write (its profiles' document-word keys) and the words of its language (the shared list for the view's language,
// with what its profiles add). A profile writing other words is read by them, a word a profile adds is read, and a
// view lacking a type's words gives that type's stated code, never a word of this package's.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { View } from "@civicsmith/found-jurisdictions";
import { combine, documentWordUses, get, list, type ProfileId } from "@civicsmith/found-jurisdictions";
import { type ContentType, codePatterns, contentTypes, type ReadContext, type Reading } from "../contract.ts";
import {
  CLERKS,
  calendarHtml,
  NONE,
  PA,
  PA_AGENDA,
  PA_BYLAW,
  PA_DIRECTORY,
  PA_MINUTES,
  PA_REPORT,
  PE,
  PE_POLICY,
  PORT_ALDER,
  view,
} from "./fixtures.ts";

const typeOf = (key: string): ContentType => contentTypes.find((t) => t.key === key) as ContentType;
const rc = (text: string, v: View): ReadContext => ({
  text,
  view: v,
  pages: [],
  at: null,
  locate: () => null,
  alsoSatisfies: () => [],
  supplied: null,
});
const detect = (key: string, text: string, v: View) => typeOf(key).detect(rc(text, v));
const parse = (key: string, text: string, v: View): Reading =>
  typeOf(key).parse?.(rc(text, v)) ?? ({ entities: [] } as unknown as Reading);
const fact = (use: string, re: string, flags?: string) => ({
  use,
  pattern: flags ? { re, flags } : { re },
  basis: "TEST",
});
const withVocabulary = (vocabulary: Record<string, unknown>, extra: object = {}): object => {
  const p = structuredClone(PORT_ALDER) as unknown as { vocabulary: Record<string, unknown> };
  return { ...p, id: "port-alder-other-test", vocabulary: { ...p.vocabulary, ...vocabulary }, ...extra };
};

// A clerk who heads an agenda "Order of Business", calls the roll "Attendance" and labels an item's blocks "Matter:",
// "Sender:" and "Advice:".
const OTHER_AGENDA = withVocabulary({
  agenda_words: [
    fact("masthead", "^Order of Business(?:\\s*[-–—]\\s*\\S.*)?$", "i"),
    fact("furniture", "^Page \\d+$", "i"),
    fact("furniture", "^Order of Business(?:\\s*-.*)?$", "i"),
    fact("roll_call", "Attendance", "i"),
    fact("subject_mark", "\\bMatter:"),
    fact("recommendation_mark", "\\bAdvice:"),
    fact("subject_label", "^Matter:\\s*(.*)$"),
    fact("from_label", "^Sender:\\s*(.*)$"),
  ],
});
const otherAgendaText = PA_AGENDA.replaceAll("Agenda - FINAL", "Order of Business - FINAL")
  .replaceAll("Roll Call", "Attendance")
  .replaceAll("Subject:", "Matter:")
  .replaceAll("From:", "Sender:")
  .replaceAll("Recommendation:", "Advice:");

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a profile whose clerks write other office words is read by them, and the first words do not read its agenda", () => {
  const other = view(OTHER_AGENDA);
  assert.deepEqual(
    [
      detect("meeting_agenda", otherAgendaText, other).match,
      detect("meeting_agenda", otherAgendaText, other).confidence,
    ],
    [true, "certain"],
  );
  // Read as the first words read the first agenda: every item, its subject and sender.
  const facts = (r: Reading) => r.entities.map((e) => [e.key, e.facts.subject, e.facts.from]);
  const r = parse("meeting_agenda", otherAgendaText, other);
  assert.deepEqual(facts(r), facts(parse("meeting_agenda", PA_AGENDA, PA)));
  assert.deepEqual(
    r.entities.map((e) => e.facts.subject),
    [null, "Dock Fee Schedule", "Mooring Permits"],
  );
  // The same text under the first words: no masthead, no blocks, so no agenda and no subject read.
  assert.equal(detect("meeting_agenda", otherAgendaText, PA).match, false);
  assert.deepEqual(
    parse("meeting_agenda", otherAgendaText, PA).entities.map((e) => e.facts.subject),
    [null, null, null],
  );
  // And the first agenda is no agenda under the other words.
  assert.equal(detect("meeting_agenda", PA_AGENDA, other).match, false);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a word a profile adds to its language is read: a month name the shared list does not hold", () => {
  const text = PA_AGENDA.replaceAll("Tuesday, March 3, 2026", "Tuesday, Marzo 3, 2026");
  assert.equal(parse("meeting_agenda", text, PA).date, null);
  const added = view(
    withVocabulary({}, { language_words: { months: [{ pattern: { re: "Marzo" }, value: 3, basis: "TEST" }] } }),
  );
  assert.equal(parse("meeting_agenda", text, added).date, "2026-03-03");
  assert.equal(parse("meeting_agenda", PA_AGENDA, PA).date, "2026-03-03");
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a view lacking a type's office words gives that type's stated code; a view naming no language reads nothing", () => {
  const { agenda_words, minutes_words, report_words, calendar_words, law_words, ...rest } = CLERKS;
  void [agenda_words, minutes_words, report_words, calendar_words, law_words];
  const lacking = view(withVocabulary({}, { vocabulary: { ...rest } }));
  const plain = "Nothing here is a document of any kind.";
  assert.deepEqual(detect("meeting_agenda", PA_AGENDA, lacking), {
    match: false,
    confidence: "none",
    why: "no_agenda_words",
  });
  assert.deepEqual(detect("meeting_minutes", PA_MINUTES, lacking), {
    match: false,
    confidence: "none",
    why: "no_minutes_words",
  });
  for (const [key, why] of [
    ["staff_report", "no_report_words"],
    ["meeting_calendar", "no_calendar_words"],
    ["regulation", "no_law_words"],
  ] as const)
    assert.deepEqual(detect(key, plain, lacking), { match: false, confidence: "none", why }, key);
  // With the words, the same plain text is a plain no.
  for (const key of ["staff_report", "meeting_calendar", "regulation"])
    assert.deepEqual(detect(key, plain, PA), { match: false, confidence: "none" }, key);
  // No profile at all: the same codes, at detection and at reading, and nothing read.
  assert.equal(detect("meeting_agenda", PA_AGENDA, NONE).why, "no_agenda_words");
  assert.deepEqual(parse("meeting_agenda", PA_AGENDA, NONE), { entities: [], why: "no_agenda_words" });
  // A code's citations need the word a part is cited by.
  assert.ok(codePatterns(PA).length);
  assert.deepEqual(codePatterns(lacking), []);
});

// Each made-up document and the type and view that read it, with the key of office words it is read by.
const CASE_AT = "https://records.portalder.test/calendar/2026";
const CASES: { type: string; text: string; v: View; key: keyof typeof documentWordUses; locator?: string }[] = [
  { type: "meeting_agenda", text: PA_AGENDA, v: PA, key: "agenda_words" },
  { type: "meeting_minutes", text: PA_MINUTES, v: PA, key: "minutes_words" },
  { type: "staff_report", text: PA_REPORT, v: PA, key: "report_words" },
  { type: "regulation", text: PA_BYLAW, v: PA, key: "law_words" },
  { type: "staff_directory", text: PA_DIRECTORY, v: PA, key: "directory_words" },
  {
    type: "meeting_calendar",
    text: calendarHtml([["1", "Harbor Commission", "3/3/2026", "CANCELLED", "10", null]]),
    v: PA,
    key: "calendar_words",
    locator: CASE_AT,
  },
  { type: "policy", text: PE_POLICY, v: PE, key: "policy_words" },
];
const ctxOf = (c: (typeof CASES)[number], v: View): ReadContext => ({
  ...rc(c.text, v),
  ...(c.locator ? { locator: c.locator } : {}),
});
const answer = (c: (typeof CASES)[number], v: View) => {
  const t = typeOf(c.type);
  return JSON.stringify({ detect: t.detect(ctxOf(c, v)), parse: t.parse?.(ctxOf(c, v)) });
};
/** A view's profiles with one key's entries changed by `change`, combined again. */
function changed(v: View, key: string, change: (entries: any[]) => any[], extra: (p: any) => void = () => {}): View {
  const ids = (v as unknown as { profiles: string[] }).profiles;
  const profiles = ids.map((id) => {
    const held = list().some((x) => x.id === id) ? get(id as ProfileId) : null;
    const p: any = structuredClone(held ?? (id === PORT_ALDER.id ? PORT_ALDER : null));
    assert.ok(p, id);
    p.id = `${id.replace(/-test$/, "")}-changed-test`;
    p.test = true;
    p.vocabulary[key] = change(p.vocabulary[key] ?? []);
    extra(p);
    return p;
  });
  const r = combine(profiles);
  assert.ok(r.ok, JSON.stringify(r));
  return r.view;
}

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("every type reads by the view's office words: the same document under other words of every use is read otherwise", () => {
  for (const c of CASES) {
    const first = answer(c, c.v);
    assert.equal(JSON.parse(first).detect.match, true, c.type);
    // Every use kept, every word another: a type holding the words in code would read the document the same.
    const other = changed(c.v, c.key, (es) => es.map((e, i) => ({ ...e, pattern: { re: `Zqxv${i}` } })));
    assert.notEqual(answer(c, other), first, c.type);
  }
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a type lacking one use of its words, or its language, none named or one not held, reads nothing and says why", () => {
  const codes: Record<string, string> = {
    agenda_words: "no_agenda_words",
    minutes_words: "no_minutes_words",
    report_words: "no_report_words",
    calendar_words: "no_calendar_words",
    law_words: "no_law_words",
    policy_words: "no_policy_words",
    directory_words: "no_directory_words",
  };
  for (const c of CASES) {
    for (const use of (documentWordUses as Record<string, readonly string[]>)[c.key] ?? []) {
      const v = changed(c.v, c.key, (es) => es.filter((e) => e.use !== use));
      const why = codes[c.key];
      assert.deepEqual(
        typeOf(c.type).detect(ctxOf(c, v)),
        { match: false, confidence: "none", why },
        `${c.type} ${use}`,
      );
      assert.deepEqual(typeOf(c.type).parse?.(ctxOf(c, v)), { entities: [], why }, `${c.type} ${use}`);
    }
  }
  // A report's citations and a policy's definitions are read by law words too.
  const report = CASES.find((c) => c.type === "staff_report") as (typeof CASES)[number];
  const noPart = changed(report.v, "law_words", (es) => es.filter((e) => e.use !== "code_part"));
  assert.equal(typeOf("staff_report").parse?.(ctxOf(report, noPart))?.why, "no_law_words");
  const pol = CASES.find((c) => c.type === "policy") as (typeof CASES)[number];
  const noDefines = changed(pol.v, "law_words", (es) => es.filter((e) => e.use !== "defines"));
  assert.equal(typeOf("policy").parse?.(ctxOf(pol, noDefines))?.why, "no_law_words");
  // Without its language, or with one whose list is not held, a type reading the language's words reads nothing; a
  // report reads none of them and is read.
  for (const c of CASES) {
    const nameless = changed(
      c.v,
      c.key,
      (es) => es,
      (p) => {
        delete p.language;
        delete p.language_words;
      },
    );
    const unheld = changed(
      c.v,
      c.key,
      (es) => es,
      (p) => {
        p.language = { value: "fr", basis: "TEST" };
        delete p.language_words;
      },
    );
    for (const v of [nameless, unheld]) {
      if (c.type === "staff_report") {
        assert.equal(typeOf(c.type).detect(ctxOf(c, v)).match, true);
        continue;
      }
      assert.deepEqual(
        typeOf(c.type).detect(ctxOf(c, v)),
        { match: false, confidence: "none", why: "no_language" },
        c.type,
      );
      assert.deepEqual(typeOf(c.type).parse?.(ctxOf(c, v)), { entities: [], why: "no_language" }, c.type);
    }
  }
});
