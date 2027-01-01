// What Money trail says of the events a figure is tied to, which of them gives it its day, and the acts that tie it to one
// and take that back. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { EventTie, MoneyFact, Party } from "@civicsmith/substrate-money";
import type { Reading } from "@civicsmith/ui-shell";
import { moneyTrail } from "../src/money.ts";
import type { FactAsked, Memory, Reads } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { EventHeld, Names } from "../src/parts.ts";
import type { EventsRead } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const [ONE, BY] = ["MNY-1" as MoneyFact["id"], "ann" as MoneyFact["by"]];
const [FIRST, SECOND] = ["EVT-1" as EventHeld["id"], "EVT-2" as EventHeld["id"]];
const PAYER: Party = {
  ...{ stated: true, entity: "ENT-1" as never, fund: null, account: null, asWritten: null, identifier: null },
};
const event = (id: EventHeld["id"], day: string, more: Partial<EventHeld> = {}): EventHeld => ({
  ...{ id, kind: "payment", kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  when: { value: day, precision: "day", zone: "Europe/London" },
  where: null,
  ...{ participants: [], concerns: [], within: null, attestations: [], aliases: [], removed: [] },
  participantsRemoved: [],
  ...more,
});
const figure = (more: Partial<MoneyFact> = {}): MoneyFact => ({
  ...{ id: ONE, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
  figure: { asRead: "£36,000.00", value: "36000.00", sign: "+", precision: "exact", currency: "GBP" },
  period: { period: { value: "2026-09-04", precision: "day", zone: "Europe/London" }, fiscal: null },
  ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
  ...{ payer: PAYER, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
  source: { passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } } } as MoneyFact["source"],
  ...{ method: "typed", attestations: [], inquiry: null },
  grade: { reading: { scale: "capture", letter: "C" }, parties: null },
  ...{ by: BY, at: AT, withdrawn: null },
  ...more,
});
const namesOf = (...events: readonly EventHeld[]): Names => ({
  entity: () => null,
  document: () => "unseen",
  event: (id) => events.find((one) => one.id === id) ?? "unseen",
});
const tie = (to: EventHeld["id"], tied = true): EventTie => ({ event: to, tied, by: BY, at: AT });
const page = (
  more: Partial<MoneyFact>,
  events: readonly EventHeld[] = [],
  ties: readonly EventTie[] = [],
  memory: Partial<Memory> = {},
  readings: { readonly [K in keyof Reads]?: Reading<Reads[K]> } = {},
) => {
  const fact: Reading<FactAsked> = {
    is: "read",
    value: {
      given: {
        ...{ fact: figure(more), adjustments: [], standings: [], ties, removed: [] },
        ...{ mayBeOne: { facts: [], more: false }, states: { states: [], others: [], said: [], removed: [] } },
      },
      names: namesOf(...events),
    },
  };
  return shown(moneyTrail, ONE, { fact, ...readings }, memory);
};
const UNTOLD = ["moved-untold", "moved-withdrawn", "moved-put-off", "moved-canceled"];
const untold = (drawn: ReturnType<typeof page>) => UNTOLD.map((key) => drawn.says(`screen.money.${key}`));

// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
test("the first event with a day says when a figure's money moved, and no later one where that is put off or canceled, or one was withdrawn", () => {
  const concerns = [FIRST, SECOND];
  const later = event(SECOND, "2026-05-01");
  assert.deepEqual(untold(page({ concerns }, [event(FIRST, "2026-09-04"), later])), [0, 0, 0, 0]);
  assert.deepEqual(untold(page({ concerns }, [event(FIRST, "2026-09-04", { when: null }), later])), [0, 0, 0, 0]);
  const off = (more: Partial<EventHeld>) => untold(page({ concerns }, [event(FIRST, "2026-09-04", more), later]));
  assert.deepEqual(off({ putOff: true }), [0, 0, 1, 0]);
  assert.deepEqual(off({ status: "canceled" }), [0, 0, 0, 1]);
  assert.deepEqual(untold(page({ concerns: [SECOND], dayWithdrawn: true }, [later])), [0, 1, 0, 0]);
  assert.deepEqual(untold(page({})), [1, 0, 0, 0]);
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a figure whose event was withdrawn says when it can be parted from it, and to nobody who couldn't see that event", () => {
  const says = (more: Partial<MoneyFact>) => page(more).says("screen.money.tie-withdrawn");
  assert.equal(says({ dayWithdrawn: true }), 1);
  assert.equal(says({}), 0);
  assert.equal(says({ dayWithdrawn: true, withdrawn: { by: BY, at: AT, reason: "Misread." } }), 0);
});

// canon:j63jg6 — Who does what in money: the member, the system and the assistant
test("each event of a figure can be taken back, whoever named it, and a tie is told as the member's who made it", () => {
  const drawn = page(
    { concerns: [SECOND, FIRST] },
    [event(FIRST, "2026-09-04"), event(SECOND, "2026-05-01"), event("EVT-3" as typeof FIRST, "2026-01-01")],
    [tie(SECOND), tie("EVT-3" as typeof FIRST, false)],
  );
  assert.deepEqual([drawn.says("screen.money.tied-by"), drawn.says("screen.money.parted-by")], [1, 1]);
  assert.deepEqual(
    drawn.of(OPS.tieToEvent).map(({ args }) => args({})),
    [SECOND, FIRST].map((id) => ({ fact: ONE, event: id, tied: false })),
  );
  const withdrawn = { by: BY, at: AT, reason: "Misread." };
  assert.equal(page({ concerns: [FIRST], withdrawn }, [event(FIRST, "2026-09-04")]).of(OPS.tieToEvent).length, 0);
});

// canon:ctghwy — Money trail
test("a figure is tied to an event of whom it names, chosen from those asked for, but for the one that dates it already", () => {
  const tying = { fact: ONE, of: ["ENT-1"] };
  assert.ok(asksOf(moneyTrail, ONE, { tying })["events-ENT-1"] !== undefined);
  assert.ok(asksOf(moneyTrail, ONE)["events-ENT-1"] === undefined);
  const held = (...items: readonly EventHeld[]): Reading<EventsRead> => ({
    is: "read",
    value: { given: { items, more: false, next: null }, names: namesOf() },
  });
  const [first, second] = [event(FIRST, "2026-09-04"), event(SECOND, "2026-05-01")];
  const offering = (...items: readonly EventHeld[]) =>
    page({ concerns: [FIRST] }, [first], [], { tying }, { "events-ENT-1": held(...items) });
  assert.equal(offering(first).says("screen.money.tie-none"), 1);
  const drawn = offering(first, second);
  assert.equal(drawn.says("screen.money.tie-none"), 0);
  const [, offer] = drawn.of(OPS.tieToEvent);
  assert.deepEqual(offer?.args({ chosen: () => SECOND }), { fact: ONE, event: SECOND, tied: true });
  assert.deepEqual(offer?.args({ chosen: () => "" }), { missing: "screen.money.tie-needed" });
  offer?.then?.({});
  assert.equal(drawn.remembered[0]?.tying, null);
});

// canon:ctghwy — Money trail
test("of a figure that names nobody the member chooses first whose event it is", () => {
  const payer: Party = { stated: false };
  const tying = { fact: ONE, of: [] };
  const drawn = page({ payer }, [], [], { tying });
  assert.equal(drawn.says("screen.money.tie-whose"), 1);
  const [offer] = drawn.of(OPS.tieToEvent);
  assert.deepEqual(offer?.args({ chosen: () => SECOND }), { missing: "screen.money.tie-needed" });
});
