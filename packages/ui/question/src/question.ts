// The screen of one question, as a whole: its words and what became of it; its strength; the reading shown, with what
// supports it and what cuts against it; what was concluded, and concluding; what else changes or ends it; what was done to
// it; and the ways on.

import {
  type Ask,
  askedHere,
  called,
  heading,
  layout,
  link,
  row,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { readings } from "./accounts.ts";
import { courtOver, isLive, isWorked, mayDo } from "./acting.ts";
import { more, returning } from "./changing.ts";
import { cite, citingFrom } from "./citing.ts";
import { concluded, decidedBefore } from "./concluded.ts";
import { concluding } from "./concluding.ts";
import { doing } from "./doing.ts";
import { grouping } from "./grouping.ts";
import { head, history } from "./head.ts";
import { hunches } from "./hunches.ts";
import { citeImported } from "./imported.ts";
import { evidence } from "./legs.ts";
import { OPS } from "./ops.ts";
import { AT, valueIn } from "./parts.ts";
import { readingChosen, readingIs } from "./readings.ts";
import { around, frozen } from "./relies.ts";
import { secondLook } from "./second-look.ts";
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
} from "./seen.ts";
import { restsOn, strengthShown, whatIf } from "./strength.ts";
import { leaningOn, waiting } from "./waiting.ts";
import { putBack } from "./working.ts";

/** The ways on from a question: bringing in a source for it, what is held and not vouched for yet, asking the record,
 *  what it is connected with, the plans about it with opening one for whoever may (`ui/matter`), and, where a project's
 *  reading of it is shown, that project's cases (`ui/case`). */
const waysOn = (me: QuestionView["me"], question: string, project: string | null): View =>
  layout(
    "links",
    link(screenAddress(AT.add, { subject: question }), withIcon("add", said("screen.question.to-add"))),
    link(screenAddress(AT.held, { subject: question }), withIcon("hold", said("screen.question.to-held"))),
    link(screenAddress(AT.ask, { subject: question }), withIcon("search", said("screen.question.to-ask"))),
    link(screenAddress(AT.explore, { subject: question }), withIcon("connection", said("screen.question.to-explore"))),
    // canon:k78vkr — The member opens a plan while the inquiry is still young, and sees what it rests on
    // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
    link(
      screenAddress(AT.plans, { subject: question }),
      withIcon(
        "plan",
        said(
          me?.active === true && me.capabilities.includes("contribute")
            ? "screen.plan.begin"
            : "screen.plan.list-of-question",
        ),
      ),
    ),
    project === null
      ? null
      : link(`/app/case/${encodeURIComponent(project)}`, withIcon("case", said("screen.question.to-case"))),
  );

/** What the reading shown holds, and what it is worth. */
function read(view: QuestionView, naming: Naming<Question>, shown: Shown): View {
  const question = naming.given;
  const over = together(readingChosen(view, shown), readingIs(view, question, shown));
  const isBlank = isLive(shown) && isWorked(question) && shown.basis.legs.length === 0 && !shown.basis.withheld;
  return together(
    isBlank ? null : strengthShown(view, question, shown),
    waiting(view, naming),
    grouping(view, question, shown),
    isBlank
      ? together(over, bringingIn(view, question, shown), citeImported(view, question))
      : evidence(
          view,
          question,
          shown,
          together(over, isLive(shown) && shown.basis.legs.length > 0 ? courtOver(view, OPS.withdrawLeg) : null),
          together(restsOn(view, question, shown), cite(view, question, shown), whatIf(view, question, shown)),
          citeImported(view, question),
        ),
    putBack(view, question),
    hunches(view, naming),
    leaningOn(view, question, shown),
    readings(view, naming, shown),
    around(view, naming),
    frozen(view, naming),
    secondLook(view, question),
    concluded(view, naming),
    concluding(view, naming),
    decidedBefore(view, naming),
    more(view, naming),
    doing(view, question),
    askedBesides(view),
  );
}
/** What was asked about it that no part of this page asks for. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
function askedBesides(view: QuestionView): View | null {
  const besides = askedHere(view, { but: ["next_step", "hypotheses", "versions"] });
  return besides === null ? null : section("screen.shell.asked-besides", besides);
}

/** What stands in place of the evidence while nothing is cited: that a source comes first, and the ways to one. */
function bringingIn(view: QuestionView, question: Question, shown: Shown): View {
  const ways =
    view.memory.citing === null
      ? layout(
          "sheet",
          row({
            key: "bring-new",
            mark: withIcon("capture", called("")),
            words: said("screen.question.bring-new"),
            end: link(
              screenAddress(AT.add, { subject: question.question }),
              withIcon("capture", said("screen.question.add-document")),
              { as: "primary" },
            ),
          }),
          !mayDo(view, OPS.citeLeg)
            ? null
            : row({
                key: "bring-held",
                mark: withIcon("search", called("")),
                words: said("screen.question.bring-held"),
                end: citingFrom(view, "screen.question.bring-find"),
              }),
        )
      : cite(view, question, shown);
  return section("screen.question.bring", layout("stack", layout("note", said("screen.question.bring-says")), ways));
}

const drawn = (view: QuestionView, question: Naming<Question>): View => {
  const shown = readingShown(view, question);
  const { given } = question;
  const { within } = view.address;
  const stance = view.readings.stance;
  return together(
    head(view, question, shown.is === "read" ? shown.value : null),
    returning(view, given),
    // Where the project's own stance can't be read, why stands first, and the question is shown as the team has it.
    within !== null && stance !== undefined && stance.is !== "read" && stance.is !== "waiting"
      ? layout(
          "stack",
          state(stance, () => null),
          layout("small", said("screen.question.as-the-team")),
        )
      : null,
    // Nor does what can't be read of one version take the rest of the page with it.
    shown.is === "read" && shown.value.inPlaceOf !== null
      ? layout(
          "stack",
          state(shown.value.inPlaceOf, () => null),
          layout(
            "small",
            said(view.memory.reading === null ? "screen.question.stood-on-unread" : "screen.question.chosen-unread"),
          ),
        )
      : null,
    state(shown, (one) => read(view, question, one)),
    shown.is === "read" ? history(view, given, shown.value) : null,
    waysOn(view.me, given.question, stance?.is === "read" ? within : null),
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
  asks: (address, memory, _me, _beside, now) =>
    asks(address, memory, now) as { readonly [Name in keyof Reads]: Ask<Reads[Name]> },
  draw: (view) =>
    view.readings.question.is === "read"
      ? drawn(view, view.readings.question.value)
      : together(
          heading("screen.question.purpose", "screen.question.title"),
          state(view.readings.question, () => null),
        ),
};
