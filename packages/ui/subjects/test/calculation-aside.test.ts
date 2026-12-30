// What was proposed in analysis and set aside, as the page where a calculation begins asks for it, shows it and has it
// taken up, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import type { Held, Memory, ProposedRead, Reads } from "../src/calculation-page.ts";
import { OPS } from "../src/ops.ts";

const AT = "2026-12-29T10:00:00.000Z" as Held["at"];
const NOW = Date.parse("2026-12-30T12:00:00.000Z");
type Lint = Extract<Held["proposal"], { readonly lint: unknown }>["lint"];
const LINT: Lint = {
  calculation: "CALC-1" as Lint["calculation"],
  kind: "range_short",
  sheet: "Totals",
  cell: "D41",
  words: "Row 40 is left out.",
};
const open = (id: string): Held => ({
  id: id as Held["id"],
  request: null,
  proposal: { lint: LINT },
  by: "assistant" as Held["by"],
  machine: true,
  at: AT,
});
const aside = (id: string, reason: string | null): Held => ({
  ...open(id),
  aside: { by: "ben" as Held["by"], at: AT, reason },
});
const page = (...items: readonly Held[]): Reading<ProposedRead> => ({
  is: "read",
  value: { given: { items, next: null }, more: {} },
});

type Offered = {
  readonly op: string;
  readonly options: {
    readonly label?: string;
    readonly args: (given: object) => unknown;
    readonly then?: (answer: object) => void;
  };
};
const offered = (view: unknown): readonly Offered[] => {
  if (typeof view !== "object" || view === null) return [];
  return (view as { is?: string }).is === "act" ? [view as Offered] : Object.values(view).flatMap(offered);
};
const drawn = (proposed: Reading<ProposedRead>, proposedAside: Reading<ProposedRead>, memory: Partial<Memory> = {}) => {
  const remembered: Partial<Memory>[] = [];
  const view = calculation.draw({
    ...{ address: { subject: null, within: null, secret: null }, beside: null, me: { member: "ana" } },
    ...{ readings: { proposed, proposedAside }, memory: { ...calculation.memory, ...memory } },
    ...{ remember: (more: Partial<Memory>) => remembered.push(more), offers: () => true, go: () => undefined },
    ...{ liking: { theme: "device", pace: "promptly", sounds: false, language: "en" }, now: () => NOW },
  } as unknown as ScreenView<Reads, Memory>);
  const [keys, acts] = [keysIn(view) as readonly string[], offered(view)];
  return {
    says: (key: string) => keys.filter((one) => one === key).length,
    of: (op: { readonly name: string }) => acts.filter((one) => one.op === op.name).map(({ options }) => options),
    remembered,
  };
};
const reason = "I checked it";
const given = { reason, typed: () => "Row 40 is a subtotal.", ticked: () => [] };

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what was set aside is asked for apart, and shown with who did so, why, and who took it up since", () => {
  const address = { subject: null, within: null, secret: null };
  const asks = calculation.asks(address, calculation.memory, null, null, () => NOW);
  assert.ok(JSON.stringify(asks.proposed).includes('"aside":false'));
  assert.ok(JSON.stringify(asks.proposedAside).includes('"aside":true'));

  const since: Held = { ...aside("p2", "Not that row."), taken: { by: "rosa" as Held["by"], at: AT } };
  const { says, of } = drawn(page(), page(aside("p1", null), since));
  assert.deepEqual([says("screen.shell.aside-by"), says("screen.shell.aside-taken")], [2, 1]);
  assert.equal(says("screen.shell.no-explanation"), 1);
  // It is no longer among those that wait, and the one taken up already has no act.
  assert.equal(says("screen.calculation.proposed-none"), 1);
  assert.deepEqual(
    of(OPS.acceptAnalysisProposal).map(({ args }) => args(given)),
    [{ proposal: "p1", taken: { uptake: "as_proposed" }, reason }],
  );
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("one just set aside on the page can be taken up there, once, as it was or changed", () => {
  const before = drawn(page(open("p1")), page());
  before.of(OPS.setAsideAnalysisProposal)[0]?.then?.({ written: {} });
  const [memory = {}] = before.remembered;
  const held = aside("p1", null);
  // It stands where it waited, for its receipt, until it is told among those set aside.
  const stands = [page(), page(held)].map((asides) => drawn(page(), asides, memory));
  assert.deepEqual(
    stands.map(({ of }) => [of(OPS.setAsideAnalysisProposal).length, of(OPS.acceptAnalysisProposal).length]),
    [
      [1, 0],
      [0, 1],
    ],
  );

  const changing = drawn(page(), page(held), { ...memory, proposal: held }).of(OPS.acceptAnalysisProposal);
  const content = { lint: { ...LINT, words: "Row 40 is a subtotal." } };
  assert.deepEqual(
    changing.map(({ args }) => args(given)),
    [
      { proposal: "p1", taken: { uptake: "as_proposed" }, reason },
      { proposal: "p1", taken: { uptake: "edited", content }, reason },
    ],
  );

  const after = drawn(page(), page(held), memory);
  after.of(OPS.acceptAnalysisProposal)[0]?.then?.({ written: { made: null } });
  const done = drawn(page(), page(held), { ...memory, ...after.remembered[0] });
  assert.deepEqual(
    done.of(OPS.acceptAnalysisProposal).map(({ args }) => args(given)),
    [{ missing: "screen.calculation.proposal-decided" }],
  );
  // It is told among those set aside alone.
  assert.equal(done.of(OPS.setAsideAnalysisProposal).length, 0);
});
