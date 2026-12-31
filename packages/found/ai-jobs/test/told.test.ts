// What a result says of an answer that falls short, and what it leaves unsaid. The replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { anotherAccount, ruleBesideRecord, tableRecipe } from "../contract.ts";
import { isAfterEmptyLine, isHeading, sentencesIn } from "../src/sentences.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, text: string) => ({ id, title: id, text });
const fault = (code: string, other: string | null) => ({ code, ways: null, other, quotes: [] });

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("where an exception decides, the sentence that shows it is enough, and no count is asked for", () => {
  const closed = "The office was closed until 14 March 2042.";
  const made = ruleBesideRecord(HANDED, {
    rule: [paper("r", "The board shall answer within ten days. This time doesn't run while the office is closed.")],
    record: [paper("m", `It was asked on 3 March 2042. ${closed} It answered on 20 March 2042.`)],
    points: [{ id: "p", words: "How soon it answered" }],
    ...{ countDays: () => 17, holidays: null },
  });
  const row = { label: "aligns", rule: ["P1.1", "P1.2"], record: ["P2.2"], count: "none" };
  const { sent, result } = drive(made, () => ({ R1: row }));
  assert.equal(sent.length, 1);
  const [point] = result.points;
  assert.deepEqual([point?.label, point?.count, point?.faults], ["aligns", null, []]);
  assert.deepEqual(
    point?.record.map(({ text }) => text),
    [closed],
  );
});

test("a document that holds something has a sentence that shows it, or is said to have none", () => {
  const made = anotherAccount(HANDED, {
    ...{ claim: "The roof leaks", rests: ["a"] },
    read: [paper("a", "The floor is wet."), paper("b", "It rained in."), paper("c", "A pipe broke.")],
  });
  const all = ["a", "b", "c"];
  const reply = (P2: string, P3: string, outcome: string, at: readonly string[]) =>
    drive(made, () => ({ P2, P3, answer: { outcome, text: "", at } }));

  const found = reply("accounts", "accounts", "answered", ["P2.1"]);
  assert.equal(found.sent.length, 1);
  assert.deepEqual(found.result, {
    outcome: "answered",
    finds: [{ account: null, quotes: [{ document: "b", from: 0, text: "It rained in." }], faults: [], open: null }],
    ...{ accounts: ["b"], looked: all, unread: [], groups: [all], faults: [fault("not_shown", "c")], open: null },
  });
  const nothing = { outcome: null, finds: [], accounts: [], groups: [all], open: null };
  assert.deepEqual(reply("nothing", "nothing", "for_the_evidence", []).result, {
    ...{ ...nothing, looked: all, unread: [], faults: [fault("not_its_to_say", null)] },
  });
  assert.deepEqual(drive(made, () => undefined).result, {
    ...{ ...nothing, looked: [], unread: all, faults: [fault("not_reached", "b"), fault("not_reached", "c")] },
  });
});

test("a table's rows are told as a sum only where each stands in it once, and why nothing came out", () => {
  const cells = ["1", "2", "3", "5"];
  const made = tableRecipe(HANDED, {
    ...{ title: "Trees", question: "How many?", headings: ["Place", "Trees"] },
    rows: cells.map((cell, n) => ({ id: `k${n + 1}`, cells: [`Yard ${"abcd"[n]}`, cell] })),
  });
  const SUM = { group: "none", take: "sum", of: "B", sort: "none", order: "none" };
  const told = (keeps: readonly number[], recipe: { readonly [part: string]: string } = {}) => {
    const rows = cells.map((_, n) => [`r0${n + 1}`, keeps.includes(n + 1) ? "keep" : "leave"]);
    const first = { A: "category", B: "count", ...Object.fromEntries(rows), ...SUM, ...recipe };
    const { came, notCarried, twice } = drive(made, ({ purpose }) =>
      purpose === "result" ? { stands: "yes" } : first,
    ).result;
    return [came, notCarried, twice];
  };
  // 3 is 1 + 2, and 5 is 2 + 3.
  assert.deepEqual(told([1, 2, 3, 4]), [
    ...[{ is: "figure", figure: "11" }, null],
    [
      { row: "k3", column: 1, of: ["k1", "k2"] },
      { row: "k4", column: 1, of: ["k2", "k3"] },
    ],
  ]);
  // Without the row of 3, that of 2 would have to be added twice to come to 5.
  assert.deepEqual(told([1, 2, 4]), [{ is: "figure", figure: "8" }, null, []]);
  const byAnother = { group: "A", take: "count", of: "none", sort: "B", order: "up" };
  assert.deepEqual(told([1, 2], byAnother), [null, "order_not_of_groups", []]);

  const { columns, came, notCarried } = drive(made, () => undefined).result;
  assert.deepEqual([columns[0]?.faults, came, notCarried], [[fault("not_reached", null)], null, "not_answered"]);
});

test("where a long text may be cut, and the sentence that a piece is of", () => {
  const text =
    "Section 4. Fees are due on the first of each month.\n\nHOURS OF THE HALL\nThe hall opens at nine. It shuts at five\nand so on\n§ 5 Keys;";
  const at = (line: string) => {
    const from = text.indexOf(line);
    const place = { from, to: from + line.length };
    return { ...place, line, isCut: false, whole: place };
  };
  const lines = text.split(/\n+|(?<=nine\.) /);
  assert.deepEqual(
    lines.map((line) => [isHeading(text, at(line)), isAfterEmptyLine(text, at(line))]),
    [
      ...[
        [true, false],
        [true, true],
        [false, false],
      ],
      ...[
        [false, false],
        [false, false],
        [true, false],
      ],
    ],
  );
  const pieces = sentencesIn(` ${"word ".repeat(400)}`);
  assert.deepEqual(
    pieces.map(({ whole }) => whole),
    [
      { from: 1, to: 2000 },
      { from: 1, to: 2000 },
    ],
  );
});
