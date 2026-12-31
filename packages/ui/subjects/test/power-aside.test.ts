// What was proposed of the acts of a power and set aside, as its page asks for it, shows it and has it taken up, drawn
// from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Page } from "@civicsmith/substrate-entities";
import { type Reading, type Screen, together } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { type Named, namesFrom } from "../src/parts.ts";
import { power } from "../src/power.ts";
import type { Held, Memory, Reads } from "../src/power-page.ts";
import { proposedOn } from "../src/power-proposed.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as Held["at"];
type Proposal = Held["proposal"];
const open: Held = {
  id: "p1" as Held["id"],
  request: null,
  proposal: {
    act: { power: "OBL-1", event: "EVT-1" } as Extract<Proposal["act"], { readonly power: unknown }>,
    says: { part: "reason" },
    said: "by_office",
    words: "It was a hardship.",
    cites: { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Proposal["cites"],
    why: "The letter gives it as the reason.",
  },
  by: "assistant" as Held["by"],
  machine: true,
  at: AT,
};
const aside: Held = { ...open, aside: { by: "ben" as Held["by"], at: AT, reason: null } };
const page = (...items: readonly Held[]): Reading<Named<Page<Held>>> => ({
  is: "read",
  value: { given: { items, next: null }, names: namesFrom({}) },
});
const UNREAD: Reading<Named<Page<Held>>> = { is: "unreached" };
/** The part of the page that tells what is proposed, by itself. */
const PART: Pick<Screen<Reads, Memory>, "memory" | "draw"> = {
  memory: power.memory,
  draw: (view) => together(proposedOn(view)),
};
const drawn = (
  proposed: Reading<Named<Page<Held>>>,
  proposedAside: Reading<Named<Page<Held>>>,
  memory: Partial<Memory> = {},
) => shown(PART, "OBL-1", { proposed, proposedAside }, memory);

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what was set aside of a power's acts is asked for by itself, and shown and taken up where nothing else waits", () => {
  const asks = asksOf(power, "OBL-1");
  assert.ok(asks.proposed?.includes('"aside":false') && asks.proposed.includes('"of":"OBL-1"'));
  assert.ok(asks.proposedAside?.includes('"aside":true') && asks.proposedAside.includes('"of":"OBL-1"'));

  const { says, of } = drawn(page(), page(aside));
  assert.deepEqual([says("screen.shell.aside-by"), says("screen.shell.no-explanation")], [1, 1]);
  assert.deepEqual(
    of(OPS.acceptOfficeActsProposal).map(({ args }) => args({})),
    [{ proposal: "p1", taken: { uptake: "as_proposed" } }],
  );
  const changing = drawn(page(), page(aside), { changing: "p1", part: "reason" });
  assert.deepEqual(
    changing.of(OPS.acceptOfficeActsProposal).map(({ key }) => key),
    ["p1", "changed-p1"],
  );
  assert.equal(drawn(page(), page()).says("screen.power.proposed"), 0);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("one set aside on a power's page moves to the list once it is told there, and one taken up from the list stays in it", () => {
  const before = drawn(page(open), UNREAD);
  // The open ones stay where the list can't be read, which is said.
  assert.equal(before.says("screen.shell.aside"), 1);
  before.of(OPS.setAsideOfficeActsProposal)[0]?.then?.({});
  const [memory = {}] = before.remembered;
  const acts = [page(), page(aside)]
    .map((asides) => drawn(page(), asides, memory))
    .map(({ of }) => [of(OPS.setAsideOfficeActsProposal).length, of(OPS.acceptOfficeActsProposal).length]);
  assert.deepEqual(acts, [
    [1, 0],
    [0, 1],
  ]);

  const list = drawn(page(), page(aside), memory);
  list.of(OPS.acceptOfficeActsProposal)[0]?.then?.({});
  const after = { ...memory, ...list.remembered[0] };
  const done = drawn(page(), page(aside), after);
  assert.deepEqual(
    done.of(OPS.acceptOfficeActsProposal).map(({ args }) => args({})),
    [{ missing: "screen.power.proposal-decided" }],
  );
  // Whatever becomes of the list, it doesn't stand among the open ones.
  assert.equal(drawn(page(), UNREAD, after).says("screen.power.proposed-why"), 0);
});
