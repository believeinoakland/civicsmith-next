// The action plan, as a whole: a project's working material for deciding what to do; or the list of a project's plans, or of
// those about a question, with the way to open one.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  heading,
  layout,
  link,
  type Phrase,
  refusal,
  type Screen,
  said,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import {
  asked,
  asText,
  byWhom,
  line,
  projectName,
  small,
  space,
  toProjects,
  valueIn,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import {
  checksShown,
  historyShown,
  kindsOfWork,
  legalShown,
  lineOfTime,
  routesShown,
  startedShown,
  whereNow,
} from "./plan-going.ts";
import { notesShown, reviewsShown } from "./plan-keeping.ts";
import { closedSaid, lifeOf, pausedSaid } from "./plan-life.ts";
import { plansListed, suspectedAlone } from "./plan-list.ts";
import { mattersShown } from "./plan-matters.ts";
import { optionsShown } from "./plan-options.ts";
import { mayAct, mayPlan, someWithheld } from "./plan-parts.ts";
import { removingFromPlan } from "./plan-removing.ts";
import { scenariosShown } from "./plan-scenarios.ts";
import { asks, BEGINS, isList, type Known, knownIn, type Memory, type PlanView, type Reads } from "./plan-seen.ts";
import { suggestedShown } from "./plan-suggested.ts";

const TITLE: Phrase = "screen.plan.title";

function shown(view: PlanView, known: Known): View {
  const { plan } = known;
  const may = mayAct(view, plan);
  const alone = plan.state === "closed" ? null : suspectedAlone(plan);
  return layout(
    "stack",
    heading(
      "screen.plan.purpose",
      { thing: wordsOf(plan.title), card: [said("screen.plan.card")] },
      line(
        said(codeWord("plans", plan.state)),
        together(said("screen.plan.opened-by"), space, byWhom(String(plan.by), plan.at)),
      ),
    ),
    alone === null ? null : layout("note", alone),
    kindsOfWork(known),
    closedSaid(known),
    pausedSaid(view, known, may),
    someWithheld(plan.withheld),
    wentFrom(view, plan.removed),
    checksShown(view, known),
    routesShown(known),
    mattersShown(view, known, may),
    optionsShown(view, known, may),
    legalShown(asked(view.readings.legal)),
    suggestedShown(view, known, may),
    scenariosShown(view, known, may),
    startedShown(view, known),
    lineOfTime(view, known),
    reviewsShown(view, known, may),
    notesShown(view, known, may),
    whereNow(view, known),
    historyShown(view, known),
    may ? lifeOf(view, known) : null,
    mayPlan(view, plan.project === null ? null : String(plan.project)) ? removingFromPlan(view, known) : null,
  );
}

/** The plans of each project that the reader takes part in, where the address leads to no plan. */
function toLists({ readings }: PlanView): View {
  const own = (valueIn(readings.own) ?? []).filter(({ position }) => position === "joined" || position === "owner");
  const lists = own.map(({ project, name }) =>
    link(`/app/action-plan/${encodeURIComponent(String(project))}`, called(asText(name))),
  );
  return together(lists.length === 0 ? null : small(said("screen.plan.lists-of-projects")), toProjects(...lists));
}

/** What stands where it can't be read: an id that names none, and one the member may not see, answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const draw = (view: PlanView): View => {
  const { address, readings } = view;
  if (isList(address) && address.subject !== null) return plansListed(view, address.subject);
  const reading = asked(readings.plan);
  if (reading.is === "read") return shown(view, knownIn(reading.value));
  return layout(
    "stack",
    heading("screen.plan.purpose", TITLE),
    reading.is === "refused"
      ? refusal(reading)
      : small(reading.is === "waiting" ? said("screen.shell.loading") : undetermined(said("screen.money.unread"))),
    reading.is === "refused" ? toLists(view) : null,
  );
};

// canon:mfsxfm — Action plan
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const plan: Screen<Reads, Memory> = {
  id: "plan",
  at: ["app", "action-plan", ":subject"],
  frame: "working",
  title: TITLE,
  place: "projects",
  opens: ["plan"],
  named: ({ address, readings }) => {
    if (isList(address)) return said("screen.plan.list-title");
    const read = valueIn(readings.plan);
    return read === null ? null : wordsOf(read.given.plan.title);
  },
  path: ({ address, readings }) => {
    const id = address.subject;
    const project = isList(address)
      ? id?.startsWith("PROJ-")
        ? id
        : null
      : (valueIn(readings.plan)?.given.plan.project ?? null);
    if (project === null) return [];
    const at = encodeURIComponent(String(project));
    const its = { words: projectName(readings.own, String(project)), to: `/app/project/${at}` };
    return isList(address) ? [its] : [its, { words: said("screen.plan.list-title"), to: `/app/action-plan/${at}` }];
  },
  memory: BEGINS,
  asks: (address, memory, _me, _beside, now) => asks(address, memory, now),
  draw,
};
