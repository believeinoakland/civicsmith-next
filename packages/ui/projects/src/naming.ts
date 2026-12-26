// The persons in no public role whom a member's words name: who they are, and which of them the member means.

import { called, field, type Given, type Reading, state, type View } from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";

/** What is being written: which form, and what stands in each of its fields. */
export type Naming = { readonly of: string; readonly each: Readonly<Record<string, string>> } | null;
type Persons = Reading<Answer<"personsNamed">>;

/** The same with one field's words, those of another form left behind. */
export const nowNaming = (naming: Naming, of: string, name: string, words: string): Naming => ({
  of,
  each: { ...(naming?.of === of ? naming.each : {}), [name]: words },
});
/** Everything written in that form, to look for names in. */
export const wordsNaming = (naming: Naming): string | null =>
  naming === null ? null : Object.values(naming.each).join("\n").trim() || null;

/** Saying of each person in no public role whom the words name that they are meant. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const personsNamed = (naming: Naming, of: string, read: Persons): View | null =>
  naming?.of !== of || wordsNaming(naming) === null
    ? null
    : state(read, ({ persons: all }) =>
        all.length === 0
          ? null
          : field({
              name: `${of}-persons`,
              label: "screen.notes.names-persons",
              help: "screen.notes.names-persons-help",
              takes: { any: all.map(({ person, label }) => ({ value: person, words: called(label) })) },
              choices: "plain",
            }),
      );
/** Those the member ticked. */
export const meant = (of: string, read: Persons, { ticked }: Given): readonly string[] =>
  read.is !== "read"
    ? []
    : read.value.persons.map(({ person }) => String(person)).filter((one) => ticked(`${of}-persons`).includes(one));
