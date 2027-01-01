// What was proposed for a money trail and set aside, as the trail's page asks for it, shows it and has it taken up, drawn
// from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { MoneyFact, SetAct } from "@civicsmith/substrate-money";
import type { Reading } from "@civicsmith/ui-shell";
import { moneyTrail } from "../src/money.ts";
import type { AsideRead, FactAsked, HeldProposal, SetRead } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import { namesFrom } from "../src/parts.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as HeldProposal["at"];
const BY = "ben" as HeldProposal["by"];
const SET = "MSR-1" as SetRead["given"]["id"];
const FACT: MoneyFact = {
  id: "MNY-1" as MoneyFact["id"],
  figure: { asRead: "$1,000.00", value: "1000.00", sign: "+", precision: "exact" },
  ...{ kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash", debtPart: null },
  period: {
    period: null,
    fiscal: { label: "FY2026", body: null },
    undetermined: { why: "body_year_unstated", years: [] },
  },
  ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [] },
  ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
  source: { fact: "MNY-2" as MoneyFact["id"] },
  ...{
    method: "typed",
    grade: { reading: { scale: "capture", letter: "A" }, parties: null },
    attestations: [],
    inquiry: null,
  },
  ...{ by: BY, at: AT, withdrawn: null },
};
const aside: HeldProposal = {
  id: "p1" as HeldProposal["id"],
  request: null,
  proposal: { inclusion: { set: SET, fact: FACT.id, reason: "The letter names the same job." } },
  ...{ by: "assistant" as HeldProposal["by"], machine: true, at: AT },
  aside: { by: BY, at: AT, reason: "Another job." },
};
const asides: Reading<AsideRead> = {
  is: "read",
  value: {
    given: { items: [aside], next: null },
    more: { "MNY-1": { is: "read", value: { fact: FACT, names: namesFrom({}) } } },
  },
};
const READ: Reading<FactAsked> = {
  is: "read",
  value: {
    given: {
      ...{ fact: FACT, adjustments: [], standings: [], ties: [], removed: [], mayBeOne: { facts: [], more: false } },
      states: { states: [], others: [], said: [], removed: [] },
    },
    names: namesFrom({}),
  },
};
/** The trail, with one figure proposed for it by the same proposal, as read before that was set aside. */
const trail = (...acts: readonly SetAct[]): Reading<SetRead> => ({
  is: "read",
  value: {
    given: {
      ...{ id: SET, purpose: "trail", label: "Paving", concerns: null, focus: null, by: BY, at: AT, reason: null },
      ...{ included: acts.filter(({ act }) => act === "include"), acts, removed: [] },
      proposed: [{ proposal: aside.id, fact: FACT.id, at: AT }],
    },
    more: { "MNY-1": READ },
  },
});
const by = (act: SetAct["act"], reason: string): SetAct => ({ fact: FACT.id, act, reason, by: BY, at: AT });
const drawn = (set: Reading<SetRead>, proposedAside: Reading<AsideRead> = asides, beside: readonly string[] = []) =>
  shown(moneyTrail, SET, { set, proposedAside }, { beside });

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what was set aside for a trail is asked for by that trail alone, and taken up with the member's own reason", () => {
  const asked = asksOf(moneyTrail, SET).proposedAside;
  assert.ok(asked?.includes('"aside":true') && asked.includes('"of":"MSR-1"'));
  for (const subject of [null, "PROJ-1", "MNY-1"])
    assert.equal(asksOf(moneyTrail, subject).proposedAside, undefined, String(subject));

  const { says, text, of, remembered } = drawn(trail(), asides, ["MNY-1", "MNY-3"]);
  assert.ok(says("screen.shell.aside-by") === 1 && text.includes("$1,000.00"));
  const [taking, ...others] = of(OPS.acceptMoneyProposal);
  assert.deepEqual(
    [taking?.args({ reason: "It is the same job." }), others.length],
    [{ proposal: "p1", taken: { uptake: "as_proposed" }, reason: "It is the same job." }, 0],
  );
  taking?.then?.({});
  assert.deepEqual(remembered, [{ beside: ["MNY-3"] }]);
});

// canon:crp4qq — Include or leave out each item, with a reason
test("a figure that a member put in the trail since is told as theirs, with no act that would be refused", () => {
  const isIn = drawn(trail(by("exclude", "Not yet."), by("include", "Same job after all.")));
  assert.ok(isIn.of(OPS.acceptMoneyProposal).length === 0 && isIn.text.includes("Same job after all."));
  const isOut = drawn(trail(by("include", "Same job."), by("exclude", "Another street.")));
  assert.equal(isOut.of(OPS.acceptMoneyProposal).length, 1);
  assert.equal(drawn(trail(), { is: "unreached" }).says("screen.shell.aside"), 1);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a proposed figure is set aside with why or without, and is told once where both reads have it", () => {
  const { of, remembered } = drawn(trail(), { is: "unreached" }, ["MNY-1"]);
  const [setting] = of(OPS.setAsideMoneyProposal);
  assert.deepEqual(
    ["Another job.", " "].map((typed) => setting?.args({ typed: () => typed })),
    ["Another job.", null].map((reason) => ({ proposal: "p1", reason })),
  );
  setting?.then?.({});
  assert.deepEqual(remembered, [{ beside: [] }]);
  const both = drawn(trail());
  assert.deepEqual([both.of(OPS.setAsideMoneyProposal).length, both.of(OPS.acceptMoneyProposal).length], [0, 1]);
});
