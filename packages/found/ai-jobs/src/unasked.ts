// What an AI says beside a recipe that nobody asked it for: a field that is no part of one, or a remark on a choice. What may change
// what comes out goes back with its name, and what is a remark, or says nothing, doesn't.

import { inLine, type JsonValue, type Values } from "@civicsmith/found-ai-exchange";
import { isFields, isNone, isRemark } from "./conditions.ts";

/** Names that say which part a field stands for, in small letters and without spaces. */
const MEANS: ReadonlyMap<string, string> = new Map(
  Object.entries({
    always: ["filter", "filters", "where", "condition", "conditions", "not", "exclude", "except", "unless"],
    ...{ any: ["or"], group: ["groupby", "by", "per"], of: ["column", "field"] },
    take: ["distinct", "unique", "operation", "aggregate"],
    ...{ result: ["having", "threshold"], sort: ["sortby", "orderby"], order: ["direction"], most: ["top", "first"] },
  }).flatMap(([part, names]) => names.map((name) => [name, part] as const)),
);
/** Parts that may have to change with another: by itself that one would often only not go together with them. */
const WITH: { readonly [part: string]: readonly string[] } = {
  ...{ any: ["always"], take: ["of"], result: ["group"], sort: ["order"], order: ["sort"], most: ["sort", "order"] },
};
/** Names of what may stand beside a whole recipe and is none of it. */
const ASIDE = /^(?:summary|description|thinking|confidence|title|question|answer|table|id)$/;
/** The first such word of a remark on an order. */
const WAY = /(?<up>smallest|lowest|earliest|oldest|ascending)|largest|biggest|highest|latest|newest|descending/i;

const isNothing = (value: JsonValue): boolean =>
  isNone(value) || (typeof value === "object" && value !== null && Object.keys(value).length === 0);
/** Words as a heading is compared with them, without those that only say that a column is meant. */
const named = (words: string): string =>
  inLine(words)
    .toLowerCase()
    .replace(/(?<![\p{L}\p{N}])(?:the|of|column|headed)(?![\p{L}\p{N}])/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Which parts go back for it (`Job.unasked`). `parts`: all of them in their order; `headings`: those of the columns, by letter. */
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export const unaskedOf =
  (parts: readonly string[], headings: ReadonlyMap<string, string>) =>
  (name: string, value: JsonValue, given: Values): readonly string[] => {
    const isEmpty = (part: string): boolean => isNothing(given.get(part) ?? null);
    // With a line on what no column tells, nothing is worked out.
    if (!isEmpty("can't")) return [];
    /** These, and what may have to change with them: what has nothing in it, and a condition that holds beside an "or". */
    const back = (...some: readonly string[]): readonly string[] => {
      const more = some.flatMap((part) => (WITH[part] ?? []).filter((one) => part === "any" || isEmpty(one)));
      return [...new Set([...some, ...more])];
    };
    if (parts.includes(name)) {
      const [chosen, words] = [given.get(name), String(value)];
      if (chosen === "none" || chosen === "result") return [];
      if (name === "order") {
        const way = WAY.exec(words);
        return way === null || (way.groups?.up === undefined) === (chosen === "down") ? [] : back(name);
      }
      const letter = String(name === "take" ? given.get("of") : chosen);
      const heading = headings.get(letter);
      return heading !== undefined && [named(letter), named(heading)].includes(named(words)) ? [] : back(name);
    }
    const own = name.toLowerCase().replace(/[\s_-]+/g, "");
    if (isNothing(value) || isRemark(own) || (ASIDE.test(own) && !isFields(value))) return [];
    const part = own === "limit" ? (isFields(value) ? "result" : "most") : MEANS.get(own);
    if (part === undefined) {
      const missing = parts.filter((one) => !given.has(one));
      return back(...(missing.length > 0 ? missing : ["always"]));
    }
    // A name that tells its part says nothing with `false`, or with what that part has too.
    return value === false || JSON.stringify(value) === JSON.stringify(given.get(part)) ? [] : back(part);
  };
