// Project: its questions, each as strong as the project reads it beside its bar; asking one, drawing on one from
// elsewhere, and those the assistant suggests.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  changed,
  field,
  fold,
  form,
  type Given,
  layout,
  machineWork,
  moment,
  row,
  said,
  section,
  state,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { choosing } from "./looking.ts";
import { type Answer, OPS } from "./ops.ts";
import { courtBefore, line, orNull, sentences, turning, wordsOf } from "./parts.ts";
import { foundIn, from, isIn, openIt, type ProjectView, personsIn, projectOf, questionNamed } from "./project-seen.ts";
import { strengthOf } from "./strength.ts";

type Evidence = Answer<"whereEvidenceStands">["items"][number];
type Bar = Parameters<typeof strengthOf>[1];

/** Where the project stands on a question, where that is more than working on it: concluded, or set aside and why. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
function stands({ state: how, conclusion, aside, lookAgain }: Evidence): View | null {
  const since = conclusion ?? aside;
  return together(
    how === "open"
      ? null
      : layout(
          "small",
          sentences(
            tag(codeWord("project-stances", how), { as: how === "concluded" ? "good" : "plain" }),
            since === null
              ? null
              : line(said({ key: "screen.project.by", values: { member: since.by } }), moment(since.at)),
          ),
        ),
    aside === null ? null : wordsOf(aside.why),
    lookAgain === true ? changed("screen.project.look-again", said("screen.project.look-again-is")) : null,
    lookAgain === null ? layout("small", undetermined(said("screen.project.look-again-untold"))) : null,
  );
}

const questionRow = (project: string, bar: Bar, one: Evidence): View =>
  row({
    key: one.question,
    mark: withIcon("question"),
    words: questionNamed(one.question, one.words),
    end: openIt(from("question", project, one.question)),
    says: together(
      strengthOf(one.reading, bar),
      one.reading.withheld ? layout("small", said("screen.project.rests-on-unseen")) : null,
      stands(one),
    ),
  });

/** The project's bar, for the phrase beside each strength; `null` while it isn't known, when the phrase says no letters. */
const barNow = ({ readings: { bar } }: ProjectView): Bar => (bar.is === "read" ? (bar.value.bar?.bar ?? null) : null);

const listed = (view: ProjectView): View => {
  const { address, memory, readings, remember } = view;
  return state(readings.evidence, ({ items, next, withheld, sourceWithheld }) =>
    together(
      items.length === 0
        ? layout("note", said(withheld ? "screen.projects.some-withheld" : "screen.project.questions-none"))
        : layout("sheet", ...items.map((one) => questionRow(projectOf(address), barNow(view), one))),
      items.length > 0 && (withheld || sourceWithheld) ? layout("small", said("screen.projects.some-withheld")) : null,
      turning("evidence", memory.evidenceOn, next, (evidenceOn) => remember({ evidenceOn })),
    ),
  );
};

// ---- drawing on one ----

const drawing = (project: string, question: string): View =>
  act(OPS.drawOn, {
    key: `draw-${question}`,
    label: "screen.project.draw-on",
    args: () => ({ project, question }),
  });
const drawnOn = ({ readings: { drawn } }: ProjectView): readonly string[] =>
  drawn.is === "read" ? drawn.value.items.map(({ question }) => String(question)) : [];

/** What was asked in the project and it doesn't draw on yet: asking and drawing on are two acts, each the member's. */
function askedAndNot(view: ProjectView): View | null {
  const { askedHere } = view.readings;
  if (askedHere.is !== "read" || view.readings.drawn.is !== "read") return null;
  const waiting = askedHere.value.items.filter(({ question }) => !drawnOn(view).includes(question));
  if (waiting.length === 0) return null;
  const project = projectOf(view.address);
  return together(
    layout("small", said("screen.project.asked-here")),
    layout(
      "sheet",
      ...waiting.map(({ question, words, at }) =>
        row({
          key: question,
          mark: withIcon("question"),
          words: questionNamed(question, words),
          beneath: moment(at),
          end: isIn(view) ? drawing(project, question) : null,
        }),
      ),
    ),
  );
}

// ---- asking one ----

/** Saying of each person in no public role whom the words name that they are meant. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
const persons = (view: ProjectView): View | null =>
  view.memory.naming === null
    ? null
    : state(personsIn(view), ({ persons: all }) =>
        all.length === 0
          ? null
          : field({
              name: "ask-persons",
              label: "screen.notes.names-persons",
              help: "screen.notes.names-persons-help",
              takes: { any: all.map(({ person, label }) => ({ value: person, words: called(label) })) },
              choices: "plain",
            }),
      );
const meant = (view: ProjectView, { ticked }: Given): readonly string[] => {
  const read = personsIn(view);
  return read.is !== "read"
    ? []
    : read.value.persons.map(({ person }) => String(person)).filter((one) => ticked("ask-persons").includes(one));
};

function asking(view: ProjectView): View {
  const { readings, remember } = view;
  const before = courtBefore(readings.court, OPS.openQuestion.name);
  return fold(
    "ask",
    "screen.project.ask",
    form(
      field({
        name: "ask",
        label: "screen.project.ask-words",
        help: ["screen.project.ask-help", "screen.project.ask-who-sees"],
        takes: "line",
        ownWords: true,
        paused: (words) => remember({ naming: orNull(words) }),
      }),
      persons(view),
      before.note,
      layout(
        "acts",
        act(OPS.openQuestion, {
          label: "screen.project.ask",
          tone: "primary",
          reason: "none",
          args: (given) => {
            const question = orNull(given.typed("ask"));
            return question === null
              ? { missing: "screen.project.ask-needed" }
              : {
                  question,
                  project: projectOf(view.address),
                  about: [],
                  requirement: null,
                  acknowledged: meant(view, given),
                  drafted: null,
                };
          },
          ...before.after,
          then: () => remember({ naming: null }),
        }),
      ),
    ),
  );
}

const elsewhere = (view: ProjectView): View =>
  fold(
    "draw-on",
    "screen.project.draw-from-elsewhere",
    together(
      layout("note", said("screen.project.draw-says")),
      choosing({
        of: "question",
        label: "screen.project.draw-words",
        looking: view.memory.looking,
        found: foundIn(view),
        already: drawnNow(view),
        look: (looking) => view.remember({ looking }),
        take: (id) => drawing(projectOf(view.address), id),
      }),
    ),
  );
/** Those it draws on now: one it left can be drawn on again. */
const drawnNow = ({ readings: { drawn } }: ProjectView): readonly string[] =>
  drawn.is === "read"
    ? drawn.value.items.filter(({ state: how }) => how !== "left").map(({ question }) => String(question))
    : [];

// ---- what the assistant suggests ----

/** Questions a run over the project surfaced and nobody has taken up, apart from its own and labeled. */
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
const suggested = (view: ProjectView): View | null => {
  const { raised } = view.readings;
  if (raised.is !== "read" || (raised.value.items.length === 0 && view.memory.raisedOn.length === 0)) return null;
  return section(
    "screen.project.suggested",
    together(
      ...raised.value.items.map(({ question, words, at, origin }) => {
        const why = origin.from === "machine" ? origin.why : origin.from === "package" ? origin.raised?.why : null;
        return machineWork(
          moment(at),
          questionNamed(question, words),
          why ? written(why) : null,
          layout(
            "acts",
            isIn(view)
              ? act(OPS.takeUpQuestion, {
                  key: question,
                  label: "screen.project.take-up",
                  reason: "none",
                  args: () => ({ question, words: null, acknowledged: [] }),
                })
              : null,
            openIt(from("question", projectOf(view.address), question)),
          ),
        );
      }),
      turning("raised", view.memory.raisedOn, raised.value.next, (raisedOn) => view.remember({ raisedOn })),
    ),
    { means: "screen.project.suggested-means" },
  );
};

// canon:e7r034 — Project
export const questions = (view: ProjectView): View =>
  together(
    section(
      "screen.project.questions",
      together(listed(view), askedAndNot(view), ...(isIn(view) ? [asking(view), elsewhere(view)] : [])),
      { means: "screen.project.questions-means" },
    ),
    suggested(view),
  );
