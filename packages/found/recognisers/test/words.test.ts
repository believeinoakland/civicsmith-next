// The words a content type reads a document by are the view's: the words a jurisdiction's clerks, staff and systems
// write (its profiles' document-word keys) and the words of its language (the shared list for the view's language,
// with what its profiles add). A profile writing other words is read by them, a word a profile adds is read, and a
// view lacking a type's words gives that type's stated code, never a word of this package's.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { View } from "@civicsmith/found-jurisdictions";
import { type ContentType, codePatterns, contentTypes, type ReadContext, type Reading } from "../contract.ts";
import { CLERKS, NONE, PA, PA_AGENDA, PA_MINUTES, PORT_ALDER, view } from "./fixtures.ts";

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

test("a view lacking a type's office words gives that type's stated code; a view naming no language reads no date", () => {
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
  // No profile at all: the same codes, and no date in words.
  assert.equal(detect("meeting_agenda", PA_AGENDA, NONE).why, "no_agenda_words");
  assert.equal(parse("meeting_agenda", PA_AGENDA, NONE).date, null);
  // A code's citations need the word a part is cited by.
  assert.ok(codePatterns(PA).length);
  assert.deepEqual(codePatterns(lacking), []);
});
