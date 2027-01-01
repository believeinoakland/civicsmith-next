// A cell of a table of acts, and a group's value, which is one too: who it names, by which rule, and its code in words.
// What the table holds are ids and codes, and none of them is ever shown.

import { codeWord, say } from "@civicsmith/edge-words";
import type { Norm } from "@civicsmith/substrate-norms";
import {
  type Ask,
  called,
  link,
  type Reading,
  said,
  strong,
  taken,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import {
  dateShown,
  documentNamed,
  entityNamed,
  type Ids,
  inLine,
  labelIn,
  type Names,
  namedWith,
  powerAt,
  standardAt,
  UNTOLD,
  wordFor,
} from "./parts.ts";
import { askNorm, provision } from "./standard-page.ts";

/** A cell with the column it stands in. */
export type CellAt = readonly [column: string, value: string];
/** What cells are named by: the entities, documents and events, and the rules by their ids. */
export type Naming = { readonly names: Names; readonly rules: ReadonlyMap<string, Reading<Norm>> };
/** An answer with what its cells are named by. */
export type WithCells<T> = Naming & { readonly given: T };

/** The values of one cell, which stands for several joined by a semicolon. */
const several = (value: string): readonly string[] => value.split("; ");
// A place in a rule may hold a semicolon itself, so what a rule's cell is of is split only where another begins.
const provisions = (value: string): readonly string[] => value.split(/; (?=[A-Z]{3,5}-|\{)/);
/** A power that rests on no rule is named by itself, one that a document gives by that, and a clause by where it stands. */
const isRule = (value: string): boolean => !/^(?:DUT-|INFO-|\{)/.test(value);
const ruleIn = (value: string): readonly [rule: string, place: string | null] => {
  const at = value.indexOf("#");
  return at === -1 ? [value, null] : [value.slice(0, at), String(JSON.parse(value.slice(at + 1)))];
};
const rulesIn = (cells: readonly CellAt[]): readonly string[] => [
  ...new Set(
    cells.flatMap(([column, value]) =>
      column === "provision" ? provisions(value).flatMap((one) => (isRule(one) ? [ruleIn(one)[0]] : [])) : [],
    ),
  ),
];
const isWho = (column: string): boolean => column === "decider" || column === "subject";

/** Asks for something that has such cells, and for all that they name. */
export const askCells = <T>(
  ask: Ask<T>,
  cells: (given: T) => readonly CellAt[],
  more: (given: T) => Ids = () => ({}),
): Ask<WithCells<T>> =>
  taken(
    namedWith(
      ask,
      (given) => {
        const { entities = [], documents = [], ...rest } = more(given);
        const all = cells(given);
        return {
          ...rest,
          entities: [...entities, ...all.flatMap(([column, value]) => (isWho(column) ? several(value) : []))],
          documents: [
            ...documents,
            ...all.flatMap(([column, value]) =>
              column === "provision" ? provisions(value).filter((one) => one.startsWith("INFO-")) : [],
            ),
          ],
        };
      },
      (given) => rulesIn(cells(given)).map((id) => taken(askNorm(id), ({ norm }) => norm)),
    ),
    ({ given, names, beside }) => ({
      given,
      names,
      rules: new Map(
        rulesIn(cells(given)).map((id, nth): readonly [string, Reading<Norm>] => [id, beside[nth] ?? WAITING]),
      ),
    }),
  );
const WAITING = { is: "waiting" } as const;

/** What a cell says, in the words of whoever owns its codes. */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export function cellNamed(naming: Naming, column: string, value: string): View {
  switch (column) {
    case "decider":
    case "subject":
      return listed(several(value).map((id) => entityNamed(naming.names, id)));
    case "provision":
      return listed(provisions(value).map((one) => ruleNamed(naming, one)));
    case "date":
    case "month":
    case "year":
      return dateShown(value);
    case "reason":
      return written(value);
    case "subject_class":
      if (value === "not stated") return said("screen.calculation.acts-not-stated");
      return coded("entities", value);
    case "relationship":
      if (value === "none held") return said("screen.calculation.acts-none-held");
      return coded("organisations", value);
    case "act":
      return coded("time", value);
    case "decision":
      return coded("office-acts", value);
    // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
    case "state":
      return value === "overdue"
        ? together(said(codeWord("obligations", value)), called(": "), said("screen.calculation.acts-overdue"))
        : coded("obligations", value);
    default:
      return coded("acts-table", value);
  }
}
const listed = (all: readonly View[]): View =>
  together(...all.flatMap((one, nth) => (nth === 0 ? [one] : [called(", "), one])));
/** Codes in words. What a table that was read in calls a class is no code, and stands as it was written there. */
function coded(vocabulary: string, value: string): View {
  const words = several(value).map((one) => wordFor(vocabulary, one));
  return listed(words.every((one) => one !== null) ? words.map((one) => said(one)) : [called(value)]);
}
function ruleNamed({ names, rules }: Naming, value: string): View {
  if (value.startsWith("INFO-")) return documentNamed(names, value);
  if (value.startsWith("DUT-")) return link(powerAt(value), said("screen.calculation.acts-other-ground"));
  if (!isRule(value)) return called(clauseOf(value));
  const [id, place] = ruleIn(value);
  const rule = rules.get(id);
  return inLine(
    link(
      standardAt(id),
      rule?.is === "read"
        ? called(rule.value.citation)
        : said(UNTOLD[rule === undefined || rule.is === "waiting" ? "waiting" : "unread"]),
    ),
    provision(place),
  );
}
/** Where in its contract a clause stands. */
const clauseOf = (value: string): string => {
  const clause: unknown = JSON.parse(value);
  return typeof clause === "object" && clause !== null && "path" in clause ? String(clause.path) : value;
};

/** A column's name in words; a class that a table read in gave, by its heading there. */
export const columnNamed = (column: string, heading: string | null): View => {
  const word = wordFor("acts-table", column);
  return heading !== null || word === null ? called(heading ?? column) : said(word);
};
/** The same as text, for words that are recorded with a result. */
export const columnText = (column: string, heading: string | null): string => {
  const word = wordFor("acts-table", column);
  return heading ?? (word === null ? column : say(word));
};

/** A cell as text, for what is told of a button: who and which rule by name, and a code in words. */
export function cellText({ names, rules }: Naming, column: string, value: string): string {
  const [vocabulary] = VOCABULARIES.find(([, columns]) => columns.includes(column)) ?? [];
  const text = (one: string): string => {
    if (isWho(column)) return labelIn(names, one) ?? say("screen.subject.no-name");
    const word = vocabulary === undefined ? null : wordFor(vocabulary, one);
    return word === null ? one : say(word);
  };
  if (column !== "provision") return several(value).map(text).join(", ");
  return provisions(value)
    .flatMap((one) => {
      if (!isRule(one)) return [];
      const [id, place] = ruleIn(one);
      const rule = rules.get(id);
      return rule?.is === "read" ? [[rule.value.citation, place ?? ""].join(" ").trim()] : [];
    })
    .join(", ");
}
const VOCABULARIES: readonly (readonly [vocabulary: string, columns: readonly string[]])[] = [
  ["entities", ["subject_class"]],
  ["organisations", ["relationship"]],
  ["time", ["act"]],
  ["obligations", ["state"]],
  ["office-acts", ["decision"]],
];

/** A group of acts by its values, each beside its column. */
export const groupNamed = (
  naming: Naming,
  cells: readonly CellAt[],
  headingOf: (column: string) => string | null,
): ViewPart =>
  inLine(
    ...cells.map(([column, value]) =>
      together(columnNamed(column, headingOf(column)), called(": "), strong(cellNamed(naming, column, value))),
    ),
  );
