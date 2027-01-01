// The persons in no public role whom a member's words name, or whom what an act is about names: who they are, and which of
// them the member means.

import { askPersons as askEach, type Chosen, personsToTick } from "@civicsmith/ui-apart";
import { field, type Given, layout, look, type Reading, type RefusalCame, state, together } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked } from "./parts.ts";

/** What is being written: which form; what stands in each of its fields; and whom it is about besides, by their ids: what
 *  the form knows of itself, and those whom the program named as it refused the act. */
export type Naming = {
  readonly of: string;
  readonly each: Readonly<Record<string, string>>;
  readonly about: readonly string[];
} | null;

/** The same with one field's words, those of another form left behind, and with whom it is known to be about. */
export const nowNaming = (
  naming: Naming,
  of: string,
  name: string,
  words: string,
  about: readonly string[] = [],
): Naming => ({
  of,
  each: { ...(naming?.of === of ? naming.each : {}), [name]: words },
  about: [...new Set([...(naming?.of === of ? naming.about : []), ...about])],
});
/** The same once the program refused the act for want of saying that some are meant, whom it names. It judges all that an
 *  act would write, such as whom a need already held follows, which no field here tells of. */
const nowRefused = (naming: Naming, of: string, { items = [] }: RefusalCame): Naming => ({
  of,
  each: naming?.of === of ? naming.each : {},
  about: [...new Set([...(naming?.of === of ? naming.about : []), ...items])],
});

/** Everything written in that form, to look for names in. */
const wordsNaming = (naming: Naming): string =>
  Object.values(naming?.each ?? {})
    .join("\n")
    .trim();
const isNaming = (naming: Naming): naming is NonNullable<Naming> =>
  naming !== null && (wordsNaming(naming) !== "" || naming.about.length > 0);

/** Whom it names, and what tells each from another of their name. */
export type Persons = { readonly given: Answer<"personsNamed">; readonly each: readonly Reading<Chosen>[] };
/** Who they are, asked only while something is written or somebody was named. */
export const askPersons = (naming: Naming, now: () => number) =>
  isNaming(naming)
    ? {
        persons: askEach(
          look(OPS.personsNamed, {
            text: wordsNaming(naming),
            subjects: naming.about.map((entity) => ({ entity })),
          }),
          now,
        ),
      }
    : {};

/** What a form that may name somebody has of it: saying of each person in no public role that they are meant (`shown`);
 *  those the member ticked (`meant`); and what an act of the form does once it was refused, which shows whom the program
 *  named, to be ticked. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
export function whomIn(
  {
    memory: { naming },
    readings: { persons },
    remember,
  }: {
    readonly memory: { readonly naming: Naming };
    readonly readings: { readonly persons?: Reading<Persons | undefined> | undefined };
    readonly remember: (change: { readonly naming: Naming }) => void;
  },
  of: string,
) {
  const read = asked(persons);
  const isThis = isNaming(naming) && naming.of === of;
  const ticks = `${of}-persons`;
  return {
    shown: !isThis
      ? null
      : state(read, (all) => {
          const { choices, more } = personsToTick(all);
          return choices.length === 0
            ? null
            : together(
                field({
                  name: ticks,
                  label: naming.about.length === 0 ? "screen.notes.names-persons" : "screen.project.names-persons",
                  help: "screen.notes.names-persons-help",
                  takes: { any: choices },
                  choices: "plain",
                }),
                more === null ? null : layout("small", more),
              );
        }),
    meant: ({ ticked }: Given): readonly string[] =>
      !isThis || read.is !== "read"
        ? []
        : read.value.given.persons.map(({ person }) => String(person)).filter((one) => ticked(ticks).includes(one)),
    onRefused: {
      refused: (refusal: RefusalCame): void => {
        if (refusal.code === "person_unacknowledged") remember({ naming: nowRefused(naming, of, refusal) });
      },
    },
  };
}
