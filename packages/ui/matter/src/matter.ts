// Matter, as a whole: one government act beside the rules it was under, or being set beside them. What the evidence shows
// of each rule comes first, then what it rests on and what came of it.

import { codeWord } from "@civicsmith/edge-words";
import {
  askedHere,
  called,
  heading,
  layout,
  NOTHING_ASKED,
  type Phrase,
  paragraph,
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
import { causeOut, outOf } from "./carrying.ts";
import { whyItHappened } from "./cause.ts";
import { cureSaid } from "./cures.ts";
import { whatCameOfIt } from "./harm.ts";
import { makingForm } from "./making.ts";
import { fromSides, waitingComparisons } from "./making-from.ts";
import { type Making, NOTHING_YET, projectIn } from "./making-seen.ts";
import {
  asks,
  harmOn,
  isNew,
  judgedOn,
  type Known,
  keepingOpened,
  type MatterView,
  type Memory,
  type Reads,
  readOf,
} from "./matter-seen.ts";
import {
  AT,
  asked,
  choicesOf,
  choosingAtOnce,
  isIn,
  isProject,
  isQuestion,
  projectName,
  sentences,
  small,
  space,
  toProjects,
  valueIn,
} from "./parts.ts";
import { publishedForm } from "./published-form.ts";
import { whatTheTeamDoes } from "./pursued.ts";
import { ruleShown } from "./rule.ts";
import { isTold } from "./rule-seen.ts";
import {
  actNamed,
  before,
  eventWithdrawn,
  howItStands,
  outcomesInLine,
  restsShown,
  theActShown,
  whoSet,
} from "./standing.ts";
import { whatGotBetter } from "./successes.ts";

// ---- an act being set beside its rules ----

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

/** What is said of what came of it where the published form stands: that no harm is recorded, which is no zero, or
 *  whether all of it was put right. That a part is recorded under a rule tells that the rule wasn't followed. So where
 *  anything is withheld, that is said whatever stands under such a rule, and of the parts only that the rules told to the
 *  reader have none. Beside it stands each cure that counts, as the office's undoing of the act is, with what shows it and
 *  its day, and whether a case says so. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:m3nb22 — A count is a disclosure
const effectOf = (view: MatterView, known: Known): View =>
  layout("stack", harmSaid(view, known), ...curesTold(view, known));
function curesTold(view: MatterView, { judged, things }: Known): readonly View[] {
  const cures = judged.curedBy.filter((cure) => cure.stands && cure.ended === null && isTold(judged, cure));
  return cures.map((cure) => {
    const out = outOf(view, String(cure.cure));
    return layout(
      "stack",
      cureSaid(things, cure),
      out === null ? small(said("screen.matter.published-cure-carried")) : causeOut(out),
    );
  });
}
const harmSaid = (view: MatterView, { judged }: Known): View =>
  state(harmOn(view), ({ harm: { addressed, parts } }) => {
    const own = parts.filter((part) => isTold(judged, part));
    return sentences(
      own.length === 0
        ? said(codeWord("breach-effects", "none_recorded"))
        : judged.withheld
          ? null
          : said(codeWord("breach-effects", addressed)),
      judged.withheld ? said("screen.projects.some-withheld") : null,
    );
  });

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
      layout("box", strong(actNamed(known)), paragraph(outcomesInLine(known))),
      makingForm(view, making, project),
    );
  // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
  const mayAct = takesPart && judged.standing.is !== "superseded";
  // Nobody makes another of an act whose event was withdrawn for them, nor looks at it again (`event_unknown`).
  const mayAnew = mayAct && judged.act.withdrawn !== true;
  return layout(
    "stack",
    heading(
      "screen.matter.purpose",
      { thing: actNamed(known), card: [said("screen.matter.card")] },
      outcomesInLine(known),
    ),
    whoSet(known),
    judged.act.withdrawn === true
      ? layout("note", eventWithdrawn(judged.act.event))
      : judged.withheld
        ? small(said("screen.projects.some-withheld"))
        : null,
    mayAnew ? layout("acts", replacing(view, known)) : null,
    howItStands(known),
    // Of an event that isn't named to the reader any more, as once another was joined into it, no page is there to go to.
    mayAct && !mayAnew && judged.act.event !== null ? small(said("screen.matter.anew-withdrawn")) : null,
    mayAnew ? lookingAgain(view, known) : null,
    ...judged.norms.map((one) => ruleShown(view, known, one, mayAct)),
    theActShown(view, known),
    restsShown(known),
    whyItHappened(view, known, mayAct),
    whatCameOfIt(view, known, takesPart),
    whatTheTeamDoes(view, known, takesPart),
    whatGotBetter(view, known, takesPart),
    publishedForm(known, effectOf(view, known)),
    before(known),
    takesPart ? removingWords(view, known) : null,
    askedBesides(view),
  );
}
/** What was asked about the determination, which nothing on this page asks for. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
function askedBesides(view: MatterView): View | null {
  const besides = askedHere({ ...view, readings: { askedWork: readOf(view, "askedWork") } }, { but: ["comparison"] });
  return besides === null ? null : section("screen.shell.asked-besides", besides);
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
    reading.is === "refused" ? toProjects() : null,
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
    askedWork: NOTHING_ASKED,
    making: null,
    causing: null,
    open: null,
    count: 0,
    naming: null,
    attaching: null,
    whole: [],
    opened: null,
    ground: null,
    others: null,
  },
  begins: keepingOpened,
  asks: (address, memory, _me, _beside, now) => asks(address, memory, now),
  draw,
};
