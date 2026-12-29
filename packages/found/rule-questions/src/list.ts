// Whether a list is whole: what its parts say of the law's text, of each other, and of its own samples and examples.
import { evaluateRule, type Jurisdiction } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type {
  AbsenceFrom,
  Day,
  DayFrom,
  DayTest,
  ListFault,
  ListFaultCode,
  Quoted,
  RuleList,
  RuleQuestion,
  Takes,
  Turn,
} from "../contract.ts";
import { accusingWords } from "./accuse.ts";
import { countsFrom, possible } from "./days.ts";
import { formFaults } from "./form.ts";
import { reachable, stated } from "./outcome.ts";
import { readSample } from "./passages.ts";
import { folded, termStands } from "./phrases.ts";
import { figureKey, type Reader, readerOf } from "./reader.ts";

export const EXCEPTING_WORDS: { readonly [language: string]: readonly string[] } = Object.freeze({
  en: Object.freeze([
    "except",
    "excepts",
    "excepted",
    "excepting",
    "exception",
    "exceptions",
    "exempt",
    "exempts",
    "exempted",
    "exemption",
    "exemptions",
    "unless",
    "notwithstanding",
    "provided that",
    "provided however",
    "provided, however",
    "other than",
    "excluding",
    "excludes",
    "but not",
    "save for",
    "subject to",
    "does not apply",
    "do not apply",
    "shall not apply",
    "need not",
    "waive",
    "waived",
    "waiver",
    "in lieu of",
    "until such time",
  ]),
});

/** A law's text as two printings of it are held beside each other: letter for letter, but for spacing, a hyphen that
 *  breaks a word at a line's end, and how a mark is drawn. */
const printed = (s: string): string =>
  s
    .replace(/[‘’‚‛ʼ′]/gu, "'")
    .replace(/[“”„‟″]/gu, '"')
    .replace(/(?<=\p{L})[-\u00ad\u2010\u2011][^\S\n]*\n\s*(?=\p{Ll})/gu, "")
    .replace(/\u00ad/gu, "")
    .replace(/[\u2010-\u2015\u2212]/gu, "-")
    .replace(/\s+/gu, " ")
    .trim();

type Say = (path: string, code: ListFaultCode) => void;
const testOf = (t: Takes) => ("test" in t ? t.test : null);
const absenceOf = (t: Takes) => ("absence" in t ? t.absence : null);
/** Whether a question's yes can be used in a turn. */
const answers = (t: Takes) => !(t.kind === "day" && t.test === null);
/** Whether a question gives a day to count from. */
const givesDay = (t: Takes) => t.kind === "day" || t.kind === "done" || t.kind === "vote";
/** Whether a question is ever a yes or a no. */
const known = (t: Takes) => answers(t) && t.kind !== "judgment" && t.kind !== "open";

/** The days that a question is held against or looked for from, each with where it stands. */
function daysUsed(t: Takes): readonly { readonly at: string; readonly from: DayFrom }[] {
  const [test, absence] = [testOf(t), absenceOf(t)];
  return [
    ...(test ? [{ at: "takes.test.than", from: test.than }] : []),
    ...(absence ? [{ at: "takes.absence.from", from: absence.from }] : []),
  ];
}
const deadlines = (from: DayFrom): readonly Extract<DayFrom, { the: "deadline" }>[] =>
  from.the === "deadline" ? [from] : from.the === "either" ? from.of.flatMap(deadlines) : [];

function turnNames(turn: Turn, path: string): readonly { readonly key: string; readonly path: string }[] {
  if ("question" in turn) return [{ key: turn.question, path: `${path}.question` }];
  if ("not" in turn) return turnNames(turn.not, `${path}.not`);
  const [parts, name] = "all" in turn ? ([turn.all, "all"] as const) : ([turn.any, "any"] as const);
  return parts.flatMap((x, i) => turnNames(x, `${path}.${name}[${i}]`));
}
const turnsOf = (l: RuleList) => [
  ...(l.covers ? turnNames(l.covers, "covers") : []),
  ...turnNames(l.kept, "kept"),
  ...l.excepted.flatMap((e, i) => turnNames(e.when, `excepted[${i}].when`)),
];

/** Two keys that are one, and forms that no field by itself shows to be wrong. */
function checkFields(l: RuleList, place: Jurisdiction, say: Say): void {
  const once = (keys: readonly string[], path: (i: number) => string) => {
    for (const [i, k] of keys.entries()) if (keys.indexOf(k) !== i) say(path(i), "field_invalid");
  };
  const questions = l.questions.map((q) => q.question);
  const exceptions = l.excepted.map((e) => e.exception);
  once(
    l.laws.map((x) => x.law),
    (i) => `laws[${i}].law`,
  );
  // A part of the text names either by its key, so the two are of one set.
  once([...questions, ...exceptions], (i) =>
    i < questions.length ? `questions[${i}].question` : `excepted[${i - questions.length}].exception`,
  );
  for (const [i, k] of questions.entries())
    if (["in_force", "binds", "overridden"].includes(k)) say(`questions[${i}].question`, "field_invalid");
  if (!place.view.profiles.some((p) => p === l.place)) say("place", "field_invalid");
  if (l.corrects && (l.version === 1 || l.corrects.version >= l.version)) say("corrects", "field_invalid");
  for (const [i, law] of [l.rule, ...l.laws].entries()) {
    const { from, to } = law.stood;
    if (from && to && from > to) say(i === 0 ? "rule.stood" : `laws[${i - 1}].stood`, "field_invalid");
  }

  const kinds = new Map<string, string>();
  for (const [i, q] of l.questions.entries()) {
    const at = `questions[${i}]`;
    const t = q.takes;
    const answered = t.kind !== "judgment" && t.kind !== "open";
    if (answered !== q.settledBy.length > 0) say(`${at}.settledBy`, "field_invalid");
    if (!answered && q.samples.length > 0) say(`${at}.samples`, "field_invalid");
    once(
      q.settledBy.map((s) => s.document),
      (k) => `${at}.settledBy[${k}].document`,
    );
    const absence = absenceOf(t);
    const all = [
      ...q.settledBy.map((s, k) => [`settledBy[${k}]`, s] as const),
      ...(absence
        ? ([
            ["takes.absence.each", absence.each],
            ["takes.absence.listed", absence.listed],
            ["takes.absence.keeper.by", absence.keeper?.by],
          ] as const)
        : []),
    ];
    // One key is one kind of document throughout the list.
    for (const [where, s] of all) {
      if (!s) continue;
      const said = JSON.stringify([s.calls, s.holds, s.fromBody]);
      if ((kinds.get(s.document) ?? said) !== said) say(`${at}.${where}`, "field_invalid");
      kinds.set(s.document, said);
    }
    if (absence) {
      const stands = testOf(t)?.stands;
      if (stands === "after" || stands === "on_or_after") say(`${at}.takes.absence`, "field_invalid");
      if (absence.yearly && !absence.listed) say(`${at}.takes.absence.yearly`, "field_invalid");
      // A silence never rests on one word that somebody chose (rule: silence).
      const own = absence.terms.some((x) => "words" in x);
      if (!own && absence.terms.filter((x) => "needed" in x && x.needed).length < 2)
        say(`${at}.takes.absence.terms`, "field_invalid");
      checkWindow(absence.from, testOf(t), place, () => say(`${at}.takes.absence.from`, "field_invalid"));
      checkRecordSamples(absence, `${at}.takes.absence.samples`, say);
      once(
        absence.terms.map((x) => x.term),
        (k) => `${at}.takes.absence.terms[${k}].term`,
      );
    }
    // A vote can be taken again, so that one was lost never shows by itself that none carried.
    if (t.kind === "vote" && t.once) say(`${at}.takes.once`, "field_invalid");
    if (t.kind === "named" && t.yes.length + t.no.length === 0) say(`${at}.takes`, "field_invalid");
    if (t.kind === "open" && t.because === "readings" && t.ways.length < 2) say(`${at}.takes.ways`, "field_invalid");
    if (t.kind === "figure") {
      const [first, ...later] = t.limits;
      const starts = first?.from ?? null;
      if (starts !== null && (l.rule.stood.from === null || starts > l.rule.stood.from))
        say(`${at}.takes.limits[0].from`, "field_invalid");
      for (const [k, row] of later.entries()) {
        const before = t.limits[k]?.from ?? null;
        if (row.from === null || (before !== null && row.from <= before))
          say(`${at}.takes.limits[${k + 1}].from`, "field_invalid");
      }
    }
    for (const { at: where, from } of daysUsed(t))
      if (!deadlines(from).every((d) => counts(d.rule, place))) say(`${at}.${where}`, "field_invalid");
  }
}

/** That a record is looked through from a day before the last one, whatever the act's day, where that can be told. */
function checkWindow(from: DayFrom, test: DayTest | null, place: Jurisdiction, say: () => void): void {
  const by = {
    place,
    corrected: [],
    level: "unknown" as const,
    act: { first: "2026-06-15", last: "2026-06-15" },
  };
  const [first, last] = [possible(from, by, () => null), possible(test?.than ?? { the: "act" }, by, () => null)];
  if (!first.ok || !last.ok) return;
  const [a, b] = [first.days.at(-1) as Day, last.days[0] as Day];
  // Of what is asked of the act's own day, as of one meeting, that day is all there is to look at.
  if (a > b || (a === b && test !== null)) say();
}

/** That a sentence of such a record stands for each term, with what in it the term is. */
function checkRecordSamples(absence: AbsenceFrom, at: string, say: Say): void {
  for (const [i, s] of absence.samples.entries()) {
    const t = absence.terms.find((x) => x.term === s.term);
    if (!t) say(`${at}[${i}].term`, "name_unknown");
    else {
      const is = "words" in t ? t.words.some((w) => folded(w) === folded(s.as)) : wordsOf(s.as) <= t.most;
      if (!is || !termStands(s.words, s.as)) say(`${at}[${i}]`, "sample_differs");
    }
  }
  if (!absence.terms.every((t) => absence.samples.some((s) => s.term === t.term))) say(at, "example_missing");
}
const wordsOf = (s: string): number => folded(s).split(" ").filter(Boolean).length;

/** Whether a time rule is one that can be counted from a day in this place, whatever its calendar reaches. */
function counts(rule: Extract<DayFrom, { the: "deadline" }>["rule"], place: Jurisdiction): boolean {
  const anchor = { value: "2026-06-15", precision: "day", zone: "UTC" } as const;
  const read = evaluateRule({ rule, anchor, jurisdiction: place, level: "unknown" });
  if ("due" in read) return true;
  return "code" in read && ["calendar_uncovered", "rule_not_applicable"].includes(read.code);
}

/** That every word quoted stands in its law, that the parts are the whole text, and that no exception is passed over. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
function checkText(l: RuleList, language: string | null, say: Say): void {
  const laws = [
    { key: null, at: "rule", law: l.rule },
    ...l.laws.map((x, i) => ({ key: x.law, at: `laws[${i}]`, law: x })),
  ];
  const lawOf = (of: Quoted["of"]) => laws.find((x) => x.key === (of === "rule" ? null : of.law));
  for (const { at, law } of laws)
    for (const [i, p] of law.printings.entries())
      if (!printed(p).includes(printed(law.text))) say(`${at}.printings[${i}]`, "printing_differs");
  const quoted = new Set<string | null>();
  const quotes = (all: readonly Quoted[], at: string) => {
    for (const [i, q] of all.entries()) {
      const of = lawOf(q.of);
      if (!of) say(`${at}.quotes[${i}].of`, "name_unknown");
      else if (!of.law.text.includes(q.words)) say(`${at}.quotes[${i}]`, "quote_not_in_text");
      else quoted.add(of.key);
    }
  };
  for (const [i, q] of l.questions.entries()) quotes(q.quotes, `questions[${i}]`);
  for (const [i, e] of l.excepted.entries()) {
    quotes(e.quotes, `excepted[${i}]`);
    if (e.by !== null && !l.laws.some((x) => x.law === e.by)) say(`excepted[${i}].by`, "name_unknown");
  }
  for (const [i, x] of l.laws.entries())
    if (!quoted.has(x.law) && !l.excepted.some((e) => e.by === x.law)) say(`laws[${i}]`, "question_unused");

  for (const { key, at, law } of laws) {
    const parts = l.parts.filter((p) => (p.of === "rule" ? null : p.of.law) === key);
    if (parts.map((p) => p.words).join("") !== law.text) say(`${at}.text`, "text_not_covered");
  }
  const excepting = (language && Object.hasOwn(EXCEPTING_WORDS, language) && EXCEPTING_WORDS[language]) || [];
  for (const [i, p] of l.parts.entries()) {
    const at = `parts[${i}]`;
    if (!lawOf(p.of)) say(`${at}.of`, "name_unknown");
    if (p.is === "asks_nothing" || p.is === "not_looked_at") {
      if (p.why.trim() === "")
        say(at, excepting.some((w) => termStands(p.words, w)) ? "exception_unplaced" : "field_invalid");
    } else if (p.is === "judgment") {
      if (l.questions.find((q) => q.question === p.by)?.takes.kind !== "judgment") say(`${at}.by`, "name_unknown");
    } else
      for (const [k, by] of p.by.entries())
        if (!l.questions.some((q) => q.question === by) && !l.excepted.some((e) => e.exception === by))
          say(`${at}.by[${k}]`, "name_unknown");
  }
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  if ((l.part !== null) !== l.parts.some((p) => p.is === "not_looked_at")) say("part", "part_untold");
}

/** That what names a question names one of the list, that each is used, and that no day is counted from itself. */
function checkNames(l: RuleList, say: Say): void {
  const of = (key: string) => l.questions.find((q) => q.question === key)?.takes;
  const used = new Set<string>();
  const name = (key: string, path: string, fits: (t: Takes) => boolean) => {
    const t = of(key);
    if (!t || !fits(t)) say(path, "name_unknown");
    used.add(key);
  };
  for (const n of turnsOf(l)) name(n.key, n.path, answers);
  for (const [i, q] of l.questions.entries()) {
    const at = `questions[${i}]`;
    for (const { at: where, from } of daysUsed(q.takes))
      for (const key of countsFrom(from)) name(key, `${at}.${where}`, givesDay);
    if (q.takes.kind !== "judgment") continue;
    for (const [k, key] of q.takes.beside.entries())
      name(key, `${at}.takes.beside[${k}]`, (t) => t.kind !== "judgment" && t.kind !== "open");
    if (q.takes.span) {
      name(q.takes.span.from, `${at}.takes.span.from`, givesDay);
      name(q.takes.span.to, `${at}.takes.span.to`, givesDay);
    }
  }
  for (const [i, q] of l.questions.entries()) if (!used.has(q.question)) say(`questions[${i}]`, "question_unused");
  const next = (key: string) => {
    const t = of(key);
    return t ? daysUsed(t).flatMap((d) => countsFrom(d.from)) : [];
  };
  for (const [i, q] of l.questions.entries()) {
    const seen = new Set<string>();
    const walk = (key: string) => {
      for (const k of next(key))
        if (!seen.has(k)) {
          seen.add(k);
          walk(k);
        }
    };
    walk(q.question);
    if (seen.has(q.question)) say(`questions[${i}].takes`, "days_circular");
  }
}

/** The blanks that a sentence can have filled, by the kind of its question. */
function blanksOf(t: Takes): Readonly<Record<"yes" | "no" | "notKnown", readonly string[]>> {
  const than = testOf(t) ? ["than"] : [];
  const record = absenceOf(t) ? ["record"] : [];
  const notKnown = absenceOf(t) ? ["record", "missing"] : [];
  switch (t.kind) {
    case "figure":
      return { yes: ["value", "limit"], no: ["value", "limit"], notKnown: t.limits.length === 1 ? ["limit"] : [] };
    case "day":
      return { yes: ["value", "day", ...than], no: ["value", "day", ...than], notKnown };
    case "named":
      return { yes: ["value"], no: ["value"], notKnown };
    case "done":
    case "vote":
      return { yes: ["value", "day", ...than], no: ["value", "day", ...than, ...record], notKnown };
    default:
      return { yes: [], no: [], notKnown };
  }
}

/** The list's own sentences: their blanks, and that none accuses. */
function checkSentences(l: RuleList, place: Jurisdiction, say: Say): void {
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  const accuses = (s: string, path: string) => {
    if ((accusingWords(s, place) ?? []).length > 0) say(path, "word_accuses");
  };
  for (const [i, q] of l.questions.entries()) {
    const at = `questions[${i}]`;
    accuses(q.asks, `${at}.asks`);
    const may = blanksOf(q.takes);
    for (const key of ["yes", "no", "notKnown"] as const) {
      const path = `${at}.says.${key}`;
      accuses(q.says[key], path);
      const left = q.says[key].replace(/\{\{([a-z]+)\}\}/g, (all, name: string) =>
        may[key].includes(name) ? "" : all,
      );
      if (/\{\{|\}\}/.test(left)) say(path, "blank_unknown");
    }
  }
  if (l.part) {
    accuses(l.part.speaksOf, "part.speaksOf");
    for (const [i, what] of l.part.notLookedAt.entries()) accuses(what, `part.notLookedAt[${i}]`);
  }
  for (const [i, e] of l.examples.entries()) accuses(e.says, `examples[${i}].says`);
}

function sampleHolds(q: RuleQuestion, s: RuleQuestion["samples"][number], reader: Reader): boolean {
  const read = readSample(q, s.words, reader);
  const key = (r: typeof read) =>
    r && typeof r === "object" && "figure" in r ? figureKey(r.figure) : JSON.stringify(r);
  return key(read) === key(s.reads);
}

/** That each sample reads as it says, that each example comes to what it says, and that the examples end each way. */
function checkWorked(l: RuleList, place: Jurisdiction, say: Say): void {
  const reader = readerOf(place);
  for (const [i, q] of l.questions.entries())
    for (const [k, s] of q.samples.entries())
      if (!sampleHolds(q, s, reader)) say(`questions[${i}].samples[${k}]`, "sample_differs");
  // A thing done, or voted, needs a sentence that shows it: words that read nothing would leave silence alone to answer.
  for (const [i, q] of l.questions.entries())
    if (
      (q.takes.kind === "done" || (q.takes.kind === "vote" && !q.takes.share)) &&
      !q.samples.some((s) => s.reads === "yes")
    )
      say(`questions[${i}].samples`, "example_missing");

  // The day of an example is one on which the list knows the rule's wording to have stood.
  const day: Day = l.rule.stood.from ?? l.rule.stood.to ?? "2026-01-01";
  const always = <T extends { readonly stood: unknown }>(law: T) => ({ ...law, stood: { from: null, to: null } });
  const bare: RuleList = { ...l, rule: always(l.rule), laws: l.laws.map(always) };
  const comes = new Set<string>();
  for (const [i, e] of l.examples.entries()) {
    const at = `examples[${i}]`;
    for (const key of Object.keys(e.reads)) {
      const t = l.questions.find((q) => q.question === key)?.takes;
      if (!t || !known(t)) say(`${at}.reads.${key}`, "name_unknown");
    }
    const told = (stand: "no" | "not_known" | undefined) =>
      stand === "not_known" ? ({ reads: stand, why: "" } as const) : ({ reads: stand ?? "yes" } as const);
    const reads = l.questions.map((q) => ({
      question: q.question,
      reads:
        (Object.hasOwn(e.reads, q.question) && known(q.takes) ? e.reads[q.question] : undefined) ??
        ("not_known" as const),
      shown: [],
      why: [],
      missing: [],
      gave: [],
      outranked: [],
    }));
    const stands = {
      inForce: told(e.stands?.in_force),
      binds: told(e.stands?.binds),
      overriding: [],
      laws: Object.fromEntries(l.laws.map((x) => [x.law, { reads: "yes" as const }])),
    };
    const by = { place, corrected: [], level: "unknown" as const, act: { first: day, last: day } };
    const out = stated({ list: bare, stands, answers: [], by }, reads);
    if (out === "rule_overridden" || out.states.is !== e.comes) {
      say(at, "example_differs");
      continue;
    }
    comes.add(out.states.is);
    if (out.states.is === "asked_nothing")
      for (const b of out.states.because) if (typeof b === "object") comes.add(`excepted ${b.excepted}`);
  }
  if (![...reachable(l)].every((o) => comes.has(o))) say("examples", "example_missing");
  // canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  const asked = new Set(turnNames(l.kept, "kept").map((n) => n.key));
  const taken = (unanswered: (key: string) => boolean, turns: Pick<RuleList, "covers" | "kept" | "excepted"> = l) =>
    reachable({
      ...turns,
      questions: l.questions.map(({ question, takes: { kind } }) => ({
        question,
        takes: { kind: kind === "judgment" && !unanswered(question) ? ("named" as const) : kind },
      })),
    });
  // Taken as if what the rule gives no measure for could be answered, so that only what the list leaves open is told.
  const either = taken(() => false);
  // And with such words in what is asked taken as nobody answers them, so that those are told which stand there beside
  // what can be checked. In `covers` or an exception they are let stand: what a law excuses isn't left out.
  const open = taken((key) => asked.has(key));
  if (either.has("followed") !== either.has("not_followed") || (open.has("not_followed") && !open.has("followed")))
    say("kept", "one_way");
  // An exception that such words alone keep from ever being seen to hold, its own or the rule's, has no example of it.
  const holds = (e: RuleList["excepted"][number], unanswered: () => boolean) =>
    taken(unanswered, {
      covers: null,
      kept: l.covers ? { any: [l.kept, { not: l.covers }] } : l.kept,
      excepted: [e],
    }).has("asked_nothing");
  for (const [i, e] of l.excepted.entries())
    if (!comes.has(`excepted ${e.exception}`) && (holds(e, () => true) || !holds(e, () => false)))
      say(`excepted[${i}]`, "example_missing");
}

function checkReaders(l: RuleList, say: Say): void {
  const others = l.readings.filter((r) => r.version === l.version && folded(r.reader) !== folded(l.writtenBy));
  if (others.length === 0 || (l.disputed !== null && !others.some((r) => r.as === "lawyer")))
    say("readings", "reading_missing");
  if (l.version > 1 && l.corrects === null) say("corrects", "correction_unsaid");
}

/** Reads a list, or says every fault of it: first those of its form, and only of one that has it those of what it says. */
export function readList(
  value: JsonValue,
  place: Jurisdiction,
): { readonly ok: true; readonly list: RuleList } | { readonly ok: false; readonly faults: readonly ListFault[] } {
  const form = formFaults(value);
  if (form.length > 0) return { ok: false, faults: form };
  const list = value as unknown as RuleList;
  const faults: ListFault[] = [];
  const say: Say = (path, code) => {
    if (!faults.some((f) => f.path === path && f.code === code)) faults.push({ path, code });
  };
  const language = place.view.language as { readonly value?: unknown } | undefined;
  checkFields(list, place, say);
  checkText(list, typeof language?.value === "string" ? language.value : null, say);
  checkNames(list, say);
  checkSentences(list, place, say);
  checkReaders(list, say);
  // What a list with a name that names nothing comes to isn't asked.
  if (!faults.some((f) => f.code === "name_unknown")) checkWorked(list, place, say);
  return faults.length > 0 ? { ok: false, faults } : { ok: true, list: list };
}
