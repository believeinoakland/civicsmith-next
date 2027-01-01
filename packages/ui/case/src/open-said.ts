// What a case says of words that a rule leaves open, as this package tells it wherever it shows what a case says of a rule.

import type { CaseRule, OpenTells } from "@civicsmith/slice-case-document";
import { dayWithin } from "@civicsmith/ui-published";
import { layout, list, paragraph, said, together, type View, written } from "@civicsmith/ui-shell";
import { small } from "./parts.ts";

export type Open = NonNullable<CaseRule["open"]>;
/** In which order the statements are told, as in the signed text: what the office did beside how it reads the words. */
const TELLS: Readonly<Record<OpenTells, number>> = {
  ...{ can_be_read: 0, written_by: 1, did: 2, office_reads: 3, gained: 4, bore: 5 },
};
/** The kinds of statement, in that order. */
export const TELLING = (Object.keys(TELLS) as OpenTells[]).sort((a, b) => TELLS[a] - TELLS[b]);
export const inTelling = <T extends { readonly is: OpenTells }>(says: readonly T[]): readonly T[] =>
  [...says].sort((a, b) => TELLS[a.is] - TELLS[b.is]);
/** Whether it is told how the office reads the words. */
export const isReadingTold = ({ says }: Pick<Open, "says">): boolean => says.some(({ is }) => is === "office_reads");
/** The pieces of the rule that are open, each in quotation marks. */
export const piecesOf = (words: readonly string[]): string => words.map((one) => `“${one}”`).join("; ");

/** What the case says of a rule's open words, set apart as the team's. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export const openSaid = (open: Open): View =>
  layout(
    "box",
    paragraph(said({ key: "screen.published.rule-open", values: { words: "" } }), written(piecesOf(open.words))),
    small(said("screen.published.rule-open-whose")),
    list([
      ...inTelling(open.says).map((one) =>
        together(said({ key: `screen.published.rule-open-${one.is}`, values: { says: "" } }), written(one.says)),
      ),
      ...(isReadingTold(open) ? [] : [said("screen.published.rule-open-no_reading")]),
      ...(open.unsettledOn === null
        ? []
        : [said({ key: "screen.published.rule-open-unsettled", values: { day: dayWithin(open.unsettledOn) } })]),
    ]),
  );
