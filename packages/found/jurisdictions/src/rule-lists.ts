// The lookup of the lists of rule questions: which a view has, which is a rule's by its words, and whether one named in
// somebody's file was ever shipped.
import type { ruleListFor as RuleListFor, RuleListHeld, ruleListKnown as RuleListKnown, View } from "../contract.ts";
import { isObj, isStr, type Raw } from "./checks.ts";
import { copy, deepFreeze } from "./held.ts";
import { heldLists, type ListData } from "./lists/held.ts";
import { type PastList, pastLists } from "./lists/past.ts";
import { DASHES } from "./signs.ts";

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
  ALIKE.reduce((left, [signs, one]) => left.replace(signs, one), text.normalize("NFC")).trim();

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

/** Whether a citation as somebody writes it can be the list's: it has the numbers of the list's own, in their order.
 *  The name of a code is written in too many ways to be held to one. */
function mayCite(own: string, given: string): boolean {
  const numbers: readonly string[] = given.match(/\d+/g) ?? [];
  let at = 0;
  return (own.match(/\d+/g) ?? []).every((one) => {
    at = numbers.indexOf(one, at) + 1;
    return at > 0;
  });
}

export const ruleListFor: typeof RuleListFor = (view, rule) => {
  const { words, citation } = (isObj(rule) ? rule : {}) as Raw;
  const lists = listsOf(view);
  const read = typeof words === "string" ? plain(words) : null;
  const worded = lists.filter(
    ({ holds }) => read !== null && [holds.rule.text, ...holds.rule.printings].some((one) => alike(plain(one), read)),
  );
  const isCited = ({ holds }: Held): boolean => sameRuleText(holds.rule.citation, citation);
  if (worded.length > 0) {
    const meant = worded.filter(({ holds }) => !isStr(citation) || mayCite(holds.rule.citation, citation));
    const cited = meant.filter(isCited);
    const [only, ...others] = cited.length > 0 ? cited : meant;
    return only !== undefined && others.length === 0 ? { found: "list", held: shown(only) } : { found: "none" };
  }
  const cited = lists.filter(isCited).map(({ holds }) => holds.list);
  return cited.length > 0 ? { found: "other_wording", lists: cited } : { found: "none" };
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
