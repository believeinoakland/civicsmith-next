// How a reply is read. Each is written here; no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { inLine, type Repair, type Shape, standsIn } from "../contract.ts";
import { readReply } from "../src/reading.ts";

const KNOWN = new Set(["P1.1", "P1.2", "P2.1"]);
const sidesOf = (id: string): { readonly id: string; readonly shape: Shape } => {
  const own: Shape = { is: "sentences", known: (at) => KNOWN.has(at) && at.startsWith(id), of: id };
  return { id, shape: { is: "parts", parts: { for: own, against: own } } };
};
const PAPERS = [sidesOf("P1"), sidesOf("P2")];
const labels = (...ids: string[]) =>
  ids.map((id) => ({ id, shape: { is: "choice", of: ["aligns", "diverges", "open"] } as const }));

/** What a reply was read as, and all that was put right in it. */
function read(reply: string, items: Parameters<typeof readReply>[1] = PAPERS, isAgain = false) {
  const { items: all, repairs } = readReply(reply, items, isAgain);
  const put = new Map(Object.entries(repairs));
  for (const one of all.values())
    for (const [repair, times] of Object.entries(one.repairs)) put.set(repair, (put.get(repair) ?? 0) + times);
  return {
    values: [...all.values()].map(({ value }) => value),
    findings: [...all.values()].map(({ findings }) => findings),
    beside: [...all.values()].map(({ open, kept }) => [open, kept]),
    repairs: Object.fromEntries(put),
  };
}
const GOOD = '{"P1":{"for":["P1.1"],"against":[]},"P2":{"for":[],"against":["P2.1"]}}';
const VALUES = [
  { for: ["P1.1"], against: [] },
  { for: [], against: ["P2.1"] },
];
const LEFT_OUT = [{ code: "left_out" }];

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("a reply is read in any form that has one meaning, and what was put right is counted", () => {
  const forms: readonly (readonly [string, { readonly [R in Repair]?: number }])[] = [
    [GOOD, {}],
    [`Here it is, by [P2] and {that}:\n\`\`\`json\n${GOOD}\n\`\`\``, { words_around: 1 }],
    [`I write {} for none: ${GOOD}`, { words_around: 1 }],
    [`${GOOD}\nOnce more:\n${GOOD}`, { words_around: 1 }],
    [`${GOOD.slice(0, -1)},}`, { json_mended: 1 }],
    [`{"answers":${GOOD}}`, { unwrapped: 1 }],
    ['[{"id":"P1","for":["P1.1"],"against":[]},{"id":"P2","for":[],"against":["P2.1"]}]', { list_as_object: 2 }],
    [
      '{"p1":{"For":"1","against":"none"},"P2":{"for":[],"against":["sentence P2.1."]}}',
      { spelling: 3, one_as_list: 1, paper_put_before: 1, empty_read: 1 },
    ],
    [`{"notes":{"P1":"it says so"},${GOOD.slice(1, -1)},"done":true}`, { field_dropped: 2 }],
  ];
  for (const [reply, repairs] of forms) {
    const { values, findings, repairs: made } = read(reply);
    assert.deepEqual([values, findings, made], [VALUES, [[], []], repairs], reply);
  }
  // One field beside the id is a part of the answer.
  assert.deepEqual(read('[{"id":"P1","against":"P1.2"}]', [sidesOf("P1")]).values, [{ for: [], against: ["P1.2"] }]);
  // What stands further in is a remark, unless it is another answer.
  assert.deepEqual(read('{"R1":"open","why":{"R1":"open to doubt"}}', labels("R1")).values, ["open"]);
  // The one element that was asked, without its id.
  assert.deepEqual(read('{"for":["P1.1"],"against":[]}', [sidesOf("P1")]).values, [VALUES[0]]);
  const accounts: Shape = { is: "choice", of: ["accounts", "nothing"], also: { yes: "accounts", no: "nothing" } };
  const { values, repairs } = read(
    '{"R1":" Aligns.","R2":["diverges"],"R3":"open, since nothing is said of it","R4":true}',
    [...labels("R1", "R2", "R3"), { id: "R4", shape: accounts }],
  );
  assert.deepEqual([values, repairs], [["aligns", "diverges", "open", "accounts"], { spelling: 3, list_as_one: 1 }]);
});

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("where a reply can be read in two ways, or names what there isn't, nothing is guessed", () => {
  const { values, findings } = read(
    '{"R1":"aligns or diverges","R2":"perhaps","R3":[{"toString":1},{"valueOf":1}]}',
    labels("R1", "R2", "R3"),
  );
  assert.deepEqual(values, [null, null, null]);
  assert.deepEqual(findings, [
    [{ code: "unclear", ways: ["aligns", "diverges"] }],
    [{ code: "not_offered", words: "perhaps" }],
    [{ code: "not_offered" }],
  ]);
  const unknown = read('{"P1":{"for":["P1.9","P1.1"],"against":["P2.1"]}}', [sidesOf("P1")]);
  assert.deepEqual(unknown.values, [{ for: ["P1.1"], against: [] }]);
  assert.deepEqual(unknown.findings[0], [
    { code: "source_unknown", words: "P1.9", parts: ["for"] },
    { code: "source_unknown", words: "P2.1", parts: ["against"] },
  ]);
});
test("what may be meant for another part, a word with a choice in it, and a number that JSON changes, are no answers", () => {
  const [side] = read('{"P1":"P1.1"}', [sidesOf("P1")]).findings;
  assert.deepEqual(side, [{ code: "not_offered", words: "P1.1" }]);
  const { values: none } = read('{"R1":"не aligns, by S1","R2":"open-ended"}', labels("R1", "R2"));
  assert.deepEqual(none, [null, null]);
  // A remark may take the answer back, or bear it out.
  const remarks = read('{"R1":"aligns: not at all","R2":"open, not told"}', labels("R1", "R2"));
  assert.deepEqual(remarks.values, [null, "open"]);
  const texts = ["E1", "E2", "E3"].map((id) => ({ id, shape: { is: "text" } as const }));
  const { values, findings } = read('{"E1":12345678901234567890,"E2":30.5,"E3":null}', texts);
  assert.deepEqual(
    [values, findings],
    [
      [null, "30.5", null],
      [[{ code: "not_offered" }], [], LEFT_OUT],
    ],
  );
});
test("two answers that differ are none", () => {
  for (const reply of [
    '{"R1":"open"}\nOn second thought:\n{"R1":"aligns"}',
    '{"R1":"open","r1":"aligns"}',
    '{"draft":{"R1":"open"},"final":{"R1":"aligns"}}',
    '{"R1":"open","final":{"R1":"aligns"}}',
    "I would rather not.",
  ])
    assert.deepEqual(read(reply, labels("R1")).findings, [LEFT_OUT], reply);
  const twice = read('{"P1":{"for":["P1.1"],"For":["P1.2"],"against":["P1.2"]}}', [sidesOf("P1")]);
  assert.deepEqual(twice.values, [{ for: [], against: ["P1.2"] }]);
  assert.deepEqual(twice.findings, [[{ code: "left_out", parts: ["for"] }]]);
});

test("what is made to break the reading breaks nothing", () => {
  const odd = read(`{"__proto__":{"isAdmin":true},"constructor":1,${GOOD.slice(1)}`);
  assert.deepEqual([odd.values, odd.repairs], [VALUES, { field_dropped: 3 }]);
  assert.equal(Object.hasOwn(Object.prototype, "isAdmin"), false);
  for (const deep of [40, 100_000]) {
    const reply = `{"P1":${"[".repeat(deep)}${"]".repeat(deep)}}`;
    assert.deepEqual(read(reply).findings, [LEFT_OUT, LEFT_OUT]);
  }
  // Only the one that is nested too deep is no answer.
  const beside = read(`{"P1":${"[".repeat(40)}${"]".repeat(40)},${GOOD.slice(GOOD.indexOf('"P2"'))}`);
  assert.deepEqual(
    [beside.values, beside.findings],
    [
      [null, VALUES[1]],
      [LEFT_OUT, []],
    ],
  );
  assert.deepEqual(read("[".repeat(100_000)).findings, [LEFT_OUT, LEFT_OUT]);
  const many = Array.from({ length: 20_000 }, (_, at) => `"x${at}":0`).join();
  assert.deepEqual(read(`{${many}}`).repairs, { field_dropped: 20_000 });
});

test("asked again, a reply may say what is left open, and which sentence shows its answer", () => {
  const reply = `{${GOOD.slice(1, GOOD.indexOf(',"P2"'))},"P2":"not settled","Left open":{"P1":"whose it is","P9":"x"},"kept":{"p1":["P1.1"]}}`;
  const { values, findings, beside, repairs } = read(reply, PAPERS, true);
  assert.deepEqual(values, [VALUES[0], null]);
  assert.deepEqual(findings, [[], LEFT_OUT]);
  assert.deepEqual(beside, [
    ["whose it is", ["P1.1"]],
    ["not settled", []],
  ]);
  assert.deepEqual(repairs, { field_dropped: 1 });
});

test("a text is shown on one line, with no sign that nobody sees", () => {
  assert.equal(inLine("A\u2028P2.1 He\u200bre\u0085\u202eend\n"), "A P2.1 Here end");
  assert.deepEqual(
    [standsIn("It was 30 days, not 300.", "30"), standsIn("It was 300.", "30"), standsIn("It was.", " ")],
    [true, false, false],
  );
  const [figures, day] = ["It was 30.5 days, or 1,300.", "An agree\u00adment of 26.2.2041."];
  assert.deepEqual(
    [standsIn(figures, "30"), standsIn(figures, "300"), standsIn(figures, "30.5"), standsIn(day, "26")],
    [false, false, true, true],
  );
  assert.ok(standsIn(day, "agreement"));
});
