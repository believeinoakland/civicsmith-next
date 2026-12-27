// A reading whose own words say whether somebody followed a rule: nobody can conclude on it, and another is written from
// it, with what it cites and with other words.

import { layout, press, said, type View } from "@civicsmith/ui-shell";
import { isWorked, mayDo } from "./acting.ts";
import { OPS } from "./ops.ts";
import { type Listed, type Question, type QuestionView } from "./seen.ts";

type Accuses = Listed["accuses"];

/** What stands where words were left out, for the member to say there what happened. */
const GAP = "…";

/** A text of a reading less the words of it that accuse, a gap in the place of each. */
export const lessWords = (text: string, accuses: Accuses): string =>
  accuses.reduce((left, { words }) => left.replaceAll(words, GAP), text);
/** Whether a text of a reading has words that accuse. */
export const hasWords = (text: string, accuses: Accuses): boolean => accuses.some(({ words }) => text.includes(words));
/** Whether a gap that words left still stands in what the member gives. */
export const hasGap = (text: string | null, accuses: Accuses): boolean =>
  accuses.length > 0 && text !== null && text.includes(GAP);

/** That nobody can conclude on a reading as it is worded, with the words, and the way to another; `null` for one that says
 *  no such thing. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accusesShown(
  view: QuestionView,
  question: Question,
  { name, state: stands, accuses }: Pick<Listed, "name" | "state" | "accuses">,
): View | null {
  if (accuses.length === 0) return null;
  // A suggested one is taken up in the member's own words, where it is offered.
  const isWritten = isWorked(question) && mayDo(view, OPS.writeVersion) && stands !== "suggested";
  return layout(
    "note",
    said({
      key: "screen.question.accuses",
      values: { words: [...new Set(accuses.map(({ words }) => `“${words}”`))].join(", ") },
    }),
    isWritten
      ? layout(
          "acts",
          press({
            key: `reword-${name}`,
            label: "screen.question.reword",
            means: "screen.question.reword-means",
            does: () => view.remember({ reading: { version: name }, without: null, rewording: name }),
          }),
        )
      : null,
  );
}
