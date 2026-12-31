// The exchange on an invented matter, with replies written here: no AI, no network. The matter is that of the design's
// example (`docs/engineering/slices/port/owed/ai-exchange-design.md` §8).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  begin,
  dayLimitIn,
  daysIn,
  type Finding,
  figuresNotIn,
  type Kind,
  type Limits,
  leadOf,
  next,
  outcomeOf,
  type State,
  sentencesOf,
  sharedBy,
  tableOf,
  take,
  totalsIn,
  whatDiffers,
} from "../contract.ts";

const SOURCES = new Map([
  ["S1.2", "The final report was delivered to the clerk on 26 February 2041."],
  ["S2.3", "On 2 January 2041 the council approved the agreement for the report."],
  ["S3.1", "As of 15 March 2041 two chapters of the report were still being written."],
]);
const CLAIM = "The report was completed by 1 March 2041.";
const papers = ["S1", "S2", "S3"];
const at = (value: unknown): readonly string[] => (value as { at: readonly string[] }).at;
const bears = (value: unknown): string => (value as { bears: string }).bears;
const kind: Kind = {
  name: "example",
  told: "The rules.",
  elements: papers.map((id) => ({
    ...{ id, words: "", form: '{"bears": "for", "against" or "neither", "at": a list of numbers}' },
    shape: {
      is: "parts",
      parts: {
        bears: { is: "choice", of: ["for", "against", "neither"] },
        at: { is: "sentences", known: (one) => SOURCES.has(one) },
      },
    },
  })),
  asks: (_, way) => `${way === "narrow" ? "Fewer sources." : "The sources."}\nDoes each bear on "${CLAIM}"?`,
  cite: (one) => SOURCES.get(one) ?? null,
  check: (values) =>
    new Map(
      [...values].flatMap(([id, value]): [string, Finding[]][] =>
        bears(value) !== "neither" && at(value).length === 0 ? [[id, [{ code: "left_out" }]]] : [],
      ),
    ),
  looks: (_, value) =>
    bears(value) === "neither"
      ? []
      : [{ sentence: CLAIM, sources: at(value).map((one) => ({ at: one, text: SOURCES.get(one) ?? "" })) }],
  doubts: (_, value, [seen]) => (seen?.choice === "not_spoken" ? [{ code: "not_spoken_of", at: at(value) }] : []),
};
const LIMITS: Limits = { tries: 6, idle: 3, looks: 8 };
/** Drives it with a reply for each message, by what it is for. */
function driven(
  answers: (message: { purpose: string; try: number; said: string; elements: readonly string[] }) => string,
  limits = LIMITS,
): { state: State; said: string[] } {
  let state = begin();
  const said: string[] = [];
  while (state.ended === null) {
    const now = next(kind, state);
    said.push(...now.ask.map((one) => one.said));
    // Its state is plain data, and can be put away between two messages.
    state = take(
      kind,
      JSON.parse(JSON.stringify(now.state)),
      new Map(now.ask.map((one) => [one.id, answers(one)])),
      limits,
    );
  }
  return { state, said };
}
const FIRST =
  '{"S1":{"bears":"for","at":"S1.2"},"S2":{"bears":"against","at":["S2.3"]},"S3":{"bears":"Against","at":["S3.1"]},"note":"done"}';
/** The look that finds S2.3 to be of something else. */
const look = (said: string): string => {
  const parts = said.split(/\n\n(?=\d\.\n)/);
  const one = (part: string): object =>
    part.includes("S2.3")
      ? { choice: "They don't speak of it.", words: "completed" }
      : { choice: "they say it", words: "" };
  return JSON.stringify(
    parts.length === 1 ? one(said) : Object.fromEntries(parts.map((part, n) => [n + 1, one(part)])),
  );
};

test("a doubt of the second look goes back with its source, alone, and the better answer is chosen", () => {
  const { state, said } = driven(({ purpose, said: words }) =>
    purpose === "first" ? FIRST : purpose === "look" ? look(words) : '{"S2":{"bears":"neither"}}',
  );
  const outcome = outcomeOf(kind, state);
  assert.equal(outcome?.ended, "met");
  assert.deepEqual(
    outcome?.elements.map(({ id, value }) => [id, bears(value)]),
    [
      ["S1", "for"],
      ["S2", "neither"],
      ["S3", "against"],
    ],
  );
  assert.deepEqual(outcome?.repairs, { field_dropped: 1, one_as_list: 1, spelling: 2, empty_read: 1 });
  assert.equal(said.length, 3);
  assert.ok(
    said[2]?.includes(
      `"S2"\nYour answer: {"bears":"against","at":["S2.3"]}\nYour answer to this item fell short. Its source doesn't speak of this.\nS2.3 On 2 January 2041 the council approved the agreement for the report.\nAnswer this item again. If the sources don't settle it, say so.`,
    ),
  );
  assert.ok(!said[2]?.includes('"S1"'));
});
test("one that never gets better is asked in three ways, none twice, and is handed over with its codes", () => {
  const { state, said } = driven(({ purpose, said: words }) =>
    purpose === "look" ? look(words) : purpose === "first" ? FIRST : '{"S2":{"bears":"against","at":["S2.3"]}}',
  );
  const outcome = outcomeOf(kind, state);
  assert.equal(outcome?.ended, "no_better");
  assert.deepEqual(outcome?.lacking, ["S2"]);
  assert.deepEqual(
    state.versions.S2?.map(({ way }) => way),
    ["first", "told", "narrow", "afresh"],
  );
  assert.equal(new Set(said).size, said.length);
  assert.equal(outcome?.elements[1]?.chosen, 0);
});
test("one that says that the sources don't settle it isn't asked again, and the doubted answer stays", () => {
  const { state } = driven(({ purpose, said: words }) =>
    purpose === "look" ? look(words) : purpose === "first" ? FIRST : '{"S2":"not settled"}',
  );
  assert.equal(state.ended, "not_settled");
  assert.equal(state.try, 2);
  assert.equal(state.chosen.S2, 0);
});
test("two readings, an unknown number and an answer left out are not guessed at", () => {
  const { said } = driven(
    ({ purpose }) =>
      purpose === "look"
        ? '{"choice":"they say it"}'
        : '{"S1":{"bears":"for or against","at":["S1.2"]},"S2":{"bears":"for","at":["S9.9"]}}',
    { ...LIMITS, tries: 2 },
  );
  const back = said.find((one) => one.includes("fell short")) ?? "";
  assert.ok(back.includes("It can be read in two ways: for or against."));
  assert.ok(back.includes("This figure, day or name isn't in the source you gave: 'S9.9'."));
  assert.ok(back.includes('"S3"\nYour answer to this item fell short. You gave no answer to this item.'));
});
test("a reply that is no answer costs a try and no answer", () => {
  const { state } = driven(({ purpose, try: n }) =>
    purpose === "look" ? "I can't." : n === 1 ? "I would rather not." : FIRST,
  );
  assert.equal(state.ended, "met");
  // A look that can't be read doubts nothing, and bears nothing out.
  assert.deepEqual(state.rounds.at(-1)?.chosen.S1?.codes, ["no_check", "read_as_meant"]);
});
test("a text's sentences: items, a list's lead, a stop that ends none, a sentence that runs on in its items", () => {
  const page =
    "A. Drivers must hold a license under Ord. No. 12. The limit is 5 minutes.\nThe limit does not apply to:\n1. Idling when queuing;\n2. Idling in the U.S. Mail yard.\nB. The body tells of it only after\ni. it is signed and\nii. it is read.";
  const found = sentencesOf("V1", page);
  assert.deepEqual(
    found.map(({ text }) => text.replace(/\n/g, " ")),
    [
      "A. Drivers must hold a license under Ord. No. 12.",
      "The limit is 5 minutes.",
      "The limit does not apply to:",
      "1. Idling when queuing;",
      "2. Idling in the U.S. Mail yard.",
      "B. The body tells of it only after i. it is signed and ii. it is read.",
    ],
  );
  assert.equal(leadOf(found, "V1.5")?.at, "V1.3");
  assert.ok(found.every(({ text }) => page.includes(text)));
});
test("days and limits, as they are written", () => {
  assert.deepEqual(
    daysIn("On Monday 2 June 2025, by June 4, 2025 or 6/5/2025, not 31 June 2025").map(({ day }) => day),
    ["2025-06-02", "2025-06-04", "2025-06-05"],
  );
  assert.deepEqual(dayLimitIn("They must be sent within three days of issuance."), {
    days: 3,
    kind: "calendar",
    isMost: true,
  });
  assert.deepEqual(dayLimitIn("Notice is given at least thirty (30) business days before."), {
    days: 30,
    kind: "business",
    isMost: false,
  });
  assert.equal(dayLimitIn("Within 5 days, or 10 days where asked."), null);
  assert.deepEqual(figuresNotIn("It moved from 9 August 2045 to 1,200.", ["on 9 August 2045 for 1200", "17"]), []);
  assert.deepEqual(figuresNotIn("It moved to 8 August 2045.", ["9 August 2045"]), ["8 August 2045"]);
});
test("two editions: what stands in both, what was moved, and what differs", () => {
  const edition = (mark: string, texts: readonly string[]) => texts.map((text, n) => ({ at: `${mark}${n + 1}`, text }));
  const { pairs, kept, moved } = sharedBy(
    edition("E", ["a", "b", "c", "d", "e"]),
    edition("F", ["a", "d", "b", "x", "c", "e"]),
  );
  assert.deepEqual(
    [[...pairs.keys()], [...kept], [...moved]],
    [["a", "b", "c", "d", "e"].map((_, n) => `E${n + 1}`), ["E1", "E2", "E3", "E5"], ["E4"]],
  );
  // Of two that changed places nobody can say which was moved.
  const both = sharedBy(edition("E", ["a", "b"]), edition("F", ["b", "a"]));
  assert.deepEqual([both.kept.size, both.moved.size], [0, 0]);
  assert.deepEqual(
    whatDiffers(
      "until May 9, 2027",
      "until May 9, 2028",
      "It goes on until May 9, 2027.",
      "It goes on until May 9, 2028.",
    ),
    ["May 9, 2027", "May 9, 2028"],
  );
  assert.deepEqual(
    whatDiffers(
      "gave it another year",
      "gave it half a year",
      "The Board gave it another year.",
      "The Board gave it half a year.",
    ),
    ["another", "half a"],
  );
});
test("a table: what its cells are, and which are sums", () => {
  const table = tableOf(
    "row | A: Day | B: Sum\nr1 | L-1 | 10\nr2 | L-2 | 1,200\nr3 | (empty) | 1,210\nr4 | L-3 | 5\nr5 | L-4 | 6\nr6 | (empty) | 11\nr7 | (empty) | 1,221",
  );
  assert.deepEqual(
    table.columns.map(({ letter, kind: of, filled }) => [letter, of, filled]),
    [
      ["A", "codes", 4],
      ["B", "numbers", 7],
    ],
  );
  assert.deepEqual(
    totalsIn(table).map(({ row, of }) => [row, of]),
    [
      ["r3", ["r1", "r2"]],
      ["r6", ["r4", "r5"]],
      ["r7", ["r3", "r6"]],
    ],
  );
});
