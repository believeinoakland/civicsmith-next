// The lookup of the lists of rule questions: which a view has, which is a rule's by its words, and whether one named in
// somebody's file was ever shipped.
import type {
  BodyHeld,
  ProfileId,
  ruleListFor as RuleListFor,
  RuleListHeld,
  ruleListKnown as RuleListKnown,
  View,
} from "../contract.ts";
import { isObj, isStr, type Raw } from "./checks.ts";
import { copy, deepFreeze, get } from "./held.ts";
import { heldLists, type ListData } from "./lists/held.ts";
import { type PastList, pastLists } from "./lists/past.ts";
import { DASHES } from "./signs.ts";

const R = String.raw;
type Held = { readonly holds: ListData; readonly sha256: string };
const held: ReadonlyMap<string, Held> = new Map(heldLists.map((one) => [one.holds.list, deepFreeze(one)]));

/** Whether a list of that id is shipped. */
export const isListHeld = (list: unknown): boolean => typeof list === "string" && held.has(list);

// ---- one text and another ----

/** Stands where a hyphen ended a line within a word: it may be the word's own or the line's, and neither copy tells. */
const MAYBE = "\u0000";
const LETTER = "[\\p{L}\\p{M}]";
const MARK = "[^\\p{L}\\p{M}\\p{N}\\s]";
const LINE_END = "[^\\S\\r\\n\\f\\v\\u0085\\u2028\\u2029]*[\\r\\n\\f\\v\\u0085\\u2028\\u2029]\\s*";

const ALIKE: readonly (readonly [RegExp, string])[] = [
  // What shows nothing where it stands; a soft hyphen shows only where it breaks a word, and its line goes with it.
  [new RegExp(`\\u00ad(?:${LINE_END})?|[\\u0000\\u200b-\\u200f\\u2060-\\u2064\\ufeff]`, "gu"), ""],
  [/[‘’‚‛ʼ`´′]/g, "'"],
  [/[“”„‟«»″]|''/g, '"'],
  [new RegExp(`(?<=${LETTER})[-\\u2010\\u2011]${LINE_END}(?=${LETTER})`, "gu"), MAYBE],
  [new RegExp(`[${DASHES}]`, "g"), "-"],
  [/-{2,3}/g, "-"],
  [/\s+/g, " "],
  [/ ?- ?/g, "-"],
  // A blank beside a mark says nothing, but where digits stand on both sides: "§ 5. 5 members" isn't "§ 5.5 members".
  [new RegExp(` (?=${MARK})(?!(?<=\\d )${MARK}+\\d)|(?<=${MARK}) (?!(?<=\\d${MARK}+ )\\d)`, "gu"), ""],
];
const plain = (text: string): string =>
  ALIKE.reduce(
    (left, [signs, one]) => left.replace(signs, one),
    // A PDF often gives "ffi" or "fl" as the one sign it was printed with.
    text.normalize("NFC").replace(/[\ufb00-\ufb06]/g, (sign) => sign.normalize("NFKC")),
  ).trim();

/** Whether two texts made plain are one, a hyphen that ended a line in either being there or not. */
function alike(a: string, b: string): boolean {
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else if (a[i] === MAYBE) {
      i++;
      if (b[j] === "-") j++;
    } else if (b[j] === MAYBE) {
      j++;
      if (a[i] === "-") i++;
    } else return false;
  }
  return true;
}

export const sameRuleText = (a: string, b: string): boolean =>
  typeof a === "string" && typeof b === "string" && alike(plain(a), plain(b));

// ---- a view's lists ----

const shown = ({ holds, sha256 }: Held): RuleListHeld => ({
  list: holds.list,
  version: holds.version,
  citation: holds.rule.citation,
  title: holds.rule.title,
  holds: copy(holds),
  sha256,
});

/** The lists a view names, each once, by id. One that this copy doesn't hold is passed over. */
function listsOf(view: View): readonly Held[] {
  const entries = (view as Raw)?.rule_lists;
  const named = new Set<unknown>(Array.isArray(entries) ? entries.filter(isObj).map(({ list }) => list) : []);
  return [...held.values()]
    .filter(({ holds }) => named.has(holds.list))
    .sort((a, b) => (a.holds.list < b.holds.list ? -1 : 1));
}

/** Whose records a list names, as the profile of its own place says; what another place's says of it gives it to nobody. */
function whoseOf(view: View, list: string, place: unknown): readonly string[] {
  const entries: Raw = (view as Raw)?.rule_lists;
  return entries
    .filter((e: Raw) => isObj(e) && e.list === list && e.bases?.some(({ profile }: Raw) => profile === place))
    .flatMap(({ whose }: Raw) => whose ?? []);
}

const named = (name: unknown): string => (typeof name === "string" ? plain(name).toLowerCase() : "");

/** What a held body is called: by its own name, and by what the entry of the list's place that it was seeded from says it
 *  is, or is within. One seeded from another place's entry is that place's, whatever its name. */
function calledAs({ name, seeded }: Raw, place: unknown, offices: readonly Raw[]): readonly unknown[] {
  if (!isObj(seeded)) return [name];
  if ((seeded as Raw).profile !== place) return [];
  const from = offices.filter(({ role, body }) => `counterparties/${role}/${body}` === (seeded as Raw).entry);
  return [name, ...from.flatMap(({ body, within }) => [body, within?.label])];
}

/** Whether one of the bodies is one whose records the list names. A name that the place gives to a part of something
 *  ("Finance Department") is any place's, so it tells only beside the name of what it is within. */
function isTheirs({ holds: { list, place } }: Held, view: View, bodies: readonly BodyHeld[]): boolean {
  const offices: Raw = get(place as ProfileId)?.counterparties ?? [];
  const names = new Set(bodies.flatMap((one: Raw) => (isObj(one) ? calledAs(one, place, offices) : [])).map(named));
  return whoseOf(view, list, place).some((name) => {
    if (named(name) === "" || !names.has(named(name))) return false;
    const wholes = offices
      .filter(({ body }: Raw) => named(body) === named(name))
      .map(({ within }: Raw) => within?.label);
    return wholes.length === 0 || wholes.some((whole: Raw) => whole === undefined || names.has(named(whole)));
  });
}

const NUMBER = R`\d+\p{L}*(?:[.:-]\d+\p{L}*|-\p{L}(?!\p{L}))*`;
/** The numbers of a citation, each whole: "54954.2", "9-3" and "21a" are one number each. */
const numbersOf = (citation: string): readonly string[] =>
  plain(citation).toLowerCase().match(new RegExp(NUMBER, "gu")) ?? [];
/** Those of them that it calls a section: 9 of "Bylaw 21, § 9". */
const sectionsOf = (citation: string): readonly string[] =>
  [
    ...plain(citation)
      .toLowerCase()
      .matchAll(new RegExp(R`(?:§|(?<!\p{L})(?:sections?|secs?\.?)|(?<![\p{L}'])ss?\.?)\s*(${NUMBER})`, "gu")),
  ].map(([, number = ""]) => number);
const IN_BRACKETS = /\([^()]*\)/g;
/** The parts of a section that a citation names, in brackets or by a letter alone: "a" and "1" of "§ 54954.2(a)(1)", and
 *  "b" of "§ 54954.2, subd. b". */
const partsOf = (citation: string): readonly string[] =>
  [
    ...citation
      .replace(/^\D*/, "")
      .matchAll(
        /\(\s*([\p{L}\d]{1,5})\s*\)|(?<![\p{L}\p{N}.'’])(\p{L})(?![\p{L}\p{N}.'’])|(?<=\d\.)(\p{L})(?![\p{L}\p{N}.])/gu,
      ),
  ].map(([, ...one]) => one.join("").toLowerCase());

/** Whether a citation as somebody writes it can be the list's: it has the numbers of the list's own, in their order, or
 *  stops at the section, where the list's goes on to a part of it in brackets. The name of a code is written in too many
 *  ways to be held to one, and a citation without a number tells nothing. */
export function mayCite(own: string, given: string): boolean {
  const numbers = numbersOf(given);
  const [parts, wanted] = [partsOf(given), partsOf(own)];
  if (parts.some((part, i) => i < wanted.length && part !== wanted[i])) return false;
  // "Bylaw 21, § 9" holds the number of "§ 21", and is another section.
  const [sections, [section]] = [sectionsOf(given), sectionsOf(own)];
  if (section !== undefined && sections.length > 0 && !sections.includes(section)) return false;
  /** How many of the numbers given are gone by once all of those sought are found, or 0. */
  const past = (sought: readonly string[]): number => {
    let at = 0;
    return sought.every((one) => {
      at = numbers.indexOf(one, at) + 1;
      return at > 0;
    })
      ? at
      : 0;
  };
  if (past(numbersOf(own)) > 0) return true;
  const upTo = past(numbersOf(own.replace(IN_BRACKETS, " ")));
  return upTo > 0 && upTo === numbers.length && !(given.match(IN_BRACKETS) ?? []).some((one) => /\d/.test(one));
}

/** What a citation calls the code, by its letters alone: what stands before its first number. */
const codeOf = (citation: string): string => (/^\D*/.exec(citation)?.[0] ?? "").replace(/\P{L}+/gu, "").toLowerCase();

export const ruleListFor: typeof RuleListFor = (view, rule) => {
  const { words, citation, bodies } = (isObj(rule) ? rule : {}) as Raw;
  const lists = listsOf(view);
  const read = typeof words === "string" ? plain(words) : null;
  const worded = lists.filter(
    ({ holds }) => read !== null && [holds.rule.text, ...holds.rule.printings].some((one) => alike(plain(one), read)),
  );
  const ids = (some: readonly Held[]) => some.map(({ holds }) => holds.list);
  const theirs = (some: readonly Held[]) =>
    some.filter((one) => isTheirs(one, view, Array.isArray(bodies) ? bodies : []));
  /** Of some lists those that the citation is of: written alike, else of the code and section, else of the section. */
  const cited = (some: readonly Held[], byNumberAlone: boolean): readonly Held[] => {
    if (!isStr(citation)) return [];
    const exact = some.filter(({ holds }) => sameRuleText(holds.rule.citation, citation));
    if (exact.length > 0) return exact;
    const may = some.filter(({ holds }) => mayCite(holds.rule.citation, citation));
    const named = may.filter(({ holds }) => codeOf(holds.rule.citation) === codeOf(citation));
    return named.length > 0 || !byNumberAlone ? named : may;
  };
  if (worded.length > 0) {
    const here = theirs(worded);
    if (here.length === 0) return { found: "other_body", lists: ids(worded) };
    const [only, ...others] = cited(here, true);
    return only !== undefined && others.length === 0
      ? { found: "list", held: shown(only) }
      : { found: "other_citation", lists: ids(here) };
  }
  const reworded = cited(theirs(lists), false);
  return reworded.length > 0 ? { found: "other_wording", lists: ids(reworded) } : { found: "none" };
};

export function ruleList(list: string): RuleListHeld | null {
  const one = held.get(list);
  return one === undefined ? null : shown(one);
}

export const ruleListsOf = (view: View): readonly Pick<RuleListHeld, "list" | "version" | "citation" | "title">[] =>
  listsOf(view).map((one) => {
    const { list, version, citation, title } = shown(one);
    return { list, version, citation, title };
  });

/** Whether a list named by its id, version and digest is one of those shipped: the newest of each, and all before. */
export const knownAmong =
  (
    newest: (list: string) => { readonly version: number; readonly sha256: string } | null,
    past: readonly PastList[],
  ): typeof RuleListKnown =>
  (named) => {
    const { list, version, sha256 } = (named ?? {}) as Raw;
    const now = newest(list);
    if (now === null) return { is: "not_known" };
    if (now.version === version) return { is: now.sha256 === sha256 ? "current" : "not_known" };
    const since = past
      .filter((one) => one.list === list && one.version >= version)
      .sort((a, b) => a.version - b.version);
    const [from] = since;
    if (from?.version !== version || from?.sha256 !== sha256) return { is: "not_known" };
    return {
      is: "corrected",
      by: now.version,
      corrections: since.map(({ version: before, corrected: { why, changed } }) => ({
        version: before + 1,
        why,
        changed: [...changed],
      })),
    };
  };
export const ruleListKnown = knownAmong((list) => {
  const one = held.get(list);
  return one === undefined ? null : { version: one.holds.version, sha256: one.sha256 };
}, pastLists);
