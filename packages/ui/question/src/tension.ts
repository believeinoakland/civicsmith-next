// What conflicts with something shown here, or may: the mark beside it, and how the two may differ.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  fold,
  layout,
  list,
  quiet,
  type Reading,
  said,
  tension,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { byWhom, space, valueIn } from "./parts.ts";
import type { Shown } from "./seen.ts";
import { marksKey, type Side, sidesOf } from "./targets.ts";

type Marks = Answer<"marksOn">[number];
type Mark = Marks["marks"][number];

/** The marks that stand on one side of those asked of together, `null` where they aren't read. */
function marksOf(
  { claims, known }: Pick<Shown, "claims" | "known">,
  legs: Shown["basis"]["legs"],
  side: Side,
): Marks | null {
  const sides = sidesOf(legs, claims);
  const told = valueIn(known(marksKey(sides)));
  if (told?.of !== "marks") return null;
  const at = sides.findIndex((one) => JSON.stringify(one) === JSON.stringify(side));
  return told.marks[at] ?? null;
}
/** Whether what is marked beside the things shown could be read, or is still being read. */
export const marksRead = (shown: Shown, legs: Shown["basis"]["legs"]): Reading<unknown> | null => {
  const sides = sidesOf(legs, shown.claims);
  return sides.length === 0 ? null : shown.known(marksKey(sides));
};

/** The marks over which the two sides are still to be told apart. */
const OPEN: readonly Mark["mark"][] = ["in_tension", "lead", "plurality"];

/** A short clarifier: how the two may differ, each a way out of the conflict, and the page where a member says which. */
// canon:pqp298 — A tension mark opens a short clarifier
const clarifier = (name: string, candidate: string): View =>
  fold(
    name,
    "screen.question.how-differ",
    layout(
      "stack",
      layout("small", said("screen.question.how-differ-says")),
      list([
        said("screen.question.differ-respect"),
        said("screen.question.differ-wrong"),
        said("screen.question.differ-really"),
        said("screen.question.differ-unsure"),
      ]),
      thing({
        kind: "contradiction",
        id: candidate,
        name: said("screen.question.say-how"),
        card: [said("screen.document.contradiction-card")],
      }),
    ),
  );

/** The marks of what conflicts with nothing now: a member found this one wrong, or said how the two differ. */
const SETTLED: readonly Mark["mark"][] = ["stale", "qualified", "explained"];

/** One mark: what it is, which leads to the two side by side where the member may see both; what a member said of it;
 *  and, where nobody has told the two apart yet, how they may differ. */
// canon:2v9g0g — "In tension": a claim that conflicts with another in the team's record, opened to see both sides
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
function markShown(mark: Mark, name: string): View {
  const word = said(codeWord("contradiction.side-mark.mark", mark.mark));
  if (mark.mark === "unseen" || mark.mark === "found_wrong_unseen") return tension(word);
  const both = thing({
    kind: "contradiction",
    id: mark.candidate,
    name: said("screen.question.see-both"),
    card: [said("screen.document.contradiction-card")],
  });
  return layout(
    "stack",
    layout("small", together(SETTLED.includes(mark.mark) ? word : tension(word), space, both)),
    mark.mark === "stale"
      ? layout(
          "small",
          together(
            byWhom(mark.by, mark.at),
            called(": "),
            mark.reason === null ? said("screen.question.reason-removed") : written(`“${mark.reason}”`),
          ),
        )
      : null,
    (mark.mark === "qualified" || mark.mark === "explained") && mark.difference?.words != null
      ? layout(
          "small",
          byWhom(mark.difference.by, mark.difference.at),
          called(": "),
          written(`“${mark.difference.words}”`),
        )
      : null,
    (mark.mark === "qualified" || mark.mark === "explained") && mark.said !== null
      ? layout("small", said("screen.question.said-beside"), space, written(`“${mark.said}”`))
      : null,
    OPEN.includes(mark.mark) ? clarifier(`differ-${name}-${mark.candidate}`, mark.candidate) : null,
  );
}

/** All that is marked beside one side; `null` where nothing is. `name` tells its place on the screen. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export function tensionsOn(
  shown: Pick<Shown, "claims" | "known">,
  legs: Shown["basis"]["legs"],
  side: Side | null,
  name: string,
): View | null {
  const marks = side === null ? null : marksOf(shown, legs, side);
  return marks === null ? null : allShown([marks], name);
}
/** All that is marked beside one thing that is asked of as several sides, such as a project's conclusion and the claim it
 *  took over, each contradiction once. `asked` are the sides that `read` answers, in their order. */
export const marksBeside = (
  asked: readonly Side[],
  read: Reading<readonly Marks[]> | undefined,
  sides: readonly Side[],
  name: string,
): View | null =>
  allShown(
    sides.flatMap((side) => {
      const at = asked.findIndex((one) => JSON.stringify(one) === JSON.stringify(side));
      return valueIn(read)?.[at] ?? [];
    }),
    name,
  );
function allShown(all: readonly Marks[], name: string): View | null {
  const marks = new Map(all.flatMap((one) => one.marks.map((mark) => [String(mark.candidate), mark] as const)));
  if (marks.size === 0) return null;
  return layout(
    "stack",
    ...[...marks.values()].map((mark) => markShown(mark, name)),
    all.some(({ more }) => more) ? layout("small", quiet(said("screen.document.more-marks"))) : null,
  );
}
