// Working from a table. An AI is told what each column holds, and not the rows, and proposes the recipe by which the program
// answers a member's question; the program carries it out. Its words are those that were tried, to the letter
// (`ai-table-words.md`, items 1361, 1367 and 1370), and a change of one is a change of what was tested, and of `VERSION`. What
// no AI was asked with yet says so beside it.

import {
  type Element,
  type Finding,
  inLine,
  isFlaw,
  type Job,
  type JsonValue,
  type Shape,
  type Values,
} from "@civicsmith/found-ai-exchange";
import type { Came, Handed, Made, RecipePart, TableRecipe, TableRow, Take } from "../contract.ts";
import { asWritten } from "./as-written.ts";
import { daysOf, outOf, type Recipe, readyOf, sameOf } from "./carried-out.ts";
import { columnsSaid } from "./columns.ts";
import { LONGEST_WORDS, limitOf, mostOf, notOffered, placedLimit, type Read } from "./conditions.ts";
import { aiWords, Findings } from "./found.ts";
import { around, beyond, lengthOf } from "./laid.ts";
import { areAllRead, inMessages, jobOfNames, mostAboutNames, nameAt, namesKept, namesToRead } from "./names-to-read.ts";
import { type Answer, answersOf, besideOf, haveEnded, TEXT_IN_PARTS } from "./parts.ts";
import { sentencesOf } from "./sentences.ts";
import { tableOf } from "./table.ts";

const VERSION = "3";

/** What an AI is told that a recipe is made of. */
const PAGE = [
  "A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.",
  "can't: null where the table can answer the question. Where the question asks for something that no column tells, even if that is only one of its conditions, one short line on what that is; the recipe is then left empty, and nothing is worked out. What a heading's abbreviation or a cell's words commonly mean counts as told. Null stands too where the question is hard, where perhaps no row fits, and where the words in a column must be read to tell: for that there is the test \"read\" below.",
  'always: the conditions that every kept row meets, all of them. A condition is a column, a test and a value. "Neither this nor that" is two conditions "is not" here.',
  'any: only for conditions joined by "or": a list of groups, each a list of one or more conditions. A kept row meets all the conditions of at least one group, and those under always as well. So a condition that holds beside an "or" stands once, under always, and isn\'t repeated in the groups. An "or" inside one condition, as in "10 or more", or inside the one thing that a "read" looks for, as in "roads or bridges", makes no groups. Where no "or" joins conditions, the list is empty: [].',
  "With no condition at all, every row is kept. The rows are kept first, and only then is anything taken of them; so to be the first or the last is never a condition. The tests:",
  '"is" and "is not": the cell is, or isn\'t, this value. "is one of": the cell is one of a list of values. "less than", "at most", "more than", "at least": for numbers and days; for days, "less than" is earlier and "more than" is later. "between": from the first of two values to the second, both included; so a year is "between" its first day and its last. "is empty" and "isn\'t empty": whether the cell holds anything; they have no value. "read": where a row can only be kept by reading the column\'s values, and not all of them are shown; the value then tells what the thing looked for is, in a few words, with what belongs to it and what doesn\'t, and not how its name is spelled. Each different value of the column is then read.',
  'An empty cell meets "is empty" and no other test, "is not" included.',
  "group: the column whose equal cells put rows together, or \"none\" where the rows aren't put into groups. The group's own cell is given beside what is taken of it.",
  'take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the row with the earliest day in one column. "last": the row with the latest day in one column. Where several rows share that day, all of them are taken. "list": every row, as it stands. "names": each different name or word in one column, once, without the empty cells; group is then "none".',
  'of: for sum, the column that is added up; for first and last, the column of the day; for names, the column of the names; "none" for count and list.',
  'result: a limit on the sum or the count itself, once it is worked out, such as only the groups whose sum is more than an amount. It has a test and a value, for "between" two values. Where there is no such limit, null.',
  'sort: what the answer is put in order by: "result" for the sum or the count that was worked out, whether or not it has a limit, and not the column that was added up; or else a column; "none" where the question asks for no order.',
  'order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.',
  'most: how many are given at most, counted from the top once they are in order, such as 5 for "the five largest". Where several share the last place, all of them are given. Where all are to be given, null; so too for the one first or last itself, which take already tells.',
].join("\n");
const EXPLAINED = sentencesOf(PAGE, (number) => `F1.${number}`);

/** The parts of a recipe as an AI is told them, in the order in which they are asked, each with its name in a result. */
const PARTS = {
  ...{ "can't": "cant", always: "always", any: "any", group: "group", of: "of", take: "take" },
  ...{ result: "limit", sort: "sort", order: "order", most: "most" },
} as const satisfies { readonly [id: string]: RecipePart };
type Id = keyof typeof PARTS;
const IDS: readonly Id[] = ["can't", "always", "any", "group", "of", "take", "result", "sort", "order", "most"];
const isId = (id: string): id is Id => Object.hasOwn(PARTS, id);
const TAKES = ["sum", "count", "first", "last", "list", "names"] as const satisfies readonly Take[];
const ORDERS = ["up", "down", "none"] as const;
const oneOf = <const One extends string>(all: readonly One[], value: unknown): One | null =>
  all.find((one) => one === value) ?? null;

/** What the table is asked for. */
const asked = (many: number, member: string): string =>
  `T1 is a table of ${many} rows, of which you are shown the title and what each column holds, and not the rows. A member asks of it: "${member}" Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of. A column is given by its letter.`;

// What goes back where the program finds in the cells that a recipe can hardly be meant so. No AI was sent any of these four yet.
const TOO_MANY_GROUPS = (column: string): string =>
  `You gave "group": "${column}". Nearly every cell of column ${column} is different, so grouping by it puts no rows together. Give the column whose equal cells belong together, or "none". If the question does ask for each cell of ${column} by itself, give the same answer again.`;
const ONE_GROUP = (column: string, rows: number): string =>
  `You gave "group": "${column}". All ${rows} rows that the recipe keeps have the same cell in column ${column}, so grouping by it makes only one group. Give another column, or the same answer again if the question asks for that.`;
const NO_NUMBERS = (column: string): string =>
  `You gave "take": "sum" and "of": "${column}". The program reads no cell of column ${column} as a number, so nothing in it can be added up. Give another column.`;
const NO_DAYS = (column: string, take: string): string =>
  `You gave "take": "${take}" and "of": "${column}". The program reads no cell of column ${column} as a day, so no row is the first or the last by it. Give another column.`;
/** Of so many cells all have to differ for that, and of `MANY` nine in ten. */
const FEW = 4;
const MANY = 20;

/** The line on what no column tells, or `"none"` where the table can answer. */
function cantOf(given: JsonValue): Read<string> {
  const line = typeof given === "string" ? inLine(given) : given === null ? "" : null;
  if (line === null || [...line].length > LONGEST_WORDS) return notOffered(given);
  const isNone = /^(?:|none|null)$/i.test(line);
  return { value: isNone ? "none" : line, repairs: [], findings: [] };
}
/** Whether an answer has anything in it: for most parts it may be that there is none. */
const isGiven = (value: JsonValue | undefined): boolean =>
  value !== undefined && value !== "none" && !(Array.isArray(value) && value.length === 0);
const textOf = (values: Values, id: Id): string | undefined => {
  const value = values.get(id);
  return typeof value === "string" ? value : undefined;
};
/** Whether the first few mean nothing, since there is only one: a figure, or the first or last, which have a group each. */
const isIdle = (values: Values): boolean => {
  const [take, group, sort] = [textOf(values, "take"), textOf(values, "group"), textOf(values, "sort")];
  const isEnd = take === "first" || take === "last";
  return values.get("most") === 1 && (isEnd ? group === "none" || sort === "none" : isOneFigure(take, group));
};
const isOneFigure = (take?: string, group?: string): boolean =>
  (take === "sum" || take === "count") && group === "none";

/** What a part that was left out can only be by the parts beside it, or `null` where it can be more than one thing. */
// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
function leftOut(id: string, given: Values): JsonValue | null {
  const [cant, group, take] = [textOf(given, "can't"), textOf(given, "group"), textOf(given, "take")];
  const isMeasured = take === "sum" || take === "count";
  if (id === "can't") return take === undefined || take === "none" ? null : "none";
  if (isGiven(cant)) return id === "always" || id === "any" ? [] : "none";
  const isNone: { readonly [part: string]: boolean } = {
    group: take === "names",
    of: take === "count" || take === "list",
    result: group === "none" || (take !== undefined && take !== "none" && !isMeasured),
    sort: isOneFigure(take, group),
    order: given.get("sort") === "none",
    most:
      given.get("sort") === "none" || (group === "none" && take !== undefined && take !== "list" && take !== "names"),
  };
  return isNone[id] === true ? "none" : null;
}

export function tableRecipe(
  { rules, digest }: Handed,
  input: {
    readonly title: string;
    readonly headings: readonly string[];
    readonly rows: readonly TableRow[];
    readonly question: string;
  },
): Made<TableRecipe> {
  const handed = [input.title, input.question, ...input.headings, ...input.rows.flatMap(({ cells }) => cells)];
  const tooLarge =
    beyond("rows", input.rows.length) ??
    beyond("columns", input.headings.length) ??
    beyond("text", lengthOf(handed), TEXT_IN_PARTS);
  if (tooLarge !== null) return tooLarge;
  if (new Set(input.rows.map(({ id }) => id)).size < input.rows.length) throw new Error("two rows have one id");
  const [title, member] = [inLine(input.title), inLine(input.question)];
  if (member === "") throw new Error("there is no question");
  const table = tableOf(
    input.headings,
    input.rows.map(({ cells }) => cells),
  );
  const ready = readyOf(table);
  const { columns, conditions, sums } = ready;
  const letters = columns.map(({ letter }) => letter);

  const question = asked(ready.rows.length, member);
  const said = around(question, [
    `[F1] What a recipe is made of (id F1)\n${PAGE}`,
    `[T1] ${title === "" ? "" : `${title} `}(id T1)\n${columnsSaid(columns, sums.lines.size)}`,
  ]);
  const isTooLarge = beyond("text", said.length);
  if (isTooLarge !== null) return isTooLarge;

  const choice = (...of: readonly string[]): Shape => ({ is: "choice", of });
  const own = (read: (given: JsonValue) => Read<JsonValue>): Shape => ({ is: "own", read });
  const FORMS: { readonly [id in Id]: readonly [string, Shape] } = {
    "can't": [
      'null, or the one short line; with a line, "always" and "any" are [], "result" and "most" null, and all the others "none"',
      own(cantOf),
    ],
    always: [
      'a list of conditions, or []; each condition is an object {"column": the letter of a column, "test": one of the tests of F1, "value": the value}. A word is written as its cell has it, a number in figures, a day as YYYY-MM-DD; for "is one of" and "between" the value is a list; for "is empty" and "isn\'t empty" it is null',
      own(conditions.always),
    ],
    any: [
      "a list of groups, or []; each group is itself a list of such conditions, also where it has only one",
      own(conditions.any),
    ],
    group: ['the letter of a column, or "none"', choice(...letters, "none")],
    of: ['the letter of a column, or "none"', choice(...letters, "none")],
    take: [
      '"sum", "count", "first", "last", "list" or "names"; "none" only beside a line under "can\'t"',
      choice(...TAKES, "none"),
    ],
    result: [
      '{"test": "less than", "at most", "more than", "at least", "is" or "between", "value": the number, or for "between" a list of two numbers}, or null',
      own(limitOf),
    ],
    sort: ['the letter of a column, "result" or "none"', choice(...letters, "result", "none")],
    order: ['"up", "down" or "none"', choice(...ORDERS)],
    most: ["a number, or null", own(mostOf)],
  };
  const elements: readonly Element[] = IDS.map((id) => {
    const [form, shape] = FORMS[id];
    return { id, words: "", form, shape };
  });
  const lineOf = (part: Id): readonly string[] =>
    EXPLAINED.filter(({ line }) => line.startsWith(`${part}:`)).map(({ at }) => at);
  // Of a column its line is told, and never its cells.
  const cited = new Map([
    ...EXPLAINED.map(({ at, line }) => [at, line] as const),
    ...columns.map(({ letter, line }) => [letter, line] as const),
  ]);

  /** The columns of which nearly every cell differs. */
  const unlike = new Set(
    columns.flatMap(({ letter, filled }) => {
      const many = new Map<string, number>();
      for (const cell of filled) many.set(sameOf(cell), (many.get(sameOf(cell)) ?? 0) + 1);
      const once = [...many.values()].filter((one) => one === 1).length;
      const isSo = filled.length >= MANY ? 10 * once >= 9 * filled.length : once === filled.length;
      return filled.length >= FEW && isSo ? [letter] : [];
    }),
  );
  /** How many rows the conditions keep, where all of these have the same cell in a column, and else `null`. It isn't told where
   *  names have to be read first. */
  function keptInOneGroup(values: Values, column: string): number | null {
    const [always, any] = [conditions.always(values.get("always") ?? null), conditions.any(values.get("any") ?? null)];
    if (!values.has("always") || !values.has("any") || always.value === null || any.value === null) return null;
    if ([...always.value, ...any.value.flat()].some(({ test }) => test === "read")) return null;
    const keeper = conditions.keeper(always.value, any.value);
    const kept = ready.rows.filter((row) => keeper(row).keeps === true);
    const cells = new Set(kept.map(({ id }) => sameOf(table.cellOf(id, column))));
    return kept.length > 1 && cells.size === 1 ? kept.length : null;
  }

  // canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
  const check = (values: Values): Findings => {
    const found = new Findings();
    if (isGiven(values.get("can't"))) {
      for (const id of IDS)
        if (id !== "can't" && isGiven(values.get(id))) found.between(["can't", id], lineOf("can't"), { isFirm: true });
      return found;
    }
    const [group, of, sort] = [textOf(values, "group"), textOf(values, "of"), textOf(values, "sort")];
    const order = textOf(values, "order");
    const take = oneOf(TAKES, values.get("take"));
    if (values.get("take") === "none" && values.has("can't")) found.put("take", { code: "left_out" });
    const clash = (one: Id, other: Id, at: Id): void => found.between([one, other], lineOf(at), { isFirm: true });
    /** What the program finds in a column's cells. It is told once. */
    const proven = (id: Id, column: string, says: string): void =>
      found.put(id, { code: "contradicts_itself", says, at: [column], isOnce: true });
    const isMeasured = take === "sum" || take === "count";
    const isOfColumn = of !== undefined && of !== "none";

    if (take !== null && of !== undefined) {
      const isTaken = take !== "count" && take !== "list";
      const form = take === "sum" ? "amount" : take === "first" || take === "last" ? "day" : null;
      const cells = columns.find(({ letter }) => letter === of)?.filled ?? [];
      if (isTaken !== isOfColumn) clash("take", "of", "of");
      else if (form !== null && !cells.some((cell) => cell[form] !== null)) {
        const says = form === "amount" ? NO_NUMBERS(of) : NO_DAYS(of, take);
        for (const [id, other] of [
          ["take", "of"],
          ["of", "take"],
        ] as const)
          found.put(id, { code: "contradicts_itself", other, says, at: [of], isFirm: true, isOnce: true });
      }
    }
    if (sort !== undefined && order !== undefined && (sort === "none") !== (order === "none"))
      clash("sort", "order", "order");
    if (sort === "result" && take !== null && !isMeasured) clash("sort", "take", "sort");
    if (isGiven(values.get("result"))) {
      if (take !== null && !isMeasured) clash("result", "take", "result");
      else if (group === "none") clash("result", "group", "result");
    }
    if (isGiven(values.get("most")) && sort === "none" && !isIdle(values)) clash("most", "sort", "most");
    // Each name stands once, so that no other column can put them into groups or in order.
    if (take === "names") {
      if (!isOfColumn) return found;
      if (group !== undefined && group !== "none" && group !== of) clash("group", "take", "take");
      if (sort !== undefined && letters.includes(sort) && sort !== of) clash("sort", "take", "take");
    } else if (group !== undefined && group !== "none") {
      const many = unlike.has(group) ? null : keptInOneGroup(values, group);
      if (unlike.has(group)) proven("group", group, TOO_MANY_GROUPS(group));
      else if (many !== null) proven("group", group, ONE_GROUP(group, many));
    }
    return found;
  };

  /** The recipe, where each part has an answer and the table can answer. */
  function recipeOf(values: Values): Recipe | null {
    const [take, order] = [oneOf(TAKES, values.get("take")), oneOf(ORDERS, values.get("order"))];
    const [group, of, sort] = [textOf(values, "group"), textOf(values, "of"), textOf(values, "sort")];
    if (!IDS.every((id) => values.has(id)) || isGiven(values.get("can't"))) return null;
    const [always, any] = [conditions.always(values.get("always") ?? null), conditions.any(values.get("any") ?? null)];
    const [limit, most] = [limitOf(values.get("result") ?? null), mostOf(values.get("most") ?? null)];
    if (take === null || order === null || group === undefined || of === undefined || sort === undefined) return null;
    if (always.value === null || any.value === null || limit.value === null || most.value === null) return null;
    const isOne = isOneFigure(take, group);
    return {
      ...{ always: always.value, any: any.value, take, of, limit: limit.value },
      group: take === "names" && group === of ? "none" : group,
      ...(isOne ? { sort: "none", order: "none" } : { sort, order }),
      most: isOne || isIdle(values) ? "none" : most.value,
    };
  }

  const job: Job = {
    ...{ name: "table_recipe", version: VERSION, digest, told: rules.work, elements },
    // However it is asked again, all of it is shown.
    asks: () => said,
    cite: (at) => cited.get(at) ?? null,
    leftOut,
    mend: (_, value) => ({ value, repairs: [] }),
    check,
    later: null,
  };
  // Of a table without a row that counts nothing can be asked.
  const jobs = ready.rows.length === 0 || letters.length === 0 ? [] : [job];
  const mostMore = jobs.length === 0 ? 0 : mostAboutNames(columns);

  const placeOf = (letter: string): number => letters.indexOf(letter);
  const placeOrNone = (letter: string): number | null => (letter === "none" ? null : placeOf(letter));
  const { callerOf, writtenAt, cameOf } = asWritten(table, input.rows);
  const placed = (recipe: Recipe): TableRecipe["recipe"] => ({
    always: recipe.always.map((one) => conditions.placed(one)),
    any: recipe.any.map((some) => some.map((one) => conditions.placed(one))),
    ...{ group: placeOrNone(recipe.group), take: recipe.take, of: placeOrNone(recipe.of) },
    limit: recipe.limit === "none" ? null : placedLimit(recipe.limit),
    sort: recipe.sort === "result" ? "result" : placeOrNone(recipe.sort),
    order: recipe.order === "none" ? null : recipe.order,
    most: recipe.most === "none" ? null : recipe.most,
  });

  /** What the answers came to, without the names that they leave to be read. */
  function settled(came: Came | undefined) {
    const answerOf = answersOf(jobs[0], came);
    const values: Values = new Map(
      IDS.flatMap((id) => {
        const { value } = answerOf(id);
        return value === null ? [] : [[id, value] as const];
      }),
    );
    /** Whether a fault stops the recipe. A word that no cell has is told apart (`absent`); and what the program found in the cells
     *  once stands given again, or nothing comes out of it. */
    const stops = ({ code, isOnce }: Omit<Finding, "says">): boolean =>
      isFlaw(code) && isOnce !== true && !["left_out", "held_against_proof", "figure_not_read"].includes(code);
    const hasFault = (id: Id): boolean => answerOf(id).findings.some(stops);
    const cant = isGiven(values.get("can't")) && !hasFault("can't") ? aiWords(textOf(values, "can't") ?? null) : null;
    const isAtFault = cant === null && values.size === IDS.length && IDS.some(hasFault);
    const recipe = recipeOf(values);
    const readings = recipe === null || isAtFault ? [] : namesToRead(ready, recipe);
    const asked = inMessages(readings, digest).map((reading) => {
      const heading = table.columns.find(({ letter }) => letter === reading.column)?.heading ?? "";
      return { reading, ...jobOfNames({ rules, digest }, VERSION, { title, member, heading }, reading) };
    });
    const isTooMuch = asked.length > mostMore || asked.some(({ length }) => beyond("text", length) !== null);
    return { answerOf, cant, isAtFault, recipe, readings, isTooMuch, asked: isTooMuch ? [] : asked };
  }

  function resultOf([came]: readonly Came[], second: readonly Came[]): TableRecipe {
    const { answerOf, cant, isAtFault, recipe, readings, isTooMuch, asked } = settled(came);
    const said = asked.flatMap(({ reading: { column, looksFor, names }, job }, n) => {
      const answer = answersOf(job, second[n]);
      return names.map((name, place) => {
        const { value } = answer(nameAt(place));
        return { column, looksFor, name, keeps: value === "keep" ? true : value === "leave" ? false : null };
      });
    });
    const kept = namesKept(said);
    const areRead = areAllRead(readings, kept);
    /** What is told of an answer: not what says nothing without its words, and no reading of it in the AI's own words. */
    const toldOf = (id: Id, { findings, ...answer }: Answer): Answer => ({
      ...answer,
      findings: findings
        .filter(
          ({ code, isOnce, isFirm }) => id !== "group" || (code !== "held" && (isOnce !== true || isFirm === true)),
        )
        .map(({ ways, ...one }) => (ways === undefined || id === "any" ? one : { ...one, ways })),
    });
    const partOf = (id: Id) =>
      besideOf(
        toldOf(id, answerOf(id)),
        () => null,
        (other) => (isId(other) ? PARTS[other] : other),
      );
    const worked = recipe === null ? null : outOf(ready, recipe, areRead ? kept : null);
    const out = isAtFault || recipe === null ? null : (worked?.came ?? null);
    /** The rows that what came out is made of. */
    const made = new Set(out?.lines.flatMap(({ rows }) => rows));
    const stands = isAtFault ? null : worked;
    return {
      cant,
      rows: table.rows.map(({ id }) => ({ row: callerOf(id), keeps: worked?.keeps.get(id) ?? null })),
      recipe: recipe === null ? null : placed(recipe),
      parts: {
        ...{ cant: partOf("can't"), always: partOf("always"), any: partOf("any"), group: partOf("group") },
        ...{ of: partOf("of"), take: partOf("take"), limit: partOf("result"), sort: partOf("sort") },
        ...{ order: partOf("order"), most: partOf("most") },
      },
      came: out === null || recipe === null ? null : cameOf(out, recipe),
      notCarried:
        cant !== null
          ? "no_column_tells"
          : isAtFault
            ? "at_fault"
            : worked === null
              ? "not_answered"
              : isTooMuch
                ? "too_much_to_read"
                : worked.notCarried,
      apart: stands?.apart ?? [],
      twice: (stands?.twice ?? []).map(({ row, letter, of }) => ({
        ...{ row: callerOf(row), column: placeOf(letter), of: of.map(callerOf) },
      })),
      passed: (stands?.passed ?? []).map(({ row, column, why }) => ({
        ...{ row: callerOf(row), column: placeOf(column), why },
      })),
      sums: [...sums.lines].map(callerOf),
      read: readings.flatMap(({ column, looksFor, names }) => {
        if (isTooMuch) return [];
        const many = new Map<string, { readonly cell: string; readonly rows: number }>();
        for (const { id } of ready.rows) {
          const { text } = table.cellOf(id, column);
          const before = many.get(text);
          many.set(text, { cell: before?.cell ?? writtenAt(id, column), rows: (before?.rows ?? 0) + 1 });
        }
        const cells = names.flatMap((name) => {
          const one = many.get(name);
          return one === undefined ? [] : [{ ...one, keeps: kept(column, looksFor, name) }];
        });
        return [{ column: placeOf(column), looksFor: { byAi: looksFor }, cells }];
      }),
      absent:
        recipe === null
          ? []
          : conditions
              .absent([...recipe.always, ...recipe.any.flat()])
              .map(({ column, words }) => ({ column: placeOf(column), words: { byAi: words } })),
      alike: (stands?.alike ?? []).map(({ column, cells }) => ({ column: placeOf(column), cells })),
      cut: stands?.cut ?? null,
      days:
        out === null || recipe === null
          ? []
          : daysOf(ready, recipe, worked?.isByDays === true).map(({ column, span }) => ({
              ...{ column: placeOf(column), span },
              cells: table.rows
                .filter(({ id }) => made.has(id))
                .map(({ id }) => ({ row: callerOf(id), cell: writtenAt(id, column) })),
            })),
    };
  }
  return {
    ...{ ok: true, jobs, mostMore, resultOf },
    more: (first) => (haveEnded(jobs, first) ? settled(first[0]).asked.map(({ job }) => job) : null),
  };
}
