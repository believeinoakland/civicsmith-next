// The fields of a thing that the record holds, each read as what it says of the thing: "The budget is $9,000" stands
// where the field `budget` has that figure, and nowhere else. A field's name says what its own value is, and a label
// beside it, or above it, what the whole is of.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import { isAmong, keysOf } from "./figures.ts";
import { formed, plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import { parsed, type Token } from "./parsed.ts";
import type { Beside } from "./sources.ts";

/** One value of a thing, with the names of the fields it stands under, and its own currency or unit. */
export type Cell = {
  readonly path: readonly string[];
  readonly value: string | number | boolean;
  /** The figures, dates and numbers that it gives. */
  readonly keys: ReadonlySet<string>;
  /** What the thing it is of is called: its label, and what its own words such as "from" and "of" lead to. */
  readonly called: readonly { readonly by: string; readonly text: string }[];
  /** What its thing says beside it and may take it back, without which it isn't told. */
  readonly unless: readonly Beside[];
};

/** Fields whose text says what the thing is, and those whose name is the very word that leads to it. */
const NAMING = /^(?:label|name|title|heading|citation|what|about|subject|kind|description|measure)$/u;
const LEADING = /^(?:from|to|of|for|by|with|in|at|on)$/u;
/** How long a text of the record may be and still name something and not tell of it. */
const LABEL_LENGTH = 60;

const namesIn = (field: string): string => field.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/_/gu, " ");

/** Whether a value is a thing of its own, and no part of the one that it stands in: how that stands is nothing of it. */
export const startsAnew = (its: { readonly [key: string]: JsonValue }): boolean => typeof its["id"] === "string";
/** Every field of a thing that has a value, but where the thing only supposes what is in it, each with what the thing
 *  has beside it (`besides`). */
export function cellsOf(
  value: JsonValue,
  supposes: (field: string, its: { readonly [key: string]: JsonValue }) => boolean,
  besides: (field: string, its: { readonly [key: string]: JsonValue }) => readonly Beside[],
) {
  const cells: Cell[] = [];
  const waiting: {
    value: JsonValue;
    path: readonly string[];
    called: Cell["called"];
    of: object;
    unless: Cell["unless"];
  }[] = [{ value, path: [], called: [], of: {}, unless: [] }];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { value: at, path, called, of, unless } = next;
    if (at === null) continue;
    if (Array.isArray(at)) for (const item of at) waiting.push({ value: item as JsonValue, path, called, of, unless });
    else if (typeof at === "object") {
      const its = at as { readonly [key: string]: JsonValue };
      const beside = startsAnew(its) ? [] : unless;
      const own = Object.entries(its).flatMap(([field, text]) => {
        const by = LEADING.test(field) ? field : "";
        const isName = by !== "" || NAMING.test(field);
        return isName && typeof text === "string" && text.length <= LABEL_LENGTH ? [{ by, text }] : [];
      });
      for (const [field, item] of Object.entries(its)) {
        if (supposes(field, its)) continue;
        waiting.push({
          value: item,
          path: [...path, namesIn(field)],
          called: [...called, ...own],
          of: its,
          unless: [...beside, ...besides(field, its)],
        });
      }
    } else {
      const { currency, unit, sign } = of as { readonly [key: string]: JsonValue };
      const beside = Object.entries({ currency, unit, sign }).filter(([, one]) => one !== undefined);
      const field = path.at(-1) ?? "";
      const keys = keysOf({ ...(Object.fromEntries(beside) as object), [field.replace(/ /gu, "_")]: at } as JsonValue);
      cells.push({ path, value: at as Cell["value"], keys, called, unless });
    }
  }
  return cells;
}

/** One field with its words by their stems. */
export type ReadCell = {
  readonly path: ReadonlySet<string>;
  /** Of these, those of its own name, but such as "is" and "by": what is so where it holds `true`. */
  readonly own: readonly string[];
  /** Words of the names it stands under by which its value is not yet, no longer or not quite so. */
  readonly unsettled: readonly string[];
  /** The word in its own name that its value stands behind: "by" of `paidBy`. */
  readonly by: string;
  /** Its own name tells of something done, so that nobody knows who did it to whom without such a word: `sued`. */
  readonly isDone: boolean;
  /** The words of its text in their order, none where it turns or denies something. */
  readonly words: readonly string[];
  readonly isTrue: boolean;
  /** It holds a text or a number, and neither `true` nor `false`. */
  readonly isGiven: boolean;
  readonly keys: ReadonlySet<string>;
  readonly called: readonly Called[];
};
/** A word of what a thing is called: the field it is from, the word before it there ("to" of "paid to Acme"), and all
 *  the words it stands with. */
type Called = {
  readonly by: string;
  readonly stem: string;
  readonly after: string;
  readonly all: readonly string[];
};

export function readCells(cells: readonly Cell[], lists: WordLists): readonly ReadCell[] {
  const known = new Map<string, readonly string[]>();
  const namesOf = (path: string): string[] => wordsOf(plainly(path)).map(({ word }) => lists.grammar.stem(word));
  const { be, has, places, stem } = lists.grammar;
  const { by: doneBy, of } = lists.grammar;
  const leadsTo = (word: string): boolean => places.has(word) || doneBy.has(word) || of.has(word);
  const ownOf = (name: string): string[] =>
    wordsOf(plainly(name)).flatMap(({ word }) => (be.has(word) || has.has(word) || leadsTo(word) ? [] : word));
  const callsIt = (by: string, text: string): readonly Called[] => {
    const stems = stemsOf(text);
    const said = wordsOf(plainly(text)).map(({ word }) => word);
    return stems.map((one) => {
      const at = said.findIndex((word) => stem(word) === one);
      return { by, stem: one, after: said.slice(0, Math.max(at, 0)).findLast(leadsTo) ?? "", all: stems };
    });
  };
  const stemsOf = (text: string): readonly string[] => {
    const read = known.get(text) ?? wordsIn(text, lists);
    known.set(text, read);
    return read;
  };
  return cells.map(({ path, value, keys, called }) => ({
    path: new Set(path.flatMap(namesOf)),
    own: ownOf(path.at(-1) ?? "").map(stem),
    unsettled: path.flatMap((name) =>
      wordsOf(plainly(name)).flatMap(({ word }) => (lists.unsettled.has(word) ? stem(word) : [])),
    ),
    by: wordsOf(plainly(path.at(-1) ?? "")).find(({ word }, n) => n > 0 && leadsTo(word))?.word ?? "",
    isDone: ownOf(path.at(-1) ?? "").some(lists.grammar.isPast),
    words: typeof value === "string" && value.length <= LABEL_LENGTH ? stemsOf(value) : [],
    isTrue: value === true,
    isGiven: typeof value !== "boolean",
    keys,
    called: called.flatMap(({ by, text }) => callsIt(by, text)),
  }));
}
function wordsIn(text: string, lists: WordLists): readonly string[] {
  const { tokens, turns } = parsed(formed(text).text, lists);
  // "Pending" alone is how a thing stands, and turns no other word.
  if ((turns.size > 0 && tokens.length > 1) || tokens.some(({ is }) => is === "denies")) return [];
  // A text that says something of its own is judged as any sentence is (`Sources`), and names no thing.
  const said = wordsOf(plainly(text)).slice(1);
  if (said.some(({ word }) => lists.grammar.isFinite(word))) return [];
  return [...tokens]
    .filter(({ word }) => !lists.grammar.places.has(word))
    .sort((a, b) => a.run - b.run)
    .map(({ stem }) => stem);
}

/** Which of a thing's own words lead to it: "since the notice" of what it is from. */
const LEADS_TO: ReadonlyMap<string, ReadonlySet<string>> = new Map([["from", new Set(["from", "since", "after"])]]);

/** Whether a word stands to the verb of a sentence as one before it says: who did it before it, and to whom, from whom or
 *  for whom after it. "Paid by Acme" is no payment to Acme. */
function isTurnedAs(by: string, words: readonly Token[], n: number, { grammar }: WordLists): boolean {
  if (by === "") return true;
  const { by: said = "", owns = false } = words[n] ?? {};
  const isBy = grammar.by.has(by);
  const verb = words.findIndex(({ word }, k) => k !== n && grammar.isPast(word));
  if (verb === -1)
    return said === by || (said === "" && owns === isBy && (isBy || !grammar.leading.has(by) || by === "to"));
  return isBy ? n < verb && !owns : n > verb && !owns && (said === by || (said === "" && by === "to"));
}

/** Whether the word at a place is of what a field's thing is called, the words before it taken with it. */
const isOf = (
  cell: ReadCell,
  words: readonly Token[],
  n: number,
  lists: WordLists,
  counted: ReadonlySet<string>,
): boolean =>
  cell.called.some((one, at) => {
    const { stem = "", by = "", under = false } = words[n] ?? {};
    if (one.stem !== stem) return false;
    if ((lists.grammar.by.has(one.after) || TO_WHOM.has(one.after)) && !isTurnedAs(one.after, words, n, lists))
      return false;
    // Of "days since the notice" it is the days, and not the notice.
    const isLed =
      one.by === "" &&
      one.after !== "" &&
      !cell.called.some(
        ({ by, after, stem }) =>
          by === "" && after === "" && (counted.has(stem) || words.some((word) => word.stem === stem)),
      );
    if (isLed) return false;
    const last = cell.called[at - 1];
    if (last?.by === one.by && last.stem === words[n - 1]?.stem && isOf(cell, words, n - 1, lists, counted))
      return true;
    if (one.by === "") return true;
    return (
      LEADS_TO.get(one.by)?.has(by) ?? (one.by === by || (one.by === "of" && under) || (one.by !== "of" && by === "in"))
    );
  });
const TO_WHOM = new Set(["to", "from", "for"]);

/** Whether words say as much of a field as its name does: each word of its own name, but those that say nothing of what
 *  its value is of; and whatever there says that it is not so, or not yet: "planned", "refused", "last year". */
function namesIt(cell: ReadCell, words: readonly Token[], { grammar, plain }: WordLists): boolean {
  const said = (stem: string): boolean => words.some((one) => one.stem === stem);
  const isPlain = (stem: string): boolean =>
    [plain, grammar.measures, grammar.units].some((all) => [...all].some((word) => grammar.stem(word) === stem));
  return cell.unsettled.every(said) && cell.own.every((stem) => said(stem) || isPlain(stem));
}

/** Whether the fields of a thing say what these words say: each figure or date is of the field that the words with it
 *  name, and of no other that they fit as well; and what is no figure is the text of the one field they name. */
export function told(tokens: readonly Token[], cells: readonly ReadCell[], lists: WordLists): boolean {
  const { places, measures, units, isPast, standing } = lists.grammar;
  // "The tax was $400 before": of when it was so no field tells.
  const isOpen = tokens.some(
    ({ word }) => places.has(word) && lists.grammar.telling.has(word) && !tokens.some(({ by }) => by === word),
  );
  if (
    isOpen ||
    cells.length === 0 ||
    tokens.some(({ is, narrowed }) => is === "denies" || (is === "number" && narrowed !== ""))
  )
    return false;
  const isNamed = (stem: string): boolean => cells.some(({ path }) => path.has(stem));
  const hasFigure = tokens.some(({ number }) => number?.is === "figure");
  const words = tokens.filter(
    ({ is, word, stem }) =>
      is === "word" && !places.has(word) && !standing.has(word) && !(hasFigure && measures.has(word) && !isNamed(stem)),
  );
  const numbers = tokens.filter(({ is }) => is === "number");
  /** What the figures are counted in: "900 days" says "days" of a thing that is called so. */
  const counted = new Set(
    numbers.flatMap(({ number }) => number?.keys.map((key) => lists.grammar.stem(key.split("|")[1] ?? "")) ?? []),
  );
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
            (namesIt(cell, words, lists) && cell.by === "" && !cell.isDone && cell.words.includes(one.stem)) ||
            (isSo(cell) && cell.own.includes(one.stem)) ||
            (cell.isGiven && !tells(one) && cell.path.has(one.stem)),
        ),
      );
    }
    return cells.some((cell) => {
      if (!namesIt(cell, words, lists)) return false;
      const own = words.filter((one, n) => !cell.path.has(one.stem) && !isOf(cell, words, n, lists, counted));
      // Of a thing called "days since the notice" what is so is no more so of the notice.
      const isWhole = words.every(
        (one) =>
          cell.path.has(one.stem) ||
          cell.called.some(
            ({ stem, all }) => stem === one.stem && all.every((its) => words.some((w) => w.stem === its)),
          ),
      );
      if (own.length === 0 && cell.isTrue) return isWhole && isSo(cell);
      const said = words.filter(({ stem }) => cell.words.includes(stem));
      if (said.length === 0 || own.some(({ stem }) => !cell.words.includes(stem))) return false;
      if (cell.by === "" ? cell.isDone : !said.every((one) => isTurnedAs(cell.by, words, words.indexOf(one), lists)))
        return false;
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
      const fits = cells.filter(
        (cell) =>
          namesIt(cell, its, lists) &&
          its.every((one, n) => cell.path.has(one.stem) || isOf(cell, words, words.indexOf(one), lists, counted)),
      );
      const kind = kindOf(number.stem);
      const alike = fits.filter(({ keys }) => [...keys].some((key) => kindOf(key) === kind));
      const has = ({ keys }: ReadCell): boolean =>
        number.number?.is === "figure"
          ? number.number.keys.every((key) => keys.has(key))
          : number.number === null
            ? keys.has(number.stem)
            : isAmong(keys, number.number);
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
