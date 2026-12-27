// What a case says that nobody writes for it: what was searched, as it is computed, and the timeline of what its findings
// rest on.

import { codeWord } from "@civicsmith/edge-words";
import {
  facts as namesWithValues,
  layout,
  list,
  type Phrase,
  said,
  section,
  type View,
  written,
  lanes,
} from "@civicsmith/ui-shell";
import { LEVELS } from "./case-citing.ts";
import { type CaseView, evidenceOf } from "./case-seen.ts";
import { asked, caseWhen, line, sentences, small, space, unreadSaid, worldTime } from "./parts.ts";

/** What stands in place of a part of the evidence that isn't there: that it is still read, couldn't be, or isn't drawn;
 *  never that there is none. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const undrawn = (view: CaseView): View =>
  unreadSaid(asked(view.readings.copy)) ?? layout("note", said("screen.case.part-not-drawn"));

// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
export function searched(view: CaseView): View {
  const held = evidenceOf(view)?.searched ?? null;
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
                sentences(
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

// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export function timeline(view: CaseView): View {
  const held = evidenceOf(view)?.timeline ?? null;
  const events = (all: NonNullable<typeof held>["theyDid"], ours: boolean) =>
    all.map((one, at) => ({ one, ours, key: `${ours ? "ours" : "theirs"}-${at}` }));
  const all = held === null ? [] : [...events(held.theyDid, false), ...events(held.weDid, true)];
  const dated = all.filter(({ one }) => one.when !== null);
  const undated = all.filter(({ one }) => one.when === null);
  // Each lane comes in its own order; one with another they stand by their dates as those are written.
  const inOrder = [...dated].sort((a, b) => ((a.one.when?.value ?? "") < (b.one.when?.value ?? "") ? -1 : 1));
  return section(
    codeWord("case-drafts", "timeline"),
    held === null
      ? undrawn(view)
      : all.length === 0
        ? layout("note", said("screen.case.timeline-none"))
        : layout(
            "stack",
            inOrder.length === 0
              ? null
              : lanes({
                  theirs: codeWord("case-document", "they_did"),
                  ours: codeWord("case-document", "we_did"),
                  events: inOrder.map(({ one, ours, key }) => ({
                    key,
                    ...(one.when !== null && { when: worldTime(one.when) }),
                    what: written(one.what),
                    ours,
                  })),
                }),
            undated.length === 0
              ? null
              : layout(
                  "stack",
                  small(said("screen.published.timeline-undated")),
                  list(
                    undated.map(({ one, ours }) =>
                      line(said(codeWord("case-document", ours ? "we_did" : "they_did")), written(one.what)),
                    ),
                  ),
                ),
          ),
    { means: "screen.case.timeline-means" },
  );
}
