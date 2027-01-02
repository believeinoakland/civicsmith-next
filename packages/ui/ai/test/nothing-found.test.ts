// What a member reads where no page was read: that nothing was found in what was searched, never that there is nothing, and only
// where that is so. What wasn't searched stands beneath.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import { keysIn } from "@civicsmith/ui-shell";
import { searchedShown } from "../src/searched.ts";

const NO_PAGE: AnswerSearched = {
  ...{ answers: null, notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: true },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 0, papers: 0 } },
  words: [{ says: "Elm Paving", byAi: false }],
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: null },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const FAR = ["found-nothing", "no-page-read", "how-far-unsettled", "may-be-more"].map(
  (one) => `screen.assistant.${one}`,
);

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
// canon:ej0xnp — The assistant answers only from what the team holds
test("where no page was read a member is told what the search came to, and beneath it what wasn't searched", () => {
  const { notRead } = NO_PAGE;
  const cases: readonly (readonly [Partial<AnswerSearched>, far: readonly string[], beneath: string])[] = [
    [{}, ["found-nothing"], "pages-uncounted"],
    [{ notRead: { ...notRead, isCut: true } }, ["found-nothing"], "search-cut"],
    [{ notRead: { ...notRead, isAllSearchable: false } }, ["found-nothing"], "not-all-searchable"],
    // Found, and not read.
    [{ notRead: { ...notRead, pages: 2 } }, ["no-page-read"], "pages-unread"],
    // Nothing was searched for: no paper has text, or no search was made.
    [{ words: [], notRead: { ...notRead, withoutText: 3 } }, ["no-page-read"], "papers-textless"],
    [{ words: [], notRead: { ...notRead, unsearched: ["Elm Paving"] } }, ["no-page-read"], "not-searched-for"],
    [{ read: { pages: 1, papers: 1 } }, ["how-far-unsettled", "may-be-more"], "pages-uncounted"],
  ];
  for (const [over, far, beneath] of cases) {
    const keys: readonly string[] = keysIn(searchedShown({ ...NO_PAGE, ...over }, () => []));
    assert.deepEqual(
      [keys.filter((key) => FAR.includes(key)), keys.includes(`screen.assistant.${beneath}`)],
      [far.map((one) => `screen.assistant.${one}`), true],
      beneath,
    );
  }
});
