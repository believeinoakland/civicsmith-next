// The sentences that say a table's recipe back to a member (`src/recipe-words.ts`). They stand apart from those of
// `screens.ts`, which takes them in, since one list of all of them is longer than the compiler writes down.
//
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders
// canon:hhvaht — The interface's words live in one place, each with a stable key

import type { ScreenWord } from "./outside/screens.ts";

export const RECIPE_SCREEN_WORDS = {
  // How a column is named, and a value.
  "screen.recipe.column": { en: "'{heading}'" },
  "screen.recipe.column-first": { en: "'{heading}' (the first)" },
  "screen.recipe.column-later": { en: "'{heading}' (number {place})" },
  "screen.recipe.column-second": { en: "'{heading}' (the second)" },
  "screen.recipe.column-third": { en: "'{heading}' (the third)" },
  "screen.recipe.column-unheaded": { en: "column {place} (it has no heading)" },
  "screen.recipe.figure": { en: "figure" },
  "screen.recipe.no-such-word": { en: "a word that none of its cells has" },
  "screen.recipe.plain": { en: "{value}" },
  "screen.recipe.word": { en: "'{word}'" },
  // What a row, or what was worked out, has to meet. `{column}` is one of the above.
  "screen.recipe.is": { en: "{column} is {value}" },
  "screen.recipe.is-any": { en: "{column} is one of these: {value}" },
  "screen.recipe.is-at-least": { en: "{column} is {value} or more" },
  "screen.recipe.is-at-most": { en: "{column} is {value} or less" },
  "screen.recipe.is-between": { en: "{column} is from {value} to {last} (both included)" },
  "screen.recipe.is-empty": { en: "{column} is empty" },
  "screen.recipe.is-filled": { en: "{column} isn't empty" },
  "screen.recipe.is-less": { en: "{column} is less than {value} (not {value} itself)" },
  "screen.recipe.is-more": { en: "{column} is more than {value} (not {value} itself)" },
  "screen.recipe.is-not": { en: "{column} isn't {value}" },
  "screen.recipe.is-read": { en: "{column} fits, as an AI read it" },
  "screen.recipe.is-since": { en: "{column} is {value} or later" },
  "screen.recipe.is-until": { en: "{column} is {value} or earlier" },
  "screen.recipe.is-after": { en: "{column} is after {value} (not that day itself)" },
  "screen.recipe.is-before": { en: "{column} is before {value} (not that day itself)" },
  // Several things in one sentence, one at a time.
  "screen.recipe.list": { en: "{one}, {more}" },
  "screen.recipe.meets-and": { en: "{one} and {more}" },
  "screen.recipe.meets-or": { en: "{one}; or {more}" },
  "screen.recipe.meets-too": { en: "{every}; and also this: {any}" },
  "screen.recipe.those": { en: "those whose {one}" },
  "screen.recipe.those-and": { en: "{one} and whose {more}" },
  "screen.recipe.those-or": { en: "{one}, or {more}" },
  "screen.recipe.those-too": { en: "{every}, and of these only {any}" },
  // Which rows are kept.
  "screen.recipe.kept-all": { en: "All {all} rows are kept." },
  "screen.recipe.kept-all-meet": { en: "All {all} rows meet this: {which}." },
  "screen.recipe.kept-none": { en: "None of {all} rows is kept. What was looked for: {which}." },
  "screen.recipe.kept-one": { en: "1 of {all} rows is kept. What was looked for: {which}." },
  "screen.recipe.kept-only": { en: "The only row is kept." },
  "screen.recipe.kept-only-meets": { en: "The only row meets this: {which}." },
  "screen.recipe.kept-only-not": { en: "The only row isn't kept. What was looked for: {which}." },
  "screen.recipe.kept-some": { en: "Of {all} rows {kept} are kept: {which}." },
  "screen.recipe.read-by-ai": {
    en: "An AI read which cells of {column} fit. Kept: {kept} of {all}. Each stands below.",
  },
  // What is taken of them.
  "screen.recipe.take-count": { en: "The rows kept are counted." },
  "screen.recipe.take-count-each": { en: "The rows kept are counted for each {group}." },
  "screen.recipe.take-first": {
    en: "Of the rows kept the one with the earliest day in {column} is given. Where several have that day, all of them are.",
  },
  "screen.recipe.take-first-each": {
    en: "For each {group} the row with the earliest day in {column} is given. Where several have that day, all of them are.",
  },
  "screen.recipe.take-last": {
    en: "Of the rows kept the one with the latest day in {column} is given. Where several have that day, all of them are.",
  },
  "screen.recipe.take-last-each": {
    en: "For each {group} the row with the latest day in {column} is given. Where several have that day, all of them are.",
  },
  "screen.recipe.take-list": { en: "Every row kept is given." },
  "screen.recipe.take-names": { en: "Each different name or word in {column} is given once." },
  "screen.recipe.take-sum": { en: "The numbers in {column} are added up." },
  "screen.recipe.take-sum-each": { en: "The numbers in {column} are added up for each {group}." },
  "screen.recipe.limit": { en: "Only those are given whose {which}." },
  // Their order, and how many.
  "screen.recipe.order-days-down": { en: "They are in the order of {column}, the latest at the top." },
  "screen.recipe.order-days-up": { en: "They are in the order of {column}, the earliest at the top." },
  "screen.recipe.order-letters-down": { en: "They are in the order of {column}, the letter Z at the top." },
  "screen.recipe.order-letters-up": { en: "They are in the order of {column}, the letter A at the top." },
  "screen.recipe.order-numbers-down": { en: "They are in the order of {column}, the largest at the top." },
  "screen.recipe.order-numbers-up": { en: "They are in the order of {column}, the smallest at the top." },
  "screen.recipe.order-result-down": { en: "The largest is at the top." },
  "screen.recipe.order-result-up": { en: "The smallest is at the top." },
  "screen.recipe.order-rest": { en: "What has nothing there, or nothing that can be read, stands at the end." },
  "screen.recipe.cut": { en: "Only the first {shown} of {of} are given." },
  "screen.recipe.cut-one": { en: "Only the first of {of} is given." },
  "screen.recipe.cut-shared": {
    en: "Only the first {shown} of {of} are given. Asked for: {most}. The others share the last place.",
  },
  "screen.recipe.shared": { en: "{shown} are given. Asked for: {most}. The others share the last place." },
  // What stands below it.
  "screen.recipe.days": { en: "This goes by {column}, from {first} to {last}." },
  "screen.recipe.absent": {
    en: "What was looked for in {column} has a word that none of its cells has. It stands beside this.",
  },
  "screen.recipe.alike": { en: "These look like one in {column}, and are taken for different ones: {cells}." },
  "screen.recipe.cant": {
    en: "The AI says that no column of this table tells what was asked. What it says stands beside this. Nothing was worked out.",
  },
  "screen.recipe.passed-empty": { en: "This is without {count} rows that have nothing in {column}." },
  "screen.recipe.passed-empty-one": { en: "This is without 1 row that has nothing in {column}." },
  "screen.recipe.passed-unread": { en: "This is without {count} rows whose {column} can't be read." },
  "screen.recipe.passed-unread-one": { en: "This is without 1 row whose {column} can't be read." },
  "screen.recipe.sums": { en: "{count} rows were left out as lines that sum up others." },
  "screen.recipe.sums-one": { en: "1 row was left out as a line that sums up others." },
  "screen.recipe.twice": {
    en: "{count} rows that are counted are each as much as some others together. Some or all of those are counted too, so something may be counted twice. They stand below.",
  },
  "screen.recipe.twice-one": {
    en: "1 row that is counted is as much as some others together. Some or all of those are counted too, so something may be counted twice. It stands below.",
  },
} as const satisfies Record<string, ScreenWord>;
