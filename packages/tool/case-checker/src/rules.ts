// What came of each rule a case sets beside an act: worked out again by the list and the calendar the case carries, and
// by the calendar this checker ships; how its list stands to those shipped; and what nobody can tell from the file.

import { combine, get, profileId, ruleListKnown } from "@civicsmith/found-jurisdictions";
import { type DayFrom, type RuleList, type Turn, type Worked, workOut } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CaseDocument, CaseRule, JudgedRef } from "@civicsmith/slice-case-document";
import { askedAgain, civicsmithSays, type OutcomeTold, thingCalled } from "@civicsmith/slice-case-facts";
import { caseFilePath, readStatedParts, type StatedFault, type StatedParts } from "@civicsmith/slice-case-judging";
import type { ListStands, Missing, OpenCaseFile, RuleCheck, RuleLimits } from "../contract.ts";
import { fromUtf8 } from "./platform.ts";
import { collect } from "./sources.ts";

const asJson = (value: unknown): string => canonicalJson(value as JsonValue);

type RuleWithOutcome = CaseRule & OutcomeTold;
const hasOutcome = (rule: CaseRule): rule is RuleWithOutcome => !("none" in rule);

/** What no answer about a rule shows, whatever agrees. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
const LIMITS: RuleLimits = Object.freeze([
  "rule_stood",
  "about_the_act",
  "days_as_read",
  "read_through",
  "had_as_said",
  "nothing_else_held",
] as const);

/** The documents that hold a rule's words, those one that has an outcome was worked out from, those left out as saying
 *  nothing, and with `isAll` every one left out of it. */
function documentsOf(rule: CaseRule, isAll: boolean): ReadonlySet<Sha256Hex> {
  const found = new Set(rule.heldIn.map(({ document }) => document));
  if (!hasOutcome(rule)) return found;
  // Every document stands under this name, whatever was laid of it, but one left out, in which nothing was read.
  const gather = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    for (const [name, one] of Object.entries(value))
      if (name === "document" && typeof one === "string") found.add(one as Sha256Hex);
      else gather(one);
  };
  gather([rule.answers, rule.by]);
  for (const { document, why } of rule.leftOut) if (isAll || why === "says_nothing") found.add(document);
  return found;
}
/** Every document a rule names. */
export const namedBy = (rule: CaseRule): ReadonlySet<Sha256Hex> => documentsOf(rule, true);
/** The document that shows an act undone, none for any other outcome. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const documentsUndoing = (one: CaseDocument["outcomes"][number]): readonly Sha256Hex[] =>
  one.is === "undone" ? [...new Set([one.shows, one.dated].map(({ passage }) => passage.document))] : [];
/** Every document in which a rule of the case, or an outcome, says that something stands or doesn't. */
export const documentsOfRules = ({ determinations, outcomes }: CaseDocument): ReadonlySet<Sha256Hex> =>
  new Set([
    ...determinations.flatMap(({ rules = [] }) => rules.flatMap((rule) => [...documentsOf(rule, false)])),
    ...outcomes.flatMap(documentsUndoing),
  ]);

/** The lists and the profiles out of the case file, each held to the digest it is named by. */
export async function partsOf(file: OpenCaseFile, most: number): Promise<StatedParts> {
  const texts = new Map<string, string | null>();
  for (const { rules = [] } of file.document.determinations)
    for (const rule of rules)
      if (hasOutcome(rule))
        for (const entry of [
          { is: "rule_list", sha256: rule.list.sha256 },
          { is: "place_profile", sha256: rule.by.place.sha256 },
        ] as const) {
          const path = caseFilePath(entry);
          if (texts.has(path)) continue;
          const { bytes, done } = await collect(file.file(path), most);
          const isIt = done.ok && done.value.sha256 === entry.sha256;
          texts.set(path, isIt && bytes !== null ? fromUtf8(bytes) : null);
        }
  return readStatedParts(file.document, (path) => texts.get(path) ?? null);
}

const isOurs = (profile: string, carried: Sha256Hex): boolean => {
  const id = profileId(profile);
  return id !== null && sha256(asJson(get(id))) === carried;
};
/** The same with each profile that isn't as this checker ships it given way to its own, or `null` where all are. A
 *  profile holds the words a text is read by, so one that somebody changed could hide what a document says. */
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
export function byOurs({ determinations }: CaseDocument, parts: StatedParts): StatedParts | null {
  const places = new Map(parts.places);
  for (const { rules = [] } of determinations)
    for (const rule of rules) {
      if (!hasOutcome(rule)) continue;
      const { profile, sha256: carried } = rule.by.place;
      const id = profileId(profile);
      if (id === null || !places.has(carried) || isOurs(profile, carried)) continue;
      const ours = combine([id]);
      if (ours.ok) places.set(carried, ours);
    }
  return [...places].some(([sha, place]) => parts.places.get(sha) !== place) ? { ...parts, places } : null;
}
/** The rules in which something is found by this checker's own profiles and isn't by those of the case. */
export function foundByOurs(theirs: readonly StatedFault[], ours: readonly StatedFault[]): readonly JudgedRef[] {
  const known = new Set(theirs.map((one) => JSON.stringify(one)));
  return ours.flatMap((one) =>
    one.determination === null || one.rule === null || known.has(JSON.stringify(one))
      ? []
      : [{ determination: one.determination, norm: one.rule }],
  );
}

// ---- how a list stands ----

const questionsIn = (turn: Turn): readonly string[] => {
  if ("question" in turn) return [turn.question];
  if ("not" in turn) return questionsIn(turn.not);
  return ("all" in turn ? turn.all : turn.any).flatMap(questionsIn);
};
const countedFrom = (from: DayFrom): readonly string[] => {
  if (from.the === "question") return [from.question];
  if (from.the === "either") return from.of.flatMap(countedFrom);
  return from.the === "deadline" ? countedFrom(from.from) : from.the === "before" ? countedFrom(from.of) : [];
};

/** The questions and exceptions of a list that an outcome rests on: those named, those whose days they are counted from or
 *  set beside, and each exception that turns on one of them. */
function restedOn(list: RuleList, { states }: Worked): ReadonlySet<string> {
  const found = new Set(
    states.restsOn.flatMap((one) => (typeof one === "object" && "question" in one ? [one.question] : [])),
  );
  for (const key of found) {
    const takes = list.questions.find(({ question }) => question === key)?.takes;
    if (takes === undefined) continue;
    const days = [
      ...("test" in takes && takes.test !== null ? [takes.test.than] : []),
      ...("absence" in takes && takes.absence !== null ? [takes.absence.from] : []),
    ].flatMap(countedFrom);
    const beside =
      "beside" in takes ? [...takes.beside, ...(takes.span === null ? [] : Object.values(takes.span))] : [];
    for (const one of [...days, ...beside]) found.add(one);
  }
  const excepted = list.excepted.filter(({ when }) => questionsIn(when).some((one) => found.has(one)));
  return new Set([...found, ...excepted.map(({ exception }) => exception)]);
}

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
function standsOf({ list: named, worked }: RuleWithOutcome, list: RuleList | undefined): ListStands {
  const known = ruleListKnown(named);
  if (known.is !== "corrected") return known;
  const { by, corrections } = known;
  const rested = list === undefined ? null : restedOn(list, worked);
  const own = new Set([
    ...(list?.questions ?? []).map(({ question }) => question),
    ...(list?.excepted ?? []).map(({ exception }) => exception),
  ]);
  const touches =
    rested === null ||
    corrections.some(({ changed }) => changed.length === 0 || changed.some((one) => !own.has(one) || rested.has(one)));
  return { is: "corrected", by, corrections, touches };
}

// ---- each rule ----

/** What a rule reads as by a calendar, or `null` where it can't be told. */
function workedBy(rule: RuleWithOutcome, list: RuleList, place: Parameters<typeof askedAgain>[2]): Worked | null {
  const out = workOut(askedAgain(rule, list, place), rule.worked.method);
  return out.ok ? out.worked : null;
}

/** Whether the calendar that this checker ships gives the same. */
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
function isByOurs(rule: RuleWithOutcome, list: RuleList, made: Worked | null): boolean {
  const { profile, sha256: carried } = rule.by.place;
  const id = profileId(profile);
  if (id === null) return false;
  if (isOurs(profile, carried)) return true;
  const ours = combine([id]);
  return ours.ok && asJson(workedBy(rule, list, ours)) === asJson(made);
}

type OfRule = Extract<
  Missing,
  { readonly code: "rule_list_not_known" | "rule_not_worked_out" | "rule_calendar_differs" }
>;

// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
export function checkRules(
  document: CaseDocument,
  parts: StatedParts,
  otherwise: readonly JudgedRef[],
): { readonly rules: readonly RuleCheck[]; readonly missing: readonly OfRule[] } {
  const rules: RuleCheck[] = [];
  const missing: OfRule[] = [];
  const notRead = new Set(parts.lacking.flatMap(({ path, why }) => (why === "not_read" ? [path] : [])));
  for (const [determination, { act, rules: stated = [] }] of document.determinations.entries())
    for (const [norm, rule] of stated.entries()) {
      const at: JudgedRef = { determination, norm };
      if (!hasOutcome(rule)) {
        rules.push({ at, none: rule.none });
        continue;
      }
      const { list: named, by, leftOut, reaches, says, worked } = rule;
      const list = parts.lists.get(named.sha256);
      const place = parts.places.get(by.place.sha256);
      const stands = standsOf(rule, list);
      if (stands.is === "not_known")
        missing.push({ code: "rule_list_not_known", at, list: named.list, version: named.version });
      // What isn't in the file at all is missing as a file.
      if (notRead.has(caseFilePath({ is: "place_profile", sha256: by.place.sha256 })))
        missing.push({ code: "rule_not_worked_out", at, why: "place_not_read" });
      else if (notRead.has(caseFilePath({ is: "rule_list", sha256: named.sha256 })))
        missing.push({ code: "rule_not_worked_out", at, why: "list_not_read" });
      if (list === undefined || place === undefined) {
        rules.push({ at, reads: null, part: null, agrees: null, list: stands, limits: LIMITS });
        continue;
      }
      const made = workedBy(rule, list, place);
      const others = new Set(leftOut.flatMap(({ why, document: one }) => (why === "another_act" ? [one] : [])));
      // The office by its name and its numbers, or by its name alone, as a case could be signed before.
      // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
      // canon:pmnrez — An older case document is read in the form it was signed in
      const offices = [thingCalled({ name: act.office, numbers: act.named.office.numbers }), act.office];
      const isSaidSo =
        made !== null &&
        offices.some(
          (office) => civicsmithSays(list, made, { what: act.what, office, reaches, leftOut: others.size }) === says,
        );
      const isFound = otherwise.some((one) => one.determination === determination && one.norm === norm);
      if (isFound || !isByOurs(rule, list, made))
        missing.push({ code: "rule_calendar_differs", at, place: by.place.profile });
      rules.push({
        at,
        reads: made?.states.is ?? null,
        part: made === null ? null : list.part,
        agrees: isSaidSo && asJson(made) === asJson(worked),
        list: stands,
        limits: LIMITS,
      });
    }
  return { rules, missing };
}
