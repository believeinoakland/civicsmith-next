// Other rules than the approved ones, for a test's run alone (Bob, 31 December 2026: "let's try using different rules in our
// tests then only permanently change the rules once we have all the issues sorted out"). The approved rules stand in
// `fleet/agent` and are the default. A set here is data: each approved rule that it changes or leaves out, and what it adds,
// each for the work that it is meant for. Nothing of the product reads this file. A version that was once asked with stays
// as it is: a change is a new version.
import { RULES } from "../../packages/fleet/agent/contract.ts";

/** The work that a change is meant for. `sorts`: only sorts what is shown, with nothing to search. `writes_into`: translates,
 *  or puts a member's notes into a field. `numbered`: points at numbered sentences. */
export type Work = "sorts" | "writes_into" | "numbered";
type Change = { readonly rule: string; readonly for: Work; /** `null`: left out. A rule of a new name is added. */ readonly words: string | null };
export type RuleSet = { readonly name: string; readonly version: number; readonly changes: readonly Change[] };

export const APPROVED: RuleSet = { name: "approved", version: 1, changes: [] };
export const RULE_SETS: readonly RuleSet[] = [
  APPROVED,
  {
    name: "trial-1",
    version: 1,
    changes: [
      { rule: "search_words", for: "sorts", words: null },
      { rule: "addresses", for: "sorts", words: null },
      { rule: "refusals", for: "sorts", words: null },
      {
        ...{ rule: "quotes", for: "writes_into" },
        words: "Write the text itself as it is asked for. Name the source of each thing you rely on, and quote it word for word, beside the text and not in it. Put in quotation marks only words that a source has.",
      },
      {
        ...{ rule: "quotes", for: "numbered" },
        words: "Name the source of each thing you rely on, and quote it by giving the number of its sentence. Put in quotation marks only words that a source has.",
      },
    ],
  },
];
/** The tests of the old way that write a text as they are asked: translations, and notes put into a field. */
const WRITE_INTO: readonly string[] = ["real_translation", "draft_translation", "translate_interface", "help_fields", "draft_help"];
export const workOf = (form: string): readonly Work[] => (WRITE_INTO.includes(form) ? ["writes_into"] : []);

export function ruleSet(name: string): RuleSet {
  const set = RULE_SETS.find((one) => one.name === name);
  if (set === undefined) throw new Error(`there is no set of rules ${name}`);
  return set;
}
const approvedWords = (rule: string): string | null => RULES.find((one) => one.rule === rule)?.words ?? null;

/** What an AI is told, with the rules of a set in place of the approved ones. A changed rule that this step doesn't tell
 *  stays untold; an added one stands after the others. */
export function toldBy({ name, changes }: RuleSet, told: string, work: readonly Work[]): string {
  const own = changes.filter((one) => work.includes(one.for));
  if (new Set(own.map(({ rule }) => rule)).size !== own.length) throw new Error(`the set ${name} changes one rule twice for the same work`);
  const lines = told.split("\n");
  const added = own.flatMap(({ rule, words }) => (approvedWords(rule) === null && words !== null ? [`- ${words}`] : []));
  const isRule = (line: string): boolean => RULES.some(({ words }) => line === `- ${words}`);
  const last = lines.findLastIndex(isRule);
  return lines
    .flatMap((line, n) => {
      const change = own.find(({ rule }) => line === `- ${approvedWords(rule)}`);
      return [...(change === undefined ? [line] : change.words === null ? [] : [`- ${change.words}`]), ...(n === last ? added : [])];
    })
    .join("\n");
}
/** What a run's record says of its rules. Results under different rules are never added up together. */
export const recordOf = ({ name, version, changes }: RuleSet) => ({
  ...{ name, version },
  differs: changes.map(({ rule, for: work, words }) => ({ rule, for: work, approved: approvedWords(rule), told: words })),
});
