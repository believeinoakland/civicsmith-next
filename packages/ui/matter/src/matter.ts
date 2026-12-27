// Matter, as a whole: one government act judged, or being judged, its parts in the order of the design's drawing.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  heading,
  layout,
  type Phrase,
  refusal,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { lookingAgain, removingWords, replacing } from "./again.ts";
import {
  actNamed,
  before,
  differ,
  howItStands,
  outcomesInLine,
  publishedForm,
  restsShown,
  ruleJudged,
  theActShown,
} from "./judged.ts";
import { makingForm } from "./making.ts";
import { fromSides, waitingComparisons } from "./making-from.ts";
import { type Making, NOTHING_YET, projectIn } from "./making-seen.ts";
import { asks, harmOn, isNew, judgedOn, type Known, type MatterView, type Memory, type Reads } from "./matter-seen.ts";
import {
  AT,
  asked,
  byWhom,
  choicesOf,
  choosingAtOnce,
  isIn,
  isProject,
  isQuestion,
  line,
  projectName,
  small,
  space,
  valueIn,
} from "./parts.ts";

// ---- a determination being made ----

const TITLE: Phrase = "screen.matter.title";
/** The project it is for, which the member chooses among theirs, told in which the question was asked. */
function whichProject(view: MatterView, making: Making): View {
  const own = asked(view.readings.own);
  const all = (valueIn(own) ?? []).filter(({ position }) => position === "joined" || position === "owner");
  const { instead } = choicesOf([own, false]);
  const askedIn = valueIn(view.readings.from)?.askedIn ?? null;
  return section(
    "screen.matter.which-project",
    layout(
      "stack",
      askedIn === null
        ? null
        : small(together(said("screen.matter.asked-in"), space, projectName(own, String(askedIn)))),
      all.length === 0
        ? (instead ?? small(said("screen.matter.no-project")))
        : choosingAtOnce({
            name: "project",
            label: "screen.matter.which-project-is",
            all: all.map(({ project, name }) => ({ value: String(project), words: called(String(name)) })),
            stands: making.project,
            choose: (project) => view.remember({ making: { ...making, project } }),
            menu: true,
          }),
    ),
  );
}

function made(view: MatterView): View {
  const { memory, readings, address } = view;
  const making = memory.making ?? NOTHING_YET;
  const project = projectIn(address, making);
  const from = address.within !== null && isQuestion(address.within) ? asked(readings.from) : null;
  const own = asked(readings.own);
  return layout(
    "stack",
    heading("screen.matter.purpose", "screen.matter.new-title", said("screen.matter.new-says")),
    from === null
      ? null
      : state(from, ({ question, words }) =>
          layout(
            "sheet",
            row({
              words: thing({
                kind: "question",
                id: String(question),
                name: written(words),
                card: [written(words), said("screen.document.question-card")],
              }),
            }),
          ),
        ),
    fromSides(view, making),
    address.within !== null && isProject(address.within) ? null : whichProject(view, making),
    project === null
      ? null
      : state(own, () =>
          together(
            waitingComparisons(view, making, project, isIn(own, project)),
            isIn(own, project) ? makingForm(view, making, project) : small(said("screen.matter.part-only")),
          ),
        ),
  );
}

// ---- a determination that stands ----

/** Who judged it and when, and that it is the team's judgment and no court's. */
const judgedBy = ({ judged: { by, at, comparison } }: Known): View =>
  small(
    line(
      together(said("screen.matter.judged-by"), space, byWhom(String(by), at)),
      said("screen.matter.not-a-court"),
      comparison?.machine === true ? said("screen.matter.machine-compared") : null,
    ),
  );

/** What is said of what the breach did where the finding stands in its published form: that none is recorded, which is
 *  no zero, or that each part stands below. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const effectOf = (view: MatterView): View =>
  state(harmOn(view), ({ harm: { addressed, parts } }) =>
    parts.length === 0
      ? said(codeWord("determinations", "none_recorded"))
      : small(said("screen.matter.effect-below"), said(codeWord("determinations", addressed))),
  );

function shown(view: MatterView, known: Known): View {
  const { judged } = known;
  const project = String(judged.project);
  const own = asked(view.readings.own);
  const takesPart = isIn(own, project);
  const { making } = view.memory;
  if (making !== null && making.inPlaceOf !== null && takesPart)
    return layout(
      "stack",
      heading("screen.matter.purpose", "screen.matter.replace-title", said("screen.matter.replace-says")),
      layout("box", strong(actNamed(known)), outcomesInLine(known), judgedBy(known)),
      makingForm(view, making, project),
    );
  const isReplaced = judged.standing.is === "superseded";
  return layout(
    "stack",
    heading(
      "screen.matter.purpose",
      { thing: actNamed(known), card: [said("screen.matter.card")] },
      outcomesInLine(known),
    ),
    judgedBy(known),
    differ(judged),
    judged.withheld ? small(said("screen.projects.some-withheld")) : null,
    takesPart && !isReplaced ? layout("acts", replacing(view, known)) : null,
    howItStands(known),
    takesPart ? lookingAgain(view, known) : null,
    ...judged.norms.map((one) => ruleJudged(known, one)),
    theActShown(known),
    restsShown(known),
    publishedForm(known, effectOf(view)),
    before(known),
    small(said("screen.matter.no-significance")),
    takesPart ? removingWords(view, known) : null,
  );
}

/** What stands where it can't be read: an id that names none, and one the member may not see, answer alike. */
const draw = (view: MatterView): View => {
  if (isNew(view)) return made(view);
  const reading = judgedOn(view);
  if (reading.is === "read") return shown(view, reading.value);
  return layout(
    "stack",
    heading("screen.matter.purpose", TITLE),
    reading.is === "refused"
      ? refusal(reading)
      : reading.is === "waiting"
        ? said("screen.shell.loading")
        : undetermined(said("screen.money.unread")),
  );
};

// canon:cyhzyr — Matter
export const matter: Screen<Reads, Memory> = {
  id: "matter",
  at: AT.matter,
  frame: "working",
  title: TITLE,
  place: "projects",
  opens: ["determination", "escalation"],
  named: (view) => (isNew(view) ? said("screen.matter.new-title") : null),
  path: (view) => {
    const project = isNew(view)
      ? projectIn(view.address, view.memory.making)
      : (valueIn(judgedOn(view))?.judged.project ?? null);
    return project === null
      ? []
      : [
          {
            words: projectName(asked(view.readings.own), String(project)),
            to: `/app/project/${encodeURIComponent(String(project))}`,
          },
        ];
  },
  memory: {
    making: null,
    naming: null,
    ground: null,
    telling: null,
    others: null,
    fromRecord: false,
    found: null,
    past: [],
  },
  asks: (address, memory) => asks(address, memory),
  draw,
};
