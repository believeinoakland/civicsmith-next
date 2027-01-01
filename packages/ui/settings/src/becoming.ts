// Making an observation, a hunch or a question from a private note. The thing is made by its own act, in words the member
// can change first; the note stays theirs, and keeps what came of it by a second act of theirs.

import type { Note } from "@civicsmith/slice-understanding";
import { type Chosen, personsToTick } from "@civicsmith/ui-apart";
import {
  act,
  empty,
  field,
  form,
  type Given,
  layout,
  type Phrase,
  type Reading,
  type ScreenView,
  said,
  state,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Memory } from "./notes.ts";
import { type Answer, OPS } from "./ops.ts";
import { done, orNull } from "./parts.ts";

/** Whom the words name, and what tells each from another of their name. */
type PersonsRead = { readonly given: Answer<"personsNamed">; readonly each: readonly Reading<Chosen>[] };
export type NotesRead = {
  readonly notes: Answer<"notes">;
  readonly court: Answer<"courtNotice">;
  readonly questions?: Answer<"questions">;
  readonly persons?: PersonsRead;
};
export type NotesView = ScreenView<NotesRead, Memory>;
/** What is asked only while something is made that needs it. */
const personsIn = ({ readings }: NotesView) => (readings.persons ?? { is: "waiting" }) as Reading<PersonsRead>;
const questionsIn = ({ readings }: NotesView) =>
  (readings.questions ?? { is: "waiting" }) as Reading<Answer<"questions">>;

const INTO = {
  observation: { words: "screen.notes.into-observation", means: "screen.notes.into-observation-means" },
  hunch: { words: "screen.notes.into-hunch", means: "screen.notes.into-hunch-means" },
  question: { words: "screen.notes.into-question", means: "screen.notes.into-question-means" },
} as const satisfies Readonly<Record<string, { readonly words: Phrase; readonly means: Phrase }>>;
type Into = keyof typeof INTO;
const isInto = (value: string): value is Into => value in INTO;

/** The note that something is made from; what it is to be; the words asked about, for the
 *  persons they may name; and what was made, by its id. */
export type Becoming = {
  readonly from: string | null;
  readonly into: Into | null;
  readonly naming: string | null;
  readonly made: string | null;
};
export const NOTHING_MADE: Becoming = { from: null, into: null, naming: null, made: null };

/** What a note became, by the kind its id tells. */
const KINDS: Readonly<Record<string, { readonly kind: string; readonly words: Phrase }>> = {
  INQ: { kind: "question", words: "screen.notes.a-question" },
  HYP: { kind: "hypothesis", words: "screen.notes.a-hunch" },
};
export function thingMade(id: string): View {
  const { kind, words } = KINDS[id.split("-")[0] ?? ""] ?? {
    kind: "observation",
    words: "screen.notes.an-observation" as const,
  };
  return thing({ kind, id, name: said(words), card: [said(words)] });
}

/** A question and a hunch are one line. */
const onOneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

const wordsField = ({ remember }: NotesView, name: string, label: Phrase, starts: string, asksWhom: boolean): View =>
  field({
    name,
    label,
    help: "screen.notes.words-yours",
    takes: asksWhom ? "line" : "lines",
    ownWords: true,
    starts,
    ...(asksWhom && { paused: (value: string) => remember({ naming: orNull(value) }) }),
  });

/** Saying of each person in no public role whom the words name that they are meant. */
// canon:cvxbqn — Informing once, at the act, is respect
// canon:b2hfhj — There is one entity per person across every role and every source
const personsField = (view: NotesView, name: string): View | null =>
  view.memory.naming === null
    ? null
    : state(personsIn(view), (read) => {
        const { choices, more } = personsToTick(read);
        return choices.length === 0
          ? null
          : together(
              field({
                name: `${name}-persons`,
                label: "screen.notes.names-persons",
                help: "screen.notes.names-persons-help",
                takes: { any: choices },
                choices: "plain",
              }),
              more === null ? null : layout("small", more),
            );
      });
const personsMeant = (view: NotesView, name: string, { ticked }: Given): readonly string[] => {
  const persons = personsIn(view);
  if (persons.is !== "read") return [];
  const meant = ticked(`${name}-persons`);
  return persons.value.given.persons.map(({ person }) => String(person)).filter((one) => meant.includes(one));
};

// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
function observation(view: NotesView, { note, text }: Note): View {
  const name = `observed-${note}`;
  return form(
    layout("note", said("screen.notes.saw-only")),
    wordsField(view, name, "screen.notes.observation-words", text, false),
    field({ name: `${name}-day`, label: "screen.add.seen-day", takes: "day" }),
    field({ name: `${name}-where`, label: "screen.add.where", takes: "line", ownWords: true }),
    field({
      name: `${name}-basis`,
      label: "screen.add.basis",
      help: "screen.add.basis-help",
      takes: "line",
      ownWords: true,
    }),
    act(OPS.recordObservation, {
      label: "screen.add.record",
      tone: "primary",
      args: ({ typed }) => {
        const [words, day, basis] = [typed(name), typed(`${name}-day`), typed(`${name}-basis`).trim()];
        if (words.trim() === "") return { missing: "screen.notes.words-needed" };
        if (day === "") return { missing: "screen.add.seen-day-needed" };
        if (basis === "") return { missing: "screen.add.basis-needed" };
        return {
          words,
          observedAt: {
            value: day,
            precision: "day",
            zone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          where: orNull(typed(`${name}-where`)),
          basis,
          relays: null,
          project: null,
          draft: null,
        };
      },
      then: ({ written: made }) => view.remember({ made: made.observation }),
    }),
  );
}

function hunch(view: NotesView, { note, text }: Note): View {
  const name = `hunch-${note}`;
  return state(questionsIn(view), ({ items, next }) =>
    items.length === 0
      ? empty("screen.notes.no-question")
      : form(
          field({
            name: `${name}-question`,
            label: "screen.notes.hunch-on",
            ...(next !== null && { help: "screen.notes.hunch-on-newest" as const }),
            takes: { one: items.map(({ question, words }) => ({ value: question, words: written(words) })) },
            choices: "menu",
          }),
          wordsField(view, name, "screen.notes.hunch-words", onOneLine(text), true),
          personsField(view, name),
          act(OPS.holdHypothesis, {
            label: "screen.notes.hunch-keep",
            tone: "primary",
            args: (given) => {
              const [question, words] = [given.chosen(`${name}-question`), given.typed(name).trim()];
              if (question === null) return { missing: "screen.notes.hunch-on-needed" };
              if (words === "") return { missing: "screen.notes.words-needed" };
              return {
                question,
                project: null,
                fromFinding: null,
                kind: "other" as const,
                statement: { words, drafted: null },
                joins: null,
                about: [],
                acknowledged: personsMeant(view, name, given),
              };
            },
            then: ({ written: made }) => view.remember({ made: made.hypothesis.hypothesis }),
          }),
        ),
  );
}

function question(view: NotesView, { note, text }: Note): View {
  const name = `question-${note}`;
  return form(
    layout("note", said("screen.notes.question-says")),
    wordsField(view, name, "screen.notes.question-words", onOneLine(text), true),
    personsField(view, name),
    act(OPS.openQuestion, {
      tone: "primary",
      args: (given) => {
        const words = given.typed(name).trim();
        return words === ""
          ? { missing: "screen.notes.words-needed" }
          : {
              question: words,
              project: null,
              about: [],
              requirement: null,
              acknowledged: personsMeant(view, name, given),
              drafted: null,
            };
      },
      then: ({ written: made }) => view.remember({ made: made.question }),
    }),
  );
}
const FORMS: Readonly<Record<Into, (view: NotesView, note: Note) => View>> = { observation, hunch, question };

/** What stands with a note that something is being made from. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
export function becoming(view: NotesView, note: Note): View {
  const { memory, remember } = view;
  const { into, made } = memory;
  if (made !== null)
    return layout(
      "stack",
      done("screen.notes.made", thingMade(made)),
      layout("note", said("screen.notes.made-says")),
      act(OPS.noteBecame, {
        label: "screen.notes.became-act",
        args: () => ({ note: note.note, made }),
        then: () => remember(NOTHING_MADE),
      }),
    );
  return layout(
    "stack",
    field({
      name: `into-${note.note}`,
      label: "screen.notes.into",
      help: "screen.notes.into-help",
      takes: {
        one: Object.entries(INTO).map(([value, { words, means }]) => ({ value, words: said(words), means })),
      },
      choices: "plain",
      atOnce: {
        stands: into ?? "",
        choose: (value) => {
          if (isInto(value))
            remember({ into: value, naming: value === "observation" ? null : orNull(onOneLine(note.text)) });
        },
      },
    }),
    into === null ? null : FORMS[into](view, note),
  );
}
