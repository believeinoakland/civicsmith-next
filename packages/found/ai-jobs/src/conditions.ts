// The conditions by which a recipe keeps rows: what an AI gave is read, each is held against a cell, and a row is kept, left or
// neither. Within an exchange a condition stands in the words of the form that an AI is told ("less than", "A"), since an AI is
// shown its own answer by it; only a result has the program's names and places (`placed`).

import { type FormRepair, inLine, type JsonValue, type OwnRead } from "@civicsmith/found-ai-exchange";
import { compareDecimals, type Decimal } from "@civicsmith/found-calc";
import type { ResultLimit, RowCondition } from "../contract.ts";
import type { ColumnFacts } from "./columns.ts";
import { type Cell, type Row, tableOf } from "./table.ts";

/** The tests as an AI is told of them, each with its name in a result. */
const TESTS = {
  is: "is",
  "is not": "is_not",
  "is one of": "one_of",
  "less than": "less",
  "at most": "at_most",
  "more than": "more",
  "at least": "at_least",
  between: "between",
  "is empty": "is_empty",
  "isn't empty": "is_filled",
  read: "read",
} as const;
export type Test = keyof typeof TESTS;
const isTest = (one: string): one is Test => Object.hasOwn(TESTS, one);
/** A test by its name in a result. */
const testNamed = (name: RowCondition["test"]): Test | null =>
  Object.keys(TESTS)
    .filter(isTest)
    .find((one) => TESTS[one] === name) ?? null;
type SizeTest = "less than" | "at most" | "more than" | "at least" | "between";
/** One condition, put right: a column by its letter; a value of one text, a list of them, or none, as its test asks. A day is
 *  YYYY-MM-DD, a number has no sign but its minus and its point, and a word is the cell's own where a cell has it. */
export type Condition = {
  readonly column: string;
  readonly test: Test;
  readonly value: string | readonly string[] | null;
};
/** A limit on a sum or a count itself. */
export type Limit = { readonly test: SizeTest | "is"; readonly value: string | readonly string[] };
/** What an `own` shape of the exchange reads, with the type of its value. Given such a value again, it is the same, unrepaired. */
export type Read<Value extends JsonValue> = Omit<OwnRead, "value"> & { readonly value: Value | null };

/** More conditions in one answer are none, nor is a longer text of what to look for. */
const MOST_CONDITIONS = 40;
const LONGEST_SOUGHT = 600;
/** The longest line of an answer, and what is shown of one that goes back. */
export const LONGEST_WORDS = 300;

/** Other ways to write a test, in small letters and with one space between words. */
const SAID: { readonly [said: string]: Test } = {
  ...{ "=": "is", "==": "is", equals: "is", "equal to": "is", "is equal to": "is" },
  ...{ "!=": "is not", "<>": "is not", "≠": "is not", "isn't": "is not", "not equal to": "is not" },
  ...{ "one of": "is one of", in: "is one of", "is in": "is one of" },
  ...{ "<": "less than", less: "less than", "is less than": "less than" },
  ...{ "<=": "at most", "≤": "at most", "is at most": "at most" },
  ...{ ">": "more than", more: "more than", "greater than": "more than", "is more than": "more than" },
  ...{ ">=": "at least", "≥": "at least", "is at least": "at least", "is between": "between" },
  ...{ empty: "is empty", "is not empty": "isn't empty", "not empty": "isn't empty" },
};
const testOf = (said: string): Test | null => {
  const own = inLine(said)
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[\s_-]+/g, " ");
  return isTest(own) ? own : Object.hasOwn(SAID, own) ? (SAID[own] ?? null) : null;
};

type Fields = { readonly [name: string]: JsonValue };
const isList = (value: JsonValue): value is readonly JsonValue[] => Array.isArray(value);
export const isFields = (value: JsonValue): value is Fields =>
  typeof value === "object" && value !== null && !isList(value);
export const isNone = (value: JsonValue): boolean =>
  value === null || (typeof value === "string" && /^(?:|none|null)$/i.test(value.trim()));
/** What an AI gave, as it is told it again, or the beginning of what is long. */
function written(given: JsonValue): string {
  const signs = [...JSON.stringify(given)];
  return signs.length > LONGEST_WORDS ? `${signs.slice(0, LONGEST_WORDS - 1).join("")}…` : signs.join("");
}
export const notOffered = (given: JsonValue): Read<never> => ({
  ...{ value: null, repairs: [], findings: [{ code: "not_offered", words: written(given) }] },
});
const read = <Value extends JsonValue>(value: Value, ...repairs: readonly FormRepair[]): Read<Value> => ({
  ...{ value, repairs, findings: [] },
});
/** The names by which a field says of itself that it is a remark or a reason. One named "description" or "meaning" isn't among
 *  them: it may say what to look for. */
const REMARK = /^(?:why|because|reasons?|reasoning|rationale|explanations?|notes?|remarks?|comments?)$/;
/** `own`: a field's name in small letters, without spaces. */
export const isRemark = (own: string): boolean => REMARK.test(own);
/** Whether a field that nobody asked for changes nothing: one without a value, a remark in words, or a "not" that says "false". */
function changesNothing(name: string, value: JsonValue): boolean {
  const own = name.toLowerCase().replace(/[\s_-]+/g, "");
  if (own === "not") return value === false || (typeof value === "string" && value.trim().toLowerCase() === "false");
  return value === null || (isRemark(own) && typeof value === "string");
}
/** The fields of a condition or a limit by their names, each given once. What changes nothing beside them is dropped. Any other
 *  field with a value may turn them round, as "not": "true" does, or be one of them misspelled: then there are none. */
// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
function fieldsIn(
  given: Fields,
  names: readonly string[],
  repairs: FormRepair[],
): ReadonlyMap<string, JsonValue> | null {
  const found = new Map<string, JsonValue>();
  for (const [name, value] of Object.entries(given)) {
    const own = names.find((one) => one === name.toLowerCase().trim());
    if (own === undefined) {
      if (!changesNothing(name, value)) return null;
      repairs.push("field_dropped");
    } else if (found.has(own)) return null;
    else {
      if (own !== name) repairs.push("spelling");
      found.set(own, value);
    }
  }
  return found;
}

/** A value as the cells of its column are read, with its number where it is one. */
type Value = { readonly text: string; readonly is: "day" | "number" | "word"; readonly amount: Decimal | null };
const dayOf = (day: string): Value => ({ text: day, is: "day", amount: null });
const wordOf = (text: string): Value => ({ text, is: "word", amount: null });
/** A text read as a cell is, so that one place says what a number and a day are. */
const asCell = (text: string): Cell => tableOf([""], [[text]]).cellOf("r01", "A");
const numberOf = (text: string, amount: Decimal): Value => ({ text: text.replace(/[$,]/g, ""), is: "number", amount });
/** "0012" is no other way to write 12: it may be an account. */
const hasZeroFirst = (text: string): boolean => /^-?\$?0\d/.test(text);
/** So many digits a JSON number keeps as they were written. */
const MOST_DIGITS = 15;
/** The one text that a value is, or `null`. */
function textOf(given: JsonValue): string | null {
  if (typeof given === "string") return inLine(given) === "" ? null : given;
  if (typeof given === "boolean") return String(given);
  return typeof given === "number" && String(given).replace(/\D/g, "").length <= MOST_DIGITS ? String(given) : null;
}
/** A number or a day. */
function sizeOf(text: string): Value | null {
  const { day, amount, text: seen } = asCell(text);
  return day !== null ? dayOf(day) : amount !== null ? numberOf(seen, amount) : null;
}
const spelled = (text: string): string => text.normalize("NFC").toLowerCase().replace(/\s/g, "");

/** What is known of a column for reading and testing its conditions. */
class Column {
  readonly facts: ColumnFacts;
  private readonly texts: ReadonlyMap<string, Cell>;
  private readonly spellings = new Map<string, string | null>();
  /** Whether a cell is one or may be one, in a form that isn't read. */
  private readonly mayBe: { readonly day: boolean; readonly number: boolean };
  /** Whether nothing tells which number of "5/6/2041" is the month here. */
  private readonly hasOpenMonths: boolean;
  constructor(facts: ColumnFacts) {
    const { different } = facts;
    this.facts = facts;
    this.texts = new Map(different.map((cell) => [cell.text, cell] as const));
    for (const { text } of different)
      this.spellings.set(spelled(text), this.spellings.has(spelled(text)) ? null : text);
    this.mayBe = { day: different.some(({ isNo }) => !isNo.day), number: different.some(({ isNo }) => !isNo.number) };
    this.hasOpenMonths = different.some(({ text, day }) => day === null && /^\d+\/\d+\/\d{4}$/.test(text));
  }
  /** A day or a number where a cell may be one, and else a word. `null`: a day of which nobody can tell the month. */
  valueOf(text: string): Value | null {
    const { text: seen, day, amount } = asCell(text);
    const own = this.texts.get(seen);
    // As a cell is written goes before any other reading.
    if (own !== undefined && own.day === null && own.amount === null) return wordOf(seen);
    if (day !== null && seen.includes("/") && this.hasOpenMonths) return null;
    if (day !== null && this.mayBe.day) return dayOf(day);
    if (amount !== null && this.mayBe.number && !hasZeroFirst(seen)) return numberOf(seen, amount);
    const alike = own === undefined ? (this.spellings.get(spelled(seen)) ?? null) : null;
    return alike === null ? wordOf(seen) : this.valueOf(alike);
  }
  sizeOf(text: string): Value | null {
    return text.includes("/") && this.hasOpenMonths ? null : sizeOf(text);
  }
  has = (text: string): boolean => this.texts.has(text);
  /** Whether cells stand here, and surely none of them is such a value. */
  hasNo = (is: "day" | "number"): boolean => this.texts.size > 0 && !this.mayBe[is];
  /** Whether nothing stands here but numbers and days, in which there is nothing to read. */
  isFiguresAlone = (): boolean =>
    this.texts.size > 0 && [...this.texts.values()].every(({ day, amount }) => day !== null || amount !== null);
}

const SIZES: { readonly [T in SizeTest | "is"]: (sides: readonly number[]) => boolean } = {
  is: ([side]) => side === 0,
  "less than": ([side = 0]) => side < 0,
  "at most": ([side = 1]) => side <= 0,
  "more than": ([side = 0]) => side > 0,
  "at least": ([side = -1]) => side >= 0,
  between: ([low = -1, high = 1]) => low >= 0 && high <= 0,
};
const isSize = (test: Test): test is SizeTest => test !== "is" && Object.hasOwn(SIZES, test);
export const listed = (value: Condition["value"]): readonly string[] =>
  value === null ? [] : typeof value === "string" ? [value] : value;
/** The value of a condition or a limit, from a list of its texts. */
const valueFrom = (test: Test, values: readonly string[]): string | readonly string[] =>
  test === "is one of" || test === "between" ? values : (values[0] ?? "");
/** On which side of a value a cell stands, or `null` where its form doesn't tell. */
function sideOf({ day, amount }: Pick<Cell, "day" | "amount">, one: Value): number | null {
  if (one.is === "day") return day === null ? null : day < one.text ? -1 : day > one.text ? 1 : 0;
  return amount === null || one.amount === null ? null : compareDecimals(amount, one.amount);
}
/** The values of a test of size, put right: `between` from the smaller to the larger. */
function sizesOf(test: Test, given: JsonValue, valueOf: (text: string) => Value | null, repairs: FormRepair[]) {
  const many = test === "between" ? 2 : 1;
  const list = isList(given) ? given : [given];
  const values = list.flatMap((one) => valueOf(textOf(one) ?? "") ?? []);
  const [first, last] = [values[0], values.at(-1)];
  if (first === undefined || last === undefined || list.length !== many || values.length < many) return null;
  if (first.is !== last.is) return null;
  if (isList(given) && many === 1) repairs.push("list_as_one");
  if (values.some(({ text }, at) => typeof list[at] === "string" && text !== list[at])) repairs.push("spelling");
  if (many === 1) return { values, value: first.text };
  const isTurned = (sideOf({ day: first.text, amount: first.amount }, last) ?? 0) > 0;
  if (isTurned) repairs.push("spelling");
  const ordered = isTurned ? [last, first] : [first, last];
  return { values: ordered, value: ordered.map(({ text }) => text) };
}

/** Which row is kept: `null` where that can't be told. `passed`: why a row isn't kept though it may belong there, with the first
 *  column on which that hangs. It is `unread` where a cell's form isn't read or nobody read its name, and `empty` where nothing
 *  but empty cells kept it out. */
export type RowKept = {
  readonly keeps: boolean | null;
  readonly passed: { readonly column: string; readonly why: "empty" | "unread" } | null;
};
/** What an AI said of a name that it was to read, or `null` where it said nothing usable. */
export type NameKept = (column: string, looksFor: string, name: string) => boolean | null;

type Met = { readonly keeps: boolean | null; readonly on: string | null };
const all = (some: readonly Met[]): Met => {
  const told = some.find(({ keeps }) => keeps === false) ?? some.find(({ keeps }) => keeps === null);
  return told ?? { keeps: true, on: some.find(({ on }) => on !== null)?.on ?? null };
};
const oneOf = (some: readonly Met[]): Met =>
  some.find(({ keeps }) => keeps === true) ?? some.find(({ keeps }) => keeps === null) ?? { keeps: false, on: null };

/** Reads and carries out the conditions on these columns. Each of its functions is pure. */
export class Conditions {
  private readonly columns: ReadonlyMap<string, Column>;
  private readonly letters: readonly string[];
  constructor(columns: readonly ColumnFacts[]) {
    this.columns = new Map(columns.map((one) => [one.letter, new Column(one)] as const));
    this.letters = columns.map(({ letter }) => letter);
  }

  private condition(given: JsonValue): Read<Condition> {
    const repairs: FormRepair[] = [];
    const fields = isFields(given) ? fieldsIn(given, ["column", "test", "value"], repairs) : null;
    const [letter, said, value = null] = [fields?.get("column"), fields?.get("test"), fields?.get("value")];
    if (typeof letter !== "string" || typeof said !== "string") return notOffered(given);
    const own = this.letters.find((one) => one === letter.trim().toUpperCase());
    const test = testOf(said);
    const column = this.columns.get(own ?? "");
    if (own === undefined || test === null || column === undefined) return notOffered(given);
    if (own !== letter || test !== said) repairs.push("spelling");
    const made = (put: Condition["value"]): Read<Condition> => read({ column: own, test, value: put }, ...repairs);
    /** One whose value, test and column don't go together: no sentence shows it otherwise. */
    const atFault = (one: Read<Condition>): Read<Condition> => ({
      ...one,
      findings: [{ code: "not_offered", words: written(one.value ?? given), at: [own], isFirm: true }],
    });
    if (test === "is empty" || test === "isn't empty") {
      if (!isNone(value) && !(isList(value) && value.length === 0)) return notOffered(given);
      if (value !== null) repairs.push("empty_read");
      return made(null);
    }
    if (isSize(test)) {
      const sizes = sizesOf(test, value, (text) => column.sizeOf(text), repairs);
      if (sizes === null) return atFault(notOffered(given));
      const one = made(sizes.value);
      return sizes.values.some(({ is }) => is !== "word" && column.hasNo(is)) ? atFault(one) : one;
    }
    const list = isList(value) ? value : [value];
    const texts = list.flatMap((one) => textOf(one) ?? []);
    const [first] = texts;
    if (first === undefined || texts.length < list.length) return notOffered(given);
    if (test === "is one of") {
      if (!isList(value)) repairs.push("one_as_list");
    } else {
      if (texts.length > 1) return notOffered(given);
      if (isList(value)) repairs.push("list_as_one");
    }
    if (test === "read") {
      if (typeof list[0] !== "string" || [...first].length > LONGEST_SOUGHT) return notOffered(given);
      const looksFor = inLine(first);
      if (looksFor !== first) repairs.push("spelling");
      return column.isFiguresAlone() ? atFault(made(looksFor)) : made(looksFor);
    }
    const values = texts.flatMap((one) => column.valueOf(one) ?? []);
    if (values.length < texts.length) return notOffered(given);
    if (values.some(({ text }, at) => text !== texts[at])) repairs.push("spelling");
    const one = made(test === "is one of" ? values.map(({ text }) => text) : (values[0]?.text ?? null));
    // Where every word was shown, that there is none such is an answer.
    const absent = column.facts.isAllShown ? [] : values.filter(({ text, is }) => is === "word" && !column.has(text));
    return {
      ...one,
      findings: [...new Set(absent.map(({ text }) => text))].map((words) => ({
        ...{ code: "figure_not_read", words, at: [own] },
      })),
    };
  }
  /** Several of them, or none where one of them can't be read: then only what is wrong with those is told. */
  private list(given: readonly JsonValue[]): Read<readonly Condition[]> {
    const some = given.map((one) => this.condition(one));
    const values = some.flatMap(({ value }) => value ?? []);
    const isWhole = values.length === some.length;
    return {
      value: isWhole ? values : null,
      repairs: some.flatMap(({ repairs }) => repairs),
      findings: (isWhole ? some : some.filter(({ value }) => value === null)).flatMap(({ findings }) => findings),
    };
  }

  /** The conditions that every kept row meets. */
  // canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
  readonly always = (given: JsonValue): Read<readonly Condition[]> => {
    if (isNone(given)) return read([], "empty_read");
    const list = isList(given) ? given : [given];
    const [inner] = list;
    if (isList(given) && list.length === 1 && inner !== undefined && isList(inner))
      return inner.length === 0 ? read([], "empty_read") : this.listed(given, inner, "list_as_one");
    return isList(given) ? this.listed(given, list) : this.listed(given, list, "one_as_list");
  };
  private listed(
    given: JsonValue,
    list: readonly JsonValue[],
    ...repairs: readonly FormRepair[]
  ): Read<readonly Condition[]> {
    if (list.length > MOST_CONDITIONS) return notOffered(given);
    const { repairs: own, ...some } = this.list(list);
    return { ...some, repairs: [...repairs, ...own] };
  }
  /** Groups of conditions, of which a kept row meets one whole. Of a flat list nobody can tell whether it is one group. */
  // canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
  readonly any = (given: JsonValue): Read<readonly (readonly Condition[])[]> => {
    if (isNone(given)) return read([], "empty_read");
    const list = isList(given) ? given : [given];
    if (list.length === 0) return read([]);
    if (list.every((one) => isList(one) && one.length === 0)) return read([], "empty_read");
    const groups = list.map((one) => (isList(one) ? one : [one]));
    const many = groups.reduce((sum, { length }) => sum + length, 0);
    if (many > MOST_CONDITIONS || groups.some(({ length }) => length === 0)) return notOffered(given);
    const made = groups.map((one) => this.list(one));
    const values = made.flatMap(({ value }) => (value === null ? [] : [value]));
    const findings = made.flatMap((one) => one.findings);
    const repairs = made.flatMap((one) => one.repairs);
    if (values.length < made.length)
      return { value: null, repairs, findings: made.flatMap((one) => (one.value === null ? one.findings : [])) };
    if (list.length > 1 && !list.some(isList)) {
      const ways = [JSON.stringify(values), JSON.stringify([values.flat()])] as const;
      return { value: null, repairs, findings: [{ code: "unclear", ways }] };
    }
    return { value: values, repairs: list.every(isList) ? repairs : ["one_as_list", ...repairs], findings };
  };

  /** Whether a cell meets a condition, `null` where that can't be told. An empty one meets "is empty" alone. */
  private tested(condition: Condition, names: NameKept): (cell: Cell) => boolean | null {
    const { column: letter, test, value } = condition;
    const column = this.columns.get(letter);
    if (test === "is empty") return ({ text }) => text === "";
    if (test === "isn't empty") return ({ text }) => text !== "";
    if (test === "read") return ({ text }) => text !== "" && names(letter, String(value), text);
    if (isSize(test)) {
      const values = listed(value).flatMap((one) => sizeOf(one) ?? []);
      return (cell) => {
        if (cell.text === "") return false;
        const sides = values.flatMap((one) => sideOf(cell, one) ?? []);
        return sides.length < values.length ? null : SIZES[test](sides);
      };
    }
    const values = listed(value).flatMap((one) => column?.valueOf(one) ?? []);
    const isSame = (cell: Cell, one: Value): boolean | null => {
      if (cell.text === one.text) return true;
      if (one.is === "word" || (one.is === "number" && hasZeroFirst(cell.text)) || cell.isNo[one.is]) return false;
      const side = sideOf(cell, one);
      return side === null ? null : side === 0;
    };
    return (cell) => {
      if (cell.text === "") return false;
      const same = values.map((one) => isSame(cell, one));
      const met = same.includes(true) ? true : same.includes(null) ? null : false;
      return test === "is not" && met !== null ? !met : met;
    };
  }
  /** Goes through the rows by all of `always` and, where there is any, one whole group of `any`. */
  // canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
  keeper(
    always: readonly Condition[],
    any: readonly (readonly Condition[])[],
    names: NameKept = () => null,
  ): (row: Row) => RowKept {
    const ready = (some: readonly Condition[]) =>
      some.map((one) => ({
        ...{ column: one.column, at: this.letters.indexOf(one.column), meets: this.tested(one, names) },
        isOfFilled: one.test !== "is empty" && one.test !== "isn't empty",
        isRead: one.test === "read",
      }));
    const [every, groups] = [ready(always), any.map(ready)];
    return ({ cells }) => {
      /** `isOpen`: as if an empty cell met every test but those that ask whether it is empty. Then so does a name that nobody
       *  read, since the row was left out without it. */
      const held = (isOpen: boolean): Met => {
        const met = (some: ReturnType<typeof ready>): Met =>
          all(
            some.map(({ column, at, meets, isOfFilled, isRead }) => {
              const cell = cells[at];
              if (cell === undefined) return { keeps: false, on: null };
              if (isOpen && isOfFilled && cell.text === "") return { keeps: true, on: column };
              const keeps = meets(cell);
              if (isOpen && isRead && keeps === null) return { keeps: true, on: null };
              return { keeps, on: keeps === null ? column : null };
            }),
          );
        return all([met(every), ...(groups.length === 0 ? [] : [oneOf(groups.map(met))])]);
      };
      const { keeps, on } = held(false);
      if (keeps === true) return { keeps, passed: null };
      if (keeps === null) return { keeps, passed: on === null ? null : { column: on, why: "unread" } };
      const open = held(true);
      const isEmpty = open.keeps === true && open.on !== null;
      return { keeps, passed: isEmpty ? { column: open.on, why: "empty" } : null };
    };
  }

  /** The words of these conditions that no cell of their column has, each once. They are the AI's own. */
  absent(conditions: readonly Condition[]): readonly { readonly column: string; readonly words: string }[] {
    const found = new Map<string, { readonly column: string; readonly words: string }>();
    for (const { column, test, value } of conditions) {
      if (test !== "is" && test !== "is not" && test !== "is one of") continue;
      for (const words of listed(value))
        if (this.isAbsent(column, words)) found.set(JSON.stringify([column, words]), { column, words });
    }
    return [...found.values()];
  }
  private isAbsent(letter: string, words: string): boolean {
    const column = this.columns.get(letter);
    return column?.valueOf(words)?.is === "word" && !column.has(words);
  }
  /** A condition as a result has it. */
  placed({ column: letter, test, value }: Condition): RowCondition {
    const column = this.letters.indexOf(letter);
    if (test === "is empty") return { column, test: "is_empty" };
    if (test === "isn't empty") return { column, test: "is_filled" };
    if (test === "read") return { column, test, looksFor: { byAi: String(value) } };
    const values = listed(value);
    return {
      ...{ column, test: TESTS[test] },
      values: isSize(test) ? values : values.map((one) => (this.isAbsent(letter, one) ? { byAi: one } : one)),
    };
  }
  /** What `placed` was given, out of a result. */
  taken(placed: RowCondition): Condition {
    const [column, test] = [this.letters[placed.column], testNamed(placed.test)];
    if (column === undefined || test === null) throw new Error("a condition is on a column that the table hasn't");
    if (placed.test === "read") return { column, test, value: placed.looksFor.byAi };
    if (!("values" in placed)) return { column, test, value: null };
    const values = placed.values.map((one) => (typeof one === "string" ? one : one.byAi));
    return { column, test, value: valueFrom(test, values) };
  }
}

/** A limit on what was worked out. `"none"` where there is none. */
export const limitOf = (given: JsonValue): Read<Limit | "none"> => {
  if (isNone(given)) return read("none");
  const repairs: FormRepair[] = [];
  const fields = isFields(given) ? fieldsIn(given, ["test", "value"], repairs) : null;
  const [said, value = null] = [fields?.get("test"), fields?.get("value")];
  const test = typeof said === "string" ? testOf(said) : null;
  if (test === null || !(test === "is" || isSize(test))) return notOffered(given);
  const sizes = sizesOf(test, value, sizeOf, repairs);
  if (sizes === null || sizes.values.some(({ is }) => is !== "number")) return notOffered(given);
  return read({ test, value: sizes.value }, ...(test === said ? [] : (["spelling"] as const)), ...repairs);
};
export const isWithin = ({ test, value }: Limit, amount: Decimal): boolean =>
  SIZES[test](
    listed(value)
      .flatMap((text) => sizeOf(text) ?? [])
      .flatMap((one) => sideOf({ day: null, amount }, one) ?? []),
  );
export const placedLimit = ({ test, value }: Limit): ResultLimit => ({ test: TESTS[test], values: listed(value) });
/** What `placedLimit` was given, out of a result. */
export function limitTaken({ test: name, values }: ResultLimit): Limit {
  const test = testNamed(name);
  if (test === null || !(test === "is" || isSize(test))) throw new Error("a limit has a test that no limit has");
  return { test, value: valueFrom(test, values) };
}

/** How many are given at most, or `"none"`. */
export const mostOf = (given: JsonValue): Read<number | "none"> => {
  if (isNone(given)) return read("none");
  const many = typeof given === "string" && /^ *\d{1,9} *$/.test(given) ? Number(given) : given;
  if (typeof many !== "number" || !Number.isSafeInteger(many) || many < 1) return notOffered(given);
  return many === given ? read(many) : read(many, "spelling");
};
