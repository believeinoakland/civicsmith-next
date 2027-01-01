// A table's recipe said back to a member: what the program did by it, from the recipe and what came out alone. No AI's word stands
// in a sentence of it.

import type { RecipePart, ResultLimit, RowCondition, TableRecipe } from "@civicsmith/found-ai-jobs";
import type { RecipeSaid, Said, ScreenWordKey, WordValues } from "../contract.ts";
import { codeWord } from "./keys.ts";

type Keys<Key> = Key extends `screen.recipe.${infer Name}` ? Name : never;
type Name = Keys<ScreenWordKey>;
const say = (name: Name, values: WordValues = {}): Said => ({ key: `screen.recipe.${name}`, values });

/** One and the rest, each joined to the next. */
function joined(all: readonly Said[], name: Extract<Name, "list" | `meets-${string}` | `those-${string}`>): Said {
  const [one = say("no-such-word"), ...more] = all;
  return more.length === 0 ? one : say(name, { one, more: joined(more, name) });
}

const inThousands = (digits: string): string => digits.replace(/\B(?=(\d{3})+$)/g, ",");
const counted = (many: number): string => inThousands(String(many));
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
/** A value of a condition. Up to four digits a number may be a year, and has no comma. */
function valueOf(value: RowConditionValue): Said | string {
  if (typeof value !== "string") return say("no-such-word");
  const [, year, month, day] = DAY.exec(value) ?? [];
  if (year !== undefined) return `${Number(month)}/${Number(day)}/${year}`;
  if (!NUMBER.test(value)) return say("word", { word: value });
  const [whole = "", ...rest] = value.split(".");
  return [whole.replace(/\d{5,}$/, inThousands), ...rest].join(".");
}
type RowConditionValue = Extract<RowCondition, { readonly values: unknown }>["values"][number];

/** What a condition, or a limit on a figure, asks of `column`. */
function asks(column: Said, one: RowCondition | ResultLimit): Said {
  if (one.test === "read") return say("is-read", { column });
  if (!("values" in one)) return say(one.test === "is_empty" ? "is-empty" : "is-filled", { column });
  const [first = "", last = ""] = one.values;
  const isDay = typeof first === "string" && DAY.test(first);
  const values = { column, value: valueOf(first) };
  switch (one.test) {
    case "is":
      return say("is", values);
    case "is_not":
      return say("is-not", values);
    case "one_of": {
      const all = one.values.map(valueOf).map((value) => (typeof value === "string" ? say("plain", { value }) : value));
      return all.length === 1 ? say("is", values) : say("is-any", { column, value: joined(all, "list") });
    }
    case "less":
      return say(isDay ? "is-before" : "is-less", values);
    case "at_most":
      return say(isDay ? "is-until" : "is-at-most", values);
    case "more":
      return say(isDay ? "is-after" : "is-more", values);
    case "at_least":
      return say(isDay ? "is-since" : "is-at-least", values);
    case "between":
      return say("is-between", { ...values, last: valueOf(last) });
  }
}

// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export function recipeWords(made: TableRecipe, headings: readonly string[]): readonly RecipeSaid[] {
  const { cant, recipe, came, notCarried, cut } = made;
  const one = (about: RecipePart | null, says: Said): RecipeSaid => ({ about, says });
  if (cant !== null) return [one("cant", say("cant"))];
  if (recipe === null || came === null) return [one(null, { key: codeWord("ai-jobs", notCarried ?? "not_answered") })];

  const named = headings.map((heading) => heading.trim());
  const columnOf = (place: number): Said => {
    const heading = named[place] ?? "";
    if (heading === "") return say("column-unheaded", { place: place + 1 });
    if (named.filter((other) => other === heading).length === 1) return say("column", { heading });
    const before = named.slice(0, place).filter((other) => other === heading).length;
    const name = (["column-first", "column-second", "column-third"] as const)[before] ?? "column-later";
    return say(name, { heading, place: before + 1 });
  };
  const { always, any, group, take, of, limit, sort, order, most } = recipe;

  /** The conditions in one sentence, after "those" or by themselves. */
  const which = (isThose: boolean): Said => {
    const ofGroup = (some: readonly RowCondition[]): Said => {
      const all = some.map((condition) => asks(columnOf(condition.column), condition));
      const whole = joined(all, isThose ? "those-and" : "meets-and");
      return isThose ? say("those", { one: whole }) : whole;
    };
    const groups = any.length === 0 ? null : joined(any.map(ofGroup), isThose ? "those-or" : "meets-or");
    if (groups === null) return ofGroup(always);
    return always.length === 0
      ? groups
      : say(isThose ? "those-too" : "meets-too", { every: ofGroup(always), any: groups });
  };
  const all = made.rows.length - made.sums.length;
  const kept = made.rows.filter(({ keeps }) => keeps === true).length;
  const keeps = (): Said => {
    if (always.length + any.length === 0) return all === 1 ? say("kept-only") : say("kept-all", { all: counted(all) });
    if (all === 1) return say(kept === 1 ? "kept-only-meets" : "kept-only-not", { which: which(false) });
    const values = { all: counted(all), kept: counted(kept) };
    if (kept > 1 && kept < all) return say("kept-some", { ...values, which: which(true) });
    return say(kept === 0 ? "kept-none" : kept === 1 ? "kept-one" : "kept-all-meet", {
      ...{ ...values, which: which(false) },
    });
  };

  /** How many rows, groups or names came out, or one figure. */
  const given =
    came.is === "figure" ? 1 : (came.is === "rows" ? came.rows : came.is === "names" ? came.names : came.groups).length;
  const column = of === null ? say("figure") : columnOf(of);
  const taken: Said =
    take === "list"
      ? say("take-list")
      : take === "names"
        ? say("take-names", { column })
        : group === null
          ? say(`take-${take}`, { column })
          : say(`take-${take}-each`, { column, group: columnOf(group) });
  /** What the cells show against the groups, where they do. */
  const grouped = (): readonly Said[] => {
    if (made.grouping === null || group === null) return [];
    const { rows, groups } = made.grouping;
    const name = groups === 1 ? "groups-one" : groups === rows ? "groups-each" : "groups-nearly";
    return [say(name, { column: columnOf(group), rows: counted(rows), groups: counted(groups) })];
  };
  const ordered = (): readonly Said[] => {
    if (sort === null || order === null || given === 0) return [];
    if (sort === "result") return [say(`order-result-${order}`)];
    const by = made.apart.includes("order_by_letters")
      ? "letters"
      : made.days.some((day) => day.column === sort)
        ? "days"
        : "numbers";
    // Where only the first few are given, what has no cell to go by isn't among them, and is told as left out.
    return [say(`order-${by}-${order}`, { column: columnOf(sort) }), ...(cut === null ? [say("order-rest")] : [])];
  };
  const first = (): readonly Said[] => {
    if (cut === null && most !== null && given > most)
      return [say("shared", { shown: counted(given), most: counted(most) })];
    if (cut === null) return [];
    const values = { shown: counted(cut.shown), of: counted(cut.of) };
    if (most !== null && cut.shown > most) return [say("cut-shared", { ...values, most: counted(most) })];
    return [cut.shown === 1 ? say("cut-one", values) : say("cut", values)];
  };
  /** A sentence of one, or of several. */
  const many = (name: "passed-empty" | "passed-unread" | "sums" | "twice", count: number, values?: WordValues) =>
    count === 0 ? [] : [say(count === 1 ? `${name}-one` : name, { ...values, count: counted(count) })];
  const beside: readonly Said[] = [
    ...made.days.map(({ column: day, span: [from, to] }) =>
      say("days", { column: columnOf(day), first: from, last: to }),
    ),
    ...[...new Set(made.absent.map((word) => word.column))].map((at) => say("absent", { column: columnOf(at) })),
    ...headings.flatMap((_, at) =>
      (["empty", "unread"] as const).flatMap((why) => {
        const rows = made.passed.filter((row) => row.column === at && row.why === why);
        return many(`passed-${why}`, rows.length, { column: columnOf(at) });
      }),
    ),
    ...made.alike.map(({ column: at, cells }) =>
      say("alike", {
        ...{
          column: columnOf(at),
          cells: joined(
            cells.map((word) => say("word", { word })),
            "list",
          ),
        },
      }),
    ),
    ...many("sums", made.sums.length),
    ...many("twice", made.twice.length),
  ];
  return [
    one("always", keeps()),
    ...made.read.map(({ column: at, cells }) => {
      const fit = cells.filter((cell) => cell.keeps === true).length;
      return one("always", say("read-by-ai", { column: columnOf(at), kept: counted(fit), all: counted(cells.length) }));
    }),
    one("take", taken),
    ...grouped().map((says) => one("group", says)),
    ...(limit === null ? [] : [one("limit", say("limit", { which: asks(say("figure"), limit) }))]),
    ...ordered().map((says) => one("sort", says)),
    ...first().map((says) => one("most", says)),
    ...beside.map((says) => one(null, says)),
  ];
}
