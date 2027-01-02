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
/** Names by which a field turns round the answers that stand within it. */
const TURNS = /^(?:not|neither|nor|exclude|excluding|excluded|except|unless|without)(?:conditions?|filters?|groups?)?$/;
/** Names by which one of the conditions within it is enough, where those of "always" must all hold. */
const ENOUGH = /^(?:or|either|anyof|oneof)(?:conditions?|filters?|groups?)?$/;
/** Names of what may stand beside a whole recipe and is none of it. */
const ASIDE = /^(?:summary|description|thinking|confidence|title|question|answer|table|id)$/;
/** The first such word of a remark on an order. */
const WAY = /(?<up>smallest|lowest|earliest|oldest|ascending)|largest|biggest|highest|latest|newest|descending/i;
/** Words that say the way of an order and nothing else, as "from largest to smallest". "The largest" may mean that one alone. */
const WAY_ALONE = new RegExp(
  `^(?=.* (?:first|to|top)\\b)(?:(?:${WAY.source.replace("?<up>", "?:")}|from|to|first|at|top) ?)+$`,
  "i",
);
/** The words that only say again what was chosen, as an AI is told of it: "list (every row)". */
const AGAIN: ReadonlyMap<JsonValue | undefined, RegExp> = new Map([
  ["sum", /^(?!total rows)(?:(?:total|numbers|added|up|all|rows|kept) ?)+$/],
  ["count", /^(?:(?:how|many|number|total|all|rows|kept|there|are) ?)+$/],
  ["first", /^(?:(?:row|with|earliest|oldest|day|in) ?)+$/],
  ["last", /^(?:(?:row|with|latest|newest|day|in) ?)+$/],
  ["list", /^(?:(?:every|each|all|rows?|kept|as|it|stands|they|stand) ?)+$/],
  ["names", /^(?:(?:every|each|all|different|distinct|unique|names?|words?|once|in) ?)+$/],
]);

/** A name as `found/ai-exchange` compares it: without case, spaces, marks or brackets. */
const bare = (name: string): string => name.toLowerCase().replace(/[\s_\-."'`‘’[\]()*]+/g, "");
/** The parts whose answers stand within a field, as far in as `found/ai-exchange` takes them: two steps, through lists and fields,
 *  each by its name in any spelling, or by an id beside its answer. */
function partsIn(value: JsonValue, parts: readonly string[], steps = 2): readonly string[] {
  if (steps === 0 || typeof value !== "object" || value === null) return [];
  const partOf = (name: JsonValue | undefined): string | undefined =>
    typeof name === "string" ? parts.find((part) => bare(part) === bare(name)) : undefined;
  if (isFields(value))
    return Object.entries(value).flatMap(([name, one]) => partOf(name) ?? partsIn(one, parts, steps - 1));
  return value.flatMap((one) => {
    if (!isFields(one)) return [];
    const own = ["id", "item", "row", "passage"].map((key) => partOf(one[key])).find((part) => part !== undefined);
    return own ?? partsIn(one, parts, steps - 1);
  });
}

const isNothing = (value: JsonValue): boolean =>
  isNone(value) || (typeof value === "object" && value !== null && Object.keys(value).length === 0);
/** A value as two are compared: a number given in figures is held as text. */
const written = (value: JsonValue): string =>
  JSON.stringify(value, (_, one: JsonValue) => (typeof one === "number" ? String(one) : one));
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
  (name: string, value: JsonValue, given: Values, isAround = false): readonly string[] => {
    const isEmpty = (part: string): boolean => isNothing(given.get(part) ?? null);
    // With a line on what no column tells, nothing is worked out.
    if (!isEmpty("can't")) return [];
    /** These, and what may have to change with them: what has nothing in it, and a condition that holds beside an "or". */
    const back = (...some: readonly string[]): readonly string[] => {
      const more = some.flatMap((part) => (WITH[part] ?? []).filter((one) => part === "any" || isEmpty(one)));
      return [...new Set([...some, ...more])];
    };
    if (parts.includes(name)) {
      const [chosen, words] = [given.get(name), named(String(value))];
      const way = name === "order" || name === "sort" ? WAY.exec(words) : null;
      const isOtherWay = way !== null && given.get("order") !== (way.groups?.up === undefined ? "down" : "up");
      const isWayAlone = way !== null && WAY_ALONE.test(words);
      if (chosen === "none" || chosen === "result") return isOtherWay && isWayAlone ? back(name, "order") : [];
      if (name === "order") return isOtherWay ? back(name) : [];
      if (isWayAlone) return isOtherWay ? back(name, "order") : [];
      const letter = String(name === "take" ? given.get("of") : chosen);
      const heading = headings.get(letter);
      const names = heading === undefined ? [] : [letter, heading].map(named);
      if (names.includes(words)) return [];
      if (name !== "take") {
        const own = words.replace(/^(?:(?:grouped|sorted) )?(?:by|per|for each) /, "");
        return names.includes(own) ? [] : back(name);
      }
      // "sum (of Total)" or "sum (of B)" beside another column: one of the two is wrong, though "total" alone only says "sum" again.
      const last = named(/.*\b(?:of|in)\b(.*)$/is.exec(String(value))?.[1] ?? "");
      const others = [...headings]
        .flat()
        .map(named)
        .filter((one) => one !== "" && !names.includes(one));
      if (others.includes(words) || others.includes(last)) return back(name, "of");
      const again = AGAIN.get(chosen);
      // "sum (total of Paid)": the same again, and the column's own name.
      const isAgain = names.some((one) => words.endsWith(` ${one}`) && again?.test(words.slice(0, -one.length - 1)));
      return again?.test(words) === true || isAgain ? [] : back(name);
    }
    const own = name.toLowerCase().replace(/[\s_-]+/g, "");
    if (isAround) {
      const found = new Set(partsIn(value, parts));
      const within = parts.filter((part) => found.has(part));
      if (ENOUGH.test(own) && within.includes("always")) return back("any");
      if (!TURNS.test(own)) return [];
      return back(...(within.length > 0 ? within : ["always"]));
    }
    /** Whether it is a remark on one part by its name, as "group_note". */
    const isOfPart = (part: string): boolean =>
      (own.startsWith(part) && isRemark(own.slice(part.length))) ||
      (own.endsWith(part) && isRemark(own.slice(0, -part.length)));
    if (typeof value === "string" && parts.some(isOfPart)) return [];
    // "or" and "not" as the whole of a text say how the conditions beside them are meant, whatever the field is called.
    const says = typeof value === "string" ? bare(value) : "";
    if (ENOUGH.test(says)) return back("any");
    if (TURNS.test(says)) return back("always");
    if (isNothing(value) || isRemark(own) || (ASIDE.test(own) && !isFields(value))) return [];
    const part = own === "limit" ? (isFields(value) ? "result" : "most") : MEANS.get(own);
    if (part === undefined) {
      const missing = parts.filter((one) => !given.has(one));
      return back(...(missing.length > 0 ? missing : ["always"]));
    }
    // A name that tells its part says nothing with `false`, or with what that part has too.
    return value === false || written(value) === written(given.get(part) ?? null) ? [] : back(part);
  };
