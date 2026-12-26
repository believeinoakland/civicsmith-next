// The screen of one question, as a whole: its words and what became of it; its strength; the reading shown, with what
// supports it and what cuts against it; what was concluded; what was done to it; and the ways on.

import {
  type Ask,
  called,
  heading,
  layout,
  link,
  type Screen,
  said,
  screenAddress,
  state,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { concluded } from "./concluded.ts";
import { head, history } from "./head.ts";
import { evidence } from "./legs.ts";
import { AT, valueIn } from "./parts.ts";
import { readingChosen, readingIs } from "./readings.ts";
import {
  asks,
  BEGINS,
  type Memory,
  type Naming,
  projectName,
  type Question,
  type QuestionView,
  type Reads,
  readingShown,
  type Shown,
  shownOf,
} from "./seen.ts";
import { restsOn, strengthShown, whatIf } from "./strength.ts";
import { tensionsOn } from "./tension.ts";

/** The ways on from a question: bringing in a source for it, what is held and not vouched for yet, asking the record, and
 *  what it is connected with. */
const waysOn = (question: string): View =>
  layout(
    "links",
    link(screenAddress(AT.add, { subject: question }), withIcon("add", said("screen.question.to-add"))),
    link(screenAddress(AT.held, { subject: question }), withIcon("hold", said("screen.question.to-held"))),
    link(screenAddress(AT.ask, { subject: question }), withIcon("search", said("screen.question.to-ask"))),
    link(screenAddress(AT.explore, { subject: question }), withIcon("connection", said("screen.question.to-explore"))),
  );

/** What the reading shown holds, and what it is worth. */
function read(view: QuestionView, question: Question, shown: Shown): View {
  const legs = shownOf(shown.basis.legs, view.memory.every);
  const { within } = view.address;
  return together(
    strengthShown(view, question, shown),
    evidence(
      view,
      question,
      shown,
      together(readingChosen(view, shown), readingIs(view, shown)),
      together(restsOn(question, shown), whatIf(view, question, shown)),
    ),
    concluded(view, question),
    within === null
      ? null
      : tensionsOn(shown, legs, { conclusion: { question: question.question, project: within } }, "conclusion"),
  );
}

const drawn = (view: QuestionView, question: Naming<Question>): View => {
  const shown = readingShown(view, question);
  const { given } = question;
  const { within } = view.address;
  const stance = view.readings.stance;
  return together(
    head(view, question, shown.is === "read" ? shown.value : null),
    // Where the project's own stance can't be read, why stands first, and the question is shown as the team has it.
    within !== null && stance !== undefined && stance.is !== "read" && stance.is !== "waiting"
      ? layout(
          "stack",
          state(stance, () => null),
          layout("small", said("screen.question.as-the-team")),
        )
      : null,
    state(shown, (one) => read(view, given, one)),
    shown.is === "read" ? history(view, given, shown.value) : null,
    waysOn(given.question),
  );
};

// canon:vcecev — Question
export const question: Screen<Reads, Memory> = {
  id: "question",
  at: AT.question,
  frame: "working",
  title: "screen.question.title",
  place: "projects",
  opens: ["question"],
  named: ({ readings }) => {
    const words = valueIn(readings.question)?.given.words;
    return words === undefined ? null : written(words);
  },
  path: (view) => {
    const { within } = view.address;
    const name = projectName(view);
    return within === null
      ? []
      : [
          {
            words: name === null ? said("screen.question.a-project") : called(name),
            to: `/app/project/${encodeURIComponent(within)}`,
          },
        ];
  },
  memory: BEGINS,
  asks: (address, memory) => asks(address, memory) as { readonly [Name in keyof Reads]: Ask<Reads[Name]> },
  draw: (view) =>
    view.readings.question.is === "read"
      ? drawn(view, view.readings.question.value)
      : together(
          heading("screen.question.purpose", "screen.question.title"),
          state(view.readings.question, () => null),
        ),
};
