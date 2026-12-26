// How strong a finding is: its role, the project's bar, and its grades side by side, never one for all.

import { codeWord } from "@civicsmith/edge-words";
import type { FindingOpening } from "@civicsmith/slice-public-read";
import {
  called,
  gap,
  grade,
  type Phrase,
  paragraph,
  quiet,
  said,
  strength,
  strong,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { joined, line } from "./parts.ts";

const AXES = ["capture", "connection", "testimony"] as const;
type Axis = (typeof AXES)[number];
const NAMES: Readonly<Record<Axis, Phrase>> = {
  capture: codeWord("basis", "capture"),
  connection: codeWord("basis", "connection"),
  testimony: codeWord("basis", "testimony"),
};

type Shown = FindingOpening["strength"];
/** One axis: its grade, that the case doesn't name the source it rests on where that is so, or why there is none. */
function axisOf(axis: Axis, held: Shown[Axis]): View {
  if (held.state === "graded") {
    const letter = grade({ scale: axis, letter: held.letter });
    return held.sourceWithheld
      ? together(letter, called(" "), quiet(said("screen.published.source-withheld")))
      : letter;
  }
  return together(
    quiet(said(NAMES[axis])),
    called(" "),
    held.state === "unrated" ? gap("unrated") : undetermined(said("screen.published.axis-undetermined")),
  );
}

/** The project's bar: a letter on each axis it sets, and that it leaves the other unset. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
const barOf = (bar: FindingOpening["bar"]): View =>
  bar === null
    ? said("screen.published.bar-none")
    : together(
        said("screen.published.bar"),
        called(" "),
        joined(
          (["capture", "connection"] as const).map((axis) => {
            const letter = bar[axis];
            return together(
              said(NAMES[axis]),
              called(" "),
              letter === null ? said("screen.published.bar-unset") : called(letter),
            );
          }),
          ", ",
        ),
      );

/** How a finding stands to the bar, in words that say which axis falls short. */
const against = ({ against: stands }: FindingOpening): View =>
  stands.stands !== "short"
    ? said(codeWord("basis", stands.stands))
    : together(
        said(codeWord("basis", "short")),
        called(" ("),
        joined(
          stands.on.map((axis) => said(NAMES[axis])),
          ", ",
        ),
        called(")"),
      );

/** A finding's grades, one beside another. */
// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
// canon:5ph26k — A case has no strength of its own
export const pairOf = (opening: FindingOpening): View => {
  const { strength: held } = opening;
  return strength({
    // Testimony stands beside the two where a person's account is part of the answer.
    grades: AXES.filter((axis) => axis !== "testimony" || held.testimony.state !== "unrated").map((axis) =>
      axisOf(axis, held[axis]),
    ),
    phrase: against(opening),
    weakest: said("screen.published.two-strengths"),
  });
};

/** The line a finding opens with: what it is to the case, and the project's bar; then its grades against that. */
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
export const opens = (opening: FindingOpening): View =>
  together(
    paragraph(line(strong(said(codeWord("case-document", opening.role))), barOf(opening.bar))),
    paragraph(pairOf(opening)),
  );

/** The weakest a reader takes on each side, `null` for no minimum. */
export type Floor = { readonly capture: "A" | "B" | "C" | null; readonly connection: "A" | "B" | "C" | null };
/** Whether a finding reaches it on both. One with no letter there doesn't show that it does. */
export const reaches = ({ strength: held }: FindingOpening, floor: Floor): boolean =>
  (["capture", "connection"] as const).every((axis) => {
    const [least, shown] = [floor[axis], held[axis]];
    return least === null || (shown.state === "graded" && shown.letter <= least);
  });

/** Whether two openings give a finding other grades. */
export const differs = (one: FindingOpening, other: FindingOpening): boolean =>
  JSON.stringify([one.strength, one.role]) !== JSON.stringify([other.strength, other.role]);
