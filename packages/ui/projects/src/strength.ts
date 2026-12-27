// How strong a question is as a project reads it: its two badges, testimony beside them where an account is part of it,
// and one phrase against the project's bar.

import { codeWord } from "@civicsmith/edge-words";
import type { Axis, Bar } from "@civicsmith/slice-basis";
import type { ProjectReading } from "@civicsmith/slice-project-stances";
import {
  called,
  gap,
  grade,
  type Phrase,
  paragraph,
  said,
  strength,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { joined, line, sentences, space } from "./parts.ts";

/** A bar's two letters side by side; where one of them is unset, the other by the name of its axis. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
export const barSaid = ({ capture, connection }: Bar): View =>
  capture !== null && connection !== null
    ? called(`${capture}/${connection}`)
    : together(
        said(codeWord("basis", capture === null ? "connection" : "capture")),
        space,
        called(capture ?? connection ?? ""),
      );

function badge({ strength: all, whole }: ProjectReading, axis: Axis): View {
  const one = all[axis];
  if (one.state === "graded")
    return grade({
      scale: axis,
      letter: one.letter,
      ...(one.sourceWithheld && { because: paragraph(said("screen.project.rests-on-withheld")) }),
    });
  return one.state === "unrated"
    ? gap("unrated")
    : undetermined(said(whole ? codeWord("basis", "inherited") : "screen.project.strength-unread"));
}

const RAISED: Readonly<Record<"capture" | "connection", Phrase>> = {
  capture: "screen.project.raise-capture",
  connection: "screen.project.raise-connection",
};

/** A question's strength beside the project's bar. */
// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export function strengthOf(reading: ProjectReading, bar: Bar | null): View {
  const { against, strength: all } = reading;
  const beside = all.testimony.state !== "unrated";
  const letters = bar === null ? null : barSaid(bar);
  return strength({
    grades: [badge(reading, "capture"), badge(reading, "connection"), ...(beside ? [badge(reading, "testimony")] : [])],
    phrase: line(
      against.stands === "short"
        ? together(
            said("screen.project.short-on"),
            space,
            joined(against.on.map((axis) => said(codeWord("basis", axis)))),
          )
        : said(codeWord("basis", against.stands)),
      letters === null ? null : together(said("screen.project.bar"), space, letters),
      beside ? said("screen.project.testimony-beside") : null,
    ),
    weakest: against.stands === "short" ? sentences(...against.on.map((axis) => said(RAISED[axis]))) : null,
  });
}
