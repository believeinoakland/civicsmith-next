// A reading whose own words say whether somebody followed a rule: nobody can conclude on it, and another is written from
// it, with what it cites and with other words.

import { called, layout, lit, press, row, said, strong, type View } from "@civicsmith/ui-shell";
import { isWorked, mayDo } from "./acting.ts";
import { OPS } from "./ops.ts";
import { isUntaken, type Listed, type Question, type QuestionView } from "./seen.ts";

type Accuses = Listed["accuses"];

/** What stands where words were left out, for the member to say there what happened. */
const GAP = "…";

/** A text of a reading less the words of it that accuse, a gap in the place of each: `accuses`, those found in the claim or
 *  in the reasons, as the text is one or the other. */
export const lessWords = (text: string, accuses: Accuses): string =>
  accuses.reduce(
    (left, { words }) =>
      left.replace(
        new RegExp(`(?<![\\p{L}\\p{N}])${words.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu"),
        GAP,
      ),
    text,
  );
/** Whether a text of a reading has words that accuse. */
export const hasWords = (text: string, accuses: Accuses): boolean => lessWords(text, accuses) !== text;
/** Whether a gap that words left still stands in what the member gives in place of a text, which may have had the same mark
 *  before, as in a quotation. */
export const hasGap = (given: string | null, was: string | null): boolean =>
  (given ?? "").split(GAP).length > (was ?? "").split(GAP).length;

/** The words that stand in the way, as they are said. */
const wordsSaid = (accuses: Accuses): View =>
  said({
    key: "screen.question.accuses",
    values: { words: [...new Set(accuses.map(({ words }) => `“${words}”`))].join(", ") },
  });
const rewordingKey = (name: string): string => `rewording-${name}`;
/** The head of the form for another reading, to which a member who pressed for it is brought, by keyboard too. */
// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
export function rewordingHead({ memory }: QuestionView, name: string, accuses: Accuses): View {
  const key = rewordingKey(name);
  const head = row({ key, words: strong(called(name)), says: wordsSaid(accuses) });
  return layout("sheet", memory.lit === key ? lit(head, { brings: "keyboard" }) : head);
}

/** That nobody can conclude on a reading as it is worded, with the words, and the way to another; `null` for one that says
 *  no such thing. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accusesShown(
  view: QuestionView,
  question: Question,
  { name, suggested, accuses }: Pick<Listed, "name" | "suggested" | "accuses">,
): View | null {
  if (accuses.length === 0) return null;
  // A suggested one, set aside or not, is taken up in the member's own words, where it is offered.
  const isWritten = isWorked(question) && mayDo(view, OPS.writeVersion) && !isUntaken({ suggested });
  return layout(
    "note",
    wordsSaid(accuses),
    isWritten
      ? layout(
          "acts",
          press({
            key: `reword-${name}`,
            label: "screen.question.reword",
            means: "screen.question.reword-means",
            does: () =>
              view.remember({ reading: { version: name }, without: null, rewording: name, lit: rewordingKey(name) }),
          }),
        )
      : null,
  );
}
