// What something that an action rests on is worth, as the record has it now: a question's strength as the project reads it,
// and whether a determination carries a claim that a rule was broken.

import { codeWord } from "@civicsmith/edge-words";
import type { ProjectReading } from "@civicsmith/slice-project-stances";
import {
  called,
  gap,
  grade,
  type Phrase,
  paragraph,
  said,
  strength,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { joined, line, sentences, space } from "./parts.ts";

type Axis = "capture" | "connection" | "testimony";
function badge({ strength: all, whole }: Pick<ProjectReading, "strength" | "whole">, axis: Axis): View {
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
/** A question's strength by itself, where no project's bar is beside it: each axis by its name with its grade. */
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
export const gradesOf = (all: ProjectReading["strength"]): View =>
  line(
    ...(["capture", "connection", "testimony"] as const)
      .filter((axis) => axis !== "testimony" || all[axis].state !== "unrated")
      .map((axis) => {
        const shown = badge({ strength: all, whole: true }, axis);
        return all[axis].state === "graded" ? shown : together(said(codeWord("basis", axis)), called(": "), shown);
      }),
  );
const RAISED: Readonly<Record<"capture" | "connection", Phrase>> = {
  capture: "screen.project.raise-capture",
  connection: "screen.project.raise-connection",
};
/** A question's strength, its grades side by side with one phrase against the project's bar. */
// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
export function strengthOf(reading: ProjectReading): View {
  const { against, strength: all } = reading;
  const beside = all.testimony.state !== "unrated";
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
      beside ? said("screen.project.testimony-beside") : null,
    ),
    weakest: against.stands === "short" ? sentences(...against.on.map((axis) => said(RAISED[axis]))) : null,
  });
}

type BreachStands = Extract<
  Answer<"beforeStarting">["rests"][number]["on"],
  { readonly breach: unknown }
>["breach"]["is"];
const BREACH = {
  live: { word: "screen.action.breach-live", as: "good" },
  undetermined: { word: "screen.action.breach-undetermined", as: "attention" },
  superseded: { word: "screen.action.breach-superseded", as: "attention" },
  no_breach: { word: "screen.action.breach-none", as: "plain" },
} as const satisfies Record<BreachStands, object>;
/** Whether a determination carries a claim that a rule was broken, as it reads now. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export const breachSaid = (is: BreachStands): View => tag(BREACH[is].word, { as: BREACH[is].as });
