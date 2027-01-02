// What an AI is asked of two editions, to the letter, and what goes back of its answer, on an invented matter. The replies are
// written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Document, twoEditions } from "../contract.ts";
import { drive } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";

const edition = (id: string, sentences: readonly string[]): Document => ({ id, title: "", text: sentences.join(" ") });
const LAST = ["The lamps are old.", "The roof is flat."] as const;
const [FEE, DOGS, NOW] = ["The fee is $5 a day.", "Dogs\nstay outside.", "The fee is $7 a day."] as const;
const [HALL, DESK, SMOKE] = ["The hall has two doors.", "It is paid at the desk.", "Nobody may smoke."] as const;
const KEYS = "The keys hang by the door.";
const MATTER = twoEditions(HANDED, {
  first: edition("old", [HALL, FEE, DESK, SMOKE, DOGS, KEYS, ...LAST]),
  second: edition("new", [HALL, NOW, SMOKE, KEYS, DESK, "F7: the lamps are new.", ...LAST]),
});
const GONE = { stands: "none", otherwise: "gone" };

// The words of docs/engineering/slices/port/owed/ai-edition-words.md, to the letter.
const ASKING = `P1 and P2 are the first and the second edition of one text. Only a part of each is shown: every sentence that does not stand word for word in the other edition, with the sentence before it and the one after it.
Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. The numbers of the second are its own and tell nothing of the first. A line with = after its mark stands in both editions word for word; it is there only to show what is round about, and may stand at another place in the other edition. A line with three dots stands for sentences that are left out.

Take each line of the first edition that has no =, and say two things of it.
1. Which line of the second edition without = stands for it. A line stands for another if it has taken its place: it deals with the same thing, even if it now says something else of it, or the opposite. A line that deals only with something like it does not stand for it. If none does, "none".
2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. Say “now” and “before”, and use neither P1, P2 nor a mark. If two things in the sentence have changed, tell both in that line. If nothing, "nothing". A sentence can be turned around or put in other words throughout and still tell its readers the same: that is "nothing". A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other. If you said "none" in 1, say "gone" here.`;
const FORM = `an object {"stands": ..., "otherwise": ...}
"stands": the mark of the line of the second edition that stands for it, F and its number, or "none"
"otherwise": the one short line, or "nothing", or "gone"`;
const PAGES = `P1
E1 = The hall has two doors.
E2 The fee is $5 a day.
E3 = It is paid at the desk.
E4 = Nobody may smoke.
E5 Dogs stay outside.
E6 = The keys hang by the door.
...

P2
F1 = The hall has two doors.
F2 The fee is $7 a day.
F3 = Nobody may smoke.
...
F5 = It is paid at the desk.
F6 F7: the lamps are new.
F7 = The lamps are old.
...`;
const OF_ONE = `P1 and P2 are the first and the second edition of one text. One sentence of each is shown.
Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. The numbers of the second are its own and tell nothing of the first.

Take the line of the first edition, and say two things of it.
1. Whether the line of the second edition stands for it. A line stands for another if it has taken its place: it deals with the same thing, even if it now says something else of it, or the opposite. A line that deals only with something like it does not stand for it. If it does, give its mark. If it doesn't, "none".
2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. Say “now” and “before”, and use neither P1, P2 nor a mark. If two things in the sentence have changed, tell both in that line. If nothing, "nothing". A sentence can be turned around or put in other words throughout and still tell its readers the same: that is "nothing". A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other. If you said "none" in 1, say "gone" here.`;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the three messages, to the letter, and the version that their words have", () => {
  const { sent, first, second } = drive(MATTER, (_, { list }) =>
    list === "first" ? { E2: GONE, E5: GONE } : { E2: GONE },
  );
  assert.deepEqual([sent.length, second.length], [2, 1]);
  assert.equal(sent[0]?.told, "The rules.");
  assert.equal(
    sent[0]?.said,
    `${ASKING}

Answer with one JSON object and nothing else. It has one field for each line of the first edition that has no =, in their order, named by the mark of that line:
- "E2", "E5": each ${FORM}

${PAGES}`,
  );
  assert.equal(
    sent[1]?.said,
    `${OF_ONE}

Answer with one JSON object and nothing else. It has one field, named by the mark of the line of the first edition:
- "E2": ${FORM}

P1
E2 The fee is $5 a day.

P2
F2 The fee is $7 a day.`,
  );

  // Of a matter in parts only some of what differs is shown, and the asking says so.
  const all = (ends: string) => Array.from({ length: 130 }, (_, n) => `Hall ${n} ${ends}.`);
  const apart = twoEditions(HANDED, { first: edition("a", all("closes")), second: edition("b", all("opens")) });
  assert.ok(MATTER.ok && apart.ok && apart.jobs.length === 2);
  const [part] = apart.jobs;
  assert.ok(part !== undefined);
  const inPart = ASKING.replace(
    "every sentence that does not stand word for word in the other edition, with the sentence before it and the one after it.",
    "some of the sentences that do not stand word for word in the other edition, each with the sentence before it and the one after it. Other sentences may differ too; they are asked about apart.",
  ).replace("If none does,", "If none of those shown does,");
  const said = part.asks(null);
  assert.ok(said.startsWith(`${inPart}\n\nAnswer with one JSON object`));
  // No sentence of the first edition is shown that another part asks about.
  const [one = "", other = ""] = said.slice(said.indexOf("\n\nP1\n") + 5).split("\n\nP2\n");
  assert.deepEqual(
    [...one.matchAll(/^E\d+/gm)].map(([at]) => at),
    part.elements.map(({ id }) => id),
  );
  assert.ok(one.endsWith("\n...") && other.endsWith("\n..."));
  const [whole, pair] = [MATTER.jobs[0], MATTER.more(first)?.[0]];
  assert.ok(whole !== undefined && pair !== undefined);
  assert.deepEqual(
    [whole, pair, part].map((job) => [job.version, pinOf(job, new Map())]),
    [
      ["4", "1d896422e5d6b64629bb947ac6aec47a0835a2bb0d977b2758afee89a957081f"],
      ["4", "7d2de43b67063da8534af04388b6989135a3f170e77c8a22d7cbe6f4b308f608"],
      ["4", "e2cc43e775b0069cddc6be2d4ab7d4df8c7c2c7e8556b5c50900b6dc5c8acf33"],
    ],
  );
});

type Row = {
  readonly E2: { readonly stands: string; readonly otherwise?: string };
  readonly E5?: { readonly stands: string; readonly otherwise?: string };
  /** Words of the second message, where one goes out. */
  readonly goesBack?: string;
  readonly otherwise?: "nothing" | { readonly byAi: string };
  /** Of each fault its code and its ways. */
  readonly faults?: readonly (readonly [string, readonly [string, string] | null])[];
  /** Whether it has no label. */
  readonly isOpen?: true;
};
const LINE = "The fee is now $7 a day; before it was $5.";
const ROWS: readonly Row[] = [
  { E2: { stands: "F2", otherwise: LINE }, otherwise: { byAi: LINE } },
  // A mark in the line is no figure. The form's own words count in any letters, and "none" alone says "gone".
  { E2: { stands: "F2", otherwise: "P1 had $5, F2 has $7." }, otherwise: { byAi: "P1 had $5, F2 has $7." } },
  { E2: { stands: "f2", otherwise: "Nothing." }, E5: { stands: "none" }, otherwise: "nothing" },
  {
    ...{ E2: { stands: "F2" }, faults: [["left_out", null]] },
    goesBack: 'This of it stands, and is kept: {"stands":"F2"}\nYou gave no answer to this item.',
  },
  {
    ...{ E2: { stands: "F2", otherwise: "Now $9." }, faults: [["figure_not_read", null]] },
    goesBack: "This figure, day or name isn't in the source you gave: '9'. E2 reads: 'The fee is $5 a day.'",
  },
  {
    ...{ E2: { stands: "F2", otherwise: "gone" }, faults: [["unclear", null]] },
    goesBack: "It can be read in two ways: none or F2.",
  },
  // The AI's own line is no way that a member is told.
  {
    ...{ E2: { stands: "none", otherwise: "Now $7." }, isOpen: true, faults: [["unclear", null]] },
    goesBack: "It can be read in two ways: gone or Now $7.",
  },
  {
    ...{ E2: { stands: "none", otherwise: "nothing" }, isOpen: true, faults: [["unclear", ["gone", "nothing"]]] },
    goesBack: "It can be read in two ways: gone or nothing.",
  },
  {
    ...{ E2: { stands: "F5", otherwise: LINE }, isOpen: true, faults: [["not_offered", null]] },
    goesBack: "You gave 'F5', and this can only have one of the answers named below.",
  },
  {
    ...{ E2: { stands: "F2", otherwise: LINE }, E5: { stands: "F2", otherwise: "nothing" }, otherwise: { byAi: LINE } },
    ...{ faults: [["contradicts_itself", null]], goesBack: `for "E5". The two don't go together. F2 reads: '${NOW}'` },
  },
];
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("what the texts or another answer prove wrong goes back, and what is left of it is told beside the sentences", () => {
  for (const { E2, E5 = GONE, goesBack, otherwise = null, faults = [], isOpen = false } of ROWS) {
    const { sent, second, result } = drive(MATTER, () => ({ E2, E5 }));
    assert.deepEqual([second.length, sent.length > 1], [0, goesBack !== undefined]);
    if (goesBack !== undefined) {
      assert.ok(sent[1]?.said.startsWith(`${ASKING}\n\nP1\nE1 = `));
      assert.ok(sent[1]?.said.includes(goesBack), goesBack);
    }
    const [, fee, , , dogs] = result.first;
    assert.deepEqual(
      [fee?.label, fee?.as?.text ?? null, fee?.otherwise, fee?.near?.text ?? null],
      isOpen ? [null, null, null, NOW] : ["worded", NOW, otherwise, null],
    );
    assert.deepEqual(fee?.differ, [{ was: "$5", now: "$7", marks: ["number"] }]);
    assert.deepEqual(
      fee?.faults.map(({ code, ways }) => [code, ways]),
      faults,
    );
    assert.equal(dogs?.label, E5.stands === "F2" ? "worded" : "gone");
    // The earlier of two that became one is what it stands for; and nothing is new while a sentence has no answer.
    const [, now, , , , lamps] = result.second;
    assert.deepEqual([now?.label, now?.of?.text ?? null], [null, isOpen ? null : FEE]);
    assert.equal(lamps?.label, isOpen ? null : "new");
  }
});
