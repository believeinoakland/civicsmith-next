// What a case says of what was searched, which nobody writes and which is computed; and what stands in place of any part of
// its evidence that isn't there.

import { codeWord } from "@civicsmith/edge-words";
import {
  layout,
  list,
  facts as namesWithValues,
  type Phrase,
  said,
  section,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { LEVELS } from "./case-citing.ts";
import { type CaseView, type Evidence, evidenceOf } from "./case-seen.ts";
import { asked, caseWhen, line, sentences, small, space, unreadSaid } from "./parts.ts";

/** What stands in place of a part of the evidence that isn't there: that it is still read, couldn't be, or isn't drawn;
 *  never that there is none. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const undrawn = (view: CaseView): View =>
  unreadSaid(asked(view.readings.copy)) ?? layout("note", said("screen.case.part-not-drawn"));

// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
export function searched(view: CaseView, held: Evidence["searched"] = evidenceOf(view)?.searched ?? null): View {
  return section(
    codeWord("case-document", "searched"),
    held === null
      ? undrawn(view)
      : layout(
          "stack",
          small(said("screen.case.searched-say")),
          namesWithValues(
            LEVELS.map((level): readonly [Phrase, View] => {
              const { outcome, subjects, looked, neverLooked, undetermined, unidentified, lastLooked } =
                held.levels[level];
              const count = (key: "never" | "untold" | "unidentified", n: number): View | null =>
                n === 0 ? null : said({ key: `screen.case.searched-${key}`, values: { count: n } });
              return [
                codeWord("case-facts", level),
                line(
                  said(codeWord("case-facts.search-outcome", outcome)),
                  subjects === 0
                    ? null
                    : said({ key: "screen.published.looked-of", values: { looked, all: subjects } }),
                  count("never", neverLooked),
                  count("untold", undetermined),
                  count("unidentified", unidentified),
                  lastLooked === null ? null : sentences(said("screen.case.searched-last"), caseWhen(lastLooked)),
                ),
              ];
            }),
          ),
          held.looks.length === 0
            ? null
            : list(
                held.looks.map((one) =>
                  line(
                    caseWhen(one.at),
                    said(codeWord("case-facts", one.level)),
                    written(one.asked),
                    written(one.outcome),
                  ),
                ),
              ),
          small(said("screen.case.searched-at"), space, caseWhen(held.at)),
        ),
    { means: "screen.case.searched-means" },
  );
}
