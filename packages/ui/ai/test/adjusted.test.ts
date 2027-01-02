// How an answer stands by what its member changed of it: a line goes or comes only by a pick, and no pick proves anything.
import assert from "node:assert/strict";
import test from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import {
  type Adjusted,
  adjusted,
  type LineAt,
  type MemberPick,
  picked,
  pickedFrom,
  unpicked,
} from "../src/adjusted.ts";

const SEARCHED: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 4, papers: 4 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const sentence = (words: string, ...papers: readonly string[]): AnswerSentence => ({
  ...{ words, says: "quote" },
  rests: papers.map((paper) => ({ on: "words", document: paper as Id<string>, address: "page 1", quote: words })),
});
/** An answer of so many lines, each of its own paper, and the picks on them by their places. */
function answer(count: number, own: Partial<AnswerSearched>) {
  const named = Array.from({ length: count }, (_, at) => sentence(`Line ${at}.`, `INFO-${at}`));
  const from = pickedFrom(named, { ...SEARCHED, ...own });
  const line = (at: number): LineAt => from.lines[at] ?? { text: "", places: [] };
  return {
    from,
    by: (...picks: readonly MemberPick[]): Adjusted => adjusted(from, picks),
    leave: (at: number): MemberPick => ({ does: "leave_out", line: line(at) }),
    put: (at: number): MemberPick => ({ does: "put_in", line: line(at) }),
    same: (...at: readonly number[]): MemberPick => ({ does: "same", lines: at.map(line) }),
    differ: (...at: readonly number[]): MemberPick => ({ does: "differ", lines: at.map(line) }),
  };
}
const answered = (asked: string | null): MemberPick => ({ does: "answered", asked });
const only = (number: string): MemberPick => ({ does: "only", number });
const stood = ({ lines }: Adjusted) => lines.map(({ stands }) => stands);
const part = (asked: string | null, lines: readonly number[], isWhole = true) => ({ asked, lines, isWhole });

const TWO_PARTS = { parts: [part("how much", [0, 1]), part("when", [2])] };

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("a part that came whole is untold once a line of it is left out, whole beside one that gives the thing differently, and open without any", () => {
  const plain = answer(3, TWO_PARTS);
  assert.deepEqual([plain.by().answers, plain.by().open], ["all", []]);
  const one = plain.by(plain.leave(0));
  assert.deepEqual([stood(one), one.answers, one.open], [["left_out", "as_it_came", "as_it_came"], "untold", []]);
  const both = plain.by(plain.leave(0), plain.leave(1));
  assert.deepEqual([both.answers, both.open], ["some", [{ asked: "how much", byMember: true }]]);
  assert.equal(plain.by(plain.leave(0), plain.leave(1), plain.leave(2)).answers, "nothing_left");

  const group = answer(3, { ...TWO_PARTS, differ: [[0, 1]] });
  assert.equal(group.by(group.leave(0)).answers, "all");
  assert.equal(group.by(group.leave(0), group.same(1, 0)).answers, "untold");

  const pair = answer(3, { ...TWO_PARTS, twoAmounts: [[[0], [1]]] });
  assert.equal(pair.by(pair.leave(0)).answers, "untold");
  assert.equal(pair.by(pair.leave(0), pair.differ(0, 1)).answers, "all");
});

test("of two contracts the lines of the other go, by no pick of their own, and the part stays whole unless the member left one out too", () => {
  const heads = [
    { number: "2051-1", at: [0] },
    { number: "2051-2", at: [1] },
  ];
  const two = answer(3, { ...TWO_PARTS, heads });
  const chosen = two.by(only("2051-2"));
  assert.deepEqual(
    chosen.lines.map(({ stands, byMember }) => [stands, byMember]),
    [
      ["left_out", false],
      ["as_it_came", false],
      ["as_it_came", false],
    ],
  );
  assert.equal(chosen.answers, "all");
  const left = two.by(only("2051-2"), two.leave(0));
  assert.deepEqual([left.lines[0]?.byMember, left.answers], [true, "untold"]);
});

test("a part that came open stays so until the member says that it is answered, which holds only while a line stands", () => {
  const open = answer(2, { answers: "some", parts: [part("how much", [0]), part("when", [1], false)] });
  const WHEN = { asked: "when", byMember: false };
  const less = open.by(open.leave(1));
  assert.deepEqual([less.answers, less.open], ["some", [WHEN]]);
  const said = open.by(answered("when"));
  assert.deepEqual([said.answers, said.open, said.answered], ["all", [], ["when"]]);
  const none = open.by(open.leave(0), open.leave(1), answered("when"));
  assert.deepEqual(
    [none.answers, none.open, none.answered],
    ["nothing_left", [{ asked: "how much", byMember: true }, WHEN], []],
  );
  const wordless = answer(2, { parts: [part(null, [0, 1])] });
  assert.equal(wordless.by(wordless.leave(0), answered(null)).answers, "all");
});

test("a line named at first alone is put in and closes no part, and no count of days outlasts it", () => {
  const counted = { from: "2051-03-01", to: "2051-03-08", days: 7, at: [[0], [0]] } as const;
  const some = answer(2, { answers: "some", parts: [part("how much", [0], false)], first: [1], counted });
  assert.equal(some.by().isCounted, true);
  const put = some.by(some.put(1));
  assert.deepEqual([stood(put), put.lines[1]?.byMember], [["as_it_came", "put_in"], true]);
  assert.deepEqual([put.answers, put.open.length, put.isCounted], ["some", 1, false]);
  // Without it nothing that answers would stand.
  assert.equal(some.by(some.leave(0)).answers, "nothing_left");
  assert.equal(some.by(some.leave(0), some.put(1)).answers, "some");
  assert.deepEqual(some.by(some.put(0)), some.by());
});

test("days stay counted while a line stands that gives each of the two, and where nobody knows which do, until the first goes", () => {
  const counted = { from: "2051-03-01", to: "2051-03-08", days: 7 };
  const known = answer(3, { counted: { ...counted, at: [[0], [1, 2]] } });
  assert.equal(known.by(known.leave(1)).isCounted, true);
  assert.equal(known.by(known.leave(1), known.leave(2)).isCounted, false);
  const older = answer(3, { counted });
  assert.deepEqual([older.by().isCounted, older.by(older.leave(2)).isCounted], [true, false]);
});

test("that two lines differ stays when one is left out, two amounts need a line for each, and what is said of either is said of all its lines", () => {
  const all = answer(3, { differ: [[0, 1]], twoAmounts: [[[1], [2]]] });
  const said = (...picks: readonly MemberPick[]) => {
    const { saidOfDiffer, saidOfTwo } = all.by(...picks);
    return [...saidOfDiffer, ...saidOfTwo];
  };
  assert.deepEqual(said(all.leave(0)), [null, null]);
  assert.deepEqual(said(all.leave(2), all.same(1, 2)), [null, "gone"]);
  assert.deepEqual(said(all.same(1, 0), all.differ(2, 1)), ["same", "differ"]);
  assert.deepEqual(said(all.same(1, 2)), [null, "same"]);
  assert.deepEqual(said(all.same(0)), [null, null]);
});

test("what was only to be read with a line goes with it, and what was replaced goes with any that may have replaced it", () => {
  const read = answer(5, {
    parts: [part("how much", [0, 1])],
    with: [
      { at: 0, needs: [2, 3, 4] },
      { at: 1, needs: [2] },
    ],
    replaced: [
      { at: 3, by: [0] },
      { at: 4, by: [0, 1] },
    ],
  });
  const goes = (...picks: readonly MemberPick[]) => read.by(...picks).lines.map((one) => one.goneWith);
  assert.deepEqual(stood(read.by(read.leave(0))), ["left_out", "as_it_came", "as_it_came", "gone", "gone"]);
  assert.deepEqual(goes(read.leave(0)), [null, null, null, 0, 0]);
  assert.deepEqual(goes(read.leave(1)), [null, null, null, null, 1]);
  assert.deepEqual(goes(read.leave(0), read.leave(1)), [null, null, 0, 0, 0]);
  // A condition of a condition goes with the line that both were for.
  const chain = answer(3, {
    parts: [part("how much", [0])],
    with: [
      { at: 0, needs: [1] },
      { at: 1, needs: [2] },
    ],
  });
  assert.deepEqual(
    chain.by(chain.leave(0)).lines.map((one) => one.goneWith),
    [null, 0, 0],
  );
  // One that answers itself stays.
  const own = answer(2, { parts: [part("how much", [0, 1])], with: [{ at: 0, needs: [1] }] });
  assert.deepEqual(stood(own.by(own.leave(0))), ["left_out", "as_it_came"]);
});

test("a line is found by its words and one of its places, and a pick that fits nothing here or isn't known does nothing", () => {
  const from = pickedFrom([sentence("It cost $5.", "INFO-1", "INFO-2"), sentence("It cost $5.", "INFO-3")], SEARCHED);
  const leaves = (text: string, paper: string): MemberPick => ({
    does: "leave_out",
    line: { text, places: [{ paper, address: "page 1" }] },
  });
  assert.deepEqual(stood(adjusted(from, [leaves("It cost $5.", "INFO-2")])), ["left_out", "as_it_came"]);
  // What a browser kept of a newer release.
  const newer: readonly MemberPick[] = JSON.parse('[{"does":"join","line":{"text":"It cost $5.","places":[]}}]');
  const unmet = [leaves("It cost $5.", "INFO-4"), leaves("It cost $6.", "INFO-1"), answered("when"), only("2051-1")];
  assert.deepEqual(adjusted(from, [...unmet, ...newer]), adjusted(from, []));
});

test("a pick takes the place of an earlier one about the same thing, and taken back leaves the others", () => {
  const { leave, put, same, differ } = answer(3, {});
  const kept = [leave(0), same(0, 1), answered("when"), only("2051-1"), leave(2)];
  assert.deepEqual(picked(kept, put(0)), [...kept.slice(1), put(0)]);
  assert.deepEqual(picked(kept, differ(1, 0)), [kept[0], ...kept.slice(2), differ(1, 0)]);
  assert.deepEqual(picked(kept, only("2051-2")), [...kept.slice(0, 3), kept[4], only("2051-2")]);
  assert.deepEqual(picked(kept, answered(null)), [...kept, answered(null)]);
  assert.deepEqual(unpicked(kept, answered("when")), [...kept.slice(0, 2), ...kept.slice(3)]);
  assert.equal(kept.length, 5);
});

test("an older answer, which tells no parts, says no more of how far it goes than what it left open", () => {
  const all = answer(2, { with: [{ at: 0, needs: [1] }] });
  assert.deepEqual([all.by().answers, all.by(all.leave(1)).answers], ["all", "all"]);
  const two = answer(2, {});
  assert.equal(two.by(two.leave(0)).answers, "untold");
  const some = answer(2, { answers: "some", notAnswered: ["when"], isOpenUntold: true });
  const left = some.by(some.leave(0));
  assert.deepEqual(
    [left.answers, left.open],
    [
      "some",
      [
        { asked: "when", byMember: false },
        { asked: null, byMember: false },
      ],
    ],
  );
  const unsettled = answer(1, { answers: null });
  assert.equal(unsettled.by(unsettled.leave(0)).answers, null);
});
