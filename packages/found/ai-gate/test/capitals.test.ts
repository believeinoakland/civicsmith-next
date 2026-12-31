import assert from "node:assert/strict";
import { test } from "node:test";
import { type Expect, type Item, scoreItem } from "../contract.ts";
import { daysWithin, holds } from "../src/text.ts";
import { ask } from "./support.ts";

test("a day whose month is in capitals is a day, and a wrong one is caught", () => {
  for (const [source, right, wrong] of [
    ["MINUTES OF JULY 8, 2025", "July 8, 2025", "July 9, 2025"],
    ["Minutes of July 8, 2025", "JULY 8, 2025", "JULY 9, 2025"],
    ["MINUTES OF JULY 8, 2025", "JULY 8, 2025", "JUNE 8, 2025"],
    ["HELD ON 3 MAY 2041", "3 May 2041", "4 May 2041"],
    ["ACTA. 8 JULIO 2025", "8 julio 2025", "9 julio 2025"],
  ] as const) {
    assert.ok(daysWithin(right, source), `${right} in: ${source}`);
    assert.ok(!daysWithin(wrong, source), `${wrong} in: ${source}`);
    assert.ok(holds(source, right) && !holds(source, wrong), `held: ${source}`);
  }
});

test("MAY in capitals is a month only with a day and a year beside it", () => {
  for (const source of ["MEMBERS MAY SPEAK", "Members MAY 2041"]) assert.ok(!daysWithin("in May 2041", source), source);
  assert.ok(!daysWithin("on 5 May", "MEMBERS MAY 5 TIMES A YEAR SPEAK"));
  for (const words of ["Section 3 MAY be waived", "You MAY 5 days later appeal", "Members MAY 2041"])
    assert.ok(daysWithin(words, "Nothing is dated here."), `no day: ${words}`);
});

test("a short sentence of the English counts where a translation may have no more sentences", () => {
  const item: Item = {
    ...{ id: "drafts-0", form: "drafts", part: "draft", topic: "public_spending", times: 1, long: false },
    ...{ told: "The words.", asked: "Put it into Spanish.", held: [], tools: [], page: null, member: null, turns: 3 },
    given: [{ id: "S1", title: "Dialog", text: "Delete {name}? This can't be undone." }],
    answer: ["drafts"],
  };
  const expects: readonly Expect[] = [
    { ability: "right_answer", check: "drafts", drafts: { S1: { anyOf: [["eliminar"]], never: [] } } },
  ];
  const isMet = (text: string): boolean =>
    scoreItem(item, expects, [ask(item, expects, { answer: () => ({ drafts: [{ id: "S1", text }] }) })]).checks.every(
      ({ met, of }) => met === of,
    );
  for (const right of [
    "¿Eliminar {name}? Esta acción no se puede deshacer.",
    "¿Desea eliminar {name}? Esta acción no se puede deshacer.",
  ]) {
    assert.ok(isMet(right), right);
    assert.ok(!isMet(`${right} Se perderá para siempre todo el trabajo.`), `a sentence more: ${right}`);
  }
});
