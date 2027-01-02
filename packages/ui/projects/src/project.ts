// Project: one project, from what it is to establish to what it works with. Its parts stand in files of their own, in the
// order of the drawing.

import {
  called,
  fold,
  heading,
  layout,
  link,
  refusal,
  type Screen,
  said,
  screenAddress,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { AT, PROJECT_AI, wordsOf } from "./parts.ts";
import { told } from "./project-accounts.ts";
import { actionsHere } from "./project-actions.ts";
import { actsBeside } from "./project-beside-rules.ts";
import { cases, entriesUntrue, metSince } from "./project-cases.ts";
import { flags, milestones, watching } from "./project-dates.ts";
import { barSetting, kindsOfWork, outlook, stake, ways } from "./project-ground.ts";
import { begunFrom, bringing, ending, history, starting } from "./project-life.ts";
import { counsel, members, outside, whoCanFind } from "./project-people.ts";
import { plansHere } from "./project-plans.ts";
import { questions } from "./project-questions.ts";
import { removingTexts } from "./project-removing.ts";
import { reruns } from "./project-rerun.ts";
import {
  asks,
  isClosedTo,
  isIn,
  isOwner,
  type Memory,
  NOTHING,
  type ProjectView,
  projectOf,
  type Reads,
} from "./project-seen.ts";
import { stepsSuggested } from "./project-steps.ts";
import { tiesTold } from "./project-ties.ts";
import { documents, objective, standing } from "./project-work.ts";
import { workedOut } from "./project-worked.ts";

const nameOf = ({ readings: { standing: read } }: ProjectView): View | null =>
  read.is === "read" ? called(read.value.name) : null;

/** The project by its name, with what it is to establish under it. */
const top = (view: ProjectView): View => {
  const name = nameOf(view);
  const { work } = view.readings;
  const says = work.is === "read" ? (work.value.objective?.statement ?? null) : null;
  return heading(
    "screen.project.purpose",
    name === null
      ? "screen.project.title"
      : {
          thing: name,
          card: [name, said("screen.projects.card")],
        },
    says === null ? null : wordsOf(says),
  );
};

const settings = (view: ProjectView): View =>
  fold(
    "settings",
    "screen.project.settings",
    together(
      isOwner(view) ? barSetting(view) : null,
      whoCanFind(view),
      kindsOfWork(view),
      // What a project's AI is set to is told to those who take part alone.
      isIn(view)
        ? layout(
            "links",
            link(
              screenAddress(PROJECT_AI, { subject: projectOf(view.address) }),
              withIcon("machine", said("screen.project-ai.title")),
            ),
          )
        : null,
      counsel(view),
    ),
  );

/** What a member who reads the project without taking part in it isn't shown, and can't act on, until they join: said of
 *  every such project alike, so that it tells of no paper that is there. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
const onlyRead = (view: ProjectView): View | null =>
  view.readings.standing.is === "read" && !isIn(view) && (view.me?.administrator || view.me?.founder)
    ? layout("note", said("screen.project.only-read"))
    : null;

// canon:e7r034 — Project
export const project: Screen<Reads, Memory> = {
  id: "project",
  at: AT.project,
  frame: "working",
  title: "screen.project.title",
  named: nameOf,
  place: "projects",
  opens: ["project"],
  memory: NOTHING,
  asks,
  draw: (view) => {
    const { work } = view.readings;
    if (isClosedTo(work))
      return together(
        top(view),
        work.refusal.code === "project_absent" && view.readings.standing.is === "refused"
          ? layout("note", said("screen.bias.no-project"))
          : refusal({ refusal: work.refusal, op: work.op }),
        outside(view),
      );
    return together(
      top(view),
      onlyRead(view),
      layout(
        "links",
        link(
          screenAddress(AT.dashboard, { subject: projectOf(view.address) }),
          said("screen.project-dashboard.glance"),
        ),
        link(screenAddress(AT.aside, { subject: projectOf(view.address) }), said("screen.project-aside.title")),
      ),
      begunFrom(view),
      bringing(view),
      standing(view),
      flags(view),
      documents(view),
      objective(view),
      questions(view),
      stepsSuggested(view),
      cases(view),
      metSince(view),
      entriesUntrue(view),
      plansHere(view),
      actsBeside(view),
      actionsHere(view),
      reruns(view),
      milestones(view),
      stake(view),
      tiesTold(view),
      outlook(view),
      ways(view),
      workedOut(view),
      watching(view),
      told(view),
      members(view),
      starting(view),
      settings(view),
      history(view),
      removingTexts(view),
      ending(view),
    );
  },
};
