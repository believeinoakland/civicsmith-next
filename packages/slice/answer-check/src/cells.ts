// The fields of a thing that the record holds, each read as what it says of the thing: "The budget is $9,000" stands
// where the field `budget` has that figure, and nowhere else. A field's name says what its own value is, and a label
// beside it, or above it, what the whole is of.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import { keysOf } from "./figures.ts";
import { formed, plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import { parsed, type Token } from "./parsed.ts";

/** One value of a thing, with the names of the fields it stands under, and its own currency or unit. */
export type Cell = {
  readonly path: readonly string[];
  readonly value: string | number | boolean;
  /** The figures, dates and numbers that it gives. */
  readonly keys: ReadonlySet<string>;
  /** What the thing it is of is called: its label, and what its own words such as "from" and "of" lead to. */
  readonly called: readonly { readonly by: string; readonly text: string }[];
};

/** Fields whose text says what the thing is, and those whose name is the very word that leads to it. */
const NAMING = /^(?:label|name|title|heading|citation|what|about|subject|kind|description|measure)$/u;
const LEADING = /^(?:from|to|of|for|by|with|in|at|on)$/u;
/** How long a text of the record may be and still name something and not tell of it. */
const LABEL_LENGTH = 60;

const namesIn = (field: string): string => field.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/_/gu, " ");

/** Every field of a thing that has a value, but where the thing only supposes what is in it. */
export function cellsOf(
  value: JsonValue,
  supposes: (field: string, its: { readonly [key: string]: JsonValue }) => boolean,
) {
  const cells: Cell[] = [];
  const waiting: { value: JsonValue; path: readonly string[]; called: Cell["called"]; of: object }[] = [
    { value, path: [], called: [], of: {} },
  ];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { value: at, path, called, of } = next;
    if (at === null) continue;
    if (Array.isArray(at)) for (const item of at) waiting.push({ value: item as JsonValue, path, called, of });
    else if (typeof at === "object") {
      const its = at as { readonly [key: string]: JsonValue };
      const own = Object.entries(its).flatMap(([field, text]) => {
        const by = LEADING.test(field) ? field : "";
        const isName = by !== "" || NAMING.test(field);
        return isName && typeof text === "string" && text.length <= LABEL_LENGTH ? [{ by, text }] : [];
      });
      for (const [field, item] of Object.entries(its)) {
        if (supposes(field, its)) continue;
        waiting.push({ value: item, path: [...path, namesIn(field)], called: [...called, ...own], of: its });
      }
    } else {
      const { currency, unit, sign } = of as { readonly [key: string]: JsonValue };
      const beside = Object.entries({ currency, unit, sign }).filter(([, one]) => one !== undefined);
      const field = path.at(-1) ?? "";
      const keys = keysOf({ ...(Object.fromEntries(beside) as object), [field.replace(/ /gu, "_")]: at } as JsonValue);
      cells.push({ path, value: at as Cell["value"], keys, called });
    }
  }
  return cells;
}

/** One field with its words by their stems. */
export type ReadCell = {
  readonly path: ReadonlySet<string>;
  /** Of these, those of its own name, but such as "is" and "by": what is so where it holds `true`. */
  readonly own: readonly string[];
  /** The words of its text in their order, none where it turns or denies something. */
  readonly words: readonly string[];
  readonly isTrue: boolean;
  /** It holds a text or a number, and neither `true` nor `false`. */
  readonly isGiven: boolean;
  readonly keys: ReadonlySet<string>;
  readonly called: readonly { readonly by: string; readonly stem: string }[];
};

export function readCells(cells: readonly Cell[], lists: WordLists): readonly ReadCell[] {
  const known = new Map<string, readonly string[]>();
  const namesOf = (path: string): string[] => wordsOf(plainly(path)).map(({ word }) => lists.grammar.stem(word));
  const { be, has, places, stem } = lists.grammar;
  const ownOf = (name: string): string[] =>
    wordsOf(plainly(name)).flatMap(({ word }) => (be.has(word) || has.has(word) || places.has(word) ? [] : stem(word)));
  const stemsOf = (text: string): readonly string[] => {
    const read = known.get(text) ?? wordsIn(text, lists);
    known.set(text, read);
    return read;
  };
  return cells.map(({ path, value, keys, called }) => ({
    path: new Set(path.flatMap(namesOf)),
    own: ownOf(path.at(-1) ?? ""),
    words: typeof value === "string" && value.length <= LABEL_LENGTH ? stemsOf(value) : [],
    isTrue: value === true,
    isGiven: typeof value !== "boolean",
    keys,
    called: called.flatMap(({ by, text }) => stemsOf(text).map((stem) => ({ by, stem }))),
  }));
}
function wordsIn(text: string, lists: WordLists): readonly string[] {
  const { tokens, turns } = parsed(formed(text).text, lists);
  if (turns.size > 0 || tokens.some(({ is }) => is === "denies")) return [];
  return [...tokens]
    .filter(({ word }) => !lists.grammar.places.has(word))
    .sort((a, b) => a.run - b.run)
    .map(({ stem }) => stem);
}

/** Which of a thing's own words lead to it: "since the notice" of what it is from. */
const LEADS_TO: ReadonlyMap<string, ReadonlySet<string>> = new Map([["from", new Set(["from", "since", "after"])]]);

/** Whether the word at a place is of what a field's thing is called, the words before it taken with it. */
const isOf = (cell: ReadCell, words: readonly Token[], n: number): boolean =>
  cell.called.some((one, at) => {
    const { stem = "", by = "", under = false } = words[n] ?? {};
    if (one.stem !== stem) return false;
    const last = cell.called[at - 1];
    if (last?.by === one.by && last.stem === words[n - 1]?.stem && isOf(cell, words, n - 1)) return true;
    if (one.by === "") return true;
    return (
      LEADS_TO.get(one.by)?.has(by) ?? (one.by === by || (one.by === "of" && under) || (one.by !== "of" && by === "in"))
    );
  });

/** Whether the fields of a thing say what these words say: each figure or date is of the field that the words with it
 *  name, and of no other that they fit as well; and what is no figure is the text of the one field they name. */
export function told(tokens: readonly Token[], cells: readonly ReadCell[], lists: WordLists): boolean {
  const { places, measures, units, isPast } = lists.grammar;
  if (cells.length === 0 || tokens.some(({ is, narrowed }) => is === "denies" || (is === "number" && narrowed !== "")))
    return false;
  const isNamed = (stem: string): boolean => cells.some(({ path }) => path.has(stem));
  const hasFigure = tokens.some(({ number }) => number?.is === "figure");
  const words = tokens.filter(
    ({ is, word, stem }) => is === "word" && !places.has(word) && !(hasFigure && measures.has(word) && !isNamed(stem)),
  );
  const numbers = tokens.filter(({ is }) => is === "number");
  if (numbers.length === 0) {
    // `approved` or `notApproved` that holds `true`, and `signed` with its date.
    const isSo = ({ own, isTrue, keys }: ReadCell): boolean =>
      (isTrue || [...keys].some((key) => key.startsWith("d:"))) &&
      own.length > 0 &&
      own.every((stem) => words.some((one) => one.stem === stem));
    if (words.length <= 1) {
      // "The budget" only names a field; "it was approved" and "it is final" tell what the field has to hold.
      const tells = ({ word, copula }: Token): boolean => copula || isPast(word);
      return words.every((one) =>
        cells.some(
          (cell) =>
            cell.words.includes(one.stem) ||
            (isSo(cell) && cell.own.includes(one.stem)) ||
            (cell.isGiven && !tells(one) && cell.path.has(one.stem)),
        ),
      );
    }
    return cells.some((cell) => {
      const own = words.filter((one, n) => !cell.path.has(one.stem) && !isOf(cell, words, n));
      if (own.length === 0 && cell.isTrue) return isSo(cell);
      const said = words.filter(({ stem }) => cell.words.includes(stem));
      if (said.length === 0 || own.some(({ stem }) => !cell.words.includes(stem))) return false;
      let from = -1;
      return said.every(({ stem }) => {
        from = cell.words.indexOf(stem, from + 1);
        return from !== -1;
      });
    });
  }
  // Words stand with the figure in their own part, or with the next, or the one before, where theirs has none.
  const chunks = [...new Set(numbers.map(({ chunk }) => chunk))].sort((a, b) => a - b);
  const last = chunks.at(-1) ?? 0;
  const withChunk = (chunk: number): number => chunks.find((one) => one >= chunk) ?? last;
  const generic = new Set([...measures, ...units].map(lists.grammar.stem));
  let before: readonly Token[] = [];
  for (const chunk of chunks) {
    const own = words.filter((one) => withChunk(one.chunk) === chunk);
    const its = own.length > 0 ? own : before;
    before = its;
    for (const number of numbers.filter((one) => one.chunk === chunk)) {
      const fits = cells.filter((cell) => its.every((one, n) => cell.path.has(one.stem) || isOf(cell, its, n)));
      const kind = kindOf(number.stem);
      const alike = fits.filter(({ keys }) => [...keys].some((key) => kindOf(key) === kind));
      const has = ({ keys }: ReadCell): boolean =>
        number.number?.is === "figure" ? number.number.keys.every((key) => keys.has(key)) : keys.has(number.stem);
      // "The payment" of an amount and a tax is the amount: a field that is named otherwise is told of by its name.
      const isUnsaid = (stem: string): boolean =>
        !generic.has(stem) && !its.some((one) => one.stem === stem) && !alike.every(({ path }) => path.has(stem));
      const plain = alike.filter(({ path }) => ![...path].some(isUnsaid));
      const told = plain.length > 0 ? plain : alike;
      if (told.length === 0 || !told.every(has)) return false;
    }
  }
  return true;
}
/** What two figures or dates are both of, by their unit: "9000|USD", "d:2019-04-01". */
const kindOf = (key: string): string => (/^[a-z?]:/u.test(key) ? key.slice(0, 2) : (key.split("|")[1] ?? ""));
