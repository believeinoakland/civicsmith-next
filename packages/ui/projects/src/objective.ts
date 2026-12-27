// Objective: a project's objective on a page of its own. Its parts stand in files of their own, in the order of the
// drawing.

import { called, heading, layout, link, refusal, type Screen, said, together, type View } from "@civicsmith/ui-shell";
import { aspirations, goals } from "./objective-aims.ts";
import { established, going, short, success } from "./objective-measure.ts";
import { proposals } from "./objective-noticed.ts";
import { asks, type Memory, NOTHING, type ObjectiveView, type Reads } from "./objective-seen.ts";
import { AT, line, projectNamed, wordsOf } from "./parts.ts";
import { isClosedTo, projectOf } from "./project-seen.ts";

/** What it says, and the project whose it is, by its name. */
const says = ({ address, readings: { standing, work } }: ObjectiveView): View | null =>
  line(
    work.is === "read" && work.value.objective !== null ? wordsOf(work.value.objective.statement) : null,
    standing.is === "read" ? projectNamed(projectOf(address), standing.value.name) : null,
  );

// canon:8kxkt0 — Objective
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
export const objective: Screen<Reads, Memory> = {
  id: "objective",
  at: AT.objective,
  frame: "working",
  title: "screen.objective.title",
  named: ({ readings: { standing } }) => (standing.is === "read" ? called(standing.value.name) : null),
  place: "projects",
  memory: NOTHING,
  asks,
  draw: (view) => {
    const top = heading("screen.objective.purpose", "screen.objective.title", says(view));
    const { work } = view.readings;
    if (isClosedTo(work)) {
      return together(
        top,
        work.refusal.code === "project_absent"
          ? layout("note", said("screen.bias.no-project"))
          : refusal({ refusal: work.refusal, op: work.op }),
      );
    }
    return together(
      top,
      established(view),
      success(view),
      going(view),
      short(view),
      proposals(view),
      aspirations(view),
      goals(view),
      layout(
        "links",
        link(`/app/project/${encodeURIComponent(projectOf(view.address))}`, said("screen.objective.to-project")),
      ),
    );
  },
};
