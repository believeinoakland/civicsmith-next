// What a case states of its rules, worked out again from the case alone: by the list and the place's profile that the
// case file carries, and by the one way in which whoever prepares a case states it.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, ruleListKnown, sameRuleText, validate } from "@civicsmith/found-jurisdictions";
import { daysIn, type RuleList, readList, termStands } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CaseDocument, listsOf } from "@civicsmith/slice-case-document";
import { askedAgain, type Material, stateRule } from "@civicsmith/slice-case-facts";
import type { StatedCheck, StatedFault, StatedParts } from "../contract.ts";
import { accusingFaults } from "./accusing.ts";
import { caseFilePath } from "./case-file.ts";
import { parseJson } from "./json.ts";
import { hasOutcome, outcomesOf, type Read, type RuleWithOutcome, rulesOf, statedFault } from "./of-rules.ts";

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

/** Whether a rule is stated as whoever prepares a case states it from the same: its questions and what is said of them,
 *  how it stood and in what order, the ids and the order of what was laid, the outcome, and Civicsmith's sentences. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
function isStatedSo(
  { rows: _, ...rule }: RuleWithOutcome,
  act: { readonly what: string; readonly office: string },
  list: RuleList,
  place: Jurisdiction,
): boolean {
  const { by, worked, leftOut } = rule;
  // A list of another version is refused by its words being asked for, and nothing here may throw.
  if (list.list !== rule.list.list || list.version !== rule.list.version) return false;
  const again = stateRule(
    rule,
    {
      asked: askedAgain(rule, list, place),
      comes: worked.states.is,
      list: rule.list.sha256,
      place: by.place,
      actShownBy: by.actShownBy,
      dated: by.dated,
      leftOut: leftOut.map((one) => ({ ...one, checked: false })),
    },
    act,
    // Whether the case lists each is a check of its own.
    (document) => document as Sha256Hex,
  );
  return asJson(again) === asJson(rule);
}

/** Whether a day stands in words that count for something. */
const givesDay = (reads: readonly Read[], day: string, place: Jurisdiction): boolean =>
  reads.some(({ words, text }) => text !== "machine" && daysIn(words, place).some((one) => one.day === day));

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

/** The documents whose day the case doesn't bear out, with the question each was laid before, and `null` for the act's. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function* daysUnshown(
  { answers, by }: RuleWithOutcome,
  list: RuleList,
  place: Jurisdiction,
  materials: ReadonlyMap<Sha256Hex, Material>,
): Generator<Pick<StatedFault, "question" | "material">> {
  const { act, actShownBy, dated } = by;
  const isActShown =
    act === null
      ? actShownBy.length === 0
      : givesDay(actShownBy, act.first, place) && givesDay(actShownBy, act.last, place);
  if (!isActShown) yield { question: null, material: null };
  for (const { question, laid, looks, keeper } of answers) {
    const asked = list.questions.find((one) => one.question === question);
    const isOnlyThere = (as: string): boolean =>
      asked?.settledBy.some(({ document, gives }) => document === as && gives === "by_then") === true;
    const listed = looks.flatMap((look) => look.listed);
    for (const { document, as, dated: day } of [
      ...[...laid, ...keeper, ...listed].map(({ of }) => of),
      ...looks.flatMap(({ held }) => held.map(({ of }) => of)),
    ]) {
      if (day === null) continue;
      const own = dated.filter((one) => one.document === document).map(({ read }) => read);
      const isShown =
        own.length > 0 ? givesDay(own, day, place) : isOnlyThere(as) && copyDays(materials.get(document)).has(day);
      if (!isShown) yield { question, material: document };
    }
    for (const { of, days } of listed)
      if (days.some(({ day, read }) => !givesDay([read], day, place))) yield { question, material: of.document };
  }
}

// canon:36t8tj — The checks before signing
export function checkStated(document: CaseDocument, parts: StatedParts): readonly StatedFault[] {
  const { materials } = listsOf(document);
  const faults: StatedFault[] = [];
  for (const { of: rule, ...at } of rulesOf(document)) {
    const act = document.determinations[at.determination]?.act;
    const { words } = rule;
    if (rule.rows.some(({ requires }) => words === null || !termStands(words, requires)))
      faults.push(statedFault("rule_words_differ", at));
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
  faults.push(...accusingFaults(document));
  const once = [...new Map(faults.map((one) => [JSON.stringify(one), one])).values()];
  return STATED_CHECKS.flatMap((check) => once.filter((one) => one.check === check));
}
