// Names that an AI has to read, one by one, before a row of a table can be kept or left: which they are, how they are cut into
// messages, and what each message says. Its words are those that were tried, to the letter (`ai-table-words.md`, part e).

import type { Job, Shape } from "@civicsmith/found-ai-exchange";
import type { Handed } from "../contract.ts";
import type { Ready, Recipe } from "./carried-out.ts";
import type { ColumnFacts } from "./columns.ts";
import type { NameKept } from "./conditions.ts";
import { around, lengthOf } from "./laid.ts";
import { inParts, OF_A_PART, onceEach } from "./parts.ts";

/** What is looked for in a column, in the AI's words. */
type Sought = { readonly column: string; readonly looksFor: string };
/** And the different cells that hang on it. */
export type Reading = Sought & { readonly names: readonly string[] };
/** So many names one message asks about. */
const AT_ONCE = 60;
/** The most messages that are asked about names. */
const MOST_JOBS = 39;

const keyOf = (...of: readonly string[]): string => JSON.stringify(of);
const soughtIn = (some: Recipe["always"]): readonly Sought[] =>
  some.flatMap(({ column, test, value }) => (test === "read" ? [{ column, looksFor: String(value) }] : []));

/** The names to read for a recipe: of each column with a "read", and of each thing looked for there, the different cells of the
 *  rows that all other conditions leave open. What two groups look for alike is read once. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function namesToRead({ table, rows, conditions }: Ready, { always, any }: Recipe): readonly Reading[] {
  const all = onceEach(soughtIn([...always, ...any.flat()]));
  if (all.length === 0) return [];
  const keeper = conditions.keeper(always, any);
  const open = rows.filter((row) => keeper(row).keeps === null);
  return all.flatMap(({ column, looksFor }) => {
    const isIn = (some: Recipe["always"]): boolean =>
      soughtIn(some).some((one) => one.column === column && one.looksFor === looksFor);
    // A name that only some groups ask for hangs on the other conditions of those, too.
    const keepers = (isIn(always) ? [[]] : any.filter(isIn)).map((one) => conditions.keeper([...always, ...one], []));
    const names = open
      .filter((row) => keepers.some((keeps) => keeps(row).keeps !== false))
      .map(({ id }) => table.cellOf(id, column).text);
    const different = [...new Set(names)].filter((name) => name !== "");
    return different.length === 0 ? [] : [{ column, looksFor, names: different }];
  });
}
/** What was said of each name, for a recipe to go by. */
export function namesKept(
  said: readonly (Sought & { readonly name: string; readonly keeps: boolean | null })[],
): NameKept {
  const kept = new Map(
    said.map(({ column, looksFor, name, keeps }) => [keyOf(column, looksFor, name), keeps] as const),
  );
  return (column, looksFor, name) => kept.get(keyOf(column, looksFor, name)) ?? null;
}
/** Whether each of these names has an answer. */
export const areAllRead = (readings: readonly Reading[], kept: NameKept): boolean =>
  readings.every(({ column, looksFor, names }) => names.every((name) => kept(column, looksFor, name) !== null));

/** Names in parts of one message each. */
const batchesOf = (names: readonly string[]): readonly (readonly string[])[] =>
  inParts(names, (some) => some.length <= AT_ONCE && lengthOf(some) <= OF_A_PART.text);
/** The most messages that names of this table take: twice as many as to read every column that isn't figures alone. */
export function mostAboutNames(columns: readonly ColumnFacts[]): number {
  const many = columns.flatMap(({ filled, different }) =>
    filled.every(({ day, amount }) => day !== null || amount !== null)
      ? []
      : batchesOf(different.map(({ text }) => text)),
  ).length;
  return Math.min(2 * many, MOST_JOBS);
}
/** A number that hangs on a text alone, so that no message hangs on the digest that a caller hands in. */
const lotOf = (text: string): number =>
  [...text].reduce((lot, sign) => Math.imul(lot ^ (sign.codePointAt(0) ?? 0), 0x01000193) >>> 0, 0x811c9dc5);
/** The same names in messages, each of one reading. They are mixed first by a lot that is always the same, so that what stands
 *  together in the table doesn't stand together there. */
export const inMessages = (readings: readonly Reading[]): readonly Reading[] =>
  readings.flatMap(({ names, ...sought }) => {
    const lots = names.map((name) => ({ name, lot: lotOf(keyOf(sought.column, name)) }));
    const mixed = lots.sort((one, other) => one.lot - other.lot || (one.name < other.name ? -1 : 1));
    return batchesOf(mixed.map(({ name }) => name)).map((some) => ({ ...sought, names: some }));
  });

const asked = (member: string, heading: string, looksFor: string, many: number): string =>
  `A member asks of a table: "${member}" For the answer a program keeps rows by what their cell in the column "${heading}" holds. That has to be read. What to look for: "${looksFor}". Below are ${many} different values of that column, each with its id. Say of each "keep" where it is what is looked for, and "leave" where it isn't. Go by what to look for alone; the program sees to every other condition of the question.`;
const KEPT: Shape = { is: "choice", of: ["keep", "leave"] };
/** The id of a name in its message. */
export const nameAt = (place: number): string => `v${place + 1}`;
/** One message of names. `title`, `member` and `heading` are on one line. */
export function jobOfNames(
  { rules, digest }: Handed,
  version: string,
  { title, member, heading }: { readonly title: string; readonly member: string; readonly heading: string },
  { looksFor, names }: Reading,
): { readonly job: Job; readonly length: number } {
  const said = around(asked(member, heading, looksFor, names.length), [
    [
      `[T1] ${title === "" ? "" : `${title} `}(id T1), values of the column "${heading}"`,
      ...names.map((name, n) => `${nameAt(n)}: ${name}`),
    ].join("\n"),
  ]);
  const byId = new Map(names.map((name, n) => [nameAt(n), name] as const));
  const job: Job = {
    ...{ name: "table_recipe", version, digest, told: rules.work },
    elements: [...byId.keys()].map((id) => ({ id, words: "", form: '"keep" or "leave"', shape: KEPT })),
    // However it is asked again, all of them are shown.
    asks: () => said,
    cite: (at) => byId.get(at) ?? null,
    mend: (_, value) => ({ value, repairs: [] }),
    check: () => new Map(),
    later: null,
  };
  return { job, length: said.length };
}
