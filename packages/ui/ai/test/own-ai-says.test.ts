// What is said of an amount that nobody spent, of the key of an AI that is tested, and of whom a limit counts.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { LOOKED, limitsPart, limitsWith } from "../src/limits.ts";
import { moneyOf, moneySpan } from "../src/parts.ts";
import { testing } from "../src/testing.ts";
import { viewOf, yes } from "./drawn.ts";
import { AT, account, byPart, catalog, limit, OWN } from "./given.ts";

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("an estimate is told to the cent, or to two digits that count below one unit, and what was spent to its last digit", () => {
  const span = (low: string, high: string, currency = "USD") =>
    moneySpan(
      { low: { amount: low, currency }, high: { amount: high, currency } } as Parameters<typeof moneySpan>[0],
      "en",
    );
  for (const [low, high, said] of [
    ["1.178044", "21.774226", "$1.18–$21.77"],
    ["0.00342", "0.5", "$0.0034–$0.50"],
    ["0", "1234.5", "$0.00–$1,234.50"],
    // Two ends that are written alike stand once.
    ["1.178", "1.181", "$1.18"],
  ] as const)
    assert.equal(span(low, high), said);
  assert.equal(span("178.2", "178.2", "JPY"), "¥178");
  const spent = { amount: "1.178044", currency: "USD" } as Parameters<typeof moneyOf>[0];
  assert.equal(moneyOf(spent, "en"), "$1.178044");
});

// canon:jg6v82 — Test an AI that isn't listed
test("nothing is said of a key where the AI was added as one that takes none", () => {
  const estimate = yes({
    ...{ known: true, from: "gate", calls: { low: 1, high: 2 }, tokens: null, money: [] },
    callsWithoutMoney: { low: 0, high: 0 },
  });
  const keys = (takesKey: boolean): readonly string[] => {
    const entries = [...catalog().entries, { ai: { ...OWN, takesKey }, notOffered: byPart([]) }];
    const readings = { catalog: yes(catalog({ entries })), tests: yes({ given: [], each: [] }), estimate };
    return keysIn(viewOf(testing, OWN.ai, readings, { parts: ["ask"] }, true));
  };
  const told = (takesKey: boolean) =>
    ["screen.test-ai.key-told", "screen.test-ai.run"].filter((key) => keys(takesKey).includes(key));
  assert.deepEqual(told(true), ["screen.test-ai.key-told", "screen.test-ai.run"]);
  assert.deepEqual(told(false), ["screen.test-ai.run"]);
});

// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
test("whose use a limit counts is asked of a team's, a project's and a lent account, and not of one that its owner alone uses", () => {
  const member = { kind: "member", member: "ana" };
  const used = { used: { in: "calls", most: 2 }, unstated: null, measurable: true, ends: AT };
  const loan = { ...used, project: "PROJ-1", since: AT, limit: { per: "month", amount: { in: "calls", most: 9 } } };
  const asksWhose = (over: object): boolean => {
    const shown = { used: { is: "waiting" }, zone: { is: "waiting" }, looked: LOOKED } as const;
    const view = limitsPart(
      [account(over)],
      [],
      { ...shown, look: () => {}, now: () => Date.parse(AT) },
      { catalog: catalog(), language: "en", projects: [] },
    );
    const keys: readonly string[] = keysIn(view);
    assert.ok(keys.includes("screen.ai.limit-covers"));
    return keys.includes("screen.ai.limit-counts");
  };
  assert.deepEqual(
    [{}, { owner: { kind: "project", project: "PROJ-1" } }, { owner: member, lentTo: [loan] }, { owner: member }].map(
      asksWhose,
    ),
    [true, true, true, false],
  );
});

// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
test("a new amount takes the place of a member's own limit, whichever way that was counted, and of a team's only where it is counted alike", () => {
  const { covers, per, does } = limit();
  const given = { covers, counts: "everyone", per, amount: { in: "calls", most: 5 }, does } as const;
  const old = limit({ counts: "each_member", amount: { in: "calls", most: 1 } });
  const countsOf = (over: object) => limitsWith(account({ ...over, limits: [old] }), given).map(({ counts }) => counts);
  assert.deepEqual(countsOf({ owner: { kind: "member", member: "ana" } }), ["everyone"]);
  assert.deepEqual(countsOf({}), ["each_member", "everyone"]);
});
