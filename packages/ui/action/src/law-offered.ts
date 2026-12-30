// The laws that the rules of the team's places give a kind of action: how current each is, by what each place's entry says
// of where and when it was read; and choosing which of them an action goes under.

import { codeWord } from "@civicsmith/edge-words";
import type { LawForOffice } from "@civicsmith/slice-action";
import { called, field, type Phrase, said, strong, tag, together, type View } from "@civicsmith/ui-shell";
import { type InLanguage, joined, line, small, space } from "./parts.ts";

/** A basis that is a reading: its day, then where it was read. */
const READING = /^(\d{4}-\d{2}-\d{2})(?:\s+(.*))?$/s;
const NOT_REREAD = "NOT_YET_REREAD";
/** How current a thing is, by what one place says of it: in a few words, and in full. */
function currency(basis: string, language: string): readonly [short: Phrase, full: Phrase] {
  if (basis === NOT_REREAD) return ["screen.elsewhere.not-reread", "screen.subject.current-not-reread"];
  const [, day, source] = READING.exec(basis) ?? [];
  if (day === undefined || Number.isNaN(Date.parse(day)))
    return ["screen.subject.current", { key: "screen.subject.current-told", values: { basis } }];
  const read = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(day));
  return [
    { key: "screen.elsewhere.read", values: { day: read } },
    source === undefined
      ? { key: "screen.subject.current-read", values: { day: read } }
      : { key: "screen.subject.current-read-at", values: { day: read, source } },
  ];
}

/** How current a law is, a mark for each different thing that the places giving it say. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export const howCurrent = ({ liking }: InLanguage, { bases }: Pick<LawForOffice, "bases">): View =>
  joined(
    [...new Set(bases.map(({ basis }) => basis))].map((basis) => {
      const [short, means] = currency(basis, liking.language);
      return tag(short, { means });
    }),
    " ",
  );

/** Choosing among the laws offered, each with whom it binds, or why it can't be told to bind this office; and beneath,
 *  how current each is, since a mark inside a choice can't be opened without choosing it. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export const lawsOffered = (view: InLanguage, laws: readonly LawForOffice[]): View | null =>
  laws.length === 0
    ? null
    : together(
        field({
          name: "laws",
          label: "screen.start-action.laws-offered",
          takes: {
            any: laws.map(({ name, citation, level, binds, untold }) => ({
              value: citation,
              words: line(
                strong(called(name)),
                called(citation),
                said(codeWord("action", level)),
                binds === null ? null : called(binds),
                untold === null ? null : said(codeWord("action", untold)),
              ),
            })),
          },
        }),
        ...laws.map((law) => small(called(law.citation), space, howCurrent(view, law))),
      );
