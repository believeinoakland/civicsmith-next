// What a case states of its rules, worked out again from the case alone: by the list and the place's profile that the
// case file carries, and by the one way in which whoever prepares a case states it.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, ruleListKnown, sameRuleText, validate } from "@civicsmith/found-jurisdictions";
import { daysIn, type RuleList, readList, termStands } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CaseDetermination, type CaseDocument, listsOf } from "@civicsmith/slice-case-document";
import { askedAgain, type Material, stateRule, thingCalled } from "@civicsmith/slice-case-facts";
import type { StatedCheck, StatedFault, StatedParts } from "../contract.ts";
import { accusingFaults } from "./accusing.ts";
import { caseFilePath } from "./case-file.ts";
import { parseJson } from "./json.ts";
import {
  documentsLaid,
  hasOutcome,
  ofAnother,
  outcomesOf,
  type Read,
  type RuleWithOutcome,
  ruleAt,
  rulesOf,
  statedFault,
  undoneIn,
} from "./of-rules.ts";

/** The checks in the order of the contract. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
const STATED: Readonly<Record<StatedCheck, true>> = {
  determination_overstated: true,
  rule_words_differ: true,
  answer_words_differ: true,
  list_not_ours: true,
  words_accuse: true,
};
export const STATED_CHECKS: readonly StatedCheck[] = Object.freeze(Object.keys(STATED) as StatedCheck[]);

// ---- the lists and the profiles a case carries ----

/** A profile as days are counted and words are read by it, or `null` for what is none. */
function placeOf(value: JsonValue): Jurisdiction | null {
  const sound = validate(value);
  if (!sound.ok) return null;
  const made = combine([sound.profile]);
  return made.ok ? made : null;
}

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export function readStatedParts(document: CaseDocument, text: (path: string) => string | null): StatedParts {
  const lists = new Map<Sha256Hex, RuleList>();
  const places = new Map<Sha256Hex, Jurisdiction>();
  const lacking = new Map<string, "not_given" | "not_read">();
  const valueAt = (path: string): JsonValue | null => {
    const held = text(path);
    if (held === null) lacking.set(path, "not_given");
    return held === null ? null : ((parseJson(held) ?? null) as JsonValue);
  };
  for (const { list, by } of outcomesOf(document)) {
    const { sha256: sha } = by.place;
    const placeAt = caseFilePath({ is: "place_profile", sha256: sha });
    if (!places.has(sha) && !lacking.has(placeAt)) {
      const value = valueAt(placeAt);
      const place = value === null ? null : placeOf(value);
      if (place !== null) places.set(sha, place);
      else if (!lacking.has(placeAt)) lacking.set(placeAt, "not_read");
    }
    const listAt = caseFilePath({ is: "rule_list", sha256: list.sha256 });
    const place = places.get(sha);
    // A list is read by its place, so without one nothing is known of it.
    if (place === undefined || lists.has(list.sha256) || lacking.has(listAt)) continue;
    const value = valueAt(listAt);
    const read = value === null ? null : readList(value, place);
    if (read?.ok) lists.set(list.sha256, read.list);
    else if (!lacking.has(listAt)) lacking.set(listAt, "not_read");
  }
  return { lists, places, lacking: [...lacking].map(([path, why]) => ({ path, why })) };
}

// ---- a rule stated again ----

const asJson = (value: unknown): string => canonicalJson(value as JsonValue);

/** Whether a rule is stated, but for what an earlier edition read of it and what the team says of its open words, as whoever prepares a case states it from the same: its questions and what is said of them,
 *  how it stood and in what order, the ids and the order of what was laid, the outcome, and Civicsmith's sentences. These
 *  name the office with the numbers that the case gives of it, or by its name alone, as a case could be signed before. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:pmnrez — An older case document is read in the form it was signed in
function isStatedSo(
  { rows: _, before: __, open: ___, ...rule }: RuleWithOutcome,
  { what, office, named }: CaseDetermination["act"],
  list: RuleList,
  place: Jurisdiction,
): boolean {
  const { by, worked, leftOut } = rule;
  // A list of another version is refused by its words being asked for, and nothing here may throw.
  if (list.list !== rule.list.list || list.version !== rule.list.version) return false;
  const given = {
    asked: askedAgain(rule, list, place),
    comes: worked.states.is,
    list: rule.list.sha256,
    place: by.place,
    actShownBy: by.actShownBy,
    dated: by.dated,
    leftOut: leftOut.map((one) => ({ ...one, checked: false })),
  };
  const stated = asJson(rule);
  return [thingCalled({ name: office, numbers: named.office.numbers }), office].some(
    // Whether the case lists each document is a check of its own.
    (called) =>
      asJson(stateRule(rule, given, { what, office: called }, (document) => document as Sha256Hex)) === stated,
  );
}

/** What is worked out from a key once. */
function once<K, V>(make: (key: K) => V): (key: K) => V {
  const known = new Map<K, V>();
  return (key) => {
    if (!known.has(key)) known.set(key, make(key));
    return known.get(key) as V;
  };
}

const HOUR = 3_600_000;
/** The days on which a copy may have been taken, by what its material states of its custody and of who vouches for it:
 *  an instant is of one day or the next by the place it is told in. */
function copyDays(material: Material | undefined): ReadonlySet<string> {
  const days = new Set<string>();
  for (const one of [...(material?.custody ?? []), ...(material?.attestations ?? [])]) {
    const when = "day" in one ? one.day : "at" in one ? one.at : null;
    if (when === null) continue;
    if (when.length === 10) days.add(when);
    else for (const by of [-12, 0, 14]) days.add(new Date(Date.parse(when) + by * HOUR).toISOString().slice(0, 10));
  }
  return days;
}
const lastOf = (days: Iterable<string>): string | undefined => [...days].sort().at(-1);

type Listed = RuleWithOutcome["answers"][number]["looks"][number]["listed"][number];
/** Whether a list of a record's days begins by the first that is read there and reaches no further than the last, than
 *  the day it was made or, where it gives none, than the last on which its copy may have been taken. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function isReachShown({ of, days, begins, reaches }: Listed, own: readonly string[], copied: Iterable<string>) {
  const read = days.map(({ day }) => day).sort();
  const last = read.at(-1);
  const made = of.dated ?? [...own].sort()[0] ?? lastOf(copied);
  return last !== undefined && begins === read[0] && reaches <= last && made !== undefined && reaches <= made;
}

/** Whether words that give a day count for something: a member's own account and a copy without a letter don't. */
function countsFor({ text, passage }: Read, materials: ReadonlyMap<Sha256Hex, Material>): boolean {
  const material = materials.get(passage.document);
  return (
    text !== "machine" && (material === undefined || (material.is !== "observation" && material.captureGrade !== null))
  );
}

/** The documents whose words or whose day the case doesn't bear out, with the question each was laid before, and `null`
 *  for the act's. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function* daysUnshown(
  { answers, by }: RuleWithOutcome,
  list: RuleList,
  place: Jurisdiction,
  materials: ReadonlyMap<Sha256Hex, Material>,
): Generator<Pick<StatedFault, "question" | "material">> {
  const { act, actShownBy, dated } = by;
  const daysOf = once((words: string) => daysIn(words, place).map(({ day }) => day));
  const copied = once((document: Sha256Hex) => copyDays(materials.get(document)));
  const given = (reads: readonly Read[]): readonly (string | null)[] =>
    reads.filter((one) => countsFor(one, materials)).flatMap(({ words }) => daysOf(words));
  const ofAct = given(actShownBy);
  const isActShown =
    act === null
      ? actShownBy.length === 0
      : act.first <= act.last && ofAct.includes(act.first) && ofAct.includes(act.last);
  if (!isActShown) yield { question: null, material: null };
  const rows = new Map<Sha256Hex, Read[]>();
  for (const { document, read } of dated) {
    rows.set(document, [...(rows.get(document) ?? []), read]);
    if (read.passage.document !== document) yield { question: null, material: document };
  }
  // By its own words a document is of one day.
  const ownDays = once((document: Sha256Hex) => given(rows.get(document) ?? []));
  for (const answer of answers) {
    const { question, looks } = answer;
    for (const { document } of ofAnother(answer)) yield { question, material: document };
    const asked = list.questions.find((one) => one.question === question);
    const isOnlyThere = (as: string): boolean =>
      asked?.settledBy.some(({ document, gives }) => document === as && gives === "by_then") === true;
    for (const { document, as, dated: day } of documentsLaid(answer)) {
      if (day === null) continue;
      const own = ownDays(document);
      const isShown = rows.has(document)
        ? own.length > 0 && own.every((one) => one === day)
        : isOnlyThere(as) && copied(document).has(day);
      if (!isShown) yield { question, material: document };
    }
    for (const listed of looks.flatMap((look) => look.listed)) {
      const { document } = listed.of;
      const own = ownDays(document).filter((one) => one !== null);
      // That a machine read a day there is held against the look by the working itself.
      const isRead = listed.days.every(({ day, read }) => daysOf(read.words).includes(day));
      if (!isRead || !isReachShown(listed, own, copied(document))) yield { question, material: document };
    }
  }
}

// canon:36t8tj — The checks before signing
export function checkStated(document: CaseDocument, parts: StatedParts): readonly StatedFault[] {
  const { materials } = listsOf(document);
  const faults: StatedFault[] = [];
  for (const { of: rule, ...at } of rulesOf(document)) {
    const act = document.determinations[at.determination]?.act;
    const { words } = rule;
    const pieces = [...rule.rows.map(({ requires }) => requires), ...(rule.open?.words ?? [])];
    for (const one of pieces)
      if (words === null || !termStands(words, one))
        faults.push(statedFault("rule_words_differ", { ...at, words: one }));
    if (!hasOutcome(rule) || act === undefined) continue;
    // canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
    if (ruleListKnown(rule.list).is === "not_known") faults.push(statedFault("list_not_ours", at));
    const list = parts.lists.get(rule.list.sha256);
    const place = parts.places.get(rule.by.place.sha256);
    if (list === undefined || place === undefined) continue;
    const isOfPlace = rule.by.place.profile === list.place && place.view.profiles.includes(list.place as never);
    if (!isOfPlace || !isStatedSo(rule, act, list, place)) faults.push(statedFault("determination_overstated", at));
    for (const one of daysUnshown(rule, list, place, materials))
      faults.push(statedFault("determination_overstated", { ...at, ...one }));
    const { text, printings } = list.rule;
    if (words === null || ![text, ...printings].some((one) => sameRuleText(one, words)))
      faults.push(statedFault("rule_words_differ", at));
  }
  // By its own words a document that shows an act undone is of one day too, read as the days of the rule are.
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  for (const one of undoneIn(document)) {
    const place = parts.places.get(ruleAt(document, one.breach)?.by.place.sha256 ?? ("" as Sha256Hex));
    if (place === undefined) continue;
    const days = countsFor(one.dated, materials) ? daysIn(one.dated.words, place).map(({ day }) => day) : [];
    if (days.length === 0 || !days.every((day) => day === one.on))
      faults.push(statedFault("determination_overstated", { material: one.dated.passage.document }));
  }
  faults.push(...accusingFaults(document));
  const once = [...new Map(faults.map((one) => [JSON.stringify(one), one])).values()];
  return STATED_CHECKS.flatMap((check) => once.filter((one) => one.check === check));
}
