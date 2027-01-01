// Working from a table. The AI says what each column holds, which rows a member's question needs, and what is done with them;
// the program carries that out, and shows the AI once what came out, beside the question. The words are those that were tried
// (items 1325 and 1328): a change of one is a change of what was tested, and of `VERSION`.

import {
  type Element,
  inLine,
  isFlaw,
  type Job,
  type Later,
  type Shape,
  type Values,
} from "@civicsmith/found-ai-exchange";
import type { ColumnHolds, Handed, Made, NotCarried, TableRecipe, TableRow, Take } from "../contract.ts";
import { carriedOut, countedTwice, type Out, orderedBy, type Parts } from "./carried-out.ts";
import { Findings } from "./found.ts";
import { around, beyond, lengthOf } from "./laid.ts";
import { answersOf, besideOf, inOneList } from "./parts.ts";
import { sentencesOf } from "./sentences.ts";
import { beneath, type Cell, type CellKind, rangeOf, sumRowsOf, tableOf, totalsIn } from "./table.ts";

const VERSION = "1";

/** What an AI is told that a recipe is made of. */
const PAGE = [
  "A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.",
  "The rows it keeps, by their ids: those that the answer is made from, and no others. They are kept before anything is taken of them, so of a first or a last every row is kept among which it is looked for.",
  'group: the column whose equal cells put rows together, or "none" where the rows aren\'t put into groups.',
  'take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the one row with the earliest day in one column. "last": the one row with the latest day in one column. "list": every row, as it stands.',
  'of: for sum, the column that is added up; for first and last, the column of the day; "none" for count and list.',
  'sort: what the answer is put in order by: "result" for the sum or the number that was worked out, or else a column; "none" where the question asks for no order.',
  'order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.',
].join("\n");
const PAGE_SHOWN = `[F1] What a recipe is made of\n${PAGE}`;

/** What an AI is told that a column may hold. */
const MAY_HOLD = [
  ["identifier", "a number or code that names one row's thing and is never added up"],
  [
    "category",
    "a word or name that says to which kind, state, place or part of the body itself a row belongs, and that many rows may share, such as a department, a site, a town or a yes and no",
  ],
  [
    "party",
    "a firm, group or person from outside that the body deals with, such as one that it pays, or that asks it for something",
  ],
  ["money", "a sum in dollars"],
  ["count", "how many there are of something, such as hours, days or people"],
  ["date", "a day"],
  ["note", "free words"],
] as const satisfies readonly (readonly [ColumnHolds, string])[];
const HOLDS = MAY_HOLD.map(([one]) => one);

/** What a table is asked for, its columns `A` to the last. */
const asked = (member: string, last: string): string =>
  [
    `T1 is a table, one row to a line, with the ids of its rows at the left and a letter before the heading of each column. A member asks of it: "${member}"`,
    "Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of, and say what each column holds. It has three kinds of things.",
    `For each column, by its letter (${last === "A" ? "A" : `A to ${last}`}), the label for what its cells hold, whatever its heading says: ${MAY_HOLD.map(([one, words]) => `"${one}" for ${words}`).join("; ")}.`,
    'For each row, by its id, "keep" where the recipe keeps it, and "leave" where it doesn\'t.',
    "For each of the five parts group, take, of, sort and order, by that word, the label that F1 gives for it; a column is given by its letter.",
  ].join(" ");

/** The kinds of cells, as an AI is told of them. */
const KINDS: { readonly [K in CellKind]: string } = {
  days: "days",
  numbers: "numbers",
  words: "words",
  codes: "words with figures in them",
  mixed: "cells of more than one sort",
  empty: "nothing",
};
const PARTS = ["group", "take", "of", "sort", "order"] as const;
type PartName = (typeof PARTS)[number];
const TAKES = ["sum", "count", "first", "last", "list"] as const satisfies readonly Take[];
const ORDERS = ["up", "down", "none"] as const;
/** The element of the question on what came out that says whether the recipe stands. */
const STANDS = "stands";
/** Of what came out it is asked with this form, and not with that of `formOf`. */
const ASK_STANDS =
  'Answer with one JSON object and nothing else. Where what came out answers the question as it was asked: {"stands": "yes"}. Where it doesn\'t: {"stands": "no"}, and in the same object those parts of the recipe that are to change, with any that has to change with them, and no others:';

const filled = ({ text }: Cell): string => (text === "" ? "(empty)" : text);
/** A cell where it only helps to tell its column: whole, unless it is long. */
const LONGEST_NAMED = 100;
function named({ text }: Cell): string {
  const signs = [...text];
  return `'${signs.length > LONGEST_NAMED ? `${signs.slice(0, LONGEST_NAMED - 1).join("")}…` : text}'`;
}
const oneOf = <const One extends string>(all: readonly One[], value: unknown): One | null =>
  all.find((one) => one === value) ?? null;

export function tableRecipe(
  { rules, digest }: Handed,
  input: {
    readonly title: string;
    readonly headings: readonly string[];
    readonly rows: readonly TableRow[];
    readonly question: string;
  },
): Made<TableRecipe> {
  const tooLarge =
    beyond("rows", input.rows.length) ??
    beyond("columns", input.headings.length) ??
    beyond(
      "text",
      lengthOf([input.title, input.question, ...input.headings, ...input.rows.flatMap(({ cells }) => cells)]),
    );
  if (tooLarge !== null) return tooLarge;
  if (new Set(input.rows.map(({ id }) => id)).size < input.rows.length) throw new Error("two rows have one id");
  const [title, member] = [inLine(input.title), inLine(input.question)];
  if (member === "") throw new Error("there is no question");
  const table = tableOf(
    input.headings,
    input.rows.map(({ cells }) => cells),
  );
  const { columns, cellOf } = table;
  const rowIds = table.rows.map(({ id }) => id);
  const letters = columns.map(({ letter }) => letter);
  const byLetter = new Map(columns.map((one) => [one.letter, one] as const));
  const idOf = new Map(rowIds.map((id, n) => [id, input.rows[n]?.id ?? id] as const));

  // What the AI is shown: each cell with its column's letter, and what the program read and added up.
  const lines = new Map(
    table.rows.map(
      ({ id, cells }) => [id, cells.map((one, n) => `${letters[n]}: ${filled(one)}`).join(" | ")] as const,
    ),
  );
  const totals = totalsIn(table);
  const sumRows = sumRowsOf(table, totals);
  const own = rowIds.filter((id) => !sumRows.has(id));
  const rangeIn = (letter: string, rows: readonly string[]): string => rangeOf(table, letter, rows)?.join(" to ") ?? "";
  /** What the cells of a column are by their form. Its range is told without the rows that only sum up others. */
  const formOfColumn = (letter: string): string => {
    const { heading, kind, filled: many, different, hasThousands } = byLetter.get(letter) as (typeof columns)[number];
    const range = kind === "numbers" ? rangeIn(letter, own) : "";
    return [
      `${letter}, headed "${heading}": ${many} of ${rowIds.length} cells filled, with ${KINDS[kind]}`,
      ...(kind === "numbers" ? [hasThousands ? ", thousands marked by commas" : ", none with a comma"] : []),
      `; ${different} different`,
      ...(range === "" ? [] : [`; from ${range}${sumRows.size === 0 ? "" : ", without the rows of sums"}`]),
    ].join("");
  };
  const facts = [
    "What the cells hold by their form, as the program read them. A heading may not fit the cells below it:",
    ...letters.map(formOfColumn),
    ...(sumRows.size === 0 ? [] : [`Rows of sums: ${[...sumRows].join(", ")}`]),
    ...(totals.length === 0 ? [] : ["Sums made by the program:"]),
    ...totals.map(({ row, letter, of }) => `${row}, ${letter}: as much as ${of.join(" + ")}`),
  ].join("\n");
  const shown = (body: readonly string[]): string => `[T1] ${title}\n${body.join("\n")}`;
  const whole = shown([...lines].map(([id, line]) => `${id} | ${line}`));
  // A table of small numbers may have sums that are many times its own length.
  const isTooLarge = beyond("text", lengthOf([member, whole, facts]));
  if (isTooLarge !== null) return isTooLarge;

  /** Some of a column's cells, by which it is known better than by its heading. */
  const cellsOf = (letter: string): string => {
    const cells = new Map(own.map((id) => [cellOf(id, letter).text, cellOf(id, letter)] as const));
    cells.delete("");
    return [...cells.values()].slice(0, 3).map(named).join(", ") || "no cell filled";
  };
  const choice = (of: readonly string[]): Shape => ({ is: "choice", of });
  const FORMS: { readonly [P in PartName]: readonly [Shape, string] } = {
    group: [choice([...letters, "none"]), 'the letter of a column, or "none"'],
    take: [choice(TAKES), '"sum", "count", "first", "last" or "list"'],
    of: [choice([...letters, "none"]), 'the letter of a column, or "none"'],
    sort: [choice([...letters, "result", "none"]), 'the letter of a column, "result" or "none"'],
    order: [choice(ORDERS), '"up", "down" or "none"'],
  };
  const recipeElements: readonly Element[] = [
    ...rowIds.map((id) => ({ id, words: "", form: '"keep" or "leave"', shape: choice(["keep", "leave"]) })),
    ...PARTS.map((id) => ({ id, words: "", form: FORMS[id][1], shape: FORMS[id][0] })),
  ];
  const LABELS = HOLDS.map((one) => `"${one}"`)
    .join(", ")
    .replace(/, (?="note")/, " or ");
  // Of a table without a row nothing can be asked.
  const elements: readonly Element[] =
    rowIds.length === 0 || letters.length === 0
      ? []
      : [
          ...letters.map((id) => ({
            ...{ id, words: `the column with ${cellsOf(id)}`, form: LABELS, shape: choice(HOLDS) },
          })),
          ...recipeElements,
        ];

  const explained = sentencesOf(PAGE, (number) => `F1.${number}`);
  const lineOf = (part: PartName): readonly string[] =>
    explained.filter(({ line }) => line.startsWith(`${part}:`)).map(({ at }) => at);
  const cited = new Map([
    ...explained.map(({ at, line }) => [at, line] as const),
    ...lines,
    ...letters.map(
      (letter) =>
        [
          letter,
          `the cells of ${letter}: ${rowIds.map((id) => `${id} ${filled(cellOf(id, letter))}`).join("; ")}`,
        ] as const,
    ),
  ]);

  const keptOf = (values: Values): readonly string[] => rowIds.filter((id) => values.get(id) === "keep");
  /** The five parts, where each has an answer. */
  function partsOf(values: Values): Parts | null {
    const [group, of, sort] = [values.get("group"), values.get("of"), values.get("sort")];
    const [take, order] = [oneOf(TAKES, values.get("take")), oneOf(ORDERS, values.get("order"))];
    if (typeof group !== "string" || typeof of !== "string" || typeof sort !== "string") return null;
    return take === null || order === null ? null : { group, take, of, sort, order };
  }
  const check = (values: Values): Findings => {
    const found = new Findings();
    for (const { letter, kind } of columns) {
      const label = values.get(letter);
      if (label === undefined) continue;
      if (kind === "days") found.put(letter, { code: "says_it_directly" });
      const what = label === "date" ? "day" : label === "money" || label === "count" ? "number" : null;
      if (what !== null && kind !== "mixed" && rowIds.every((id) => cellOf(id, letter).isNo[what]))
        found.put(letter, {
          ...{ code: "figure_not_read", words: String(label), at: [letter], isFirm: true },
          says: `You gave "${label}", and no cell of this column is a ${what}.`,
        });
    }
    const [take, of, sort, order] = [values.get("take"), values.get("of"), values.get("sort"), values.get("order")];
    const isTaken = take === "sum" || take === "first" || take === "last";
    const taken = typeof of === "string" ? byLetter.get(of) : undefined;
    if (take !== undefined && of !== undefined) {
      const what = take === "sum" ? "number" : "day";
      // A cell in a form that the program doesn't read may be one all the same.
      const isOfForm =
        taken !== undefined && (taken.kind === "mixed" || rowIds.some((id) => !cellOf(id, taken.letter).isNo[what]));
      if (isTaken !== (taken !== undefined)) found.between(["take", "of"], lineOf("of"), { isFirm: true });
      else if (taken !== undefined && !isOfForm)
        found.between(["take", "of"], [...lineOf("of"), taken.letter], { isFirm: true });
    }
    if (sort !== undefined && order !== undefined && (sort === "none") !== (order === "none"))
      found.between(["sort", "order"], lineOf("order"), { isFirm: true });
    if (sort === "result" && take !== undefined && take !== "sum" && take !== "count")
      found.between(["sort", "take"], lineOf("sort"), { isFirm: true });
    if (!isTaken || taken === undefined) return found;
    const keeps = new Set(keptOf(values));
    // A row with nothing in the column that is taken is none that the answer is made from.
    for (const id of keeps)
      if (cellOf(id, taken.letter).isNo[take === "sum" ? "number" : "day"])
        found.between([id, "of"], [id], { isFirm: false });
    if (take !== "sum") return found;
    for (const total of totals) {
      if (total.letter !== of || !keeps.has(total.row) || !sumRows.has(total.row)) continue;
      const { rows: parts, by } = beneath(totals, total, keeps);
      const [first] = parts;
      if (first === undefined) continue;
      const through = by.slice(1).map((one) => `, and ${of} of ${one.row} is as much as ${one.of.join(" + ")}`);
      // Its parts would be counted twice.
      found.put(total.row, {
        ...{ code: "contradicts_itself", other: first, at: [total.row] },
        says: `You gave "keep" for this row and for ${parts.join(", ")}, and ${of} of this row is as much as ${total.of.join(" + ")}${through.join("")}.`,
      });
    }
    return found;
  };
  /** What comes out of a recipe that is whole and has no fault that code finds, or why nothing does. */
  function madeBy(values: Values): Out | NotCarried {
    const parts = partsOf(values);
    if (parts === null || !elements.every(({ id }) => values.has(id))) return "not_answered";
    if ([...check(values).values()].flat().some(({ code }) => isFlaw(code))) return "at_fault";
    return carriedOut(table, keptOf(values), parts);
  }

  // What came out is set beside the question. It says of neither that it is wrong. A column is named by what its label says that
  // it holds and by some of its cells, and never by its heading: that led to the wrong column.
  /** The recipe in plain words. */
  function inWords(values: Values, { group, take, of, sort, order }: Parts): string {
    const byName = (letter: string): string => `${letter} (${values.get(letter)}, as ${cellsOf(letter)})`;
    const keeps = keptOf(values);
    const taken: { readonly [T in Take]: () => string } = {
      sum: () =>
        `the numbers of ${byName(of)}, added up${keeps.length > 0 && byLetter.get(of)?.kind === "numbers" ? `; in the rows kept its cells go from ${rangeIn(of, keeps)}` : ""}`,
      count: () => "how many rows there are",
      first: () => `the one row with the earliest day in ${byName(of)}`,
      last: () => `the one row with the latest day in ${byName(of)}`,
      list: () => "every row, as it stands",
    };
    const by = sort === "result" ? "what was worked out" : byName(sort);
    const way = order === "up" ? "from the smallest, the earliest or the letter A" : "from the largest or the latest";
    return [
      `Rows kept: ${[`${keeps.length} of ${rowIds.length}`, ...keeps].join(", ")}`,
      `Put into groups by: ${group === "none" ? "nothing" : byName(group)}`,
      `Taken${group === "none" ? "" : " of each group"}: ${taken[take]()}`,
      `In order: ${sort === "none" ? "none" : `by ${by}, ${way}`}`,
    ].join("\n");
  }
  const linesOf = (out: Out, values: Values, { group }: Parts): readonly string[] => {
    if (out.is === "figure") return [out.figure];
    if (out.is === "groups") return out.groups.map(({ row, figure }) => `${filled(cellOf(row, group))}: ${figure}`);
    const cells = (row: string) => letters.map((one) => `${one}, ${values.get(one)}: ${filled(cellOf(row, one))}`);
    return out.rows.map((row) => [row, ...cells(row)].join(" | "));
  };
  const beside: Later = {
    ...{ purpose: "result", told: rules.short },
    asks(values) {
      const [parts, out] = [partsOf(values), madeBy(values)];
      if (parts === null || typeof out === "string") return null;
      const made = linesOf(out, values, parts);
      const many = keptOf(values).length;
      const count = `${made.length} ${made.length === 1 ? "line" : "lines"}, from ${many} ${many === 1 ? "row" : "rows"} kept`;
      // That nothing answers the question may be right.
      const came = made.length === 0 ? "nothing" : made.join("\n");
      return {
        said: [
          `A member asks of the table T1: "${member}"\nBelow stand the table, a recipe that the program carried out on it, and what came out.`,
          ...[PAGE_SHOWN, whole, facts],
          `The recipe:\n${inWords(values, parts)}`,
          `What came out, whole (${count}):\n${came}`,
          `Set what came out beside the question, "${member}", and beside what is said above the table and what the cells of a column are. Does it answer the question as it was asked?`,
          [ASK_STANDS, `- a row's id: "keep" or "leave"`, ...PARTS.map((one) => `- "${one}": ${FORMS[one][1]}`)].join(
            "\n",
          ),
        ].join("\n\n"),
        elements: [{ id: STANDS, words: "", form: "", shape: choice(["yes", "no"]) }, ...recipeElements],
      };
    },
    // What changes is taken together, and only where all of it is usable and makes a recipe that can be carried out as well.
    takes(standing, given, unusable) {
      const changed = [...given].filter(([id, value]) => id !== STANDS && standing.get(id) !== value);
      if (given.get(STANDS) !== "no" || changed.length === 0 || unusable.length > 0) return [];
      return typeof madeBy(new Map([...standing, ...changed])) === "string" ? [] : [changed.map(([id]) => id)];
    },
  };

  const question = asked(member, letters.at(-1) ?? "A");
  const job: Job = {
    ...{ name: "table_recipe", version: VERSION, digest, told: rules.work, elements },
    asks: (again) => {
      // Asked again in the narrower way, the table is shown by the columns in question alone.
      const isOfColumns = again?.way === "narrow" && again.ids.every((id) => byLetter.has(id));
      return around(
        question,
        isOfColumns ? [shown(again.ids.flatMap((id) => cited.get(id) ?? [])), facts] : [PAGE_SHOWN, whole, facts],
      );
    },
    cite: (at) => cited.get(at) ?? null,
    // A column of days holds days, whatever it was called.
    mend: (id, value) =>
      byLetter.get(id)?.kind === "days" && value !== "date"
        ? { value: "date", repairs: ["label_from_source"] }
        : { value, repairs: [] },
    check,
    later: beside,
  };
  // A table is always asked about whole.
  const jobs = elements.length === 0 ? [] : [job];
  return inOneList(jobs, ([came]) => {
    const answerOf = answersOf(jobs[0], came);
    const values: Values = new Map(
      elements.flatMap(({ id }) => {
        const { value } = answerOf(id);
        return value === null ? [] : [[id, value] as const];
      }),
    );
    const partOf = (id: string) =>
      besideOf(
        answerOf(id),
        () => null,
        (other) => idOf.get(other) ?? other,
      );
    const [parts, made, keeps] = [partsOf(values), madeBy(values), keptOf(values)];
    const [out, notCarried] = typeof made === "string" ? [null, made] : [made, null];
    const placeOf = (letter: string): number | null => (byLetter.has(letter) ? letters.indexOf(letter) : null);
    const [many, isOneRow] = [rowIds.length, parts?.take === "first" || parts?.take === "last"];
    /** Whether the rows kept can be told by the cells of one column. */
    const isNamed =
      keeps.length === 0 ||
      keeps.length === many ||
      columns.some((one) => one.filled === many && one.different === many);
    const isByLetters =
      keeps.length > 0 &&
      out?.is !== "figure" &&
      byLetter.has(parts?.sort ?? "") &&
      orderedBy(table, parts?.sort ?? "", keeps) === "letters";
    const callerOf = (row: string): string => idOf.get(row) ?? row;
    const { better = [], beside: said = {} } = came?.later ?? {};
    const what = parts?.take === "sum" ? "number" : isOneRow ? "day" : null;
    const isUnread = ({ text, day, amount, isNo }: Cell): boolean =>
      what !== null && text !== "" && !isNo[what] && (what === "number" ? amount : day) === null;
    return {
      columns: letters.map((letter) => ({ holds: oneOf(HOLDS, values.get(letter)), ...partOf(letter) })),
      rows: rowIds.map((id) => {
        const value = values.get(id);
        return { row: callerOf(id), keeps: value === undefined ? null : value === "keep", ...partOf(id) };
      }),
      recipe:
        parts === null
          ? null
          : {
              ...{ group: placeOf(parts.group), take: parts.take, of: placeOf(parts.of) },
              sort: parts.sort === "result" ? "result" : placeOf(parts.sort),
              order: parts.order === "none" ? null : parts.order,
            },
      parts: {
        ...{ group: partOf("group"), take: partOf("take"), of: partOf("of") },
        ...{ sort: partOf("sort"), order: partOf("order") },
      },
      came:
        out === null || out.is === "figure"
          ? out
          : out.is === "rows"
            ? { is: "rows", rows: out.rows.map(callerOf) }
            : {
                is: "groups",
                groups: out.groups.map(({ row, figure }) => ({
                  cell: input.rows[rowIds.indexOf(row)]?.cells[letters.indexOf(parts?.group ?? "")] ?? "",
                  figure,
                })),
              },
      notCarried,
      apart:
        out === null
          ? []
          : [
              ...(isNamed ? [] : (["rows_unnamed"] as const)),
              ...(isOneRow ? (["first_or_last"] as const) : []),
              ...(isByLetters ? (["order_by_letters"] as const) : []),
            ],
      stands: better.length > 0 || said[STANDS] === undefined ? null : said[STANDS] === "yes",
      twice:
        out === null || parts === null
          ? []
          : countedTwice(table, { totals, sumRows }, keeps, parts).map(({ row, letter, of }) => ({
              row: callerOf(row),
              column: letters.indexOf(letter),
              of: of.map(callerOf),
            })),
      unread: rowIds.filter((id) => isUnread(cellOf(id, parts?.of ?? ""))).map(callerOf),
    };
  });
}
