// What stands with an answer that is made of the papers' own sentences: which of them differ and what one is, how far they answer,
// and what was looked through. Civicsmith counted all of it; of an AI are only the words marked so.

import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import { called, day, layout, paragraph, said, type View } from "@civicsmith/ui-shell";
import { line, listing, sentences, space } from "./parts.ts";

/** The sentences as they are shown, each with what it is beneath it; and above those that give one thing differently, that they do,
 *  once for those that stand one after another. They keep the papers' order, since a heading stands before its row. */
export function papersShown(shown: readonly View[], { differ, notes }: AnswerSearched): readonly View[] {
  return shown.flatMap((one, at) => {
    const isFirst = differ.includes(at) && !differ.includes(at - 1);
    const what = notes.filter((note) => note.at === at);
    return [
      ...(isFirst
        ? [paragraph(said(differ.length === 1 ? "screen.assistant.paper-differs" : "screen.assistant.papers-differ"))]
        : []),
      what.length === 0
        ? one
        : layout(
            "stack",
            one,
            ...what.map(({ why }) => layout("small", said(codeWord("answer-check.answer-searched.notes.why", why)))),
          ),
    ];
  });
}

const quoted = (words: readonly string[]): View => listing(...words.map((one) => called(`“${one}”`)));
const words = (key: Parameters<typeof said>[0], all: readonly string[]): View | null =>
  all.length === 0 ? null : layout("small", said(key), space, quoted(all));

/** What wasn't read, each by a sentence of its own; none where there was nothing else to read. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
function notRead(given: AnswerSearched["notRead"]): readonly View[] {
  const { pages, isMore, isCut, unsearched, withoutText, isBeside, isAllSearchable } = given;
  const all = [
    pages === 0 ? null : said({ key: "screen.assistant.pages-unread", values: { pages } }),
    isMore ? said("screen.assistant.pages-unlisted") : null,
    // It was searched by words, so that nobody knows of the pages that have none of them.
    withoutText === null ? said("screen.assistant.pages-uncounted") : null,
    isCut ? said("screen.assistant.search-cut") : null,
    withoutText === null || withoutText === 0
      ? null
      : said({ key: "screen.assistant.papers-textless", values: { count: withoutText } }),
    isBeside ? said("screen.assistant.beside-unread") : null,
    isAllSearchable ? null : said("screen.assistant.not-all-searchable"),
  ].filter((one) => one !== null);
  const without = words("screen.assistant.not-searched-for", unsearched);
  return [...(all.length === 0 ? [] : [layout("small", sentences(...all))]), ...(without === null ? [] : [without])];
}

/** The lines under the sentences. That all there is was read is said only where nothing at all stands against it; and what the
 *  assistant never looks in is said always, in the same words, whether or not there is any. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function searchedShown(searched: AnswerSearched): View {
  const { answers, notAnswered, counted, mayBeMore, read } = searched;
  const unread = notRead(searched.notRead);
  const searchedFor = (byAi: boolean) => searched.words.flatMap((one) => (one.byAi === byAi ? [one.says] : []));
  return layout(
    "stack",
    paragraph(
      sentences(
        said(
          answers === null
            ? "screen.assistant.how-far-unsettled"
            : codeWord("answer-check.answer-searched.answers", answers),
        ),
        mayBeMore ? said("screen.assistant.may-be-more") : null,
      ),
    ),
    notAnswered.length === 0 ? null : paragraph(said("screen.assistant.nothing-found-for"), space, quoted(notAnswered)),
    counted === null
      ? null
      : paragraph(
          line(
            day(counted.from),
            day(counted.to),
            said({ key: "screen.assistant.days-counted", values: { days: counted.days } }),
          ),
        ),
    words("screen.assistant.searched-for", searchedFor(false)),
    words("screen.assistant.searched-by-ai", searchedFor(true)),
    layout(
      "small",
      sentences(
        said({ key: "screen.assistant.pages-read", values: { pages: read.pages, papers: read.papers } }),
        unread.length === 0 ? said("screen.assistant.all-read") : null,
      ),
    ),
    ...unread,
    layout(
      "small",
      sentences(said(codeWord("looks", "members_only_uncounted")), said("screen.assistant.look-uncounted")),
    ),
  );
}
