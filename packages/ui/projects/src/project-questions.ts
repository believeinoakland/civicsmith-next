// Project: its questions, each as strong as the project reads it beside its bar; asking one, drawing on one from
// elsewhere, and those the assistant suggests.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  changed,
  explained,
  field,
  fold,
  form,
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
} from "@civicsmith/ui-shell";
import { choosing } from "./looking.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { courtBefore, line, orNull, sentences, turning, wentFrom, wordsOf } from "./parts.ts";
import { foundIn, from, isIn, openIt, type ProjectView, projectOf, questionNamed } from "./project-seen.ts";
import { strengthOf } from "./strength.ts";
import { takingUp } from "./taking-up.ts";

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

/** How much bears on its claim each way, told alike, of what the member may see. */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
const forAndAgainst = ({ supports, cutsAgainst }: Evidence["reading"]): View =>
  layout(
    "small",
    line(
      said({ key: "screen.project.supported-by", values: { count: supports } }),
      said({ key: "screen.project.cut-against-by", values: { count: cutsAgainst } }),
    ),
  );

const questionRow = (view: ProjectView, one: Evidence): View =>
  row({
    key: one.question,
    mark: withIcon("question"),
    words: questionNamed(one.question, one.words),
    end: openIt(from("question", projectOf(view.address), one.question)),
    says: together(
      strengthOf(one.reading, barNow(view)),
      wentFrom(view, one.reading.removed),
      forAndAgainst(one.reading),
      one.reading.withheld ? layout("small", said("screen.project.rests-on-unseen")) : null,
      stands(one),
    ),
  });

/** The project's bar, for the phrase beside each strength; `null` while it isn't known, when the phrase says no letters. */
const barNow = ({ readings: { bar } }: ProjectView): Bar => (bar.is === "read" ? (bar.value.bar?.bar ?? null) : null);

const listed = (view: ProjectView): View => {
  const { memory, readings, remember } = view;
  return state(readings.evidence, ({ items, next, withheld, sourceWithheld }) =>
    together(
      items.length === 0
        ? layout(
            "note",
            said(withheld || sourceWithheld ? "screen.projects.some-withheld" : "screen.project.questions-none"),
          )
        : layout("sheet", ...items.map((one) => questionRow(view, one))),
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

/** What was asked in the project and it doesn't draw on yet: asking and drawing on are two acts, each the member's. One
 *  concluded since can be drawn on all the same; one put off or dismissed can't, and stands on its own page alone. */
function askedAndNot(view: ProjectView): View | null {
  const { askedHere, drawn } = view.readings;
  if ([askedHere, drawn].some(({ is }) => is === "refused" || is === "unreached"))
    return layout("small", said("screen.project.asked-here-unread"));
  if (askedHere.is !== "read" || drawn.is !== "read") return null;
  const waiting = askedHere.value.items.filter(({ question }) => !drawnOn(view).includes(question));
  const more = askedHere.value.next === null ? null : layout("small", said("screen.project.asked-here-more"));
  if (waiting.length === 0) return more;
  const project = projectOf(view.address);
  return together(
    layout("small", said("screen.project.asked-here")),
    drawn.value.next === null ? null : layout("small", said("screen.project.asked-here-drawn")),
    layout(
      "sheet",
      ...waiting.map(({ question, words, at, state: how }) =>
        row({
          key: question,
          mark: withIcon("question"),
          words: questionNamed(question, words),
          beneath: line(moment(at), how === "open" ? null : tag(codeWord("inquiry", how), { as: "plain" })),
          end: isIn(view) ? drawing(project, question) : null,
        }),
      ),
    ),
    more,
  );
}

// ---- asking one ----

function asking(view: ProjectView): View {
  const { memory, readings, remember } = view;
  const [before, whom] = [courtBefore(readings.court, OPS.openQuestion.name), whomIn(view, "ask")];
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
        paused: (words) => remember({ naming: nowNaming(memory.naming, "ask", "ask", words) }),
      }),
      whom.shown,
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
                  acknowledged: whom.meant(given),
                  drafted: null,
                };
          },
          ...before.after,
          ...whom.onRefused,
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

/** Whether taking a question up may be pressed here. One held to a hidden project is shown to the whole team by it, for
 *  good, which is an act of its own on the question's page; but one of a project that nobody else was ever in stays
 *  held to it. */
function mayStayHeld({ me, readings: { who } }: ProjectView, limited: boolean): boolean {
  return (
    !limited || (who.is === "read" && who.value.given.every(({ member }) => String(member) === String(me?.member)))
  );
}

/** Questions a run over the project surfaced and nobody has taken up, apart from its own and labeled. */
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
const suggested = (view: ProjectView): View | null => {
  const { raised } = view.readings;
  if (raised.is !== "read" || (raised.value.items.length === 0 && view.memory.raisedOn.length === 0)) return null;
  return section(
    "screen.project.suggested",
    together(
      ...raised.value.items.map(({ question, words, at, origin, limited }) => {
        const machine = origin.from === "machine" ? origin : origin.from === "package" ? origin.raised : null;
        return machineWork(
          moment(at),
          questionNamed(question, words),
          machine === null ? null : explained(machine.why),
          isIn(view) && limited ? layout("small", said("screen.project.take-up-shows")) : null,
          isIn(view) && mayStayHeld(view, limited) ? takingUp(view, question) : null,
          layout("acts", openIt(from("question", projectOf(view.address), question))),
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
