// Other rules than the approved ones, for a test's run alone (Bob, 31 December 2026: "let's try using different rules in our
// tests then only permanently change the rules once we have all the issues sorted out"). The approved rules stand in
// `fleet/agent` and are the default. A set here is data: each approved rule that it changes or leaves out, and what it adds,
// each for the work that it is meant for. Nothing of the product reads this file. A version that was once asked with stays
// as it is: a change is a new version.
import { RULES } from "../../packages/fleet/agent/contract.ts";

/** The work that a change is meant for. `sorts`: only sorts what is shown, with nothing to search. `writes_into`: translates,
 *  or puts a member's notes into a field. `numbered`: points at numbered sentences. `judges`: judges what is shown, as whether it bears a claim out or agrees with a rule. */
export type Work = "sorts" | "writes_into" | "numbered" | "judges";
type Change = { readonly rule: string; readonly for: Work; /** `null`: left out. A rule of a new name is added. */ readonly words: string | null };
/** A line on the step itself, which is no rule. */
type Line = { readonly for: Work; readonly approved: string; readonly words: string };
export type RuleSet = { readonly name: string; readonly version: number; readonly changes: readonly Change[]; readonly lines: readonly Line[]; /** Whether work that judges may use what everybody knows, and is to say what it used. */ readonly hasFacts?: true };

export const APPROVED: RuleSet = { name: "approved", version: 1, changes: [], lines: [] };
const TRIAL_1: RuleSet = {
  name: "trial-1",
  version: 1,
  changes: [
    { rule: "search_words", for: "sorts", words: null },
    { rule: "addresses", for: "sorts", words: null },
    { rule: "refusals", for: "sorts", words: null },
    { rule: "nothing_found", for: "sorts", words: null },
    {
      ...{ rule: "quotes", for: "writes_into" },
      words: "Write the text itself as it is asked for. Name the source of each thing you rely on, and quote it word for word, beside the text and not in it. Put in quotation marks only words that a source has.",
    },
    {
      ...{ rule: "quotes", for: "numbered" },
      words: "Name the source of each thing you rely on, and quote it by giving the number of its sentence. Put in quotation marks only words that a source has.",
    },
  ],
  lines: [
    {
      ...{ for: "sorts", approved: "The answer of this step is what was found, each thing with where it stands, and what was looked for in vain." },
      words: "The answer of this step is what was found, each thing with where it stands.",
    },
  ],
};
/** As `trial-1`, and what nobody disputes may be used: by the approved rule an AI said rightly that a passage names a city and
 *  doesn't tell which state it lies in, and so left the passage out. */
const TRIAL_2: RuleSet = {
  ...TRIAL_1,
  name: "trial-2",
  version: 1,
  hasFacts: true,
  changes: [
    ...TRIAL_1.changes,
    {
      ...{ rule: "only_what_is_shown", for: "judges" },
      words: "Rely only on what you are shown and what the member tells you. Use no fact, rule or figure from your own knowledge. What everybody can look up and nobody disputes, such as which state a city lies in, you may use, and you say that you did. Where what you are shown does not hold something, say so.",
    },
  ],
};
export const RULE_SETS: readonly RuleSet[] = [APPROVED, TRIAL_1, TRIAL_2];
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
export function toldBy({ name, changes, lines: steps }: RuleSet, told: string, work: readonly Work[]): string {
  const own = changes.filter((one) => work.includes(one.for));
  if (new Set(own.map(({ rule }) => rule)).size !== own.length) throw new Error(`the set ${name} changes one rule twice for the same work`);
  const lines = told.split("\n");
  const step = steps.filter((one) => work.includes(one.for));
  if (step.some(({ approved }) => !lines.includes(approved))) throw new Error(`the set ${name} replaces a line that this step doesn't have`);
  const added = own.flatMap(({ rule, words }) => (approvedWords(rule) === null && words !== null ? [`- ${words}`] : []));
  const isRule = (line: string): boolean => RULES.some(({ words }) => line === `- ${words}`);
  const last = lines.findLastIndex(isRule);
  return lines
    .flatMap((line, n) => {
      const change = own.find(({ rule }) => line === `- ${approvedWords(rule)}`);
      return [...(change === undefined ? [step.find(({ approved }) => approved === line)?.words ?? line] : change.words === null ? [] : [`- ${change.words}`]), ...(n === last ? added : [])];
    })
    .join("\n");
}
/** Some of the rules alone, in the words of a set, for a short question that needs no more of them. */
export function fewOf({ changes }: RuleSet, rules: readonly string[], work: readonly Work[]): string {
  const words = rules.map((rule) => changes.find((one) => one.rule === rule && work.includes(one.for))?.words ?? approvedWords(rule));
  if (words.includes(null)) throw new Error("there is no rule of that name");
  return `The rules:\n${words.map((one) => `- ${one}`).join("\n")}`;
}
/** What a run's record says of its rules. Results under different rules are never added up together. */
export const recordOf = ({ name, version, changes, lines, hasFacts = false }: RuleSet) => ({
  ...{ name, version, hasFacts },
  differs: changes.map(({ rule, for: work, words }) => ({ rule, for: work, approved: approvedWords(rule), told: words })),
  lines: lines.map(({ for: work, approved, words }) => ({ for: work, approved, told: words })),
});
