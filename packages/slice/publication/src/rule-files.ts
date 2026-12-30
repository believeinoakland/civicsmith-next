// The two files by which a case's rules are worked out again, read from what this copy ships; and what a case states of
// its rules, and in its members' own words, judged by them.
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CaseDocument, CaseRule } from "@civicsmith/slice-case-document";
import type { OutcomeTold } from "@civicsmith/slice-case-facts";
import {
  caseFilePath,
  checkStated,
  readStatedParts,
  type StatedFault,
  type StatedParts,
} from "@civicsmith/slice-case-judging";
import type { RuleFiles } from "../contract.ts";

/** A shipped file: its text and digest, and the profile a list is of, `null` for a profile. */
type Shipped = {
  readonly text: string;
  readonly sha256: string;
  readonly version: number | null;
  readonly of: string | null;
};
// What is shipped changes with the program alone, and a profile's text is some 200 KB: each is written once.
const written = new Map<string, Shipped>();
/** Both kinds are shipped as data, whose canonical JSON is what every checker compares with. */
const textOf = (value: unknown): string => canonicalJson(value as JsonValue);
function once(key: string, make: () => Shipped | null): Shipped | null {
  const known = written.get(key);
  if (known !== undefined) return known;
  const made = make();
  if (made !== null) written.set(key, made);
  return made;
}
const listShipped = (list: string): Shipped | null =>
  once(`list ${list}`, () => {
    const held = ruleList(list);
    if (held === null) return null;
    const { place } = held.holds as unknown as { readonly place: string };
    return { text: textOf(held.holds), sha256: held.sha256, version: held.version, of: place };
  });
const placeShipped = (profile: string): Shipped | null =>
  once(`place ${profile}`, () => {
    const id = profileId(profile);
    const held = id === null ? null : get(id);
    if (held === null) return null;
    const text = textOf(held);
    return { text, sha256: sha256(text), version: null, of: null };
  });

/** Each rule of which the case states an outcome, by its place. */
const outcomesOf = ({ determinations }: CaseDocument) =>
  determinations.flatMap(({ rules = [] }, determination) =>
    rules.flatMap((rule: CaseRule, norm) =>
      "none" in rule ? [] : [{ at: { determination, norm }, rule: rule as CaseRule & OutcomeTold }],
    ),
  );

// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
// canon:fp4kz9 — What the case file holds
export function ruleFiles(document: CaseDocument): RuleFiles {
  const files = new Map<string, RuleFiles["files"][number]>();
  const outdated: RuleFiles["outdated"][number][] = [];
  for (const { at, rule } of outcomesOf(document)) {
    const { list: named, by } = rule;
    const list = listShipped(named.list);
    const place = placeShipped(by.place.profile);
    if (list === null || list.sha256 !== named.sha256 || list.version !== named.version)
      outdated.push({ at, what: "list" });
    else files.set(list.sha256, { as: { is: "rule_list", sha256: named.sha256 }, text: list.text });
    if (place === null || place.sha256 !== by.place.sha256) outdated.push({ at, what: "place" });
    else files.set(place.sha256, { as: { is: "place_profile", sha256: by.place.sha256 }, text: place.text });
  }
  return { files: [...files.values()], outdated };
}

/** How many files the rules of a case add to its case file. */
export const ruleFileCount = (document: CaseDocument): number =>
  new Set(outcomesOf(document).flatMap(({ rule }) => [rule.list.sha256, rule.by.place.sha256])).size;

let read: { readonly by: string; readonly parts: StatedParts } | null = null;
/** The lists and profiles as the checks take them. The last read are kept: a held case is asked of at every look. */
function partsOf(document: CaseDocument, { files }: RuleFiles): StatedParts {
  const by = JSON.stringify(outcomesOf(document).map(({ rule }) => [rule.list.sha256, rule.by.place.sha256]));
  if (read?.by !== by) {
    const texts = new Map(files.map(({ as, text }) => [caseFilePath(as), text]));
    read = { by, parts: readStatedParts(document, (path) => texts.get(path) ?? null) };
  }
  return read.parts;
}
const isMisplaced = (rule: CaseRule): boolean =>
  !("none" in rule) && listShipped(rule.list.list)?.of !== rule.by.place.profile;

/** What the case states of its rules, and in its members' own words, that isn't so, by files of which none is outdated. */
// canon:36t8tj — The checks before signing
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function statedFaults(document: CaseDocument, files: RuleFiles): readonly StatedFault[] {
  // A list named with another place's calendar and language may not be readable by them at all, and what isn't read is
  // passed over: so it is a fault by itself, and is not what the parts are read by.
  const misplaced = outcomesOf(document).filter(({ rule }) => isMisplaced(rule));
  const placed: CaseDocument =
    misplaced.length === 0
      ? document
      : {
          ...document,
          determinations: document.determinations.map((one) =>
            one.rules === undefined ? one : { ...one, rules: one.rules.filter((rule) => !isMisplaced(rule)) },
          ),
        };
  const parts = partsOf(placed, files);
  const [lacking] = parts.lacking;
  if (lacking !== undefined) throw new Error(`publication: what this copy ships can't be read (${lacking.path})`);
  const isOfMisplaced = (fault: StatedFault): boolean =>
    fault.check === "determination_overstated" &&
    misplaced.some(({ at }) => at.determination === fault.determination && at.norm === fault.rule);
  return [
    ...misplaced.map(
      ({ at }): StatedFault => ({
        check: "determination_overstated",
        determination: at.determination,
        rule: at.norm,
        question: null,
        material: null,
        at: null,
        words: null,
      }),
    ),
    ...checkStated(document, parts).filter((one) => !isOfMisplaced(one)),
  ];
}
