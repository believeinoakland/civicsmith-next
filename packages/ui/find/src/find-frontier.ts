// Where nobody has looked, and what is worth looking at again, at each of the four levels a search has.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  called,
  expunged,
  field,
  identifier,
  layout,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  tabs,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { FindView, Level, Part, Reads } from "./find-seen.ts";
import {
  asked,
  asText,
  documentAt,
  isDocument,
  line,
  nobodyLooked,
  sentences,
  space,
  turning,
  valueOf,
} from "./parts.ts";

const LEVELS: readonly Level[] = ["documents", "content", "meaning", "internet"];
const PARTS: readonly Part[] = ["not_looked", "candidates", "looked"];
const PART: Readonly<Record<Part, Phrase>> = {
  not_looked: "screen.find.frontier-not-looked",
  candidates: "screen.find.frontier-candidates",
  looked: "screen.find.frontier-looked",
};

type Entry = Reads["frontier"]["entries"]["items"][number];
type Subject = Extract<Entry, { readonly looked: false }>["subject"];

/** Stands for an address or a document's own words where they are not told: gone for good, or not while the document is
 *  out of use. */
const untold = (withheld: true | undefined): View => (withheld ? said("screen.find.words-held") : expunged);

/** What was looked for, or could be. Words that were removed for good are said to be. */
function subjectOf(subject: Subject | Extract<Entry, { readonly looked: true }>["latest"]["subject"]): View {
  switch (subject.kind) {
    case "address":
      return subject.address === null ? untold(subject.withheld) : identifier(subject.address);
    case "described":
    case "lead":
      return subject.words === null ? said(codeWord("looks", "not_said")) : written(subject.words);
    case "reference":
      return line(
        subject.reference === null ? untold(subject.withheld) : written(subject.reference),
        together(said("screen.find.named-in"), space, documentAt(asText(subject.document))),
      );
    default:
      return said(codeWord("looks", subject.kind));
  }
}

/** One thing somebody could look at: that nobody did, or what the latest look found, and when. */
// canon:crnvxr — Find
function entered(entry: Entry): View {
  if (!entry.looked) {
    const { subject, channel, foundIn, throughHunch, missing } = entry;
    const nobody = missing.missing === "nobody_looked";
    return row({
      key: valueOf(subject, channel, foundIn),
      // That nobody looked is said only where that is what is known.
      mark: nobody ? nobodyLooked : withIcon("question"),
      words: subjectOf(subject),
      beneath: line(
        said(codeWord("looks.frontier-channel", channel)),
        foundIn !== null && isDocument(asText(foundIn)) ? documentAt(asText(foundIn)) : null,
        throughHunch ? said("screen.find.through-hunch") : null,
        missing.missing === "nobody_looked"
          ? null
          : undetermined(
              said(
                missing.missing === "undetermined" ? "screen.find.frontier-untold" : codeWord("looks", missing.missing),
              ),
            ),
      ),
    });
  }
  const { latest, candidate, repair, lastVerified } = entry;
  const better =
    repair === null
      ? null
      : (foreignCodeWord("@civicsmith/intake-acquisition" as never, repair) ??
        foreignCodeWord("@civicsmith/intake-capture" as never, repair));
  return row({
    key: valueOf(latest.subject, latest.at),
    mark: withIcon("search"),
    words: subjectOf(latest.subject),
    beneath: line(
      said(codeWord("looks", latest.state)),
      moment(asText(latest.lastSeen ?? latest.at)),
      lastVerified === null ? null : together(said("screen.find.last-found"), space, moment(asText(lastVerified))),
      candidate ? said("screen.find.look-again") : null,
      better === null ? null : said(better),
    ),
  });
}

/** What is known at a level and what was not looked at, in the member's words. A short list never passes for a whole one:
 *  what could not be read is said. */
export function nobodyHasLooked({ memory, readings, remember }: FindView): View {
  const { frontier } = memory;
  const opened = (level: Level, part: Part): void => remember({ frontier: { level, part, turned: [] } });
  return section(
    "screen.find.frontier",
    together(
      layout("small", sentences(nobodyLooked, said("screen.find.frontier-says"))),
      layout(
        "acts",
        press({
          label: "screen.find.frontier-see",
          means: "screen.find.frontier-see-means",
          on: frontier !== null,
          does: () => (frontier === null ? opened("documents", "not_looked") : remember({ frontier: null })),
        }),
      ),
      frontier === null
        ? null
        : tabs({
            name: "frontier",
            label: "screen.find.frontier-levels",
            tabs: LEVELS.map((level) => ({ value: level, words: codeWord("dimension", level) })),
            stands: frontier.level,
            choose: (level) => opened(LEVELS.find((one) => one === level) ?? "documents", frontier.part),
            body: together(
              field({
                name: "frontier-part",
                label: "screen.find.frontier-part",
                takes: { one: PARTS.map((part) => ({ value: part, words: said(PART[part]) })) },
                choices: "menu",
                atOnce: {
                  stands: frontier.part,
                  choose: (part) => opened(frontier.level, PARTS.find((one) => one === part) ?? "not_looked"),
                },
              }),
              state(asked(readings.frontier), ({ entries, tally, notRead, opened: log }) =>
                together(
                  entries.items.length === 0
                    ? layout("note", said("screen.find.frontier-none"))
                    : layout("sheet", ...entries.items.map((entry) => entered(entry))),
                  turning("frontier", frontier.turned, entries.next, (turned) =>
                    remember({ frontier: { ...frontier, turned } }),
                  ),
                  tally === null
                    ? null
                    : layout(
                        "small",
                        line(
                          ...(["present", "partial", "looked_absent", "looked_indeterminate"] as const).map((found) =>
                            together(said(codeWord("looks", found)), called(`: ${tally[found]}`)),
                          ),
                          tally.bounded ? said("screen.find.frontier-bounded") : null,
                        ),
                      ),
                  notRead.length === 0
                    ? null
                    : paragraph(
                        said("screen.find.frontier-not-read"),
                        space,
                        ...notRead.map(({ what }) =>
                          together(
                            said(
                              what === "repair"
                                ? "screen.find.frontier-repair"
                                : codeWord("looks.frontier-channel", what),
                            ),
                            called(". "),
                          ),
                        ),
                      ),
                  layout("small", said("screen.find.frontier-since"), space, moment(asText(log.since))),
                ),
              ),
            ),
          }),
    ),
  );
}
