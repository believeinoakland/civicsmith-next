// Project: one project, from what it is to establish to what it works with. Its parts stand in files of their own, in the
// order of the drawing.

import {
  called,
  fold,
  heading,
  layout,
  type Reading,
  refusal,
  type Screen,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { AT, wordsOf } from "./parts.ts";
import { told } from "./project-accounts.ts";
import { cases, metSince } from "./project-cases.ts";
import { flags, milestones, watching } from "./project-dates.ts";
import { barSetting, kindsOfWork, outlook, stake, ways } from "./project-ground.ts";
import { begunFrom, bringing, ending, history, starting } from "./project-life.ts";
import { counsel, members, outside, whoCanFind } from "./project-people.ts";
import { questions } from "./project-questions.ts";
import { removingTexts } from "./project-removing.ts";
import { reruns } from "./project-rerun.ts";
import { asks, isOwner, type Memory, NOTHING, type ProjectView, type Reads } from "./project-seen.ts";
import { documents, objective, standing } from "./project-work.ts";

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

/** Whether the project's own work isn't the reader's to read, since they take no part in it, or see no such project. */
const NOT_THEIRS = ["not_a_participant", "not_joined", "project_absent"];
const isClosedTo = (read: Reading<unknown>): read is Extract<Reading<unknown>, { is: "refused" }> =>
  read.is === "refused" && NOT_THEIRS.includes(read.refusal.code);

const settings = (view: ProjectView): View =>
  fold(
    "settings",
    "screen.project.settings",
    together(isOwner(view) ? barSetting(view) : null, whoCanFind(view), kindsOfWork(view), counsel(view)),
  );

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
      begunFrom(view),
      bringing(view),
      standing(view),
      flags(view),
      documents(view),
      objective(view),
      questions(view),
      cases(view),
      metSince(view),
      reruns(view),
      milestones(view),
      stake(view),
      outlook(view),
      ways(view),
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
