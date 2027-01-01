// The question itself: its words, who opened it and for which project, how it came to be and what became of it, how far
// the member has come with it, and what was done to it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  explained,
  facts,
  fold,
  heading,
  layout,
  list,
  moment,
  origin,
  type Phrase,
  quiet,
  type Reading,
  row,
  said,
  state,
  steps,
  strong,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import {
  asked,
  byWhom,
  documentName,
  joined,
  line,
  projectNamed,
  sentences,
  space,
  turning,
  valueIn,
} from "./parts.ts";
import {
  entitiesOf,
  headKnown,
  type Naming,
  projectName,
  type Question,
  type QuestionView,
  type Shown,
  stanceIn,
} from "./seen.ts";
import { type Known, labelsAsk, saidOf, targetOf, toldOf } from "./targets.ts";

type Act = Answer<"questionHistory">["items"][number];
type Raised = Extract<Question["origin"], { readonly from: "machine" }>;

/** A question named here by its id, by its words where they are read. */
export const questionAt = (id: string, known: Known): View => {
  const read = toldOf(known, id, "question")?.question;
  const name = read === undefined ? said("screen.question.a-question") : written(read.words);
  return thing({ kind: "question", id, name, card: [name, said("screen.question.card")] });
};

/** That the machine raised it, and at whose request, where that is told: while the question stands in the machine's words
 *  (`MachineRaised` of `slice/question-keeping`). Where it isn't told nothing says so. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const raisedAt = ({ askedBy }: Raised): View =>
  said(
    askedBy === null
      ? "screen.question.surfaced"
      : { key: "screen.question.surfaced-at-request", values: { member: askedBy } },
  );

/** The question's words, and under them who opened it, when, and for which project. */
function named(
  view: QuestionView,
  known: Known,
  { askedBy, at, words, askedIn, origin: from, limited, drafted }: Question,
): View {
  const within = view.address.within;
  const project = within ?? askedIn;
  const name = written(words);
  return heading("screen.question.purpose", { thing: name, card: [name, said("screen.question.card")] }, [
    line(
      from.from === "machine" && askedBy === null
        ? together(raisedAt(from), space, moment(at))
        : together(said("screen.question.opened-by"), space, byWhom(askedBy, at)),
      project === null
        ? null
        : projectNamed(
            project,
            project === within ? projectName(view) : (toldOf(known, project, "project")?.project.name ?? null),
          ),
      limited ? said("screen.question.limited") : null,
      drafted === null ? null : said("screen.question.drafted"),
    ),
  ]);
}

/** How the machine came to raise a question: from what and why, and who took it up. The run is told to nobody: were it
 *  left out only for whoever may not know of its project, its absence would tell of one (item 1274). Nor is it said here at
 *  whose request: the head says that while it may be told. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function raisedBy({ instances, more, why, takenUp }: Omit<Raised, "from">): View {
  return layout(
    "stack",
    origin({ by: "machine", facts: said("screen.question.raised-by-machine") }),
    layout("small", together(said("screen.question.raised-why"), space, explained(why))),
    layout(
      "small",
      said({
        key: more ? "screen.question.raised-from-more" : "screen.question.raised-from",
        values: { count: instances.length },
      }),
    ),
    layout(
      "small",
      takenUp === null
        ? said("screen.question.not-taken-up")
        : line(
            together(said("screen.question.taken-up"), space, byWhom(takenUp.by, takenUp.at)),
            takenUp.reworded ? said("screen.question.reworded") : null,
          ),
    ),
  );
}

/** How it came to be, where a member didn't simply ask it. */
function cameFrom({ origin: from }: Question, known: Known): View | null {
  switch (from.from) {
    case "member":
      return null;
    case "machine":
      return raisedBy(from);
    case "division":
      return layout(
        "stack",
        layout(
          "small",
          together(
            said("screen.question.divided-from"),
            space,
            from.parent === null ? said("screen.question.one-you-cannot-see") : questionAt(from.parent, known),
          ),
        ),
        from.siblings.length === 0
          ? null
          : layout(
              "small",
              together(
                said("screen.question.divided-beside"),
                space,
                joined(from.siblings.map((id) => questionAt(id, known))),
              ),
            ),
      );
    case "package":
      return layout(
        "stack",
        layout(
          "small",
          from.of.startsWith("CTD-")
            ? together(
                said("screen.question.from-contradiction"),
                space,
                thing({
                  kind: "contradiction",
                  id: from.of,
                  name: said("screen.question.see-both"),
                  card: [said("screen.document.contradiction-card")],
                }),
              )
            : said(codeWord("inquiry", "package")),
        ),
        from.raised === null ? null : raisedBy(from.raised),
      );
  }
}

/** The last act of a kind among those done lately. */
const lastOf = (history: Reading<Answer<"questionHistory">>, ...did: readonly Act["did"][]): Act | null =>
  valueIn(history)?.items.find((act) => did.includes(act.did)) ?? null;

/** One thing that became of the question, with who did it, when and why. */
const became = (key: string, icon: "clock" | "sever" | "changed", what: Phrase, by: View, why: View | null): View =>
  row({ key, mark: withIcon(icon, called("")), words: strong(said(what)), beneath: by, says: why });
const whyOf = (reason: string | null, removed: boolean): View | null =>
  reason !== null
    ? together(said("screen.question.reason"), space, written(`“${reason}”`))
    : removed
      ? said("screen.question.reason-removed")
      : null;

/** What became of the question for the team, and for the project it was opened from alone: set aside, divided or
 *  reopened, each with who did it, when and why. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
function becameOf(view: QuestionView, question: Question, known: Known): View | null {
  const { aside, state: stands, dividedInto } = question;
  const { history } = view.readings;
  const reopened = stands === "open" ? lastOf(history, "reopened") : null;
  const divided = stands === "divided" ? lastOf(history, "divided") : null;
  const stance = stanceIn(view);
  const own = stance?.stance.aside ?? null;
  const rows = [
    aside === null || stands === "divided"
      ? null
      : became(
          "aside",
          "clock",
          stands === "dismissed" ? "screen.question.dismissed" : "screen.question.deferred",
          byWhom(aside.by, aside.at),
          aside.by === null ? said(codeWord("inquiry", "no_member_acted")) : (whyOf(aside.reason, true) ?? null),
        ),
    stands !== "divided"
      ? null
      : row({
          key: "divided",
          mark: withIcon("sever", called("")),
          words: strong(said("screen.question.divided")),
          beneath: divided === null ? null : byWhom(divided.by, divided.at),
          says: layout(
            "stack",
            divided === null ? null : whyOf(divided.reason, divided.removed),
            list(dividedInto.map((id) => questionAt(id, known))),
          ),
        }),
    reopened === null
      ? null
      : became(
          "reopened",
          "changed",
          "screen.question.reopened",
          byWhom(reopened.by, reopened.at),
          whyOf(reopened.reason, reopened.removed),
        ),
    own === null || stance === null
      ? null
      : became(
          "own",
          stance.stance.state === "deferred" ? "clock" : "sever",
          stance.stance.state === "deferred"
            ? "screen.question.deferred-here"
            : stance.stance.state === "dismissed"
              ? "screen.question.dismissed-here"
              : "screen.question.left-here",
          byWhom(own.by, own.at),
          layout(
            "stack",
            own.why.words === null
              ? said(codeWord("project-stances", own.why.gone))
              : layout("small", whyOf(own.why.words, false)),
            layout("small", said("screen.question.here-alone")),
          ),
        ),
  ].filter((one) => one !== null);
  return rows.length === 0 ? null : layout("sheet", ...rows);
}

/** What the question is about: whom, what and which documents a member tied it to. */
function aboutWhat(question: Question, known: Known): View | null {
  if (question.about.length === 0) return null;
  const labels = toldOf(known, labelsAsk(entitiesOf(question)).key, "labels")?.labels ?? [];
  return facts([
    [
      "screen.question.about",
      joined(
        question.about.map((one) => {
          if ("entity" in one) {
            const label = labels.find(({ id }) => id === one.entity)?.label ?? null;
            const name = label === null ? said("screen.question.not-named") : called(label);
            return thing({ kind: "entity", id: one.entity, name, card: [name, said("screen.find.kind-subject")] });
          }
          const held = toldOf(known, one.document, "document")?.held;
          const name = held === undefined ? said("screen.document.a-document") : documentName(held);
          return thing({
            kind: "document",
            id: one.document,
            name,
            card: [name, said("screen.intake.document-card")],
          });
        }),
      ),
    ],
  ]);
}

/** How far the question has come, by its three steps: a source, what it says, and what a member concludes. */
function howFar(view: QuestionView, question: Question, shown: Shown | null): View | null {
  if (question.state === "divided") return null;
  const concluded =
    stanceIn(view)?.stance.conclusion != null || (view.address.within === null && question.conclusion !== null);
  const structure = shown === null ? null : valueIn(shown.strength)?.structure;
  const at = concluded ? 3 : shown === null || shown.basis.legs.length === 0 ? 0 : structure === "stated" ? 2 : 1;
  return steps(
    (["screen.question.step-source", "screen.question.step-says", "screen.question.step-conclude"] as const).map(
      (word, step) => ({ word, stands: step < at ? "done" : step === at ? "here" : "ahead" }),
    ),
  );
}

/** The head of the screen, down to where its evidence begins. */
export function head(view: QuestionView, question: Naming<Question>, shown: Shown | null): View {
  const known = headKnown(view, question);
  const { given } = question;
  return together(
    named(view, known, given),
    howFar(view, given, shown),
    becameOf(view, given, known),
    cameFrom(given, known),
    aboutWhat(given, known),
  );
}

/** On what ground something was removed for good, with the order or the demand it names. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundShown(ground: NonNullable<Act["ground"]>): View {
  const named =
    ground.ground === "court_order"
      ? ground.order
      : ground.ground === "lawful_demand"
        ? `${ground.demandKind}, ${ground.demand}`
        : null;
  return together(
    said("screen.question.on-ground"),
    space,
    said(codeWord("store", ground.ground)),
    named === null ? null : called(` (${named})`),
  );
}

/** One act of its history, with what it concerned as it stood then. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
function actShown(act: Act, shown: Shown, question: string): View {
  const cited = act.leg === null ? undefined : shown.basis.legs.find(({ leg }) => leg === act.leg);
  return row({
    words: said(codeWord("question-reading.question-act.did", act.did)),
    beneath: line(
      byWhom(act.by, act.at),
      cited === undefined
        ? act.target === null
          ? null
          : said(codeWord("basis", targetOf({ target: act.target }).kind))
        : saidOf(cited, shown.known, question).name,
      act.ground === null ? null : groundShown(act.ground),
      act.version === null ? null : together(said("screen.question.reading"), space, called(act.version)),
      act.document === null
        ? null
        : thing({
            kind: "document",
            id: act.document,
            name: said("screen.document.a-document"),
            card: [said("screen.intake.document-card")],
          }),
    ),
    says: sentences(
      act.words === null ? null : together(said("screen.question.said-before"), space, written(`“${act.words}”`)),
      act.by === null && act.did === "set_aside"
        ? said(codeWord("inquiry", "no_member_acted"))
        : whyOf(act.reason, act.removed),
      act.removed && act.reason !== null ? quiet(said("screen.question.some-removed")) : null,
    ),
  });
}

/** What was done to the question, the newest first. */
export function history(view: QuestionView, question: Question, shown: Shown): View {
  const { memory, readings, remember } = view;
  const page = memory.turned.length === 0 ? readings.history : asked(readings.earlier);
  return fold(
    "history",
    "screen.question.history",
    state(page, ({ items, next }) => [
      layout("sheet", ...items.map((act) => actShown(act, shown, question.question))),
      turning("history", memory.turned, next, (turned) => remember({ turned })),
    ]),
  );
}
