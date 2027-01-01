// What stands under an answer of the papers' own sentences, and what of it a member reads who may no longer see all that was read.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import { keysIn } from "@civicsmith/ui-shell";
import { searchedShown } from "../src/searched.ts";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const WHOLE: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [] },
  read: { pages: 2, papers: 1 },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const ALL_READ = "screen.assistant.all-read";

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("that all there is was read is said only where nothing stands against it, and each thing that does is said", () => {
  assert.ok(keysIn(searchedShown(WHOLE, () => [])).includes(ALL_READ));
  const against: readonly (readonly [Partial<AnswerSearched["notRead"]>, string])[] = [
    [{ pages: 3 }, "screen.assistant.pages-unread"],
    [{ isMore: true }, "screen.assistant.pages-unlisted"],
    [{ isCut: true }, "screen.assistant.search-cut"],
    [{ unsearched: ["1002"] }, "screen.assistant.not-searched-for"],
    [{ withoutText: 1 }, "screen.assistant.papers-textless"],
    [{ withoutText: null }, "screen.assistant.pages-uncounted"],
    [{ isBeside: true }, "screen.assistant.beside-unread"],
    [{ isAllSearchable: false }, "screen.assistant.not-all-searchable"],
  ];
  for (const [notRead, key] of against) {
    const keys: readonly string[] = keysIn(
      searchedShown({ ...WHOLE, notRead: { ...WHOLE.notRead, ...notRead } }, () => []),
    );
    assert.deepEqual([keys.includes(key), keys.includes(ALL_READ)], [true, false], key);
  }
});

const quote = (words: string) => ({
  ...{ words, says: "quote" },
  rests: [{ on: "words", document: "INFO-1", address: "p5", quote: words }],
});
const SENTENCES = ["It cost $5,000.", "Audit | 5,500", "It cost $6,000."].map(quote);
const drawn = (over: object) => keysOf(null, { why: "finished" }, answered({ sentences: SENTENCES, ...over }));

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("beneath sentences that differ stands that they do, and what one is, and under them how far they answer and by which words", () => {
  const searched: AnswerSearched = {
    ...{ ...WHOLE, answers: "some", notAnswered: ["who paid"], differ: [[0, 2]], mayBeMore: true },
    notes: [{ at: 1, why: "table_row" }],
    counted: { from: "2026-01-01", to: "2026-01-04", days: 3 },
    words: [
      { says: "cost", byAi: false },
      { says: "fee", byAi: true },
    ],
  };
  const lines = [
    "screen.assistant.papers-differ",
    codeWord("answer-check.answer-searched.notes.why", "table_row"),
    "screen.assistant.papers-differ",
    codeWord("answer-check.answer-searched.answers", "some"),
    "screen.assistant.may-be-more",
    "screen.assistant.nothing-found-for",
    "screen.assistant.days-counted",
    "screen.assistant.searched-for",
    "screen.assistant.searched-by-ai",
    "screen.assistant.pages-read",
    ALL_READ,
    codeWord("looks", "members_only_uncounted"),
    "screen.assistant.look-uncounted",
  ];
  assert.deepEqual(
    drawn({ searched }).filter((key) => lines.includes(key)),
    lines,
  );
  // One that gives two things itself isn't said to differ from another.
  const alone = drawn({ searched: { ...searched, differ: [[0]] } });
  assert.deepEqual(
    ["screen.assistant.paper-differs", "screen.assistant.papers-differ"].map((key) => alone.includes(key)),
    [true, false],
  );
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("whoever may no longer see all that was read learns that something was left out, and nothing more", () => {
  const withheld = ["no_longer_seen"];
  const left = drawn({ withheld, searched: { withheld: true, notes: [] } });
  assert.deepEqual(left, drawn({ withheld }));
  assert.ok(left.includes("screen.assistant.left-out"));
});
