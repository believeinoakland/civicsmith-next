// What is told of a place in a file of one table, of two themes of one name, and of a start that isn't there.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { explore } from "../src/explore.ts";
import { find } from "../src/find.ts";
import { OPS } from "../src/ops.ts";
import { placeOf } from "../src/parts.ts";

const WAITING: Reading<never> = { is: "waiting" };
const drawn = <R, M>(screen: Screen<R, M>, subject: string | null, readings: Readonly<Record<string, object>>) =>
  screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me: { member: "ana", active: true, administrator: false, founder: false, capabilities: ["contribute"] },
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: screen.memory,
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { language: "en" },
    now: () => 0,
  } as unknown as ScreenView<R, M>);

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("cells of a CSV file are told by themselves, and those of a workbook by their sheet too", () => {
  const range = { kind: "sheet-range", ref: "csv!A1:C3", sheet: "csv", range: "A1:C3" };
  const cell = { kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" };
  assert.deepEqual(
    [range, cell, { ...range, ref: "Budget!A1:C3", sheet: "Budget" }].map((place) => keysIn(placeOf(place))),
    [["screen.document.cells"], ["screen.document.cell"], []],
  );
});

// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
test("two themes of one name are told apart by their tests where Find is narrowed to one", () => {
  const theme = (id: string, tests: string) => ({ id, name: "Leases", test: tests, declarerHandle: "ana", at: "" });
  const items = [theme("THEME-1", "No vote is recorded."), theme("THEME-2", "The rent was waived.")];
  const shown = JSON.stringify(drawn(find, null, { themes: { is: "read", value: { items, next: null } } }));
  assert.ok(shown.includes("Leases: No vote is recorded.") && shown.includes("Leases: The rent was waived."));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a payment, a rule, a duty or a question to explore from is read at its keeper, whose refusal is what is said", () => {
  const ways = [
    ["MNY-1", OPS.readFact.name, "fact_unknown"],
    ["STD-1", OPS.readNorm.name, "norm_unknown"],
    ["DUT-1", OPS.readObligation.name, "obligation_unknown"],
    ["INQ-1", OPS.readQuestion.name, "question_unknown"],
  ] as const;
  for (const [subject, op, code] of ways) {
    const asked = explore.asks({ subject, within: null, secret: null }, explore.memory, null, null, () => 0);
    assert.ok(JSON.stringify(asked.start).includes(`"op":"${op}"`), subject);
    const start = { is: "refused", refusal: { code }, op: null };
    const keys = keysIn(drawn(explore, subject, { start })) as readonly string[];
    assert.ok(keys.includes(`refusal.${code}.says`) && !keys.includes("screen.explore.from"), subject);
  }
});
